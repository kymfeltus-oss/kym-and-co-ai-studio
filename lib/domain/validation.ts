import type { AspectRatio, ModelSeed, PerformanceStyle, VoiceId } from "./models";

const ASPECT_VALID = new Set<AspectRatio>(["9:16", "16:9", "1:1"]);

export class InvalidAspectRatioError extends Error {
  readonly name = "InvalidAspectRatioError";
}

export function isAspectRatio(value: string): value is AspectRatio {
  return ASPECT_VALID.has(value as AspectRatio);
}

export function requireAspectRatio(value: string): AspectRatio {
  if (!isAspectRatio(value)) {
    throw new InvalidAspectRatioError("aspect_ratio must be one of 9:16, 16:9, 1:1");
  }
  return value;
}

export function assertPerformanceStyle(value: string): PerformanceStyle {
  if (value === "UGC" || value === "Cinematic") return value;
  throw new Error(`Invalid performance_style: ${value}`);
}

export class ContinuityViolationError extends Error {
  readonly name = "ContinuityViolationError";
}

export function toModelSeed(value: number): ModelSeed {
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error("model_seed must be a positive integer");
  }
  return value as ModelSeed;
}

export function toVoiceId(value: string): VoiceId {
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    throw new Error("voice_id must be a non-empty string");
  }
  return trimmed as VoiceId;
}

export interface ContinuitySnapshot {
  readonly model_seed: ModelSeed;
  readonly voice_id: VoiceId;
}

export function assertContinuityImmutable(
  previous: ContinuitySnapshot,
  patch: Partial<{ model_seed: ModelSeed; voice_id: VoiceId }>,
): void {
  if (patch.model_seed !== undefined && patch.model_seed !== previous.model_seed) {
    throw new ContinuityViolationError("model_seed is immutable after creation");
  }
  if (patch.voice_id !== undefined && patch.voice_id !== previous.voice_id) {
    throw new ContinuityViolationError("voice_id is immutable after creation");
  }
}
