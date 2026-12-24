"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { AppShell } from "@/app/_components/shell/app-shell";
import { RunWorkspace } from "@/app/_components/workspace/run-workspace";
import { buttonClasses } from "@/components/ui/button";
import { Entry, Notebook } from "@/components/notebook/notebook";
import { useStoredResponses } from "@/lib/use-stored-responses";

/** A saved run, read back from this browser's notebook. */
export default function SavedRunPage() {
  const { id } = useParams<{ id: string }>();
  const runs = useStoredResponses();
  const run = runs?.find((r) => r.id === id);

  return (
    <AppShell activeRunId={id}>
      {runs === null ? (
        <p className="px-10 py-16 text-ink-3" role="status">
          Opening the run…
        </p>
      ) : run ? (
        <RunWorkspace key={run.id} run={run} />
      ) : (
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-10">
          <Notebook>
            <Entry note="Missing">
              <h1 className="condensed text-3xl font-bold">This run is not in this browser</h1>
              <p className="mt-3 max-w-[58ch] leading-relaxed text-ink-2">
                Runs are saved in the browser that ran them. A link from another browser or device, or a run deleted
                from the notebook, opens nothing here.
              </p>
              <Link href="/" className={`${buttonClasses()} mt-6`}>
                Start a new run
              </Link>
            </Entry>
          </Notebook>
        </div>
      )}
    </AppShell>
  );
}
