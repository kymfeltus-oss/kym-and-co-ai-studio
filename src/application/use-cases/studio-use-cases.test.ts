import { beforeEach, describe, expect, it, vi } from "vitest";

import { addScriptSegmentToProduction } from "@/application/use-cases/add-script-segment";
import { configureSceneContinuity } from "@/application/use-cases/configure-scene-continuity";
import { getProductionContinuityPlan } from "@/application/use-cases/get-production-continuity-plan";
import { reorderScriptSegments } from "@/application/use-cases/reorder-script-segments";
import { createPrismaActorRepository } from "@/infrastructure/prisma/actor-repository.prisma";
import { createPrismaStudioRepository } from "@lib/persistence/prisma-studio-repo";
import { toModelSeed, toVoiceId } from "@lib/domain/validation";
import type { AIActor, Production } from "@lib/domain/models";
import type { SceneConfig, ScriptSegment } from "@lib/domain/production-models";
import { MANAGER_HANDLE } from "@lib/domain/models";

vi.mock("@lib/persistence/prisma-studio-repo", () => ({
  createPrismaStudioRepository: vi.fn(),
}));

vi.mock("@/infrastructure/prisma/actor-repository.prisma", () => ({
  createPrismaActorRepository: vi.fn(),
}));

const mockStudio = vi.mocked(createPrismaStudioRepository);
const mockActors = vi.mocked(createPrismaActorRepository);

const production: Production = {
  id: "p1",
  title: "Test",
  aspect_ratio: "9:16",
  kind: "short_vertical",
  owner_handle: MANAGER_HANDLE,
  created_at: "2026-01-01T00:00:00.000Z",
  updated_at: "2026-01-01T00:00:00.000Z",
};

const actor: AIActor = {
  id: "a1",
  name: "Talent",
  tier: "stock",
  model_seed: toModelSeed(100),
  voice_id: toVoiceId("voice_a"),
  performance_style: "UGC",
  bio: "Test talent bio for continuity mocks.",
  manager_handle: MANAGER_HANDLE,
  created_at: "2026-01-01T00:00:00.000Z",
  updated_at: "2026-01-01T00:00:00.000Z",
};

describe("studio use cases", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("reorders segments safely", async () => {
    const replaceSequenceOrder = vi.fn().mockResolvedValue(undefined);
    mockStudio.mockReturnValue({
      findProductionById: vi.fn().mockResolvedValue(production),
      replaceScriptSegmentOrder: replaceSequenceOrder,
    } as unknown as ReturnType<typeof createPrismaStudioRepository>);

    const res = await reorderScriptSegments({ productionId: "p1", orderedSegmentIds: ["s1", "s2"] });
    expect(res.ok).toBe(true);
    expect(replaceSequenceOrder).toHaveBeenCalledWith("p1", ["s1", "s2"]);
  });

  it("fails scene continuity when camera policy rejects vertical wide", async () => {
    mockStudio.mockReturnValue({
      findProductionById: vi.fn().mockResolvedValue(production),
      upsertScene: vi.fn(),
    } as unknown as ReturnType<typeof createPrismaStudioRepository>);
    mockActors.mockReturnValue({
      findByIdForOwner: vi.fn().mockResolvedValue(actor),
    } as unknown as ReturnType<typeof createPrismaActorRepository>);

    const res = await configureSceneContinuity({
      productionId: "p1",
      sceneNumber: 1,
      actorId: "a1",
      lightingPreset: "Studio White",
      cameraAngle: "Full Wide",
    });
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.error.code).toBe("policy");
  });

  it("binds scene when policy passes", async () => {
    const scene: SceneConfig = {
      id: "sc1",
      productionId: "p1",
      sceneNumber: 1,
      actorId: "a1",
      lightingPreset: "Studio White",
      cameraAngle: "Extreme Close-up",
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
    };
    mockStudio.mockReturnValue({
      findProductionById: vi.fn().mockResolvedValue(production),
      upsertScene: vi.fn().mockResolvedValue(scene),
    } as unknown as ReturnType<typeof createPrismaStudioRepository>);
    mockActors.mockReturnValue({
      findByIdForOwner: vi.fn().mockResolvedValue(actor),
    } as unknown as ReturnType<typeof createPrismaActorRepository>);

    const res = await configureSceneContinuity({
      productionId: "p1",
      sceneNumber: 1,
      actorId: "a1",
      lightingPreset: "Studio White",
      cameraAngle: "Extreme Close-up",
    });
    expect(res.ok).toBe(true);
  });

  it("continuity plan exposes immutable actor anchors", async () => {
    mockStudio.mockReturnValue({
      findProductionById: vi.fn().mockResolvedValue(production),
      listScenesWithActorsForProduction: vi.fn().mockResolvedValue([
        {
          scene: {
            id: "sc1",
            productionId: "p1",
            sceneNumber: 1,
            actorId: "a1",
            lightingPreset: "Golden Hour",
            cameraAngle: "Medium Shot",
            createdAt: "2026-01-01T00:00:00.000Z",
            updatedAt: "2026-01-01T00:00:00.000Z",
          },
          actor,
        },
      ]),
      listScriptSegmentsOrdered: vi.fn().mockResolvedValue([
        {
          id: "sg1",
          productionId: "p1",
          sequenceNumber: 1,
          dialogue: "Line",
          lipSyncCue: null,
          emotion: "neutral",
          createdAt: "2026-01-01T00:00:00.000Z",
        } satisfies ScriptSegment,
      ]),
    } as unknown as ReturnType<typeof createPrismaStudioRepository>);

    const res = await getProductionContinuityPlan("p1");
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.value.owner.managerHandle).toBe(MANAGER_HANDLE);
      expect(res.value.scenes[0]?.actorContinuity.actorName).toBe("Talent");
      expect(res.value.scenes[0]?.actorContinuity.modelSeed).toBe(100);
      expect(res.value.scenes[0]?.actorContinuity.voiceId).toBe("voice_a");
    }
  });

  it("adds script segment when production exists", async () => {
    const created: ScriptSegment = {
      id: "sg1",
      productionId: "p1",
      sequenceNumber: 1,
      dialogue: "Line",
      lipSyncCue: null,
      emotion: "calm",
      createdAt: "2026-01-01T00:00:00.000Z",
    };
    mockStudio.mockReturnValue({
      findProductionById: vi.fn().mockResolvedValue(production),
      createScriptSegmentNext: vi.fn().mockResolvedValue(created),
    } as unknown as ReturnType<typeof createPrismaStudioRepository>);

    const res = await addScriptSegmentToProduction({
      productionId: "p1",
      dialogue: "Line",
      lipSyncCue: null,
      emotion: "calm",
    });
    expect(res.ok).toBe(true);
  });
});
