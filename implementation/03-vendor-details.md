# Module 3 — Vendor Details

Depends on: `Vendor` type/API (Module 2), reusable data-table (Module 2), reusable forms
(Module 4, for the future "Edit" affordance), performance types (Module 5), approval types
(Module 6), notification types (Module 7).

This module is naturally built *after* the modules whose data it displays exist, but its shell
(routing + tab scaffold) can be stood up early and filled in incrementally.

## 1. Route & page

- Route: `/vendors/:vendorId` with nested tab routes:
  `/vendors/:vendorId/overview` (default/index), `/contacts`, `/performance`,
  `/purchase-history`, `/documents`, `/payments`, `/projects`, `/issues`, `/audit-timeline`.
- Using nested routes (not just local tab state) means each tab is a shareable/bookmarkable URL
  and the browser back button moves between tabs — expected UX in enterprise tools.
- File: `src/pages/vendors/VendorDetailsPage.tsx` (header + tab nav) with each tab as
  `src/pages/vendors/tabs/OverviewTab.tsx`, `ContactsTab.tsx`, etc.
- Page header: vendor name, code, status badge, rating, and quick actions (Edit, Approve/Reject
  if pending, Export profile).

## 2. Tabs

### Overview
Summary card grid: category, address, GST/PAN, payment terms, certifications, key contact,
lifetime purchase value, current status. Essentially a read-only rendering of the `Vendor`
record plus a few derived stats (tenure since `createdAt`, last transaction).

### Contacts
List/table of all contacts associated with the vendor (name, designation, email, phone,
primary/secondary flag) — vendor may have multiple contacts beyond the single "Contact Person"
shown in the directory.

### Performance
Embeds a condensed version of Module 5's performance page (score cards + trend graph) scoped
to this vendor, with a "View full performance report" link to `/performance/:vendorId`.

### Purchase History
Reuses the Module 2 data-table component (different column set: PO number, date, item/category,
amount, status) filtered to this vendor; sortable/paginated same as the directory.

### Documents
List of uploaded documents (from Module 4's upload step) with type, upload date, expiry date
(where applicable — e.g. certifications/licenses), and status badge (Valid/Expiring/Expired).
Expiring/expired documents surface into Module 7's notifications.

### Payments
Payment history table: invoice/reference number, date, amount, payment status (Paid/Pending/
Overdue), method. Feeds the "Payment History" score used in Module 5 and "Payment Due"
notifications in Module 7.

### Projects Associated
List/cards of projects or contracts this vendor is engaged on (name, status, start/end date,
value) — supports basic mock data since no other module depends on it deeply.

### Issues Raised
Table of issues/complaints logged against the vendor (title, date raised, severity, status:
Open/Resolved). Feeds Module 5's "Recent Issues" and Module 7's notifications.

### Audit Timeline
Chronological event feed (vertical timeline component) combining status changes, approval
comments, document uploads, and issue events — reuses `ApprovalEvent`-shaped data from
Module 6 plus other event types, unioned into a single timeline feed.

## 3. Types introduced

```ts
// src/types/vendorDetails.ts
interface Contact { id: string; name: string; designation: string; email: string; phone: string; isPrimary: boolean }
interface DocumentRecord { id: string; name: string; type: string; uploadedAt: string; expiresAt?: string; status: "Valid" | "Expiring" | "Expired" }
interface Payment { id: string; reference: string; date: string; amount: number; status: "Paid" | "Pending" | "Overdue"; method: string }
interface Project { id: string; name: string; status: string; startDate: string; endDate?: string; value: number }
interface Issue { id: string; title: string; raisedAt: string; severity: "Low" | "Medium" | "High"; status: "Open" | "Resolved" }
interface TimelineEvent { id: string; type: "status_change" | "comment" | "document" | "issue"; actor: string; timestamp: string; description: string }
```

## 4. Mock API additions

- `getVendorById(id): Promise<Vendor>`
- `getVendorContacts(id): Promise<Contact[]>`
- `getVendorDocuments(id): Promise<DocumentRecord[]>`
- `getVendorPayments(id): Promise<Payment[]>`
- `getVendorProjects(id): Promise<Project[]>`
- `getVendorIssues(id): Promise<Issue[]>`
- `getVendorTimeline(id): Promise<TimelineEvent[]>`
- `getVendorPurchaseHistory(id, params): Promise<VendorTableResult<PurchaseOrder>>`

## 5. UX notes

- Each tab fetches its own data lazily (React Query, keyed by `[vendorId, tabName]`) rather than
  the parent page fetching everything up front — avoids waterfalling 8 API calls when a user only
  looks at Overview.
- 404/empty state: invalid `vendorId` shows a "Vendor not found" page with a link back to the
  directory.
- Tab bar must remain usable on tablet width — likely a horizontally-scrollable tab strip rather
  than wrapping (Module 8 concern).

## 6. Acceptance criteria

- [ ] All 9 tabs implemented and reachable via distinct URLs.
- [ ] Deep-linking to a specific tab works (refresh on `/vendors/123/payments` lands on Payments).
- [ ] Each tab has its own loading/empty state (not one shared spinner for the whole page).
- [ ] Purchase History tab reuses the Module 2 table component (not a bespoke re-implementation).
- [ ] Audit Timeline correctly interleaves multiple event types in chronological order.
- [ ] Header quick actions (Edit/Approve/Reject) route into Modules 4/6 correctly.
- [ ] Responsive at tablet width.
