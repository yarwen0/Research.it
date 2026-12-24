import { SSEUpdate, StatusType, isFatal } from "./stream_handler";

/**
 * Where a research run has got to, read off the events it has streamed.
 *
 * The backend reports progress as prose plus a small result payload per event.
 * This turns that stream into the five stages the interface shows, so a long
 * run reads as a sequence with counts instead of a scrolling log.
 */

export type StageId = "topics" | "search" | "read" | "index" | "gaps";
export type StageStatus = "pending" | "active" | "done";

export interface Stage {
  id: StageId;
  title: string;
  /** What the stage does, for a visitor who has never run one. */
  summary: string;
}

export const STAGES: Stage[] = [
  {
    id: "topics",
    title: "Expand the topic",
    summary: "An LLM proposes related sub-topics, so the search reaches past one phrasing.",
  },
  {
    id: "search",
    title: "Search arXiv",
    summary: "Candidate papers for each sub-topic, reranked by embedding similarity to the topic.",
  },
  {
    id: "read",
    title: "Read every paper",
    summary: "Each PDF is read and recorded: problem, methods, datasets, assumptions, limitations, future work.",
  },
  {
    id: "index",
    title: "Graph and index",
    summary: "Citations and authors become a graph; passages are embedded so the papers can be questioned.",
  },
  {
    id: "gaps",
    title: "Find the gaps",
    summary: "A symbolic gap finder compares the records. The LLM only phrases what it found, as suggested papers.",
  },
];

export interface PaperSoFar {
  paperId?: string;
  title: string;
  authors: string[];
  topic?: string;
}

export interface RunProgress {
  stages: Record<StageId, StageStatus>;
  current: StageId | null;
  /** One line on what is happening right now. */
  activity: string | null;
  topics: string[];
  /** 1-based index of the topic being searched, and how many there are. */
  topicIndex: number | null;
  topicCount: number | null;
  fetched: { done: number; total: number } | null;
  /** The paper being read now, and its place in its topic's batch. */
  reading: { index: number; total: number; title: string } | null;
  papers: PaperSoFar[];
  /** Errors the run reported and carried on past. */
  setbacks: string[];
  fatal: string | null;
  completed: boolean;
  suggestions: number | null;
}

const ORDER: StageId[] = ["topics", "search", "read", "index", "gaps"];

function stageOf(update: SSEUpdate): StageId | null {
  const m = update.message;
  if (/related research topics|provided topic|^Generated \d+ topics/i.test(m)) return "topics";
  if (/^Searching arXiv|^Fetched \d+\/\d+ papers|^Found \d+ papers/i.test(m)) return "search";
  if (/^Processing paper|^Completed paper/i.test(m)) return "read";
  if (/Saving Graph|Graph updated|^Indexing|^Indexed \d+ passages|Indexing failed/i.test(m)) return "index";
  if (/trend analyses|dataset information|research gaps|paper suggestions/i.test(m)) return "gaps";
  return null;
}

export function deriveRunProgress(updates: SSEUpdate[]): RunProgress {
  const progress: RunProgress = {
    stages: { topics: "pending", search: "pending", read: "pending", index: "pending", gaps: "pending" },
    current: null,
    activity: null,
    topics: [],
    topicIndex: null,
    topicCount: null,
    fetched: null,
    reading: null,
    papers: [],
    setbacks: [],
    fatal: null,
    completed: false,
    suggestions: null,
  };

  let reached = -1;

  for (const update of updates) {
    const result = update.result ?? {};

    if (update.status === StatusType.ERROR) {
      if (isFatal(update)) progress.fatal = update.message;
      else progress.setbacks.push(update.message);
      continue;
    }

    if (update.status === StatusType.COMPLETED || update.status === StatusType.SUCCESS) {
      progress.completed = true;
      progress.activity = update.message;
      continue;
    }

    if (Array.isArray(result.topics) && result.topics.length) {
      progress.topics = result.topics.map(String);
      progress.topicCount = progress.topics.length;
    }

    const searching = update.message.match(/^Searching arXiv for topic (\d+)\/(\d+)/i);
    if (searching) {
      progress.topicIndex = Number(searching[1]);
      progress.topicCount = Number(searching[2]);
      progress.fetched = null;
      progress.reading = null;
    }

    if (typeof result.fetched === "number" && typeof result.total === "number") {
      progress.fetched = { done: result.fetched, total: result.total };
    }

    const reading = update.message.match(/^Processing paper (\d+)\/(\d+): (.*)$/i);
    if (reading) {
      progress.reading = {
        index: Number(reading[1]),
        total: Number(reading[2]),
        title: reading[3].replace(/\.\.\.$/, "…"),
      };
    }

    const paper = result.processed_paper;
    if (paper && typeof paper === "object") {
      progress.papers.push({
        paperId: paper.paper_id,
        title: paper.title || "Untitled paper",
        authors: Array.isArray(paper.authors) ? paper.authors : [],
        topic: paper.topic,
      });
    }

    if (typeof result.suggested_papers_count === "number") {
      progress.suggestions = result.suggested_papers_count;
    }

    const stage = stageOf(update);
    if (stage) {
      progress.current = stage;
      reached = Math.max(reached, ORDER.indexOf(stage));
    }
    progress.activity = update.message;
  }

  // Search and reading alternate topic by topic, so both stay active until the
  // run moves on to the graph.
  const status = (from: number, until: number): StageStatus =>
    progress.completed || reached > until ? "done" : reached >= from ? "active" : "pending";
  progress.stages = {
    topics: status(0, 0),
    search: status(1, 2),
    read: status(2, 2),
    index: status(3, 3),
    gaps: status(4, 4),
  };

  return progress;
}
