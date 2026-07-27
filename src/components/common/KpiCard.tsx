import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/utils/cn";

type KpiAccent = "brand" | "good" | "warning" | "critical";

const ACCENT_STYLES: Record<KpiAccent, { bg: string; text: string }> = {
  brand: { bg: "bg-brand-50", text: "text-brand-600" },
  good: { bg: "bg-success-50", text: "text-success-600" },
  warning: { bg: "bg-warning-50", text: "text-warning-600" },
  critical: { bg: "bg-danger-50", text: "text-danger-600" },
};

interface KpiCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  accent?: KpiAccent;
  isLoading?: boolean;
  onClick?: () => void;
}

export function KpiCard({
  label,
  value,
  icon: Icon,
  accent = "brand",
  isLoading = false,
  onClick,
}: KpiCardProps) {
  const styles = ACCENT_STYLES[accent];

  return (
    <Card
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      className={cn(
        "flex items-center gap-4 p-5",
        onClick &&
          "cursor-pointer transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500",
      )}
    >
      <span
        className={cn(
          "flex h-11 w-11 shrink-0 items-center justify-center rounded-lg",
          styles.bg,
        )}
      >
        <Icon className={cn("h-5 w-5", styles.text)} aria-hidden="true" />
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-sm font-medium text-neutral-500">{label}</span>
        {isLoading ? (
          <Skeleton className="mt-1.5 h-7 w-20" />
        ) : (
          <span className="text-2xl font-semibold tracking-tight text-neutral-900 tabular-nums">
            {value}
          </span>
        )}
      </span>
    </Card>
  );
}
