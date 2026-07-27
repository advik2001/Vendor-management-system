import type { Notification } from "@/types/notification";
import { db, getDocumentsForVendor, getPaymentsForVendor, networkDelay } from "@/api/db";

const LOW_RATING_THRESHOLD = 3.0;
const RECENT_PAYMENT_WINDOW_DAYS = 45;

function daysBetween(a: number, b: number): number {
  return Math.abs(a - b) / 86_400_000;
}

/**
 * Notifications are derived at call time by scanning the current fixture/mock
 * state against the 5 trigger conditions — there's no persistent event log,
 * so this always reflects whatever has happened in the session so far
 * (new vendor submissions, approval actions, etc.).
 *
 * Payments and purchase orders are aggregated to ONE notification per vendor
 * (not one per overdue invoice/late PO) — a vendor with 4 overdue invoices is
 * one actionable item ("4 payments overdue"), not 4 separate alerts. Without
 * this, ~300 mock payments across 56 vendors produce a notification feed with
 * hundreds of near-duplicate entries, which stops reading as a curated list.
 */
export function generateNotifications(): Notification[] {
  const now = Date.now();
  const notifications: Notification[] = [];

  for (const vendor of db.vendors) {
    if (vendor.status === "Pending") {
      notifications.push({
        id: `notif-approval-${vendor.id}`,
        type: "ApprovalPending",
        severity: "info",
        vendorId: vendor.id,
        vendorName: vendor.name,
        message: `${vendor.name} is awaiting approval`,
        createdAt: vendor.updatedAt,
        read: false,
        linkTo: "/approvals",
      });
    }

    if (vendor.rating > 0 && vendor.rating < LOW_RATING_THRESHOLD) {
      notifications.push({
        id: `notif-rating-${vendor.id}`,
        type: "LowRating",
        severity: "warning",
        vendorId: vendor.id,
        vendorName: vendor.name,
        message: `${vendor.name}'s rating has dropped to ${vendor.rating.toFixed(1)}`,
        createdAt: vendor.updatedAt,
        read: false,
        linkTo: `/vendors/${vendor.id}/performance`,
      });
    }

    for (const doc of getDocumentsForVendor(vendor.id)) {
      if (doc.status === "Expiring" || doc.status === "Expired") {
        notifications.push({
          id: `notif-doc-${doc.id}`,
          type: "DocumentExpiring",
          severity: doc.status === "Expired" ? "critical" : "warning",
          vendorId: vendor.id,
          vendorName: vendor.name,
          message: `${doc.type} for ${vendor.name} is ${doc.status.toLowerCase()}${
            doc.expiresAt ? ` (${doc.status === "Expired" ? "expired" : "expires"} soon)` : ""
          }`,
          createdAt: doc.expiresAt ?? doc.uploadedAt,
          read: false,
          linkTo: `/vendors/${vendor.id}/documents`,
        });
      }
    }

    const duePayments = getPaymentsForVendor(vendor.id).filter((payment) => {
      const isOverdue = payment.status === "Overdue";
      const isRecentPending =
        payment.status === "Pending" &&
        daysBetween(now, new Date(payment.date).getTime()) <= RECENT_PAYMENT_WINDOW_DAYS;
      return isOverdue || isRecentPending;
    });
    if (duePayments.length > 0) {
      const overdueCount = duePayments.filter((p) => p.status === "Overdue").length;
      const mostRecent = duePayments.reduce((latest, p) =>
        new Date(p.date) > new Date(latest.date) ? p : latest,
      );
      notifications.push({
        id: `notif-payment-${vendor.id}`,
        type: "PaymentDue",
        severity: overdueCount > 0 ? "critical" : "warning",
        vendorId: vendor.id,
        vendorName: vendor.name,
        message:
          duePayments.length === 1
            ? `Payment ${duePayments[0].reference} for ${vendor.name} is ${duePayments[0].status.toLowerCase()}`
            : `${duePayments.length} payments for ${vendor.name} are due or overdue${
                overdueCount > 0 ? ` (${overdueCount} overdue)` : ""
              }`,
        createdAt: mostRecent.date,
        read: false,
        linkTo: `/vendors/${vendor.id}/payments`,
      });
    }
  }

  const delayedByVendor = new Map<string, { count: number; latestDeliveryDate: string }>();
  for (const po of db.purchaseOrders) {
    const isOpenOrInProgress = po.status === "Open" || po.status === "In Progress";
    const isPastDelivery = new Date(po.deliveryDate).getTime() < now;
    if (!isOpenOrInProgress || !isPastDelivery) continue;

    const existing = delayedByVendor.get(po.vendorId);
    if (!existing || new Date(po.deliveryDate) > new Date(existing.latestDeliveryDate)) {
      delayedByVendor.set(po.vendorId, {
        count: (existing?.count ?? 0) + 1,
        latestDeliveryDate: po.deliveryDate,
      });
    } else {
      existing.count += 1;
    }
  }
  for (const [vendorId, { count, latestDeliveryDate }] of delayedByVendor) {
    const vendor = db.vendors.find((v) => v.id === vendorId);
    if (!vendor) continue;
    notifications.push({
      id: `notif-delay-${vendorId}`,
      type: "DelayedDelivery",
      severity: "warning",
      vendorId: vendor.id,
      vendorName: vendor.name,
      message:
        count === 1
          ? `A purchase order for ${vendor.name} is past its delivery date`
          : `${count} purchase orders for ${vendor.name} are past their delivery date`,
      createdAt: latestDeliveryDate,
      read: false,
      linkTo: `/vendors/${vendor.id}/purchase-history`,
    });
  }

  return notifications.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function getNotifications(): Promise<Notification[]> {
  await networkDelay();
  return generateNotifications();
}
