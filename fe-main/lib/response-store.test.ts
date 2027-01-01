import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  RESPONSES_CHANGED,
  formatDuration,
  formatTimestamp,
  getStoredResponses,
  saveResponse,
  slimForStorage,
} from "./response-store";

describe("formatTimestamp", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-26T15:00:00"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows time for timestamps within 24 hours", () => {
    const twoHoursAgo = new Date("2026-07-26T13:00:00").getTime();
    expect(formatTimestamp(twoHoursAgo)).toMatch(/\d{1,2}:\d{2}/);
  });

  it("shows Yesterday for timestamps 24-48 hours ago", () => {
    const yesterday = new Date("2026-07-25T14:00:00").getTime();
    expect(formatTimestamp(yesterday)).toBe("Yesterday");
  });

  it("shows weekday for timestamps within a week", () => {
    const threeDaysAgo = new Date("2026-07-23T15:00:00").getTime();
    expect(formatTimestamp(threeDaysAgo)).toMatch(/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun)$/);
  });

  it("shows month and day for timestamps older than a week", () => {
    const twoWeeksAgo = new Date("2026-07-10T15:00:00").getTime();
    expect(formatTimestamp(twoWeeksAgo)).toMatch(/^[A-Z][a-z]{2} \d{1,2}$/);
  });
});

describe("formatDuration", () => {
  it("formats seconds only", () => {
    expect(formatDuration(45_000)).toBe("45s");
  });

  it("formats minutes and seconds", () => {
    expect(formatDuration(125_000)).toBe("2m 5s");
  });

  it("formats minutes without trailing zero seconds", () => {
    expect(formatDuration(120_000)).toBe("2m");
  });

  it("formats hours and minutes", () => {
    expect(formatDuration(3_900_000)).toBe("1h 5m");
  });

  it("formats hours without trailing zero minutes", () => {
    expect(formatDuration(3_600_000)).toBe("1h");
  });
});

describe("slimForStorage", () => {
  const run = {
    prompt: "hand pose",
    user_prompt: "hand pose",
    topics: ["a"],
    total_papers: 1,
    processed_papers: [
      { paper_id: "1", title: "T", references: [{ title: "R" }], extraction: { problem: "p" }, normalized: { problem: "p" } },
    ],
    suggested_papers: [],
    trends: null,
    progressUpdates: [
      { status: "progress", message: "Completed paper: T", timestamp: 1, result: { processed_paper: { big: true } } },
      { status: "error", message: "Pipeline error: boom", timestamp: 2, result: { fatal: true } },
    ],
    papers: [{ title: "dup" }],
    graphData: { everything: true },
    speedMode: "fast" as const,
  };

  it("drops references, raw extractions and duplicated payloads", () => {
    const slim = slimForStorage(run);
    expect(slim.processed_papers[0]).toEqual({ paper_id: "1", title: "T", normalized: { problem: "p" } });
    expect(slim.papers).toBeUndefined();
    expect(slim.graphData).toBeUndefined();
  });

  it("keeps each progress message but not the paper it carried", () => {
    const slim = slimForStorage(run);
    expect(slim.progressUpdates).toEqual([
      { status: "progress", message: "Completed paper: T", timestamp: 1 },
      { status: "error", message: "Pipeline error: boom", timestamp: 2, result: { fatal: true } },
    ]);
  });
});

describe("saveResponse", () => {
  let store: Record<string, string>;
  let quota: number;

  beforeEach(() => {
    store = {};
    quota = Infinity;
    const localStorage = {
      getItem: (key: string) => store[key] ?? null,
      setItem: (key: string, value: string) => {
        if (value.length > quota) throw new DOMException("full", "QuotaExceededError");
        store[key] = value;
      },
      removeItem: (key: string) => delete store[key],
    };
    vi.stubGlobal("window", { dispatchEvent: vi.fn() });
    vi.stubGlobal("localStorage", localStorage);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const run = (prompt: string) => ({
    prompt,
    user_prompt: prompt,
    topics: [],
    total_papers: 0,
    processed_papers: [],
    suggested_papers: [],
    trends: null,
    speedMode: "fast" as const,
  });

  it("puts the newest run first", () => {
    saveResponse(run("first"));
    saveResponse(run("second"));
    expect(getStoredResponses().map((r) => r.prompt)).toEqual(["second", "first"]);
  });

  it("drops the oldest runs when the quota is full rather than losing the new one", () => {
    saveResponse(run("old-1"));
    saveResponse(run("old-2"));
    quota = store.research_responses.length + 10;
    saveResponse(run("new"));
    const prompts = getStoredResponses().map((r) => r.prompt);
    expect(prompts[0]).toBe("new");
    expect(prompts).not.toContain("old-1");
  });

  it("announces the change to the rest of the page", () => {
    saveResponse(run("x"));
    expect((window.dispatchEvent as ReturnType<typeof vi.fn>).mock.calls[0][0].type).toBe(RESPONSES_CHANGED);
  });
});
