"use client";

import { useEffect, useRef, useState } from "react";
import { useIsDark } from "@/lib/hooks";
import { cn } from "@/lib/utils";

/**
 * A grid of counts as a table, shaded on the teal ramp: the deeper the
 * shade, the larger the count.
 *
 * Used where the backend proposes a radar of many topics, or a heatmap. Ten
 * overlapping polygons cannot be told apart in any palette; a table of the
 * same numbers can be read exactly, and every value is printed in its cell.
 */
export interface GridChart {
  config: { title: string; description: string };
  dataPoints: Array<{ label?: string; fullName?: string; fullText?: string }>;
  series: Array<{ label?: string; fullTopic?: string; data?: number[] }>;
}

/** A backend heatmap (axis labels plus [x, y, value] triples) as a grid. */
export function heatmapToGrid(chart: {
  config: { title: string; description: string };
  series: Array<{ data?: Array<[number, number, number]> }>;
  heatmap?: { xAxis?: Array<{ data?: string[] }>; yAxis?: Array<{ data?: string[] }> };
}): GridChart {
  const columns = chart.heatmap?.xAxis?.[0]?.data ?? [];
  const rows = chart.heatmap?.yAxis?.[0]?.data ?? [];
  const cells = chart.series[0]?.data ?? [];
  return {
    config: chart.config,
    dataPoints: rows.map((label) => ({ label })),
    series: columns.map((label, x) => ({
      label,
      data: rows.map((_, y) => cells.find(([cx, cy]) => cx === x && cy === y)?.[2] ?? 0),
    })),
  };
}

const STEPS = 6;

/** Whether an element is scrolled less than fully to the right. */
function useMoreToTheRight<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [more, setMore] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => setMore(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
    check();
    const observer = new ResizeObserver(check);
    observer.observe(el);
    el.addEventListener("scroll", check, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", check);
    };
  }, []);
  return [ref, more] as const;
}

export default function HeatTable({ chart }: { chart: GridChart }) {
  const dark = useIsDark();
  const [scroller, more] = useMoreToTheRight<HTMLDivElement>();
  const rows = chart.dataPoints.map((p) => (p.fullText || p.fullName || p.label || "").replace(/_/g, " "));
  const columns = chart.series.map((s) => s.fullTopic || s.label || "");
  const value = (row: number, col: number) => chart.series[col]?.data?.[row] ?? 0;
  const max = Math.max(1, ...chart.series.flatMap((s) => s.data ?? []));

  if (rows.length === 0 || columns.length === 0) {
    return <p className="py-16 text-center text-sm text-ink-3">No data for this chart.</p>;
  }

  // Deep shades take light text: the dark end of the ramp in light mode, the
  // bright end in dark mode.
  const lightText = (step: number) => (dark ? step < 3 : step >= 3);

  return (
    <div>
      {/* When the columns cannot all fit, the right edge fades to say so. */}
      <div
        ref={scroller}
        className={cn("overflow-x-auto", more && "[mask-image:linear-gradient(to_right,black_88%,transparent)]")}
      >
      <table className="w-full border-separate border-spacing-[3px] text-sm">
        <thead>
          <tr>
            <th scope="col" className="w-[26%] min-w-[10rem]">
              <span className="sr-only">Row</span>
            </th>
            {columns.map((col) => (
              <th
                key={col}
                scope="col"
                title={col}
                className="min-w-[3.5rem] max-w-[7rem] break-words px-1 pb-2 align-bottom text-[0.6875rem] font-medium leading-[0.875rem] text-ink-3"
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={`${row}-${r}`}>
              <th scope="row" className="py-1 pr-3 text-left font-normal leading-snug text-ink-2">
                <span className="line-clamp-2" title={row}>{row}</span>
              </th>
              {columns.map((col, c) => {
                const v = value(r, c);
                const step = v ? Math.max(1, Math.ceil((v / max) * STEPS)) : 0;
                return (
                  <td
                    key={col}
                    title={`${row} × ${col}: ${v}`}
                    className="h-9 min-w-[2.75rem] rounded-md text-center tabular-nums"
                    style={{
                      background: step ? `rgb(var(--seq-${step}))` : "rgb(var(--surface-2))",
                      color: !step ? "rgb(var(--ink-3))" : lightText(step) ? "rgb(var(--canvas))" : "rgb(var(--ink))",
                    }}
                  >
                    {v || "·"}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      </div>
      <p className="mt-3 flex items-center gap-2 text-xs text-ink-3">
        Fewer
        <span
          aria-hidden
          className="h-2 w-20 rounded-full"
          style={{
            background: `linear-gradient(to right, ${Array.from({ length: STEPS }, (_, i) => `rgb(var(--seq-${i + 1}))`).join(", ")})`,
          }}
        />
        More
      </p>
    </div>
  );
}
