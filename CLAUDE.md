# CLAUDE.md

Guidance for Claude Code when working in this repository.

## What this is

A frontend-only, enterprise-grade Vendor Management System (React + TypeScript).
There is no real backend — all data comes from a deterministic, in-memory mock API
layer (see `src/api/`). The project was broken into 8 modules, planned in
`implementation/00-general-implementation-plan.md` through `08-*.md` — **all 8 are
now implemented.** Still read the relevant module plan before touching a module's
code — it defines the scope, types, mock endpoints, and acceptance criteria agreed
with the user, and is the reference for "why does this work this way."

A **Vendor Comparison** view (`/compare`) was added after all 8 modules, on direct
user request — it's not part of `implementation/`'s numbered plans, so there's no
`0X-*.md` for it; `documentation/ARCHITECTURE.md` §7a is its spec-of-record.

**`documentation/ARCHITECTURE.md` is the living source of truth for what's actually
built** (as opposed to `implementation/`, which describes intent). Update it at the
end of every module: the module status table, the folder structure section, and
the decision log (append-only — don't rewrite history).

## Commands

```bash
npm run dev          # dev server, http://localhost:5173
npm run build         # tsc -b && vite build -> dist/
npm run preview       # serve dist/ locally
npm run lint          # oxlint
npx tsc -b            # type-check only
npm run test          # vitest run (see Testing policy below)
npm run test:watch
npm run test:ui
```

Full details: `documentation/HOW_TO_RUN.md`.

## Testing policy — READ THIS BEFORE WRITING TESTS

**Test-writing is still paused.** The user asked to hold off on new test cases
until they request them, which was expected to be "at the end of the last
module" — all 8 modules are now built, but treat that as a *trigger to ask*, not
an automatic green light to start writing tests unprompted. Do not proactively
add tests to `tests/` unless the user explicitly asks. The existing Module 1
suite (`tests/module-1-vendor-dashboard/`, `tests/shared/`) stays as-is — don't
delete it. `tests/README.md` documents the conventions to use once testing resumes.

## Architecture conventions (established across all 8 modules — follow these)

- **Path alias**: `@/*` → `src/*` (configured in `vite.config.ts` + `tsconfig.app.json`
  + `tsconfig.test.json`). Always import via `@/...`, not relative `../../`.
- **Mock API boundary**: `src/api/db.ts` holds the in-memory fixture store +
  `networkDelay()`. Only `src/api/handlers/*.api.ts` files read from `db` directly.
  Everything else (hooks, components) calls a handler function, never `db` directly.
  This is the seam that would be replaced by real HTTP calls later — keep it clean.
- **Fixtures are deterministic**: seeded PRNG (`api/fixtures/seededRandom.ts`,
  mulberry32), never `Math.random()`, so the dataset is stable across reloads.
  Each fixture file uses its own seed constant.
- **React Query** for all server-state (one hook file per module in `src/hooks/`,
  wrapping the corresponding `*.api.ts`). Query keys are arrays starting with the
  domain, e.g. `["dashboard", "summary"]`, `["vendors", "list", params]`.
- **Zustand** for cross-page client state — three stores, each a deliberate choice:
  `savedViewsStore.ts` uses `persist` (localStorage) since saved views should
  survive a reload; `notificationStore.ts` and `toastStore.ts` do **not** persist
  (session-only), matching the rest of the app's in-memory-only mutation model.
  `notificationStore` calls `generateNotifications()` exactly **once** (hydrate-on-
  first-mount guarded by an `initialized` flag) and owns read/unread state itself
  from then on — re-running the generator would wipe read status. Anything that
  changes what the generator would produce (new vendor created, approval action
  taken) must reconcile the store directly (`addNotification`/`removeNotification`)
  rather than re-hydrating.
- **Currency/locale**: ₹ (INR) with Indian digit grouping, via `utils/formatters.ts`.
  Don't hand-roll currency formatting elsewhere — extend that file.
- **Charts**: use the `dataviz` skill before writing any new chart. Colors come
  from `constants/chartPalette.ts` (validated, colorblind-safe hex values) — never
  pick chart colors by eye. Single-series charts reuse `CHART_SERIES_BLUE`;
  multi-series charts need the full categorical order from the palette reference.
  Status colors (`good`/`warning`/`serious`/`critical`) are reserved for state and
  never reused as a generic series color.
- **Recharts gotcha**: size `<YAxis width={...}>` for the widest expected tick
  label, and avoid negative `margin.left` — both combined will silently clip
  multi-digit tick labels. Hit this twice (Module 1's Rating Distribution chart,
  then Module 5's performance trend chart) — check the actual rendered tick labels
  in a screenshot on every new chart, don't assume a width that worked before still
  works for a wider domain.
- **Async batch updates need a ref, not the prop/state closure.** When a loop
  awaits something per-item and then calls `onChange([...value, newItem])`, every
  iteration closes over the same stale `value` — later calls overwrite earlier ones
  instead of accumulating. Use a `useRef` synced to the latest array instead (see
  `FileUploadField.tsx`, which had exactly this bug with multi-file upload).
- **Mock-data related records must be bounded by their parent's timestamp.**
  Independently randomizing a document/payment/issue's date without capping it at
  the vendor's own `createdAt` produces timelines where activity predates the
  vendor record itself. Always derive an upper bound from the parent's age.
- **Aggregate mock-data-derived notifications/alerts per entity, not per record.**
  Scanning ~300 mock payments and emitting one notification per overdue payment
  produced a 300-row notification feed with near-duplicate entries for the same
  vendor. Aggregate to one item per vendor per condition (e.g. "3 payments overdue"
  rather than 3 separate notifications) — this is a general lesson for any future
  feature that derives alerts from the fixture data, not just Module 7.
- **Responsive "single-column below desktop" uses the `lg:` breakpoint, not
  `sm:`/`md:`.** The tablet band (768–1023px) is already past both `sm` (640px)
  and `md` (768px), so a `sm:grid-cols-2` component is still 2-column at tablet
  width — which fails the responsive plan's "tablet = single/double column"
  requirement. Every multi-column component that should stack at tablet switches
  on `lg:` (≥1024px) instead. Check this on any new multi-column layout.
- **UI primitives**: hand-rolled in `components/ui/` (`Card`, `Skeleton`,
  `ConfirmDialog`) rather than shadcn/ui, across all 8 modules — nothing built so
  far has needed Radix-level behavior (focus-trapping, portal positioning),
  including Module 6's approval confirmation modal. Adopt shadcn/ui (still the
  fallback plan in `implementation/00-*.md`) only if a future need for that
  actually shows up — don't reach for it preemptively.
- **Mock auth**: `context/AuthContext.tsx` holds a `role` (`Approver`/`Requester`/
  `Viewer`) switchable via the topbar's "Demo role" selector — no login flow, by
  design (see Module 6's plan). It's the only role-gating in the app; if a future
  module needs auth-aware behavior, read from `useAuth()` the same way
  `ApprovalDrawer` does rather than inventing a second mechanism.
- **Nav shell**: `src/layouts/AppLayout.tsx` has a sidebar with all 4 top-level
  sections (Dashboard/Vendors/Approvals/Notifications) — all live now. The
  pattern for any *future* module, if one gets added: render its `NAV_ITEMS` entry
  disabled with a "Soon" badge until its route exists, then flip `enabled: true`
  and add the route in `src/routes/AppRoutes.tsx`.
- **Reusable component ownership**: a component built for one module but reused by
  a later one (e.g. the data table from Module 2 reused in Module 3's Purchase
  History tab) stays in its original module's folder/location — the later module
  imports it rather than forking a copy.
- **A dynamic (runtime-variable-length) list of parallel queries needs
  `useQueries`, not a loop of `useQuery`.** Calling `useQuery` inside a `.map()`
  breaks the rules of hooks the moment the list length changes between renders.
  See `hooks/useVendorComparison.ts` for the pattern — and reuse the same query
  keys as the single-item hook (`useVendor`, `useVendorPerformance`) so the cache
  is shared instead of duplicated.
- **Extract shared logic the first time two pages genuinely need it — not
  before.** `utils/performanceTone.ts` didn't exist until the Vendor Comparison
  view needed the same good/warning/critical thresholds `PerformanceSummary`
  already had; it was extracted then, not speculatively created earlier.

## Folder structure

See `documentation/ARCHITECTURE.md` §4 for the current (actual) folder tree with
explanations. High-level: `src/api` (mock backend), `src/services` (business logic
surviving a real-backend swap — still unused, the handler layer has stayed thin
enough that nothing has needed it), `src/components`
(`ui/`, `common/`, `charts/`, `data-table/`, `forms/`), `src/pages`, `src/layouts`,
`src/hooks`, `src/context`, `src/store`, `src/constants`, `src/types`, `src/utils`.
Every reserved folder from the general plan is now in active use except
`services/` and `assets/icons/`.

## Workflow expectations

- Before implementing a module, re-read its plan in `implementation/0X-*.md`.
- After implementing a module: update `documentation/ARCHITECTURE.md` (status
  table + decision log + folder structure if it changed), run `npm run lint` and
  `npx tsc -b`, and do a real visual check (dev server + screenshots) for any UI
  change — don't declare a module done from type-checking alone.
- Don't add tests unless the user asks (see Testing policy above).
