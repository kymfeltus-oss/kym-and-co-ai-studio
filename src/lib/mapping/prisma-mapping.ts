/**
 * Central Prisma ↔ domain mapping. All translation rules for persistence live here.
 */

import type {
  AiActor as PrismaActor,
  Production as PrismaProduction,
  SceneConfig as PrismaScene,
  ScriptSegment as PrismaScript,
} from "@prisma/client";

import { STUDIO_CONFIG } from "@lib/config/identity";
import { requireCameraAngle, requireLightingPreset } from "@lib/domain/continuity-presets";
import { prismaAspectRatioToDisplay } from "@lib/prisma/aspect-ratio-map";
import { prismaTalentTierToDomain } from "@lib/prisma/talent-tier-map";
import type { SceneConfig, ScriptSegment } from "@lib/domain/production-models";
import type { AIActor, Production, ProductionKind } from "@lib/domain/models";
import { MANAGER_HANDLE } from "@lib/domain/models";
import { assertPerformanceStyle, toModelSeed, toVoiceId } from "@lib/domain/validation";

function assertKind(value: string): ProductionKind {
  if (value === "short_vertical" || value === "widescreen_film" || value === "square_ad") {
    return value;
  }
  throw new Error("Invalid production kind");
}

export function mapPrismaActorToDomain(row: PrismaActor): AIActor {
  if (row.managedBy !== STUDIO_CONFIG.OWNER_IDENTITY) {
    throw new Error("Actor outside owner scope");
  }
  return {
    id: row.id,
    name: row.name,
    tier: prismaTalentTierToDomain(row.tier),
    model_seed: toModelSeed(row.modelSeed),
    voice_id: toVoiceId(row.voiceId),
    performance_style: assertPerformanceStyle(row.performanceStyle),
    bio: row.bio,
    manager_handle: MANAGER_HANDLE,
    created_at: row.createdAt.toISOString(),
    updated_at: row.updatedAt.toISOString(),
  };
}

export function mapPrismaProductionToDomain(row: PrismaProduction): Production {
  if (row.ownerHandle !== STUDIO_CONFIG.OWNER_IDENTITY) {
    throw new Error("Production outside owner scope");
  }
  return {
    id: row.id,
    title: row.title,
    aspect_ratio: prismaAspectRatioToDisplay(row.aspectRatio),
    kind: assertKind(row.kind),
    owner_handle: MANAGER_HANDLE,
    created_at: row.createdAt.toISOString(),
    updated_at: row.updatedAt.toISOString(),
  };
}

export function mapPrismaScriptSegmentToDomain(row: PrismaScript): ScriptSegment {
  return {
    id: row.id,
    productionId: row.productionId,
    sequenceNumber: row.sequenceNumber,
    dialogue: row.dialogue,
    emotion: row.emotion,
    lipSyncCue: row.lipSyncCue,
    createdAt: row.createdAt.toISOString(),
  };
}

export function mapPrismaSceneConfigToDomain(row: PrismaScene): SceneConfig {
  return {
    id: row.id,
    productionId: row.productionId,
    sceneNumber: row.sceneNumber,
    actorId: row.actorId,
    lightingPreset: requireLightingPreset(row.lightingPreset),
    cameraAngle: requireCameraAngle(row.cameraAngle),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}
