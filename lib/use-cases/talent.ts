import { z } from "zod";

import { getSupabaseServer } from "@/lib/supabase/server";

import { STUDIO_CONFIG } from "../config/identity";
import type { AIActor } from "../domain/models";
import { TABLES, mapAiActorRowToDomain, type AiActorRow } from "../domain/mappers";
import { domainTalentTierToPrisma } from "../prisma/talent-tier-map";
import { toModelSeed, toVoiceId } from "../domain/validation";

const createActorSchema = z.object({
  name: z.string().min(1),
  tier: z.enum(["stock", "signature", "hero"]),
  model_seed: z.number().int().positive(),
  voice_id: z.string().min(1),
  performance_style: z.enum(["UGC", "Cinematic"]),
  bio: z.string().min(1),
});

export type CreateActorProfileInput = z.infer<typeof createActorSchema>;

export async function createActorProfile(input: CreateActorProfileInput): Promise<AIActor> {
  const parsed = createActorSchema.parse(input);
  toModelSeed(parsed.model_seed);
  toVoiceId(parsed.voice_id);

  const supabase = getSupabaseServer();
  const response = await supabase
    .from(TABLES.aiActors)
    .insert({
      name: parsed.name,
      tier: domainTalentTierToPrisma(parsed.tier),
      model_seed: parsed.model_seed,
      voice_id: parsed.voice_id.trim(),
      performance_style: parsed.performance_style,
      bio: parsed.bio,
      managed_by: STUDIO_CONFIG.OWNER_IDENTITY,
    })
    .select("*")
    .single();

  if (response.error) throw response.error;
  const data = response.data as AiActorRow;
  return mapAiActorRowToDomain(data);
}

export async function listActorProfiles(): Promise<AIActor[]> {
  const supabase = getSupabaseServer();
  const response = await supabase.from(TABLES.aiActors).select("*").order("created_at", { ascending: false });

  if (response.error) throw response.error;
  return (response.data as AiActorRow[]).map(mapAiActorRowToDomain);
}
