"use client";

import { FileText, Github, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useHydrated } from "@/lib/hooks";
import { deleteResponse, formatTimestamp, type ResearchResponse } from "@/lib/response-store";
import { useReviewStore } from "@/lib/review-store";
import { sizeLabel } from "@/lib/run-sizes";
import { useStoredResponses } from "@/lib/use-stored-responses";
import { cn } from "@/lib/utils";
import { ApiStatusLine } from "./api-status-line";
import { Brand } from "./brand";
import { ThemeToggle } from "./theme-toggle";

/**
 * The notebook's index: past runs numbered as entries, reviews, and the
 * controls that belong to the whole app. Runs and reviews live in this
 * browser only, so both lists render after mount.
 */
export function Rail({ activeRunId, activeReviewId, onNavigate }: {
  activeRunId?: string;
  activeReviewId?: string | null;
  onNavigate?: () => void;
}) {
  const runs = useStoredResponses();
  const mounted = useHydrated();
  const reviewStore = useReviewStore();
  const reviews = mounted ? reviewStore.getAllReviews() : [];
  const router = useRouter();
  const pathname = usePathname();

  const remove = (run: ResearchResponse) => {
    if (!confirm(`Delete the run “${run.prompt}” from this browser?`)) return;
    deleteResponse(run.id);
    if (run.id === activeRunId) router.push("/");
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-4 pb-4 pt-5">
        <Brand />
      </div>

      <div className="px-3">
        <Link
          href="/"
          onClick={onNavigate}
          className={cn(
            "flex h-9 w-full items-center justify-center gap-2 rounded-md bg-paper text-sm font-semibold text-ink shadow-sheet transition-colors hover:bg-sheet",
            pathname === "/" && !activeRunId && "ring-2 ring-paper/30 ring-offset-2 ring-offset-rail",
          )}
        >
          <Plus className="h-4 w-4" aria-hidden />
          New run
        </Link>
      </div>

      <nav aria-label="Runs and reviews" className="mt-6 min-h-0 flex-1 overflow-y-auto px-3 pb-4 [scrollbar-color:rgb(var(--rail-line))_transparent]">
        <h2 className="label px-2 text-rail-ink-2">Notebook</h2>
        {runs === null ? null : runs.length === 0 ? (
          <p className="mt-2 px-2 text-sm leading-5 text-rail-ink-2">
            Runs you finish are kept here, in this browser.
          </p>
        ) : (
          <ol className="mt-2 space-y-0.5">
            {runs.map((run, index) => {
              const active = run.id === activeRunId;
              const papers = run.total_papers || run.processed_papers?.length || 0;
              return (
                <li key={run.id} className="group relative">
                  <Link
                    href={`/r/${run.id}`}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "block rounded-md py-2 pl-2 pr-8 transition-colors",
                      active ? "bg-rail-line text-rail-ink" : "text-rail-ink/85 hover:bg-rail-line/60 hover:text-rail-ink",
                    )}
                  >
                    <span className="flex items-baseline justify-between gap-2">
                      <span className={cn("label tabular-nums", active ? "text-rail-ink" : "text-rail-ink-2")}>
                        No. {runs.length - index}
                      </span>
                      <span className="text-[0.6875rem] tabular-nums text-rail-ink-2">
                        {formatTimestamp(run.timestamp)}
                      </span>
                    </span>
                    <span className="mt-0.5 line-clamp-2 text-sm font-medium leading-5">{run.prompt}</span>
                    <span className="mt-0.5 block text-xs text-rail-ink-2">
                      {papers} paper{papers === 1 ? "" : "s"} · {sizeLabel(run.speedMode)}
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => remove(run)}
                    aria-label={`Delete run: ${run.prompt}`}
                    className="absolute right-1 top-1.5 grid h-7 w-7 place-items-center rounded text-rail-ink-2 opacity-0 transition-opacity hover:bg-rail/60 hover:text-rail-ink focus-visible:opacity-100 group-hover:opacity-100"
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
            <h2 className="label mt-6 px-2 text-rail-ink-2">Reviews</h2>
            <ol className="mt-2 space-y-0.5">
              {reviews.map((review) => (
                <li key={review.id}>
                  <Link
                    href={`/editor?id=${review.id}`}
                    onClick={onNavigate}
                    aria-current={review.id === activeReviewId ? "page" : undefined}
                    className={cn(
                      "flex items-start gap-2 rounded-md px-2 py-2 text-sm leading-5 transition-colors",
                      review.id === activeReviewId
                        ? "bg-rail-line text-rail-ink"
                        : "text-rail-ink/85 hover:bg-rail-line/60 hover:text-rail-ink",
                    )}
                  >
                    <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rail-ink-2" aria-hidden />
                    <span className="min-w-0">
                      <span className="line-clamp-2">{review.paperTitle || "Untitled review"}</span>
                      <span className="block text-xs text-rail-ink-2">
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

      <div className="space-y-3 border-t border-rail-line px-4 py-4 text-rail-ink-2">
        <Link
          href="/editor"
          onClick={onNavigate}
          className="flex items-center gap-2 text-sm font-medium text-rail-ink/85 hover:text-rail-ink"
        >
          <FileText className="h-4 w-4" aria-hidden />
          Review editor
        </Link>
        <ApiStatusLine />
        <div className="flex items-center justify-between">
          <a
            href="https://github.com/yarwen0/Research.it"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-xs hover:text-rail-ink"
          >
            <Github className="h-3.5 w-3.5" aria-hidden />
            Source
          </a>
          <ThemeToggle />
        </div>
      </div>
    </div>
  );
}
