import type { PerformanceTrendPoint } from "@/types/dashboard";
import { createSeededRandom, randomFloat } from "./seededRandom";

const MONTH_LABELS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function generatePerformanceTrend(): PerformanceTrendPoint[] {
  const rng = createSeededRandom(20260303);
  const now = new Date();
  const points: PerformanceTrendPoint[] = [];

  let baseRating = 3.6;
  let baseOnTime = 78;

  for (let monthsAgo = 11; monthsAgo >= 0; monthsAgo--) {
    const date = new Date(now);
    date.setMonth(date.getMonth() - monthsAgo);

    baseRating = Math.min(4.6, Math.max(3.3, baseRating + randomFloat(rng, -0.15, 0.2, 2)));
    baseOnTime = Math.min(96, Math.max(70, baseOnTime + randomFloat(rng, -3, 4, 1)));

    points.push({
      month: `${MONTH_LABELS[date.getMonth()]} ${String(date.getFullYear()).slice(2)}`,
      avgRating: Number(baseRating.toFixed(2)),
      onTimeDeliveryPct: Number(baseOnTime.toFixed(1)),
    });
  }

  return points;
}

export const PERFORMANCE_TREND: PerformanceTrendPoint[] = generatePerformanceTrend();
