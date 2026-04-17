import Link from "next/link";
import { Film } from "lucide-react";

import { listProductionsAction } from "@/app/studio/actions";
import { NewProductionForm } from "@/components/studio/new-production-form";

export default async function StudioDashboardPage() {
  const productions = await listProductionsAction();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-neutral-50 sm:text-2xl">Production dashboard</h1>
        <p className="mt-1 max-w-2xl text-sm text-neutral-500">
          Create and open projects. Continuity, script, and roster tools stay under each production.
        </p>
      </div>

      <NewProductionForm />

      <section>
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-neutral-500">Projects</h2>
        {productions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-neutral-700 bg-neutral-900/30 px-4 py-10 text-center">
            <Film className="mx-auto h-10 w-10 text-neutral-600" aria-hidden />
            <p className="mt-3 text-sm text-neutral-500">No projects yet. Create one above.</p>
          </div>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {productions.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/studio/${p.id}`}
                  className="flex min-h-[44px] flex-col justify-center rounded-xl border border-neutral-800 bg-neutral-900/50 p-4 transition hover:border-amber-500/30 hover:bg-neutral-900"
                >
                  <span className="font-medium text-neutral-100">{p.title}</span>
                  <span className="mt-1 text-xs text-neutral-500">
                    {p.aspectRatio} · {p.kind.replace(/_/g, " ")}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="text-center text-[11px] text-neutral-600">
        Production tools follow <span className="text-neutral-500">Kym & Co.</span> agency standards.
      </p>
    </div>
  );
}
