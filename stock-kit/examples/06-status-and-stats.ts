// Read-only. Coin status on chain (works for any coin, including a fork one) and the public /v1 API
// (hosted, so it only knows real coins). Needs a network connection for the /v1 part.
import { loadEnv, makeClients } from "../src/env.js";
import { loadState } from "../src/state.js";
import { check, step } from "../src/log.js";

const env = loadEnv();
const { haven } = makeClients(env);

step("On-chain status (SDK)");
let coinId: bigint | undefined;
try { coinId = BigInt(loadState().coinId); } catch { /* no sandbox coin: skip */ }
if (coinId !== undefined) {
  const s = await haven.getStatus(coinId);
  console.log(s);
  // Stage is OpeningBatch -> Trading. Coins quoted in a stock token don't graduate or list on HyperCore yet,
  // so `curve` is null and `listed` stays false for them.
  check(typeof s.stage === "string", "status read from the chain");
  check(s.graduated === false && s.listed === false, "a stock-quoted coin is not graduated or listed");
}

step("Public /v1 API");
const get = async (path: string) => {
  const r = await fetch(`${env.apiUrl}${path}`, { headers: { accept: "application/json" } });
  return { status: r.status, body: (await r.json().catch(() => null)) as any };
};
const root = await get("/v1");
check(root.status === 200 && Array.isArray(root.body?.endpoints), "GET /v1 lists the endpoints");
const cfg = await get("/v1/config");
check(cfg.status === 200 && cfg.body?.integrator?.router, `GET /v1/config returns the router address (${cfg.body?.integrator?.router})`);

// Status and quotes for a real coin come from /v1/coins/:id/status and /v1/coins/:id/quote.
const coins = await get("/v1/coins?sort=volume24h&limit=3");
const first = coins.body?.coins?.[0] ?? coins.body?.[0];
if (first?.coinId ?? first?.id) {
  const id = first.coinId ?? first.id;
  const st = await get(`/v1/coins/${id}/status`);
  console.log(`GET /v1/coins/${id}/status ->`, st.status, JSON.stringify(st.body).slice(0, 200));
}

// Integrator stats: launches and volume attributed to your payout address, per quote asset.
const stats = await get(`/v1/integrators/${env.integrator.address}`);
check(stats.status === 200 && Array.isArray(stats.body?.launches) && Array.isArray(stats.body?.volume), "GET /v1/integrators/:address returns launches and volume");
console.log(`integrator ${env.integrator.address}: ${stats.body.launches.length} launches, ${stats.body.volume.length} quote assets with volume`);
console.log("(a sandbox fork's launches are not on the hosted indexer, so a fresh address shows none)");

const stocks = await get("/v1/stocks");
check(stocks.status === 200 && Array.isArray(stocks.body?.stocks), "GET /v1/stocks returns the stock tokens");
