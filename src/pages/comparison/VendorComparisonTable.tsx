import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Check, Minus, X } from "lucide-react";
import type { VendorComparisonRow } from "@/hooks/useVendorComparison";
import type { RiskLevel } from "@/types/performance";
import { StatusBadge } from "@/components/common/StatusBadge";
import { RatingBadge } from "@/components/common/RatingBadge";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatCurrency } from "@/utils/formatters";
import { toneForRisk } from "@/utils/performanceTone";
import type { ScoreTone } from "@/components/common/ScoreCard";
import { cn } from "@/utils/cn";

interface VendorComparisonTableProps {
  rows: VendorComparisonRow[];
  onRemove: (vendorId: string) => void;
}

/** Returns the column indices holding the best value for a metric — a Set so
 * ties are all highlighted; empty if every column ties (nothing to call out). */
function bestIndices(values: Array<number | undefined>, direction: "max" | "min"): Set<number> {
  const defined = values.filter((v): v is number => v != null);
  if (defined.length === 0) return new Set();
  const best = direction === "max" ? Math.max(...defined) : Math.min(...defined);
  const winners = values.reduce<number[]>((acc, v, i) => {
    if (v === best) acc.push(i);
    return acc;
  }, []);
  return winners.length === values.length ? new Set() : new Set(winners);
}

const RISK_BADGE_CLASS: Record<ScoreTone, string> = {
  good: "bg-success-50 text-success-700",
  warning: "bg-warning-50 text-warning-700",
  critical: "bg-danger-50 text-danger-700",
  neutral: "bg-neutral-100 text-neutral-600",
};

function RiskBadge({ risk }: { risk: RiskLevel }) {
  return (
    <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", RISK_BADGE_CLASS[toneForRisk(risk)])}>
      {risk}
    </span>
  );
}

function LabelCell({ children }: { children: ReactNode }) {
  return (
    <th
      scope="row"
      className="sticky left-0 z-10 whitespace-nowrap bg-neutral-50 px-4 py-3 text-left text-sm font-medium text-neutral-600"
    >
      {children}
    </th>
  );
}

function SectionRow({ label, colSpan }: { label: string; colSpan: number }) {
  return (
    <tr>
      <td
        colSpan={colSpan}
        className="bg-neutral-100 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-neutral-500"
      >
        {label}
      </td>
    </tr>
  );
}

function Cell({ children, isBest }: { children: ReactNode; isBest?: boolean }) {
  return (
    <td className={cn("px-4 py-3 text-sm", isBest ? "bg-success-50 font-semibold text-success-700" : "text-neutral-700")}>
      {children}
    </td>
  );
}

