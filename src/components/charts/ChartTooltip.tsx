interface TooltipEntry {
  dataKey?: string | number;
  color?: string;
  value?: number | string;
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string | number;
  valueFormatter?: (value: number) => string;
  labelFormatter?: (label: string) => string;
}

export function ChartTooltip({
  active,
  payload,
  label,
  valueFormatter = (v) => String(v),
  labelFormatter = (l) => l,
}: ChartTooltipProps) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 shadow-md">
      <p className="mb-1 text-xs font-medium text-neutral-500">
        {labelFormatter(String(label))}
      </p>
      {payload.map((entry, index) => (
        <div key={entry.dataKey ?? index} className="flex items-center gap-2 text-sm">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="font-semibold text-neutral-900 tabular-nums">
            {valueFormatter(Number(entry.value))}
          </span>
        </div>
      ))}
    </div>
  );
}
