/** HavenIntegratorRouter.MAX_INTEGRATOR_FEE_BPS: the most an integrator can add on top of Haven's fee. */
export const MAX_INTEGRATOR_FEE_BPS = 100;
const BPS = 10_000n;

export function assertFeeBps(feeBps: number): void {
  if (!Number.isInteger(feeBps) || feeBps < 0 || feeBps > MAX_INTEGRATOR_FEE_BPS) {
    throw new RangeError(`feeBps must be an integer from 0 to ${MAX_INTEGRATOR_FEE_BPS}`);
  }
}

export function assertSlippageBps(slippageBps: number): void {
  if (!Number.isInteger(slippageBps) || slippageBps < 0 || slippageBps > 5_000) {
    throw new RangeError("slippageBps must be an integer from 0 to 5000");
  }
}

/** Buy: the integrator fee comes off the gross input (as in the router); `net` reaches the pool. */
export function splitBuy(gross: bigint, feeBps: number): { fee: bigint; net: bigint } {
  assertFeeBps(feeBps);
  const fee = (gross * BigInt(feeBps)) / BPS;
  return { fee, net: gross - fee };
}

/** Sell: the integrator fee comes off the pool's output; `net` goes to the seller. */
export function splitSell(out: bigint, feeBps: number): { fee: bigint; net: bigint } {
  assertFeeBps(feeBps);
  const fee = (out * BigInt(feeBps)) / BPS;
  return { fee, net: out - fee };
}

/** `amount` reduced by `slippageBps` (rounded down): the minimum to accept. */
export function withSlippage(amount: bigint, slippageBps: number): bigint {
  assertSlippageBps(slippageBps);
  return (amount * (BPS - BigInt(slippageBps))) / BPS;
}

/**
 * Opening tick for an open-quote launch (stock tokens): `coinsPerQuote` is how many whole coins one
 * whole quote token buys at the open (both 18 decimals). Rounded down to the 60 tick spacing.
 * The factory accepts [minOpenTick(decimals), 450000].
 */
export function startTickFor(coinsPerQuote: number): number {
  if (!(coinsPerQuote > 0)) throw new RangeError("coinsPerQuote must be positive");
  const tick = Math.floor(Math.log(coinsPerQuote) / Math.log(1.0001));
  return Math.floor(tick / 60) * 60;
}
