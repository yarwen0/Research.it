"use client";

/**
 * A grid of counts as a table, shaded in one hue: darker is more.
 *
 * Used where the backend proposes a radar of many topics. Ten overlapping
 * polygons cannot be told apart in any palette; a table of the same numbers
 * can be read exactly, and every value is printed in its cell.
 */
export interface GridChart {
  config: { title: string; description: string };
  dataPoints: Array<{ label?: string; fullName?: string; fullText?: string }>;
  series: Array<{ label?: string; fullTopic?: string; data?: number[] }>;
}

export default function HeatTable({ chart }: { chart: GridChart }) {
  const rows = chart.dataPoints.map((p) => (p.fullText || p.fullName || p.label || "").replace(/_/g, " "));
  const columns = chart.series.map((s) => s.fullTopic || s.label || "");
  const value = (row: number, col: number) => chart.series[col]?.data?.[row] ?? 0;
  const max = Math.max(1, ...chart.series.flatMap((s) => s.data ?? []));

  if (rows.length === 0 || columns.length === 0) {
    return <p className="py-16 text-center text-sm text-ink-3">No data for this chart.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-separate border-spacing-[2px] text-sm">
        <thead>
          <tr>
            <th scope="col" className="w-[30%] min-w-[12rem]">
              <span className="sr-only">Row</span>
            </th>
            {columns.map((col) => (
              <th
                key={col}
                scope="col"
                title={col}
                className="min-w-[4.5rem] max-w-[8rem] px-1 pb-2 align-bottom text-xs font-semibold leading-4 text-ink-3 [hyphens:auto]"
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={`${row}-${r}`}>
              <th scope="row" className="py-1 pr-3 text-left font-medium leading-snug text-ink-2">
                <span className="line-clamp-2" title={row}>{row}</span>
              </th>
              {columns.map((col, c) => {
                const v = value(r, c);
                const strength = v / max;
                return (
                  <td
                    key={col}
                    title={`${row} × ${col}: ${v}`}
                    className="h-9 min-w-[3rem] rounded-[3px] text-center tabular-nums"
                    style={{
                      background: v ? `rgb(var(--series-1) / ${0.1 + strength * 0.8})` : "rgb(var(--sheet-2))",
                      color: strength > 0.5 ? "rgb(var(--sheet))" : v ? "rgb(var(--ink))" : "rgb(var(--ink-3))",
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
  );
}
