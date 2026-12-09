// Read-only. List Haven's stock tokens, their on-chain metadata and their price feed freshness.
// Works against the local fork or the public RPC (RPC_URL).
import { fmt, check, step } from "../src/log.js";
import { loadEnv, makeClients } from "../src/env.js";

const env = loadEnv();
const { haven, publicClient } = makeClients(env);

step("Stock tokens");
const block = await publicClient.getBlock();
const now = Number(block.timestamp); // use chain time, so a fork that was warped still reads right

const rows = [];
for (const s of haven.listStockTokens()) {
  const [meta, price] = await Promise.all([haven.getStockTokenMetadata(s.symbol), haven.getStockPrice(s.symbol, now)]);
  rows.push({
    symbol: s.symbol,
    name: meta.name,
    token: s.token,
    "USD per token": Number(fmt(price.usdPerTokenE18, 18, 4)),
    "price age (s)": price.ageSecs,
    fresh: price.fresh,
  });
}
console.table(rows.slice(0, 8));
console.log(`... ${rows.length} stock tokens in total`);

// `fresh` is false when the keeper hasn't posted a price within the vault's maxAge, or the vault is paused.
// The price feed is the stock token's own vault price. A coin quoted in a stock token trades on its own pool
// price, so a stale feed doesn't stop trading, but treat any USD figure you show as stale when fresh is false.
check(rows.length > 0, "stock tokens listed");
check(rows.every((r) => r["USD per token"] > 0), "every token has a price");
