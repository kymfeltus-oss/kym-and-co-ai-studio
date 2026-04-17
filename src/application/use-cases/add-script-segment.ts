import { addScriptSegmentToProduction as addScript } from "@lib/use-cases/script";
import { createPrismaStudioRepository } from "@lib/persistence/prisma-studio-repo";
import type { Result } from "@/lib/application/result";
import type { ScriptSegment } from "@lib/domain/production-models";

export interface AddScriptSegmentInput {
  productionId: string;
  dialogue: string;
  emotion: string;
  lipSyncCue?: string | null;
}

export async function addScriptSegmentToProduction(input: AddScriptSegmentInput): Promise<Result<ScriptSegment>> {
  const studio = createPrismaStudioRepository();
  return addScript({ studio }, { ...input, lipSyncCue: input.lipSyncCue ?? null });
}
