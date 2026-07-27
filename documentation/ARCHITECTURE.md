# Vendor Management System — Architecture

> **This is a living document.** It is updated at the end of every module, not written
> once and left to rot. If you're reading this to understand "how does the app work
> right now," this file — not the original `implementation/` plans — is the source of
> truth, since the plans describe intent and this describes what's actually built.
> Last updated: **2026-07-27**, after all 8 modules (Dashboard, Vendor Directory,
> Vendor Details, Create Vendor, Vendor Performance, Approval Workflow,
> Notifications, Responsive Experience) + test infrastructure + a post-launch
> Vendor Comparison feature (not one of the original 8 modules — see §7a).

---

## 1. What this is

A frontend-only Vendor Management System. There is no real backend — all data comes
from an in-memory mock API layer seeded with deterministic fixture data (see §5).
The app is a single-page React application intended for static deployment (Vercel/
Netlify/S3+CloudFront); nothing here requires a server runtime.

## 2. Module status

| # | Module | Status | Notes |
|---|---|---|---|
| — | Scaffolding (build tooling, folder structure, mock data layer, app shell) | ✅ Done | |
| 1 | Vendor Dashboard | ✅ Done | KPI cards + 4 charts |
| 2 | Vendor Directory | ✅ Done | Search/filter/sort/pagination, saved views, column selection, CSV export |
| 3 | Vendor Details | ✅ Done | All 9 tabs, nested routes |
| 4 | Create Vendor | ✅ Done | Full RHF+Zod form, reused for Edit mode |
| 5 | Vendor Performance | ✅ Done | Standalone page + embedded summary in Module 3's Performance tab |
| 6 | Approval Workflow | ✅ Done | Queue + drawer, role-gated actions, confirm step, mock auth |
| 7 | Notifications | ✅ Done | Bell dropdown + full page, 5 trigger types, toasts |
| 8 | Responsive Experience | ✅ Done | Cross-module audit at desktop/laptop/tablet; several breakpoint fixes applied |

All 8 modules are now implemented. Remaining open items are enhancement-level, not
missing scope — see the decision log for what was explicitly deferred/simplified.

**Beyond the 8 modules**: a **Vendor Comparison** view (`/compare`) was added on
direct user request, after all 8 modules — side-by-side comparison of up to 4
vendors on pricing, ratings, delivery performance, certifications, and risk score.
It's a new nav item and its own route, not a sub-feature of any numbered module —
see §7a.

Update this table's status column as each module lands — that's the fastest way for
anyone (including future-you) to see project state at a glance.

## 3. Tech stack (as installed, not just planned)

| Concern | Choice | Version (see `package.json` for exact) |
|---|---|---|
| Framework | React + TypeScript | React 19, TS ~6.0 |
| Build tool | Vite | v8 |
| Styling | Tailwind CSS (v4, CSS-first config via `@theme`) | v4 |
| Routing | React Router (data-style `<Routes>`) | v7 |
| Server-state | TanStack Query | v5 |
| Data table | TanStack Table (headless, manual sort/pagination — server-driven) | v8 |
| Charts | Recharts | v3 |
| Forms | React Hook Form + Zod (`@hookform/resolvers/zod`) | |
| Global client state | Zustand (+ `persist` middleware for saved views) | v5 |
| Icons | lucide-react | |
| Linting | oxlint (fast Rust-based linter, replaces ESLint) | |
| Testing | Vitest + React Testing Library (jsdom environment) | Vitest v4 |

Deviations from the original general plan (`implementation/00-general-implementation-plan.md`):
- **shadcn/ui was never adopted, across all 8 modules.** Every UI primitive needed
  (Card, Skeleton, form fields, filter popovers, row-action menus, and — the one
  that seemed most likely to force the issue — Module 6's approval confirmation
  modal) was hand-rolled instead of pulling in the shadcn CLI/Radix dependency
  tree: `components/ui/ConfirmDialog.tsx` is a plain fixed-position overlay, no
  focus-trap/portal library needed for this app's actual interaction complexity.
  If a future module needs true focus-trapping (nested modals, complex
  keyboard-nav menus), shadcn is still the fallback plan — it just never became
  necessary here.
- **oxlint instead of ESLint+Prettier.** The Vite scaffold defaulted to oxlint; it's
  fast and sufficient for a project this size, so it was kept rather than swapped.
- **Currency/locale**: implemented as ₹ (INR) with Indian number grouping
  (`utils/formatters.ts`), per the general plan's open question — not yet explicitly
  confirmed by the user, revisit if wrong.
- **`Vendor` type extended** beyond the general plan's original shape with optional
  `addressLine1` / `addressLine2` / `pincode` (Module 4's Create Vendor form collects
  a full address, but the original type only had city/state/country) — see §4.
- **Auth is fully mocked, by design.** `context/AuthContext.tsx` holds a client-side
  `role` (`Approver` / `Requester` / `Viewer`) with no login flow, switchable via a
  visibly-dev-only "Demo role" selector in the topbar. This is exactly what
  Module 6's plan called for (a role switcher to demonstrate gating, "clearly
  marked as a demo affordance, not shipped auth") — not a placeholder for
  something more real to come later.

