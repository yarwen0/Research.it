"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface Term {
  text: string;
  /** How distinctive the term is across the statements, scaled to 100. */
  value: number;
  /** A few of the papers that use it. */
  papers?: string[];
  /** How many papers use it. */
  totalPapers?: number;
}

export interface TermChart {
  config: { title: string; description: string };
  dataPoints: Term[];
}

const FIRST = 20;

/**
 * The terms that recur in the papers' statements (their limitations, say),
 * ranked by how many papers use each, with a bar for that count. Terms the
 * same number of papers use stay in the backend's order, most distinctive
 * first. A term opens to the papers.
 *
 * Replaces a word cloud: there, size was the only reading, and rotated,
 * packed words cannot be compared or scanned.
 */
export default function TermRanking({ chart }: { chart: TermChart }) {
  const [open, setOpen] = useState<string | null>(null);
  const [all, setAll] = useState(false);
  const count = (t: Term) => t.totalPapers ?? t.papers?.length ?? 0;
  const terms = [...(chart.dataPoints ?? [])]
    .filter((t) => t?.text)
    .sort((a, b) => count(b) - count(a) || b.value - a.value);
  const max = Math.max(1, ...terms.map(count));
  const shown = all ? terms : terms.slice(0, FIRST);

  if (terms.length === 0) {
    return <p className="py-16 text-center text-sm text-ink-3">No data for this chart.</p>;
  }

  return (
    <div>
      <ol className="divide-y divide-line border-y border-line">
        {shown.map((term) => {
          const expanded = open === term.text;
          const papers = term.papers ?? [];
          return (
            <li key={term.text}>
              <button
                type="button"
                aria-expanded={papers.length ? expanded : undefined}
                disabled={papers.length === 0}
                onClick={() => setOpen(expanded ? null : term.text)}
                className="grid w-full grid-cols-[minmax(0,1fr)_minmax(6rem,14rem)_5.5rem_1rem] items-center gap-4 py-2 text-left disabled:cursor-default"
              >
                <span className="truncate text-ink">{term.text}</span>
                <span className="h-2 overflow-hidden rounded-full bg-surface-2">
                  <span className="block h-full rounded-full bg-series-1" style={{ width: `${(count(term) / max) * 100}%` }} />
                </span>
                <span className="text-right text-sm tabular-nums text-ink-3">
                  {term.totalPapers ? `${term.totalPapers} paper${term.totalPapers === 1 ? "" : "s"}` : ""}
                </span>
                {papers.length > 0 ? (
                  <ChevronDown aria-hidden className={cn("h-4 w-4 text-ink-3 transition-transform", expanded && "rotate-180")} />
                ) : (
                  <span />
                )}
              </button>
              {expanded && (
                <ul className="mb-3 list-disc space-y-1 pl-5 text-sm text-ink-2 marker:text-ink-3">
                  {[...new Set(papers)].map((title) => (
                    <li key={title}>{title}</li>
                  ))}
                  {term.totalPapers && term.totalPapers > new Set(papers).size && (
                    <li className="list-none text-ink-3">and {term.totalPapers - new Set(papers).size} more</li>
                  )}
                </ul>
              )}
            </li>
          );
        })}
      </ol>
      {terms.length > FIRST && (
        <button type="button" onClick={() => setAll(!all)} className="mt-3 text-sm font-medium text-accent hover:underline">
          {all ? `Show the top ${FIRST}` : `Show all ${terms.length} terms`}
        </button>
      )}
    </div>
  );
}
