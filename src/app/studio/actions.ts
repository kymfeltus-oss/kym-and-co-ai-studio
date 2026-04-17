"use server";

import { revalidatePath } from "next/cache";

import { createPrismaActorRepository } from "@/infrastructure/prisma/actor-repository.prisma";
import { prisma } from "@/lib/prisma";
import { ApplicationFailure } from "@/lib/application/application-failure";
import { createOwnerContext } from "@lib/config/identity";
import { STUDIO_CONFIG } from "@lib/config/identity";
import { MANAGER_HANDLE } from "@lib/domain/models";
import type { AspectRatio, ProductionKind } from "@lib/domain/models";
import type { CameraAngle, LightingPreset } from "@lib/domain/continuity-presets";
import { createPrismaStudioRepository } from "@lib/persistence/prisma-studio-repo";
import { displayRatioToPrisma, prismaAspectRatioToDisplay } from "@lib/prisma/aspect-ratio-map";
import { configureSceneContinuity } from "@lib/use-cases/continuity";
import { addScriptSegmentToProduction, reorderScriptSegments } from "@lib/use-cases/script";
import { TalentTier } from "@prisma/client";

function tierDisplay(tier: TalentTier): string {
  switch (tier) {
    case TalentTier.HERO:
      return "Hero";
    case TalentTier.SIGNATURE:
      return "Signature";
    case TalentTier.STOCK:
      return "Stock";
  }
}

function failPayload(e: ApplicationFailure) {
  return { ok: false as const, code: e.code, message: e.message };
}

export interface StudioProductionSummary {
  id: string;
  title: string;
  aspectRatio: AspectRatio;
  kind: ProductionKind;
  updatedAt: string;
}

export async function listProductionsAction(): Promise<StudioProductionSummary[]> {
  const rows = await prisma.production.findMany({
    orderBy: { updatedAt: "desc" },
  });
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    aspectRatio: prismaAspectRatioToDisplay(r.aspectRatio),
    kind: r.kind as ProductionKind,
    updatedAt: r.updatedAt.toISOString(),
  }));
}

export async function createProductionAction(formData: FormData): Promise<
  { success: true; productionId: string } | { success: false; message: string }
> {
  const rawTitle = formData.get("title");
  const title = typeof rawTitle === "string" ? rawTitle.trim() : "";
  const aspectRaw = formData.get("aspect_ratio");
  const kindRaw = formData.get("kind");
  const aspect = aspectRaw as AspectRatio | null;
  const kind = kindRaw as ProductionKind | null;

  if (!title || !aspect || !kind) {
    return { success: false, message: "Enter a title, aspect ratio, and format." };
  }

  const created = await prisma.production.create({
    data: {
      title,
      aspectRatio: displayRatioToPrisma(aspect),
      kind,
      ownerHandle: STUDIO_CONFIG.OWNER_IDENTITY,
    },
  });

  revalidatePath("/studio");
  return { success: true, productionId: created.id };
}

export interface StudioActorCard {
  id: string;
  name: string;
  tierLabel: string;
  performanceStyle: string;
  model_seed: number;
  voice_id: string;
}

export async function listActorsForStudioAction(): Promise<StudioActorCard[]> {
  const rows = await prisma.aiActor.findMany({
    where: { managedBy: MANAGER_HANDLE },
    orderBy: { createdAt: "asc" },
  });
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    tierLabel: tierDisplay(r.tier),
    performanceStyle: r.performanceStyle,
    model_seed: r.modelSeed,
    voice_id: r.voiceId,
  }));
}

export interface StudioScriptSegment {
  id: string;
  sequenceNumber: number;
  dialogue: string;
  emotion: string;
  lipSyncCue: string | null;
}

export async function listScriptSegmentsAction(productionId: string): Promise<StudioScriptSegment[]> {
  const studio = createPrismaStudioRepository();
  const rows = await studio.listScriptSegmentsOrdered(productionId);
  return rows.map((r) => ({
    id: r.id,
    sequenceNumber: r.sequenceNumber,
    dialogue: r.dialogue,
    emotion: r.emotion,
    lipSyncCue: r.lipSyncCue,
  }));
}

export async function addScriptSegmentAction(
  productionId: string,
  input: { dialogue: string; emotion: string; lipSyncCue: string | null },
): Promise<{ ok: true } | { ok: false; code: string; message: string }> {
  const studio = createPrismaStudioRepository();
  const result = await addScriptSegmentToProduction(
    { studio },
    {
      productionId,
      dialogue: input.dialogue,
      emotion: input.emotion,
      lipSyncCue: input.lipSyncCue,
    },
  );
  if (!result.ok) return failPayload(result.error);
  revalidatePath(`/studio/${productionId}`);
  revalidatePath(`/studio/${productionId}/script`);
  return { ok: true };
}

export async function reorderScriptSegmentsAction(
  productionId: string,
  orderedSegmentIds: string[],
): Promise<{ ok: true } | { ok: false; code: string; message: string }> {
  const studio = createPrismaStudioRepository();
  const result = await reorderScriptSegments({ studio }, { productionId, orderedSegmentIds });
  if (!result.ok) return failPayload(result.error);
  revalidatePath(`/studio/${productionId}`);
  revalidatePath(`/studio/${productionId}/script`);
  return { ok: true };
}

export interface StudioSceneRow {
  sceneId: string;
  sceneNumber: number;
  lightingPreset: LightingPreset;
  cameraAngle: CameraAngle;
  actorId: string;
  actorName: string;
}

export async function listScenesAction(productionId: string): Promise<StudioSceneRow[]> {
  const studio = createPrismaStudioRepository();
  const rows = await studio.listScenesWithActorsForProduction(productionId);
  return rows.map(({ scene, actor }) => ({
    sceneId: scene.id,
    sceneNumber: scene.sceneNumber,
    lightingPreset: scene.lightingPreset,
    cameraAngle: scene.cameraAngle,
    actorId: actor.id,
    actorName: actor.name,
  }));
}

export async function getProductionStudioAction(productionId: string): Promise<{
  id: string;
  title: string;
  aspectRatio: AspectRatio;
  kind: ProductionKind;
} | null> {
  const studio = createPrismaStudioRepository();
  const p = await studio.findProductionById(productionId);
  if (!p) return null;
  return {
    id: p.id,
    title: p.title,
    aspectRatio: p.aspect_ratio,
    kind: p.kind,
  };
}

export async function configureSceneAction(
  productionId: string,
  input: {
    sceneNumber: number;
    actorId: string;
    lightingPreset: LightingPreset;
    cameraAngle: CameraAngle;
  },
): Promise<{ ok: true } | { ok: false; code: string; message: string }> {
  const studio = createPrismaStudioRepository();
  const actors = createPrismaActorRepository();
  const owner = createOwnerContext();
  const result = await configureSceneContinuity(
    { studio, actors, owner },
    {
      productionId,
      sceneNumber: input.sceneNumber,
      actorId: input.actorId,
      lightingPreset: input.lightingPreset,
      cameraAngle: input.cameraAngle,
    },
  );
  if (!result.ok) return failPayload(result.error);
  revalidatePath(`/studio/${productionId}`);
  return { ok: true };
}

