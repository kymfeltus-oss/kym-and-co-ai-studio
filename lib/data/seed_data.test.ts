import { describe, expect, it } from "vitest";

import { SEED_AI_ACTORS, initialTalent } from "./seed_data";

describe("SEED_AI_ACTORS / initialTalent", () => {
  it("has five rows with unique model_seed and voice_id", () => {
    expect(SEED_AI_ACTORS.length).toBe(5);
    expect(initialTalent).toBe(SEED_AI_ACTORS);
    const seeds = new Set(SEED_AI_ACTORS.map((a) => a.model_seed));
    const voices = new Set(SEED_AI_ACTORS.map((a) => a.voice_id));
    expect(seeds.size).toBe(5);
    expect(voices.size).toBe(5);
  });

  it("uses positive integer seeds only", () => {
    for (const row of SEED_AI_ACTORS) {
      expect(Number.isInteger(row.model_seed)).toBe(true);
      expect(row.model_seed).toBeGreaterThan(0);
    }
  });
});
