# @havenhl/stock-kit

Runnable examples and a local sandbox for building on coins quoted in Haven **stock tokens** (hNVDA, hTSLA and the rest) with [`@havenhl/sdk`](../sdk) and the integrator router. Not published to npm.

Every example that sends a transaction refuses to run unless `RPC_URL` is a local address. The sandbox runs on a **local fork only** and never sends anything to the real chain.

## Run it

Needs Node 20+ and [Foundry](https://getfoundry.sh) (`anvil`).

```bash
cd stock-kit
npm install
npm run sandbox
```

`npm run sandbox` starts `anvil` as a fork of Elysium mainnet (chain 99901) on `127.0.0.1:8545`, funds two test accounts, checks the deployed router is on the fork, runs the six examples in order, prints PASS/FAIL for each, and stops anvil. It takes about a minute. Useful flags:

```bash
npm run sandbox -- --keep                   # leave the fork running (RPC_URL=http://127.0.0.1:8545) to experiment
npm run sandbox -- --port 8546              # another port
npm run sandbox -- --fork-url https://...   # your own Elysium RPC, if the public one is rate limiting
```

Run one example against a fork you started with `--keep` (they share state through `.sandbox/state.json`):

```bash
npx tsx examples/03-launch-through-router.ts
```

### What the sandbox does

| Step | Where |
| --- | --- |
| Forks Elysium mainnet with `anvil --hardfork cancun` and a `User-Agent` (the public RPC needs one) | `scripts/sandbox.ts` |
| Gives test accounts HYPE with `anvil_setBalance` | `src/sandbox.ts` `dealHype` |
| Gives them stock tokens by writing the token's balance mapping (storage slot 0) with `anvil_setStorageAt` | `dealStockToken` |
| Jumps the fork's clock past the opening window and settles the empty opening batch so trading opens | `openTrading` |
| Uses the deployed router `0xDF49092124646Be37e27193dBa35E8EF2fCDd19d` | `sdk/src/addresses.ts` |

The public RPC can rate-limit a fork's reads (HTTP 429). The sandbox retries inside anvil and re-runs a read-only example once; if it still fails, wait a minute or pass `--fork-url`.

## The examples

| File | What it shows | Sends tx |
| --- | --- | --- |
| `01-list-stock-tokens.ts` | List the stock tokens, their on-chain metadata and price feed with its age and freshness (`getStockPrice`) | no |
| `02-opening-tick.ts` | Turn an opening market cap (in whole quote tokens) into a start tick, and back | no |
| `03-launch-through-router.ts` | Launch a coin quoted in hNVDA through the router with an integrator address and `feeBps` | yes |
| `04-accept-creator.ts` | `pendingCreator`, then `acceptCreator` | yes |
| `05-quote-buy-sell.ts` | Open trading (sandbox clock jump), quote, buy and sell with the integrator fee, and check the fee reached the integrator address | yes |
| `06-status-and-stats.ts` | Coin status on chain, then `/v1` reads: config, stocks, a coin's status, integrator stats | no |

## Concepts

**Stock tokens.** `haven.listStockTokens()` lists them (symbol, token, vault, logo). They are 18-decimal tokens. `getStockPrice` reads the vault's keeper-posted USD price, its age and `fresh` (false when the price is older than the vault's `maxAge` or the vault is paused). A coin quoted in a stock token trades on its own pool price; the feed is for showing USD values, so show a stale marker when `fresh` is false.

**Opening market cap and tick.** A coin has 1,000,000,000 whole coins. `startTick` is the opening price as a tick (coin wei per quote wei). `tickForMarketCap(1000)` (in `src/market.ts`, built on the SDK's `startTickFor`) gives the tick for an opening market cap of 1,000 whole stock tokens. Ticks sit on a grid of 60 and must be in `[-200040, 450000]`.

**Launching through the router.**

```ts
const haven = new HavenClient({ publicClient, walletClient, integrator: { address: "0xYourPayout", feeBps: 50 } });
const r = await haven.createCoin({
  params: { name: "My Coin", symbol: "MYC", listingOn: false, metadataURI },
  quote: haven.stockToken("hNVDA").token,
  startTick: tickForMarketCap(1_000),
});
// r.mustAcceptCreator === true: the launcher takes over the creator role in a second transaction.
await haven.acceptCreator(r.coinId);
```

`feeBps` is capped at 100 (`MAX_INTEGRATOR_FEE_BPS`; the SDK and router reject more). The launch approves a small probe amount of the quote token first. The router can't make an opening commitment; a coin launched through it has an empty opening batch.

**Opening window.** A new stock-quoted coin is in `OpeningBatch` for a short window. With no commitments, anyone can call `settle(coinId)` on the quote2 batch once the window and the grace period have passed, and the coin moves to `Trading`. The Haven keeper does this on the real chain. The sandbox does it for you (`openTrading`).

**Quote, buy, sell.**

```ts
const q = await haven.quoteBuy({ coinId, amountIn, slippageBps: 100 }); // integratorFee, amountToPool, coinsOut, minCoinsOut
await haven.buy({ coinId, amountIn, slippageBps: 100 });                // approves the quote token, then sends
const s = await haven.quoteSell({ coinId, coinsIn });                   // amountFromPool, integratorFee, amountOut, minAmountOut
await haven.sell({ coinId, coinsIn });
```

Your fee comes off the input on a buy and off the output on a sell, on top of Haven's. `haven.buy` returns when the transaction is sent; wait for the receipt before you read balances.

**Status and graduation.** `haven.getStatus(coinId)` returns `stage` (`OpeningBatch`, `Trading`, and for curve coins `Graduating` / `Listed`), `graduated`, `listed` and, for curve coins, curve progress. Coins quoted in a stock token do not graduate or list on HyperCore yet, so `curve` is null and `listed` is false, and `listingOn: false` is the right setting for them.

**Public `/v1` API.** `GET /v1` lists the endpoints. The ones used here: `/v1/config` (router address and fee cap), `/v1/stocks` (stock tokens with prices), `/v1/coins/:id/status`, `/v1/coins/:id/quote`, and `/v1/integrators/:address` (launches and volume attributed to your address, per quote asset). The hosted API only knows real coins, so a sandbox coin won't appear there.

## Tests

`npm test` runs the tick maths and the sandbox guard. `npm run typecheck` checks the examples.
