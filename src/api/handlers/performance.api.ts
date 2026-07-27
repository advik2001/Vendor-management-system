import type { PerformanceScores, PerformanceTrendSeries } from "@/types/performance";
import { getPerformanceForVendor, getPerformanceTrendForVendor, networkDelay } from "@/api/db";

export async function getVendorPerformance(vendorId: string): Promise<PerformanceScores | undefined> {
  await networkDelay();
  return getPerformanceForVendor(vendorId);
}

export async function getVendorPerformanceTrend(vendorId: string): Promise<PerformanceTrendSeries[]> {
  await networkDelay();
  return getPerformanceTrendForVendor(vendorId);
}
