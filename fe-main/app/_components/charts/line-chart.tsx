"use client";

import { LineChart } from "@mui/x-charts/LineChart";
import { CHART_SX, flatten, seriesKey, useSeriesColors } from "./theme";

interface ChartSeries {
  dataKey?: string;
  valueKey?: string;
  label: string;
}

export interface LineChartData {
  config: {
    title: string;
    description: string;
    xAxisLabel?: string | null;
    yAxisLabel?: string | null;
  };
  dataPoints: any[];
  series: ChartSeries[];
}

/** Change over time: 2px lines, visible markers, a legend once there are two. */
export default function LineChartVisualization({ chart }: { chart: LineChartData }) {
  const colors = useSeriesColors();
  const data = flatten(chart.dataPoints);
  if (data.length === 0 || colors.length === 0) {
    return <p className="py-16 text-center text-sm text-ink-3">No data for this chart.</p>;
  }

  const series = (chart.series?.length ? chart.series : [{ label: "Value" }]).map((s, i) => ({
    dataKey: seriesKey(s),
    label: s.label,
    color: colors[i % colors.length],
    showMark: true,
    curve: "linear" as const,
  }));

  return (
    <LineChart
      dataset={data}
      xAxis={[{ scaleType: "point", dataKey: "label", label: chart.config.xAxisLabel || undefined, valueFormatter: (v: unknown) => String(v), height: 56 }]}
      yAxis={[{ label: chart.config.yAxisLabel || undefined, tickMinStep: 1, width: 48 }]}
      series={series}
      height={360}
      grid={{ horizontal: true }}
      hideLegend={series.length < 2}
      margin={{ top: 16, right: 24, bottom: 8, left: 8 }}
      sx={{
        ...CHART_SX,
        "& .MuiLineElement-root": { strokeWidth: 2 },
        "& .MuiMarkElement-root": { strokeWidth: 2, fill: "rgb(var(--sheet))" },
      }}
    />
  );
}
