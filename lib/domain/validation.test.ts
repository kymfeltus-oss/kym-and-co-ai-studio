import { describe, expect, it } from "vitest";

import {
  ContinuityViolationError,
  InvalidAspectRatioError,
  assertContinuityImmutable,
  isAspectRatio,
  requireAspectRatio,
  toModelSeed,
  toVoiceId,
} from "./validation";

describe("aspect ratio validation", () => {
  it("accepts supported ratios", () => {
    expect(requireAspectRatio("9:16")).toBe("9:16");
    expect(requireAspectRatio("16:9")).toBe("16:9");
    expect(requireAspectRatio("1:1")).toBe("1:1");
  });

  it("rejects unsupported values", () => {
    expect(() => requireAspectRatio("4:3")).toThrow(InvalidAspectRatioError);
    expect(() => requireAspectRatio("")).toThrow(InvalidAspectRatioError);
  });

  it("narrows with type guard", () => {
    const raw = "16:9";
    if (isAspectRatio(raw)) {
      expect(raw).toBe("16:9");
    }
  });
});

describe("continuity guards", () => {
  it("rejects invalid model_seed values", () => {
    expect(() => toModelSeed(0)).toThrowError();
    expect(() => toModelSeed(-1)).toThrowError();
    expect(() => toModelSeed(1.5)).toThrowError();
  });

  it("rejects empty voice_id", () => {
    expect(() => toVoiceId("   ")).toThrowError();
  });

  it("throws ContinuityViolationError when model_seed changes", () => {
    const prev = { model_seed: toModelSeed(100), voice_id: toVoiceId("voice_a") };
    expect(() => {
      assertContinuityImmutable(prev, { model_seed: toModelSeed(200) });
    }).toThrow(ContinuityViolationError);
  });

  it("throws ContinuityViolationError when voice_id changes", () => {
    const prev = { model_seed: toModelSeed(100), voice_id: toVoiceId("voice_a") };
    expect(() => {
      assertContinuityImmutable(prev, { voice_id: toVoiceId("voice_b") });
    }).toThrow(ContinuityViolationError);
  });

  it("allows updates that omit continuity fields", () => {
    const prev = { model_seed: toModelSeed(100), voice_id: toVoiceId("voice_a") };
    expect(() => {
      assertContinuityImmutable(prev, {});
    }).not.toThrow();
  });
});
