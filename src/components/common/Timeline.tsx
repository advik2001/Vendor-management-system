import { CheckCircle2, FileText, MessageSquare, TriangleAlert } from "lucide-react";
import type { TimelineEvent, TimelineEventType } from "@/types/vendorDetails";
import { formatDate } from "@/utils/formatters";
import { cn } from "@/utils/cn";

const EVENT_STYLES: Record<TimelineEventType, { icon: typeof CheckCircle2; className: string }> = {
  status_change: { icon: CheckCircle2, className: "bg-brand-50 text-brand-600" },
  comment: { icon: MessageSquare, className: "bg-neutral-100 text-neutral-600" },
  document: { icon: FileText, className: "bg-success-50 text-success-600" },
  issue: { icon: TriangleAlert, className: "bg-warning-50 text-warning-600" },
};

interface TimelineProps {
  events: TimelineEvent[];
  emptyMessage?: string;
}

export function Timeline({ events, emptyMessage = "No activity yet." }: TimelineProps) {
  if (events.length === 0) {
    return <p className="py-8 text-center text-sm text-neutral-500">{emptyMessage}</p>;
  }

  return (
    <ol className="flex flex-col gap-0">
      {events.map((event, index) => {
        const style = EVENT_STYLES[event.type];
        const Icon = style.icon;
        const isLast = index === events.length - 1;
        return (
          <li key={event.id} className="relative flex gap-3 pb-6 last:pb-0">
            {!isLast && (
              <span className="absolute left-4 top-9 h-[calc(100%-2.25rem)] w-px bg-neutral-200" aria-hidden="true" />
            )}
            <span
              className={cn(
                "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
                style.className,
              )}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="flex flex-col pt-1">
              <p className="text-sm text-neutral-800">{event.description}</p>
              <p className="text-xs text-neutral-500">
                {event.actor} · {formatDate(event.timestamp)}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
