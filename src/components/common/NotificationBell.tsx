import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell } from "lucide-react";
import type { NotificationSeverity } from "@/types/notification";
import { useNotificationStore } from "@/store/notificationStore";
import { formatDate } from "@/utils/formatters";
import { cn } from "@/utils/cn";

const SEVERITY_DOT: Record<NotificationSeverity, string> = {
  info: "bg-brand-500",
  warning: "bg-warning-500",
  critical: "bg-danger-500",
};

const MAX_RECENT = 8;
const MAX_BADGE_DISPLAY = 9;

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const notifications = useNotificationStore((s) => s.notifications);
  const markAsRead = useNotificationStore((s) => s.markAsRead);
  const markAllAsRead = useNotificationStore((s) => s.markAllAsRead);
  const hydrate = useNotificationStore((s) => s.hydrate);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (!open) return;
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const recent = notifications.slice(0, MAX_RECENT);

  function handleSelect(id: string, linkTo: string) {
    markAsRead(id);
    setOpen(false);
    navigate(linkTo);
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="relative flex h-9 w-9 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100"
        aria-label="Notifications"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-danger-600 px-1 text-[10px] font-semibold text-white">
            {unreadCount > MAX_BADGE_DISPLAY ? `${MAX_BADGE_DISPLAY}+` : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-30 mt-2 w-[calc(100vw-2rem)] max-w-sm rounded-lg border border-neutral-200 bg-white shadow-lg sm:w-96">
          <div className="flex items-center justify-between border-b border-neutral-100 px-4 py-3">
            <span className="text-sm font-semibold text-neutral-900">Notifications</span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => markAllAsRead()}
                className="text-xs font-medium text-brand-600 hover:text-brand-700"
              >
                Mark all as read
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto">
            {recent.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-neutral-500">You're all caught up</p>
            ) : (
              recent.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => handleSelect(n.id, n.linkTo)}
                  className={cn(
                    "flex w-full items-start gap-2.5 border-b border-neutral-50 px-4 py-3 text-left last:border-b-0 hover:bg-neutral-50",
                    !n.read && "bg-brand-50/40",
                  )}
                >
                  <span
                    className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", SEVERITY_DOT[n.severity])}
                    aria-hidden="true"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm text-neutral-800">{n.message}</span>
                    <span className="mt-0.5 block text-xs text-neutral-400">{formatDate(n.createdAt)}</span>
                  </span>
                  {!n.read && (
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-600" aria-hidden="true" />
                  )}
                </button>
              ))
            )}
          </div>

          <div className="border-t border-neutral-100 px-4 py-2.5 text-center">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                navigate("/notifications");
              }}
              className="text-sm font-medium text-brand-600 hover:text-brand-700"
            >
              View all
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
