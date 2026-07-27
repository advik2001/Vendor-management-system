# General Implementation Plan — Vendor Management System (VMS)

## 1. Purpose of this document

This is the master plan for the VMS frontend assignment. It defines the tech stack, folder
structure, cross-cutting conventions, and build order that all 8 module plans build on. Review
this first — decisions made here (stack, data layer, routing, design tokens) are the ones that
are expensive to change later, so flag disagreements before Module 1 starts.

The 8 module-specific plans live alongside this file as `01-…` through `08-…` and each assumes
the conventions defined here.

---

## 2. Tech stack (proposed)

| Concern | Choice | Why |
|---|---|---|
| Framework | React 18 + TypeScript | Matches the `src/` layout requested in the brief; TS gives us the `types/` folder real teeth (form payloads, API DTOs, table rows). |
| Build tool | Vite | Fast dev server, trivial static deploy (Vercel/Netlify/S3+CloudFront), no server runtime needed since everything is client-side with mock APIs. |
| Routing | React Router v6 (data router) | Enables nested routes for Vendor Details tabs (`/vendors/:id/overview`, `/vendors/:id/performance`, …) with URL-addressable tab state. |
| Styling | Tailwind CSS + a small design-token layer (`constants/theme.ts`) | Fast to build enterprise-density UI; tokens keep colors/spacing consistent across 8 modules without a heavy custom design system. |
| Component primitives | shadcn/ui (Radix UI under the hood) | Accessible, unstyled-by-default primitives (Dialog, Tabs, Dropdown, Popover, Toast) that we theme with Tailwind — avoids reinventing a11y-correct components for an "enterprise-grade" bar. |
| Data table | TanStack Table v8 | Headless — gives sorting/filtering/pagination/column-visibility/pinning primitives needed for the Vendor Directory's bonus features (saved views, column selection) without fighting a pre-styled grid. |
| Charts | Recharts | Covers line/bar/pie/radar chart types needed for all 4 dashboard charts + performance trend graph; composes well with React. |
| Server-state / data fetching | TanStack Query (React Query) | Even against mock APIs, this gives us caching, loading/error states, and optimistic updates (e.g. approval actions) for free, and makes swapping mocks for a real backend later a one-file change. |
| Forms | React Hook Form + Zod | Zod schemas double as both the Create Vendor validation rules and the TypeScript types (`z.infer<...>`) — one source of truth for Module 4. |
| Client/global state | React Context + `useReducer` for small scoped state (e.g. table column prefs); Zustand for a few cross-page concerns (notifications, current user/session, saved views) | Avoids pulling in Redux for an app this size; Zustand keeps global stores boilerplate-free. |
| Mock API layer | Hand-written `services/api/*` modules backed by in-memory/JSON fixtures + simulated network latency | Brief explicitly allows mock APIs. A thin service layer (rather than intercepting real `fetch` via MSW) keeps the mental model simple and is the fastest to swap for real endpoints later — see §5. |
| Icons | lucide-react | Pairs natively with shadcn/ui. |
| Testing | Vitest + React Testing Library | Vite-native test runner; component/unit tests for forms, table logic, and utils. |
| Linting/formatting | ESLint (typescript-eslint) + Prettier | Enterprise-grade bar implies consistent code style enforced by tooling, not convention alone. |
| Deployment target | Static hosting (Vercel or Netlify) | Pure client app, no server-side secrets, so a static build (`vite build` → `dist/`) is sufficient and trivially deployable/preview-able per PR. |

---

## 3. Folder structure

