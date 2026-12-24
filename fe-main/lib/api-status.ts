"use client";

import { useSyncExternalStore } from "react";
import { checkHealth } from "./api";

/**
 * Whether the API is up, shared by every part of the page that shows it.
 *
 * The free host sleeps an idle API and takes about a minute to boot it, so a
 * health check that has not answered after a couple of seconds means "waking",
 * not "down". Checking starts with the first subscriber and the check itself
 * wakes the API.
 */
export type ApiStatus = "checking" | "waking" | "awake" | "unreachable";

const WAKING_AFTER_MS = 2000;
const RETRY_AFTER_MS = 15000;

let status: ApiStatus = "checking";
let started = false;
const listeners = new Set<() => void>();

function set(next: ApiStatus) {
  if (next === status) return;
  status = next;
  listeners.forEach((listener) => listener());
}

async function poll() {
  const slow = setTimeout(() => {
    if (status !== "awake") set("waking");
  }, WAKING_AFTER_MS);
  const ok = await checkHealth();
  clearTimeout(slow);
  if (ok) {
    set("awake");
  } else {
    set("unreachable");
    setTimeout(poll, RETRY_AFTER_MS);
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!started) {
    started = true;
    void poll();
  }
  return () => listeners.delete(listener);
}

export function useApiStatus(): ApiStatus {
  return useSyncExternalStore(
    subscribe,
    () => status,
    () => "checking",
  );
}
