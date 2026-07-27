import { describe, expect, it } from "vitest";
import { PURCHASE_ORDERS } from "@/api/fixtures/purchaseOrders";
import { VENDORS } from "@/api/fixtures/vendors";
import { VENDOR_CATEGORIES } from "@/constants/vendorStatus";

const VALID_STATUSES = ["Open", "In Progress", "Delivered", "Cancelled"];

describe("PURCHASE_ORDERS fixture", () => {
  it("generates 12 months x 22 orders = 264 purchase orders", () => {
    expect(PURCHASE_ORDERS).toHaveLength(264);
  });

  it("gives every order a unique id and PO number", () => {
    expect(new Set(PURCHASE_ORDERS.map((po) => po.id)).size).toBe(PURCHASE_ORDERS.length);
    expect(new Set(PURCHASE_ORDERS.map((po) => po.poNumber)).size).toBe(PURCHASE_ORDERS.length);
  });

  it("only uses valid PO statuses", () => {
    for (const po of PURCHASE_ORDERS) {
      expect(VALID_STATUSES).toContain(po.status);
    }
  });

  it("only uses categories from the known category list", () => {
    for (const po of PURCHASE_ORDERS) {
      expect(VENDOR_CATEGORIES).toContain(po.category);
    }
  });

  it("references a vendorId that actually exists in the VENDORS fixture", () => {
    const vendorIds = new Set(VENDORS.map((v) => v.id));
    for (const po of PURCHASE_ORDERS) {
      expect(vendorIds.has(po.vendorId)).toBe(true);
    }
  });

  it("keeps amounts within the intended range", () => {
    for (const po of PURCHASE_ORDERS) {
      expect(po.amount).toBeGreaterThanOrEqual(25_000);
      expect(po.amount).toBeLessThanOrEqual(3_200_000);
    }
  });

  it("always schedules delivery after the order date", () => {
    for (const po of PURCHASE_ORDERS) {
      expect(new Date(po.deliveryDate).getTime()).toBeGreaterThan(new Date(po.date).getTime());
    }
  });
});
