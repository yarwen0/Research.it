"use client";

import { RotateCcw } from "lucide-react";
import { AppShell } from "./_components/shell/app-shell";
import { NewRun } from "./_components/run/new-run";
import { RunProgressView } from "./_components/run/run-progress-view";
import { useResearchRun } from "./_components/run/use-research-run";
import { RunWorkspace } from "./_components/workspace/run-workspace";
import { buttonClasses } from "@/components/ui/button";

export default function Home() {
  const { state, start, reset } = useResearchRun();

  return (
    <AppShell activeRunId={state.phase === "done" ? state.run.id : undefined}>
      {state.phase === "idle" && <NewRun onStart={start} />}

      {state.phase === "running" && (
        <RunProgressView
          prompt={state.prompt}
          speedMode={state.speedMode}
          startedAt={state.startedAt}
          updates={state.updates}
          running
        />
      )}

      {state.phase === "failed" && (
        <>
          <div className="mx-auto w-full max-w-[88rem] px-4 pt-8 sm:px-6 lg:px-10">
            <div
              role="alert"
              data-testid="research-error"
              className="rounded-lg border border-danger/40 bg-danger-bg px-5 py-4 text-danger"
            >
              <p className="font-semibold">Research failed: {state.error}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={() => start(state.prompt, state.speedMode)} className={buttonClasses({ size: "sm" })}>
                  <RotateCcw aria-hidden />
                  Run it again
                </button>
                <button type="button" onClick={reset} className={buttonClasses({ variant: "outline", size: "sm" })}>
                  Change the topic
                </button>
              </div>
            </div>
          </div>
          {state.updates.length > 0 ? (
            <RunProgressView
              prompt={state.prompt}
              speedMode={state.speedMode}
              startedAt={state.startedAt}
              updates={state.updates}
              running={false}
            />
          ) : (
            <NewRun onStart={start} initialPrompt={state.prompt} initialSize={state.speedMode} />
          )}
        </>
      )}

      {state.phase === "done" && <RunWorkspace run={state.run} justFinished />}
    </AppShell>
  );
}
