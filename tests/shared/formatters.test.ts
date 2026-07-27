import { describe, expect, it } from "vitest";
import {
  formatCompactCurrency,
  formatCompactNumber,
  formatCurrency,
  formatDate,
  formatRating,
} from "@/utils/formatters";

describe("formatCurrency", () => {
  it("formats a whole rupee amount with the ₹ symbol and no decimals", () => {
    expect(formatCurrency(150000)).toBe("₹1,50,000");
  });

  it("uses Indian digit grouping (lakh/crore), not Western grouping", () => {
    // 48,00,000 in Indian grouping vs 4,800,000 in Western grouping
    expect(formatCurrency(4_800_000)).toBe("₹48,00,000");
  });
});

describe("formatCompactCurrency", () => {
  it("compacts large values into a short crore/lakh form", () => {
    const result = formatCompactCurrency(30_000_000);
    expect(result).toMatch(/^₹3\s*Cr$/);
  });
});

describe("formatDate", () => {
  it("renders an ISO date as day-month-year", () => {
    expect(formatDate("2026-01-15T00:00:00.000Z")).toBe("15 Jan 2026");
  });
});

describe("formatRating", () => {
  it("always shows exactly one decimal place", () => {
    expect(formatRating(4)).toBe("4.0");
    expect(formatRating(3.86)).toBe("3.9");
  });
});

describe("formatCompactNumber", () => {
  it("compacts thousands using a K suffix", () => {
    expect(formatCompactNumber(1200)).toBe("1.2K");
  });

  it("leaves small numbers unabbreviated", () => {
    expect(formatCompactNumber(56)).toBe("56");
  });
});
