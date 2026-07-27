import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import type { Vendor } from "@/types/vendor";
import { useApprovalQueue } from "@/hooks/useApprovals";
import { DataTable } from "@/components/data-table/DataTable";
import { StatusBadge } from "@/components/common/StatusBadge";
import { formatDate } from "@/utils/formatters";
import { ApprovalDrawer } from "./ApprovalDrawer";

const DEFAULT_PAGE_SIZE = 10;

function daysSince(iso: string): number {
  return Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000));
}

export function ApprovalQueuePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const reviewVendorId = searchParams.get("review");

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [sortBy, setSortBy] = useState<keyof Vendor | undefined>(undefined);
  const [sortDir, setSortDir] = useState<"asc" | "desc" | undefined>(undefined);

  const { data, isLoading } = useApprovalQueue({ page, pageSize, sortBy, sortDir });

  function openReview(vendorId: string) {
    const next = new URLSearchParams(searchParams);
    next.set("review", vendorId);
    setSearchParams(next, { replace: false });
  }

  function closeReview() {
    const next = new URLSearchParams(searchParams);
    next.delete("review");
    setSearchParams(next, { replace: false });
  }

  function openNext(currentVendorId: string) {
    const rows = data?.data ?? [];
    const currentIndex = rows.findIndex((v) => v.id === currentVendorId);
    const next = rows[currentIndex + 1] ?? rows.find((v) => v.id !== currentVendorId);
    if (next) {
      openReview(next.id);
    } else {
      closeReview();
    }
  }

  const columns = useMemo<ColumnDef<Vendor, any>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Vendor Name",
        cell: ({ row }) => (
          <span className="font-medium text-neutral-900 hover:text-brand-600 hover:underline">
            {row.original.name}
          </span>
        ),
      },
      { accessorKey: "category", header: "Category" },
      {
        accessorKey: "createdAt",
        header: "Submitted Date",
        cell: ({ row }) => formatDate(row.original.createdAt),
      },
      {
        id: "submittedBy",
        header: "Submitted By",
        enableSorting: false,
        cell: ({ row }) => row.original.contactPerson,
      },
      {
        id: "daysPending",
        header: "Days Pending",
        enableSorting: false,
        cell: ({ row }) => `${daysSince(row.original.updatedAt)}d`,
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
    ],
    [],
  );

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-neutral-900">Approval Queue</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Vendors awaiting review — Pending submissions and those sent back for changes.
        </p>
      </div>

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
          setSortBy(nextSortBy as keyof Vendor | undefined);
          setSortDir(nextSortDir);
          setPage(1);
        }}
        isLoading={isLoading}
        emptyMessage="No vendors awaiting approval right now."
        getRowId={(v) => v.id}
        onRowClick={(v) => openReview(v.id)}
        pageSizeOptions={[10, 25, 50]}
      />

      {reviewVendorId && (
        <ApprovalDrawer
          vendorId={reviewVendorId}
          onClose={closeReview}
          onNext={() => openNext(reviewVendorId)}
        />
      )}
    </div>
  );
}
