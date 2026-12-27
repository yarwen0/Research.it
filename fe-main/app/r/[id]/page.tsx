"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { AppShell } from "@/app/_components/shell/app-shell";
import { RunWorkspace } from "@/app/_components/workspace/run-workspace";
import { buttonClasses } from "@/components/ui/button";
import { useStoredResponses } from "@/lib/use-stored-responses";

/** A saved run, read back from this browser. */
export default function SavedRunPage() {
  const { id } = useParams<{ id: string }>();
  const runs = useStoredResponses();
  const run = runs?.find((r) => r.id === id);

  return (
    <AppShell activeRunId={id}>
      {runs === null ? (
        <p className="px-12 py-16 text-ink-3" role="status">
          Opening the run…
        </p>
      ) : run ? (
        <RunWorkspace key={run.id} run={run} />
      ) : (
        <div className="mx-auto max-w-3xl px-4 py-14 sm:px-8 lg:px-12 lg:py-20">
          <h1 className="serif text-[1.875rem] leading-tight text-ink sm:text-[2.25rem]">This run is not in this browser</h1>
          <p className="mt-3 max-w-[58ch] leading-relaxed text-ink-2">
            Runs are saved in the browser that ran them. A link from another browser or device, or a run deleted from
            the sidebar, opens nothing here.
          </p>
          <Link href="/" className={`${buttonClasses()} mt-6`}>
            Start a new run
          </Link>
        </div>
      )}
    </AppShell>
  );
}
