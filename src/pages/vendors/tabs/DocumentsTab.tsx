import { useOutletContext } from "react-router-dom";
import { FileText } from "lucide-react";
import type { Vendor } from "@/types/vendor";
import type { DocumentStatus } from "@/types/vendorDetails";
import { useVendorDocuments } from "@/hooks/useVendorDetails";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatDate } from "@/utils/formatters";
import { cn } from "@/utils/cn";

const STATUS_CLASS: Record<DocumentStatus, string> = {
  Valid: "bg-success-50 text-success-700",
  Expiring: "bg-warning-50 text-warning-700",
  Expired: "bg-danger-50 text-danger-700",
};

export function DocumentsTab() {
  const { vendor } = useOutletContext<{ vendor: Vendor }>();
  const { data: documents, isLoading } = useVendorDocuments(vendor.id);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-2">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-14 w-full" />
        ))}
      </div>
    );
  }

  if (!documents || documents.length === 0) {
    return <p className="py-12 text-center text-sm text-neutral-500">No documents uploaded.</p>;
  }

  return (
    <Card className="divide-y divide-neutral-100">
      {documents.map((doc) => (
        <div key={doc.id} className="flex items-center gap-3 px-4 py-3">
          <FileText className="h-4.5 w-4.5 shrink-0 text-neutral-400" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-neutral-800">{doc.name}</p>
            <p className="text-xs text-neutral-500">
              {doc.type} · Uploaded {formatDate(doc.uploadedAt)}
              {doc.expiresAt ? ` · Expires ${formatDate(doc.expiresAt)}` : ""}
            </p>
          </div>
          <span className={cn("shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium", STATUS_CLASS[doc.status])}>
            {doc.status}
          </span>
        </div>
      ))}
    </Card>
  );
}
