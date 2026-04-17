import { ApplicationFailure } from "@/lib/application/application-failure";
import { fail, ok, type Result } from "@/lib/application/result";

import { createOwnerContext } from "../config/identity";
import type { PrismaStudioRepository } from "../persistence/prisma-studio-repo";
import type { ActorRepository } from "@/ports/actor-repository";
import type { OwnerContext } from "../config/identity";
import type { ProductionContinuityPlan, SceneConfig } from "../domain/production-models";
import { validateCameraForAspectRatio } from "@/lib/validation/scene-aspect-policy";

export interface ContinuityEngineDeps {
  readonly owner: OwnerContext;
  readonly actors: ActorRepository;
  readonly studio: PrismaStudioRepository;
}

/**
 * Binds an actor to lighting/camera for a scene slot. Does not mutate model_seed or voice_id (actor row unchanged).
 */
export async function configureSceneContinuity(
  deps: ContinuityEngineDeps,
  input: {
    productionId: string;
    sceneNumber: number;
    actorId: string;
    lightingPreset: SceneConfig["lightingPreset"];
    cameraAngle: SceneConfig["cameraAngle"];
  },
): Promise<Result<SceneConfig>> {
  const production = await deps.studio.findProductionById(input.productionId);
  if (!production) {
    return fail(new ApplicationFailure("not_found", "production not found"));
  }

  const cameraCheck = validateCameraForAspectRatio(production.aspect_ratio, input.cameraAngle);
  if (!cameraCheck.ok) {
    return fail<SceneConfig>(cameraCheck.error);
  }

  const actor = await deps.actors.findByIdForOwner(input.actorId, deps.owner);
  if (!actor) {
    return fail(new ApplicationFailure("policy", "actor not found for owner scope"));
  }

  const scene = await deps.studio.upsertScene({
    productionId: input.productionId,
    sceneNumber: input.sceneNumber,
    actorId: input.actorId,
    lightingPreset: input.lightingPreset,
    cameraAngle: input.cameraAngle,
  });

  return ok(scene);
}

/**
 * Continuity plan: production + scenes with immutable model_seed / voice_id + ordered script lines.
 */
export async function getProductionContinuityPlan(
  deps: Pick<ContinuityEngineDeps, "studio">,
  productionId: string,
): Promise<Result<ProductionContinuityPlan>> {
  const production = await deps.studio.findProductionById(productionId);
  if (!production) {
    return fail(new ApplicationFailure("not_found", "production not found"));
  }

  const owner = createOwnerContext();
  const scenesWithActors = await deps.studio.listScenesWithActorsForProduction(productionId);
  const scripts = await deps.studio.listScriptSegmentsOrdered(productionId);

  const plan: ProductionContinuityPlan = {
    productionId: production.id,
    aspectRatio: production.aspect_ratio,
    kind: production.kind,
    owner: { managerHandle: owner.managerHandle },
    scenes: scenesWithActors.map((row) => ({
      sceneNumber: row.scene.sceneNumber,
      lightingPreset: row.scene.lightingPreset,
      cameraAngle: row.scene.cameraAngle,
      actorContinuity: {
        actorId: row.actor.id,
        actorName: row.actor.name,
        modelSeed: row.actor.model_seed,
        voiceId: row.actor.voice_id,
      },
    })),
    scriptSegments: scripts.map((s) => ({
      sequenceNumber: s.sequenceNumber,
      dialogue: s.dialogue,
      emotion: s.emotion,
      lipSyncCue: s.lipSyncCue,
    })),
  };

  return ok(plan);
}
