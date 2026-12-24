"use client";

import { useApiStatus, type ApiStatus } from "@/lib/api-status";
import { cn } from "@/lib/utils";

const COPY: Record<ApiStatus, string> = {
  checking: "Checking the API",
  waking: "API waking up, about a minute",
  awake: "API ready",
  unreachable: "API unreachable, retrying",
};

/** One line on whether the (free, sleep-when-idle) API is up. */
export function ApiStatusLine({ className }: { className?: string }) {
  const status = useApiStatus();
  return (
    <p className={cn("flex items-center gap-2 text-xs", className)} role="status" aria-live="polite">
      <span
        aria-hidden
        className={cn("h-2 w-2 shrink-0 rounded-full", {
          "bg-current opacity-40": status === "checking",
          "animate-pulse bg-warn": status === "waking",
          "bg-ok": status === "awake",
          "bg-danger": status === "unreachable",
        })}
      />
      {COPY[status]}
    </p>
  );
}
