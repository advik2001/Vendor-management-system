import { Ban, Clock, ShoppingCart, Star, UserCheck, Users } from "lucide-react";
import { KpiCard } from "@/components/common/KpiCard";
import { ChartCard } from "@/components/charts/ChartCard";
import { PerformanceTrendChart } from "@/components/charts/PerformanceTrendChart";
import { CategoryDistributionChart } from "@/components/charts/CategoryDistributionChart";
import { MonthlyPurchaseValueChart } from "@/components/charts/MonthlyPurchaseValueChart";
import { RatingDistributionChart } from "@/components/charts/RatingDistributionChart";
import {
  useCategoryDistribution,
  useDashboardSummary,
  useMonthlyPurchaseValue,
  usePerformanceTrend,
  useRatingDistribution,
} from "@/hooks/useDashboard";
import { formatCompactNumber, formatRating } from "@/utils/formatters";

export function DashboardPage() {
  const summary = useDashboardSummary();
  const trend = usePerformanceTrend();
  const purchaseValue = useMonthlyPurchaseValue();
  const categoryDistribution = useCategoryDistribution();
  const ratingDistribution = useRatingDistribution();

  const s = summary.data;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-neutral-900">
          Vendor Dashboard
        </h1>
        <p className="mt-1 text-sm text-neutral-500">
          Overview of your vendor base, approvals, and purchase activity.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <KpiCard
          label="Total Vendors"
          value={s ? formatCompactNumber(s.totalVendors) : "—"}
          icon={Users}
          accent="brand"
          isLoading={summary.isLoading}
        />
        <KpiCard
          label="Active Vendors"
          value={s ? formatCompactNumber(s.activeVendors) : "—"}
          icon={UserCheck}
          accent="good"
          isLoading={summary.isLoading}
        />
        <KpiCard
          label="Blacklisted Vendors"
          value={s ? formatCompactNumber(s.blacklistedVendors) : "—"}
          icon={Ban}
          accent="critical"
          isLoading={summary.isLoading}
        />
        <KpiCard
          label="Pending Approvals"
          value={s ? formatCompactNumber(s.pendingApprovals) : "—"}
          icon={Clock}
          accent="warning"
          isLoading={summary.isLoading}
        />
        <KpiCard
          label="Average Vendor Rating"
          value={s ? `${formatRating(s.averageRating)} / 5` : "—"}
          icon={Star}
          accent="brand"
          isLoading={summary.isLoading}
        />
        <KpiCard
          label="Active Purchase Orders"
          value={s ? formatCompactNumber(s.activePurchaseOrders) : "—"}
          icon={ShoppingCart}
          accent="brand"
          isLoading={summary.isLoading}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <ChartCard
          title="Vendor Performance Trend"
          description="Average vendor rating over the last 12 months"
          isLoading={trend.isLoading}
          isEmpty={!trend.data?.length}
        >
          <PerformanceTrendChart data={trend.data ?? []} />
        </ChartCard>

        <ChartCard
          title="Category-wise Vendor Distribution"
          description="Number of vendors per category"
          isLoading={categoryDistribution.isLoading}
          isEmpty={!categoryDistribution.data?.length}
        >
          <CategoryDistributionChart data={categoryDistribution.data ?? []} />
        </ChartCard>

        <ChartCard
          title="Monthly Purchase Value"
          description="Total purchase order value per month"
          isLoading={purchaseValue.isLoading}
          isEmpty={!purchaseValue.data?.length}
        >
          <MonthlyPurchaseValueChart data={purchaseValue.data ?? []} />
        </ChartCard>

        <ChartCard
          title="Vendor Rating Distribution"
          description="Vendor count grouped by rating band"
          isLoading={ratingDistribution.isLoading}
          isEmpty={!ratingDistribution.data?.length}
        >
          <RatingDistributionChart data={ratingDistribution.data ?? []} />
        </ChartCard>
      </div>
    </div>
  );
}