## 4. Folder structure (current)

```
src/
├── api/
│   ├── db.ts                      # in-memory store + networkDelay() + addVendor/updateVendorRecord
│   │                               # + re-exports the per-vendor fixture getters/setters below
│   ├── fixtures/                  # deterministic seeded mock data generators
│   │   ├── seededRandom.ts        # mulberry32 PRNG + pick/pickMultiple/randomInt/randomFloat helpers
│   │   ├── vendors.ts             # 56 generated Vendor records
│   │   ├── purchaseOrders.ts      # ~264 generated PurchaseOrder records
│   │   ├── performanceTrend.ts    # 12-month dashboard-wide avgRating/onTimeDelivery series (Module 1)
│   │   ├── vendorDetails.ts       # per-vendor Contacts/Documents/Payments/Projects/Issues/Timeline,
│   │   │                          # keyed by Map<vendorId, T[]>; get/set functions exported
│   │   └── performance.ts         # per-vendor PerformanceScores + 9-month PerformanceTrendSeries
│   └── handlers/
│       ├── dashboard.api.ts       # Module 1: summary + 4 chart endpoints
│       ├── vendors.api.ts         # getVendors (search/filter/sort/paginate), getVendorById,
│       │                          # createVendor, updateVendor, uploadDocument
│       ├── vendorDetails.api.ts   # getVendorContacts/Documents/Payments/Projects/Issues/Timeline,
│       │                          # getVendorPurchaseHistory (paginated, reuses PURCHASE_ORDERS)
│       ├── performance.api.ts     # getVendorPerformance, getVendorPerformanceTrend
│       ├── approvals.api.ts       # getPendingApprovals, submitApprovalAction (Module 6)
│       ├── notifications.api.ts   # generateNotifications (pure function, scans db state) +
│       │                          # getNotifications (Module 7)
│       └── comparison.api.ts      # getVendorPricingSummary — avg order value from purchase
│                                  # orders, for the Vendor Comparison view (see §7a)
├── components/
│   ├── ui/                        # Card, Skeleton, ConfirmDialog — hand-rolled primitives
│   ├── common/                    # KpiCard, StatusBadge, RatingBadge, ScoreCard, Timeline,
│   │                              # NotificationBell, ToastContainer — cross-module reusable
│   │                              # presentational components
│   ├── charts/                    # ChartCard wrapper, ChartTooltip, one component per Module 1
│   │                              # chart, + VendorPerformanceTrendChart (Module 5, multi-series)
│   ├── data-table/                # DataTable<T> (generic, TanStack Table-backed, sticky header,
│   │                              # server-driven sort/paginate) + DataTablePagination,
│   │                              # MultiSelectFilter, ColumnVisibilityMenu, SavedViewsMenu,
│   │                              # RowActionsMenu — built for Module 2, reused by Module 3's
│   │                              # Purchase History tab and Module 6's queue
│   ├── forms/                     # FormSection, TextField, SelectField, PhoneField,
│   │                               # RepeatableFieldArray, TagInput, FileUploadField — built for
│   │                               # Module 4, reused as-is for Edit Vendor mode
│   └── comparison/
│       └── VendorPicker.tsx       # search-to-add input for the Vendor Comparison view (§7a)
├── constants/
│   ├── chartPalette.ts            # validated dataviz-skill hex values incl. CHART_CATEGORICAL
│   │                              # (slots 1-3) for multi-series charts (see §6)
│   ├── vendorStatus.ts            # VendorStatus enum, badge styles, category/city lists
│   ├── vendorForm.ts              # PAYMENT_TERMS, CERTIFICATIONS, DOCUMENT_TYPES,
│   │                              # REQUIRED_DOCUMENT_TYPES, file-upload constraints — shared
│   │                              # between the vendors fixture generator and the Create Vendor form
│   └── routes.ts                  # route path constants
├── context/
│   └── AuthContext.tsx            # mocked current-user role (Approver/Requester/Viewer) — Module 6
├── hooks/
│   ├── useDashboard.ts            # Module 1 React Query hooks
│   ├── useVendors.ts              # useVendorsList, useVendor, useCreateVendor, useUpdateVendor
│   ├── useVendorDetails.ts        # one hook per Module 3 tab's data dependency
│   ├── usePerformance.ts          # useVendorPerformance, useVendorPerformanceTrend
│   ├── useApprovals.ts            # useApprovalQueue, useSubmitApprovalAction (Module 6)
│   └── useVendorComparison.ts     # useVendorComparisonData — useQueries across a dynamic
│                                  # vendor-id list (§7a)
├── layouts/
│   └── AppLayout.tsx              # sidebar + topbar shell, responsive off-canvas nav,
│                                  # role switcher + live NotificationBell
├── pages/
│   ├── dashboard/DashboardPage.tsx
│   ├── vendors/
│   │   ├── VendorDirectoryPage.tsx   # Module 2
│   │   ├── VendorDetailsPage.tsx     # Module 3 shell (header + tab nav + <Outlet/>)
│   │   └── tabs/                     # OverviewTab, ContactsTab, PerformanceTab,
│   │                                 # PurchaseHistoryTab, DocumentsTab, PaymentsTab,
│   │                                 # ProjectsTab, IssuesTab, AuditTimelineTab
│   ├── vendor-form/VendorFormPage.tsx   # Module 4 — handles both /vendors/new and
│   │                                    # /vendors/:vendorId/edit via the same component
│   ├── performance/
│   │   ├── PerformanceSummary.tsx    # Module 5 — score cards + trend chart + recent issues;
│   │   │                            # takes a `variant: "full" | "embedded"` prop so it can be
│   │   │                            # reused inside Module 3's Performance tab unmodified
│   │   └── VendorPerformancePage.tsx # standalone page wrapping PerformanceSummary
│   ├── approvals/
│   │   ├── ApprovalQueuePage.tsx     # Module 6 — queue table, ?review=<vendorId> opens the drawer
│   │   └── ApprovalDrawer.tsx        # side panel (full-screen at ≤lg) — timeline, comment,
│   │                                 # Approve/Reject/Request Changes, role-gated
│   ├── notifications/
│   │   └── NotificationsPage.tsx     # Module 7 — full list, type + read/unread filters
│   └── comparison/
│       ├── VendorComparePage.tsx     # picker + chips, URL-synced via ?ids= (§7a)
│       └── VendorComparisonTable.tsx # the metrics matrix — vendors as columns, metrics as
│                                     # rows, best-value-per-row highlighting
├── routes/
│   └── AppRoutes.tsx              # <Routes> tree — see §7
├── store/
│   ├── savedViewsStore.ts         # Zustand + persist middleware, Module 2 saved table views
│   ├── notificationStore.ts       # Zustand (session-only), Module 7's notification feed +
│   │                              # read/unread state — hydrated once from generateNotifications()
│   └── toastStore.ts              # Zustand (session-only), ephemeral toast queue — Module 7
├── types/
│   ├── vendor.ts                  # Vendor, VendorStatus, BankDetails, PurchaseOrder
│   ├── dashboard.ts               # DashboardSummary, TrendPoint, PerformanceTrendPoint, ...
│   ├── vendorTable.ts             # VendorTableParams, generic TableResult<T>, SavedView
│   ├── vendorDetails.ts           # Contact, DocumentRecord, Payment, Project, Issue, TimelineEvent
│   ├── vendorForm.ts              # VendorFormValues and its nested shapes (form-side types;
│   │                              # the Zod schema in utils/validators.ts is the source of truth,
│   │                              # this file's types are inferred from it where practical)
│   ├── performance.ts             # PerformanceScores, PerformanceTrendSeries, RiskLevel
│   ├── approval.ts                # ApprovalComment, ApprovalActionType, ApprovalAction
│   └── notification.ts            # NotificationType, NotificationSeverity, Notification
├── utils/
│   ├── cn.ts                      # clsx + tailwind-merge helper
│   ├── formatters.ts              # currency/date/rating/compact-number formatting
│   ├── validators.ts              # Zod schemas for the Create/Edit Vendor form
│   ├── exporters.ts               # exportToCsv() — Module 2's Export button
│   ├── riskScore.ts               # calculateRiskScore() — documented formula, Module 5
│   └── performanceTone.ts         # toneForScore/Rate/ResponseTime/Risk — extracted from
│                                  # PerformanceSummary so the comparison table (§7a) reuses
│                                  # the exact same good/warning/critical thresholds
├── App.tsx                        # QueryClientProvider + AuthProvider + BrowserRouter +
│                                  # AppRoutes + ToastContainer
└── main.tsx                       # ReactDOM root
```

