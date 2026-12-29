"use client";

import { LineChart } from "@mui/x-charts/LineChart";
import { SeriesKey } from "./series-key";
import { CHART_SX, fillYears, flatten, sentenceCase, seriesKey, useSeriesColors, yearOf } from "./theme";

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
  // Years go on a linear axis, so 2013 to 2015 spans two years, not one step.
  const byYear = data.length > 1 && data.every((d) => yearOf(d) !== null);
  // A year the backend sent no value for is unknown, not zero, so the line
  // breaks there instead of bridging it.
  const keys = (chart.series?.length ? chart.series : [{ label: "Value" }]).map(seriesKey);
  const points = byYear ? fillYears(data, keys, null).map((d) => ({ ...d, year: yearOf(d) })) : data;
  if (data.length === 0 || colors.length === 0) {
    return <p className="py-16 text-center text-sm text-ink-3">No data for this chart.</p>;
  }

  const series = (chart.series?.length ? chart.series : [{ label: "Value" }]).map((s, i) => ({
    dataKey: seriesKey(s),
    label: sentenceCase(s.label),
    color: colors[i % colors.length],
    showMark: true,
    curve: "linear" as const,
  }));

  return (
    <>
    <SeriesKey items={series.map((s) => ({ label: s.label, color: s.color }))} />
    <LineChart
      dataset={points}
      xAxis={[
        byYear
          ? { scaleType: "linear", dataKey: "year", label: chart.config.xAxisLabel ? sentenceCase(chart.config.xAxisLabel) : undefined, valueFormatter: (v: number) => String(Math.round(v)), tickMinStep: 1, height: 56 }
          : { scaleType: "point", dataKey: "label", label: chart.config.xAxisLabel ? sentenceCase(chart.config.xAxisLabel) : undefined, valueFormatter: (v: unknown) => String(v), height: 56 },
      ]}
      yAxis={[{ label: chart.config.yAxisLabel ? sentenceCase(chart.config.yAxisLabel) : undefined, tickMinStep: 1, width: 48 }]}
      series={series}
      height={360}
      grid={{ horizontal: true }}
      hideLegend
      margin={{ top: 16, right: 24, bottom: 8, left: 8 }}
      sx={{
        ...CHART_SX,
        "& .MuiLineElement-root": { strokeWidth: 2 },
        "& .MuiMarkElement-root": { strokeWidth: 2, fill: "rgb(var(--canvas))" },
      }}
    />
    </>
  );
}
