import { NavLink, Outlet, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Pencil } from "lucide-react";
import { useVendor } from "@/hooks/useVendors";
import { StatusBadge } from "@/components/common/StatusBadge";
import { RatingBadge } from "@/components/common/RatingBadge";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/utils/cn";

const TABS = [
  { to: "overview", label: "Overview" },
  { to: "contacts", label: "Contacts" },
  { to: "performance", label: "Performance" },
  { to: "purchase-history", label: "Purchase History" },
  { to: "documents", label: "Documents" },
  { to: "payments", label: "Payments" },
  { to: "projects", label: "Projects" },
  { to: "issues", label: "Issues" },
  { to: "audit-timeline", label: "Audit Timeline" },
];

export function VendorDetailsPage() {
  const { vendorId } = useParams<{ vendorId: string }>();
  const navigate = useNavigate();
  const { data: vendor, isLoading, isError } = useVendor(vendorId);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (isError || !vendor) {
    return (
      <div className="flex flex-col items-center gap-3 py-24 text-center">
        <p className="text-lg font-semibold text-neutral-800">Vendor not found</p>
        <p className="text-sm text-neutral-500">
          The vendor you're looking for doesn't exist or may have been removed.
        </p>
        <button
          type="button"
          onClick={() => navigate("/vendors")}
          className="mt-2 flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Vendor Directory
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <button
          type="button"
          onClick={() => navigate("/vendors")}
          className="mb-3 flex items-center gap-1 text-sm text-neutral-500 hover:text-neutral-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Vendor Directory
        </button>

        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-semibold tracking-tight text-neutral-900">{vendor.name}</h1>
              <StatusBadge status={vendor.status} />
            </div>
            <div className="mt-1 flex items-center gap-3 text-sm text-neutral-500">
              <span>{vendor.vendorCode}</span>
              <span>·</span>
              <span>{vendor.category}</span>
              <span>·</span>
              <RatingBadge rating={vendor.rating} />
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate(`/vendors/${vendor.id}/edit`)}
            className="flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-50"
          >
            <Pencil className="h-4 w-4" />
            Edit
          </button>
        </div>
      </div>

      <div className="overflow-x-auto border-b border-neutral-200">
        <nav className="flex min-w-max gap-1">
          {TABS.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              className={({ isActive }) =>
                cn(
                  "whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "border-brand-600 text-brand-700"
                    : "border-transparent text-neutral-500 hover:border-neutral-300 hover:text-neutral-700",
                )
              }
            >
              {tab.label}
            </NavLink>
          ))}
        </nav>
      </div>

      <Outlet context={{ vendor }} />
    </div>
  );
}
