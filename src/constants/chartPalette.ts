// Validated hex values from the design system's dataviz palette (see
// implementation/ dataviz skill reference) — reused verbatim, never
// re-derived, so the CVD/contrast validation they already passed still holds.

export const CHART_SURFACE = "#fcfcfb";
export const CHART_GRIDLINE = "#e1e0d9";
export const CHART_BASELINE = "#c3c2b7";
export const CHART_INK_PRIMARY = "#0b0b0b";
export const CHART_INK_SECONDARY = "#52514e";
export const CHART_INK_MUTED = "#898781";

// Sequential/categorical slot 1 (blue) — used as the single series hue across
// all Module 1 charts, since every chart here is a single-series magnitude/
// trend view rather than a multi-category identity encoding.
export const CHART_SERIES_BLUE = "#2a78d6";
export const CHART_SERIES_BLUE_SOFT = "#9ec5f4"; // sequential step 200, for area fills

// Fixed categorical order (slots 1-3) for charts that DO need multiple
// series/identities on one plot — e.g. Module 5's per-vendor performance
// trend (Quality/Delivery/Rating). Never reorder or cycle these per-chart;
// the ordering itself is the CVD-safety mechanism (see the dataviz skill's
// palette reference).
export const CHART_CATEGORICAL = [
  "#2a78d6", // slot 1 — blue
  "#eb6834", // slot 2 — orange
  "#1baf7a", // slot 3 — aqua
] as const;

export const STATUS_COLORS = {
  good: "#0ca30c",
  warning: "#fab219",
  serious: "#ec835a",
  critical: "#d03b3b",
} as const;
