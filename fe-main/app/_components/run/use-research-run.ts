"use client";

import { useRef, useState } from "react";
import { submitResearch } from "@/lib/api";
import { responseFromResult, saveResponse, type ResearchResponse } from "@/lib/response-store";
import { RUN_SIZES, type SpeedMode } from "@/lib/run-sizes";
import { isFatal, type SSEUpdate } from "@/lib/stream_handler";

export type TimedUpdate = SSEUpdate & { timestamp: number };

export type RunState =
  | { phase: "idle" }
  | { phase: "running"; prompt: string; speedMode: SpeedMode; startedAt: number; updates: TimedUpdate[] }
  | { phase: "failed"; prompt: string; speedMode: SpeedMode; startedAt: number; updates: TimedUpdate[]; error: string }
  | { phase: "done"; run: ResearchResponse };

const DROPPED =
  "The connection to the API closed before the run finished. The run may still be going on the server, but this page can no longer follow it.";

/**
 * One research run, from submit to saved result. Errors the run survives stay
 * in its log; a fatal one, a rejected request or a dropped stream fails it.
 */
export function useResearchRun() {
  const [state, setState] = useState<RunState>({ phase: "idle" });
  const finished = useRef(false);

  const start = async (prompt: string, speedMode: SpeedMode) => {
    const startedAt = Date.now();
    const updates: TimedUpdate[] = [];
    finished.current = false;
    setState({ phase: "running", prompt, speedMode, startedAt, updates: [] });

    const fail = (error: string) => {
      if (finished.current) return;
      finished.current = true;
      setState({ phase: "failed", prompt, speedMode, startedAt, updates: [...updates], error });
    };

    const size = RUN_SIZES[speedMode];
    try {
      await submitResearch(prompt, size.num_topics, size.papers_per_topic, {
        onUpdate: (update) => {
          updates.push({ ...update, timestamp: Date.now() });
          if (!finished.current) {
            setState({ phase: "running", prompt, speedMode, startedAt, updates: [...updates] });
          }
        },
        onCompleted: (update) => {
          if (finished.current) return;
          finished.current = true;
          const run = saveResponse(
            responseFromResult(prompt, update.result, { startTime: startedAt, endTime: Date.now(), speedMode, progressUpdates: updates }),
          );
          setState({ phase: "done", run });
          // A refresh or a shared link now lands on the saved run.
          window.history.replaceState(null, "", `/r/${run.id}`);
        },
        onError: (message, update) => {
          if (isFatal(update)) fail(message);
        },
        onEnd: () => fail(DROPPED),
      });
    } catch (error) {
      fail(error instanceof Error ? error.message : "The run could not be started. Try again.");
    }
  };

  const reset = () => {
    finished.current = true;
    setState({ phase: "idle" });
  };

  return { state, start, reset };
}
