import { describe, expect, it } from "vitest";
import { deriveRunProgress } from "./run-progress";
import { SSEUpdate, StatusType } from "./stream_handler";

const ev = (status: string, message: string, result?: Record<string, unknown>): SSEUpdate => ({
  status: status as StatusType,
  message,
  result,
});

const opening: SSEUpdate[] = [
  ev("processing", "Initializing arXiv research pipeline..."),
  ev("processing", "Generating 2 related research topics..."),
  ev("progress", "Generated 2 topics", { topics: ["hand pose", "depth maps"] }),
  ev("processing", "Searching arXiv for topic 1/2: hand pose"),
  ev("progress", "Fetched 1/2 papers for topic: hand pose", { topic: "hand pose", fetched: 1, total: 2 }),
];

describe("deriveRunProgress", () => {
  it("starts with every stage pending", () => {
    const p = deriveRunProgress([]);
    expect(Object.values(p.stages)).toEqual(["pending", "pending", "pending", "pending", "pending"]);
    expect(p.current).toBeNull();
  });

  it("follows the run into the search with its topics and fetch count", () => {
    const p = deriveRunProgress(opening);
    expect(p.stages.topics).toBe("done");
    expect(p.stages.search).toBe("active");
    expect(p.stages.read).toBe("pending");
    expect(p.current).toBe("search");
    expect(p.topics).toEqual(["hand pose", "depth maps"]);
    expect(p.topicIndex).toBe(1);
    expect(p.topicCount).toBe(2);
    expect(p.fetched).toEqual({ done: 1, total: 2 });
  });

  it("keeps searching active while papers are read, and collects each paper", () => {
    const p = deriveRunProgress([
      ...opening,
      ev("progress", "Found 2 papers for topic: hand pose", { topic: "hand pose", paper_count: 2 }),
      ev("processing", "Processing paper 1/2: V2V-PoseNet: Voxel-to-Voxel Prediction..."),
      ev("progress", "Completed paper: V2V-PoseNet", {
        processed_paper: { paper_id: "1711.07399", title: "V2V-PoseNet", authors: ["G. Moon"], topic: "hand pose" },
      }),
      ev("processing", "Processing paper 2/2: Region Ensemble Network..."),
    ]);
    expect(p.current).toBe("read");
    expect(p.stages.search).toBe("active");
    expect(p.stages.read).toBe("active");
    expect(p.reading).toEqual({ index: 2, total: 2, title: "Region Ensemble Network…" });
    expect(p.papers).toEqual([
      { paperId: "1711.07399", title: "V2V-PoseNet", authors: ["G. Moon"], topic: "hand pose" },
    ]);
  });

  it("marks the paper stages done once the graph is being saved", () => {
    const p = deriveRunProgress([...opening, ev("processing", "Saving Graph...")]);
    expect(p.stages.search).toBe("done");
    expect(p.stages.read).toBe("done");
    expect(p.stages.index).toBe("active");
  });

  it("separates errors the run survives from the one that ends it", () => {
    const p = deriveRunProgress([
      ...opening,
      ev("error", "Error processing paper X: unreadable PDF"),
      ev("error", "Pipeline error: database is gone", { fatal: true }),
    ]);
    expect(p.setbacks).toEqual(["Error processing paper X: unreadable PDF"]);
    expect(p.fatal).toBe("Pipeline error: database is gone");
  });

  it("finishes every stage on completion and counts the suggestions", () => {
    const p = deriveRunProgress([
      ...opening,
      ev("processing", "Analyzing research gaps and generating paper suggestions..."),
      ev("progress", "Generated 6 paper suggestions based on research gaps", { suggested_papers_count: 6 }),
      ev("completed", "Research pipeline completed.", {}),
    ]);
    expect(Object.values(p.stages).every((s) => s === "done")).toBe(true);
    expect(p.completed).toBe(true);
    expect(p.suggestions).toBe(6);
  });
});
