import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import type { ColumnDef, VisibilityState } from "@tanstack/react-table";
import { Download, Eye, Pencil, X } from "lucide-react";
import type { Vendor, VendorStatus } from "@/types/vendor";
import type { SavedView, VendorTableParams } from "@/types/vendorTable";
import { VENDOR_CATEGORIES, VENDOR_CITIES, VENDOR_STATUSES } from "@/constants/vendorStatus";
import { DataTable } from "@/components/data-table/DataTable";
import { MultiSelectFilter } from "@/components/data-table/MultiSelectFilter";
import { ColumnVisibilityMenu } from "@/components/data-table/ColumnVisibilityMenu";
import { SavedViewsMenu } from "@/components/data-table/SavedViewsMenu";
import { RowActionsMenu } from "@/components/data-table/RowActionsMenu";
import { StatusBadge } from "@/components/common/StatusBadge";
import { RatingBadge } from "@/components/common/RatingBadge";
import { useVendorsList } from "@/hooks/useVendors";
import { useSavedViewsStore } from "@/store/savedViewsStore";
import { formatCurrency, formatDate } from "@/utils/formatters";
import { exportToCsv } from "@/utils/exporters";
import { getVendors } from "@/api/handlers/vendors.api";

const DEFAULT_PAGE_SIZE = 25;

const COLUMN_LABELS: Array<{ id: string; label: string }> = [
  { id: "name", label: "Vendor Name" },
  { id: "vendorCode", label: "Vendor Code" },
  { id: "category", label: "Category" },
  { id: "contactPerson", label: "Contact Person" },
  { id: "city", label: "City" },
  { id: "rating", label: "Rating" },
  { id: "status", label: "Status" },
  { id: "lastTransactionDate", label: "Last Transaction" },
  { id: "totalPurchaseValue", label: "Total Purchase Value" },
];

const RATING_OPTIONS = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5];

function parseParams(searchParams: URLSearchParams): VendorTableParams {
  const category = searchParams.getAll("category");
  const city = searchParams.getAll("city");
  const status = searchParams.getAll("status");
  const ratingMin = searchParams.get("ratingMin");
  const ratingMax = searchParams.get("ratingMax");

  return {
    search: searchParams.get("search") ?? undefined,
    category: category.length ? category : undefined,
    city: city.length ? city : undefined,
    status: status.length ? (status as VendorStatus[]) : undefined,
    ratingMin: ratingMin ? Number(ratingMin) : undefined,
    ratingMax: ratingMax ? Number(ratingMax) : undefined,
    page: Number(searchParams.get("page") ?? "1"),
    pageSize: Number(searchParams.get("pageSize") ?? String(DEFAULT_PAGE_SIZE)),
    sortBy: (searchParams.get("sortBy") as keyof Vendor | null) ?? undefined,
    sortDir: (searchParams.get("sortDir") as "asc" | "desc" | null) ?? undefined,
  };
}

function serializeParams(params: VendorTableParams): URLSearchParams {
  const next = new URLSearchParams();
  if (params.search) next.set("search", params.search);
  for (const c of params.category ?? []) next.append("category", c);
  for (const c of params.city ?? []) next.append("city", c);
  for (const s of params.status ?? []) next.append("status", s);
  if (params.ratingMin != null) next.set("ratingMin", String(params.ratingMin));
  if (params.ratingMax != null) next.set("ratingMax", String(params.ratingMax));
  next.set("page", String(params.page));
  next.set("pageSize", String(params.pageSize));
  if (params.sortBy) next.set("sortBy", params.sortBy);
  if (params.sortDir) next.set("sortDir", params.sortDir);
  return next;
}

