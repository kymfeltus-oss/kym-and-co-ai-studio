-- Ensure script line body uses TEXT (matches Prisma @db.Text)
ALTER TABLE "script_segments" ALTER COLUMN "dialogue" SET DATA TYPE TEXT;
