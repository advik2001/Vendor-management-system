import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { X } from "lucide-react";
import type { Vendor } from "@/types/vendor";
import { useVendorComparisonData } from "@/hooks/useVendorComparison";
import { VendorPicker } from "@/components/comparison/VendorPicker";
import { VendorComparisonTable } from "./VendorComparisonTable";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";

const MIN_VENDORS = 2;
const MAX_VENDORS = 4;

export function VendorComparePage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const vendorIds = useMemo(() => {
    const raw = searchParams.get("ids");
    return raw ? raw.split(",").filter(Boolean) : [];
  }, [searchParams]);

  const { rows, isLoading } = useVendorComparisonData(vendorIds);

  function setVendorIds(next: string[]) {
    const params = new URLSearchParams(searchParams);
    if (next.length > 0) {
      params.set("ids", next.join(","));
    } else {
      params.delete("ids");
    }
    setSearchParams(params, { replace: true });
  }

  function addVendor(vendor: Vendor) {
    if (vendorIds.includes(vendor.id) || vendorIds.length >= MAX_VENDORS) return;
    setVendorIds([...vendorIds, vendor.id]);
  }

  function removeVendor(vendorId: string) {
    setVendorIds(vendorIds.filter((id) => id !== vendorId));
  }

  const atMax = vendorIds.length >= MAX_VENDORS;

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-neutral-900">Compare Vendors</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Compare up to {MAX_VENDORS} vendors side by side on pricing, ratings, delivery
          performance, certifications, and risk score.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {rows.map(({ vendorId, vendor }) => (
          <span
            key={vendorId}
            className="flex items-center gap-1.5 rounded-full bg-brand-50 py-1.5 pl-3 pr-2 text-sm font-medium text-brand-700"
          >
            {vendor ? vendor.name : <Skeleton className="h-4 w-16" />}
            <button
              type="button"
              onClick={() => removeVendor(vendorId)}
              className="rounded-full p-0.5 hover:bg-brand-100"
              aria-label={`Remove ${vendor?.name ?? "vendor"}`}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </span>
        ))}

        <VendorPicker
          excludeIds={vendorIds}
          onSelect={addVendor}
          disabled={atMax}
          disabledReason={`Remove a vendor to add another (max ${MAX_VENDORS})`}
        />
      </div>

      {vendorIds.length < MIN_VENDORS ? (
        <Card className="py-16 text-center">
          <p className="text-sm text-neutral-500">
            Select at least {MIN_VENDORS} vendors above to see a side-by-side comparison.
          </p>
        </Card>
      ) : (
        <VendorComparisonTable rows={rows} onRemove={removeVendor} />
      )}

      {isLoading && vendorIds.length >= MIN_VENDORS && (
        <p className="text-xs text-neutral-400">Loading comparison data…</p>
      )}
    </div>
  );
}
