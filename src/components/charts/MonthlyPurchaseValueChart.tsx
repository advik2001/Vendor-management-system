import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TrendPoint } from "@/types/dashboard";
import { ChartTooltip } from "./ChartTooltip";
import { CHART_GRIDLINE, CHART_INK_MUTED, CHART_SERIES_BLUE } from "@/constants/chartPalette";
import { formatCompactCurrency } from "@/utils/formatters";

interface MonthlyPurchaseValueChartProps {
  data: TrendPoint[];
}

export function MonthlyPurchaseValueChart({ data }: MonthlyPurchaseValueChartProps) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
        <CartesianGrid stroke={CHART_GRIDLINE} vertical={false} />
        <XAxis
          dataKey="month"
          tickLine={false}
          axisLine={false}
          tick={{ fill: CHART_INK_MUTED, fontSize: 12 }}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          tick={{ fill: CHART_INK_MUTED, fontSize: 12 }}
          tickFormatter={(v: number) => formatCompactCurrency(v)}
          width={56}
        />
        <Tooltip
          cursor={{ fill: "rgba(11,11,11,0.04)" }}
          content={<ChartTooltip valueFormatter={(v) => formatCompactCurrency(v)} />}
        />
        <Bar dataKey="value" fill={CHART_SERIES_BLUE} radius={[4, 4, 0, 0]} maxBarSize={28} />
      </BarChart>
    </ResponsiveContainer>
  );
}
