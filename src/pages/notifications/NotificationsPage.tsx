import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Notification, NotificationSeverity, NotificationType } from "@/types/notification";
import { useNotificationStore } from "@/store/notificationStore";
import { MultiSelectFilter } from "@/components/data-table/MultiSelectFilter";
import { Card } from "@/components/ui/Card";
import { formatDate } from "@/utils/formatters";
import { cn } from "@/utils/cn";

const TYPE_LABELS: Record<NotificationType, string> = {
  ApprovalPending: "Approval Pending",
  DocumentExpiring: "Document Expiring",
  LowRating: "Low Vendor Rating",
  DelayedDelivery: "Delayed Delivery",
  PaymentDue: "Payment Due",
};

const TYPE_OPTIONS = Object.values(TYPE_LABELS);
const LABEL_TO_TYPE = Object.fromEntries(
  Object.entries(TYPE_LABELS).map(([type, label]) => [label, type as NotificationType]),
);

const SEVERITY_CLASS: Record<NotificationSeverity, string> = {
  info: "bg-brand-50 text-brand-700",
  warning: "bg-warning-50 text-warning-700",
  critical: "bg-danger-50 text-danger-700",
};

type ReadFilter = "all" | "unread" | "read";

export function NotificationsPage() {
  const navigate = useNavigate();
  const notifications = useNotificationStore((s) => s.notifications);
  const markAsRead = useNotificationStore((s) => s.markAsRead);
  const markAllAsRead = useNotificationStore((s) => s.markAllAsRead);
  const hydrate = useNotificationStore((s) => s.hydrate);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const [typeLabelsSelected, setTypeLabelsSelected] = useState<string[]>([]);
  const [readFilter, setReadFilter] = useState<ReadFilter>("all");

  const selectedTypes = typeLabelsSelected.map((label) => LABEL_TO_TYPE[label]);

  const filtered = useMemo(() => {
    return notifications.filter((n) => {
      if (selectedTypes.length > 0 && !selectedTypes.includes(n.type)) return false;
      if (readFilter === "unread" && n.read) return false;
      if (readFilter === "read" && !n.read) return false;
      return true;
    });
  }, [notifications, selectedTypes, readFilter]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  function handleSelect(notification: Notification) {
    markAsRead(notification.id);
    navigate(notification.linkTo);
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-neutral-900">Notifications</h1>
          <p className="mt-1 text-sm text-neutral-500">
            {unreadCount > 0 ? `${unreadCount} unread` : "You're all caught up"}
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={() => markAllAsRead()}
            className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-50"
          >
            Mark all as read
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <MultiSelectFilter
          label="Type"
          options={TYPE_OPTIONS}
          selected={typeLabelsSelected}
          onChange={setTypeLabelsSelected}
        />
        <div className="flex rounded-lg border border-neutral-200 bg-white p-0.5 text-sm">
          {(["all", "unread", "read"] as ReadFilter[]).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setReadFilter(option)}
              className={cn(
                "rounded-md px-3 py-1.5 font-medium capitalize transition-colors",
                readFilter === option ? "bg-brand-600 text-white" : "text-neutral-600 hover:bg-neutral-50",
              )}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card className="py-16 text-center">
          <p className="text-sm text-neutral-500">
            {notifications.length === 0 ? "You're all caught up" : "No notifications match your filters."}
          </p>
        </Card>
      ) : (
        <Card className="divide-y divide-neutral-100">
          {filtered.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => handleSelect(n)}
              className={cn(
                "flex w-full flex-col gap-1.5 px-4 py-3 text-left hover:bg-neutral-50 sm:flex-row sm:items-center sm:justify-between",
                !n.read && "bg-brand-50/30",
              )}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                {!n.read && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600" aria-hidden="true" />}
                <span
                  className={cn(
                    "shrink-0 rounded-full px-2 py-0.5 text-xs font-medium",
                    SEVERITY_CLASS[n.severity],
                  )}
                >
                  {TYPE_LABELS[n.type]}
                </span>
                <span className="truncate text-sm text-neutral-800">{n.message}</span>
              </div>
              <span className="shrink-0 text-xs text-neutral-400">{formatDate(n.createdAt)}</span>
            </button>
          ))}
        </Card>
      )}
    </div>
  );
}
