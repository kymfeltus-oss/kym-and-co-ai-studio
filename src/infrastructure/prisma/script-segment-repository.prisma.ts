import { createPrismaStudioRepository } from "@lib/persistence/prisma-studio-repo";
import type { ScriptSegmentRepository } from "@/ports/script-segment-repository";

export function createPrismaScriptSegmentRepository(): ScriptSegmentRepository {
  const studio = createPrismaStudioRepository();
  return {
    listByProductionOrdered: (productionId) => studio.listScriptSegmentsOrdered(productionId),
    createNextInSequence: (input) => studio.createScriptSegmentNext(input),
    replaceSequenceOrder: (productionId, orderedSegmentIds) =>
      studio.replaceScriptSegmentOrder(productionId, orderedSegmentIds),
  };
}
