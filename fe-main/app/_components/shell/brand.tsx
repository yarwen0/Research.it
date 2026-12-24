import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

/** The mark on its paper label, and the name, as on a notebook's cover. */
export function Brand({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("group flex items-center gap-2.5 rounded-md", className)}>
      <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-[5px] bg-white shadow-sheet">
        <Image src="/logo.png" alt="" width={51} height={32} className="h-8 w-auto max-w-none" priority />
      </span>
      <span className="condensed text-[1.0625rem] font-bold tracking-tight">
        Research<span className="text-rail-ink-2 group-hover:text-rail-ink">.it</span>
      </span>
    </Link>
  );
}
