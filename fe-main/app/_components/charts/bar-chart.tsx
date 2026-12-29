"use client";

import { BarChart } from "@mui/x-charts/BarChart";
import { SeriesKey } from "./series-key";
import { CHART_SX, fillYears, flatten, sentenceCase, seriesKey, useSeriesColors } from "./theme";

interface ChartSeries {
  dataKey?: string;
  valueKey?: string;
  label: string;
  stack?: string;
  stacked?: boolean;
}

export interface BarChartData {
  config: {
    title: string;
    description: string;
    xAxisLabel?: string | null;
    yAxisLabel?: string | null;
    layout?: "horizontal" | "vertical" | null;
    stacked?: boolean;
  };
  dataPoints: any[];
  series: ChartSeries[];
}

/**
 * Columns for counts over an ordered axis (papers per year), bars for counts
 * per named category. One series is one colour; the title names it.
 */
export default function BarChartVisualization({ chart }: { chart: BarChartData }) {
  const colors = useSeriesColors();
  const horizontal = chart.config.layout === "vertical";
  const keys = (chart.series?.length ? chart.series : [{ label: "Count" }]).map(seriesKey);
  const data = fillYears(flatten(chart.dataPoints), keys)
    .filter((d) => d.label !== undefined && d.label !== null)
    .map((d) => ({ ...d, label: String(d.label).length > 48 ? `${String(d.label).slice(0, 47)}…` : String(d.label) }));

  if (data.length === 0 || colors.length === 0) {
    return <p className="py-16 text-center text-sm text-ink-3">No data for this chart.</p>;
  }

  const series = (chart.series?.length ? chart.series : [{ label: "Count" }]).map((s, i) => ({
    dataKey: seriesKey(s),
    label: sentenceCase(s.label),
    color: colors[i % colors.length],
    stack: chart.config.stacked ? s.stack || "total" : undefined,
  }));

  const band = { scaleType: "band" as const, dataKey: "label", label: chart.config.xAxisLabel ? sentenceCase(chart.config.xAxisLabel) : undefined };
  const value = { label: chart.config.yAxisLabel ? sentenceCase(chart.config.yAxisLabel) : undefined, tickMinStep: 1 };
  const height = horizontal ? Math.max(260, data.length * 30 + 60) : 360;

  return (
    <>
    <SeriesKey items={series.map((s) => ({ label: s.label, color: s.color }))} />
    <BarChart
      dataset={data}
      layout={horizontal ? "horizontal" : "vertical"}
      xAxis={[horizontal ? { ...value, height: 48 } : { ...band, height: 56 }]}
      yAxis={[horizontal ? { ...band, width: 180 } : { ...value, width: 48 }]}
      series={series}
      height={height}
      borderRadius={4}
      grid={horizontal ? { vertical: true } : { horizontal: true }}
      hideLegend
      margin={{ top: 16, right: 16, bottom: 8, left: 8 }}
      sx={CHART_SX}
    />
    </>
  );
}
