import { describe, expect, it } from "vitest";
import {
  VENDOR_CATEGORIES,
  VENDOR_CITIES,
  VENDOR_STATUSES,
  VENDOR_STATUS_STYLES,
} from "@/constants/vendorStatus";

describe("VENDOR_STATUS_STYLES", () => {
  it("defines a style entry for every status in VENDOR_STATUSES", () => {
    for (const status of VENDOR_STATUSES) {
      expect(VENDOR_STATUS_STYLES[status]).toBeDefined();
      expect(VENDOR_STATUS_STYLES[status].label).toBeTruthy();
      expect(VENDOR_STATUS_STYLES[status].badgeClass).toBeTruthy();
    }
  });

  it("has no two statuses sharing the exact same badge class (visually distinct)", () => {
    const badgeClasses = Object.values(VENDOR_STATUS_STYLES).map((s) => s.badgeClass);
    expect(new Set(badgeClasses).size).toBe(badgeClasses.length);
  });
});

describe("VENDOR_CATEGORIES / VENDOR_CITIES", () => {
  it("has no duplicate categories", () => {
    expect(new Set(VENDOR_CATEGORIES).size).toBe(VENDOR_CATEGORIES.length);
  });

  it("has no duplicate cities", () => {
    expect(new Set(VENDOR_CITIES).size).toBe(VENDOR_CITIES.length);
  });

  it("is non-empty (dashboard/filters need at least one option)", () => {
    expect(VENDOR_CATEGORIES.length).toBeGreaterThan(0);
    expect(VENDOR_CITIES.length).toBeGreaterThan(0);
  });
});
