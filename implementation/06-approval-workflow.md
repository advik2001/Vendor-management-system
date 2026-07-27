# Module 6 — Approval Workflow

Depends on: `VendorStatus` enum (general plan §4), `AuthContext` (general plan §6, for
who's allowed to approve), Module 3's Audit Timeline tab (shares `TimelineEvent`-shaped data).
Feeds: Module 7's "Approval Pending" notifications.

## 1. Route & page

- Route: `/approvals` — a queue view listing all vendors with `status: "Pending"` (and
  optionally On Hold), reusing the Module 2 data-table primitives with a reduced column set
  tuned for review (Vendor Name, Category, Submitted Date, Submitted By, Days Pending).
- Route: `/approvals/:vendorId` — the single-vendor approval detail/review screen, or this can
  be a drawer/modal opened from the queue row instead of a full navigation — recommend a
  side-drawer so reviewers can move through the queue without losing list context (open next
  pending vendor without navigating back).
- File: `src/pages/approvals/ApprovalQueuePage.tsx` + `src/pages/approvals/ApprovalDrawer.tsx`.

## 2. Vendor status model

`VendorStatus = "Pending" | "Approved" | "Rejected" | "On Hold"` (plus `"Blacklisted"` as a
separate, manually-triggered status outside this workflow — see note below).

Status badge colors/labels centralized in `constants/vendorStatus.ts` (already established in
the general plan) so the same visual language is used in the directory, dashboard, and here.

> Note: Blacklisted is not a transition target from this workflow's Approve/Reject/Request
> Changes actions — it's a separate administrative action (e.g. from the vendor detail page's
> overflow menu) reserved for vendors already Approved who are later found non-compliant.
> Flag if you'd rather fold it into this same approval flow.

## 3. Approval Timeline

- Vertical timeline component (shared with Module 3's Audit Timeline — same
  `TimelineEvent` type, filtered to approval-related events for this view): submission →
  reviewer comments → status changes, each with actor, timestamp, and description.
- Component: `components/common/Timeline.tsx` (generic, takes `TimelineEvent[]`), reused by
  both this module and Module 3.

## 4. Comments

- Threaded or flat comment list tied to the vendor's approval history; a comment box for the
  reviewer to leave notes when taking an action (comment is required for Reject/Request Changes,
  optional for Approve).
- Comments become `TimelineEvent`s of type `"comment"` so they show up in both this queue and
  Module 3's Audit Timeline automatically.

## 5. Actions

| Action | Effect |
|---|---|
| Approve | `status → "Approved"`, timeline event logged, vendor becomes eligible for POs/purchases |
| Reject | `status → "Rejected"`, requires a comment (reason), timeline event logged |
| Request Changes | `status → "On Hold"`, requires a comment describing what's needed, notifies the submitter (Module 7), vendor can be resubmitted (re-edit via Module 4's edit mode → back to Pending) |

- Confirmation step before Approve/Reject (not Request Changes, which is lower-stakes) —
  a simple confirm dialog via shadcn/ui `AlertDialog`, since status changes are consequential
  and hard to casually undo in a real system.
- Role gating: only users with an "Approver" role (mocked via `AuthContext`) see the action
  buttons; others see a read-only view of the same screen. Mock 2–3 user roles
  (Approver/Requester/Viewer) to demonstrate this, hardcoded/switchable via a dev-only role
  switcher in the topbar (clearly marked as a demo affordance, not shipped auth).

## 6. Types introduced

```ts
// src/types/approval.ts
interface ApprovalComment {
  id: string;
  vendorId: string;
  author: string;
  message: string;
  createdAt: string;
}
interface ApprovalAction {
  vendorId: string;
  action: "Approve" | "Reject" | "RequestChanges";
  comment?: string;
}
```
(Timeline events reuse `TimelineEvent` from Module 3's types.)

## 7. Mock API additions

- `getPendingApprovals(params): Promise<VendorTableResult>` (reuses Module 2's table result
  shape, filtered server-side to Pending/On Hold)
- `getApprovalTimeline(vendorId): Promise<TimelineEvent[]>` (or reuse
  `getVendorTimeline(vendorId)` from Module 3 directly)
- `submitApprovalAction(payload: ApprovalAction): Promise<Vendor>` — updates status, appends a
  timeline event and, for Request Changes/Reject, triggers a mock notification (Module 7).

## 8. Acceptance criteria

- [ ] Approval queue lists all Pending (and On Hold, if included) vendors with working
      sort/filter/pagination via the shared table component.
- [ ] Approve/Reject/Request Changes each correctly transition status and log a timeline event.
- [ ] Reject and Request Changes enforce a required comment.
- [ ] Timeline view matches (or is literally shared with) Module 3's Audit Timeline tab.
- [ ] Role-gating hides action buttons for non-approver mock roles.
- [ ] Approve/Reject show a confirmation step before committing.
- [ ] Triggers a Module 7 notification on Request Changes/Reject (submitter-facing) and on new
      submissions (approver-facing "Approval Pending").
