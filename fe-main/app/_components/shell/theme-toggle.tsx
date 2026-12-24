"use client";

import { Moon, Sun } from "lucide-react";
import { useIsDark } from "@/lib/hooks";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const dark = useIsDark();

  const toggle = () => {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      // Private mode: the choice lasts for this page only.
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark === null ? "Switch theme" : dark ? "Switch to the light theme" : "Switch to the dark theme"}
      className={cn(
        "grid h-8 w-8 place-items-center rounded-md text-rail-ink-2 transition-colors hover:bg-rail-line hover:text-rail-ink",
        className,
      )}
    >
      {dark ? <Sun className="h-4 w-4" aria-hidden /> : <Moon className="h-4 w-4" aria-hidden />}
    </button>
  );
}
