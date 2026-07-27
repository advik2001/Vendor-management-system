import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { PerformanceTrendSeries } from "@/types/performance";
import { CHART_CATEGORICAL, CHART_GRIDLINE, CHART_INK_MUTED } from "@/constants/chartPalette";

interface VendorPerformanceTrendChartProps {
  data: PerformanceTrendSeries[];
}

interface ChartPoint {
  month: string;
  qualityScore: number;
  deliveryScore: number;
  ratingIndexed: number;
  rating: number;
}

const TOOLTIP_LABELS: Record<string, string> = {
  qualityScore: "Quality Score",
  deliveryScore: "Delivery Score",
  ratingIndexed: "Vendor Rating",
};

interface TooltipEntry {
  dataKey?: string;
  color?: string;
  value?: number;
  payload?: ChartPoint;
}

interface ChartTooltipContentProps {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string;
}

function ChartTooltipContent({ active, payload, label }: ChartTooltipContentProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 shadow-md">
      <p className="mb-1 text-xs font-medium text-neutral-500">{label}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center gap-2 text-sm">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
          <span className="text-neutral-600">
            {TOOLTIP_LABELS[entry.dataKey ?? ""] ?? entry.dataKey}:
          </span>
          <span className="font-semibold text-neutral-900 tabular-nums">
            {entry.dataKey === "ratingIndexed"
              ? `${(entry.payload?.rating ?? 0).toFixed(1)} / 5`
              : `${entry.value}/100`}
          </span>
        </div>
      ))}
    </div>
  );
}

export function VendorPerformanceTrendChart({ data }: VendorPerformanceTrendChartProps) {
  const chartData: ChartPoint[] = data.map((point) => ({
    month: point.month,
    qualityScore: point.qualityScore,
    deliveryScore: point.deliveryScore,
    ratingIndexed: Number((point.rating * 20).toFixed(1)),
    rating: point.rating,
  }));

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid stroke={CHART_GRIDLINE} vertical={false} />
        <XAxis
          dataKey="month"
          tickLine={false}
          axisLine={false}
          tick={{ fill: CHART_INK_MUTED, fontSize: 12 }}
        />
        <YAxis
          domain={[0, 100]}
          tickLine={false}
          axisLine={false}
          tick={{ fill: CHART_INK_MUTED, fontSize: 12 }}
          width={40}
        />
        <Tooltip content={<ChartTooltipContent />} />
        <Legend
          formatter={(value: string) => (
            <span className="text-xs text-neutral-600">{TOOLTIP_LABELS[value] ?? value}</span>
          )}
        />
        <Line
          type="monotone"
          dataKey="qualityScore"
          stroke={CHART_CATEGORICAL[0]}
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4 }}
        />
        <Line
          type="monotone"
          dataKey="deliveryScore"
          stroke={CHART_CATEGORICAL[1]}
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4 }}
        />
        <Line
          type="monotone"
          dataKey="ratingIndexed"
          stroke={CHART_CATEGORICAL[2]}
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
