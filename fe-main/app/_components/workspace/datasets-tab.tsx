"use client";

import { ChevronDown, ExternalLink } from "lucide-react";
import { useMemo, useState } from "react";
import { cleanDatasetName, humanize } from "@/lib/papers";
import { cn } from "@/lib/utils";

interface DatasetEntry {
  normalized_id: string;
  original_names?: string[];
  paper_count?: number;
  papers?: Array<{ paper_id: string; title: string; original_name_used?: string }>;
}

/** The name most papers used for it, cleaned; aliases are the rest. */
function naming(d: DatasetEntry): { name: string; aliases: string[] } {
  const counts = new Map<string, number>();
  for (const raw of d.original_names ?? []) {
    const clean = cleanDatasetName(raw);
    if (clean) counts.set(clean, (counts.get(clean) ?? 0) + 1);
  }
  const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].length - b[0].length).map(([n]) => n);
  const name = ranked[0] ?? humanize(d.normalized_id);
  const aliases = ranked.slice(1).filter((a) => a.toLowerCase() !== name.toLowerCase());
  return { name, aliases };
}

/**
 * The datasets the papers evaluate on, most used first, each with a bar for
 * how many papers use it and the papers themselves a click away.
 */
export function DatasetsTab({
  summary,
  onOpenPaper,
}: {
  summary: { total_unique_datasets?: number; datasets?: DatasetEntry[] } | null | undefined;
  onOpenPaper: (id: string) => void;
}) {
  const [open, setOpen] = useState<string | null>(null);
  const rows = useMemo(
    () =>
      [...(summary?.datasets ?? [])]
        .map((d) => ({ ...d, ...naming(d), count: d.paper_count ?? d.papers?.length ?? 0 }))
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
    [summary],
  );

  if (rows.length === 0) {
    return (
      <p className="max-w-[62ch] rounded-xl border border-line bg-surface px-6 py-8 text-ink-2">
        No datasets were extracted from this run&apos;s papers. Surveys and theory papers often name none.
      </p>
    );
  }

  const max = Math.max(1, ...rows.map((r) => r.count));
  const uses = rows.reduce((sum, r) => sum + r.count, 0);
  const top = rows.slice(0, 3).map((r) => `${r.name} (${r.count})`).join(", ");

  return (
    <div className="max-w-[64rem]">
      <p className="mb-6 max-w-[68ch] text-sm leading-relaxed text-ink-3">
        {rows.length} dataset{rows.length === 1 ? "" : "s"} across {uses} uses in the papers read. The most used:{" "}
        {top}. Names are merged only where extraction already did, so one dataset can appear under two names.
      </p>

      <div className="grid grid-cols-[minmax(0,1fr)_minmax(6rem,14rem)_5.5rem_1rem] items-center gap-x-4 border-b border-line pb-2">
        <span className="label">Dataset</span>
        <span className="label">Papers using it</span>
        <span className="sr-only">Count</span>
        <span className="sr-only">Expand</span>
      </div>
      <ul className="divide-y divide-line border-b border-line">
        {rows.map((row) => {
          const expanded = open === row.normalized_id;
          return (
            <li key={row.normalized_id}>
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => setOpen(expanded ? null : row.normalized_id)}
                className="group grid w-full grid-cols-[minmax(0,1fr)_minmax(6rem,14rem)_5.5rem_1rem] items-center gap-x-4 py-2.5 text-left"
              >
                <span className="min-w-0">
                  <span className="block truncate text-ink group-hover:text-accent-ink">{row.name}</span>
                  {row.aliases.length > 0 && (
                    <span className="block truncate text-sm text-ink-3">also {row.aliases.slice(0, 3).join(", ")}</span>
                  )}
                </span>
                <span className="h-2 overflow-hidden rounded-full bg-surface-2">
                  <span
                    className="block h-full rounded-full bg-series-1"
                    style={{ width: `${Math.max(6, (row.count / max) * 100)}%` }}
                  />
                </span>
                <span className="text-right text-sm tabular-nums text-ink-3">
                  {row.count} paper{row.count === 1 ? "" : "s"}
                </span>
                <ChevronDown aria-hidden className={cn("h-4 w-4 justify-self-end text-ink-3 transition-transform", expanded && "rotate-180")} />
              </button>
              {expanded && (
                <div className="mb-3 rounded-lg border border-line bg-surface p-4">
                  <ul className="space-y-1.5">
                    {(row.papers ?? []).map((p, i) => (
                      <li key={`${p.paper_id}-${i}`} className="text-sm">
                        <button type="button" onClick={() => onOpenPaper(p.paper_id)} className="text-left text-accent hover:underline">
                          {p.title}
                        </button>
                        {p.original_name_used && cleanDatasetName(p.original_name_used) && (
                          <span className="text-ink-3"> · as “{cleanDatasetName(p.original_name_used)}”</span>
                        )}
                      </li>
                    ))}
                  </ul>
                  <a
                    href={`https://www.google.com/search?q=${encodeURIComponent(`${row.name} dataset`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
                  >
                    Search the web for it <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                  </a>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
