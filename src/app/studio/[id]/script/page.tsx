import { notFound } from "next/navigation";

import { getProductionStudioAction, listScriptSegmentsAction } from "@/app/studio/actions";
import { ScriptSegmentEditor } from "@/components/studio/script-segment-editor";

export default async function StudioScriptPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const production = await getProductionStudioAction(id);
  if (!production) notFound();

  const segments = await listScriptSegmentsAction(id);

  return <ScriptSegmentEditor productionId={id} initialSegments={segments} />;
}
