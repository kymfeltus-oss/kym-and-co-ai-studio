import { TalentTier as PrismaTalentTier } from "@prisma/client";

import type { ActorTier } from "../domain/models";

export function prismaTalentTierToDomain(tier: PrismaTalentTier): ActorTier {
  switch (tier) {
    case PrismaTalentTier.STOCK:
      return "stock";
    case PrismaTalentTier.SIGNATURE:
      return "signature";
    case PrismaTalentTier.HERO:
      return "hero";
  }
}

export function domainTalentTierToPrisma(tier: ActorTier): PrismaTalentTier {
  switch (tier) {
    case "stock":
      return PrismaTalentTier.STOCK;
    case "signature":
      return PrismaTalentTier.SIGNATURE;
    case "hero":
      return PrismaTalentTier.HERO;
  }
}

/** Raw DB / Supabase tier string (enum name or legacy lowercase). */
export function talentTierFromDatabase(raw: string): ActorTier {
  switch (raw.toUpperCase()) {
    case "STOCK":
      return "stock";
    case "SIGNATURE":
      return "signature";
    case "HERO":
      return "hero";
    default:
      throw new Error(`Unknown talent tier in database: ${raw}`);
  }
}
