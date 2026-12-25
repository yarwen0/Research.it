"use client";

import { ArrowRight, Github } from "lucide-react";
import { useRef, useState } from "react";
import { Entry, Notebook } from "@/components/notebook/notebook";
import { buttonClasses } from "@/components/ui/button";
import { ApiStatusLine } from "../shell/api-status-line";
import { STAGES } from "@/lib/run-progress";
import { RUN_SIZES, SPEED_MODES, type SpeedMode } from "@/lib/run-sizes";
import { useHydrated } from "@/lib/hooks";
import { useStoredResponses } from "@/lib/use-stored-responses";
import { cn } from "@/lib/utils";

/** The next entry's number and today's date, hung in the margin. */
function EntryStamp() {
  const runs = useStoredResponses();
  const hydrated = useHydrated();
  return (
    <>
      <span className="block">No. {runs ? runs.length + 1 : "–"}</span>
      <span className="block font-medium text-ink-3">
        {hydrated ? new Date().toLocaleDateString(undefined, { day: "numeric", month: "short" }) : ""}
      </span>
    </>
  );
}

const EXAMPLES = [
  "hand pose estimation from depth images",
  "diffusion models for pose transfer",
  "contrastive learning for medical image segmentation",
];

/**
 * A new notebook entry: the topic, the run size, and the button that starts
 * it, with how a run works set out on the facing page.
 */
