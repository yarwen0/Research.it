"use client";

import { FileEdit, MessageSquareText } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Tag } from "@/components/ui/tag";
import { buttonClasses } from "@/components/ui/button";
import { citeKey, relatedPapers, shortAuthors, type PaperRecord, type Suggestion } from "@/lib/papers";
import { cn } from "@/lib/utils";

function reviewHref(savedFilepath: string, index: number, s: Suggestion) {
  const params = new URLSearchParams({
    filepath: savedFilepath,
    index: String(index),
    title: s.title,
    paperInfo: JSON.stringify({ title: s.title, keywords: s.keywords, abstract: s.abstract }),
  });
  return `/editor?${params.toString()}`;
}

function GapDetail({
  suggestion,
  index,
  papers,
  savedFilepath,
  onOpenPaper,
  onAsk,
  headingLevel = 2,
}: {
  suggestion: Suggestion;
  index: number;
  papers: PaperRecord[];
  savedFilepath?: string;
  onOpenPaper: (id: string) => void;
  onAsk: (question: string) => void;
  headingLevel?: 2 | 3;
}) {
  const related = useMemo(() => relatedPapers(suggestion, papers), [suggestion, papers]);
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const firstKeyword = suggestion.keywords[0];

  return (
    <div>
      <Heading className="serif text-[1.375rem] leading-snug text-ink sm:text-[1.625rem]">{suggestion.title}</Heading>
      {suggestion.keywords.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Keywords">
          {suggestion.keywords.map((k) => (
            <li key={k}>
              <Tag tone="accent">{k}</Tag>
            </li>
          ))}
        </ul>
      )}
      {suggestion.abstract && (
        <p className="mt-4 max-w-[68ch] leading-relaxed text-ink-2">{suggestion.abstract}</p>
      )}

      <div className="mt-5 flex flex-wrap gap-2">
        {savedFilepath ? (
          <Link href={reviewHref(savedFilepath, index, suggestion)} className={buttonClasses()}>
            <FileEdit aria-hidden />
            Draft a review from it
          </Link>
        ) : null}
        <button
          type="button"
          className={buttonClasses({ variant: "outline" })}
          onClick={() =>
            onAsk(
              firstKeyword
                ? `What have these papers tried on ${firstKeyword}, and what limits do they report?`
                : `What do these papers say about: ${suggestion.title}?`,
            )
          }
        >
          <MessageSquareText aria-hidden />
          Ask the papers about it
        </button>
      </div>

      <section className="mt-7">
        <h4 className="text-sm font-medium text-ink">
          Papers read that share its keywords
          {related.length > 0 && <span className="ml-1.5 tabular-nums text-ink-3">{related.length}</span>}
        </h4>
        {related.length === 0 ? (
          <p className="mt-2 max-w-[60ch] text-sm text-ink-3">
            No paper this run read shares its keywords. Treat it as a lead to check, not a finding.
          </p>
        ) : (
          <ul className="mt-2 divide-y divide-line overflow-hidden rounded-lg border border-line">
            {related.map(({ paper, matched }) => (
              <li key={paper.id}>
                <button
                  type="button"
                  onClick={() => onOpenPaper(paper.id)}
                  className="grid w-full grid-cols-[5.5rem_minmax(0,1fr)] gap-3 px-3 py-2.5 text-left transition-colors hover:bg-surface"
                >
                  <span className="pt-px">
                    <span className="inline-block max-w-full truncate rounded border border-accent/30 px-1.5 py-px text-xs font-medium tabular-nums text-accent-ink">
                      {citeKey(paper.authors, paper.year)}
                    </span>
                  </span>
                  <span className="min-w-0">
                    <span className="block font-medium leading-snug text-ink">{paper.title}</span>
                    <span className="mt-0.5 block text-sm text-ink-3">
                      {shortAuthors(paper.authors)} · shares {matched.join(", ")}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

/**
 * The suggested papers as a list, with the selected one read out beside it
 * (below it on narrow screens), and the papers read that back it.
 */
export function GapsTab({
  suggestions,
  papers,
  savedFilepath,
  onOpenPaper,
  onAsk,
  onBrowsePapers,
}: {
  suggestions: Suggestion[];
  papers: PaperRecord[];
  savedFilepath?: string;
  onOpenPaper: (id: string) => void;
  onAsk: (question: string) => void;
  onBrowsePapers: () => void;
}) {
  const [selected, setSelected] = useState(0);

  if (suggestions.length === 0) {
    return (
      <div className="max-w-[62ch] rounded-xl border border-line bg-surface p-6">
        <h2 className="font-medium text-ink">No gaps were suggested for this run</h2>
        <p className="mt-2 text-ink-2">
          The gap finder looks for methods, datasets, limitations and future work that overlap across papers. With only a
          few papers read there is often too little to compare; a Standard or Thorough run gives it more.
        </p>
        {papers.length > 0 && (
          <button type="button" onClick={onBrowsePapers} className={cn(buttonClasses({ variant: "outline" }), "mt-4")}>
            Browse the {papers.length} paper{papers.length === 1 ? "" : "s"} read
          </button>
        )}
      </div>
    );
  }

  const current = suggestions[Math.min(selected, suggestions.length - 1)];
  const detailProps = { papers, savedFilepath, onOpenPaper, onAsk };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] xl:grid-cols-[minmax(0,27rem)_minmax(0,1fr)]">
      <div>
        <p className="mb-4 text-sm leading-relaxed text-ink-3">
          The gap finder compared the records of {papers.length} paper{papers.length === 1 ? "" : "s"} for methods not
          yet tried on a dataset, datasets not yet used for a problem, limitations several papers share, and future work
          nobody has done. An LLM phrased each gap as a paper someone could write.
        </p>
        <ol className="space-y-1.5">
          {suggestions.map((s, i) => {
            const active = i === selected;
            return (
              <li key={`${s.title}-${i}`}>
                <button
                  type="button"
                  onClick={() => setSelected(i)}
                  aria-current={active ? "true" : undefined}
                  className={cn(
                    "w-full rounded-lg border px-3.5 py-3 text-left transition-colors",
                    active
                      ? "border-accent/40 bg-accent-soft/60"
                      : "border-line bg-canvas hover:border-line-strong hover:bg-surface",
                  )}
                >
                  <span className="block font-medium leading-snug text-ink">{s.title}</span>
                  {s.keywords.length > 0 && (
                    <span className="mt-1 block truncate text-sm text-ink-3">{s.keywords.slice(0, 4).join(" · ")}</span>
                  )}
                </button>
                {active && (
                  <div className="mb-3 mt-2 rounded-xl border border-line bg-canvas p-5 shadow-card lg:hidden">
                    <GapDetail suggestion={s} index={i} headingLevel={3} {...detailProps} />
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </div>

      <div className="hidden lg:block">
        <div className="sticky top-6 rounded-xl border border-line bg-canvas p-7 shadow-card">
          <GapDetail suggestion={current} index={selected} {...detailProps} />
        </div>
      </div>
    </div>
  );
}
