import { startTickFor } from "@havenhl/sdk";

/** Every Haven coin has 1,000,000,000 whole coins, 18 decimals. */
export const COIN_SUPPLY = 1_000_000_000;
/** Opening tick bounds for an 18-decimal quote, on a grid of 60 (QuoteChecks / QuoteLaunchFactory). */
export const MIN_OPEN_TICK = -200_040;
export const MAX_OPEN_TICK = 450_000;
export const TICK_SPACING = 60;

/**
 * The opening tick for an opening market cap, in whole quote tokens (for example 1,000 hNVDA).
 * `startTick` is "coin wei per quote wei" as a tick, so a lower market cap means more coins per quote and a higher tick.
 * Throws when the market cap can't open (outside the allowed tick range).
 */
export function tickForMarketCap(marketCapInQuote: number): number {
  if (!(marketCapInQuote > 0) || !Number.isFinite(marketCapInQuote)) throw new RangeError("market cap must be a positive number");
  const tick = startTickFor(COIN_SUPPLY / marketCapInQuote);
  if (tick < MIN_OPEN_TICK || tick > MAX_OPEN_TICK) throw new RangeError(`tick ${tick} is outside [${MIN_OPEN_TICK}, ${MAX_OPEN_TICK}]`);
  return tick;
}

/** The opening market cap (whole quote tokens) a tick implies: 1e9 / 1.0001^tick. */
export function marketCapForTick(tick: number): number {
  return COIN_SUPPLY / Math.pow(1.0001, tick);
}
