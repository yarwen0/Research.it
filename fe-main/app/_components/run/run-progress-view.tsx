"use client";

import { Check, Loader2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Entry, Notebook } from "@/components/notebook/notebook";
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

/** Elapsed time as a clock, for the margin: 0:09, 12:40, 1:02:05. */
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
 * recorded so far, and everything the run reported, written into the margin as
 * it arrives.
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
    <div className="mx-auto w-full max-w-[88rem] px-4 pb-20 pt-8 sm:px-6 lg:px-10 lg:pt-10">
      <Notebook>
        <Entry note={formatClock(elapsed)} noteClassName="pt-0.5">
          <header>
            <p className="flex items-center gap-2 text-sm font-medium text-ink-2" role="status">
              {running ? (
                <>
                  <span className="relative flex h-2.5 w-2.5" aria-hidden>
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-pen/40" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-pen" />
                  </span>
                  Research in progress
                </>
              ) : progress.fatal ? (
                "Research stopped"
              ) : (
                "Research complete"
              )}
              <span className="sr-only">, {formatDuration(elapsed)} so far</span>
            </p>
            <h1 className="condensed mt-2 max-w-4xl text-3xl font-bold leading-tight tracking-[-0.01em] sm:text-4xl">{prompt}</h1>
            <p className="mt-2 text-sm text-ink-3">
              {size.label} run · {size.num_topics} sub-topics × {size.papers_per_topic} papers · usually {size.estimate}.
              Keep this tab open until it finishes.
            </p>
          </header>
        </Entry>
      </Notebook>

      {waiting && (
        <p className="ink-in ml-[calc(var(--mw)+var(--mg))] mt-6 max-w-[62ch] rounded-md border border-warn/30 bg-warn-bg px-4 py-3 text-sm text-warn">
          {api === "awake"
            ? "Sending the request…"
            : "Waiting for the API. It sleeps when idle and takes about a minute to wake; the run starts as soon as it answers."}
        </p>
      )}

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] xl:grid-cols-[minmax(0,1fr)_minmax(0,28rem)]">
        <section aria-labelledby="stages-heading">
          <h2 id="stages-heading" className="sr-only">
            Stages
          </h2>
          <Notebook as="ol">
            {STAGES.map((stage, i) => {
              const status = progress.stages[stage.id];
              const current = running && progress.current === stage.id;
              const detail = stageDetail(stage.id, progress);
              return (
                <Entry
                  as="li"
                  key={stage.id}
                  note={
                    status === "done" ? (
                      <Check className="ml-auto mt-1 h-4 w-4 text-ok" aria-label="Done" />
                    ) : current ? (
                      <Loader2 className="ml-auto mt-1 h-4 w-4 animate-spin text-margin-ink" aria-label="Running" />
                    ) : status === "active" ? (
                      <span className="ml-auto mt-2 block h-2 w-2 rounded-full bg-margin" aria-label="In progress" />
                    ) : (
                      <span className="text-ink-3">{i + 1}</span>
                    )
                  }
                  className="pb-6"
                >
                  <h3 className={cn("text-lg font-semibold leading-6", status === "pending" && "text-ink-3")}>{stage.title}</h3>
                  <p className="mt-0.5 max-w-[60ch] text-sm text-ink-3">{stage.summary}</p>
                  {detail && status !== "pending" && (
                    <p className={cn("mt-1.5 text-sm font-medium", current ? "text-ink" : "text-ink-2")}>{detail}</p>
                  )}
                </Entry>
              );
            })}
          </Notebook>

          {progress.setbacks.length > 0 && (
            <div className="ml-[calc(var(--mw)+var(--mg))] mt-2 rounded-md border border-warn/30 bg-warn-bg px-4 py-3 text-sm text-warn">
              <p className="font-semibold">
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

        <aside className="space-y-8">
          <section aria-labelledby="papers-so-far">
            <h2 id="papers-so-far" className="label text-ink-3">
              Papers recorded so far <span className="tabular-nums text-ink-2">{progress.papers.length}</span>
            </h2>
            {progress.papers.length === 0 ? (
              <p className="mt-2 text-sm text-ink-3">Each paper appears here once it has been read and recorded.</p>
            ) : (
              <ol className="mt-2 divide-y divide-rule/70 border-y border-rule/70">
                {progress.papers.map((paper, i) => (
                  <li key={`${paper.paperId}-${i}`} className="ink-in py-2">
                    <p className="text-sm font-medium leading-snug">{paper.title}</p>
                    <p className="text-xs text-ink-3">
                      {shortAuthors(paper.authors)}
                      {paper.topic ? ` · ${paper.topic}` : ""}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <section aria-labelledby="run-log">
            <h2 id="run-log" className="label text-ink-3">
              Log
            </h2>
            <ol className="mt-2 max-h-80 space-y-1 overflow-y-auto pr-1 text-sm" aria-live="polite" aria-relevant="additions">
              {updates.slice(-40).map((u, i, shown) => {
                const error = u.status === StatusType.ERROR;
                return (
                  <li
                    key={updates.length - shown.length + i}
                    className={cn(
                      "ink-in leading-snug",
                      error ? (isFatal(u) ? "font-semibold text-danger" : "text-warn") : "text-ink-2",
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
