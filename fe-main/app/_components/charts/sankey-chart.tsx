"use client";
import { Chart } from "react-google-charts";
import { useMemo } from 'react';
import { cssHex, useIsDark } from "@/lib/hooks";

interface SankeyDataPoint {
  from: string;
  to: string;
  size: number;
  type: "topic_to_method" | "assumption_to_limitation";
}

interface SankeyChart {
  config: {
    type: "sankey";
    title: string;
    description: string;
    fromKey: string;
    toKey: string;
    sizeKey: string;
  };
  dataPoints: SankeyDataPoint[];
  series: Array<{
    type: "sankey";
    fromKey: string;
    toKey: string;
    sizeKey: string;
  }>;
  sankey: {
    totalLinks: number;
    nodeAlignment: string;
    uniqueNodes: number;
  };
}

interface SankeyChartVisualizationProps {
  chart: SankeyChart;
}

export default function SankeyChartVisualization({ chart }: SankeyChartVisualizationProps) {
  const dark = useIsDark();
  const { data, options } = useMemo(() => {
    // Colours are read from the theme, which is unknown until hydration.
    if (dark === null || !chart.dataPoints || chart.dataPoints.length === 0) {
      return { data: null, options: null };
    }

    const googleChartsData = [
      ['From', 'To', 'Weight'],
      ...chart.dataPoints.map(point => [
        point.from,
        point.to,
        point.size
      ])
    ];

    // Google Charts parses hex only.
    const series = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => cssHex(`series-${i}`));
    const chartOptions = {
      backgroundColor: "transparent",
      sankey: {
        node: {
          colors: series,
          nodePadding: 18,
          width: 8,
          label: {
            fontName: getComputedStyle(document.body).fontFamily,
            fontSize: 12,
            color: cssHex("ink"),
          },
        },
        link: {
          colorMode: "source",
          color: { fillOpacity: 0.28 },
        },
      },
    };

    return { data: googleChartsData, options: chartOptions };
  }, [chart, dark]);

  if (!data || !options) {
    return <p className="py-16 text-center text-sm text-ink-3">No data for this chart.</p>;
  }

  // Tall enough that each node keeps room for its label.
  const nodes = new Set(chart.dataPoints.flatMap((p) => [p.from, p.to])).size;
  const height = Math.min(1600, Math.max(480, nodes * 26));

  return (
    <div className="w-full" style={{ height }}>
      <Chart chartType="Sankey" width="100%" height={`${height}px`} data={data} options={options} />
    </div>
  );
}
