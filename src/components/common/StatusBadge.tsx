import type { VendorStatus } from "@/types/vendor";
import { VENDOR_STATUS_STYLES } from "@/constants/vendorStatus";
import { cn } from "@/utils/cn";

interface StatusBadgeProps {
  status: VendorStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const style = VENDOR_STATUS_STYLES[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
        style.badgeClass,
        className,
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", style.dotClass)} aria-hidden="true" />
      {style.label}
    </span>
  );
}
