import { useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import type { Vendor, PurchaseOrder } from "@/types/vendor";
import { useVendorPurchaseHistory } from "@/hooks/useVendorDetails";
import { DataTable } from "@/components/data-table/DataTable";
import { formatCurrency, formatDate } from "@/utils/formatters";
import { cn } from "@/utils/cn";

const PO_STATUS_CLASS: Record<PurchaseOrder["status"], string> = {
  Open: "bg-brand-50 text-brand-700",
  "In Progress": "bg-warning-50 text-warning-700",
  Delivered: "bg-success-50 text-success-700",
  Cancelled: "bg-neutral-100 text-neutral-500",
};

export function PurchaseHistoryTab() {
  const { vendor } = useOutletContext<{ vendor: Vendor }>();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortBy, setSortBy] = useState<keyof PurchaseOrder | undefined>("date");
  const [sortDir, setSortDir] = useState<"asc" | "desc" | undefined>("desc");

  const { data, isLoading } = useVendorPurchaseHistory(vendor.id, {
    page,
    pageSize,
    sortBy,
    sortDir,
  });

  const columns = useMemo<ColumnDef<PurchaseOrder, any>[]>(
    () => [
      { accessorKey: "poNumber", header: "PO Number" },
      { accessorKey: "category", header: "Category" },
      { accessorKey: "date", header: "Date", cell: ({ row }) => formatDate(row.original.date) },
      {
        accessorKey: "amount",
        header: "Amount",
        cell: ({ row }) => formatCurrency(row.original.amount),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
          <span
            className={cn(
              "rounded-full px-2.5 py-0.5 text-xs font-medium",
              PO_STATUS_CLASS[row.original.status],
            )}
          >
            {row.original.status}
          </span>
        ),
      },
    ],
    [],
  );

  return (
    <DataTable
      columns={columns}
      data={data?.data ?? []}
      total={data?.total ?? 0}
      page={page}
      pageSize={pageSize}
      onPageChange={setPage}
      onPageSizeChange={(size) => {
        setPageSize(size);
        setPage(1);
      }}
      sortBy={sortBy}
      sortDir={sortDir}
      onSortChange={(nextSortBy, nextSortDir) => {
        setSortBy(nextSortBy as keyof PurchaseOrder | undefined);
        setSortDir(nextSortDir);
        setPage(1);
      }}
      isLoading={isLoading}
      emptyMessage="No purchase orders for this vendor yet."
      getRowId={(po) => po.id}
      maxBodyHeight={420}
      pageSizeOptions={[10, 25, 50]}
    />
  );
}
