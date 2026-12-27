"use client";

import { Menu, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Brand } from "./brand";
import { Sidebar } from "./sidebar";

/**
 * Every page's frame: the sidebar on the left on wide screens, a top bar
 * with the sidebar in a drawer on narrow ones.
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
    <div className="min-h-dvh lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <a
        href="#main"
        className="sr-only z-[60] rounded-lg bg-accent px-3 py-2 text-sm font-medium text-on-accent focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Skip to content
      </a>

      <aside className="sticky top-0 hidden h-dvh border-r border-line bg-sidebar lg:block">
        <Sidebar activeRunId={activeRunId} activeReviewId={activeReviewId} />
      </aside>

      <header className="sticky top-0 z-40 flex h-14 items-center gap-2 border-b border-line bg-sidebar/95 px-3 backdrop-blur lg:hidden">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <button
              type="button"
              aria-label="Open runs and reviews"
              className="grid h-9 w-9 place-items-center rounded-lg text-ink-2 hover:bg-ink/[0.06]"
            >
              <Menu className="h-5 w-5" aria-hidden />
            </button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[17.5rem] border-line bg-sidebar p-0 text-ink">
            <SheetTitle className="sr-only">Runs and reviews</SheetTitle>
            <Sidebar activeRunId={activeRunId} activeReviewId={activeReviewId} onNavigate={() => setOpen(false)} />
          </SheetContent>
        </Sheet>
        <Brand />
        <Link
          href="/"
          aria-label="New run"
          className="ml-auto grid h-9 w-9 place-items-center rounded-lg border border-line-strong bg-canvas text-accent"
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
