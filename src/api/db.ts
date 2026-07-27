import type { Vendor } from "@/types/vendor";
import { VENDORS } from "./fixtures/vendors";
import { PURCHASE_ORDERS } from "./fixtures/purchaseOrders";
import { PERFORMANCE_TREND } from "./fixtures/performanceTrend";

// In-memory "database" backing the mock API layer. A real backend would own
// this state; here it's just the fixture arrays, mutable so create/update
// flows write back to it. Only api/handlers/*.api.ts files should import from
// this module — everything else goes through a handler function.
export const db = {
  vendors: VENDORS,
  purchaseOrders: PURCHASE_ORDERS,
  performanceTrend: PERFORMANCE_TREND,
};

export function addVendor(vendor: Vendor): void {
  db.vendors.push(vendor);
}

export function updateVendorRecord(id: string, patch: Partial<Vendor>): Vendor | undefined {
  const vendor = db.vendors.find((v) => v.id === id);
  if (!vendor) return undefined;
  Object.assign(vendor, patch, { updatedAt: new Date().toISOString() });
  return vendor;
}

// Per-vendor related records (contacts, documents, payments, projects, issues,
// timeline, performance) live in their own fixture files since they're keyed
// maps rather than flat arrays — re-exported here so handlers still only ever
// import from "@/api/db" for anything fixture-backed.
export {
  getContactsForVendor,
  getDocumentsForVendor,
  getPaymentsForVendor,
  getProjectsForVendor,
  getIssuesForVendor,
  getTimelineForVendor,
  setContactsForVendor,
  setDocumentsForVendor,
  addTimelineEvent,
} from "./fixtures/vendorDetails";

export {
  getPerformanceForVendor,
  getPerformanceTrendForVendor,
  buildDefaultPerformance,
  setPerformanceForVendor,
} from "./fixtures/performance";

/** Simulated network latency so loading states are real, not instantaneous. */
export function networkDelay(minMs = 300, maxMs = 700): Promise<void> {
  const ms = Math.random() * (maxMs - minMs) + minMs;
  return new Promise((resolve) => setTimeout(resolve, ms));
}
