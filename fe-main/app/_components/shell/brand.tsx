import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * The mark: a triangle of linked papers around a peak, the open problem the
 * run is looking for. Drawn flat so it sits in the interface's own colours.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={cn("h-6 w-6 shrink-0", className)}>
      <path d="M11.5 3.5 4 19.5h16L11.5 3.5Z" fill="rgb(var(--accent-soft))" stroke="rgb(var(--ink))" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="m7.6 17.2 3.3-4.6 2.2 2.6 1.4-1.4 2.6 3.4H7.6Z" fill="rgb(var(--accent))" />
      <g fill="rgb(var(--canvas))" stroke="rgb(var(--ink))" strokeWidth="1.5">
        <circle cx="11.5" cy="3.6" r="2.1" />
        <circle cx="14.6" cy="10.1" r="1.7" />
        <circle cx="4.2" cy="19.4" r="2.1" />
        <circle cx="19.8" cy="19.4" r="2.1" />
      </g>
    </svg>
  );
}

/** The mark and the name. */
export function Brand({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("group flex items-center gap-2 rounded-md", className)}>
      <BrandMark />
      <span className="text-[1.0625rem] font-semibold tracking-tight text-ink">
        Research<span className="text-ink-3 transition-colors group-hover:text-accent">.it</span>
      </span>
    </Link>
  );
}
