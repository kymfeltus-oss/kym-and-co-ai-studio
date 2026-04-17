-- Phase 2 — Social/Film studio: simplify script_segments; scene unique (production, scene, actor)

-- script_segments: optional lip_sync_cue text; drop JSON column and timing when present
ALTER TABLE "script_segments" ADD COLUMN IF NOT EXISTS "lip_sync_cue" TEXT;
ALTER TABLE "script_segments" DROP COLUMN IF EXISTS "lip_sync_cue_json";
ALTER TABLE "script_segments" DROP COLUMN IF EXISTS "target_duration_sec";
ALTER TABLE "script_segments" DROP COLUMN IF EXISTS "updated_at";

-- scene_configs: triple unique; drop old pair unique + optional notes if present
DROP INDEX IF EXISTS "scene_configs_production_scene_unique";
ALTER TABLE "scene_configs" DROP COLUMN IF EXISTS "continuity_notes";

CREATE UNIQUE INDEX IF NOT EXISTS "scene_configs_production_scene_actor_unique"
  ON "scene_configs" ("production_id", "scene_number", "ai_actor_id");
