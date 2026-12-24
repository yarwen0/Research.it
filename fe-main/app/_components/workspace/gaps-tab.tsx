"use client";

import { FileEdit, MessageSquareText } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Entry, Notebook } from "@/components/notebook/notebook";
import { Tag } from "@/components/notebook/tag";
import { buttonClasses } from "@/components/ui/button";
import { relatedPapers, shortAuthors, type PaperRecord, type Suggestion } from "@/lib/papers";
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
      <Heading className="text-xl font-bold leading-snug tracking-tight sm:text-2xl">{suggestion.title}</Heading>
      {suggestion.keywords.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Keywords">
          {suggestion.keywords.map((k) => (
            <li key={k}>
              <Tag tone="pen">{k}</Tag>
            </li>
          ))}
        </ul>
      )}
      {suggestion.abstract && (
        <p className="mt-4 max-w-[68ch] leading-relaxed text-ink-2">{suggestion.abstract}</p>
      )}

      <section className="mt-6">
        <h4 className="label text-ink-3">Papers read that it builds on</h4>
        {related.length === 0 ? (
          <p className="mt-2 max-w-[60ch] text-sm text-ink-3">
            No paper this run read shares its keywords. Treat it as a lead to check, not a finding.
          </p>
        ) : (
          <ul className="mt-2 divide-y divide-rule border-y border-rule">
            {related.map(({ paper, matched }) => (
              <li key={paper.id} className="py-2.5">
                <button
                  type="button"
                  onClick={() => onOpenPaper(paper.id)}
                  className="text-left font-medium leading-snug text-pen hover:underline"
                >
                  {paper.title}
                </button>
                <p className="mt-0.5 text-sm text-ink-3">
                  {shortAuthors(paper.authors)}
                  {paper.year ? ` · ${paper.year}` : ""} · shares {matched.join(", ")}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="mt-6 flex flex-wrap gap-2">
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
    </div>
  );
}

/**
 * The suggested papers, numbered G1… in the margin, with the selected one
 * read out beside the list (below it on narrow screens).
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
      <Notebook className="py-6">
        <Entry note="—">
          <h2 className="text-lg font-semibold">No gaps were suggested for this run</h2>
          <p className="mt-2 max-w-[62ch] text-ink-2">
            The gap finder looks for methods, datasets, limitations and future work that overlap across papers.
            With only a few papers read there is often too little to compare; a Standard or Thorough run gives it more.
          </p>
          {papers.length > 0 && (
            <button type="button" onClick={onBrowsePapers} className={cn(buttonClasses({ variant: "outline" }), "mt-4")}>
              Browse the {papers.length} paper{papers.length === 1 ? "" : "s"} read
            </button>
          )}
        </Entry>
      </Notebook>
    );
  }

  const current = suggestions[Math.min(selected, suggestions.length - 1)];
  const detailProps = { papers, savedFilepath, onOpenPaper, onAsk };

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,25rem)_minmax(0,1fr)] xl:grid-cols-[minmax(0,28rem)_minmax(0,1fr)]">
      <div>
        <p className="mb-5 max-w-[60ch] text-sm leading-relaxed text-ink-2">
          The gap finder compared the records of {papers.length} paper{papers.length === 1 ? "" : "s"} for methods
          not yet tried on a dataset, datasets not yet used for a problem, limitations several papers share, and
          future work nobody has done. An LLM phrased each gap as a paper someone could write.
        </p>
        <Notebook as="ol">
          {suggestions.map((s, i) => {
            const active = i === selected;
            return (
              <Entry as="li" key={`${s.title}-${i}`} note={`G${i + 1}`} className="py-1">
                <button
                  type="button"
                  onClick={() => setSelected(i)}
                  aria-current={active ? "true" : undefined}
                  className={cn(
                    "w-full rounded-md border px-3 py-2.5 text-left transition-colors",
                    active
                      ? "border-rule-strong/70 bg-sheet shadow-sheet"
                      : "border-transparent hover:border-rule hover:bg-sheet/60",
                  )}
                >
                  <span className="block font-semibold leading-snug">{s.title}</span>
                  {s.keywords.length > 0 && (
                    <span className="mt-1 block truncate text-sm text-ink-3">{s.keywords.slice(0, 4).join(" · ")}</span>
                  )}
                </button>
                {active && (
                  <div className="mb-4 mt-3 rounded-lg border border-rule bg-sheet p-5 shadow-sheet lg:hidden">
                    <GapDetail suggestion={s} index={i} headingLevel={3} {...detailProps} />
                  </div>
                )}
              </Entry>
            );
          })}
        </Notebook>
      </div>

      <div className="hidden lg:block">
        <div className="sticky top-6 rounded-lg border border-rule bg-sheet p-7 shadow-sheet">
          <p className="label mb-3 text-margin-ink">G{selected + 1} of {suggestions.length}</p>
          <GapDetail suggestion={current} index={selected} {...detailProps} />
        </div>
      </div>
    </div>
  );
}
