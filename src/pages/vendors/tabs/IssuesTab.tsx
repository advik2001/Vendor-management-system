import { useOutletContext } from "react-router-dom";
import type { Vendor } from "@/types/vendor";
import type { IssueSeverity, IssueStatus } from "@/types/vendorDetails";
import { useVendorIssues } from "@/hooks/useVendorDetails";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatDate } from "@/utils/formatters";
import { cn } from "@/utils/cn";

const SEVERITY_CLASS: Record<IssueSeverity, string> = {
  Low: "bg-neutral-100 text-neutral-600",
  Medium: "bg-warning-50 text-warning-700",
  High: "bg-danger-50 text-danger-700",
};

const STATUS_CLASS: Record<IssueStatus, string> = {
  Open: "bg-brand-50 text-brand-700",
  Resolved: "bg-success-50 text-success-700",
};

export function IssuesTab() {
  const { vendor } = useOutletContext<{ vendor: Vendor }>();
  const { data: issues, isLoading } = useVendorIssues(vendor.id);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-2">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-14 w-full" />
        ))}
      </div>
    );
  }

  if (!issues || issues.length === 0) {
    return <p className="py-12 text-center text-sm text-neutral-500">No issues raised against this vendor.</p>;
  }

  const sorted = [...issues].sort((a, b) => new Date(b.raisedAt).getTime() - new Date(a.raisedAt).getTime());

  return (
    <Card className="divide-y divide-neutral-100">
      {sorted.map((issue) => (
        <div key={issue.id} className="flex items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-neutral-800">{issue.title}</p>
            <p className="text-xs text-neutral-500">Raised {formatDate(issue.raisedAt)}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", SEVERITY_CLASS[issue.severity])}>
              {issue.severity}
            </span>
            <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", STATUS_CLASS[issue.status])}>
              {issue.status}
            </span>
          </div>
        </div>
      ))}
    </Card>
  );
}
