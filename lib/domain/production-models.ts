/**
 * Production studio aggregates: script timeline + scene continuity (Shorts / Film).
 */

import type { ManagerHandle } from "../config/identity";
import type { AspectRatio, ProductionKind } from "./models";
import type { CameraAngle, LightingPreset } from "./continuity-presets";

/** Creator-authored line read for performance (keep phrasing neutral and professional). */
export type ScriptEmotion = string;

/** Ordered line in a script; emotion is creator-authored (e.g. "High Energy", "Dramatic"). */
export interface ScriptSegment {
  readonly id: string;
  readonly productionId: string;
  sequenceNumber: number;
  dialogue: string;
  emotion: ScriptEmotion;
  lipSyncCue: string | null;
  readonly createdAt: string;
}

/** Scene slot with lighting/camera bound to a roster actor (continuity enforced via actor join). */
export interface SceneConfig {
  readonly id: string;
  readonly productionId: string;
  readonly actorId: string;
  sceneNumber: number;
  lightingPreset: LightingPreset;
  cameraAngle: CameraAngle;
  readonly createdAt: string;
  readonly updatedAt: string;
}

/** Aggregated continuity snapshot for generation (immutable actor anchors). */
export interface ProductionContinuityPlan {
  readonly productionId: string;
  readonly aspectRatio: AspectRatio;
  readonly kind: ProductionKind;
  readonly owner: { readonly managerHandle: ManagerHandle };
  readonly scenes: readonly SceneContinuitySlice[];
  readonly scriptSegments: readonly ScriptSegmentSlice[];
}

export interface SceneContinuitySlice {
  readonly sceneNumber: number;
  readonly lightingPreset: LightingPreset;
  readonly cameraAngle: CameraAngle;
  /** Read-only continuity: identity + generative anchors from the roster row (never mutated by scene setup). */
  readonly actorContinuity: {
    readonly actorId: string;
    readonly actorName: string;
    readonly modelSeed: number;
    readonly voiceId: string;
  };
}

export interface ScriptSegmentSlice {
  readonly sequenceNumber: number;
  readonly dialogue: string;
  readonly emotion: ScriptEmotion;
  readonly lipSyncCue: string | null;
}
