-- Phase 1 follow-up: AspectRatio / TalentTier enums, managed_by, bio, performance_style, owner_handle

CREATE TYPE "AspectRatio" AS ENUM ('RATIO_9_16', 'RATIO_16_9', 'RATIO_1_1');
CREATE TYPE "TalentTier" AS ENUM ('STOCK', 'SIGNATURE', 'HERO');

-- Productions: owner + enum aspect ratio
ALTER TABLE "productions" ADD COLUMN IF NOT EXISTS "owner_handle" TEXT NOT NULL DEFAULT 'Kym The CEO';

ALTER TABLE "productions" ADD COLUMN "aspect_ratio_enum" "AspectRatio";

UPDATE "productions"
SET "aspect_ratio_enum" = CASE "aspect_ratio"
  WHEN '9:16' THEN 'RATIO_9_16'::"AspectRatio"
  WHEN '16:9' THEN 'RATIO_16_9'::"AspectRatio"
  WHEN '1:1' THEN 'RATIO_1_1'::"AspectRatio"
  ELSE 'RATIO_9_16'::"AspectRatio"
END;

ALTER TABLE "productions" DROP COLUMN "aspect_ratio";
ALTER TABLE "productions" RENAME COLUMN "aspect_ratio_enum" TO "aspect_ratio";
ALTER TABLE "productions" ALTER COLUMN "aspect_ratio" SET NOT NULL;

-- ai_actors: tier enum, managed_by, performance_style, bio
ALTER TABLE "ai_actors" ADD COLUMN "tier_enum" "TalentTier";

UPDATE "ai_actors"
SET "tier_enum" = CASE LOWER("tier")
  WHEN 'stock' THEN 'STOCK'::"TalentTier"
  WHEN 'signature' THEN 'SIGNATURE'::"TalentTier"
  WHEN 'hero' THEN 'HERO'::"TalentTier"
  ELSE 'STOCK'::"TalentTier"
END;

ALTER TABLE "ai_actors" DROP COLUMN "tier";
ALTER TABLE "ai_actors" RENAME COLUMN "tier_enum" TO "tier";
ALTER TABLE "ai_actors" ALTER COLUMN "tier" SET NOT NULL;

ALTER TABLE "ai_actors" RENAME COLUMN "manager_handle" TO "managed_by";

ALTER TABLE "ai_actors" ADD COLUMN "performance_style" TEXT NOT NULL DEFAULT 'UGC';
ALTER TABLE "ai_actors" ADD COLUMN "bio" TEXT NOT NULL DEFAULT '';

UPDATE "ai_actors" SET "bio" = COALESCE("professional_bio", '');

ALTER TABLE "ai_actors" DROP COLUMN IF EXISTS "professional_bio";
