"use client";

import { Check, Loader2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useApiStatus } from "@/lib/api-status";
import { shortAuthors } from "@/lib/papers";
import { formatDuration } from "@/lib/response-store";
import { deriveRunProgress, STAGES, type RunProgress, type StageId } from "@/lib/run-progress";
import { RUN_SIZES, type SpeedMode } from "@/lib/run-sizes";
import { isFatal, StatusType, type SSEUpdate } from "@/lib/stream_handler";
import { cn } from "@/lib/utils";

type TimedUpdate = SSEUpdate & { timestamp?: number };

function useElapsed(start: number | null, running: boolean): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [running]);
  return start ? Math.max(0, now - start) : 0;
}

/** Elapsed time as a clock: 0:09, 12:40, 1:02:05. */
function formatClock(ms: number): string {
  const total = Math.floor(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const sec = String(total % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
}

/** The line under a stage's title: what it has done so far. */
function stageDetail(id: StageId, p: RunProgress): string | null {
  switch (id) {
    case "topics":
      return p.topics.length ? p.topics.join(" · ") : null;
    case "search":
      if (!p.topicIndex) return null;
      return `Sub-topic ${p.topicIndex} of ${p.topicCount ?? "?"}${p.fetched ? ` · fetched ${p.fetched.done} of ${p.fetched.total} papers` : ""}`;
    case "read":
      if (p.current === "read" && p.reading) return `Reading ${p.reading.title}`;
      return p.papers.length ? `${p.papers.length} paper${p.papers.length === 1 ? "" : "s"} recorded` : null;
    case "index":
      return p.stages.index === "done" ? "Graph saved, passages indexed" : null;
    case "gaps":
      return p.suggestions !== null ? `${p.suggestions} suggestion${p.suggestions === 1 ? "" : "s"}` : null;
  }
}

/**
 * A run while it streams: the five stages with what each has done, the papers
 * recorded so far, and everything the run reported, as it arrives.
 */
export function RunProgressView({
  prompt,
  speedMode,
  startedAt,
  updates,
  running,
}: {
  prompt: string;
  speedMode: SpeedMode;
  startedAt: number | null;
  updates: TimedUpdate[];
  running: boolean;
}) {
  const progress = useMemo(() => deriveRunProgress(updates), [updates]);
  const elapsed = useElapsed(startedAt, running);
  const api = useApiStatus();
  const size = RUN_SIZES[speedMode];
  const waiting = running && updates.length === 0;

  return (
    <div className="mx-auto w-full max-w-[80rem] px-4 pb-20 pt-6 sm:px-8 lg:px-10 lg:pt-8">
      <header>
        <p className="flex items-center gap-2 text-sm text-ink-2" role="status">
          {running ? (
            <>
              <span className="relative flex h-2.5 w-2.5" aria-hidden>
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent/40" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent" />
              </span>
              Research in progress
            </>
          ) : progress.fatal ? (
            "Research stopped"
          ) : (
            "Research complete"
          )}
          <span aria-hidden className="tabular-nums text-ink-3">· {formatClock(elapsed)}</span>
          <span className="sr-only">, {formatDuration(elapsed)} so far</span>
        </p>
        <h1 className="serif mt-2 max-w-4xl text-[1.875rem] leading-tight text-ink sm:text-[2.25rem]">{prompt}</h1>
        <p className="mt-2 text-sm text-ink-3">
          {size.label} run · {size.num_topics} sub-topics × {size.papers_per_topic} papers · usually {size.estimate}. Keep
          this tab open until it finishes.
        </p>
      </header>

      {waiting && (
        <p className="fade-in mt-6 max-w-[62ch] rounded-lg border border-warn/30 bg-warn-bg px-4 py-3 text-sm text-warn">
          {api === "awake"
            ? "Sending the request…"
            : "Waiting for the API. It sleeps when idle and takes about a minute to wake; the run starts as soon as it answers."}
        </p>
      )}

      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] xl:grid-cols-[minmax(0,1fr)_minmax(0,28rem)]">
        <section aria-labelledby="stages-heading" className="rounded-xl border border-line bg-canvas p-6 shadow-card">
          <h2 id="stages-heading" className="sr-only">
            Stages
          </h2>
          <ol>
            {STAGES.map((stage, i) => {
              const status = progress.stages[stage.id];
              const current = running && progress.current === stage.id;
              const detail = stageDetail(stage.id, progress);
              const last = i === STAGES.length - 1;
              return (
                <li key={stage.id} className="relative grid grid-cols-[2rem_minmax(0,1fr)] gap-x-4">
                  {!last && (
                    <span
                      aria-hidden
                      className={cn("absolute bottom-0 left-4 top-8 w-px -translate-x-1/2", status === "done" ? "bg-accent/40" : "bg-line")}
                    />
                  )}
                  <span className="relative grid h-8 w-8 place-items-center">
                    {status === "done" ? (
                      <span className="grid h-7 w-7 place-items-center rounded-full bg-accent text-on-accent">
                        <Check className="h-4 w-4" aria-label="Done" />
                      </span>
                    ) : current ? (
                      <span className="grid h-7 w-7 place-items-center rounded-full bg-accent-soft text-accent">
                        <Loader2 className="h-4 w-4 animate-spin" aria-label="Running" />
                      </span>
                    ) : status === "active" ? (
                      <span className="grid h-7 w-7 place-items-center rounded-full border-2 border-accent bg-canvas" aria-label="In progress">
                        <span className="h-2 w-2 rounded-full bg-accent" />
                      </span>
                    ) : (
                      <span className="grid h-7 w-7 place-items-center rounded-full border border-line-strong bg-canvas text-xs tabular-nums text-ink-3">
                        {i + 1}
                      </span>
                    )}
                  </span>
                  <div className={cn("min-w-0 pt-1", last ? "pb-0" : "pb-6")}>
                    <h3 className={cn("font-medium leading-6", status === "pending" ? "text-ink-3" : "text-ink")}>{stage.title}</h3>
                    <p className="mt-0.5 max-w-[60ch] text-sm text-ink-3">{stage.summary}</p>
                    {detail && status !== "pending" && (
                      <p className={cn("mt-1.5 text-sm", current ? "font-medium text-accent-ink" : "text-ink-2")}>{detail}</p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>

          {progress.setbacks.length > 0 && (
            <div className="mt-5 rounded-lg border border-warn/30 bg-warn-bg px-4 py-3 text-sm text-warn">
              <p className="font-medium">
                {progress.setbacks.length} problem{progress.setbacks.length === 1 ? "" : "s"} noted; the run carried on
              </p>
              <ul className="mt-1 list-disc space-y-0.5 pl-5">
                {progress.setbacks.slice(-3).map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <aside className="space-y-6">
          <section aria-labelledby="papers-so-far" className="rounded-xl border border-line bg-canvas shadow-card">
            <h2 id="papers-so-far" className="flex items-center justify-between border-b border-line px-4 py-3 text-sm font-medium text-ink">
              Papers read so far
              <span className="rounded-full bg-accent-soft px-2 py-px text-xs tabular-nums text-accent-ink">{progress.papers.length}</span>
            </h2>
            {progress.papers.length === 0 ? (
              <p className="px-4 py-4 text-sm text-ink-3">Each paper appears here once it has been read and recorded.</p>
            ) : (
              <ol className="max-h-[26rem] divide-y divide-line overflow-y-auto">
                {progress.papers.map((paper, i) => (
                  <li key={`${paper.paperId}-${i}`} className="fade-in px-4 py-2.5">
                    <p className="text-sm font-medium leading-snug text-ink">{paper.title}</p>
                    <p className="mt-0.5 text-xs text-ink-3">
                      {shortAuthors(paper.authors)}
                      {paper.topic ? ` · ${paper.topic}` : ""}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <section aria-labelledby="run-log" className="rounded-xl border border-line bg-canvas shadow-card">
            <h2 id="run-log" className="border-b border-line px-4 py-3 text-sm font-medium text-ink">
              Log
            </h2>
            <ol className="max-h-80 space-y-1 overflow-y-auto px-4 py-3 text-sm" aria-live="polite" aria-relevant="additions">
              {updates.slice(-40).map((u, i, shown) => {
                const error = u.status === StatusType.ERROR;
                return (
                  <li
                    key={updates.length - shown.length + i}
                    className={cn(
                      "fade-in leading-snug",
                      error ? (isFatal(u) ? "font-medium text-danger" : "text-warn") : "text-ink-2",
                    )}
                  >
                    <span className="mr-2 tabular-nums text-ink-3">
                      {u.timestamp && startedAt ? formatDuration(Math.max(0, u.timestamp - startedAt)) : ""}
                    </span>
                    {u.message}
                  </li>
                );
              })}
            </ol>
          </section>
        </aside>
      </div>
    </div>
  );
}
