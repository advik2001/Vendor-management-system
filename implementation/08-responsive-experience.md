# Module 8 — Responsive Experience

This module is a cross-cutting pass applied to every prior module rather than a standalone
screen. It's called out separately so it gets deliberate attention (breakpoint decisions,
navigation pattern changes) instead of being an afterthought once Modules 1–7 are "done."

## 1. Target breakpoints

| Breakpoint | Width | Tailwind prefix | Primary layout |
|---|---|---|---|
| Desktop | ≥1280px | `xl:` | Full sidebar + multi-column grids |
| Laptop | 1024–1279px | `lg:` | Full sidebar (possibly collapsible), 2–3 column grids |
| Tablet | 768–1023px | `md:` | Collapsible/overlay sidebar, single/double column grids, horizontal-scroll tables |

Brief scope excludes phone-width, so `sm:`/base styles just need to not be broken, not
optimized — confirm if phone support should actually be in scope.

## 2. Navigation shell (`layouts/AppLayout.tsx`)

- Desktop/Laptop: persistent left sidebar (nav sections: Dashboard, Vendors, Approvals,
  Notifications) + topbar (search, notification bell, user menu).
- Tablet: sidebar collapses to an icon-only rail or an off-canvas drawer triggered by a
  hamburger button in the topbar; topbar stays fixed.
- `hooks/useMediaQuery.ts` (or a small `useBreakpoint()` hook) drives conditional layout logic
  where CSS alone isn't sufficient (e.g. choosing table vs. card rendering mode).

## 3. Per-module responsive behavior

| Module | Desktop/Laptop | Tablet |
|---|---|---|
| Dashboard (1) | 3-column KPI grid, 2-column chart grid | 2-column KPI grid, stacked charts |
| Directory (2) | Full table, all columns visible by default | Horizontal-scroll table with sticky first column (Vendor Name) + sticky header; filter bar collapses into a drawer |
| Details (3) | Tab strip fully visible, 2–3 column content grids per tab | Horizontally-scrollable tab strip; single-column content |
| Create Vendor (4) | Multi-column field grids per section | Fields stack to single column; file upload area remains full-width |
| Performance (5) | Score cards in a row + trend graph side-by-side with Recent Issues | Score cards wrap to 2-column grid; trend graph full-width, Recent Issues below |
| Approvals (6) | Queue table + drawer side panel | Queue as scrollable table; drawer becomes a full-screen modal instead of a side panel |
| Notifications (7) | Dropdown panel (topbar) + full page grid | Dropdown becomes full-width under topbar; full page list is single-column |

## 4. Testing approach

- Manual verification at three representative widths (e.g. 1440px, 1152px, 820px) using
  browser dev tools device toolbar for at least one real tablet profile (e.g. iPad — 820×1180
  or 768×1024).
- No layout should require horizontal page scroll (only *within* explicitly scrollable
  containers like the data table).
- Tap targets (buttons, row actions) sized appropriately for tablet touch input (≥40px hit area)
  even though desktop mouse precision is the primary input assumption elsewhere.

## 5. Acceptance criteria

- [ ] App shell (sidebar/topbar) adapts correctly across all three breakpoints.
- [ ] No unintended horizontal page scroll at any breakpoint.
- [ ] Vendor Directory table remains usable (sticky header + column) at tablet width.
- [ ] Vendor Details tab navigation remains usable (no wrapped/overlapping tabs) at tablet width.
- [ ] Create Vendor form fields stack cleanly at tablet width without truncated labels.
- [ ] Approval drawer degrades to a full-screen modal at tablet width.
- [ ] Verified on at least one real tablet-sized viewport, not just "made narrower in a browser."
