"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { createProductionAction } from "@/app/studio/actions";

type AspectRatio = "9:16" | "16:9" | "1:1";

const ASPECT_OPTIONS: { value: AspectRatio; label: string }[] = [
  { value: "9:16", label: "9:16 — Shorts" },
  { value: "16:9", label: "16:9 — Widescreen" },
  { value: "1:1", label: "1:1 — Square" },
];

export function NewProductionForm() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      className="space-y-4 rounded-xl border border-neutral-800 bg-neutral-900/50 p-4 sm:p-5"
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        const formData = new FormData(e.currentTarget);
        startTransition(async () => {
          const res = await createProductionAction(formData);
          if (!res.success) setError(res.message);
          else router.push(`/studio/${res.productionId}`);
        });
      }}
    >
      <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-400">New project</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className="mb-1 block text-xs text-neutral-400">Title</span>
          <input
            name="title"
            required
            minLength={1}
            placeholder="Working title"
            className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2.5 text-sm text-neutral-100 placeholder:text-neutral-600 focus:border-amber-500/50 focus:outline-none focus:ring-1 focus:ring-amber-500/40"
          />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1 block text-xs text-neutral-400">Aspect ratio</span>
          <select
            name="aspect_ratio"
            required
            defaultValue="9:16"
            className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2.5 text-sm text-neutral-100 focus:border-amber-500/50 focus:outline-none focus:ring-1 focus:ring-amber-500/40"
          >
            {ASPECT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <p className="mt-1 text-[11px] text-neutral-500">
            9:16 is tuned for vertical Shorts and on-the-go editing. 16:9 suits widescreen films.
          </p>
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1 block text-xs text-neutral-400">Production format</span>
          <select
            name="kind"
            required
            defaultValue="short_vertical"
            className="w-full rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2.5 text-sm text-neutral-100 focus:border-amber-500/50 focus:outline-none focus:ring-1 focus:ring-amber-500/40"
          >
            <option value="short_vertical">Short vertical</option>
            <option value="widescreen_film">Widescreen film</option>
            <option value="square_ad">Square ad</option>
          </select>
        </label>
      </div>
      {error ? <p className="text-sm text-red-400">{error}</p> : null}
      <button
        type="submit"
        disabled={pending}
        className="min-h-[44px] w-full rounded-lg bg-amber-500/90 px-4 py-2.5 text-sm font-semibold text-neutral-950 transition hover:bg-amber-400 disabled:opacity-50 sm:w-auto"
      >
        {pending ? "Creating…" : "Create project"}
      </button>
    </form>
  );
}
