"use client";

import { ChevronDown } from "lucide-react";
import { useMemo, useState } from "react";
import BarChartVisualization from "../charts/bar-chart";
import HeatTable, { heatmapToGrid } from "../charts/heat-table";
import LineChartVisualization from "../charts/line-chart";
import SankeyChartVisualization from "../charts/sankey-chart";
import TermRanking from "../charts/term-ranking";
import type { PaperRecord } from "@/lib/papers";
import { cn } from "@/lib/utils";

interface ChartConfig {
  config: { type: string; title: string; description: string; layout?: "horizontal" | "vertical" | null };
  dataPoints: any[];
  series: any[];
  [key: string]: any;
}

const ORDER = [
  "topics_summary",
  "publication_timeline",
  "research_evolution",
  "method_frequency",
  "future_work_themes",
  "research_flow_sankey",
  "limitations_wordcloud",
  "assumptions_wordcloud",
];

function isChart(value: unknown): value is ChartConfig {
  const chart = value as ChartConfig;
  if (!chart?.config || !Array.isArray(chart.dataPoints) || chart.dataPoints.length === 0) return false;
  return ["wordcloud", "sankey", "heatmap"].includes(chart.config.type) || (Array.isArray(chart.series) && chart.series.length > 0);
}

/**
 * The chart for a backend chart config, in the form that suits its data.
 * Counts per year become columns; radars of many topics become a shaded
 * table, as do heatmaps; pies become bars; word clouds become ranked terms.
 */
function Chart({ id, chart }: { id: string; chart: ChartConfig }) {
  const type = chart.config.type;
  const singleCount = chart.series.length <= 1;
  if (type === "line" && (id === "publication_timeline" || singleCount)) return <BarChartVisualization chart={chart} />;
  if (type === "line") return <LineChartVisualization chart={chart} />;
  if (type === "bar") return <BarChartVisualization chart={chart} />;
  if (type === "pie") {
    return (
      <BarChartVisualization
        chart={{ ...chart, config: { ...chart.config, layout: "vertical" }, series: [{ dataKey: "value", label: "Papers" }] }}
      />
    );
  }
  if (type === "radar") return <HeatTable chart={chart} />;
  if (type === "wordcloud") return <TermRanking chart={chart} />;
  if (type === "sankey") return <SankeyChartVisualization chart={chart as any} />;
  if (type === "heatmap") return <HeatTable chart={heatmapToGrid(chart as any)} />;
  return <p className="py-16 text-center text-sm text-ink-3">This run has a chart type the interface cannot draw: {type}.</p>;
}

/** "Research Flow: Topics → Methods" → "Research flow: topics → methods", keeping acronyms. */
function sentenceCase(title: string): string {
  return title
    .split(" ")
    .map((word, i) => (i === 0 || /[A-Z]/.test(word.slice(1)) ? word : word.toLowerCase()))
    .join(" ");
}

/** Word clouds are drawn as ranked terms, so their titles stop promising a cloud. */
const TITLES: Record<string, string> = {
  limitations_wordcloud: "Terms that recur in the limitations",
  assumptions_wordcloud: "Terms that recur in the assumptions",
};

