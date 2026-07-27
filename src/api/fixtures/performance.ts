import type { PerformanceScores, PerformanceTrendSeries } from "@/types/performance";
import { calculateRiskScore } from "@/utils/riskScore";
import { VENDORS } from "./vendors";
import { getIssuesForVendor, getPaymentsForVendor } from "./vendorDetails";
import { createSeededRandom, randomFloat } from "./seededRandom";

const rng = createSeededRandom(20260505);

const MONTH_LABELS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const PERFORMANCE_BY_VENDOR = new Map<string, PerformanceScores>();
const PERFORMANCE_TREND_BY_VENDOR = new Map<string, PerformanceTrendSeries[]>();

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

for (const vendor of VENDORS) {
  // Anchor quality/delivery scores to the vendor's overall rating so a 4.5-star
  // vendor doesn't randomly show a 20/100 quality score — with noise so they're
  // not perfectly identical either.
  const ratingBasis = (vendor.rating / 5) * 100;
  const qualityScore = clamp(Math.round(ratingBasis + randomFloat(rng, -8, 8, 0)), 5, 100);
  const deliveryScore = clamp(Math.round(ratingBasis + randomFloat(rng, -10, 10, 0)), 5, 100);
  const avgResponseTimeHours = clamp(
    Number((24 - ratingBasis / 5 + randomFloat(rng, -2, 2, 1)).toFixed(1)),
    0.5,
    48,
  );

  const payments = getPaymentsForVendor(vendor.id);
  const overduePaymentCount = payments.filter((p) => p.status === "Overdue").length;
  const onTimePaymentRate =
    payments.length === 0
      ? 1
      : payments.filter((p) => p.status === "Paid").length / payments.length;

  const openIssueCount = getIssuesForVendor(vendor.id).filter((i) => i.status === "Open").length;

  const riskScore = calculateRiskScore({
    qualityScore,
    deliveryScore,
    overduePaymentRate: payments.length === 0 ? 0 : overduePaymentCount / payments.length,
    openIssueCount,
  });

  PERFORMANCE_BY_VENDOR.set(vendor.id, {
    vendorId: vendor.id,
    qualityScore,
    deliveryScore,
    avgResponseTimeHours,
    onTimePaymentRate: Number(onTimePaymentRate.toFixed(2)),
    overduePaymentCount,
    riskScore,
    rating: vendor.rating,
  });

  // 9-month trend, gently varying around the anchor scores/rating.
  const trend: PerformanceTrendSeries[] = [];
  let trendQuality = qualityScore;
  let trendDelivery = deliveryScore;
  let trendRating = vendor.rating;
  const now = new Date();
  for (let monthsAgo = 8; monthsAgo >= 0; monthsAgo--) {
    const date = new Date(now);
    date.setMonth(date.getMonth() - monthsAgo);

    trendQuality = clamp(trendQuality + randomFloat(rng, -5, 5, 0), 5, 100);
    trendDelivery = clamp(trendDelivery + randomFloat(rng, -5, 5, 0), 5, 100);
    trendRating = clamp(trendRating + randomFloat(rng, -0.2, 0.2, 2), 1, 5);

    trend.push({
      month: `${MONTH_LABELS[date.getMonth()]} ${String(date.getFullYear()).slice(2)}`,
      qualityScore: Math.round(trendQuality),
      deliveryScore: Math.round(trendDelivery),
      rating: Number(trendRating.toFixed(2)),
    });
  }
  PERFORMANCE_TREND_BY_VENDOR.set(vendor.id, trend);
}

export function getPerformanceForVendor(vendorId: string): PerformanceScores | undefined {
  return PERFORMANCE_BY_VENDOR.get(vendorId);
}

export function getPerformanceTrendForVendor(vendorId: string): PerformanceTrendSeries[] {
  return PERFORMANCE_TREND_BY_VENDOR.get(vendorId) ?? [];
}

// Re-exported so db.ts can seed a default performance record for vendors
// created after initial load (Module 4's createVendor) without recomputing
// the whole fixture set.
export function buildDefaultPerformance(vendorId: string, rating: number): PerformanceScores {
  return {
    vendorId,
    qualityScore: 50,
    deliveryScore: 50,
    avgResponseTimeHours: 12,
    onTimePaymentRate: 1,
    overduePaymentCount: 0,
    riskScore: "Medium",
    rating,
  };
}

export function setPerformanceForVendor(vendorId: string, scores: PerformanceScores): void {
  PERFORMANCE_BY_VENDOR.set(vendorId, scores);
}