Only `services/` and `assets/icons/` remain unused placeholders now — every other
folder reserved in the general plan has a real module using it.

Outside `src/`, there's also a top-level `tests/` folder (one subfolder per module,
mirroring `implementation/`) — see §12 for its current status.

## 5. Mock data & API architecture

There is no network in this app — `api/db.ts` holds fixture arrays in memory, and
`api/handlers/*.api.ts` files are the only modules allowed to read from it directly.
Everything else (hooks, components) goes through a handler function, never `db`
directly — this is the seam that would be cut over to real HTTP calls later.

- **Deterministic generation**: fixtures use a seeded PRNG (`seededRandom.ts`,
  mulberry32) rather than `Math.random()`, so the dataset — and therefore dashboard
  aggregates and chart shapes — is stable across reloads and between dev sessions.
  Different fixture files use different seeds so they vary independently.
- **Simulated latency**: `networkDelay()` adds a random 300–700ms delay to every
  handler call so loading states are real and observable, not instantaneous.
- **Pre-aggregation at the handler layer**: `dashboard.api.ts` computes KPI sums,
  monthly rollups, and distributions from the raw fixture arrays — mirroring how a
  real backend would pre-aggregate rather than shipping the full vendor list to the
  client just to compute six numbers.
- **Per-vendor related records are Maps, not arrays.** `vendorDetails.ts` and
  `performance.ts` each build a `Map<vendorId, T[]>` once at module load (looping
  over `VENDORS` in order, reusing the same style of seeded generation) and expose
  `getXForVendor(id)` / `setXForVendor(id, ...)` functions rather than a flat array
  handlers filter — there's no "filter 264 payments down to one vendor's 6" scan
  needed, it's a direct Map lookup.
