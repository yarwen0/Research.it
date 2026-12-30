"use client";

import { ArrowDown, ArrowUp, ChevronsUpDown, ExternalLink, MessageSquareText, Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Tag } from "@/components/ui/tag";
import { buttonClasses } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { shortAuthors, type PaperRecord, type Term } from "@/lib/papers";
import { cn } from "@/lib/utils";

type SortKey = "title" | "year";
type Sort = { key: SortKey; dir: "asc" | "desc" };
type Column = "problem" | "methods" | "datasets" | "limitations" | "futureWork";

const COLUMNS: Array<{ id: Column; label: string }> = [
  { id: "problem", label: "Problem" },
  { id: "methods", label: "Methods" },
  { id: "datasets", label: "Datasets" },
  { id: "limitations", label: "Limitations" },
  { id: "futureWork", label: "Future work" },
];

/** At most `max` terms as tags, then how many more there are. */
function TermTags({ terms, max }: { terms: Term[]; max: number }) {
  if (terms.length === 0) return <span className="text-ink-3/70">—</span>;
  return (
    <span className="flex flex-wrap gap-1">
      {terms.slice(0, max).map((t) => (
        <Tag key={t.id}>{t.label}</Tag>
      ))}
      {terms.length > max && <span className="px-1 text-xs leading-5 text-ink-3">+{terms.length - max} more</span>}
    </span>
  );
}

/** The first one or two statements, then how many more there are. */
function TermLines({ terms, max = 2 }: { terms: Term[]; max?: number }) {
  if (terms.length === 0) return <span className="text-ink-3/70">—</span>;
  return (
    <span className="block">
      <ul className="space-y-1">
        {terms.slice(0, max).map((t) => (
          <li key={t.id} className="line-clamp-2">
            {t.label}
          </li>
        ))}
      </ul>
      {terms.length > max && <span className="mt-1 block text-xs text-ink-3">+{terms.length - max} more</span>}
    </span>
  );
}

function Cell({ paper, column }: { paper: PaperRecord; column: Column }) {
  switch (column) {
    case "problem":
      return paper.problem ? <span className="line-clamp-4">{paper.problem}</span> : <span className="text-ink-3/70">—</span>;
    case "methods":
      return <TermTags terms={paper.methods} max={3} />;
    case "datasets":
      return <TermTags terms={paper.datasets} max={3} />;
    case "limitations":
      return <TermLines terms={paper.limitations} />;
    case "futureWork":
      return <TermLines terms={paper.futureWork} />;
  }
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="label">{label}</h3>
      <div className="mt-1.5">{children}</div>
    </section>
  );
}

function StatementList({ terms }: { terms: Term[] }) {
  return (
    <ul className="list-disc space-y-1 pl-4 text-sm leading-relaxed text-ink-2 marker:text-ink-3">
      {terms.map((t) => (
        <li key={t.id}>{t.label}</li>
      ))}
    </ul>
  );
}

/** One paper's whole record, in the side panel. */
function PaperPanel({ paper, onAsk }: { paper: PaperRecord; onAsk: (q: string) => void }) {
  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-line px-6 pb-5 pt-6 pr-12">
        <SheetTitle className="serif text-[1.375rem] font-normal leading-snug text-ink">{paper.title}</SheetTitle>
        <SheetDescription className="mt-2 text-sm text-ink-3">
          {paper.authors.join(", ") || "Unknown authors"}
          {paper.year ? ` · ${paper.year}` : ""}
          {paper.topic ? ` · found under “${paper.topic}”` : ""}
        </SheetDescription>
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
      <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-6 py-6">
        {paper.problem && (
          <Field label="Problem">
            <p className="leading-relaxed text-ink">{paper.problem}</p>
          </Field>
        )}
        {paper.methods.length > 0 && (
          <Field label={`Methods · ${paper.methods.length}`}>
            <TermTags terms={paper.methods} max={paper.methods.length} />
          </Field>
        )}
        {paper.datasets.length > 0 && (
          <Field label={`Datasets · ${paper.datasets.length}`}>
            <TermTags terms={paper.datasets} max={paper.datasets.length} />
          </Field>
        )}
        {paper.limitations.length > 0 && (
          <Field label={`Limitations · ${paper.limitations.length}`}>
            <StatementList terms={paper.limitations} />
          </Field>
        )}
        {paper.futureWork.length > 0 && (
          <Field label={`Future work · ${paper.futureWork.length}`}>
            <StatementList terms={paper.futureWork} />
          </Field>
        )}
        {paper.assumptions.length > 0 && (
          <Field label={`Assumptions · ${paper.assumptions.length}`}>
            <StatementList terms={paper.assumptions} />
          </Field>
        )}
      </div>
    </div>
  );
}

function SortHeader({
  label,
  sortKey,
  sort,
  onSort,
  className,
}: {
  label: string;
  sortKey: SortKey;
  sort: Sort;
  onSort: (key: SortKey) => void;
  className?: string;
}) {
  const active = sort.key === sortKey;
  const Icon = !active ? ChevronsUpDown : sort.dir === "asc" ? ArrowUp : ArrowDown;
  return (
    <th
      scope="col"
      aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}
      className={cn("px-3 py-2.5 text-left font-medium", className)}
    >
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        className={cn("inline-flex items-center gap-1 rounded hover:text-ink", active ? "text-ink" : "text-ink-3")}
      >
        {label}
        <Icon className="h-3.5 w-3.5" aria-hidden />
      </button>
    </th>
  );
}

