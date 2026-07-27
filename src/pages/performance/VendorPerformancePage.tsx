import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useVendor } from "@/hooks/useVendors";
import { Skeleton } from "@/components/ui/Skeleton";
import { PerformanceSummary } from "./PerformanceSummary";

export function VendorPerformancePage() {
  const { vendorId } = useParams<{ vendorId: string }>();
  const navigate = useNavigate();
  const { data: vendor, isLoading } = useVendor(vendorId);

  if (!vendorId) return null;

  return (
    <div className="flex flex-col gap-5">
      <div>
        <button
          type="button"
          onClick={() => navigate(`/vendors/${vendorId}/overview`)}
          className="mb-3 flex items-center gap-1 text-sm text-neutral-500 hover:text-neutral-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to vendor
        </button>
        {isLoading ? (
          <Skeleton className="h-8 w-64" />
        ) : (
          <>
            <h1 className="text-xl font-semibold tracking-tight text-neutral-900">
              {vendor?.name ?? "Vendor"} — Performance Report
            </h1>
            <p className="mt-1 text-sm text-neutral-500">
              Quality, delivery, payment, and risk metrics for this vendor.
            </p>
          </>
        )}
      </div>

      <PerformanceSummary vendorId={vendorId} variant="full" />
    </div>
  );
}
