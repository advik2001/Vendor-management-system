import { describe, expect, it, vi } from "vitest";

// Skip the simulated 300-700ms network delay so this suite runs fast — the
// aggregation logic under test doesn't depend on timing.
vi.mock("@/api/db", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/api/db")>();
  return {
    ...actual,
    networkDelay: () => Promise.resolve(),
  };
});

const { db } = await import("@/api/db");
const {
  getCategoryDistribution,
  getDashboardSummary,
  getMonthlyPurchaseValue,
  getPerformanceTrend,
  getRatingDistribution,
} = await import("@/api/handlers/dashboard.api");

describe("getDashboardSummary", () => {
  it("matches a manual recomputation from the underlying db state", async () => {
    const summary = await getDashboardSummary();

    const expectedTotal = db.vendors.length;
    const expectedActive = db.vendors.filter((v) => v.status === "Approved").length;
    const expectedBlacklisted = db.vendors.filter((v) => v.status === "Blacklisted").length;
    const expectedPending = db.vendors.filter((v) => v.status === "Pending").length;
    const expectedActivePOs = db.purchaseOrders.filter(
      (po) => po.status === "Open" || po.status === "In Progress",
    ).length;
    const expectedAvgRating = Number(
      (db.vendors.reduce((sum, v) => sum + v.rating, 0) / db.vendors.length).toFixed(2),
    );

    expect(summary.totalVendors).toBe(expectedTotal);
    expect(summary.activeVendors).toBe(expectedActive);
    expect(summary.blacklistedVendors).toBe(expectedBlacklisted);
    expect(summary.pendingApprovals).toBe(expectedPending);
    expect(summary.activePurchaseOrders).toBe(expectedActivePOs);
    expect(summary.averageRating).toBe(expectedAvgRating);
  });

  it("keeps the average rating within the valid 0-5 range", async () => {
    const summary = await getDashboardSummary();
    expect(summary.averageRating).toBeGreaterThan(0);
    expect(summary.averageRating).toBeLessThanOrEqual(5);
  });
});

describe("getPerformanceTrend", () => {
  it("returns 12 months of data", async () => {
    const trend = await getPerformanceTrend();
    expect(trend).toHaveLength(12);
  });

  it("keeps every point within valid domains", async () => {
    const trend = await getPerformanceTrend();
    for (const point of trend) {
      expect(point.avgRating).toBeGreaterThanOrEqual(0);
      expect(point.avgRating).toBeLessThanOrEqual(5);
      expect(point.onTimeDeliveryPct).toBeGreaterThanOrEqual(0);
      expect(point.onTimeDeliveryPct).toBeLessThanOrEqual(100);
    }
  });
});

describe("getMonthlyPurchaseValue", () => {
  it("sums to the same grand total as the raw purchase order amounts", async () => {
    const monthly = await getMonthlyPurchaseValue();
    const totalFromChart = monthly.reduce((sum, m) => sum + m.value, 0);
    const totalFromOrders = db.purchaseOrders.reduce((sum, po) => sum + po.amount, 0);
    expect(totalFromChart).toBe(totalFromOrders);
  });

  it("produces one entry per distinct month present in the order data", async () => {
    const monthly = await getMonthlyPurchaseValue();
    const expectedLabels = new Set(
      db.purchaseOrders.map((po) =>
        new Date(po.date).toLocaleDateString("en-IN", { month: "short", year: "2-digit" }),
      ),
    );
    expect(monthly).toHaveLength(expectedLabels.size);
  });
});

describe("getCategoryDistribution", () => {
  it("sums to the total vendor count", async () => {
    const distribution = await getCategoryDistribution();
    const total = distribution.reduce((sum, c) => sum + c.count, 0);
    expect(total).toBe(db.vendors.length);
  });

  it("is sorted by count descending", async () => {
    const distribution = await getCategoryDistribution();
    for (let i = 1; i < distribution.length; i++) {
      expect(distribution[i - 1].count).toBeGreaterThanOrEqual(distribution[i].count);
    }
  });
});

describe("getRatingDistribution", () => {
  it("sums to the total vendor count across all 5 buckets", async () => {
    const distribution = await getRatingDistribution();
    expect(distribution).toHaveLength(5);
    const total = distribution.reduce((sum, b) => sum + b.count, 0);
    expect(total).toBe(db.vendors.length);
  });

  it("labels buckets in ascending order", async () => {
    const distribution = await getRatingDistribution();
    expect(distribution.map((b) => b.bucket)).toEqual([
      "0–1",
      "1–2",
      "2–3",
      "3–4",
      "4–5",
    ]);
  });
});
