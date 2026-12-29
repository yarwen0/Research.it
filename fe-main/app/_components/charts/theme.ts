"use client";

import { useMemo } from "react";
import { cssColor, useIsDark } from "@/lib/hooks";

/**
 * Chart styling shared by every MUI chart. Axis, grid and legend colours are
 * CSS, so they follow the theme on their own; series colours are resolved to
 * concrete values because the chart writes them into SVG attributes.
 */
export const CHART_SX = {
  "& text, & .MuiChartsLegend-root, & .MuiChartsLegend-root *": { fontFamily: "inherit !important" },
  "& .MuiChartsAxis-line, & .MuiChartsAxis-tick": { stroke: "rgb(var(--line-strong)) !important" },
  "& .MuiChartsAxis-tickLabel": { fill: "rgb(var(--ink-3)) !important", fontSize: "12px !important" },
  // Axis titles in sentence case, quieter than the data.
  "& .MuiChartsAxis-label": {
    fill: "rgb(var(--ink-3)) !important",
    fontSize: "12px !important",
    fontWeight: 500,
  },
  // The value axis reads off the grid lines, so it needs no line of its own.
  "& .MuiChartsAxis-left .MuiChartsAxis-line, & .MuiChartsAxis-left .MuiChartsAxis-tick": { display: "none" },
  "& .MuiChartsGrid-line": { stroke: "rgb(var(--line)) !important" },
  "& .MuiChartsLegend-label, & .MuiChartsLegend-series text": { fill: "rgb(var(--ink-2)) !important", color: "rgb(var(--ink-2)) !important" },
  "& .MuiChartsAxisHighlight-root": { stroke: "rgb(var(--ink-3)) !important", strokeDasharray: "3 3" },
  "& .MuiBarElement-root": { transition: "opacity 120ms ease-out" },
};

/**
 * "Number of Publications" → "Number of publications": the backend titles
 * its charts, axes and series in Title Case; the interface reads in sentence
 * case. Words with a capital after the first letter (arXiv, 3D, V2V) keep it.
 */
export function sentenceCase(text: string): string {
  return text
    .split(" ")
    .map((word, i) => (i === 0 || /[A-Z]/.test(word.slice(1)) ? word : word.toLowerCase()))
    .join(" ");
}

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

/** The year a data point stands for, when its label is one. */
export function yearOf(point: { label?: unknown; year?: unknown }): number | null {
  const value = typeof point.year === "number" ? point.year : Number(point.label);
  return Number.isInteger(value) && value > 1900 && value < 2200 ? value : null;
}

/**
 * Points keyed by year, with the missing years filled in, so a gap in time
 * reads as a gap instead of two years drawn side by side. Counts fill with
 * zero; a series that simply has no value for a year fills with null.
 */
export function fillYears(points: any[], keys: string[], fill: number | null = 0): any[] {
  const years = points.map(yearOf);
  if (points.length < 2 || years.some((y) => y === null)) return points;
  const byYear = new Map(points.map((p, i) => [years[i]!, p]));
  const first = Math.min(...(years as number[]));
  const last = Math.max(...(years as number[]));
  const out = [];
  for (let y = first; y <= last; y++) {
    out.push(byYear.get(y) ?? { label: String(y), year: y, ...Object.fromEntries(keys.map((k) => [k, fill])) });
  }
  return out;
}
