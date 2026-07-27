# Module 2 — Vendor Directory

Depends on: shared `Vendor` type + mock API (general plan §4–5).
Produces: the reusable `data-table/` component set used again in Module 3 (Purchase History,
Documents sub-tables) and referenced by Module 1's deep-links.

Recommended to build early (see general plan §8) since it establishes the vendor dataset and
the reusable table used elsewhere.

## 1. Route & page

- Route: `/vendors`
- File: `src/pages/vendors/VendorDirectoryPage.tsx`
- Table state (filters, sort, page, visible columns, saved view) is reflected in the URL query
  string so links/bookmarks/back-button work correctly — also what powers Module 1's deep-links
  (e.g. `/vendors?status=Pending`).

## 2. Table columns

| Column | Sortable | Filterable | Notes |
|---|---|---|---|
| Vendor Name | ✓ | text search | clicking row (or name) opens Module 3 detail view |
| Vendor Code | ✓ | text search | |
| Category | ✓ | multi-select | values drawn from fixture data categories |
| Contact Person | ✓ | text search | |
| City | ✓ | multi-select | |
| Rating | ✓ | range slider (0–5) | rendered as stars or numeric badge |
| Status | ✓ | multi-select | badge colored via `constants/vendorStatus.ts` |
| Last Transaction | ✓ (date) | date range | formatted via `utils/formatters.ts` |
| Total Purchase Value | ✓ (numeric) | range | currency-formatted |

## 3. Core features

- **Search**: single global search box (debounced ~300ms) matching name/code/contact person,
  server-side (mock) filtered via `getVendors({ search, ... })` so it scales to large datasets.
- **Filters**: a filter bar/drawer combining the per-column filters above; "Clear all" affordance;
  active filter count badge.
- **Sorting**: single-column sort via TanStack Table, indicated with sort-direction icon in the
  header; passed to the mock API as `sortBy`/`sortDir` params (server-side sort, not client-side,
  to mirror real pagination behavior).
- **Pagination**: page-size selector (10/25/50/100) + page navigation; total-count display
  ("Showing 1–25 of 214"). Server-driven (mock API returns `{ data, total }`).
- **Sticky header**: table header remains visible on vertical scroll within the table container
  (CSS `position: sticky`), including on mobile/tablet horizontal-scroll layouts.
- **Responsive layout**: below a breakpoint, either (a) horizontal-scroll the table with sticky
  first column, or (b) collapse each row into a card layout — decide per Module 8's responsive
  plan; recommend horizontal scroll for data-integrity (users expect a data table, not a
  reformatted card list, in an enterprise tool).

## 4. Bonus features

- **Saved Views**: persist a named combination of filters/sort/visible columns
  (Zustand store, persisted to `localStorage`); dropdown to select/apply/delete a saved view;
  a "Save current view as…" action.
- **Column Selection**: a column-visibility popover (checkbox list, powered by TanStack Table's
  `getIsVisible`/`toggleVisibility`) so users can hide e.g. "Contact Person" on smaller screens.
- **Export Button**: exports the *currently filtered* result set (not just current page) to CSV
  via `utils/exporters.ts`; disabled state with tooltip while export is running for large sets.

## 5. Row actions

- Row click (or a dedicated "View" icon) → navigates to `/vendors/:id` (Module 3).
- Row-level overflow menu (kebab) for quick actions: "View Details", "Edit" (→ Module 4 form in
  edit mode), "Approve/Reject" shortcut if status is Pending (→ Module 6 flow).

## 6. Types introduced

```ts
// src/types/vendorTable.ts
interface VendorTableParams {
  search?: string;
  category?: string[];
  city?: string[];
  status?: VendorStatus[];
  ratingMin?: number;
  ratingMax?: number;
  page: number;
  pageSize: number;
  sortBy?: keyof Vendor;
  sortDir?: "asc" | "desc";
}
interface VendorTableResult { data: Vendor[]; total: number }
interface SavedView {
  id: string;
  name: string;
  params: VendorTableParams;
  visibleColumns: string[];
}
```

## 7. Mock API additions

- `getVendors(params: VendorTableParams): Promise<VendorTableResult>` — applies search/filter/
  sort/pagination against the in-memory fixture set.
- Saved views persisted client-side only (no backend endpoint needed — `localStorage` via
  Zustand's `persist` middleware is sufficient for this brief).

## 8. Acceptance criteria

- [ ] All 9 required columns render with correct formatting (currency, date, star rating, status
      badge).
- [ ] Search, filters, sort, and pagination all work together (e.g. filtering then sorting
      preserves filters; changing page size resets to page 1).
- [ ] Sticky header confirmed on a long (100+ row) result set.
- [ ] Responsive behavior verified at tablet width — no horizontally-clipped/unusable content.
- [ ] Saved views persist across a page reload.
- [ ] Column selection persists per saved view (or at least per session).
- [ ] Export produces a valid CSV matching the active filter set.
- [ ] Empty state ("No vendors match your filters") and loading skeleton both implemented.