```
vendor-management-system/
├── implementation/                 # This planning folder (docs only, not shipped)
│   ├── 00-general-implementation-plan.md
│   ├── 01-vendor-dashboard.md
│   ├── 02-vendor-directory.md
│   ├── 03-vendor-details.md
│   ├── 04-create-vendor.md
│   ├── 05-vendor-performance.md
│   ├── 06-approval-workflow.md
│   ├── 07-notifications.md
│   └── 08-responsive-experience.md
├── public/
├── src/
│   ├── api/                        # Mock "backend" — fixtures + simulated endpoints
│   │   ├── fixtures/                # Static sample data (vendors.json, purchaseOrders.json, ...)
│   │   ├── handlers/                 # One file per resource: vendors.api.ts, notifications.api.ts, ...
│   │   └── db.ts                     # In-memory data store + latency/error simulation helpers
│   ├── services/                   # Consumed by hooks/pages; wraps api/ with business logic
│   │   ├── vendorService.ts
│   │   ├── notificationService.ts
│   │   ├── approvalService.ts
│   │   └── performanceService.ts
│   ├── components/
│   │   ├── ui/                       # shadcn/ui primitives (button, dialog, tabs, table, toast, ...)
│   │   ├── common/                   # App-wide composites (PageHeader, KpiCard, StatusBadge, EmptyState)
│   │   ├── charts/                   # Chart wrapper components built on Recharts
│   │   ├── data-table/               # Reusable enterprise table (built once, used in Module 2 + reused elsewhere)
│   │   └── forms/                    # Reusable form field components (built once, used in Module 4)
│   ├── layouts/
│   │   ├── AppLayout.tsx             # Sidebar + topbar shell used by all authenticated pages
│   │   └── AuthLayout.tsx            # (stub, if a login screen is added later)
│   ├── pages/
│   │   ├── dashboard/                # Module 1
│   │   ├── vendors/                  # Module 2 (directory) + Module 3 (details, nested tabs)
│   │   ├── vendor-form/              # Module 4
│   │   ├── performance/              # Module 5
│   │   ├── approvals/                # Module 6
│   │   └── notifications/            # Module 7
│   ├── routes/
│   │   └── AppRoutes.tsx             # Central route table (react-router data router)
│   ├── hooks/
│   │   ├── useVendors.ts             # React Query hooks per resource
│   │   ├── useVendorTable.ts         # Table state (filters/sort/pagination/saved views)
│   │   └── useMediaQuery.ts          # Responsive breakpoint helper (Module 8)
│   ├── context/
│   │   ├── AuthContext.tsx           # Mock current-user/role context (drives approval permissions)
│   │   └── NotificationContext.tsx   # Toast/alert dispatch, badge counts
│   ├── store/                        # Zustand stores (notifications feed, saved views, UI prefs)
│   ├── constants/
│   │   ├── theme.ts                  # Design tokens (colors, spacing, chart palette — see dataviz skill)
│   │   ├── vendorStatus.ts           # Status enums + label/color maps
│   │   └── routes.ts                 # Route path constants
│   ├── types/
│   │   ├── vendor.ts
│   │   ├── purchaseOrder.ts
│   │   ├── performance.ts
│   │   ├── approval.ts
│   │   └── notification.ts
│   ├── utils/
│   │   ├── formatters.ts             # Currency/date/rating formatting
│   │   ├── validators.ts             # Shared Zod schemas
│   │   └── exporters.ts              # CSV/Excel export helpers (Module 2 bonus)
│   ├── assets/
│   │   └── icons/, illustrations/
│   ├── App.tsx
│   └── main.tsx
├── .eslintrc.cjs
├── .prettierrc
├── tailwind.config.ts
├── tsconfig.json
├── vite.config.ts
└── package.json
```

**Rationale for a few non-obvious choices:**
- `api/` vs `services/` split: `api/` simulates the network boundary (so it's the one place we'd delete when a real backend exists); `services/` holds logic that would survive that swap (e.g. combining two endpoints, computing derived fields).
- `data-table/` and `forms/` get their own top-level folders under `components/` (rather than living inside `pages/vendors/`) because the brief asks for *reusable* patterns — the data table is reused for things like "Purchase History" and "Documents" sub-tables in Module 3, and form fields are reused between Create Vendor and any future Edit Vendor screen.
- `store/` (Zustand) is kept separate from `context/` (React Context) deliberately: Context is used for things naturally scoped to a subtree (auth/current user), Zustand for state accessed from unrelated parts of the tree (e.g. the notification bell in the topbar vs. the notifications page).

---

## 4. Domain data model (shared types, drafted early so all modules agree)

Defined in `src/types/vendor.ts` and referenced by every module plan:

```ts
type VendorStatus = "Pending" | "Approved" | "Rejected" | "On Hold" | "Blacklisted";

interface Vendor {
  id: string;
  vendorCode: string;
  name: string;
  category: string;
  contactPerson: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  country: string;
  rating: number;              // 0–5
  status: VendorStatus;
  gstNumber: string;
  panNumber: string;
  bankDetails: BankDetails;
  paymentTerms: string;
  certifications: string[];
  lastTransactionDate: string; // ISO date
  totalPurchaseValue: number;
  createdAt: string;
  updatedAt: string;
}
```

Each module plan lists the additional types it introduces (e.g. `PerformanceScore`, `ApprovalEvent`, `Notification`), all colocated in `src/types/`.

---

## 5. Mock API strategy

