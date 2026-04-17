import type { ReactNode } from "react";
import { notFound } from "next/navigation";

import { getProductionStudioAction } from "@/app/studio/actions";
import { ProductionTabs } from "@/components/studio/production-tabs";

export default async function StudioProductionLayout({
  children,
  params,
}: Readonly<{
  children: ReactNode;
  params: Promise<{ id: string }>;
}>) {
  const { id } = await params;
  const production = await getProductionStudioAction(id);
  if (!production) notFound();

  return (
    <div>
      <div className="mb-2 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <div>
          <h1 className="text-lg font-semibold text-neutral-50 sm:text-xl">{production.title}</h1>
          <p className="text-xs text-neutral-500">
            {production.aspectRatio} · {production.kind.replace(/_/g, " ")}
          </p>
        </div>
      </div>
      <ProductionTabs productionId={id} />
      {children}
    </div>
  );
}
