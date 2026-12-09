/** HavenIntegratorRouter.MAX_INTEGRATOR_FEE_BPS: the most an integrator can add on top of Haven's fee. */
export declare const MAX_INTEGRATOR_FEE_BPS = 100;
export declare function assertFeeBps(feeBps: number): void;
export declare function assertSlippageBps(slippageBps: number): void;
/** Buy: the integrator fee comes off the gross input (as in the router); `net` reaches the pool. */
export declare function splitBuy(gross: bigint, feeBps: number): {
    fee: bigint;
    net: bigint;
};
/** Sell: the integrator fee comes off the pool's output; `net` goes to the seller. */
export declare function splitSell(out: bigint, feeBps: number): {
    fee: bigint;
    net: bigint;
};
/** `amount` reduced by `slippageBps` (rounded down): the minimum to accept. */
export declare function withSlippage(amount: bigint, slippageBps: number): bigint;
/**
 * Opening tick for an open-quote launch (stock tokens): `coinsPerQuote` is how many whole coins one
 * whole quote token buys at the open (both 18 decimals). Rounded down to the 60 tick spacing.
 * The factory accepts [minOpenTick(decimals), 450000].
 */
export declare function startTickFor(coinsPerQuote: number): number;
