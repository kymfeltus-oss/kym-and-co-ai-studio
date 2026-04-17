import { notFound } from "next/navigation";

import {
  getProductionStudioAction,
  listActorsForStudioAction,
  listScenesAction,
} from "@/app/studio/actions";
import { ContinuityConsole } from "@/components/studio/continuity-console";

export default async function StudioContinuityPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [production, actors, scenes] = await Promise.all([
    getProductionStudioAction(id),
    listActorsForStudioAction(),
    listScenesAction(id),
  ]);
  if (!production) notFound();

  return (
    <ContinuityConsole productionId={id} aspectRatio={production.aspectRatio} actors={actors} scenes={scenes} />
  );
}
