"use client";

import { ChevronDown, ExternalLink, MessageSquareText, Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Entry, Notebook } from "@/components/notebook/notebook";
import { Tag } from "@/components/notebook/tag";
import { buttonClasses } from "@/components/ui/button";
import { shortAuthors, type PaperRecord, type Term } from "@/lib/papers";
import { cn } from "@/lib/utils";

type Sort = "newest" | "oldest" | "title";

function TermList({ label, terms, tags = false }: { label: string; terms: Term[]; tags?: boolean }) {
  if (terms.length === 0) return null;
  return (
    <div>
      <dt className="label text-ink-3">{label}</dt>
      <dd className="mt-1.5">
        {tags ? (
          <ul className="flex flex-wrap gap-1.5">
            {terms.map((t) => (
              <li key={t.id}>
                <Tag>{t.label}</Tag>
              </li>
            ))}
          </ul>
        ) : (
          <ul className="list-disc space-y-0.5 pl-4 text-sm leading-relaxed text-ink-2 marker:text-ink-3">
            {terms.map((t) => (
              <li key={t.id}>{t.label}</li>
            ))}
          </ul>
        )}
      </dd>
    </div>
  );
}

function PaperRecordView({ paper, onAsk }: { paper: PaperRecord; onAsk: (q: string) => void }) {
  return (
    <div className="mt-2 rounded-lg border border-rule bg-sheet p-5 shadow-sheet">
      <dl className="grid gap-5 md:grid-cols-2">
        {paper.problem && (
          <div className="md:col-span-2">
            <dt className="label text-ink-3">Problem</dt>
            <dd className="mt-1.5 max-w-[70ch] leading-relaxed">{paper.problem}</dd>
          </div>
        )}
        <TermList label="Methods" terms={paper.methods} tags />
        <TermList label="Datasets" terms={paper.datasets} tags />
        <TermList label="Limitations" terms={paper.limitations} />
        <TermList label="Future work" terms={paper.futureWork} />
        <TermList label="Assumptions" terms={paper.assumptions} />
      </dl>
      <p className="mt-4 text-sm text-ink-3">{paper.authors.join(", ")}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {paper.pdfUrl && (
          <a href={paper.pdfUrl} target="_blank" rel="noopener noreferrer" className={buttonClasses({ variant: "outline", size: "sm" })}>
            <ExternalLink aria-hidden />
            PDF on arXiv
          </a>
        )}
        <button
          type="button"
          className={buttonClasses({ variant: "outline", size: "sm" })}
          onClick={() => onAsk(`What does "${paper.title}" contribute, and what limits does it report?`)}
        >
          <MessageSquareText aria-hidden />
          Ask about this paper
        </button>
      </div>
    </div>
  );
}

/**
 * Every paper the run read, its year in the margin, with its extracted record
 * a click away. Filter by text or topic; sort by date or title.
 */
export function PapersTab({
  papers,
  focusId,
  onAsk,
}: {
  papers: PaperRecord[];
  focusId?: string | null;
  onAsk: (q: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("all");
  const [sort, setSort] = useState<Sort>("newest");
  const [open, setOpen] = useState<Set<string>>(() => new Set(focusId ? [focusId] : []));
  const focusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    focusRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, []);

  const topics = useMemo(
    () => [...new Set(papers.map((p) => p.topic).filter((t): t is string => Boolean(t)))].sort(),
    [papers],
  );

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = papers.filter((p) => {
      if (topic !== "all" && p.topic !== topic) return false;
      if (!q) return true;
      const haystack = [p.title, p.problem, ...p.authors, ...p.methods.map((t) => t.label), ...p.datasets.map((t) => t.label)]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
    return filtered.sort((a, b) =>
      sort === "title" ? a.title.localeCompare(b.title) :
      sort === "oldest" ? (a.year ?? 9999) - (b.year ?? 9999) :
      (b.year ?? 0) - (a.year ?? 0),
    );
  }, [papers, query, topic, sort]);

  const toggle = (id: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const field = "h-9 rounded-md border border-rule-strong bg-sheet px-3 text-sm focus:border-pen focus:outline-none";

  return (
    <div>
      <div className="notebook-indent mb-6 flex flex-wrap items-center gap-2">
        <label className="relative min-w-[14rem] flex-1 sm:max-w-sm">
          <span className="sr-only">Filter papers</span>
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Title, author, method or dataset"
            className={cn(field, "w-full pl-8 placeholder:text-ink-3")}
          />
        </label>
        {topics.length > 1 && (
          <label>
            <span className="sr-only">Topic</span>
            <select value={topic} onChange={(e) => setTopic(e.target.value)} className={cn(field, "max-w-[16rem] pr-8")}>
              <option value="all">All {topics.length} topics</option>
              {topics.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
        )}
        <label>
          <span className="sr-only">Sort</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={cn(field, "pr-8")}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="title">Title A–Z</option>
          </select>
        </label>
        <p className="ml-auto text-sm tabular-nums text-ink-3" aria-live="polite">
          {shown.length === papers.length ? `${papers.length} papers` : `${shown.length} of ${papers.length} papers`}
        </p>
      </div>

      {shown.length === 0 ? (
        <p className="notebook-indent py-10 text-ink-3">No paper matches. Clear the filter to see all {papers.length}.</p>
      ) : (
        <Notebook as="ol">
          {shown.map((paper) => {
            const expanded = open.has(paper.id);
            return (
              <Entry
                as="li"
                key={paper.id}
                note={paper.year ?? "n.d."}
                className="border-b border-rule/70 py-1.5 last:border-b-0"
                ref={paper.id === focusId ? focusRef : undefined}
              >
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => toggle(paper.id)}
                  className="group flex w-full items-start gap-3 rounded-md py-1.5 text-left"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold leading-snug group-hover:text-pen">{paper.title}</span>
                    <span className="mt-0.5 block text-sm text-ink-3">
                      {shortAuthors(paper.authors)}
                      {paper.topic ? ` · ${paper.topic}` : ""}
                    </span>
                  </span>
                  <span className="hidden shrink-0 pt-0.5 text-xs tabular-nums text-ink-3 sm:block">
                    {paper.methods.length} methods · {paper.datasets.length} datasets
                  </span>
                  <ChevronDown
                    aria-hidden
                    className={cn("mt-0.5 h-4 w-4 shrink-0 text-ink-3 transition-transform", expanded && "rotate-180")}
                  />
                </button>
                {expanded && <PaperRecordView paper={paper} onAsk={onAsk} />}
              </Entry>
            );
          })}
        </Notebook>
      )}
    </div>
  );
}
