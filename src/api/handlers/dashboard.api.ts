import type {
  CategoryDistribution,
  DashboardSummary,
  PerformanceTrendPoint,
  RatingBucket,
  TrendPoint,
} from "@/types/dashboard";
import { db, networkDelay } from "@/api/db";

export async function getDashboardSummary(): Promise<DashboardSummary> {
  await networkDelay();

  const { vendors, purchaseOrders } = db;
  const totalVendors = vendors.length;
  const activeVendors = vendors.filter((v) => v.status === "Approved").length;
  const blacklistedVendors = vendors.filter((v) => v.status === "Blacklisted").length;
  const pendingApprovals = vendors.filter((v) => v.status === "Pending").length;
  const averageRating =
    vendors.reduce((sum, v) => sum + v.rating, 0) / (vendors.length || 1);
  const activePurchaseOrders = purchaseOrders.filter(
    (po) => po.status === "Open" || po.status === "In Progress",
  ).length;

  return {
    totalVendors,
    activeVendors,
    blacklistedVendors,
    pendingApprovals,
    averageRating: Number(averageRating.toFixed(2)),
    activePurchaseOrders,
  };
}

export async function getPerformanceTrend(): Promise<PerformanceTrendPoint[]> {
  await networkDelay();
  return db.performanceTrend;
}

export async function getMonthlyPurchaseValue(): Promise<TrendPoint[]> {
  await networkDelay();

  const byMonth = new Map<string, number>();
  for (const po of db.purchaseOrders) {
    const date = new Date(po.date);
    const label = date.toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
    byMonth.set(label, (byMonth.get(label) ?? 0) + po.amount);
  }

  // Preserve chronological order (Map insertion order follows the fixture's
  // oldest-to-newest generation order, so no re-sorting needed here).
  return Array.from(byMonth.entries()).map(([month, value]) => ({ month, value }));
}

export async function getCategoryDistribution(): Promise<CategoryDistribution[]> {
  await networkDelay();

  const byCategory = new Map<string, number>();
  for (const vendor of db.vendors) {
    byCategory.set(vendor.category, (byCategory.get(vendor.category) ?? 0) + 1);
  }

  return Array.from(byCategory.entries())
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count);
}

export async function getRatingDistribution(): Promise<RatingBucket[]> {
  await networkDelay();

  const buckets = ["0–1", "1–2", "2–3", "3–4", "4–5"];
  const counts = [0, 0, 0, 0, 0];

  for (const vendor of db.vendors) {
    const index = Math.min(4, Math.floor(vendor.rating));
    counts[index] += 1;
  }

  return buckets.map((bucket, i) => ({ bucket, count: counts[i] }));
}
