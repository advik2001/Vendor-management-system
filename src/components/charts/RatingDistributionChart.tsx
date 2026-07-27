import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { RatingBucket } from "@/types/dashboard";
import { ChartTooltip } from "./ChartTooltip";
import { CHART_GRIDLINE, CHART_INK_MUTED, CHART_SERIES_BLUE } from "@/constants/chartPalette";

interface RatingDistributionChartProps {
  data: RatingBucket[];
}

export function RatingDistributionChart({ data }: RatingDistributionChartProps) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid stroke={CHART_GRIDLINE} vertical={false} />
        <XAxis
          dataKey="bucket"
          tickLine={false}
          axisLine={false}
          tick={{ fill: CHART_INK_MUTED, fontSize: 12 }}
        />
        <YAxis
          allowDecimals={false}
          tickLine={false}
          axisLine={false}
          tick={{ fill: CHART_INK_MUTED, fontSize: 12 }}
          width={36}
        />
        <Tooltip
          cursor={{ fill: "rgba(11,11,11,0.04)" }}
          content={<ChartTooltip valueFormatter={(v) => `${v} vendors`} />}
        />
        <Bar dataKey="count" fill={CHART_SERIES_BLUE} radius={[4, 4, 0, 0]} maxBarSize={48} />
      </BarChart>
    </ResponsiveContainer>
  );
}
