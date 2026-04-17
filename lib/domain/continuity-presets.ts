/**
 * Constrained lighting and camera vocabulary for studio scenes.
 * Labels are strictly professional and neutral (no religious terminology).
 */

export const LIGHTING_PRESETS = [
  "Golden Hour",
  "Cyberpunk Neon",
  "Natural Daylight",
  "Studio White",
  "Moonlight Noir",
] as const;

export const CAMERA_ANGLES = [
  "Extreme Close-up",
  "Medium Shot",
  "Full Wide",
  "Low Angle",
  "Over the Shoulder",
] as const;

export type LightingPreset = (typeof LIGHTING_PRESETS)[number];
export type CameraAngle = (typeof CAMERA_ANGLES)[number];

export class InvalidLightingPresetError extends Error {
  readonly name = "InvalidLightingPresetError";
}

export class InvalidCameraAngleError extends Error {
  readonly name = "InvalidCameraAngleError";
}

export function isLightingPreset(value: string): value is LightingPreset {
  return (LIGHTING_PRESETS as readonly string[]).includes(value);
}

export function isCameraAngle(value: string): value is CameraAngle {
  return (CAMERA_ANGLES as readonly string[]).includes(value);
}

export function requireLightingPreset(value: string): LightingPreset {
  if (!isLightingPreset(value)) {
    throw new InvalidLightingPresetError(`Unknown lighting preset: ${value}`);
  }
  return value;
}

export function requireCameraAngle(value: string): CameraAngle {
  if (!isCameraAngle(value)) {
    throw new InvalidCameraAngleError(`Unknown camera angle: ${value}`);
  }
  return value;
}
