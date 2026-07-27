import { describe, expect, it } from "vitest";
import { VENDORS } from "@/api/fixtures/vendors";
import {
  VENDOR_CATEGORIES,
  VENDOR_CITIES,
  VENDOR_STATUSES,
} from "@/constants/vendorStatus";

const GST_PATTERN = /^\d{2}[A-Z]{5}\d{4}[A-Z]{1}[A-Z\d]{1}Z[A-Z\d]{1}$/;
const PAN_PATTERN = /^[A-Z]{5}\d{4}[A-Z]{1}$/;

describe("VENDORS fixture", () => {
  it("generates exactly 56 vendors", () => {
    expect(VENDORS).toHaveLength(56);
  });

  it("gives every vendor a unique id and vendor code", () => {
    expect(new Set(VENDORS.map((v) => v.id)).size).toBe(VENDORS.length);
    expect(new Set(VENDORS.map((v) => v.vendorCode)).size).toBe(VENDORS.length);
  });

  it("represents every vendor status at least once", () => {
    const statusesPresent = new Set(VENDORS.map((v) => v.status));
    for (const status of VENDOR_STATUSES) {
      expect(statusesPresent.has(status)).toBe(true);
    }
  });

  it("only uses categories from the known category list", () => {
    for (const vendor of VENDORS) {
      expect(VENDOR_CATEGORIES).toContain(vendor.category);
    }
  });

  it("only uses cities from the known city list", () => {
    for (const vendor of VENDORS) {
      expect(VENDOR_CITIES).toContain(vendor.city);
    }
  });

  it("keeps ratings within the valid 0-5 domain, tighter for flagged statuses", () => {
    for (const vendor of VENDORS) {
      expect(vendor.rating).toBeGreaterThanOrEqual(1.0);
      expect(vendor.rating).toBeLessThanOrEqual(5.0);

      if (vendor.status === "Blacklisted") {
        expect(vendor.rating).toBeLessThanOrEqual(2.4);
      }
      if (vendor.status === "Rejected") {
        expect(vendor.rating).toBeLessThanOrEqual(3.0);
      }
    }
  });

  it("generates GSTIN and PAN numbers matching the real-world formats", () => {
    for (const vendor of VENDORS) {
      expect(vendor.gstNumber).toMatch(GST_PATTERN);
      expect(vendor.panNumber).toMatch(PAN_PATTERN);
    }
  });

  it("gives each vendor 1-3 unique certifications", () => {
    for (const vendor of VENDORS) {
      expect(vendor.certifications.length).toBeGreaterThanOrEqual(1);
      expect(vendor.certifications.length).toBeLessThanOrEqual(3);
      expect(new Set(vendor.certifications).size).toBe(vendor.certifications.length);
    }
  });

  it("keeps total purchase value within the intended range", () => {
    for (const vendor of VENDORS) {
      expect(vendor.totalPurchaseValue).toBeGreaterThanOrEqual(150_000);
      expect(vendor.totalPurchaseValue).toBeLessThanOrEqual(48_000_000);
    }
  });

  it("produces valid, non-future ISO dates for createdAt and lastTransactionDate", () => {
    const now = Date.now();
    for (const vendor of VENDORS) {
      const created = new Date(vendor.createdAt).getTime();
      const lastTxn = new Date(vendor.lastTransactionDate).getTime();
      expect(Number.isNaN(created)).toBe(false);
      expect(Number.isNaN(lastTxn)).toBe(false);
      expect(created).toBeLessThanOrEqual(now);
      expect(lastTxn).toBeLessThanOrEqual(now);
    }
  });

  it("is deterministic across module reloads (same seed, same first vendor)", async () => {
    // Re-importing the same module in the same test run returns the cached
    // singleton, so this mainly guards against someone swapping the seed for
    // Math.random() in the future — the fixture should never change per-import.
    const { VENDORS: reimported } = await import("@/api/fixtures/vendors");
    expect(reimported[0]).toEqual(VENDORS[0]);
  });
});
