// Sandbox only (sends transactions). Launch a coin quoted in a stock token through the integrator router.
import { STOCK_TOKENS } from "@havenhl/sdk";
import { loadEnv, makeClients, requireSandbox } from "../src/env.js";
import { dealStockToken } from "../src/sandbox.js";
import { tickForMarketCap } from "../src/market.js";
import { saveState } from "../src/state.js";
import { check, step } from "../src/log.js";

const env = loadEnv();
requireSandbox(env);
const { haven, publicClient } = makeClients(env);
const me = env.account.address;

step("Launch a coin quoted in hNVDA");
const quote = haven.stockToken("hNVDA");
// On a fork we can give ourselves some stock tokens. On the real chain you'd hold them already.
// A launch needs 0.001 of the quote for the factory's probe (it is returned in the same call).
await dealStockToken(publicClient, quote.token, me, 1_000n * 10n ** 18n);

const startTick = tickForMarketCap(1_000); // opens at a market cap of 1,000 hNVDA
console.log(`integrator ${env.integrator.address}, fee ${env.integrator.feeBps} bps, start tick ${startTick}`);

// createCoin approves the probe amount, simulates (to read the coin id), then sends through the router
// because an integrator is set. Without an integrator it would call the factory directly.
const r = await haven.createCoin({
  params: {
    name: "Sandbox Coin",
    symbol: "SBX",
    description: "A coin created in the sandbox.",
    // Coins quoted in a stock token can't graduate or list on HyperCore yet, so opt out of the listing slice
    // (the SDK default is on). With it on, that slice would sit in the fee contract with nothing to release it.
    listingOn: false,
    // Metadata is pinned through the Haven API in production (POST /uploads/metadata). The sandbox skips it.
    metadataURI: "",
  },
  quote: quote.token,
  startTick,
});
const rc = await publicClient.waitForTransactionReceipt({ hash: r.hash });
check(rc.status === "success", `launch confirmed (coin id ${r.coinId})`);
check(r.mustAcceptCreator, "created through the router: the launcher still has to accept the creator role");
check(STOCK_TOKENS.some((s) => s.token.toLowerCase() === quote.token.toLowerCase()), "quote is a Haven stock token");

const status = await haven.getStatus(r.coinId);
console.log(`stage: ${status.stage}`);
check(status.stage === "OpeningBatch", "a new stock-quoted coin starts in its opening window");

saveState({ coinId: String(r.coinId), token: r.token, quote: quote.symbol, startTick, launchTx: r.hash });
console.log(`token ${r.token}`);
