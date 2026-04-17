/**
 * Persistence row shapes ↔ domain (Supabase / PostgreSQL snake_case).
 */

import { STUDIO_CONFIG, MANAGER_HANDLE } from "../config/identity";
import { aspectRatioFromDatabase } from "../prisma/aspect-ratio-map";
import { talentTierFromDatabase } from "../prisma/talent-tier-map";
import type { AIActor, ActorTier, Production, ProductionKind } from "./models";
import { assertPerformanceStyle } from "./validation";
import { toModelSeed, toVoiceId } from "./validation";

export const TABLES = {
  aiActors: "ai_actors",
  productions: "productions",
} as const;

export interface AiActorRow {
  id: string;
  name: string;
  tier: string;
  model_seed: number;
  voice_id: string;
  performance_style: string;
  bio: string;
  managed_by: string;
  created_at: string;
  updated_at: string;
}

export interface ProductionRow {
  id: string;
  title: string;
  aspect_ratio: string;
  kind: string;
  owner_handle: string;
  created_at: string;
  updated_at: string;
}

function assertKind(value: string): ProductionKind {
  if (value === "short_vertical" || value === "widescreen_film" || value === "square_ad") {
    return value;
  }
  throw new Error("Invalid production kind from database");
}

export function mapAiActorRowToDomain(row: AiActorRow): AIActor {
  if (row.managed_by !== STUDIO_CONFIG.OWNER_IDENTITY) {
    throw new Error("Unexpected managed_by on roster row");
  }
  const tier: ActorTier = talentTierFromDatabase(row.tier);
  return {
    id: row.id,
    name: row.name,
    tier,
    model_seed: toModelSeed(row.model_seed),
    voice_id: toVoiceId(row.voice_id),
    performance_style: assertPerformanceStyle(row.performance_style),
    bio: row.bio,
    manager_handle: MANAGER_HANDLE,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export function mapProductionRowToDomain(row: ProductionRow): Production {
  if (row.owner_handle !== STUDIO_CONFIG.OWNER_IDENTITY) {
    throw new Error("Unexpected owner_handle on production row");
  }
  return {
    id: row.id,
    title: row.title,
    aspect_ratio: aspectRatioFromDatabase(row.aspect_ratio),
    kind: assertKind(row.kind),
    owner_handle: MANAGER_HANDLE,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}
