import type { Vendor } from "@/types/vendor";
import type { TableResult } from "@/types/vendorTable";
import type { ApprovalAction } from "@/types/approval";
import { addTimelineEvent, db, networkDelay, updateVendorRecord } from "@/api/db";

export interface ApprovalQueueParams {
  page: number;
  pageSize: number;
  sortBy?: keyof Vendor;
  sortDir?: "asc" | "desc";
}

export async function getPendingApprovals(params: ApprovalQueueParams): Promise<TableResult<Vendor>> {
  await networkDelay();

  let results = db.vendors.filter((v) => v.status === "Pending" || v.status === "On Hold");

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
    // Default: oldest submissions first, so the queue reads like a real backlog.
    results = [...results].sort((a, b) => new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime());
  }

  const total = results.length;
  const start = (params.page - 1) * params.pageSize;
  const data = results.slice(start, start + params.pageSize);

  return { data, total };
}

const ACTION_TO_STATUS: Record<ApprovalAction["action"], Vendor["status"]> = {
  Approve: "Approved",
  Reject: "Rejected",
  RequestChanges: "On Hold",
};

const ACTION_VERB: Record<ApprovalAction["action"], string> = {
  Approve: "approved",
  Reject: "rejected",
  RequestChanges: "sent back for changes",
};

export async function submitApprovalAction(payload: ApprovalAction): Promise<Vendor> {
  await networkDelay();

  const nextStatus = ACTION_TO_STATUS[payload.action];
  const vendor = updateVendorRecord(payload.vendorId, { status: nextStatus });
  if (!vendor) {
    throw new Error(`Vendor ${payload.vendorId} not found`);
  }

  const description = payload.comment
    ? `Vendor ${ACTION_VERB[payload.action]}: ${payload.comment}`
    : `Vendor ${ACTION_VERB[payload.action]}`;

  addTimelineEvent(payload.vendorId, {
    id: `evt-${payload.vendorId}-approval-${Date.now()}`,
    type: payload.comment ? "comment" : "status_change",
    actor: "Approvals Team",
    timestamp: new Date().toISOString(),
    description,
  });

  return vendor;
}
