import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { PerformanceTrendPoint } from "@/types/dashboard";
import { ChartTooltip } from "./ChartTooltip";
import {
  CHART_GRIDLINE,
  CHART_INK_MUTED,
  CHART_SERIES_BLUE,
} from "@/constants/chartPalette";

interface PerformanceTrendChartProps {
  data: PerformanceTrendPoint[];
}

export function PerformanceTrendChart({ data }: PerformanceTrendChartProps) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
        <CartesianGrid stroke={CHART_GRIDLINE} vertical={false} />
        <XAxis
          dataKey="month"
          tickLine={false}
          axisLine={false}
          tick={{ fill: CHART_INK_MUTED, fontSize: 12 }}
        />
        <YAxis
          domain={[0, 5]}
          tickLine={false}
          axisLine={false}
          tick={{ fill: CHART_INK_MUTED, fontSize: 12 }}
          width={32}
        />
        <Tooltip
          content={
            <ChartTooltip valueFormatter={(v) => `${v.toFixed(2)} / 5`} />
          }
        />
        <Line
          type="monotone"
          dataKey="avgRating"
          stroke={CHART_SERIES_BLUE}
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