- `src/api/fixtures/` holds hand-authored JSON (~40–60 sample vendors covering all statuses/categories/cities so filters and charts have realistic distributions, plus POs, performance history, documents, approval events).
- `src/api/db.ts` loads fixtures into an in-memory store on app start and exposes CRUD-style functions with an artificial `await delay(300–800ms)` and a small random-failure hook (so loading/error UI states are exercised, not just the happy path).
- `src/api/handlers/vendors.api.ts` etc. expose typed functions (`getVendors(params)`, `getVendorById(id)`, `createVendor(payload)`, `updateVendorStatus(id, status)`, …) — these are the *only* functions `services/` and hooks are allowed to call, so swapping to real HTTP later means rewriting this folder alone.
- React Query wraps each `api` call in `hooks/`, giving consistent loading/error/caching behavior across all modules.

## 6. State management summary

| State | Mechanism |
|---|---|
| Server data (vendors, POs, performance, notifications) | TanStack Query cache |
| Vendor directory table state (filters, sort, page, column visibility, saved views) | Local component state + Zustand store for persistence across navigation |
| Current user / role (drives who can Approve/Reject) | AuthContext (mocked, no real auth) |
| Toast/notification feed + unread badge count | Zustand store + NotificationContext for dispatch |
| Form state (Create Vendor) | React Hook Form (local to the form) |

## 7. Cross-cutting conventions

- **Status colors/labels**: single source of truth in `constants/vendorStatus.ts` — every badge, chart, and filter dropdown reads from it so "Approved" is always the same green everywhere.
- **Charts**: all chart color/formatting logic goes through the `dataviz` design skill conventions to keep the 4+ charts across Dashboard and Performance visually consistent.
- **Currency/date formatting**: centralized in `utils/formatters.ts` (India-appropriate: ₹ with lakh/crore or standard grouping — confirm preference when Module 1 starts).
- **Accessibility**: shadcn/ui + Radix gives keyboard nav and ARIA out of the box; we preserve that rather than replacing primitives with plain `<div>`s.
- **Responsive breakpoints**: Tailwind defaults (`sm/md/lg/xl`) mapped explicitly to Desktop/Laptop/Tablet in Module 8's plan.

## 8. Suggested build order

The modules are ordered to build shared infrastructure first, so later modules are mostly composition:

1. **Scaffolding** (not a numbered module, done once): Vite+TS+Tailwind+shadcn setup, layout shell, routing skeleton, mock data layer, design tokens.
2. **Module 2 — Vendor Directory**: builds the reusable data table + establishes the `Vendor` type and mock API in full.
3. **Module 1 — Vendor Dashboard**: consumes the same vendor data for KPIs/charts.
4. **Module 3 — Vendor Details**: navigated to from the directory; needs the reusable table again for Purchase History/Documents.
5. **Module 4 — Create Vendor**: reusable form components, reused later for any "Edit Vendor" affordance from Module 3.
6. **Module 5 — Vendor Performance**: extends Module 3's Performance tab into a full page.
7. **Module 6 — Approval Workflow**: layers on top of vendor status + Module 3's Audit Timeline tab.
8. **Module 7 — Notifications**: cross-cutting, reads events produced by Modules 5 & 6.
9. **Module 8 — Responsive Experience**: a pass across all prior modules, not a standalone screen.

> Note: the brief numbers Vendor Directory as Module 2 and Dashboard as Module 1, but directory-first is recommended purely for build sequencing since the dashboard depends on the same vendor dataset/types. If you'd rather build strictly in brief order (Dashboard first with placeholder data), that's an easy swap — flag it during review.

## 9. Definition of done (applies to every module)

- TypeScript strict mode, no `any` in new code.
- Loading, empty, and error states designed and implemented (not just the happy path).
- Keyboard-navigable and screen-reader-labeled interactive elements.
- Responsive at Desktop/Laptop/Tablet breakpoints (Module 8 criteria).
- Mock data exercises every enum/status value at least once.
- No console errors/warnings in dev mode.

## 10. Open questions for you to confirm before Module 1 kicks off

1. Stack sign-off: OK with React + Vite + Tailwind + shadcn/ui + TanStack Table/Query + Recharts + Zustand, or do you have constraints (e.g. must be Next.js, must use a specific component library)?
2. Currency/locale: should amounts render in ₹ (INR) with Indian number grouping, or USD/generic?
3. Auth: is a login screen in scope, or is "current user/role" purely mocked/hardcoded for the approval workflow?
4. Build order: proceed directory-first (recommended above) or strictly in brief order starting with the Dashboard?
