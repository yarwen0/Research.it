"use client";

import { ArrowRight, Github } from "lucide-react";
import { useRef, useState } from "react";
import { buttonClasses } from "@/components/ui/button";
import { ApiStatusLine } from "../shell/api-status-line";
import { STAGES } from "@/lib/run-progress";
import { RUN_SIZES, SPEED_MODES, type SpeedMode } from "@/lib/run-sizes";
import { cn } from "@/lib/utils";

const EXAMPLES = [
  "hand pose estimation from depth images",
  "diffusion models for pose transfer",
  "contrastive learning for medical image segmentation",
];

/**
 * A new run: the topic in a composer with the run size and the start button
 * in its footer, example topics under it, and how a run works below.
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
  const option = RUN_SIZES[size];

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
    <div className="mx-auto w-full max-w-[72rem] px-4 pb-16 pt-8 sm:px-8 sm:pt-14 lg:px-12 lg:pt-20">
      <div className="max-w-[46rem]">
        <h1 className="serif text-[2.25rem] leading-[1.1] text-ink sm:text-[2.875rem]">
          Find the open problems in a field
        </h1>
        <p className="mt-3 max-w-[60ch] text-base leading-relaxed text-ink-2 sm:text-lg sm:leading-relaxed">
          Give Research.it a topic. It reads the papers on arXiv, records what each one did, and finds the gaps
          between them: methods not yet tried on a dataset, limitations several papers share, future work nobody has
          done.
        </p>
        {children}

        <form
          className="mt-8"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <div
            className={cn(
              "rounded-xl border bg-canvas shadow-card transition-[border-color,box-shadow]",
              needsTopic
                ? "border-danger ring-4 ring-danger/10"
                : "border-line-strong focus-within:border-accent/60 focus-within:ring-4 focus-within:ring-accent/10",
            )}
          >
            <label htmlFor="topic" className="sr-only">
              Topic
            </label>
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
              rows={3}
              maxLength={500}
              placeholder="What field should it read? e.g. hand pose estimation from depth images"
              className="block w-full resize-none rounded-t-xl bg-transparent px-4 pb-2 pt-4 text-lg leading-7 text-ink placeholder:text-ink-3 focus:outline-none"
            />
            <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-line px-3 py-3">
              <div
                role="radiogroup"
                aria-label="Run size"
                className="flex rounded-lg border border-line bg-surface-2 p-0.5"
              >
                {SPEED_MODES.map((mode) => {
                  const checked = size === mode;
                  return (
                    <label
                      key={mode}
                      className={cn(
                        "cursor-pointer rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                        "has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent",
                        checked ? "bg-canvas text-ink shadow-card" : "text-ink-3 hover:text-ink",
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
                      {RUN_SIZES[mode].label}
                    </label>
                  );
                })}
              </div>
              <p className="text-sm tabular-nums text-ink-3">
                Up to {option.num_topics * option.papers_per_topic} papers · {option.estimate}
              </p>
              <button type="submit" className={cn(buttonClasses(), "ml-auto")}>
                Start run
                <ArrowRight aria-hidden />
              </button>
            </div>
          </div>
          {needsTopic && (
            <p id="topic-hint" role="alert" className="mt-2 text-sm font-medium text-danger">
              Name a field or question to read about first.
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-ink-3">Try</span>
            {EXAMPLES.map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => {
                  setPrompt(example);
                  setNeedsTopic(false);
                }}
                className="rounded-full border border-line bg-surface px-3 py-1 text-ink-2 transition-colors hover:border-accent/40 hover:bg-accent-soft hover:text-accent-ink"
              >
                {example}
              </button>
            ))}
          </div>
          {/* On wide screens the sidebar already says whether the API is up. */}
          <ApiStatusLine className="mt-5 text-ink-3 lg:hidden" />
        </form>
      </div>

      <section aria-labelledby="how-it-works" className="mt-16 border-t border-line pt-8 sm:mt-20">
        <h2 id="how-it-works" className="serif text-2xl text-ink">
          How a run works
        </h2>
        <ol className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-5">
          {STAGES.map((stage, i) => (
            <li key={stage.id}>
              <span
                aria-hidden
                className="grid h-6 w-6 place-items-center rounded-full bg-accent-soft text-xs font-semibold tabular-nums text-accent-ink"
              >
                {i + 1}
              </span>
              <h3 className="mt-3 font-medium leading-6 text-ink">{stage.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-ink-3">{stage.summary}</p>
            </li>
          ))}
        </ol>
        <p className="mt-8 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm text-ink-3">
          Then ask the papers questions with cited answers, or draft a literature review in LaTeX. Runs are kept in this
          browser only. Built at Hatchathon 2025 ·
          <a
            href="https://github.com/yarwen0/Research.it"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-medium text-accent hover:underline"
          >
            <Github className="h-3.5 w-3.5" aria-hidden />
            Source
          </a>
        </p>
      </section>
    </div>
  );
}
