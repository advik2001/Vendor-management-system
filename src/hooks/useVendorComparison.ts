import { useQueries } from "@tanstack/react-query";
import type { Vendor } from "@/types/vendor";
import type { PerformanceScores } from "@/types/performance";
import { getVendorById } from "@/api/handlers/vendors.api";
import { getVendorPerformance } from "@/api/handlers/performance.api";
import { getVendorPricingSummary, type VendorPricingSummary } from "@/api/handlers/comparison.api";

export interface VendorComparisonRow {
  vendorId: string;
  vendor?: Vendor;
  performance?: PerformanceScores;
  pricing?: VendorPricingSummary;
}

export function useVendorComparisonData(vendorIds: string[]) {
  // Query keys intentionally match useVendor / useVendorPerformance exactly,
  // so a vendor already cached from another page (e.g. its detail page) is
  // reused here instead of re-fetched.
  const vendorResults = useQueries({
    queries: vendorIds.map((id) => ({
      queryKey: ["vendors", "detail", id],
      queryFn: () => getVendorById(id),
    })),
  });

  const performanceResults = useQueries({
    queries: vendorIds.map((id) => ({
      queryKey: ["vendors", "detail", id, "performance"],
      queryFn: () => getVendorPerformance(id),
    })),
  });

  const pricingResults = useQueries({
    queries: vendorIds.map((id) => ({
      queryKey: ["vendors", "detail", id, "pricingSummary"],
      queryFn: () => getVendorPricingSummary(id),
    })),
  });

  const isLoading =
    vendorResults.some((r) => r.isLoading) ||
    performanceResults.some((r) => r.isLoading) ||
    pricingResults.some((r) => r.isLoading);

  const rows: VendorComparisonRow[] = vendorIds.map((vendorId, index) => ({
    vendorId,
    vendor: vendorResults[index]?.data,
    performance: performanceResults[index]?.data,
    pricing: pricingResults[index]?.data,
  }));

  return { rows, isLoading };
}
