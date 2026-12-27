"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface TabItem<T extends string> {
  id: T;
  label: string;
  count?: number;
  disabled?: boolean;
}

/**
 * A tab list with the keyboard behaviour WAI-ARIA expects: arrows, Home and
 * End move between tabs and select them. Panels are rendered by the caller
 * with `tabPanelProps`.
 */
export function TabList<T extends string>({
  id,
  label,
  tabs,
  value,
  onChange,
  className,
}: {
  id: string;
  label: string;
  tabs: TabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}) {
  const refs = React.useRef<Record<string, HTMLButtonElement | null>>({});
  const enabled = tabs.filter((t) => !t.disabled);

  const move = (event: React.KeyboardEvent, current: T) => {
    const index = enabled.findIndex((t) => t.id === current);
    let next: TabItem<T> | undefined;
    if (event.key === "ArrowRight") next = enabled[(index + 1) % enabled.length];
    else if (event.key === "ArrowLeft") next = enabled[(index - 1 + enabled.length) % enabled.length];
    else if (event.key === "Home") next = enabled[0];
    else if (event.key === "End") next = enabled[enabled.length - 1];
    if (!next) return;
    event.preventDefault();
    onChange(next.id);
    refs.current[next.id]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label={label}
      className={cn("flex items-end gap-5 overflow-x-auto border-b border-line", className)}
    >
      {tabs.map((tab) => {
        const selected = tab.id === value;
        return (
          <button
            key={tab.id}
            ref={(el) => {
              refs.current[tab.id] = el;
            }}
            type="button"
            role="tab"
            id={`${id}-tab-${tab.id}`}
            aria-selected={selected}
            aria-controls={`${id}-panel-${tab.id}`}
            tabIndex={selected ? 0 : -1}
            disabled={tab.disabled}
            onClick={() => onChange(tab.id)}
            onKeyDown={(e) => move(e, tab.id)}
            className={cn(
              "relative -mb-px flex shrink-0 items-center gap-1.5 border-b-2 pb-3 pt-2 text-sm font-medium transition-colors",
              "focus-visible:outline-offset-[-2px] disabled:cursor-not-allowed disabled:opacity-40",
              selected
                ? "border-accent text-ink"
                : "border-transparent text-ink-3 hover:border-line-strong hover:text-ink",
            )}
          >
            {tab.label}
            {typeof tab.count === "number" && (
              <span
                className={cn(
                  "rounded-full px-1.5 py-px text-xs tabular-nums",
                  selected ? "bg-accent-soft text-accent-ink" : "bg-surface-2 text-ink-3",
                )}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function tabPanelProps(id: string, tab: string) {
  return {
    role: "tabpanel" as const,
    id: `${id}-panel-${tab}`,
    "aria-labelledby": `${id}-tab-${tab}`,
    tabIndex: 0,
  };
}
