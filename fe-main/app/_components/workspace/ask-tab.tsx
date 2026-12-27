"use client";

import { AlertTriangle, ArrowUp, Info, Loader2 } from "lucide-react";
import { Fragment, useRef, useState } from "react";
import { buttonClasses } from "@/components/ui/button";
import { APIError, askPapers, type AnswerSource, type AskResponse } from "@/lib/api";
import { cn } from "@/lib/utils";

export interface Exchange {
  id: number;
  question: string;
  status: "pending" | "done" | "error";
  answer?: AskResponse;
  error?: string;
}

const STARTERS = [
  "Which datasets do these papers evaluate on?",
  "What limitations do the papers report most often?",
  "What future work do the authors propose?",
  "Which methods do the papers compare against each other?",
];

function explain(error: unknown): string {
  if (error instanceof APIError) {
    if (error.statusCode === 409) {
      return "This run's papers were not indexed with the embedding model the API now uses, so they cannot be searched. A new run will be.";
    }
    if (error.statusCode === 404) {
      return "The API no longer has this run. Its database may have been reset since the run finished.";
    }
    if (error.statusCode === 429) {
      return "Too many questions in a short time. Wait a minute and ask again.";
    }
    return error.message;
  }
  return error instanceof Error ? error.message : "Something went wrong. Try again.";
}

/** The answer's prose with each [S1] turned into a link to its passage. */
function AnswerText({ text, exchangeId }: { text: string; exchangeId: number }) {
  return (
    <>
      {text
        .split(/\n{2,}/)
        .filter((p) => p.trim())
        .map((paragraph, i) => (
          <p key={i} className="max-w-[70ch] leading-relaxed [&:not(:first-child)]:mt-3">
            {paragraph.split(/(\[S\d+(?:\s*,\s*S\d+)*\])/g).map((part, j) => {
              const ids = part.match(/^\[(S\d+(?:\s*,\s*S\d+)*)\]$/)?.[1].split(/\s*,\s*/);
              if (!ids) return <Fragment key={j}>{part}</Fragment>;
              return (
                <Fragment key={j}>
                  {ids.map((id) => (
                    <a
                      key={id}
                      href={`#q${exchangeId}-${id}`}
                      className="mx-0.5 inline-flex h-[1.15rem] items-center rounded bg-accent-soft px-1 align-[0.1em] text-[0.6875rem] font-semibold tabular-nums text-accent-ink no-underline hover:bg-accent hover:text-on-accent"
                    >
                      {id}
                    </a>
                  ))}
                </Fragment>
              );
            })}
          </p>
        ))}
    </>
  );
}

function SourceItem({ source, exchangeId }: { source: AnswerSource; exchangeId: number }) {
  return (
    <li id={`q${exchangeId}-${source.id}`} className="scroll-mt-24 py-2.5 target:-mx-2 target:rounded-lg target:bg-accent-soft target:px-2">
      <p className="text-sm">
        <span className="mr-2 inline-flex h-[1.15rem] items-center rounded bg-accent-soft px-1 text-[0.6875rem] font-semibold tabular-nums text-accent-ink">
          {source.id}
        </span>
        <span className="font-medium text-ink">{source.paper_title}</span>
        {source.section && <span className="text-ink-3"> · {source.section}</span>}
        {source.kind === "profile" && <span className="text-ink-3"> · extracted record</span>}
      </p>
      <details className="group mt-1">
        <summary className="cursor-pointer text-xs font-medium text-ink-3 hover:text-ink">Show the passage</summary>
        <blockquote className="mt-1.5 max-w-[72ch] border-l-0 text-sm leading-relaxed text-ink-2">{source.text}</blockquote>
      </details>
    </li>
  );
}

function AnswerView({ exchange }: { exchange: Exchange }) {
  const a = exchange.answer!;
  const sources = a.sources ?? [];
  const cited = sources.filter((s) => s.cited);
  const uncited = sources.filter((s) => !s.cited);
  return (
    <div className="mt-3">
      {a.insufficient_evidence && (
        <p className="mb-2 flex items-start gap-2 text-sm text-ink-2">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-ink-3" aria-hidden />
          The papers this run read do not answer this.
        </p>
      )}
      {!a.grounded && (
        <p role="alert" className="mb-2 flex items-start gap-2 rounded-lg bg-warn-bg px-3 py-2 text-sm text-warn">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          This answer cites no passage it was given. Do not rely on it.
        </p>
      )}
      <div className="text-ink">
        <AnswerText text={a.answer} exchangeId={exchange.id} />
      </div>

      {cited.length > 0 && (
        <section className="mt-4">
          <h4 className="label">Cited</h4>
          <ul className="mt-1 divide-y divide-line">
            {cited.map((s) => (
              <SourceItem key={s.id} source={s} exchangeId={exchange.id} />
            ))}
          </ul>
        </section>
      )}
      {uncited.length > 0 && (
        <details className="mt-3">
          <summary className="cursor-pointer text-sm font-medium text-ink-3 hover:text-ink">
            {uncited.length} more passage{uncited.length === 1 ? "" : "s"} retrieved but not cited
          </summary>
          <ul className="mt-1 divide-y divide-line">
            {uncited.map((s) => (
              <SourceItem key={s.id} source={s} exchangeId={exchange.id} />
            ))}
          </ul>
        </details>
      )}
      {(a.withheld?.length ?? 0) > 0 && (
        <p className="mt-3 text-xs text-ink-3">
          {a.withheld!.length} passage{a.withheld!.length === 1 ? " was" : "s were"} withheld from the model because{" "}
          {a.withheld!.length === 1 ? "it reads" : "they read"} like instructions to it.
        </p>
      )}
      <p className="mt-3 text-xs tabular-nums text-ink-3">
        Answered in {(a.latency_ms / 1000).toFixed(1)} s from {sources.length} passage{sources.length === 1 ? "" : "s"}, {a.strategy} retrieval
      </p>
    </div>
  );
}

