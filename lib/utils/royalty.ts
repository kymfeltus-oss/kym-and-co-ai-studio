import { STUDIO_CONFIG } from "../config/identity";
import {
  AGENCY_ROYALTY_RATE,
  type AgencyRoyaltyBreakdown,
  type RentalBase,
} from "../domain/models";

/** Fixed agency royalty on qualifying rental base amounts (integer cents, floor division). */
export function calculateRoyalty(base: RentalBase): AgencyRoyaltyBreakdown {
  if (base.base_amount_cents < 0n) {
    throw new Error("base_amount_cents must be non-negative");
  }
  const royalty_amount_cents = (base.base_amount_cents * 10n) / 100n;
  const net_after_royalty_cents = base.base_amount_cents - royalty_amount_cents;
  return {
    base_amount_cents: base.base_amount_cents,
    royalty_rate: AGENCY_ROYALTY_RATE,
    royalty_amount_cents,
    net_after_royalty_cents,
  };
}

/** Scalar helper using the same fixed rate as {@link STUDIO_CONFIG.AGENCY_ROYALTY_RATE}. */
export function calculateAgencyRoyalty(amount: number): number {
  return amount * STUDIO_CONFIG.AGENCY_ROYALTY_RATE;
}
