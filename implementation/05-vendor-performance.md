# Module 5 — Vendor Performance

Depends on: `Vendor` type, `Issue`/`Payment` types (Module 3), `dataviz` chart conventions
(Module 1).
Feeds: Module 3's Performance tab (condensed embed) and Module 7's "Low Vendor Rating"
notifications.

## 1. Route & page

- Standalone route: `/performance/:vendorId` (full report — linked from Module 3's Performance
  tab's "View full performance report").
- Also embeddable as a component (`PerformanceSummary.tsx`) inside Module 3's tab, so build the
  scorecards/chart as standalone components from the start rather than a page-only layout.
- File: `src/pages/performance/VendorPerformancePage.tsx`.

## 2. Score displays

| Metric | Presentation |
|---|---|
| Quality Score | 0–100 gauge or progress ring with label |
| Delivery Score | 0–100 gauge/progress ring |
| Response Time | metric card, e.g. "Avg 4.2 hrs" with a good/warning/poor color threshold |
| Payment History | status summary (On-time %, count of overdue payments) derived from Module 3's Payment data |
| Risk Score | Low/Medium/High badge, derived from a weighted combination of the above (documented formula, not a black box) |
| Vendor Rating | the same 0–5 star rating shown elsewhere, for consistency |

- Component: `components/common/ScoreCard.tsx` (reused across all 5 numeric scores) with a
  consistent visual language (color scale from the `dataviz` skill's sequential/diverging
  palette guidance) so "good vs. bad" reads the same way across every score.
- Risk Score formula (documented, adjustable): e.g.
  `risk = f(1 - qualityScore, 1 - deliveryScore, overduePaymentRate, openIssueCount)` mapped to
  Low/Medium/High bands — implemented in `utils/riskScore.ts` so it's testable in isolation.

## 3. Trend Graph

- Line chart, same family as Module 1's Vendor Performance Trend but scoped to a single vendor
  and showing multiple series (Quality, Delivery, Rating) over the last 6–12 months, so trends
  can be compared. Reuses `components/charts/` primitives from Module 1.

## 4. Recent Issues

- Compact list (not full table) of the most recent 3–5 issues from Module 3's Issues data,
  with severity badge and a "View all issues" link to the Issues Raised tab.

## 5. Types introduced

```ts
// src/types/performance.ts
interface PerformanceScores {
  vendorId: string;
  qualityScore: number;      // 0-100
  deliveryScore: number;     // 0-100
  avgResponseTimeHours: number;
  onTimePaymentRate: number; // 0-1
  overduePaymentCount: number;
  riskScore: "Low" | "Medium" | "High";
  rating: number;            // 0-5
}
interface PerformanceTrendSeries {
  month: string;
  qualityScore: number;
  deliveryScore: number;
  rating: number;
}
```

## 6. Mock API additions

- `getVendorPerformance(vendorId): Promise<PerformanceScores>`
- `getVendorPerformanceTrend(vendorId): Promise<PerformanceTrendSeries[]>`
- (Recent Issues reuses `getVendorIssues(id)` from Module 3 — no new endpoint.)

## 7. Acceptance criteria

- [ ] All 6 metrics/scores displayed with clear visual encoding (not just raw numbers).
- [ ] Risk Score derivation is documented in code (a named function, not inline arithmetic
      scattered across the component).
- [ ] Trend graph shows multiple comparable series over time.
- [ ] Recent Issues list links correctly to the full Issues tab.
- [ ] Component is usable both as a standalone page and embedded in Module 3's tab without
      duplicating logic.
- [ ] Responsive at tablet width (score cards reflow from a row to a grid/stack).
