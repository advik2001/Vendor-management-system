import type { CSSProperties } from "react";
import { cn } from "@/utils/cn";

export function Skeleton({
  className,
  style,
}: {
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-neutral-200", className)}
      style={style}
      aria-hidden="true"
    />
  );
}
