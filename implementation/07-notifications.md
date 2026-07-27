# Module 7 — Notifications

Depends on: Module 6's approval events, Module 5's performance/rating data, Module 3's Documents
and Payments data (expiry/due-date driven). This module is cross-cutting glue rather than a
module with its own primary dataset — it reads events/derived conditions produced elsewhere.

## 1. Notification types (from the brief)

| Type | Trigger condition |
|---|---|
| Approval Pending | A vendor enters `status: "Pending"` (new submission) — notifies users with Approver role |
| Document Expiring | A `DocumentRecord.expiresAt` falls within a threshold window (e.g. ≤30 days) — notifies vendor owner/admin |
| Low Vendor Rating | A vendor's `rating` drops below a threshold (e.g. < 3.0) — notifies admin |
| Delayed Delivery | A purchase order's delivery date has passed without a "Delivered" status — notifies procurement/admin |
| Payment Due | A `Payment.status === "Pending"` with a due date within a threshold window, or `"Overdue"` — notifies finance/admin |

Since this is mock data (not a real event/cron system), notifications are **derived at load
time** by scanning fixture data against these conditions (`generateNotifications()` in
`src/api/handlers/notifications.api.ts`), rather than requiring a persistent event log — this
keeps the mock realistic without needing background jobs.

## 2. UI surfaces

- **Notification bell (topbar, global)**: unread-count badge, dropdown with the most recent
  ~5–8 notifications, "Mark all as read", "View all" link → full page.
- **Notifications page** (`/notifications`): full list, filterable by type and read/unread,
  each item linking to the relevant vendor/tab (e.g. "Document Expiring" → that vendor's
  Documents tab; "Approval Pending" → the Approval Queue).
- **Toast notifications**: for actions taken *during the current session* (e.g. after
  submitting an approval action) — ephemeral, via shadcn/ui `Toast`, distinct from the
  persistent notification feed above.

## 3. State management

- Zustand store (`store/notificationStore.ts`) holds the notification feed + unread count,
  hydrated from `generateNotifications()` on app load and updated when in-session actions
  create new ones (e.g. an approval submission immediately adds an "Approval Pending" item for
  the mock approver).
- `NotificationContext` (or just store actions directly) exposes `markAsRead`,
  `markAllAsRead`, `dismiss`.

## 4. Types introduced

```ts
// src/types/notification.ts
type NotificationType =
  | "ApprovalPending"
  | "DocumentExpiring"
  | "LowRating"
  | "DelayedDelivery"
  | "PaymentDue";

interface Notification {
  id: string;
  type: NotificationType;
  severity: "info" | "warning" | "critical";
  vendorId: string;
  vendorName: string;
  message: string;
  createdAt: string;
  read: boolean;
  linkTo: string; // e.g. "/vendors/123/documents"
}
```

## 5. Mock API additions

- `getNotifications(): Promise<Notification[]>` — runs `generateNotifications()` against the
  in-memory fixture store (documents, payments, ratings, POs, approval queue) each call, so it
  reflects any in-session mutations (e.g. a vendor just submitted for approval).
- `markNotificationRead(id): Promise<void>`
- `markAllNotificationsRead(): Promise<void>`

## 6. Visual design notes

- Severity-based color coding (info/warning/critical) consistent with the `dataviz` skill's
  palette — critical items (e.g. Overdue payment, Expired document) visually distinct from
  informational ones (e.g. new Approval Pending).
- Notification bell badge count = unread count, capped display (e.g. "9+").
- Empty state: "You're all caught up" when no unread notifications.

## 7. Acceptance criteria

- [ ] All 5 notification types are generated correctly from fixture data conditions.
- [ ] Notification bell shows accurate unread count and recent items.
- [ ] Full notifications page supports filter by type and read/unread.
- [ ] Clicking a notification navigates to the correct vendor/tab.
- [ ] Mark as read / mark all as read work and persist for the session.
- [ ] Toasts fire for in-session actions (e.g. submitting an approval) distinct from the
      persistent feed.
- [ ] Responsive: notification dropdown usable on tablet (not clipped/overflowing viewport).
