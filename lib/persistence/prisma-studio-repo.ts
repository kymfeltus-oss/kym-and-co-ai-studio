/**
 * Prisma data access for ScriptSegment and SceneConfig (studio engine).
 */

import { prisma } from "@/lib/prisma";

import { STUDIO_CONFIG } from "../config/identity";
import { prismaAspectRatioToDisplay } from "../prisma/aspect-ratio-map";
import { prismaTalentTierToDomain } from "../prisma/talent-tier-map";
import type { AIActor, Production, ProductionKind } from "../domain/models";
import { MANAGER_HANDLE } from "../domain/models";
import { assertPerformanceStyle, toModelSeed, toVoiceId } from "../domain/validation";
import type { CameraAngle, LightingPreset } from "../domain/continuity-presets";
import { requireCameraAngle, requireLightingPreset } from "../domain/continuity-presets";
import type { SceneConfig, ScriptSegment } from "../domain/production-models";
import type { AiActor as PrismaActorRow, Production as PrismaProductionRow } from "@prisma/client";

function assertKind(value: string): ProductionKind {
  if (value === "short_vertical" || value === "widescreen_film" || value === "square_ad") {
    return value;
  }
  throw new Error("Invalid production kind");
}

function mapProductionRow(row: PrismaProductionRow): Production {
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

function mapScriptRow(row: {
  id: string;
  productionId: string;
  sequenceNumber: number;
  dialogue: string;
  emotion: string;
  lipSyncCue: string | null;
  createdAt: Date;
}): ScriptSegment {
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

function mapSceneRow(row: {
  id: string;
  productionId: string;
  actorId: string;
  sceneNumber: number;
  lightingPreset: string;
  cameraAngle: string;
  createdAt: Date;
  updatedAt: Date;
}): SceneConfig {
  return {
    id: row.id,
    productionId: row.productionId,
    actorId: row.actorId,
    sceneNumber: row.sceneNumber,
    lightingPreset: requireLightingPreset(row.lightingPreset),
    cameraAngle: requireCameraAngle(row.cameraAngle),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export interface PrismaStudioRepository {
  findProductionById(id: string): Promise<Production | null>;
  listScriptSegmentsOrdered(productionId: string): Promise<ScriptSegment[]>;
  createScriptSegmentNext(input: {
    productionId: string;
    dialogue: string;
    emotion: string;
    lipSyncCue: string | null;
  }): Promise<ScriptSegment>;
  replaceScriptSegmentOrder(productionId: string, orderedSegmentIds: string[]): Promise<void>;
  upsertScene(input: {
    productionId: string;
    sceneNumber: number;
    actorId: string;
    lightingPreset: LightingPreset;
    cameraAngle: CameraAngle;
  }): Promise<SceneConfig>;
  listScenesWithActorsForProduction(productionId: string): Promise<
    Array<{ scene: SceneConfig; actor: AIActor }>
  >;
}

function mapActorRow(row: PrismaActorRow): AIActor {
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

export function createPrismaStudioRepository(): PrismaStudioRepository {
  return {
    async findProductionById(id: string): Promise<Production | null> {
      const row = await prisma.production.findUnique({ where: { id } });
      return row ? mapProductionRow(row) : null;
    },

    async listScriptSegmentsOrdered(productionId: string): Promise<ScriptSegment[]> {
      const rows = await prisma.scriptSegment.findMany({
        where: { productionId },
        orderBy: { sequenceNumber: "asc" },
      });
      return rows.map(mapScriptRow);
    },

    async createScriptSegmentNext(input: {
      productionId: string;
      dialogue: string;
      emotion: string;
      lipSyncCue: string | null;
    }): Promise<ScriptSegment> {
      return prisma.$transaction(async (tx) => {
        const agg = await tx.scriptSegment.aggregate({
          where: { productionId: input.productionId },
          _max: { sequenceNumber: true },
        });
        const next = (agg._max.sequenceNumber ?? 0) + 1;
        const row = await tx.scriptSegment.create({
          data: {
            productionId: input.productionId,
            sequenceNumber: next,
            dialogue: input.dialogue,
            emotion: input.emotion,
            lipSyncCue: input.lipSyncCue,
          },
        });
        return mapScriptRow(row);
      });
    },

    async replaceScriptSegmentOrder(productionId: string, orderedSegmentIds: string[]): Promise<void> {
      await prisma.$transaction(async (tx) => {
        const existing = await tx.scriptSegment.findMany({ where: { productionId } });
        if (existing.length !== orderedSegmentIds.length) {
          throw new Error("Segment count mismatch for reorder");
        }
        const idSet = new Set(existing.map((e) => e.id));
        for (const id of orderedSegmentIds) {
          if (!idSet.has(id)) {
            throw new Error("Unknown segment id in reorder list");
          }
        }
        if (new Set(orderedSegmentIds).size !== orderedSegmentIds.length) {
          throw new Error("Duplicate segment id in reorder list");
        }
        let seq = 1;
        for (const segmentId of orderedSegmentIds) {
          await tx.scriptSegment.update({
            where: { id: segmentId },
            data: { sequenceNumber: seq },
          });
          seq += 1;
        }
      });
    },

    async upsertScene(input: {
      productionId: string;
      sceneNumber: number;
      actorId: string;
      lightingPreset: LightingPreset;
      cameraAngle: CameraAngle;
    }): Promise<SceneConfig> {
      const row = await prisma.sceneConfig.upsert({
        where: {
          productionId_sceneNumber_actorId: {
            productionId: input.productionId,
            sceneNumber: input.sceneNumber,
            actorId: input.actorId,
          },
        },
        create: {
          productionId: input.productionId,
          sceneNumber: input.sceneNumber,
          actorId: input.actorId,
          lightingPreset: input.lightingPreset,
          cameraAngle: input.cameraAngle,
        },
        update: {
          lightingPreset: input.lightingPreset,
          cameraAngle: input.cameraAngle,
        },
      });
      return mapSceneRow(row);
    },

    async listScenesWithActorsForProduction(productionId: string): Promise<
      Array<{ scene: SceneConfig; actor: AIActor }>
    > {
      const rows = await prisma.sceneConfig.findMany({
        where: { productionId },
        include: { actor: true },
        orderBy: { sceneNumber: "asc" },
      });
      return rows.map((r) => ({
        scene: mapSceneRow(r),
        actor: mapActorRow(r.actor),
      }));
    },
  };
}
