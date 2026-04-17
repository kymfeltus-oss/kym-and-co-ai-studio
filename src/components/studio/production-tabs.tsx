"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clapperboard, FileText, Users } from "lucide-react";

const tabs = (id: string) =>
  [
    { href: `/studio/${id}`, label: "Continuity", icon: Clapperboard },
    { href: `/studio/${id}/script`, label: "Script", icon: FileText },
    { href: `/studio/${id}/roster`, label: "Roster", icon: Users },
  ] as const;

export function ProductionTabs({ productionId }: { productionId: string }) {
  const pathname = usePathname();
  const items = tabs(productionId);

  return (
    <nav
      className="mb-6 flex gap-1 overflow-x-auto rounded-xl border border-neutral-800 bg-neutral-900/40 p-1 sm:gap-2"
      aria-label="Production sections"
    >
      {items.map(({ href, label, icon: Icon }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            className={`flex min-h-[44px] min-w-[44px] flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition sm:flex-row sm:justify-center ${
              active
                ? "bg-amber-500/15 text-amber-100 ring-1 ring-amber-500/30"
                : "text-neutral-400 hover:bg-neutral-800/80 hover:text-neutral-100"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden />
            <span className="whitespace-nowrap">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
