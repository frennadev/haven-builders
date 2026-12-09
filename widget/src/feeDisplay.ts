import { formatUnits } from "viem";

const PIPS = 1_000_000n;

/** Haven's fee on a buy: the coin's trade fee on the amount that reaches the pool (taken on the input). */
export function havenFeeOnBuy(amountToPool: bigint, tradeFeePips: number): bigint {
  return (amountToPool * BigInt(Math.trunc(tradeFeePips))) / PIPS;
}

/** Haven's fee on a sell: the pool's output is quoted after the fee, so gross it back up. */
export function havenFeeOnSell(netFromPool: bigint, tradeFeePips: number): bigint {
  const p = BigInt(Math.trunc(tradeFeePips));
  if (p >= PIPS) return 0n;
  return (netFromPool * p) / (PIPS - p);
}

/** A token amount as a plain decimal string: up to `maxFrac` places, trailing zeros trimmed. */
export function formatAmount(wei: bigint, decimals = 18, maxFrac = 6): string {
  const s = formatUnits(wei, decimals);
  const [i, f = ""] = s.split(".");
  if (wei > 0n && Number(i) === 0 && /^0*$/.test(f.slice(0, maxFrac))) return `<0.${"0".repeat(maxFrac - 1)}1`;
  const frac = f.slice(0, maxFrac).replace(/0+$/, "");
  return frac ? `${i}.${frac}` : i;
}

export interface FeeLines {
  haven: string;
  integrator: string;
  minReceived: string;
  expected: string;
}

/** The numbers the trade panel shows, each already formatted with its unit. */
export function feeLines(a: {
  side: "buy" | "sell";
  /** Pool-side amount after the integrator fee (buys), or the pool output before it (sells). */
  amountToPool: bigint;
  /** Sells: what the pool pays out (Haven's fee already taken). */
  amountFromPool?: bigint;
  integratorFee: bigint;
  /** Buys: coins expected. Sells: quote after the integrator fee. */
  expectedOut: bigint;
  minOut: bigint;
  tradeFeePips: number | null;
  quoteSymbol: string;
  coinSymbol: string;
  decimals?: number;
}): FeeLines {
  const d = a.decimals ?? 18;
  const quote = (v: bigint) => `${formatAmount(v, d)} ${a.quoteSymbol}`;
  const coin = (v: bigint) => `${formatAmount(v, d)} ${a.coinSymbol}`;
  const haven =
    a.tradeFeePips === null
      ? "n/a"
      : quote(a.side === "buy" ? havenFeeOnBuy(a.amountToPool, a.tradeFeePips) : havenFeeOnSell(a.amountFromPool ?? 0n, a.tradeFeePips));
  return {
    haven,
    integrator: quote(a.integratorFee),
    expected: a.side === "buy" ? coin(a.expectedOut) : quote(a.expectedOut),
    minReceived: a.side === "buy" ? coin(a.minOut) : quote(a.minOut),
  };
}

/** Opening tick bounds for an open quote of 18 decimals (QuoteLaunchFactory). */
export const MIN_OPEN_TICK = -200_040;
export const MAX_OPEN_TICK = 450_000;

/** Opening tick for an opening market cap of `fdv` whole quote tokens (1e9 coins, both 18 decimals), or null if it can't open there. */
export function openTickForMarketCap(fdv: number): number | null {
  if (!(fdv > 0) || !Number.isFinite(fdv)) return null;
  const coinsPerQuote = 1e9 / fdv;
  const tick = Math.floor(Math.log(coinsPerQuote) / Math.log(1.0001) / 60) * 60;
  return tick >= MIN_OPEN_TICK && tick <= MAX_OPEN_TICK ? tick : null;
}
