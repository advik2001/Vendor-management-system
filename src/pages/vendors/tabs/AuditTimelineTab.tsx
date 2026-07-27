import { useOutletContext } from "react-router-dom";
import type { Vendor } from "@/types/vendor";
import { useVendorTimeline } from "@/hooks/useVendorDetails";
import { Card, CardContent } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { Timeline } from "@/components/common/Timeline";

export function AuditTimelineTab() {
  const { vendor } = useOutletContext<{ vendor: Vendor }>();
  const { data: events, isLoading } = useVendorTimeline(vendor.id);

  if (isLoading) {
    return <Skeleton className="h-96 w-full" />;
  }

  return (
    <Card className="max-w-2xl">
      <CardContent>
        <Timeline events={events ?? []} />
      </CardContent>
    </Card>
  );
}