export function NewRun({
  onStart,
  initialPrompt = "",
  initialSize = "fast",
  children,
}: {
  onStart: (prompt: string, size: SpeedMode) => void;
  initialPrompt?: string;
  initialSize?: SpeedMode;
  /** Shown above the form, e.g. why the last run failed. */
  children?: React.ReactNode;
}) {
  const [prompt, setPrompt] = useState(initialPrompt);
  const [size, setSize] = useState<SpeedMode>(initialSize);
  const [needsTopic, setNeedsTopic] = useState(false);
  const field = useRef<HTMLTextAreaElement>(null);

  // The button is never disabled: clicking it with no topic says what is
  // missing and puts the cursor where it goes.
  const submit = () => {
    if (prompt.trim()) {
      onStart(prompt.trim(), size);
    } else {
      setNeedsTopic(true);
      field.current?.focus();
    }
  };

  return (
    <div className="mx-auto w-full max-w-[88rem] px-4 pb-16 pt-6 sm:px-6 sm:pt-10 lg:px-10 lg:pt-16">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,21rem)] xl:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] xl:gap-16">
        <Notebook className="min-w-0">
          <Entry note={<EntryStamp />} noteClassName="pt-2 sm:pt-3" className="pb-8 sm:pb-10">
            <h1 className="condensed max-w-[18ch] text-4xl font-bold leading-[1.05] tracking-[-0.015em] sm:text-5xl lg:text-[3.5rem]">
              Find the open problems in a field.
            </h1>
            <p className="mt-4 max-w-[58ch] leading-relaxed text-ink-2 sm:mt-5 sm:text-lg">
              Give Research.it a topic. It reads the papers on arXiv, records what each one did, and finds the gaps
              between them: methods not yet tried on a dataset, limitations several papers share, future work nobody
              has done.
            </p>
            {children}
          </Entry>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
          >
              <Entry note={<label htmlFor="topic">Topic</label>} className="pb-5 sm:pb-6">
                <textarea
                  id="topic"
                  ref={field}
                  value={prompt}
                  aria-invalid={needsTopic || undefined}
                  aria-describedby={needsTopic ? "topic-hint" : undefined}
                  onChange={(e) => {
                    setPrompt(e.target.value);
                    if (e.target.value.trim()) setNeedsTopic(false);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      submit();
                    }
                  }}
                  rows={2}
                  maxLength={500}
                  placeholder="e.g. hand pose estimation from depth images"
                  className={cn(
                    "block w-full resize-none rounded-lg border bg-sheet px-4 py-3 text-lg leading-7 shadow-sheet placeholder:text-ink-3/80 focus:outline-none focus:ring-2 sm:text-xl",
                    needsTopic ? "border-danger focus:ring-danger/20" : "border-rule-strong/70 focus:border-pen focus:ring-pen/20",
                  )}
                />
                {needsTopic && (
                  <p id="topic-hint" role="alert" className="mt-2 text-sm font-medium text-danger">
                    Name a field or question to read about first.
                  </p>
                )}
                <div className="-mr-4 mt-3 flex items-center gap-2 overflow-x-auto pb-1 pr-8 text-sm [mask-image:linear-gradient(to_right,black_80%,transparent)] sm:mr-0 sm:flex-wrap sm:overflow-visible sm:pb-0 sm:pr-0 sm:[mask-image:none]">
                  <span className="shrink-0 text-ink-3">Try</span>
                  {EXAMPLES.map((example) => (
                    <button
                      key={example}
                      type="button"
                      onClick={() => {
                        setPrompt(example);
                        setNeedsTopic(false);
                      }}
                      className="shrink-0 whitespace-nowrap rounded-full border border-rule-strong/60 px-3 py-1 text-ink-2 transition-colors hover:border-pen hover:text-pen sm:whitespace-normal sm:text-left"
                    >
                      {example}
                    </button>
                  ))}
                </div>
              </Entry>

              <Entry note={<span id="size-label">Size</span>} className="pb-5 sm:pb-6">
                <div role="radiogroup" aria-labelledby="size-label" className="grid grid-cols-3 gap-2">
                  {SPEED_MODES.map((mode) => {
                    const option = RUN_SIZES[mode];
                    const checked = size === mode;
                    return (
                      <label
                        key={mode}
                        className={cn(
                          "relative cursor-pointer rounded-lg border px-3 py-2.5 transition-colors sm:px-4 sm:py-3",
                          "has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-pen",
                          checked
                            ? "border-ink bg-sheet shadow-sheet"
                            : "border-rule-strong/50 hover:border-rule-strong hover:bg-sheet/50",
                        )}
                      >
                        <input
                          type="radio"
                          name="size"
                          value={mode}
                          checked={checked}
                          onChange={() => setSize(mode)}
                          className="sr-only"
                        />
                        <span className="block font-semibold">{option.label}</span>
                        <span className="mt-0.5 block text-xs tabular-nums text-ink-3 sm:text-sm">
                          Up to {option.num_topics * option.papers_per_topic} papers
                        </span>
                        <span className="hidden text-sm tabular-nums text-ink-3 sm:block">{option.estimate}</span>
                      </label>
                    );
                  })}
                </div>
              </Entry>

              <Entry note="">
                <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                  <button type="submit" className={buttonClasses({ size: "lg" })}>
                    Start run
                    <ArrowRight aria-hidden />
                  </button>
                  <ApiStatusLine className="text-ink-3" />
                </div>
              </Entry>
          </form>
        </Notebook>

        <aside aria-labelledby="how-it-works" className="lg:pt-2">
          <div>
            <h2 id="how-it-works" className="text-lg font-semibold">
              What a run does
            </h2>
            <Notebook as="ol" className="mt-5 [--mw:1.25rem] [--mg:1.25rem]">
              {STAGES.map((stage, i) => (
                <Entry as="li" key={stage.id} note={i + 1} className="pb-4 last:pb-0">
                  <h3 className="font-semibold leading-6">{stage.title}</h3>
                  <p className="mt-0.5 text-sm leading-relaxed text-ink-3">{stage.summary}</p>
                </Entry>
              ))}
            </Notebook>
            <p className="mt-6 border-t border-rule pt-4 text-sm leading-relaxed text-ink-3">
              Then ask the papers questions with cited answers, or draft a literature review in LaTeX. Runs are kept in
              this browser only.
            </p>
          </div>
          <p className="mt-4 flex items-center gap-1.5 px-1 text-xs text-ink-3">
            Built at Hatchathon 2025 ·
            <a
              href="https://github.com/yarwen0/Research.it"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-pen hover:underline"
            >
              <Github className="h-3 w-3" aria-hidden />
              Source
            </a>
          </p>
        </aside>
      </div>
    </div>
  );
}
