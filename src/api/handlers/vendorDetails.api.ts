import type { PurchaseOrder } from "@/types/vendor";
import type { TableResult } from "@/types/vendorTable";
import type {
  Contact,
  DocumentRecord,
  Issue,
  Payment,
  Project,
  TimelineEvent,
} from "@/types/vendorDetails";
import {
  db,
  getContactsForVendor,
  getDocumentsForVendor,
  getIssuesForVendor,
  getPaymentsForVendor,
  getProjectsForVendor,
  getTimelineForVendor,
  networkDelay,
} from "@/api/db";

export interface PurchaseHistoryParams {
  page: number;
  pageSize: number;
  sortBy?: keyof PurchaseOrder;
  sortDir?: "asc" | "desc";
}

export async function getVendorContacts(vendorId: string): Promise<Contact[]> {
  await networkDelay();
  return getContactsForVendor(vendorId);
}

export async function getVendorDocuments(vendorId: string): Promise<DocumentRecord[]> {
  await networkDelay();
  return getDocumentsForVendor(vendorId);
}

export async function getVendorPayments(vendorId: string): Promise<Payment[]> {
  await networkDelay();
  return getPaymentsForVendor(vendorId);
}

export async function getVendorProjects(vendorId: string): Promise<Project[]> {
  await networkDelay();
  return getProjectsForVendor(vendorId);
}

export async function getVendorIssues(vendorId: string): Promise<Issue[]> {
  await networkDelay();
  return getIssuesForVendor(vendorId);
}

export async function getVendorTimeline(vendorId: string): Promise<TimelineEvent[]> {
  await networkDelay();
  return getTimelineForVendor(vendorId);
}

export async function getVendorPurchaseHistory(
  vendorId: string,
  params: PurchaseHistoryParams,
): Promise<TableResult<PurchaseOrder>> {
  await networkDelay();

  let results = db.purchaseOrders.filter((po) => po.vendorId === vendorId);

  if (params.sortBy) {
    const key = params.sortBy;
    const dir = params.sortDir === "desc" ? -1 : 1;
    results = [...results].sort((a, b) => {
      const av = a[key];
      const bv = b[key];
      if (typeof av === "number" && typeof bv === "number") return (av - bv) * dir;
      return String(av).localeCompare(String(bv)) * dir;
    });
  } else {
    results = [...results].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  const total = results.length;
  const start = (params.page - 1) * params.pageSize;
  const data = results.slice(start, start + params.pageSize);

  return { data, total };
}
