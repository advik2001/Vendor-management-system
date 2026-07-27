import type { VendorStatus } from "@/types/vendor";

export const VENDOR_STATUSES: VendorStatus[] = [
  "Pending",
  "Approved",
  "Rejected",
  "On Hold",
  "Blacklisted",
];

export const VENDOR_STATUS_STYLES: Record<
  VendorStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  Approved: {
    label: "Approved",
    badgeClass: "bg-success-50 text-success-700 ring-1 ring-inset ring-success-500/30",
    dotClass: "bg-success-500",
  },
  Pending: {
    label: "Pending",
    badgeClass: "bg-warning-50 text-warning-700 ring-1 ring-inset ring-warning-500/30",
    dotClass: "bg-warning-500",
  },
  "On Hold": {
    label: "On Hold",
    badgeClass: "bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-500/30",
    dotClass: "bg-brand-500",
  },
  Rejected: {
    label: "Rejected",
    badgeClass: "bg-danger-50 text-danger-700 ring-1 ring-inset ring-danger-500/30",
    dotClass: "bg-danger-500",
  },
  Blacklisted: {
    label: "Blacklisted",
    badgeClass: "bg-neutral-800 text-neutral-50 ring-1 ring-inset ring-neutral-800",
    dotClass: "bg-neutral-900",
  },
};

export const VENDOR_CATEGORIES = [
  "Raw Materials",
  "Packaging",
  "Logistics",
  "IT Services",
  "Facility Management",
  "Consulting",
  "Manufacturing Equipment",
  "Office Supplies",
  "Construction",
  "Marketing Services",
] as const;

export const VENDOR_CITIES = [
  "Mumbai",
  "Delhi",
  "Bengaluru",
  "Hyderabad",
  "Chennai",
  "Pune",
  "Kolkata",
  "Ahmedabad",
  "Jaipur",
  "Noida",
] as const;
