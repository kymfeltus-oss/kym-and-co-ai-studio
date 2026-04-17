/**
 * Neutral, professional labels for script UI (no religious terminology).
 */

export const EMOTION_PRESETS = [
  "Neutral",
  "High Energy",
  "Dramatic",
  "Calm",
  "Warm",
  "Confident",
] as const;

export type EmotionPreset = (typeof EMOTION_PRESETS)[number];

export interface LipSyncOption {
  readonly value: string;
  readonly label: string;
}

export const LIP_SYNC_OPTIONS: readonly LipSyncOption[] = [
  { value: "", label: "None" },
  { value: "beat:short", label: "Short beat" },
  { value: "beat:hold", label: "Hold beat" },
  { value: "emphasis:line", label: "Line emphasis" },
] as const;
