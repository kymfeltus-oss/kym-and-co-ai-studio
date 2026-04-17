import { notFound } from "next/navigation";

import { getProductionStudioAction, listActorsForStudioAction } from "@/app/studio/actions";
import { TalentGallery } from "@/components/studio/talent-gallery";

export default async function StudioRosterPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const production = await getProductionStudioAction(id);
  if (!production) notFound();

  const actors = await listActorsForStudioAction();

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-sm font-semibold text-neutral-200">Agency talent</h2>
        <p className="mt-1 text-xs text-neutral-500">
          Review roster identities. Model seed and voice ID are fixed at creation. Assign actors to scenes from the
          Continuity tab.
        </p>
      </div>
      <TalentGallery actors={actors} />
    </div>
  );
}
