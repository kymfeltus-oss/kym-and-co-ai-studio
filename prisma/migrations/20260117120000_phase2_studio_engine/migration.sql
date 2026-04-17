-- Phase 2 — Studio engine: evolve script_segments + scene_configs (PostgreSQL)
-- Apply after Phase 0 baseline migration on the same database.

-- Script segments: align with Prisma model (sequence, dialogue, lip sync JSON, emotion)
ALTER TABLE "script_segments" RENAME COLUMN "order_index" TO "sequence_number";
ALTER TABLE "script_segments" RENAME COLUMN "body" TO "dialogue";
ALTER TABLE "script_segments" ADD COLUMN "lip_sync_cue_json" TEXT NOT NULL DEFAULT '{}';
ALTER TABLE "script_segments" ADD COLUMN "emotion" TEXT NOT NULL DEFAULT 'neutral';

-- Scene configs: scene slot + lighting + camera + notes; remove legacy line fields
ALTER TABLE "scene_configs" ADD COLUMN "scene_number" INTEGER;
UPDATE "scene_configs" SET "scene_number" = "sort_order" WHERE "scene_number" IS NULL;
ALTER TABLE "scene_configs" ALTER COLUMN "scene_number" SET NOT NULL;
ALTER TABLE "scene_configs" ADD COLUMN "lighting_preset" TEXT NOT NULL DEFAULT 'studio_key';
ALTER TABLE "scene_configs" ADD COLUMN "continuity_notes" TEXT;

ALTER TABLE "scene_configs" DROP COLUMN "dialogue";
ALTER TABLE "scene_configs" DROP COLUMN "emotion";
ALTER TABLE "scene_configs" DROP COLUMN "sort_order";

CREATE UNIQUE INDEX IF NOT EXISTS "scene_configs_production_scene_unique" ON "scene_configs" ("production_id", "scene_number");
