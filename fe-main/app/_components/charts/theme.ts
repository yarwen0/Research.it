"use client";

import { useMemo } from "react";
import { cssColor, useIsDark } from "@/lib/hooks";

/**
 * Chart styling shared by every MUI chart. Axis, grid and legend colours are
 * CSS, so they follow the theme on their own; series colours are resolved to
 * concrete values because the chart writes them into SVG attributes.
 */
export const CHART_SX = {
  "& text": { fontFamily: "inherit !important" },
  "& .MuiChartsAxis-line, & .MuiChartsAxis-tick": { stroke: "rgb(var(--rule-strong)) !important" },
  "& .MuiChartsAxis-tickLabel": { fill: "rgb(var(--ink-3)) !important", fontSize: "12px !important" },
  "& .MuiChartsAxis-label": { fill: "rgb(var(--ink-2)) !important", fontSize: "12px !important", fontWeight: 600 },
  "& .MuiChartsGrid-line": { stroke: "rgb(var(--rule) / 0.8) !important" },
  "& .MuiChartsLegend-label, & .MuiChartsLegend-series text": { fill: "rgb(var(--ink-2)) !important", color: "rgb(var(--ink-2)) !important" },
  "& .MuiChartsAxisHighlight-root": { stroke: "rgb(var(--ink-3)) !important", strokeDasharray: "3 3" },
};

/** The eight series colours, in palette order, for the current theme. */
export function useSeriesColors(): string[] {
  const dark = useIsDark();
  return useMemo(
    () => (dark === null ? [] : [1, 2, 3, 4, 5, 6, 7, 8].map((i) => cssColor(`series-${i}`))),
    [dark],
  );
}

/** Backend chart configs carry metadata.* keys; flatten them onto the point. */
export function flatten(points: any[]): any[] {
  return points.map((point) => {
    const flat = { ...point };
    if (point?.metadata && typeof point.metadata === "object") {
      for (const [key, value] of Object.entries(point.metadata)) {
        if (typeof value !== "object" || value === null) flat[key] = value;
      }
    }
    return flat;
  });
}

/** "metadata.uniqueMethods" → "uniqueMethods" */
export function seriesKey(series: { dataKey?: string; valueKey?: string }): string {
  const key = series.dataKey || series.valueKey || "value";
  return key.includes(".") ? key.split(".").pop()! : key;
}
