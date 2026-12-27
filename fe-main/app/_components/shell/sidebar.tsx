"use client";

import { FileText, Github, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useHydrated } from "@/lib/hooks";
import { deleteResponse, formatTimestamp, type ResearchResponse } from "@/lib/response-store";
import { useReviewStore } from "@/lib/review-store";
import { distinctPaperCount } from "@/lib/papers";
import { sizeLabel } from "@/lib/run-sizes";
import { useStoredResponses } from "@/lib/use-stored-responses";
import { cn } from "@/lib/utils";
import { ApiStatusLine } from "./api-status-line";
import { Brand } from "./brand";
import { ThemeToggle } from "./theme-toggle";

/**
 * Past runs, reviews, and the controls that belong to the whole app. Runs
 * and reviews live in this browser only, so both lists render after mount.
 */
export function Sidebar({ activeRunId, activeReviewId, onNavigate }: {
  activeRunId?: string;
  activeReviewId?: string | null;
  onNavigate?: () => void;
}) {
  const runs = useStoredResponses();
  const mounted = useHydrated();
  const reviewStore = useReviewStore();
  const reviews = mounted ? reviewStore.getAllReviews() : [];
  const router = useRouter();

  const remove = (run: ResearchResponse) => {
    if (!confirm(`Delete the run “${run.prompt}” from this browser?`)) return;
    deleteResponse(run.id);
    if (run.id === activeRunId) router.push("/");
  };

  const item = (active: boolean) =>
    cn(
      "block rounded-lg px-2.5 py-2 transition-colors",
      active ? "bg-ink/[0.07] text-ink" : "text-ink-2 hover:bg-ink/[0.04] hover:text-ink",
    );

  return (
    <div className="flex h-full flex-col">
      <div className="px-4 pb-3 pt-4">
        <Brand />
      </div>

      <div className="px-3">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex h-9 w-full items-center gap-2 rounded-lg border border-line-strong bg-canvas px-3 text-sm font-medium text-ink shadow-card transition-colors hover:border-ink/30"
        >
          <Plus className="h-4 w-4 text-accent" aria-hidden />
          New run
        </Link>
      </div>

      <nav aria-label="Runs and reviews" className="mt-5 min-h-0 flex-1 overflow-y-auto px-3 pb-4">
        <h2 className="label px-2.5">Recent runs</h2>
        {runs === null ? null : runs.length === 0 ? (
          <p className="mt-1.5 px-2.5 text-sm leading-5 text-ink-3">
            Runs you finish are kept here, in this browser.
          </p>
        ) : (
          <ol className="mt-1.5 space-y-px">
            {runs.map((run) => {
              const active = run.id === activeRunId;
              const papers = distinctPaperCount(run.processed_papers, run.total_papers || 0);
              return (
                <li key={run.id} className="group relative">
                  <Link
                    href={`/r/${run.id}`}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(item(active), "pr-8")}
                  >
                    <span className={cn("line-clamp-2 text-sm leading-5", active && "font-medium")}>{run.prompt}</span>
                    <span className="mt-0.5 block text-xs tabular-nums text-ink-3">
                      {papers} paper{papers === 1 ? "" : "s"} · {sizeLabel(run.speedMode)} · {formatTimestamp(run.timestamp)}
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => remove(run)}
                    aria-label={`Delete run: ${run.prompt}`}
                    className="absolute right-1 top-1.5 grid h-7 w-7 place-items-center rounded-md text-ink-3 opacity-0 transition-opacity hover:bg-ink/[0.07] hover:text-danger focus-visible:opacity-100 group-hover:opacity-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden />
                  </button>
                </li>
              );
            })}
          </ol>
        )}

        {reviews.length > 0 && (
          <>
            <h2 className="label mt-6 px-2.5">Reviews</h2>
            <ol className="mt-1.5 space-y-px">
              {reviews.map((review) => (
                <li key={review.id}>
                  <Link
                    href={`/editor?id=${review.id}`}
                    onClick={onNavigate}
                    aria-current={review.id === activeReviewId ? "page" : undefined}
                    className={cn(item(review.id === activeReviewId), "flex items-start gap-2 text-sm leading-5")}
                  >
                    <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-3" aria-hidden />
                    <span className="min-w-0">
                      <span className="line-clamp-2">{review.paperTitle || "Untitled review"}</span>
                      <span className="block text-xs text-ink-3">
                        {review.status === "generating" ? "Writing…" : review.status === "error" ? "Failed" : formatTimestamp(review.updatedAt)}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </>
        )}
      </nav>

      <div className="space-y-1 border-t border-line px-3 py-3">
        <Link
          href="/editor"
          onClick={onNavigate}
          className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm text-ink-2 transition-colors hover:bg-ink/[0.04] hover:text-ink"
        >
          <FileText className="h-4 w-4 text-ink-3" aria-hidden />
          Review editor
        </Link>
        <div className="flex items-center justify-between gap-2 px-2.5 pt-1">
          <ApiStatusLine className="text-ink-3" />
          <span className="flex items-center gap-0.5">
            <a
              href="https://github.com/yarwen0/Research.it"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Source on GitHub"
              className="grid h-8 w-8 place-items-center rounded-md text-ink-3 transition-colors hover:bg-ink/[0.06] hover:text-ink"
            >
              <Github className="h-4 w-4" aria-hidden />
            </a>
            <ThemeToggle />
          </span>
        </div>
      </div>
    </div>
  );
}
