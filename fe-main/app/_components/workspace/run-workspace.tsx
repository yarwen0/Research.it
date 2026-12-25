"use client";

import { CheckCircle2, Maximize2 } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { TabList, tabPanelProps, type TabItem } from "@/components/notebook/tabs";
import { Entry, Notebook } from "@/components/notebook/notebook";
import { Tag } from "@/components/notebook/tag";
import { fetchGraph, type GraphData } from "@/lib/api";
import { toPaperRecord, toSuggestion } from "@/lib/papers";
import { formatDuration, type ResearchResponse } from "@/lib/response-store";
import { sizeLabel } from "@/lib/run-sizes";
import { useStoredResponses } from "@/lib/use-stored-responses";
import CitationGraph from "../graph/citation-graph-lazy";
import { AskTab, type Exchange } from "./ask-tab";
import { DatasetsTab } from "./datasets-tab";
import { GapsTab } from "./gaps-tab";
import { LogTab } from "./log-tab";
import { PapersTab } from "./papers-tab";

// MUI charts, the word-cloud layout and the Sankey loader only load when the
// Trends tab is opened.
const TrendsTab = dynamic(() => import("./trends-tab"), {
  ssr: false,
  loading: () => <p className="py-16 text-center text-sm text-ink-3">Loading charts…</p>,
});

type Tab = "gaps" | "papers" | "graph" | "datasets" | "trends" | "ask" | "log";
const TABS: Tab[] = ["gaps", "papers", "graph", "datasets", "trends", "ask", "log"];

type GraphState =
  | { status: "idle" }
  | { status: "ready"; data: GraphData }
  | { status: "error"; message: string };

function initialTab(hasSuggestions: boolean): Tab {
  if (typeof window !== "undefined") {
    const hash = window.location.hash.slice(1) as Tab;
    if (TABS.includes(hash)) return hash;
  }
  return hasSuggestions ? "gaps" : "papers";
}

/**
 * A finished run: what it read and what it found. Rendered only in the
 * browser, since runs live in localStorage.
 */
