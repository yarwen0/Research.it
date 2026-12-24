"use client";

import { AlertTriangle, Download, FileCode, Loader2 } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { BibliographyDialog } from "../_components/bibliography-dialog";
import { AppShell } from "../_components/shell/app-shell";
import { Entry, Notebook } from "@/components/notebook/notebook";
import { TabList, tabPanelProps } from "@/components/notebook/tabs";
import { buttonClasses } from "@/components/ui/button";
import { compileLatex, submitCreateReview } from "@/lib/api";
import { useHydrated } from "@/lib/hooks";
import { useReviewStore } from "@/lib/review-store";
import { StatusType, type SSEUpdate } from "@/lib/stream_handler";
import { cn } from "@/lib/utils";

const LatexMonacoEditor = dynamic(() => import("../_components/editor/Latex").then((m) => m.LatexMonacoEditor), {
  ssr: false,
  loading: () => <p className="p-6 text-sm text-ink-3">Loading the editor…</p>,
});
const LatexPreview = dynamic(() => import("../_components/editor/Latex").then((m) => m.LatexPreview), { ssr: false });

/** The model sometimes wraps its LaTeX in a Markdown fence. */
function stripFence(content: string): string {
  const lines = content.split("\n");
  if (lines[0]?.trim().match(/^```(latex)?$/)) lines.shift();
  if (lines[lines.length - 1]?.trim() === "```") lines.pop();
  return lines.join("\n");
}

function EditorPageContent() {
  const searchParams = useSearchParams();
  const reviewStore = useReviewStore();

  const savedFilepath = searchParams.get("filepath");
  const paperIndex = searchParams.get("index");
  const paperTitle = searchParams.get("title");
  const paperInfoParam = searchParams.get("paperInfo");
  const reviewId = searchParams.get("id");

  // Rendered only after hydration (see EditorRoute), so the store can be read
  // while state is set up.
  const [currentReviewId, setCurrentReviewId] = useState<string | null>(() => {
    if (reviewId) return reviewId;
    if (!savedFilepath || paperIndex === null) return null;
    const previous = reviewStore.getReviewsByPaper(savedFilepath, parseInt(paperIndex, 10))[0];
    return previous && (previous.status === "completed" || previous.status === "generating") ? previous.id : null;
  });
  const [isGenerating, setIsGenerating] = useState(
    () => Boolean(currentReviewId && reviewStore.getReview(currentReviewId)?.status === "generating"),
  );
  const [liveUpdates, setLiveUpdates] = useState<SSEUpdate[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState<string | null>(null);
  const [isCompiling, setIsCompiling] = useState(false);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [compileError, setCompileError] = useState<string | null>(null);
  const [pane, setPane] = useState<"edit" | "preview">("edit");
  const [blank, setBlank] = useState(false);
  const started = useRef(false);

  const review = currentReviewId ? reviewStore.getReview(currentReviewId) : undefined;
  const latex = draft ?? review?.latexContent ?? "";
  const complete = review?.status === "completed";
  const missing = Boolean(reviewId && !review);
  const updates: SSEUpdate[] = liveUpdates.length
    ? liveUpdates
    : (review?.updates ?? []).map((u) => ({ status: u.type as StatusType, message: u.message, result: u.result }));

  // Start writing a review for the gap the URL names, unless this browser
  // already has one for it.
  useEffect(() => {
    if (started.current || currentReviewId || !savedFilepath || paperIndex === null) return;
    started.current = true;

    let paperInfo: { title?: string; keywords?: string[]; abstract?: string } = {};
    try {
      paperInfo = paperInfoParam ? JSON.parse(paperInfoParam) : {};
    } catch {
      paperInfo = {};
    }

    const index = parseInt(paperIndex, 10);
    const id = reviewStore.createReview({ paperTitle: paperTitle || undefined, paperIndex: index, savedFilepath });
    setCurrentReviewId(id);
    setIsGenerating(true);

    submitCreateReview(
      {
        saved_filepath: savedFilepath,
        paper_index: index,
        paper_info: {
          title: paperInfo.title || paperTitle || "Untitled",
          keywords: paperInfo.keywords ?? [],
          abstract: paperInfo.abstract ?? "",
        },
      },
      {
        onUpdate: (update) => {
          setLiveUpdates((prev) => [...prev, update]);
          reviewStore.addUpdate(id, { type: update.status, message: update.message, result: update.result });
        },
        onCompleted: (update) => {
          const outer = update.result || {};
          const data = outer.result || outer;
          const content = data.latexContent || data.latex_content;
          if (content) {
            reviewStore.completeReview(id, {
              latexContent: content,
              bibliography: data.bibliography,
              papersUsed: data.papersUsed || data.papers_used,
              statistics: data.statistics,
              reviewFilepath: data.reviewFilepath || data.review_filepath,
            });
          }
          setIsGenerating(false);
        },
        onError: (message) => {
          setError(message);
          reviewStore.errorReview(id, message);
          setIsGenerating(false);
        },
        onEnd: () => setIsGenerating(false),
      },
    ).catch((e: unknown) => {
      const message = e instanceof Error ? e.message : "The review could not be started.";
      setError(message);
      reviewStore.errorReview(id, message);
      setIsGenerating(false);
    });
  }, [currentReviewId, savedFilepath, paperIndex, paperTitle, paperInfoParam, reviewStore]);

  const compile = async () => {
    if (!latex.trim()) return;
    setIsCompiling(true);
    setCompileError(null);
    setPane("preview");
    try {
      const blob = await compileLatex(latex);
      setPdfUrl((old) => {
        if (old) URL.revokeObjectURL(old);
        return URL.createObjectURL(blob);
      });
    } catch (e) {
      setCompileError(e instanceof Error ? e.message : "Compilation failed.");
    } finally {
      setIsCompiling(false);
    }
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([latex], { type: "text/plain" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "review.tex";
    a.click();
    URL.revokeObjectURL(url);
  };

  const onEdit = (value: string | undefined) => {
    const cleaned = stripFence(value ?? "");
    setDraft(cleaned);
    if (currentReviewId) reviewStore.setLatexContent(currentReviewId, cleaned);
  };

  const showEmpty = !currentReviewId && !blank && !error && !savedFilepath;
  const title = review?.paperTitle || paperTitle || (blank ? "Untitled document" : "Review editor");
  const stats = review?.statistics;

  return (
    <AppShell activeReviewId={currentReviewId}>
      {showEmpty ? (
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-10">
          <Notebook>
            <Entry note="Reviews">
              <h1 className="condensed text-3xl font-bold sm:text-4xl">Review editor</h1>
              <p className="mt-3 max-w-[60ch] leading-relaxed text-ink-2">
                Reviews are drafted from a gap. Open a run, choose a gap, and pick “Draft a review from it”: Research.it
                writes a cited literature review in LaTeX from the papers the run read, and it opens here to edit and
                compile.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                <Link href="/" className={buttonClasses()}>
                  Start a run
                </Link>
                <button type="button" onClick={() => setBlank(true)} className={buttonClasses({ variant: "outline" })}>
                  Write LaTeX without a run
                </button>
              </div>
            </Entry>
          </Notebook>
        </div>
      ) : (
        <div className="flex h-[calc(100dvh-3.5rem)] flex-col lg:h-dvh">
          <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-rule px-4 py-4 sm:px-6 lg:px-8">
            <div className="min-w-0">
              <h1 className="condensed truncate text-xl font-bold sm:text-2xl">{title}</h1>
              <p className="mt-0.5 flex items-center gap-1.5 text-sm text-ink-3" role="status">
                {isGenerating ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
                    Writing the review: {updates[updates.length - 1]?.message ?? "starting"}
                  </>
                ) : complete ? (
                  <>
                    Written from {stats?.processed_papers ?? "the run's"} papers
                    {stats?.relevant_chunks ? `, ${stats.relevant_chunks} passages` : ""}. Edit, then compile.
                  </>
                ) : review?.status === "error" ? (
                  "The review was not written."
                ) : (
                  "LaTeX, compiled to PDF by the API."
                )}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {complete && (review?.bibliography?.length ?? 0) > 0 && <BibliographyDialog bibliography={review!.bibliography!} />}
              <button type="button" onClick={download} disabled={!latex.trim()} className={buttonClasses({ variant: "outline", size: "sm" })}>
                <Download aria-hidden />
                .tex
              </button>
              <button type="button" onClick={compile} disabled={isCompiling || !latex.trim()} className={buttonClasses({ size: "sm" })}>
                {isCompiling ? <Loader2 className="animate-spin" aria-hidden /> : <FileCode aria-hidden />}
                Compile PDF
              </button>
            </div>
          </header>

          {(error || missing) && (
            <div role="alert" className="mx-4 mt-4 flex items-start gap-3 rounded-lg border border-danger/40 bg-danger-bg px-4 py-3 text-danger sm:mx-6 lg:mx-8">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
              <p className="text-sm">{error ?? "This review is not in this browser. Reviews are saved where they were written."}</p>
            </div>
          )}

          <TabList
            id="editor"
            label="Editor panes"
            tabs={[
              { id: "edit", label: "LaTeX" },
              { id: "preview", label: "PDF" },
            ]}
            value={pane}
            onChange={setPane}
            className="px-4 sm:px-6 lg:hidden"
          />

          <div className="grid min-h-0 flex-1 lg:grid-cols-2">
            <div
              {...tabPanelProps("editor", "edit")}
              className={cn("min-h-0 border-rule bg-sheet lg:block lg:border-r", pane === "edit" ? "block" : "hidden")}
            >
              {isGenerating && !latex ? (
                <div className="p-6">
                  <Notebook as="ol">
                    {updates.slice(-12).map((u, i) => (
                      <Entry as="li" key={i} note={i + 1} noteClassName="text-ink-3" className="ink-in py-0.5">
                        <p className="text-sm text-ink-2">{u.message}</p>
                      </Entry>
                    ))}
                  </Notebook>
                </div>
              ) : (
                <LatexMonacoEditor value={latex} onChange={onEdit} />
              )}
            </div>
            <div {...tabPanelProps("editor", "preview")} className={cn("min-h-0 lg:block", pane === "preview" ? "block" : "hidden")}>
              <LatexPreview pdfUrl={pdfUrl} isCompiling={isCompiling} error={compileError} />
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}

/**
 * Reviews live in localStorage, so the page renders after hydration; and a
 * new set of search params is a different review, so the page starts over.
 */
function EditorRoute() {
  const searchParams = useSearchParams();
  const hydrated = useHydrated();
  if (!hydrated) return null;
  return <EditorPageContent key={searchParams.toString()} />;
}

export default function EditorPage() {
  return (
    <Suspense fallback={null}>
      <EditorRoute />
    </Suspense>
  );
}
