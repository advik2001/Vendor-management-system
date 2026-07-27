import { useOutletContext } from "react-router-dom";
import type { Vendor } from "@/types/vendor";
import { Card, CardContent } from "@/components/ui/Card";
import { formatCurrency, formatDate } from "@/utils/formatters";

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5 py-2">
      <span className="text-xs font-medium uppercase tracking-wide text-neutral-400">{label}</span>
      <span className="text-sm text-neutral-800">{value}</span>
    </div>
  );
}

export function OverviewTab() {
  const { vendor } = useOutletContext<{ vendor: Vendor }>();

  const tenureDays = Math.round(
    (Date.now() - new Date(vendor.createdAt).getTime()) / (1000 * 60 * 60 * 24),
  );
  const tenureLabel =
    tenureDays >= 365 ? `${(tenureDays / 365).toFixed(1)} years` : `${tenureDays} days`;

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardContent className="grid grid-cols-1 divide-y divide-neutral-100 lg:grid-cols-2 lg:gap-x-6 lg:divide-y-0">
          <InfoRow label="Category" value={vendor.category} />
          <InfoRow label="Payment Terms" value={vendor.paymentTerms} />
          <InfoRow
            label="Address"
            value={`${vendor.city}, ${vendor.state}, ${vendor.country}`}
          />
          <InfoRow label="Certifications" value={vendor.certifications.join(", ") || "None on file"} />
          <InfoRow label="GST Number" value={vendor.gstNumber} />
          <InfoRow label="PAN Number" value={vendor.panNumber} />
          <InfoRow label="Key Contact" value={`${vendor.contactPerson} · ${vendor.email}`} />
          <InfoRow label="Phone" value={vendor.phone} />
        </CardContent>
      </Card>

      <div className="flex flex-col gap-4">
        <Card>
          <CardContent className="flex flex-col gap-1">
            <span className="text-xs font-medium uppercase tracking-wide text-neutral-400">
              Lifetime Purchase Value
            </span>
            <span className="text-2xl font-semibold text-neutral-900">
              {formatCurrency(vendor.totalPurchaseValue)}
            </span>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex flex-col gap-2">
            <InfoRow label="Vendor Since" value={`${formatDate(vendor.createdAt)} (${tenureLabel})`} />
            <InfoRow label="Last Transaction" value={formatDate(vendor.lastTransactionDate)} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
