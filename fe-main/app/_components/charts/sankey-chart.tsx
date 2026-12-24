"use client";
import { Chart } from "react-google-charts";
import { useMemo } from 'react';
import { cssColor, useIsDark } from "@/lib/hooks";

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

    const series = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => cssColor(`series-${i}`));
    const links = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => cssColor(`series-${i}`, 0.28));
    const chartOptions = {
      backgroundColor: "transparent",
      sankey: {
        node: {
          colors: series,
          nodePadding: 14,
          width: 8,
          label: {
            fontName: getComputedStyle(document.body).fontFamily,
            fontSize: 12,
            color: cssColor("ink"),
          },
        },
        link: {
          colorMode: "source",
          colors: links,
        },
      },
    };

    return { data: googleChartsData, options: chartOptions };
  }, [chart, dark]);

  if (!data || !options) {
    return <p className="py-16 text-center text-sm text-ink-3">No data for this chart.</p>;
  }

  return (
    <div className="w-full h-[600px]">
      <Chart
        chartType="Sankey"
        width="100%"
        height="600px"
        data={data}
        options={options}
      />
    </div>
  );
}
