import type { AIActor } from "@lib/domain/models";
import type { SceneConfig } from "@lib/domain/production-models";
import type { CameraAngle, LightingPreset } from "@lib/domain/continuity-presets";

export interface SceneWithActor {
  readonly scene: SceneConfig;
  readonly actor: AIActor;
}

export interface SceneConfigRepository {
  upsertScene(input: {
    productionId: string;
    sceneNumber: number;
    actorId: string;
    lightingPreset: LightingPreset;
    cameraAngle: CameraAngle;
  }): Promise<SceneConfig>;
  listWithActorsForProduction(productionId: string): Promise<SceneWithActor[]>;
}
