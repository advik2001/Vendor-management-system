import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useVendorPerformance, useVendorPerformanceTrend } from "@/hooks/usePerformance";
import { useVendorIssues } from "@/hooks/useVendorDetails";
import { ScoreCard } from "@/components/common/ScoreCard";
import { RatingBadge } from "@/components/common/RatingBadge";
import { ChartCard } from "@/components/charts/ChartCard";
import { VendorPerformanceTrendChart } from "@/components/charts/VendorPerformanceTrendChart";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatDate } from "@/utils/formatters";
import { toneForRate, toneForResponseTime, toneForRisk, toneForScore } from "@/utils/performanceTone";
import { cn } from "@/utils/cn";

const SEVERITY_CLASS: Record<string, string> = {
  Low: "bg-neutral-100 text-neutral-600",
  Medium: "bg-warning-50 text-warning-700",
  High: "bg-danger-50 text-danger-700",
};

interface PerformanceSummaryProps {
  vendorId: string;
  variant?: "full" | "embedded";
}

export function PerformanceSummary({ vendorId, variant = "full" }: PerformanceSummaryProps) {
  const { data: performance, isLoading: perfLoading } = useVendorPerformance(vendorId);
  const { data: trend, isLoading: trendLoading } = useVendorPerformanceTrend(vendorId);
  const { data: issues, isLoading: issuesLoading } = useVendorIssues(vendorId);

  const recentIssues = (issues ?? [])
    .slice()
    .sort((a, b) => new Date(b.raisedAt).getTime() - new Date(a.raisedAt).getTime())
    .slice(0, variant === "embedded" ? 3 : 5);

  if (perfLoading) {
    return (
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-6">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-32 w-full" />
        ))}
      </div>
    );
  }

  if (!performance) {
    return <p className="py-12 text-center text-sm text-neutral-500">No performance data available.</p>;
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-6">
        <ScoreCard
          label="Quality Score"
          value={String(performance.qualityScore)}
          tone={toneForScore(performance.qualityScore)}
          progress={performance.qualityScore}
        />
        <ScoreCard
          label="Delivery Score"
          value={String(performance.deliveryScore)}
          tone={toneForScore(performance.deliveryScore)}
          progress={performance.deliveryScore}
        />
        <ScoreCard
          label="Response Time"
          value={`${performance.avgResponseTimeHours}h`}
          tone={toneForResponseTime(performance.avgResponseTimeHours)}
          subtext="Avg first response"
        />
        <ScoreCard
          label="Payment History"
          value={`${Math.round(performance.onTimePaymentRate * 100)}%`}
          tone={toneForRate(performance.onTimePaymentRate)}
          subtext={`${performance.overduePaymentCount} overdue`}
        />
        <ScoreCard
          label="Risk Score"
          value={performance.riskScore}
          tone={toneForRisk(performance.riskScore)}
        />
        <ScoreCard label="Vendor Rating" value="" tone="neutral">
          <RatingBadge rating={performance.rating} className="text-lg" />
        </ScoreCard>
      </div>

      <ChartCard
        title="Performance Trend"
        description="Quality, delivery, and rating over the last 9 months"
        isLoading={trendLoading}
        isEmpty={!trend?.length}
        height={280}
      >
        <VendorPerformanceTrendChart data={trend ?? []} />
      </ChartCard>

      <Card>
        <CardHeader className="items-center">
          <h3 className="text-sm font-semibold text-neutral-900">Recent Issues</h3>
          <Link
            to={`/vendors/${vendorId}/issues`}
            className="flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700"
          >
            View all issues
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </CardHeader>
        <CardContent>
          {issuesLoading ? (
            <Skeleton className="h-24 w-full" />
          ) : recentIssues.length === 0 ? (
            <p className="py-6 text-center text-sm text-neutral-500">No issues raised.</p>
          ) : (
            <ul className="flex flex-col divide-y divide-neutral-100">
              {recentIssues.map((issue) => (
                <li key={issue.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className={cn(
                        "shrink-0 rounded-full px-2 py-0.5 text-xs font-medium",
                        SEVERITY_CLASS[issue.severity],
                      )}
                    >
                      {issue.severity}
                    </span>
                    <span className="truncate text-sm text-neutral-700">{issue.title}</span>
                  </div>
                  <span className="shrink-0 text-xs text-neutral-400">{formatDate(issue.raisedAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {variant === "embedded" && (
        <Link
          to={`/performance/${vendorId}`}
          className="flex items-center gap-1 self-start text-sm font-medium text-brand-600 hover:text-brand-700"
        >
          View full performance report
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      )}
    </div>
  );
}
