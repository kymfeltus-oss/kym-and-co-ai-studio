/**
 * Domain entity interfaces — Kym & Co. AI Film Studio
 */

import { STUDIO_CONFIG, MANAGER_HANDLE, type ManagerHandle } from "../config/identity";

export { MANAGER_HANDLE, STUDIO_CONFIG, type ManagerHandle };

/** Stabilizes generative outputs; must not change after actor creation. */
export type ModelSeed = number & { readonly __brand: "ModelSeed" };

/** Provider voice key; must not change after actor creation. */
export type VoiceId = string & { readonly __brand: "VoiceId" };

export type ActorTier = "stock" | "signature" | "hero";

/** UGC vs Cinematic delivery profile (stored verbatim in persistence). */
export type PerformanceStyle = "UGC" | "Cinematic";

export interface AIActor {
  readonly id: string;
  name: string;
  tier: ActorTier;
  readonly model_seed: ModelSeed;
  readonly voice_id: VoiceId;
  performance_style: PerformanceStyle;
  bio: string;
  manager_handle: ManagerHandle;
  readonly created_at: string;
  readonly updated_at: string;
}

export type AspectRatio = "9:16" | "16:9" | "1:1";

export type ProductionKind = "short_vertical" | "widescreen_film" | "square_ad";

export interface Production {
  readonly id: string;
  title: string;
  aspect_ratio: AspectRatio;
  kind: ProductionKind;
  owner_handle: ManagerHandle;
  readonly created_at: string;
  readonly updated_at: string;
}

export const AGENCY_ROYALTY_RATE = STUDIO_CONFIG.AGENCY_ROYALTY_RATE;

export interface RentalBase {
  readonly currency: "USD";
  base_amount_cents: bigint;
}

export interface AgencyRoyaltyBreakdown {
  readonly base_amount_cents: bigint;
  readonly royalty_rate: typeof AGENCY_ROYALTY_RATE;
  readonly royalty_amount_cents: bigint;
  readonly net_after_royalty_cents: bigint;
}

export type {
  ProductionContinuityPlan,
  SceneConfig,
  SceneContinuitySlice,
  ScriptEmotion,
  ScriptSegment,
  ScriptSegmentSlice,
} from "./production-models";