- **Related-record dates are bounded by the vendor's own tenure.** Documents,
  payments, projects, and issues all cap their "days ago" random draw at the
  vendor's actual age (`Date.now() - vendor.createdAt`), not an independent fixed
  range — otherwise a vendor created 60 days ago could end up with a document
  "uploaded" 400 days ago, which produced exactly that nonsensical audit-timeline
  ordering during Module 3 verification (fixed — see the decision log).
- **Mutations are in-memory and per-tab only.** `createVendor`/`updateVendor` push
  or patch directly into `db.vendors` (and the related-record Maps) via `addVendor`/
  `updateVendorRecord`. This is real enough that creating a vendor and immediately
  navigating to its detail page works perfectly within the same session — but there
  is no persistence layer, so a hard page reload (or a fresh tab) regenerates the
  original 56-vendor fixture set from scratch and any created/edited vendor is gone.
  This is expected given "mock APIs are acceptable," not a bug — but don't be
  surprised by it, and don't try to test created-vendor state across a page reload.
- **Notifications aggregate per vendor, not per record.** `notifications.api.ts`'s
  `generateNotifications()` scans every vendor's payments and every purchase order
  each time it runs (see §7). Early on this produced one notification *per overdue
  payment* and *per delayed PO* — with ~300 mock payments across 56 vendors, that's
  a feed with hundreds of near-duplicate entries ("Payment X overdue", "Payment Y
  overdue" for the same vendor back to back). Fixed by aggregating to one
  `PaymentDue`/`DelayedDelivery` notification per vendor (e.g. "3 payments for Acme
  Corp are due or overdue (2 overdue)") — one actionable item per vendor-issue, the
  way a real notification center would surface it.

```
fixtures/*.ts  →  db.ts (in-memory store)  →  api/handlers/*.api.ts  →  hooks/*.ts  →  components
   (seeded)          (mutable state)           (business logic +         (TanStack       (render,
                                                simulated latency)        Query cache)     loading/error UI)
```

## 6. Charts & design tokens

Chart colors are not arbitrary — they're taken verbatim from a validated,
colorblind-safe palette (see the `dataviz` skill's `references/palette.md`) rather
than picked by eye, and stored in `constants/chartPalette.ts`. All four Module 1
charts are **single-series** views (one metric over time/category), so they reuse
one hue (`CHART_SERIES_BLUE`) rather than the full categorical order.

Module 5's `VendorPerformanceTrendChart` is the first **multi-series** chart —
Quality Score, Delivery Score, and Vendor Rating on one line chart — so it uses
`CHART_CATEGORICAL` (slots 1-3: blue/orange/aqua) from `chartPalette.ts`, in that
fixed order, with a legend (per the dataviz skill's rule: ≥2 series always gets a
legend). **Scale mismatch**: Quality/Delivery are 0-100 but Rating is 0-5 — plotting
both on one axis without adjustment would violate the "one axis" rule (never a
dual-axis chart) and would render the rating line as a flat near-zero line. Fixed
by *indexing* the rating to the same 0-100 scale for plotting only (`rating * 20`),
while the tooltip looks up and displays the true 0-5 value from the original data
point — the skill's documented technique for "two measures of different scale" when
small-multiples/faceting isn't the right call.

Status colors (`good`/`warning`/`serious`/`critical` in `chartPalette.ts`) are
reserved for state, never reused as a "next series" color — used in KPI card
accents (`KpiCard`'s `accent` prop), `StatusBadge`/`ScoreCard` tone mapping, and
severity chips (Issues).

**Known gotcha, hit twice now — check this on every new axis:** Recharts' `<YAxis>`
needs enough `width` to render its widest tick label in full, and a negative chart
`margin.left` can push labels outside the visible plot area. Module 1's Rating
Distribution chart first clipped multi-digit tick labels (`14` rendered as if it
were `1`) with `width={32}` + `margin.left: -20`; the exact same class of bug
recurred in Module 5's `VendorPerformanceTrendChart` (`100` rendered as `00`) with
`width={36}` + `margin.left: -12`. Both fixed the same way: `margin.left: 0` and a
`width` sized for the widest expected label (36-40px for up to 3 digits). **When
adding any new bar/line chart, check the actual rendered tick labels in a
screenshot — don't assume a width that worked for a 1-digit domain will work for a
3-digit one.**

## 7. Approvals, notifications & mock auth

**Auth (`context/AuthContext.tsx`)**: a single `role` value
(`Approver | Requester | Viewer`), no login, switchable via the topbar's "Demo
role" `<select>`. `ApprovalDrawer` reads it via `useAuth()` and only renders the
Approve/Reject/Request Changes buttons for `Approver` — everyone else sees the
same drawer (timeline, comment box, vendor summary) with a read-only note instead
of the action row. This is the only role-gating in the app; nothing else checks it.

**Approval workflow (Module 6)**: `ApprovalQueuePage` lists vendors with
`status: "Pending" | "On Hold"` (oldest-submission-first by default) using the same
`DataTable` component as the Directory. Clicking a row sets a `?review=<vendorId>`
URL param, which `ApprovalDrawer` reads — the drawer is a full side panel (see §9
for its responsive behavior), not a separate route, so the queue stays visible
underneath and "Skip to next" / auto-advance-after-action can move through the
list without losing place. Approve/Reject require a `ConfirmDialog` step; Reject
and Request Changes require a non-empty comment (enforced client-side before the
mutation fires). A submitted action becomes a single `TimelineEvent` (type
`comment` if a comment was given, else `status_change`) — the same event feed
Module 3's Audit Timeline tab renders, so approval history and audit history are
one and the same data, not two parallel logs.

**Notifications (Module 7)**: `notifications.api.ts`'s `generateNotifications()`
is a pure function that scans current `db` state (vendors, their documents/
payments, purchase orders) against the 5 trigger conditions from the brief and
returns a fresh `Notification[]` — there's no event log, so it always reflects
whatever's true *right now*, including in-session mutations. `store/
notificationStore.ts` calls it **once** (on first `NotificationBell` mount) and
thereafter owns read/unread state itself; re-running `generateNotifications()`
would wipe read status, so:
- `useCreateVendor`'s `onSuccess` calls `addNotification()` directly with a new
  `ApprovalPending` entry (same `notif-approval-${vendorId}` id shape the
  generator would have produced) so a new submission shows up immediately.
- `useSubmitApprovalAction`'s `onSuccess` calls `removeNotification()` for that
  vendor's `ApprovalPending` id, since the vendor is no longer Pending.

**Toasts vs. the persistent feed**: these are two different stores
(`store/toastStore.ts` vs. `store/notificationStore.ts`) for two different
purposes. Toasts are ephemeral (auto-dismiss after 4s), fired for *actions the
current user just took* — every `submitApprovalAction` success pushes one
("Vendor approved" / "Vendor rejected" / "Changes requested"). The persistent
bell/page feed is *derived state about the system*, not tied to who's looking at
it. Module 6's acceptance criterion ("triggers a notification on Reject/Request
Changes") is satisfied by the toast, not a new persistent-feed entry — Reject and
Request Changes don't map to any of the 5 fixed `NotificationType`s from the
brief, and the toast is exactly the surface Module 7's plan describes for
"actions taken during the current session."

## 7a. Vendor Comparison (post-launch feature, not one of the 8 modules)

Added on direct user request after all 8 modules shipped: `/compare` lets a user
select 2–4 vendors and see them side by side across the 5 dimensions requested —
pricing, ratings, delivery performance, certifications, and risk score. It's built
entirely from data the existing modules already expose; no new fixture data.

- **Selection state lives in the URL** (`?ids=vnd-0001,vnd-0002,...`), the same
  pattern as the Directory's filters — shareable/bookmarkable, and the comparison
  survives a refresh. `VendorComparePage` owns this state; `VendorPicker`
  (a debounced search-and-add input, reusing `getVendors({ search })`) and the
  selected-vendor chips both just call back up to it.
- **2 minimum, 4 maximum.** Below 2, an empty-state prompt replaces the table;
  at 4, `VendorPicker` shows a disabled state ("Remove a vendor to add another")
  instead of hiding — the reason the add-affordance is unavailable should always
  be visible, not silently disappear.
- **Data fetching**: `useVendorComparisonData` (in `hooks/useVendorComparison.ts`)
  runs three `useQueries` calls (vendor, performance, pricing-summary) across the
  *dynamic* vendor-id list — `useQueries` (not repeated `useQuery` calls) because
  the number of vendors being compared changes at runtime, which would otherwise
  violate the rules of hooks. The vendor and performance query keys deliberately
  match `useVendor`/`useVendorPerformance`'s exactly, so a vendor already cached
  from its own detail page is reused rather than re-fetched.
- **"Pricing" is derived, not stored.** Vendors have no per-unit catalog price in
  this mock, so `comparison.api.ts`'s `getVendorPricingSummary()` computes an
  *average order value* from actual purchase orders — deliberately not a second,
  independently-computed "total purchase value" (the vendor record's own
  `totalPurchaseValue` field, shown elsewhere, is reused as-is for that row so the
  same vendor doesn't show two different "totals" on different pages).
- **Best-value highlighting**: each numeric row (Rating, Delivery Score, Response
  Time, Quality Score, On-Time Payment Rate, Overdue Payments) is independently
  evaluated for its own "higher is better" or "lower is better" direction and the
  winning cell(s) are highlighted — plural, because ties are all highlighted
  rather than arbitrarily picking one, and *no* highlight is shown at all when
  every compared vendor ties (there's nothing comparative to call out).
- **Certifications render as a feature-comparison matrix**, not a text list: the
  union of certifications across the compared vendors becomes one row each, with
  a check/dash per vendor column — reads far faster than comma-separated text
  when scanning across 3–4 vendors, and is the one dimension of the 5 requested
  where a plain "highlight the best" rule doesn't apply (having *more or fewer*
  certifications isn't inherently better or worse).
- **Layout**: vendors are columns, metrics are rows (not the reverse) — matches
  how comparison tools are conventionally read left-to-right, and lets the table
  reuse the "sticky first column + horizontal scroll" technique from `DataTable`
  (§4) for the metric-label column, verified at tablet width.

## 8. Routing

`AppRoutes.tsx` wraps every page in `AppLayout` (sidebar + topbar):

| Route | Page |
|---|---|
| `/` | `DashboardPage` (Module 1) |
| `/vendors` | `VendorDirectoryPage` (Module 2) |
| `/vendors/new` | `VendorFormPage` in create mode (Module 4) |
| `/vendors/:vendorId/edit` | `VendorFormPage` in edit mode — same component, `useParams` presence toggles mode |
| `/vendors/:vendorId` → `.../overview` etc. | `VendorDetailsPage` (Module 3) with 9 nested tab routes |
| `/performance/:vendorId` | `VendorPerformancePage` (Module 5) |
| `/approvals` (+ `?review=<vendorId>`) | `ApprovalQueuePage` (Module 6) |
| `/notifications` | `NotificationsPage` (Module 7) |
| `/compare` (+ `?ids=<vendorId,...>`) | `VendorComparePage` (§7a) |

All 5 top-level nav items (`Dashboard`, `Vendors`, `Approvals`, `Notifications`,
`Compare Vendors`) are live — none are left disabled. Static route segments
under `/vendors` (`new`, `edit`) rank above the dynamic `:vendorId` segment in
React Router v6's matcher regardless of declaration order, so `/vendors/new`
correctly avoids being swallowed by `/vendors/:vendorId`. `/compare` sits
outside the `/vendors` prefix entirely (a top-level sibling route) specifically
so it can't collide with that matching or with the `Vendors` nav item's
active-state highlighting.

## 9. State management

| State | Mechanism | Where |
|---|---|---|
| All server-state (dashboard, vendors, vendor detail sub-resources, performance) | TanStack Query | `hooks/*.ts`, one file per module |
| Vendor Directory table params (search/filter/sort/page) | URL query string via `useSearchParams` | `VendorDirectoryPage.tsx` |
| Vendor Directory column visibility | local `useState` (session-only, not URL) | `VendorDirectoryPage.tsx` |
| Saved table views | Zustand + `persist` (localStorage) | `store/savedViewsStore.ts` |
| Create/Edit Vendor form state | React Hook Form | `VendorFormPage.tsx` |
| Mobile nav open/closed | local `useState` | `layouts/AppLayout.tsx` |
| Current user role (mock auth) | React Context | `context/AuthContext.tsx` |
| Approval review drawer open/which vendor | URL query string (`?review=`) | `ApprovalQueuePage.tsx` |
| Notification feed + read/unread | Zustand (session-only, no persist) | `store/notificationStore.ts` |
| Ephemeral toast queue | Zustand (session-only, no persist) | `store/toastStore.ts` |

Every state slot planned in the general plan's state-management table is now in
use — see §7 for how the notification/toast stores and auth context interact.

## 10. Responsive behavior

Verified via an actual cross-module audit (Playwright screenshots + a
`scrollWidth > clientWidth` check) at three widths — desktop (1440px), laptop
(1152px), and tablet (820px, iPad-portrait-ish) — across all 8 pages. Zero
horizontal-scroll regressions at any width. `AppLayout` shows a persistent
sidebar at `md:` (≥768px) and an off-canvas drawer below that.

**The breakpoint convention that fell out of this audit**: components that need
to go single-column below "full desktop" should switch on `lg:` (≥1024px), not
`sm:`/`md:` — `sm:`/`md:` still apply *within* the mobile drawer/stacked layout,
but they trigger too early to satisfy the plan's "tablet = single/double column"
requirement, since the tablet band (768–1023px) is already past `sm`/`md`. Every
multi-column-on-desktop component was audited and fixed to this rule:

| Component | Was | Fixed to |
|---|---|---|
| `FormSection` (Create Vendor) | `sm:grid-cols-2` | `lg:grid-cols-2` |
| `RepeatableFieldArray`, `TextField`/`SelectField`/`TagInput`/`FileUploadField`'s `fullWidth` span | `sm:col-span-2` | `lg:col-span-2` |
| `PerformanceSummary` score-card grid | `grid-cols-2 sm:grid-cols-3 lg:grid-cols-6` | `grid-cols-2 lg:grid-cols-6` (skips the 3-col tablet tier) |
| `OverviewTab`, `ContactsTab`, `ProjectsTab` (Vendor Details) | `sm:grid-cols-2` | `lg:grid-cols-2` |
| `ApprovalDrawer` width | `md:w-[480px]` (side panel from 768px) | `lg:w-120` (full-screen through tablet, side panel only ≥1024px) |

The Vendor Directory's filter bar was checked against the plan's suggestion of a
collapsing drawer at tablet width — a plain `flex flex-wrap` bar (already in
place) wraps cleanly into 2–3 rows with no clipping or overlap, so no dedicated
drawer was built; introducing one would have been added complexity for a case
the simpler approach already handles.

## 11. Build & deploy

Static build only — `npm run build` produces `dist/` (tsc project build +
`vite build`), deployable to any static host. No environment variables or server
secrets are required since there is no real backend. See
`documentation/HOW_TO_RUN.md` for the exact commands.

## 12. Testing

**Test-writing is currently paused by explicit user request**, as of the start of
Module 2 and still in effect through Modules 3–8. The user will ask for test cases
again now that all 8 modules are built — don't proactively add to `tests/` until
they do. This section (and the Module 1 suite below) describes the conventions to
pick back up once testing resumes.

Once resumed: every module's `tests/module-N-*/` folder must be green before that
module is considered done — see `tests/README.md` for the full conventions. Summary:

- **Vitest** (jsdom environment) + **React Testing Library**, configured via the
  `test` block in `vite.config.ts` (not a separate config file) and
  `tests/setup.ts` (jest-dom matchers, RTL cleanup registration, a ResizeObserver
  polyfill Recharts' `<ResponsiveContainer>` needs under jsdom).
- **One test folder per module**, named to match `implementation/0X-module-name.md`,
  plus `tests/shared/` for cross-module utilities. A dedicated `tsconfig.test.json`
  (referenced from the root `tsconfig.json`) type-checks `tests/` separately from
  `src/`.
- **Mock timing, not data.** Handler tests and integration tests mock
  `api/db.ts`'s `networkDelay()` to resolve instantly (via `vi.mock` +
  `importOriginal`) so the suite stays fast, but exercise the real deterministic
  fixture data — so assertions can check exact values (e.g. "56 vendors"), not just
  shapes.
- Module 1's suite (66 tests, `tests/module-1-vendor-dashboard/` +
  `tests/shared/`) covers: the seeded-RNG helpers, both fixture generators
  (counts, uniqueness, format validity, status/category coverage), all 5
  dashboard API handlers (aggregation correctness against the raw fixtures),
  `KpiCard`/`ChartCard` (loading/empty/interactive states), and a `DashboardPage`
  integration test (loading → resolved KPI values, all 4 charts present).
- Run with `npm run test` (CI mode) / `npm run test:watch` / `npm run test:ui` —
  see `documentation/HOW_TO_RUN.md`.

**Known gotcha (fixed once, documented so it isn't reintroduced):** without
`test.globals: true`, React Testing Library's automatic `afterEach(cleanup)`
never registers (it silently no-ops if the global `afterEach` doesn't exist),
so unmounted components from a previous test leak into the next `render()` call
within the same file — surfaces as "Found multiple elements with text/role X"
failures on tests that pass in isolation but fail as part of the suite. Fixed by
explicitly registering `afterEach(() => cleanup())` in `tests/setup.ts` rather
than turning on `globals: true` project-wide.

## 13. Decision log

Append new entries here as architectural decisions are made or revisited — don't
rewrite history, add to it.

- **2026-07-27** — Chose directory-first build order in the general plan, but
  actually built Dashboard (Module 1) first per explicit user instruction. Module 1
  therefore includes the minimum vendor data layer itself rather than depending on
  Module 2 — see §5. No conflict in practice since the data layer is shared either way.
- **2026-07-27** — Skipped shadcn/ui CLI setup for Module 1; hand-wrote `Card` and
  `Skeleton`. Revisit when a module needs Dialog/Tabs/Dropdown-class components.
- **2026-07-27** — Added Vitest + RTL and a `tests/` folder (one subfolder per
  module) per explicit user request; going forward, every module ships with its
  own passing test suite as part of "done," not as an afterthought — see §12.
- **2026-07-27** — User asked to pause test-writing for Modules 2–5 and resume at
  the end of Module 8. The Module 1 suite stays as-is (not deleted, not extended).
  This is a standing instruction, also captured in `CLAUDE.md` — check that file's
  "Testing policy" section first if this seems out of date.
- **2026-07-27** — Built Modules 2–5 (Vendor Directory, Vendor Details, Create
  Vendor, Vendor Performance) in one pass per explicit user instruction, ahead of
  Module 6/7. `VendorDetailsPage`'s Performance tab and `VendorFormPage`'s Edit mode
  both work because Modules 3/4/5 were built together rather than strictly in brief
  order — see the general plan's note that directory-first (and by extension,
  data-dependency-first) sequencing was always the recommendation over strict
  numeric order.
- **2026-07-27** — Real bugs found and fixed during this pass (via actual browser
  verification, not just type-checking):
  - Y-axis tick-label clipping recurred in `VendorPerformanceTrendChart` (same root
    cause as Module 1's Rating Distribution chart — see §6). Fixed the same way.
  - Related-record fixture dates (documents/payments/projects/issues) weren't
    bounded by the vendor's own `createdAt`, so the Audit Timeline could show a
    document "uploaded" before the vendor record existed. Fixed by capping all
    "days ago" draws at the vendor's actual tenure — see §5.
  - `FileUploadField` dropped all but the last file when multiple files were
    uploaded in one batch: each async iteration's `onChange([...value, newDoc])`
    closed over the same stale `value` prop, so later calls overwrote earlier ones
    instead of accumulating. Fixed with a `useRef` that tracks the latest array
    synchronously across the `await` boundaries within the upload loop.
- **2026-07-27** — Extended `Vendor` with optional `addressLine1`/`addressLine2`/
  `pincode` so Create Vendor's full address form doesn't silently drop data — the
  original type (Module 1/2 era) only had city/state/country. See §3.
- **2026-07-27** — Built Modules 6–8 (Approval Workflow, Notifications, Responsive
  Experience) in one pass per explicit user instruction, completing all 8 modules.
  Module 8 was executed as the plan itself frames it — a cross-cutting audit and
  fix pass over Modules 1–7's existing pages, not a standalone screen — see §10.
- **2026-07-27** — Blacklisted was deliberately kept **out** of the approval
  workflow's transition targets (Approve/Reject/Request Changes only produce
  Approved/Rejected/On Hold), per the module plan's own note that Blacklisting is a
  separate administrative action for already-Approved vendors found
  non-compliant later, not an approval outcome. No UI currently exposes a
  Blacklist action anywhere — it exists only as a fixture-seeded status. Flag if a
  Blacklist action should be added (e.g. to the vendor detail page's header) in a
  future pass.
- **2026-07-27** — Reject/Request Changes surface via a **toast**, not a new entry
  in the persistent notification feed, since neither maps to one of the 5 fixed
  `NotificationType`s from the brief. See §7 for the full reasoning — this was a
  genuine ambiguity in how Module 6's and Module 7's plans intersected, resolved
  by reading Module 7's own description of toasts as being for exactly this case.
- **2026-07-27** — Real bugs found and fixed during the Module 6–8 pass (via
  actual browser verification, not just type-checking):
  - The Y-axis label-clipping class of bug (see §6's decision log entry from
    Module 1/5) did **not** recur here — checked proactively this time on every
    new axis and found clean, which is the intended payoff of documenting it
    twice already.
  - `generateNotifications()` initially emitted one notification per overdue
    payment and per delayed purchase order — with ~300 mock payments across 56
    vendors, the full notifications page rendered 300+ near-duplicate rows.
    Fixed by aggregating to one notification per vendor per condition — see §7.
  - Several components used `sm:`/`md:` breakpoints for "go single-column below
    desktop," which is too early — the tablet band (768–1023px) is already past
    both, so fields/cards stayed multi-column exactly where the plan wanted them
    single-column. Fixed by standardizing on `lg:` for this pattern across
    `FormSection`, `RepeatableFieldArray`'s field-level components, the
    Performance score-card grid, and three Vendor Details tabs — see §10 for the
    full list and the reasoning.
  - `ApprovalDrawer` used `md:w-[480px]`, making it a side panel at tablet width
    when the plan specifies full-screen there; changed to `lg:w-120` (a side
    panel only from laptop up).
- **2026-07-27** — Added the Vendor Comparison view (`/compare`) on direct user
  request, after all 8 modules were complete — it was never part of the original
  `implementation/` plans, so it's documented in its own §7a rather than folded
  into any numbered module's section. Extracted `PerformanceSummary`'s tone
  helper functions (`toneForScore`/`toneForRate`/`toneForResponseTime`/
  `toneForRisk`) into `utils/performanceTone.ts` so the comparison table could
  reuse the exact same good/warning/critical thresholds instead of redefining
  them — the first time this project needed the same scoring logic in two
  different pages.
- **2026-07-27** — Chose "average order value" (derived from purchase orders) as
  the comparison view's pricing metric rather than reusing `Vendor.
  totalPurchaseValue` for both rows. The vendor's stored `totalPurchaseValue` is
  fixture-seeded independently of the `PURCHASE_ORDERS` array (a pre-existing
  inconsistency noted here for awareness, not fixed — changing it would risk
  altering numbers already shown across Modules 1–5). Introducing a *second*,
  purchase-order-derived "total" alongside it would have shown two different
  numbers for the same concept on the same page; average order value is a
  genuinely new metric with no such collision, so that's what varies per-vendor
  while lifetime total stays sourced from the vendor record everywhere.
