import { Clapperboard } from "lucide-react";
import Link from "next/link";

import { MANAGER_HANDLE } from "@lib/domain/models";

export function StudioNav() {
  return (
    <header className="sticky top-0 z-40 border-b border-neutral-800/80 bg-neutral-950/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link
          href="/studio"
          className="flex min-h-[44px] min-w-[44px] items-center gap-2 font-semibold tracking-tight text-neutral-50"
        >
          <Clapperboard className="h-6 w-6 shrink-0 text-amber-400/90" aria-hidden />
          <span className="text-sm sm:text-base">Studio</span>
        </Link>
        <div className="flex max-w-[min(100%,14rem)] flex-col items-end text-right sm:max-w-none sm:flex-row sm:items-center sm:gap-3">
          <span className="text-[10px] font-medium uppercase tracking-wider text-neutral-500 sm:text-xs">
            Managing authority
          </span>
          <span
            className="truncate rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-100"
            title={MANAGER_HANDLE}
          >
            {MANAGER_HANDLE}
          </span>
        </div>
      </div>
    </header>
  );
}
