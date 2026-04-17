import { ApplicationFailure } from "@/lib/application/application-failure";
import { fail, ok, type Result } from "@/lib/application/result";

import type { PrismaStudioRepository } from "../persistence/prisma-studio-repo";
import type { ScriptSegment } from "../domain/production-models";

export interface ScriptEngineDeps {
  readonly studio: PrismaStudioRepository;
}

/**
 * Appends the next script line in sequence (deterministic sequenceNumber via repository).
 */
export async function addScriptSegmentToProduction(
  deps: ScriptEngineDeps,
  input: {
    productionId: string;
    dialogue: string;
    emotion: string;
    lipSyncCue: string | null;
  },
): Promise<Result<ScriptSegment>> {
  const production = await deps.studio.findProductionById(input.productionId);
  if (!production) {
    return fail(new ApplicationFailure("not_found", "production not found"));
  }

  try {
    const created = await deps.studio.createScriptSegmentNext({
      productionId: input.productionId,
      dialogue: input.dialogue,
      emotion: input.emotion,
      lipSyncCue: input.lipSyncCue,
    });
    return ok(created);
  } catch (e) {
    const message = e instanceof Error ? e.message : "create script segment failed";
    return fail(new ApplicationFailure("invariant", message));
  }
}

/**
 * Reorders segments in a single transaction: sequence numbers become 1..n in list order (deterministic).
 */
export async function reorderScriptSegments(
  deps: ScriptEngineDeps,
  input: { productionId: string; orderedSegmentIds: string[] },
): Promise<Result<null>> {
  const production = await deps.studio.findProductionById(input.productionId);
  if (!production) {
    return fail(new ApplicationFailure("not_found", "production not found"));
  }

  try {
    await deps.studio.replaceScriptSegmentOrder(input.productionId, input.orderedSegmentIds);
    return ok(null);
  } catch (e) {
    const message = e instanceof Error ? e.message : "reorder failed";
    return fail(new ApplicationFailure("validation", message));
  }
}
