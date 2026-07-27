import type { ReactNode } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";

interface ChartCardProps {
  title: string;
  description?: string;
  isLoading?: boolean;
  isEmpty?: boolean;
  height?: number;
  children: ReactNode;
}

export function ChartCard({
  title,
  description,
  isLoading = false,
  isEmpty = false,
  height = 300,
  children,
}: ChartCardProps) {
  return (
    <Card>
      <CardHeader className="flex-col items-start gap-0.5">
        <h3 className="text-sm font-semibold text-neutral-900">{title}</h3>
        {description ? (
          <p className="text-xs text-neutral-500">{description}</p>
        ) : null}
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton style={{ height }} className="w-full" />
        ) : isEmpty ? (
          <div
            style={{ height }}
            className="flex items-center justify-center text-sm text-neutral-500"
          >
            No data for this period
          </div>
        ) : (
          <div style={{ height }}>{children}</div>
        )}
      </CardContent>
    </Card>
  );
}
