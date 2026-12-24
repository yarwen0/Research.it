"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import CitationGraph from "@/app/_components/graph/citation-graph-lazy";
import { AppShell } from "@/app/_components/shell/app-shell";
import type { GraphData } from "@/lib/api";
import { toPaperRecord } from "@/lib/papers";
import { useStoredResponses } from "@/lib/use-stored-responses";

/**
 * A run's citation graph with the whole screen to itself. The graph comes
 * from the API; the run it belongs to, if this browser has it, supplies the
 * title and each paper's record.
 */
export default function GraphClient({ projectId, data }: { projectId: string; data: GraphData | null }) {
  const runs = useStoredResponses();
  const run = runs?.find((r) => r.project_id === projectId);
  const papers = useMemo(() => (run?.processed_papers ?? []).map(toPaperRecord), [run]);

  return (
    <AppShell activeRunId={run?.id}>
      <div className="flex h-[calc(100dvh-3.5rem)] flex-col lg:h-dvh">
        <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-4 sm:px-6 lg:px-8">
          <div className="min-w-0">
            <h1 className="condensed truncate text-xl font-bold sm:text-2xl">
              {run ? `Citation graph: ${run.prompt}` : "Citation graph"}
            </h1>
            {!run && <p className="text-sm text-ink-3">Run {projectId}</p>}
          </div>
          {run && (
            <Link href={`/r/${run.id}`} className="inline-flex items-center gap-1.5 text-sm font-medium text-pen hover:underline">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
              Back to the run
            </Link>
          )}
        </header>
        <div className="min-h-0 flex-1 px-4 pb-4 sm:px-6 lg:px-8 lg:pb-6">
          {data ? (
            <CitationGraph data={data} papers={papers} className="h-full" />
          ) : (
            <div className="graph-paper grid h-full place-items-center rounded-lg border border-rule p-8 text-center">
              <div className="max-w-md">
                <p className="font-semibold">This citation graph could not be loaded</p>
                <p className="mt-1 text-sm text-ink-3">
                  The API may be waking up, or it no longer has this run. Reload in a minute to try again.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
