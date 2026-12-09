# @havenhl/sdk

TypeScript SDK (viem) for building on Haven: launch coins, quote and trade them on the curve (with an
optional integrator fee on top of Haven's), and read status, price, chart and stock token data on
Elysium (chain 99901).

Install from npm: `npm install @havenhl/sdk viem`. Or build it from this repo: `cd sdk && npm install && npm run build`.

## Setup

```ts
import { createWalletClient, custom } from "viem";
import { HavenClient, elysium } from "@havenhl/sdk";

const walletClient = createWalletClient({ chain: elysium, transport: custom(window.ethereum) });
const [account] = await walletClient.requestAddresses();

const haven = new HavenClient({
  walletClient: createWalletClient({ account, chain: elysium, transport: custom(window.ethereum) }),
  // Your site's payout address and fee (0..100 bps, on top of Haven's fee). Omit for no integrator.
  integrator: { address: "0xYourPayoutAddress", feeBps: 50 },
  // The HavenIntegratorRouter address ships in MAINNET_ADDRESSES; override it here if needed.
});
```

Reads use the public Elysium RPC (`https://rpc.elysium.kinetiq.xyz`) with a User-Agent header, which that
RPC requires. Pass `rpcUrl` or your own `publicClient` to change it, and `apiUrl` for the Haven read API.

## Quotes and trades

```ts
const coinId = 3000001n;

// Buy with 1 HYPE: integrator fee off the input, Haven's fee inside the pool, 1% slippage.
const q = await haven.quoteBuy({ coinId, amountIn: 10n ** 18n, slippageBps: 100 });
console.log(q.integratorFee, q.amountToPool, q.coinsOut, q.minCoinsOut);
const { hash } = await haven.buy({ coinId, amountIn: 10n ** 18n, slippageBps: 100 });

// Sell: integrator fee off the output; minAmountOut is what the seller gets after it.
await haven.sell({ coinId, coinsIn: 1_000_000n * 10n ** 18n, slippageBps: 100 });

// Coins quoted in a stock token work the same way; the SDK approves the quote token first.
await haven.buy({ coinId: 2000004n, amountIn: 5n * 10n ** 18n });

// Just the contract call (for your own wallet flow): { address, abi, functionName, args, value }.
const { tx } = await haven.buildBuy({ coinId, amountIn: 10n ** 18n, recipient: account });

// Skip the router (no integrator fee, direct Haven router):
await haven.buy({ coinId, amountIn: 10n ** 18n, integrator: null });
```

## Launching

```ts
// HYPE curve launch through the integrator router (attributed to your site).
const r = await haven.createCoin({ params: { name: "Builder Coin", symbol: "BLD", image: "ipfs://...", metadataURI: "ipfs://..." } });
if (r.mustAcceptCreator) await haven.acceptCreator(r.coinId); // the creator takes over creator fees

// Launch quoted in a stock token (an open quote on quote2): pick the opening tick.
import { startTickFor } from "@havenhl/sdk";
await haven.createCoin({ params: { name: "NVDA Fans", symbol: "NVF" }, quote: haven.stockToken("hNVDA").token, startTick: startTickFor(1_000_000) });

// Direct factory launch (creator = caller, optional opening commitment), no router:
await haven.createCoin({ params: { name: "Direct", symbol: "DRC" }, integrator: null, commitAmount: 10n ** 18n });
```

A launch through the router makes the router the coin's first creator, then proposes the caller; call
`acceptCreator(coinId)` once to take over creator fees. The opening-window commitment cannot go through the
router, so commit to the batch directly (or launch directly and attribute with the router's `registerLaunch`).

## Status, price, chart

```ts
const s = await haven.getStatus(coinId);
// { stage, graduated, listed, curve: { progressBps, canGraduate, closed, liquidity, graduationLiquidity }, listing }
const price = await haven.getPrice(coinId);               // priceE18, mcap, volume24h, quote, hypeUsdE18
const chart = await haven.getChart(coinId, { interval: 3600, limit: 200 }); // OHLCV candles
const coins = await haven.listCoins({ sort: "volume24h", limit: 20 });
const mine = await haven.getIntegratorStats("0xYourPayoutAddress"); // launches, volume, fees earned
```

## Stock tokens

```ts
haven.listStockTokens();                       // symbol, name, token, vault, logo, metadataURI
await haven.getStockTokenMetadata("hNVDA");    // on-chain name, symbol, decimals, totalSupply
await haven.getStockPrice("hNVDA");            // usdPerTokenE18 from the vault's keeper price, age, fresh
```

## Helpers

`splitBuy`, `splitSell`, `withSlippage`, `MAX_INTEGRATOR_FEE_BPS`, `systemOf(coinId)`, `startTickFor`,
the ABIs (`integratorRouterAbi`, `hypeFactoryAbi`, `quoteFactoryAbi`, ...), `MAINNET_ADDRESSES` and `STOCK_TOKENS`.

## Tests

`npm test` (mocked clients, no network).