export function VendorDirectoryPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const params = useMemo(() => parseParams(searchParams), [searchParams]);

  const [searchInput, setSearchInput] = useState(params.search ?? "");
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [isExporting, setIsExporting] = useState(false);

  const savedViews = useSavedViewsStore((s) => s.views);
  const addSavedView = useSavedViewsStore((s) => s.addView);
  const removeSavedView = useSavedViewsStore((s) => s.removeView);

  const { data, isLoading } = useVendorsList(params);

  function updateParams(patch: Partial<VendorTableParams>, resetPage = true) {
    const next: VendorTableParams = {
      ...params,
      ...patch,
      page: resetPage ? 1 : (patch.page ?? params.page),
    };
    setSearchParams(serializeParams(next), { replace: true });
  }

  // Debounce the search box before pushing it into the URL/query.
  useEffect(() => {
    const handle = setTimeout(() => {
      if (searchInput !== (params.search ?? "")) {
        updateParams({ search: searchInput || undefined });
      }
    }, 300);
    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  const activeFilterCount =
    (params.category?.length ?? 0) +
    (params.city?.length ?? 0) +
    (params.status?.length ?? 0) +
    (params.ratingMin != null || params.ratingMax != null ? 1 : 0);

  function clearAllFilters() {
    setSearchInput("");
    setSearchParams(
      serializeParams({ page: 1, pageSize: params.pageSize, sortBy: params.sortBy, sortDir: params.sortDir }),
      { replace: true },
    );
  }

  function applySavedView(view: SavedView) {
    setSearchInput(view.params.search ?? "");
    setSearchParams(serializeParams({ ...view.params, page: 1, pageSize: params.pageSize }), { replace: true });
    const nextVisibility: VisibilityState = {};
    for (const col of COLUMN_LABELS) {
      nextVisibility[col.id] = view.visibleColumns.includes(col.id);
    }
    setColumnVisibility(nextVisibility);
  }

  function saveCurrentView(name: string) {
    const visibleColumns = COLUMN_LABELS.filter((c) => columnVisibility[c.id] !== false).map((c) => c.id);
    addSavedView({
      id: `view-${Date.now()}`,
      name,
      params: {
        search: params.search,
        category: params.category,
        city: params.city,
        status: params.status,
        ratingMin: params.ratingMin,
        ratingMax: params.ratingMax,
        sortBy: params.sortBy,
        sortDir: params.sortDir,
      },
      visibleColumns,
    });
  }

  async function handleExport() {
    setIsExporting(true);
    try {
      const result = await getVendors({ ...params, page: 1, pageSize: 100_000 });
      exportToCsv(
        `vendor-directory-${new Date().toISOString().slice(0, 10)}.csv`,
        result.data.map((v) => ({
          "Vendor Name": v.name,
          "Vendor Code": v.vendorCode,
          Category: v.category,
          "Contact Person": v.contactPerson,
          City: v.city,
          Rating: v.rating,
          Status: v.status,
          "Last Transaction": formatDate(v.lastTransactionDate),
          "Total Purchase Value": v.totalPurchaseValue,
        })),
      );
    } finally {
      setIsExporting(false);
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
      { accessorKey: "vendorCode", header: "Vendor Code" },
      { accessorKey: "category", header: "Category" },
      { accessorKey: "contactPerson", header: "Contact Person" },
      { accessorKey: "city", header: "City" },
      {
        accessorKey: "rating",
        header: "Rating",
        cell: ({ row }) => <RatingBadge rating={row.original.rating} />,
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
      {
        accessorKey: "lastTransactionDate",
        header: "Last Transaction",
        cell: ({ row }) => formatDate(row.original.lastTransactionDate),
      },
      {
        accessorKey: "totalPurchaseValue",
        header: "Total Purchase Value",
        cell: ({ row }) => formatCurrency(row.original.totalPurchaseValue),
      },
      {
        id: "actions",
        header: "",
        enableSorting: false,
        cell: ({ row }) => (
          <RowActionsMenu
            actions={[
              {
                label: "View Details",
                icon: Eye,
                onClick: () => navigate(`/vendors/${row.original.id}/overview`),
              },
              {
                label: "Edit",
                icon: Pencil,
                onClick: () => navigate(`/vendors/${row.original.id}/edit`),
              },
            ]}
          />
        ),
      },
    ],
    [navigate],
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-neutral-900">Vendor Directory</h1>
          <p className="mt-1 text-sm text-neutral-500">Search, filter, and manage your vendor base.</p>
        </div>
        <button
          type="button"
          onClick={() => navigate("/vendors/new")}
          className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
        >
          + Add Vendor
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <input
          type="search"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search by name, code, or contact…"
          className="w-full max-w-xs rounded-lg border border-neutral-200 px-3 py-2 text-sm placeholder:text-neutral-400 sm:w-64"
        />
        <MultiSelectFilter
          label="Category"
          options={VENDOR_CATEGORIES}
          selected={params.category ?? []}
          onChange={(next) => updateParams({ category: next.length ? next : undefined })}
        />
        <MultiSelectFilter
          label="City"
          options={VENDOR_CITIES}
          selected={params.city ?? []}
          onChange={(next) => updateParams({ city: next.length ? next : undefined })}
        />
        <MultiSelectFilter
          label="Status"
          options={VENDOR_STATUSES}
          selected={params.status ?? []}
          onChange={(next) =>
            updateParams({ status: next.length ? (next as VendorStatus[]) : undefined })
          }
        />
        <div className="flex items-center gap-1 rounded-lg border border-neutral-200 bg-white px-2 py-1.5 text-sm text-neutral-600">
          <span>Rating</span>
          <select
            value={params.ratingMin ?? 0}
            onChange={(e) => {
              const val = Number(e.target.value);
              updateParams({ ratingMin: val === 0 ? undefined : val });
            }}
            className="rounded border-none bg-transparent text-sm"
          >
            {RATING_OPTIONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <span>–</span>
          <select
            value={params.ratingMax ?? 5}
            onChange={(e) => {
              const val = Number(e.target.value);
              updateParams({ ratingMax: val === 5 ? undefined : val });
            }}
            className="rounded border-none bg-transparent text-sm"
          >
            {RATING_OPTIONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="flex items-center gap-1 rounded-lg px-2 py-2 text-sm font-medium text-neutral-500 hover:text-neutral-700"
          >
            <X className="h-3.5 w-3.5" />
            Clear all ({activeFilterCount})
          </button>
        )}

        <div className="ml-auto flex items-center gap-2">
          <ColumnVisibilityMenu
            columns={COLUMN_LABELS}
            visibility={columnVisibility}
            onChange={setColumnVisibility}
          />
          <SavedViewsMenu
            views={savedViews}
            onApply={applySavedView}
            onDelete={removeSavedView}
            onSaveCurrent={saveCurrentView}
          />
          <button
            type="button"
            onClick={handleExport}
            disabled={isExporting}
            title={isExporting ? "Preparing export…" : "Export filtered results to CSV"}
            className="flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            {isExporting ? "Exporting…" : "Export"}
          </button>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={data?.data ?? []}
        total={data?.total ?? 0}
        page={params.page}
        pageSize={params.pageSize}
        onPageChange={(page) => updateParams({ page }, false)}
        onPageSizeChange={(pageSize) => updateParams({ pageSize })}
        sortBy={params.sortBy}
        sortDir={params.sortDir}
        onSortChange={(sortBy, sortDir) =>
          updateParams({ sortBy: sortBy as keyof Vendor | undefined, sortDir })
        }
        isLoading={isLoading}
        emptyMessage="No vendors match your filters."
        getRowId={(v) => v.id}
        onRowClick={(v) => navigate(`/vendors/${v.id}/overview`)}
        columnVisibility={columnVisibility}
      />
    </div>
  );
}
