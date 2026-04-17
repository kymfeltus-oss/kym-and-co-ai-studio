import { AspectRatio, TalentTier } from "@prisma/client";
import { describe, expect, it } from "vitest";

import {
  mapPrismaActorToDomain,
  mapPrismaProductionToDomain,
  mapPrismaSceneConfigToDomain,
  mapPrismaScriptSegmentToDomain,
} from "@/lib/mapping/prisma-mapping";
import { MANAGER_HANDLE } from "@lib/domain/models";

describe("prisma-mapping", () => {
  it("maps actor rows with owner scope", () => {
    const row = {
      id: "00000000-0000-4000-8000-000000000001",
      name: "Test Actor",
      tier: TalentTier.STOCK,
      modelSeed: 100,
      voiceId: "voice_test",
      managedBy: MANAGER_HANDLE,
      performanceStyle: "UGC",
      bio: "Short professional bio for tests.",
      createdAt: new Date("2026-01-01T00:00:00.000Z"),
      updatedAt: new Date("2026-01-01T00:00:00.000Z"),
    };
    const domain = mapPrismaActorToDomain(row);
    expect(domain.manager_handle).toBe(MANAGER_HANDLE);
    expect(domain.model_seed).toBe(100);
    expect(domain.voice_id).toBe("voice_test");
    expect(domain.performance_style).toBe("UGC");
  });

  it("maps production rows to aspect ratio union", () => {
    const row = {
      id: "00000000-0000-4000-8000-000000000002",
      title: "Pilot",
      aspectRatio: AspectRatio.RATIO_16_9,
      kind: "widescreen_film",
      ownerHandle: MANAGER_HANDLE,
      createdAt: new Date("2026-01-01T00:00:00.000Z"),
      updatedAt: new Date("2026-01-01T00:00:00.000Z"),
    };
    const domain = mapPrismaProductionToDomain(row);
    expect(domain.aspect_ratio).toBe("16:9");
    expect(domain.owner_handle).toBe(MANAGER_HANDLE);
  });

  it("maps script segments with optional lip sync cue string", () => {
    const row = {
      id: "00000000-0000-4000-8000-000000000003",
      productionId: "00000000-0000-4000-8000-000000000002",
      sequenceNumber: 1,
      dialogue: "Hello",
      lipSyncCue: "beat:0.2s",
      emotion: "High Energy",
      createdAt: new Date("2026-01-01T00:00:00.000Z"),
    };
    const domain = mapPrismaScriptSegmentToDomain(row);
    expect(domain.lipSyncCue).toBe("beat:0.2s");
    expect(domain.emotion).toBe("High Energy");
  });

  it("maps scene configs with lighting and camera presets", () => {
    const row = {
      id: "00000000-0000-4000-8000-000000000004",
      productionId: "00000000-0000-4000-8000-000000000002",
      sceneNumber: 1,
      actorId: "00000000-0000-4000-8000-000000000001",
      lightingPreset: "Studio White",
      cameraAngle: "Extreme Close-up",
      createdAt: new Date("2026-01-01T00:00:00.000Z"),
      updatedAt: new Date("2026-01-01T00:00:00.000Z"),
    };
    const domain = mapPrismaSceneConfigToDomain(row);
    expect(domain.lightingPreset).toBe("Studio White");
    expect(domain.cameraAngle).toBe("Extreme Close-up");
  });
});
