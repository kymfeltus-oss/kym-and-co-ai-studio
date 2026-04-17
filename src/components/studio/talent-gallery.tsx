"use client";

import { Lock } from "lucide-react";

import type { StudioActorCard } from "@/app/studio/actions";

export function TalentGallery({ actors }: { actors: StudioActorCard[] }) {
  if (actors.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-neutral-700 bg-neutral-900/40 p-8 text-center text-sm text-neutral-500">
        No talent in the roster yet. Seed your database with agency actors to preview cards here.
      </div>
    );
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {actors.map((a) => (
        <li
          key={a.id}
          className="flex flex-col rounded-xl border border-neutral-800 bg-neutral-900/60 p-4 shadow-sm transition hover:border-neutral-700"
        >
          <div className="mb-3 flex items-start justify-between gap-2">
            <div>
              <h3 className="font-semibold text-neutral-50">{a.name}</h3>
              <p className="mt-0.5 text-xs text-neutral-500">
                {a.tierLabel} · {a.performanceStyle}
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-200">
              <Lock className="h-3 w-3" aria-hidden />
              Locked identity
            </span>
          </div>
          <dl className="mt-auto space-y-2 border-t border-neutral-800/80 pt-3 text-xs">
            <div>
              <dt className="text-neutral-500">Model seed</dt>
              <dd className="font-mono text-neutral-200">{a.model_seed}</dd>
            </div>
            <div>
              <dt className="text-neutral-500">Voice ID</dt>
              <dd className="break-all font-mono text-neutral-200">{a.voice_id}</dd>
            </div>
          </dl>
        </li>
      ))}
    </ul>
  );
}
