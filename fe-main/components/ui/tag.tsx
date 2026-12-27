import * as React from "react";
import { cn } from "@/lib/utils";

/** A keyword or term. `accent` marks the terms a finding is built on. */
export function Tag({
  className,
  tone = "plain",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { tone?: "plain" | "accent" }) {
  return (
    <span
      className={cn(
        "inline-flex max-w-full items-center rounded-md px-1.5 py-0.5 text-xs font-medium leading-4",
        {
          "bg-surface-2 text-ink-2": tone === "plain",
          "bg-accent-soft text-accent-ink": tone === "accent",
        },
        className,
      )}
      {...props}
    />
  );
}
