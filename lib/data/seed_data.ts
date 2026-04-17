import type { ActorTier, PerformanceStyle } from "../domain/models";

export interface SeedActorDraft {
  readonly name: string;
  readonly tier: ActorTier;
  readonly model_seed: number;
  readonly voice_id: string;
  readonly performance_style: PerformanceStyle;
  readonly bio: string;
}

/** Diverse roster for demos and local seeding (five distinct seeds and voice keys). */
export const SEED_AI_ACTORS: readonly SeedActorDraft[] = [
  {
    name: "Alex Reed",
    tier: "hero",
    model_seed: 882_910,
    voice_id: "lyria_deep_male_01",
    performance_style: "Cinematic",
    bio: "Specializes in high-stakes action and dramatic leads for independent features.",
  },
  {
    name: "Jordan Sky",
    tier: "stock",
    model_seed: 102_234,
    voice_id: "lyria_upbeat_genz_04",
    performance_style: "UGC",
    bio: "High-energy personality optimized for short-form trends and product reviews.",
  },
  {
    name: "Mira Okonkwo",
    tier: "signature",
    model_seed: 229_184,
    voice_id: "kymco_en_mira_v1",
    performance_style: "Cinematic",
    bio: "Documentary-style presenter with warm authority for explainers and premium brand films.",
  },
  {
    name: "Rico Alvarez",
    tier: "hero",
    model_seed: 918_273,
    voice_id: "kymco_en_rico_v1",
    performance_style: "UGC",
    bio: "Retail and launch-campaign specialist for bold hooks and founder-led spots.",
  },
  {
    name: "Sienna Park",
    tier: "stock",
    model_seed: 445_612,
    voice_id: "kymco_ko_sienna_v1",
    performance_style: "UGC",
    bio: "Beauty and fashion storyteller with a calm, editorial tone for GRWM and close-up coverage.",
  },
];

export const initialTalent = SEED_AI_ACTORS;
