"use client";

import { useSyncExternalStore } from "react";
import { STORAGE_KEY, subscribeToResponses, type ResearchResponse } from "./response-store";

let cachedRaw: string | null | undefined;
let cached: ResearchResponse[] = [];

// useSyncExternalStore needs the same array back until the stored runs change,
// so the parse is cached against the raw string.
function snapshot(): ResearchResponse[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    raw = null;
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      cached = raw ? JSON.parse(raw) : [];
    } catch {
      cached = [];
    }
  }
  return cached;
}

/** The runs saved in this browser, newest first; null until hydrated. */
export function useStoredResponses(): ResearchResponse[] | null {
  return useSyncExternalStore<ResearchResponse[] | null>(subscribeToResponses, snapshot, () => null);
}
