import { useQuery } from "@tanstack/react-query";
import { getVendorPerformance, getVendorPerformanceTrend } from "@/api/handlers/performance.api";

export function useVendorPerformance(vendorId: string) {
  return useQuery({
    queryKey: ["vendors", "detail", vendorId, "performance"],
    queryFn: () => getVendorPerformance(vendorId),
  });
}

export function useVendorPerformanceTrend(vendorId: string) {
  return useQuery({
    queryKey: ["vendors", "detail", vendorId, "performanceTrend"],
    queryFn: () => getVendorPerformanceTrend(vendorId),
  });
}