function TopicsView({
  summary,
  papers,
}: {
  summary: { topics: Array<{ topic: string; paper_ids: string[] }> };
  papers: PaperRecord[];
}) {
  const [open, setOpen] = useState<string | null>(null);
  const byId = useMemo(() => new Map(papers.map((p) => [p.id, p])), [papers]);
  const topics = [...summary.topics].sort((a, b) => b.paper_ids.length - a.paper_ids.length);
  const max = Math.max(1, ...topics.map((t) => t.paper_ids.length));
  return (
    <ul className="divide-y divide-line border-y border-line">
      {topics.map((t) => {
        const expanded = open === t.topic;
        return (
          <li key={t.topic}>
            <button
              type="button"
              aria-expanded={expanded}
              onClick={() => setOpen(expanded ? null : t.topic)}
              className="grid w-full grid-cols-[minmax(0,1fr)_minmax(6rem,14rem)_5.5rem_1rem] items-center gap-4 py-2 text-left"
            >
              <span className="truncate text-ink">{t.topic}</span>
              <span className="h-2 overflow-hidden rounded-full bg-surface-2">
                <span className="block h-full rounded-full bg-series-1" style={{ width: `${(t.paper_ids.length / max) * 100}%` }} />
              </span>
              <span className="text-right text-sm tabular-nums text-ink-3">
                {t.paper_ids.length} paper{t.paper_ids.length === 1 ? "" : "s"}
              </span>
              <ChevronDown aria-hidden className={cn("h-4 w-4 text-ink-3 transition-transform", expanded && "rotate-180")} />
            </button>
            {expanded && (
              <ul className="mb-3 list-disc space-y-1 pl-5 text-sm text-ink-2 marker:text-ink-3">
                {t.paper_ids.map((id, i) => (
                  <li key={`${id}-${i}`}>{byId.get(id)?.title ?? id}</li>
                ))}
              </ul>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** The run's trend charts, one at a time, chosen from a list. */
export default function TrendsTab({ trends, papers }: { trends: Record<string, any> | null | undefined; papers: PaperRecord[] }) {
  const views = useMemo(() => {
    const out: Array<{ id: string; title: string; description: string }> = [];
    const topics = trends?.topics_summary;
    if (topics?.topics?.length) {
      out.push({
        id: "topics_summary",
        title: "Papers per sub-topic",
        description: `How many papers each of the ${topics.topics.length} sub-topic searches returned. A paper two searches found counts under both.`,
      });
    }
    for (const [id, value] of Object.entries(trends ?? {})) {
      if (id === "topics_summary" || id === "metadata" || id === "topic_coverage" || !isChart(value)) continue;
      out.push({ id, title: TITLES[id] ?? sentenceCase(value.config.title), description: value.config.description });
    }
    return out.sort((a, b) => {
      const ia = ORDER.indexOf(a.id);
      const ib = ORDER.indexOf(b.id);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
  }, [trends]);

  const [selected, setSelected] = useState<string | null>(null);
  const current = views.find((v) => v.id === selected) ?? views[0];

  if (!current) {
    return (
      <p className="rounded-xl border border-line bg-surface px-6 py-10 text-center text-ink-3">
        No trend charts were made for this run.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[15rem_minmax(0,1fr)]">
      <nav aria-label="Charts" className="lg:sticky lg:top-6 lg:self-start">
        <label className="lg:hidden">
          <span className="sr-only">Chart</span>
          <select
            value={current.id}
            onChange={(e) => setSelected(e.target.value)}
            className="h-9 w-full rounded-lg border border-line-strong bg-canvas px-3 text-sm text-ink"
          >
            {views.map((v) => (
              <option key={v.id} value={v.id}>
                {v.title}
              </option>
            ))}
          </select>
        </label>
        <ul className="hidden space-y-0.5 lg:block">
          {views.map((v) => (
            <li key={v.id}>
              <button
                type="button"
                aria-current={v.id === current.id ? "true" : undefined}
                onClick={() => setSelected(v.id)}
                className={cn(
                  "w-full rounded-lg px-3 py-2 text-left text-sm leading-snug transition-colors",
                  v.id === current.id ? "bg-accent-soft font-medium text-accent-ink" : "text-ink-2 hover:bg-surface-2 hover:text-ink",
                )}
              >
                {v.title}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <section className="min-w-0 rounded-xl border border-line bg-canvas p-5 shadow-card sm:p-7" aria-labelledby="trend-title">
        <h2 id="trend-title" className="serif text-[1.375rem] leading-snug text-ink">
          {current.title}
        </h2>
        {current.description && <p className="mt-1 max-w-[70ch] text-sm text-ink-3">{current.description}</p>}
        <div className="mt-6">
          {current.id === "topics_summary" ? (
            <TopicsView summary={trends!.topics_summary} papers={papers} />
          ) : (
            <Chart key={current.id} id={current.id} chart={trends![current.id]} />
          )}
        </div>
      </section>
    </div>
  );
}
