import { db, networkDelay } from "@/api/db";

export interface VendorPricingSummary {
  vendorId: string;
  averageOrderValue: number;
  totalOrders: number;
}

/**
 * Vendors don't carry unit pricing in this mock (no line-item catalog), so
 * "pricing" for comparison purposes is derived from actual purchase order
 * amounts — average order value — rather than duplicating the vendor's own
 * `totalPurchaseValue` (which is fixture-seeded independently and already
 * shown elsewhere as the vendor's lifetime total; recomputing a second,
 * differently-sourced "total" here would show a conflicting number for the
 * same vendor across pages).
 */
export async function getVendorPricingSummary(vendorId: string): Promise<VendorPricingSummary> {
  await networkDelay();

  const orders = db.purchaseOrders.filter((po) => po.vendorId === vendorId);
  const totalOrders = orders.length;
  const totalValue = orders.reduce((sum, po) => sum + po.amount, 0);

  return {
    vendorId,
    averageOrderValue: totalOrders > 0 ? Math.round(totalValue / totalOrders) : 0,
    totalOrders,
  };
}
