import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { CategoryDistribution } from "@/types/dashboard";
import { ChartTooltip } from "./ChartTooltip";
import { CHART_GRIDLINE, CHART_INK_MUTED, CHART_SERIES_BLUE } from "@/constants/chartPalette";

interface CategoryDistributionChartProps {
  data: CategoryDistribution[];
}

export function CategoryDistributionChart({ data }: CategoryDistributionChartProps) {
  const sorted = [...data].sort((a, b) => a.count - b.count);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={sorted}
        layout="vertical"
        margin={{ top: 0, right: 16, left: 0, bottom: 0 }}
      >
        <CartesianGrid stroke={CHART_GRIDLINE} horizontal={false} />
        <XAxis
          type="number"
          tickLine={false}
          axisLine={false}
          tick={{ fill: CHART_INK_MUTED, fontSize: 12 }}
        />
        <YAxis
          type="category"
          dataKey="category"
          tickLine={false}
          axisLine={false}
          width={140}
          tick={{ fill: CHART_INK_MUTED, fontSize: 12 }}
        />
        <Tooltip
          cursor={{ fill: "rgba(11,11,11,0.04)" }}
          content={<ChartTooltip valueFormatter={(v) => `${v} vendors`} />}
        />
        <Bar dataKey="count" fill={CHART_SERIES_BLUE} radius={[0, 4, 4, 0]} maxBarSize={18} />
      </BarChart>
    </ResponsiveContainer>
  );
}