/**
 * Every paper the run read as a table: one row per paper, one column per
 * field of its extracted record. A row opens the whole record beside the
 * table. Filter by text or topic, sort by title or year, choose the columns.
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
  const [sort, setSort] = useState<Sort>({ key: "year", dir: "desc" });
  const [columns, setColumns] = useState<Set<Column>>(() => new Set(["problem", "methods", "datasets", "limitations"]));
  const [openId, setOpenId] = useState<string | null>(focusId ?? null);
  const focusRef = useRef<HTMLTableRowElement | null>(null);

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
    const sign = sort.dir === "asc" ? 1 : -1;
    return filtered.sort((a, b) =>
      sort.key === "title"
        ? sign * a.title.localeCompare(b.title)
        : sign * ((a.year ?? (sign > 0 ? 9999 : 0)) - (b.year ?? (sign > 0 ? 9999 : 0))),
    );
  }, [papers, query, topic, sort]);

  const onSort = (key: SortKey) =>
    setSort((prev) => (prev.key === key ? { key, dir: prev.dir === "asc" ? "desc" : "asc" } : { key, dir: key === "year" ? "desc" : "asc" }));

  const toggleColumn = (id: Column) =>
    setColumns((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const visible = COLUMNS.filter((c) => columns.has(c.id));
  const open = openId ? papers.find((p) => p.id === openId) ?? null : null;
  const field = "h-9 rounded-lg border border-line-strong bg-canvas px-3 text-sm text-ink focus:border-accent focus:outline-none";

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <label className="relative min-w-[14rem] flex-1 sm:max-w-sm">
          <span className="sr-only">Filter papers</span>
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by title, author, method or dataset"
            className={cn(field, "w-full pl-8 placeholder:text-ink-3")}
          />
        </label>
        {topics.length > 1 && (
          <label>
            <span className="sr-only">Sub-topic</span>
            <select value={topic} onChange={(e) => setTopic(e.target.value)} className={cn(field, "max-w-[16rem] pr-8")}>
              <option value="all">All {topics.length} sub-topics</option>
              {topics.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
        )}
        <p className="ml-auto text-sm tabular-nums text-ink-3" aria-live="polite">
          {shown.length === papers.length ? `${papers.length} papers` : `${shown.length} of ${papers.length} papers`}
        </p>
      </div>

      <fieldset className="mb-4 flex flex-wrap items-center gap-1.5">
        <legend className="sr-only">Columns</legend>
        <span className="mr-1 text-sm text-ink-3">Columns</span>
        {COLUMNS.map((c) => (
          <label
            key={c.id}
            className={cn(
              "cursor-pointer rounded-full border px-2.5 py-0.5 text-sm transition-colors",
              "has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent",
              columns.has(c.id)
                ? "border-accent/40 bg-accent-soft text-accent-ink"
                : "border-line text-ink-3 hover:border-line-strong hover:text-ink",
            )}
          >
            <input type="checkbox" checked={columns.has(c.id)} onChange={() => toggleColumn(c.id)} className="sr-only" />
            {c.label}
          </label>
        ))}
      </fieldset>

      {shown.length === 0 ? (
        <div className="rounded-xl border border-line bg-surface px-6 py-10 text-center text-ink-3">
          No paper matches. Clear the filter to see all {papers.length}.
        </div>
      ) : (
          <div className="overflow-x-auto rounded-xl border border-line">
            {/* Fixed layout: the columns share the width, and the table scrolls
                sideways only once each would be narrower than about 10rem. */}
            <table className="w-full table-fixed border-collapse text-sm" style={{ minWidth: `${22 + visible.length * 10}rem` }}>
              <thead className="border-b border-line bg-surface text-ink-3">
                <tr>
                  <SortHeader
                    label="Paper"
                    sortKey="title"
                    sort={sort}
                    onSort={onSort}
                    className="sticky left-0 z-10 w-[28%] bg-surface"
                  />
                  <SortHeader label="Year" sortKey="year" sort={sort} onSort={onSort} className="w-[4.75rem]" />
                  {visible.map((c) => (
                    <th key={c.id} scope="col" className="px-3 py-2.5 text-left font-medium">
                      {c.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {shown.map((paper) => {
                  const active = paper.id === openId;
                  return (
                    <tr
                      key={paper.id}
                      ref={paper.id === focusId ? focusRef : undefined}
                      onClick={() => setOpenId(paper.id)}
                      className={cn(
                        "group cursor-pointer align-top transition-colors",
                        active ? "bg-accent-soft" : "hover:bg-surface",
                      )}
                    >
                      <td
                        className={cn(
                          "sticky left-0 z-[1] px-3 py-3 transition-colors",
                          active ? "bg-accent-soft" : "bg-canvas group-hover:bg-surface",
                        )}
                      >
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenId(paper.id);
                          }}
                          className="text-left font-medium leading-snug text-ink group-hover:text-accent-ink"
                        >
                          {paper.title}
                        </button>
                        <span className="mt-1 block text-xs text-ink-3">
                          {shortAuthors(paper.authors)}
                          {paper.topic ? ` · ${paper.topic}` : ""}
                        </span>
                      </td>
                      <td className="px-3 py-3 tabular-nums text-ink-2">{paper.year ?? "n.d."}</td>
                      {visible.map((c) => (
                        <td key={c.id} className="px-3 py-3 leading-relaxed text-ink-2">
                          <Cell paper={paper} column={c.id} />
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
      )}

      <Sheet open={open !== null} onOpenChange={(next) => !next && setOpenId(null)}>
        <SheetContent side="right" className="w-full p-0 sm:max-w-[34rem]">
          {open && <PaperPanel paper={open} onAsk={onAsk} />}
        </SheetContent>
      </Sheet>
    </div>
  );
}
