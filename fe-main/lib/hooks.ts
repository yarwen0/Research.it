"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/** False during the server render and hydration, true after. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}

function subscribeToTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}

/** Whether the dark notebook is showing; null before hydration. */
export function useIsDark(): boolean | null {
  return useSyncExternalStore(
    subscribeToTheme,
    () => document.documentElement.classList.contains("dark"),
    () => null,
  );
}

/**
 * The current value of one of the notebook's RGB colour variables, in the
 * comma syntax canvas and chart libraries parse: `rgb(r, g, b)` or
 * `rgba(r, g, b, a)`.
 */
export function cssColor(name: string, alpha = 1): string {
  if (typeof window === "undefined") return "transparent";
  const channels = getComputedStyle(document.documentElement)
    .getPropertyValue(`--${name}`)
    .trim()
    .split(/\s+/)
    .join(", ");
  return alpha === 1 ? `rgb(${channels})` : `rgba(${channels}, ${alpha})`;
}

/** The same colour as `#rrggbb`, for libraries that accept nothing else. */
export function cssHex(name: string): string {
  if (typeof window === "undefined") return "#000000";
  const channels = getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim().split(/\s+/);
  return `#${channels.map((c) => Number(c).toString(16).padStart(2, "0")).join("")}`;
}
