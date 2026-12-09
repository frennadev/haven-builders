// Pure maths plus one read. Pick the opening market cap of a stock-quoted coin and turn it into a start tick.
import { STOCK_TOKENS } from "@havenhl/sdk";
import { loadEnv, makeClients } from "../src/env.js";
import { COIN_SUPPLY, MAX_OPEN_TICK, MIN_OPEN_TICK, marketCapForTick, tickForMarketCap } from "../src/market.js";
import { fmt, check, step } from "../src/log.js";

const env = loadEnv();
const { haven, publicClient } = makeClients(env);

step("Opening market cap to tick");
// Every coin has 1,000,000,000 whole coins. Market cap is quoted in whole units of the quote token (here hNVDA),
// so 1,000 hNVDA means 1,000,000 coins per hNVDA at the open.
const quote = STOCK_TOKENS.find((s) => s.symbol === "hNVDA")!;
const now = Number((await publicClient.getBlock()).timestamp);
const px = await haven.getStockPrice(quote.symbol, now);
const usdPerQuote = Number(fmt(px.usdPerTokenE18, 18, 6));

for (const mcap of [100, 1_000, 10_000]) {
  const tick = tickForMarketCap(mcap);
  const coinsPerQuote = Math.pow(1.0001, tick);
  console.log(
    `${mcap} ${quote.symbol} -> tick ${tick} (${Math.round(coinsPerQuote).toLocaleString()} coins per ${quote.symbol}, ` +
      `about $${(mcap * usdPerQuote).toLocaleString(undefined, { maximumFractionDigits: 0 })} at the feed price)`,
  );
}

// Ticks sit on a grid of 60 and must stay in [MIN_OPEN_TICK, MAX_OPEN_TICK].
const t = tickForMarketCap(1_000);
check(t % 60 === 0, "tick is on the 60 grid");
check(Math.abs(marketCapForTick(t) / 1_000 - 1) < 0.01, "round trip stays within 1% of the target market cap");
check(t >= MIN_OPEN_TICK && t <= MAX_OPEN_TICK, `tick is inside [${MIN_OPEN_TICK}, ${MAX_OPEN_TICK}]`);
let rejected = false;
try { tickForMarketCap(COIN_SUPPLY * 1e12); } catch { rejected = true; }
check(rejected, "a market cap that can't open is rejected");
