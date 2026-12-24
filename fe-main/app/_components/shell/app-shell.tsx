"use client";

import { Menu, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Brand } from "./brand";
import { Rail } from "./rail";

/**
 * Every page's frame: the ink rail on the left on wide screens, a top bar
 * with the rail in a drawer on narrow ones.
 */
export function AppShell({
  children,
  activeRunId,
  activeReviewId,
}: {
  children: React.ReactNode;
  activeRunId?: string;
  activeReviewId?: string | null;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)]">
      <a
        href="#main"
        className="sr-only z-[60] rounded-md bg-ink px-3 py-2 text-sm font-semibold text-sheet focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Skip to content
      </a>

      <aside className="sticky top-0 hidden h-dvh bg-rail text-rail-ink lg:block">
        <Rail activeRunId={activeRunId} activeReviewId={activeReviewId} />
      </aside>

      <header className="sticky top-0 z-40 flex h-14 items-center gap-2 bg-rail px-3 text-rail-ink lg:hidden">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <button
              type="button"
              aria-label="Open the notebook"
              className="grid h-9 w-9 place-items-center rounded-md hover:bg-rail-line"
            >
              <Menu className="h-5 w-5" aria-hidden />
            </button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[17.5rem] border-rail-line bg-rail p-0 text-rail-ink">
            <SheetTitle className="sr-only">Notebook</SheetTitle>
            <Rail activeRunId={activeRunId} activeReviewId={activeReviewId} onNavigate={() => setOpen(false)} />
          </SheetContent>
        </Sheet>
        <Brand />
        <Link
          href="/"
          aria-label="New run"
          className="ml-auto grid h-9 w-9 place-items-center rounded-md bg-paper text-ink"
        >
          <Plus className="h-4 w-4" aria-hidden />
        </Link>
      </header>

      <main id="main" className="min-w-0">
        {children}
      </main>
    </div>
  );
}