export function VendorComparisonTable({ rows, onRemove }: VendorComparisonTableProps) {
  const colCount = rows.length + 1;

  const ratingBest = bestIndices(rows.map((r) => r.vendor?.rating), "max");
  const deliveryBest = bestIndices(rows.map((r) => r.performance?.deliveryScore), "max");
  const responseBest = bestIndices(rows.map((r) => r.performance?.avgResponseTimeHours), "min");
  const qualityBest = bestIndices(rows.map((r) => r.performance?.qualityScore), "max");
  const onTimeBest = bestIndices(
    rows.map((r) => (r.performance ? r.performance.onTimePaymentRate * 100 : undefined)),
    "max",
  );
  const overdueBest = bestIndices(rows.map((r) => r.performance?.overduePaymentCount), "min");

  const allCertifications = Array.from(
    new Set(rows.flatMap((r) => r.vendor?.certifications ?? [])),
  ).sort();

  return (
    <div className="overflow-x-auto rounded-xl border border-neutral-200">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-neutral-200 bg-white">
            <th className="sticky left-0 z-20 min-w-[140px] bg-white px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-neutral-400">
              Vendor
            </th>
            {rows.map(({ vendorId, vendor }) => (
              <th key={vendorId} className="min-w-[220px] px-4 py-3 text-left align-top">
                {!vendor ? (
                  <Skeleton className="h-16 w-full" />
                ) : (
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link
                        to={`/vendors/${vendorId}/overview`}
                        className="block truncate font-semibold text-neutral-900 hover:text-brand-600 hover:underline"
                      >
                        {vendor.name}
                      </Link>
                      <p className="truncate text-xs text-neutral-400">
                        {vendor.vendorCode} · {vendor.category}
                      </p>
                      <div className="mt-1.5">
                        <StatusBadge status={vendor.status} />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemove(vendorId)}
                      className="shrink-0 rounded-md p-1 text-neutral-400 hover:bg-danger-50 hover:text-danger-600"
                      aria-label={`Remove ${vendor.name} from comparison`}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-100">
          <SectionRow label="Pricing" colSpan={colCount} />
          <tr>
            <LabelCell>Average Order Value</LabelCell>
            {rows.map((r) => (
              <Cell key={r.vendorId}>
                {!r.pricing ? (
                  <Skeleton className="h-4 w-20" />
                ) : r.pricing.totalOrders > 0 ? (
                  formatCurrency(r.pricing.averageOrderValue)
                ) : (
                  <span className="text-neutral-400">No orders yet</span>
                )}
              </Cell>
            ))}
          </tr>
          <tr>
            <LabelCell>Lifetime Purchase Value</LabelCell>
            {rows.map((r) => (
              <Cell key={r.vendorId}>
                {r.vendor ? formatCurrency(r.vendor.totalPurchaseValue) : <Skeleton className="h-4 w-20" />}
              </Cell>
            ))}
          </tr>
          <tr>
            <LabelCell>Payment Terms</LabelCell>
            {rows.map((r) => (
              <Cell key={r.vendorId}>{r.vendor?.paymentTerms ?? <Skeleton className="h-4 w-16" />}</Cell>
            ))}
          </tr>

          <SectionRow label="Ratings" colSpan={colCount} />
          <tr>
            <LabelCell>Vendor Rating</LabelCell>
            {rows.map((r, i) => (
              <Cell key={r.vendorId} isBest={ratingBest.has(i)}>
                {r.vendor ? <RatingBadge rating={r.vendor.rating} /> : <Skeleton className="h-4 w-12" />}
              </Cell>
            ))}
          </tr>

          <SectionRow label="Delivery Performance" colSpan={colCount} />
          <tr>
            <LabelCell>Delivery Score</LabelCell>
            {rows.map((r, i) => (
              <Cell key={r.vendorId} isBest={deliveryBest.has(i)}>
                {r.performance ? `${r.performance.deliveryScore}/100` : <Skeleton className="h-4 w-12" />}
              </Cell>
            ))}
          </tr>
          <tr>
            <LabelCell>Avg Response Time</LabelCell>
            {rows.map((r, i) => (
              <Cell key={r.vendorId} isBest={responseBest.has(i)}>
                {r.performance ? `${r.performance.avgResponseTimeHours}h` : <Skeleton className="h-4 w-12" />}
              </Cell>
            ))}
          </tr>

          <SectionRow label="Certifications" colSpan={colCount} />
          {allCertifications.length === 0 ? (
            <tr>
              <td colSpan={colCount} className="px-4 py-3 text-sm text-neutral-400">
                No certifications on file for these vendors.
              </td>
            </tr>
          ) : (
            allCertifications.map((cert) => (
              <tr key={cert}>
                <LabelCell>{cert}</LabelCell>
                {rows.map((r) => (
                  <Cell key={r.vendorId}>
                    {!r.vendor ? (
                      <Skeleton className="h-4 w-4" />
                    ) : r.vendor.certifications.includes(cert) ? (
                      <Check className="h-4 w-4 text-success-600" aria-label="Has certification" />
                    ) : (
                      <Minus className="h-4 w-4 text-neutral-300" aria-label="No certification" />
                    )}
                  </Cell>
                ))}
              </tr>
            ))
          )}

          <SectionRow label="Risk Score" colSpan={colCount} />
          <tr>
            <LabelCell>Risk Score</LabelCell>
            {rows.map((r) => (
              <Cell key={r.vendorId}>
                {r.performance ? <RiskBadge risk={r.performance.riskScore} /> : <Skeleton className="h-4 w-12" />}
              </Cell>
            ))}
          </tr>
          <tr>
            <LabelCell>Quality Score</LabelCell>
            {rows.map((r, i) => (
              <Cell key={r.vendorId} isBest={qualityBest.has(i)}>
                {r.performance ? `${r.performance.qualityScore}/100` : <Skeleton className="h-4 w-12" />}
              </Cell>
            ))}
          </tr>
          <tr>
            <LabelCell>On-Time Payment Rate</LabelCell>
            {rows.map((r, i) => (
              <Cell key={r.vendorId} isBest={onTimeBest.has(i)}>
                {r.performance ? `${Math.round(r.performance.onTimePaymentRate * 100)}%` : <Skeleton className="h-4 w-12" />}
              </Cell>
            ))}
          </tr>
          <tr>
            <LabelCell>Overdue Payments</LabelCell>
            {rows.map((r, i) => (
              <Cell key={r.vendorId} isBest={overdueBest.has(i)}>
                {r.performance ? String(r.performance.overduePaymentCount) : <Skeleton className="h-4 w-12" />}
              </Cell>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
