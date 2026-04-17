import { AspectRatio as PrismaAspectRatio } from "@prisma/client";

import type { AspectRatio } from "../domain/models";

/**
 * Prisma enum ↔ display strings used in domain and validation.
 */
export const AspectRatioMap = {
  [PrismaAspectRatio.RATIO_9_16]: "9:16",
  [PrismaAspectRatio.RATIO_16_9]: "16:9",
  [PrismaAspectRatio.RATIO_1_1]: "1:1",
} as const;

export type DisplayRatio = (typeof AspectRatioMap)[keyof typeof AspectRatioMap];

export function toDisplayRatio(ratio: PrismaAspectRatio): DisplayRatio {
  return AspectRatioMap[ratio];
}

const displayToPrisma: Record<DisplayRatio, PrismaAspectRatio> = {
  "9:16": PrismaAspectRatio.RATIO_9_16,
  "16:9": PrismaAspectRatio.RATIO_16_9,
  "1:1": PrismaAspectRatio.RATIO_1_1,
};

export function displayRatioToPrisma(ratio: AspectRatio): PrismaAspectRatio {
  return displayToPrisma[ratio];
}

/** Accepts Prisma enum labels or legacy display strings from raw SQL / Supabase. */
export function aspectRatioFromDatabase(raw: string): AspectRatio {
  if (raw === PrismaAspectRatio.RATIO_9_16 || raw === "9:16") return "9:16";
  if (raw === PrismaAspectRatio.RATIO_16_9 || raw === "16:9") return "16:9";
  if (raw === PrismaAspectRatio.RATIO_1_1 || raw === "1:1") return "1:1";
  throw new Error(`Unknown aspect ratio in database: ${raw}`);
}

export function prismaAspectRatioToDisplay(ratio: PrismaAspectRatio): AspectRatio {
  return AspectRatioMap[ratio];
}
