import * as React from "react";
import { cn } from "@/lib/utils";

/** A keyword or term, set like a word ringed in pencil. */
export function Tag({
  className,
  tone = "plain",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { tone?: "plain" | "pen" | "margin" }) {
  return (
    <span
      className={cn(
        "inline-flex max-w-full items-center rounded-full border px-2 py-0.5 text-xs font-medium leading-4",
        {
          "border-rule-strong/60 text-ink-2": tone === "plain",
          "border-pen/40 bg-pen/[0.06] text-pen": tone === "pen",
          "border-margin/50 bg-margin/[0.06] text-margin-ink": tone === "margin",
        },
        className,
      )}
      {...props}
    />
  );
}