/**
 * Ask the run's papers. Answers are grounded in retrieved passages and cite
 * them; the conversation lives in the workspace so it survives tab changes.
 */
export function AskTab({
  projectId,
  paperCount,
  draft,
  exchanges,
  setExchanges,
}: {
  projectId?: string;
  paperCount: number;
  draft?: string;
  exchanges: Exchange[];
  setExchanges: React.Dispatch<React.SetStateAction<Exchange[]>>;
}) {
  const [question, setQuestion] = useState(draft ?? "");
  const input = useRef<HTMLTextAreaElement>(null);
  const pending = exchanges.some((e) => e.status === "pending");

  if (!projectId) {
    return (
      <p className="max-w-[62ch] rounded-xl border border-line bg-surface px-6 py-8 text-ink-2">
        This run was saved before its papers could be questioned, so there is nothing to ask. Runs started now can be.
      </p>
    );
  }

  const ask = async (text: string) => {
    const q = text.trim();
    if (!q || pending) return;
    const id = Date.now();
    setExchanges((prev) => [...prev, { id, question: q, status: "pending" }]);
    setQuestion("");
    try {
      const answer = await askPapers(projectId, q);
      setExchanges((prev) => prev.map((e) => (e.id === id ? { ...e, status: "done", answer } : e)));
    } catch (error) {
      setExchanges((prev) => prev.map((e) => (e.id === id ? { ...e, status: "error", error: explain(error) } : e)));
    }
  };

  return (
    <div className="max-w-[52rem]">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void ask(question);
        }}
        className="rounded-xl border border-line-strong bg-canvas p-3 shadow-card transition-[border-color,box-shadow] focus-within:border-accent/60 focus-within:ring-4 focus-within:ring-accent/10"
      >
        <label htmlFor="ask-question" className="sr-only">
          Question about the papers
        </label>
        <textarea
          id="ask-question"
          ref={input}
          autoFocus={Boolean(draft)}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void ask(question);
            }
          }}
          rows={2}
          maxLength={1000}
          placeholder="Ask something the papers would know"
          className="block w-full resize-none bg-transparent px-1 text-base leading-6 text-ink placeholder:text-ink-3 focus:outline-none"
        />
        <div className="mt-2 flex items-center justify-between gap-3">
          <p className="text-xs text-ink-3">
            Answers come only from passages of the {paperCount} paper{paperCount === 1 ? "" : "s"} read, each claim cited.
          </p>
          <button type="submit" disabled={!question.trim() || pending} className={buttonClasses({ size: "sm" })}>
            {pending ? <Loader2 className="animate-spin" aria-hidden /> : <ArrowUp aria-hidden />}
            Ask
          </button>
        </div>
      </form>

      {exchanges.length === 0 ? (
        <div className="mt-5">
          <p className="label">Try</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {STARTERS.map((s) => (
              <li key={s}>
                <button
                  type="button"
                  onClick={() => void ask(s)}
                  className="rounded-full border border-line bg-surface px-3 py-1 text-sm text-ink-2 transition-colors hover:border-accent/40 hover:bg-accent-soft hover:text-accent-ink"
                >
                  {s}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <ol className="mt-8 space-y-5" aria-live="polite">
          {exchanges.map((exchange) => (
            <li key={exchange.id} className="fade-in rounded-xl border border-line bg-canvas p-5 shadow-card">
              <p className="serif text-lg leading-snug text-ink">{exchange.question}</p>
              {exchange.status === "pending" && (
                <p className="mt-2 flex items-center gap-2 text-sm text-ink-3">
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                  Retrieving passages and writing a cited answer
                </p>
              )}
              {exchange.status === "error" && (
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <p role="alert" className="text-sm text-danger">
                    {exchange.error}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setExchanges((prev) => prev.filter((e) => e.id !== exchange.id));
                      void ask(exchange.question);
                    }}
                    className={cn(buttonClasses({ variant: "outline", size: "sm" }))}
                  >
                    Try again
                  </button>
                </div>
              )}
              {exchange.status === "done" && <AnswerView exchange={exchange} />}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
