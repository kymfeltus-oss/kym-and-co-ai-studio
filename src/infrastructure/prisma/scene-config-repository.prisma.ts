import { createPrismaStudioRepository } from "@lib/persistence/prisma-studio-repo";
import type { SceneConfigRepository, SceneWithActor } from "@/ports/scene-config-repository";

export function createPrismaSceneConfigRepository(): SceneConfigRepository {
  const studio = createPrismaStudioRepository();
  return {
    upsertScene: (input) =>
      studio.upsertScene({
        productionId: input.productionId,
        sceneNumber: input.sceneNumber,
        actorId: input.actorId,
        lightingPreset: input.lightingPreset,
        cameraAngle: input.cameraAngle,
      }),
    listWithActorsForProduction: (productionId): Promise<SceneWithActor[]> =>
      studio.listScenesWithActorsForProduction(productionId),
  };
}
