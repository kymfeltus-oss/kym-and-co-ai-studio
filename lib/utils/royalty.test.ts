import { describe, expect, it } from "vitest";

import { STUDIO_CONFIG } from "../config/identity";
import { calculateAgencyRoyalty, calculateRoyalty } from "./royalty";

describe("calculateRoyalty", () => {
  it("applies exactly 10% to whole-cent bases", () => {
    const out = calculateRoyalty({ currency: "USD", base_amount_cents: 10_000n });
    expect(out.royalty_amount_cents).toBe(1_000n);
    expect(out.net_after_royalty_cents).toBe(9_000n);
  });

  it("floors fractional cents from integer division", () => {
    const out = calculateRoyalty({ currency: "USD", base_amount_cents: 3n });
    expect(out.royalty_amount_cents).toBe(0n);
    expect(out.net_after_royalty_cents).toBe(3n);
  });

  it("rejects negative bases", () => {
    expect(() =>
      calculateRoyalty({ currency: "USD", base_amount_cents: -1n }),
    ).toThrowError();
  });
});

describe("calculateAgencyRoyalty", () => {
  it("matches STUDIO_CONFIG rate", () => {
    expect(calculateAgencyRoyalty(100)).toBe(100 * STUDIO_CONFIG.AGENCY_ROYALTY_RATE);
    expect(calculateAgencyRoyalty(100)).toBe(10);
  });
});
