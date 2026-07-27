# Module 1 — Vendor Dashboard

Depends on: shared `Vendor`/`PurchaseOrder` types and mock API from the general plan (§4–5).
Consumed by: none (entry page), but reuses `constants/vendorStatus.ts` for colors/labels.

## 1. Route & page

- Route: `/` (or `/dashboard`) — the default landing page after app load.
- File: `src/pages/dashboard/DashboardPage.tsx`, composed from smaller components in
  `src/pages/dashboard/components/` (e.g. `KpiGrid.tsx`, `PerformanceTrendChart.tsx`).

## 2. KPI Cards

| Card | Derivation |
|---|---|
| Total Vendors | `vendors.length` |
| Active Vendors | count where `status === "Approved"` |
| Blacklisted Vendors | count where `status === "Blacklisted"` |
| Pending Approvals | count where `status === "Pending"` |
| Average Vendor Rating | mean of `rating` across all vendors, 1 decimal |
| Active Purchase Orders | count of POs where `status === "Open" \| "In Progress"` |

- Component: `components/common/KpiCard.tsx` — props: `label`, `value`, `icon`, `trend?`
  (optional % delta vs. previous period, e.g. "+4% vs last month"), `onClick?` (deep-links into
  Vendor Directory pre-filtered, e.g. clicking "Pending Approvals" navigates to
  `/vendors?status=Pending`).
- Layout: responsive grid — 3 columns desktop, 2 columns tablet, 1 column mobile (ties into
  Module 8 breakpoints).
- Loading state: skeleton cards (fixed height, pulsing) while React Query fetches aggregate data.
- Data source: a dedicated `getDashboardSummary()` mock endpoint that pre-aggregates counts
  server-side (mirrors how a real backend would avoid shipping the full vendor list just to
  compute six numbers), rather than computing from a full `getVendors()` fetch on this page.

## 3. Charts (minimum 2 required — building all 4 since they're cheap once the data layer exists)

All charts follow the `dataviz` skill conventions for palette/typography consistency.

1. **Vendor Performance Trend** — line chart, X = month (last 6–12 months), Y = average
   rating or on-time delivery %. Data: `getPerformanceTrend()` mock endpoint returning monthly
   aggregates.
2. **Category-wise Vendor Distribution** — donut/pie chart, one slice per `category`, computed
   client-side from `vendors` (or `getDashboardSummary()` if pre-aggregated). Include a legend
   and %-labels; clicking a slice deep-links to `/vendors?category=X`.
3. **Monthly Purchase Value** — bar chart, X = month, Y = sum of PO value for that month. Data:
   `getMonthlyPurchaseValue()` mock endpoint.
4. **Vendor Rating Distribution** — histogram/bar chart bucketed by rating range (e.g. 0–1,
   1–2, … 4–5) or a simple bar per whole-star rating.

- Component wrapper: `components/charts/ChartCard.tsx` (title, optional date-range filter,
  loading/empty state) wrapping individual Recharts components in `components/charts/`.
- Empty/error state: if a chart's data array is empty, show a centered "No data for this
  period" message instead of an empty canvas.

## 4. Page-level interactions

- Optional date-range selector (e.g. Last 30/90/365 days) at the top of the page that
  re-queries the trend/purchase-value charts — nice-to-have, not blocking.
- All KPI cards and chart segments are clickable affordances into the Vendor Directory
  (cross-module dependency — directory must support the corresponding query params).

## 5. Types introduced

```ts
// src/types/dashboard.ts
interface DashboardSummary {
  totalVendors: number;
  activeVendors: number;
  blacklistedVendors: number;
  pendingApprovals: number;
  averageRating: number;
  activePurchaseOrders: number;
}
interface TrendPoint { month: string; value: number }
interface CategoryDistribution { category: string; count: number }
```

## 6. Mock API additions

- `getDashboardSummary(): Promise<DashboardSummary>`
- `getPerformanceTrend(range?: DateRange): Promise<TrendPoint[]>`
- `getMonthlyPurchaseValue(range?: DateRange): Promise<TrendPoint[]>`
- `getCategoryDistribution(): Promise<CategoryDistribution[]>`
- `getRatingDistribution(): Promise<{ bucket: string; count: number }[]>`

## 7. Acceptance criteria

- [ ] All 6 KPI cards render correct derived values from fixture data.
- [ ] At least 2 charts render with real (non-placeholder) mock data; recommend shipping all 4.
- [ ] Loading skeletons shown while data fetches; no layout shift once loaded.
- [ ] Empty-data states handled gracefully (won't happen with fixtures, but code defensively).
- [ ] Responsive at desktop/laptop/tablet.
- [ ] KPI cards and chart segments deep-link into the Vendor Directory with correct filters
      (can stub the query-param contract now, wire fully once Module 2 exists).
