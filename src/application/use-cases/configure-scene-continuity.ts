import { configureSceneContinuity as configure } from "@lib/use-cases/continuity";
import { createOwnerContext } from "@lib/config/identity";
import { createPrismaStudioRepository } from "@lib/persistence/prisma-studio-repo";
import { createPrismaActorRepository } from "@/infrastructure/prisma/actor-repository.prisma";
import type { Result } from "@/lib/application/result";
import type { SceneConfig } from "@lib/domain/production-models";
import type { CameraAngle, LightingPreset } from "@lib/domain/continuity-presets";

export interface ConfigureSceneContinuityInput {
  productionId: string;
  sceneNumber: number;
  actorId: string;
  lightingPreset: LightingPreset;
  cameraAngle: CameraAngle;
}

export async function configureSceneContinuity(input: ConfigureSceneContinuityInput): Promise<Result<SceneConfig>> {
  return configure(
    {
      studio: createPrismaStudioRepository(),
      actors: createPrismaActorRepository(),
      owner: createOwnerContext(),
    },
    input,
  );
}
