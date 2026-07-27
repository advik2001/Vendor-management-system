import { useOutletContext } from "react-router-dom";
import type { Vendor } from "@/types/vendor";
import { PerformanceSummary } from "@/pages/performance/PerformanceSummary";

export function PerformanceTab() {
  const { vendor } = useOutletContext<{ vendor: Vendor }>();
  return <PerformanceSummary vendorId={vendor.id} variant="embedded" />;
}
