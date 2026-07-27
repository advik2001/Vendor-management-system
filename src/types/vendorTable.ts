import type { Vendor, VendorStatus } from "@/types/vendor";

export interface VendorTableParams {
  search?: string;
  category?: string[];
  city?: string[];
  status?: VendorStatus[];
  ratingMin?: number;
  ratingMax?: number;
  page: number;
  pageSize: number;
  sortBy?: keyof Vendor;
  sortDir?: "asc" | "desc";
}

export interface TableResult<T> {
  data: T[];
  total: number;
}

export type VendorTableResult = TableResult<Vendor>;

export interface SavedView {
  id: string;
  name: string;
  params: Omit<VendorTableParams, "page" | "pageSize">;
  visibleColumns: string[];
}
