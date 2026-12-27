/**
 * A run's papers, in the shape the interface reads.
 *
 * The backend stores each paper's normalized record as `[id, label]` pairs
 * (older runs as plain strings). These helpers flatten that into labelled
 * terms and plain fields, once, so no component has to know the wire format.
 */

export interface Term {
  id: string;
  label: string;
}

export interface PaperRecord {
  id: string;
  title: string;
  authors: string[];
  published: string;
  year: number | null;
  pdfUrl: string | null;
  topic: string | null;
  problem: string;
  methods: Term[];
  datasets: Term[];
  assumptions: Term[];
  limitations: Term[];
  futureWork: Term[];
}

export interface Suggestion {
  title: string;
  keywords: string[];
  abstract: string;
}

/** "dhg_14_28_dataset" → "dhg 14 28 dataset" */
export function humanize(id: string): string {
  return id.replace(/[_]+/g, " ").replace(/\s+/g, " ").trim();
}

/**
 * A dataset name as a person would write it.
 *
 * Extraction sometimes records a path ("/datasets/NYU") or a whole sentence
 * describing the dataset; paths are trimmed and sentences dropped (null).
 */
export function cleanDatasetName(name: string): string | null {
  const trimmed = name
    .trim()
    .replace(/^\/(?:datasets?|paper)(?:\/(?:name|description))?\//i, "")
    .replace(/^\//, "");
  if (!trimmed || trimmed.length > 60) return null;
  return trimmed;
}

/** Normalized `[id, label]` pairs or plain strings, as unique terms. */
export function terms(list: unknown, clean: (label: string) => string | null = (l) => l): Term[] {
  if (!Array.isArray(list)) return [];
  const seen = new Set<string>();
  const out: Term[] = [];
  for (const item of list) {
    let id: string;
    let label: string;
    if (Array.isArray(item)) {
      id = String(item[0] ?? "");
      label = String(item[1] ?? item[0] ?? "");
    } else if (typeof item === "string") {
      id = item;
      label = item;
    } else {
      continue;
    }
    const shown = clean(label) ?? clean(humanize(id));
    if (!id || !shown || seen.has(id)) continue;
    seen.add(id);
    out.push({ id, label: shown });
  }
  return out;
}

/**
 * How many different papers a run read. A paper found under two sub-topics is
 * processed, and counted by the backend, twice.
 */
export function distinctPaperCount(processed: unknown[] | undefined, fallback = 0): number {
  const ids = new Set((processed ?? []).map((p: any) => p?.paper_id ?? p?.title).filter(Boolean));
  return ids.size || fallback;
}

export function yearOf(published: string | undefined | null): number | null {
  const match = String(published ?? "").match(/^(\d{4})/);
  return match ? Number(match[1]) : null;
}

/**
 * A paper's problem as a sentence. Normalization sometimes reduces it to an
 * id ("prior_based_monocular_depth_estimation"); the extracted wording is
 * then the better read, and the id, spaced out, the fallback.
 */
function problemOf(normalized: unknown, extracted: unknown): string {
  const norm = typeof normalized === "string" ? normalized.trim() : "";
  const isId = /^[a-z0-9_]+$/.test(norm) && norm.includes("_");
  if (norm && !isId) return norm;
  const sentence = typeof extracted === "string" ? extracted.trim() : "";
  return sentence || humanize(norm);
}

/** A processed paper from the backend, flattened. */
export function toPaperRecord(raw: any): PaperRecord {
  const normalized = raw?.normalized ?? {};
  const extraction = raw?.extraction ?? {};
  return {
    id: String(raw?.paper_id ?? raw?.id ?? raw?.title ?? ""),
    title: raw?.title || "Untitled paper",
    authors: Array.isArray(raw?.authors) ? raw.authors : [],
    published: raw?.published ?? "",
    year: yearOf(raw?.published),
    pdfUrl: raw?.pdf_url || null,
    topic: raw?.topic || null,
    problem: problemOf(normalized.problem, extraction.problem),
    methods: terms(normalized.methods ?? extraction.methods),
    datasets: terms(normalized.datasets ?? extraction.datasets, cleanDatasetName),
    assumptions: terms([...(normalized.assumptions_explicit ?? []), ...(normalized.assumptions_implicit ?? [])]),
    limitations: terms([...(normalized.limitations_explicit ?? []), ...(normalized.limitations_implied ?? [])]),
    futureWork: terms(normalized.future_work ?? extraction.future_work),
  };
}

export function toSuggestion(raw: any): Suggestion {
  return {
    title: raw?.title || "Untitled suggestion",
    keywords: Array.isArray(raw?.keywords) ? raw.keywords.map(String) : [],
    abstract: raw?.abstract || "",
  };
}

/** "Moon, Chang, Lee" → "G. Moon et al." style, short enough for a table cell. */
export function shortAuthors(authors: string[]): string {
  if (authors.length === 0) return "Unknown authors";
  const last = (name: string) => name.trim().split(/\s+/).pop() ?? name;
  if (authors.length === 1) return authors[0];
  if (authors.length === 2) return `${last(authors[0])} & ${last(authors[1])}`;
  return `${last(authors[0])} et al.`;
}

/**
 * A paper's short citation, first author's surname and year: "Moon 2018".
 * Labels a paper where its title will not fit, as on a graph node.
 */
export function citeKey(authors: string[], year: number | null): string {
  const first = authors[0]?.trim();
  const surname = first ? first.split(/\s+/).pop() : null;
  return [surname ?? "Anon.", year ?? "n.d."].join(" ");
}

const STOP = new Set(["a", "an", "and", "the", "of", "for", "in", "on", "with", "to", "via", "using", "based"]);

function words(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 1 && !STOP.has(w));
}

/**
 * Papers the run read that share a suggestion's keywords, most shared first.
 *
 * The suggestion payload does not say which gap produced it, so this is the
 * evidence the interface can honestly show: the papers whose records use the
 * same terms. A keyword counts when most of its words appear in one of a
 * paper's terms or its title.
 */
export function relatedPapers(
  suggestion: Suggestion,
  papers: PaperRecord[],
  limit = 5,
): Array<{ paper: PaperRecord; matched: string[] }> {
  const keywords = suggestion.keywords.map((k) => ({ keyword: k, words: words(k) })).filter((k) => k.words.length);
  const scored = papers.map((paper) => {
    const fields = [
      paper.title,
      paper.problem,
      ...paper.methods.map((t) => t.label),
      ...paper.datasets.map((t) => t.label),
      ...paper.limitations.map((t) => t.label),
      ...paper.futureWork.map((t) => t.label),
    ].map((f) => new Set(words(f)));
    const matched = keywords
      .filter(({ words: kw }) =>
        fields.some((field) => kw.filter((w) => field.has(w)).length >= Math.max(1, Math.ceil(kw.length * 0.66))),
      )
      .map(({ keyword }) => keyword);
    return { paper, matched };
  });
  return scored
    .filter((s) => s.matched.length > 0)
    .sort((a, b) => b.matched.length - a.matched.length || (b.paper.year ?? 0) - (a.paper.year ?? 0))
    .slice(0, limit);
}