export function RunWorkspace({ run, justFinished = false }: { run: ResearchResponse; justFinished?: boolean }) {
  // A paper found under two sub-topics is processed twice; list it once.
  const papers = useMemo(() => {
    const seen = new Set<string>();
    return (run.processed_papers ?? []).map(toPaperRecord).filter((p) => !seen.has(p.id) && Boolean(seen.add(p.id)));
  }, [run.processed_papers]);
  const suggestions = useMemo(() => (run.suggested_papers ?? []).map(toSuggestion), [run.suggested_papers]);
  const datasetCount = run.datasets?.datasets?.length ?? 0;
  const topics: string[] = run.topics ?? [];

  const [tab, setTabState] = useState<Tab>(() => initialTab(suggestions.length > 0));
  const [focusPaper, setFocusPaper] = useState<string | null>(null);
  const [askDraft, setAskDraft] = useState<{ text: string; version: number } | null>(null);
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  // The graph can run to megabytes, so it is fetched the first time its tab
  // opens; bumping the request number fetches it (again).
  const [graphRequest, setGraphRequest] = useState(() => (tab === "graph" ? 1 : 0));
  const [graph, setGraph] = useState<GraphState>({ status: "idle" });

  useEffect(() => {
    if (!graphRequest || !run.project_id) return;
    let cancelled = false;
    fetchGraph(run.project_id)
      .then((data) => !cancelled && setGraph({ status: "ready", data }))
      .catch((error: Error) => !cancelled && setGraph({ status: "error", message: error.message }));
    return () => {
      cancelled = true;
    };
  }, [graphRequest, run.project_id]);

  const retryGraph = () => {
    setGraph({ status: "idle" });
    setGraphRequest((n) => n + 1);
  };

  const setTab = (next: Tab) => {
    setTabState(next);
    if (next === "graph" && graphRequest === 0) setGraphRequest(1);
    window.history.replaceState(null, "", `#${next}`);
  };

  const openPaper = (id: string) => {
    setFocusPaper(id);
    setTab("papers");
  };
  const ask = (text: string) => {
    setAskDraft((prev) => ({ text, version: (prev?.version ?? 0) + 1 }));
    setTab("ask");
  };

  const items: TabItem<Tab>[] = [
    { id: "gaps", label: "Gaps", count: suggestions.length },
    { id: "papers", label: "Papers", count: papers.length },
    { id: "graph", label: "Citation graph", disabled: !run.project_id },
    { id: "datasets", label: "Datasets", count: datasetCount },
    { id: "trends", label: "Trends" },
    { id: "ask", label: "Ask the papers", disabled: !run.project_id },
    { id: "log", label: "Run log" },
  ];

  const paperCount = papers.length || run.total_papers;
  // The entry's number in this browser's notebook, oldest first, and its date.
  const runs = useStoredResponses();
  const position = runs?.findIndex((r) => r.id === run.id) ?? -1;
  const entryNo = runs && position >= 0 ? runs.length - position : null;
  const when = new Date(run.timestamp);
  const shortDate = when.toLocaleDateString(undefined, { day: "numeric", month: "short" });
  const year = when.getFullYear();

  return (
    <div className="mx-auto w-full max-w-[88rem] px-4 pb-20 pt-8 sm:px-6 lg:px-10 lg:pt-10">
      {justFinished && (
        <p role="status" className="ink-in mb-6 flex items-center gap-2 text-sm font-medium text-ok">
          <CheckCircle2 className="h-4 w-4" aria-hidden />
          Research complete. {paperCount} paper{paperCount === 1 ? "" : "s"} read
          {run.duration ? ` in ${formatDuration(run.duration)}` : ""}, saved to this browser&apos;s notebook.
        </p>
      )}

      <Notebook>
        <Entry
          note={
            <>
              <span className="block">{entryNo ? `No. ${entryNo}` : ""}</span>
              <span className="block font-medium text-ink-3">{shortDate}</span>
              <span className="block font-medium text-ink-3">{year}</span>
            </>
          }
          noteClassName="pt-1.5 sm:pt-2.5"
        >
          <header className="flex flex-wrap items-start justify-between gap-x-8 gap-y-3">
            <div className="min-w-0 max-w-4xl">
              <h1 className="condensed text-3xl font-bold leading-tight tracking-[-0.01em] sm:text-4xl">{run.prompt}</h1>
              <p className="mt-2 text-sm text-ink-3">
                {paperCount} paper{paperCount === 1 ? "" : "s"} read
                {topics.length > 0 ? ` across ${topics.length} sub-topic${topics.length === 1 ? "" : "s"}` : ""} ·{" "}
                {sizeLabel(run.speedMode)} run
                {run.duration ? ` · took ${formatDuration(run.duration)}` : ""}
              </p>
              {topics.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Sub-topics searched">
                  {topics.map((t) => (
                    <li key={t}>
                      <Tag>{t}</Tag>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {run.project_id && (
              <Link
                href={`/graph/${run.project_id}`}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-pen hover:underline"
              >
                <Maximize2 className="h-3.5 w-3.5" aria-hidden />
                Citation graph, full screen
              </Link>
            )}
          </header>
        </Entry>
        <Entry note="" className="pt-8">
          <TabList id="run" label="Run results" tabs={items} value={tab} onChange={setTab} />
        </Entry>
      </Notebook>

      <div className="pt-8">
        {tab === "gaps" && (
          <div {...tabPanelProps("run", "gaps")} className="focus-visible:outline-none">
            <GapsTab
              suggestions={suggestions}
              papers={papers}
              savedFilepath={run.saved_filepath}
              onOpenPaper={openPaper}
              onAsk={ask}
              onBrowsePapers={() => setTab("papers")}
            />
          </div>
        )}
        {tab === "papers" && (
          <div {...tabPanelProps("run", "papers")} className="focus-visible:outline-none">
            <PapersTab key={focusPaper ?? "all"} papers={papers} focusId={focusPaper} onAsk={ask} />
          </div>
        )}
        {tab === "graph" && (
          <div {...tabPanelProps("run", "graph")} className="focus-visible:outline-none">
            {graph.status === "ready" ? (
              <CitationGraph data={graph.data} papers={papers} className="h-[min(78vh,52rem)] min-h-[28rem]" />
            ) : graph.status === "error" ? (
              <div className="graph-paper grid min-h-[24rem] place-items-center rounded-lg border border-rule p-8 text-center">
                <div className="max-w-md">
                  <p className="font-semibold">The citation graph did not load</p>
                  <p className="mt-1 text-sm text-ink-3">{graph.message}</p>
                  <button type="button" onClick={retryGraph} className="mt-4 text-sm font-semibold text-pen hover:underline">
                    Try again
                  </button>
                </div>
              </div>
            ) : (
              <div className="graph-paper grid min-h-[24rem] place-items-center rounded-lg border border-rule text-sm text-ink-3">
                Fetching the citation graph…
              </div>
            )}
          </div>
        )}
        {tab === "datasets" && (
          <div {...tabPanelProps("run", "datasets")} className="focus-visible:outline-none">
            <DatasetsTab summary={run.datasets} onOpenPaper={openPaper} />
          </div>
        )}
        {tab === "trends" && (
          <div {...tabPanelProps("run", "trends")} className="focus-visible:outline-none">
            <TrendsTab trends={run.trends ?? run.metrics} papers={papers} />
          </div>
        )}
        {tab === "ask" && (
          <div {...tabPanelProps("run", "ask")} className="focus-visible:outline-none">
            <AskTab
              key={askDraft?.version ?? 0}
              projectId={run.project_id}
              paperCount={paperCount}
              draft={askDraft?.text}
              exchanges={exchanges}
              setExchanges={setExchanges}
            />
          </div>
        )}
        {tab === "log" && (
          <div {...tabPanelProps("run", "log")} className="focus-visible:outline-none">
            <LogTab updates={run.progressUpdates ?? []} />
          </div>
        )}
      </div>
    </div>
  );
}
