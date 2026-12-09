# Integrator router

The `HavenIntegratorRouter` contract lets any site run Haven launches and trades under its
own brand. It wraps the existing, already-deployed routers and factories; nothing in the core is redeployed.

## Fees

- Haven's platform fee is unchanged. Every trade is an ordinary trade through the existing HYPE router
  (curve coins) or quote2 router (coins quoted in an ERC-20, stock tokens such as hNVDA included), so the
  pool hook charges the coin's trade fee exactly as on havenhl.xyz and, except on stock-token-quoted coins,
  the platform part keeps flowing to the fee vaults and the FeeSplitter. On stock-token-quoted coins,
  platform fees collect in QuoteFees and are periodically swapped to HYPE by the StockFeeSweeper and sent
  to the FeeSplitter.
- On top of that, the integrator may charge `feeBps` (0 to `MAX_INTEGRATOR_FEE_BPS` = 100, i.e. 1%), paid
  straight to the `integrator` address in the trade's quote asset (HYPE or the quote token).
- `integrator == address(0)` or `feeBps == 0` means no integrator fee. Above 100 bps the call reverts.
- Buys: fee on input. `gross * feeBps / 10_000` is set aside, the rest is traded; `minTokens` applies to
  the traded (net) amount. On exact-out buys the fee is recomputed on what was actually spent and the rest
  is refunded.
- Sells: fee on output. `minOut` is checked against what the seller receives after the fee.

## Functions

| Pool | Buy (exact in) | Buy (exact out) | Sell (exact in) |
|---|---|---|---|
| HYPE curve | `buyWithHype(key, minTokens, to, integrator, feeBps)` payable | `buyExactTokensWithHype(key, tokensOut, to, integrator, feeBps)` payable | `sellForHype(key, tokensIn, minHypeOut, to, integrator, feeBps)` |
| Quoted (stock tokens) | `buyWithQuote(key, quoteIn, minTokens, to, integrator, feeBps)` | `buyExactTokensWithQuote(key, tokensOut, maxQuoteIn, to, integrator, feeBps)` | `sellForQuote(key, tokensIn, minQuoteOut, to, integrator, feeBps)` |

Approve the integrator router (not the core router) for the quote token on buys and for the coin on sells.

Launches:

- `createHypeCoin(params, integrator)`, `createQuoteCoin(params, quote, integrator)` (admin-configured quote),
  `createQuoteCoinAt(params, quote, startTick, integrator)` (open quotes; stock tokens are open quotes on quote2).
  The core records msg.sender as creator, so the router is the first creator; it immediately proposes the
  caller, who calls `acceptCreator(coinId)` on the coin's fee contract (CreatorFees / QuoteFees) to take
  over creator fees. The token's on-chain `creator()` field stays the router address. The opening-window
  commitment cannot go through the router (the batch credits msg.sender), so the creator commits directly.
  The user salt is mixed with msg.sender.
- `registerLaunch(factory, coinId, integrator)`: for a coin created directly on the factory (creator role and
  opening commitment untouched), its current creator can attribute it to an integrator, once.

## Events (for the indexer)

- `IntegratorLaunch(integrator, factory, coinId, token, creator, quote, viaRouter)`; for `viaRouter` launches
  `creator` is the real creator (the core `CoinCreated` event shows the router).
- `IntegratorTrade(integrator, coinId, trader, recipient, quote, isBuy, quoteAmount, coinAmount, integratorFee, feeBps)`;
  `quoteAmount` is what went into / came out of the pool before the integrator fee.

## Address

Elysium mainnet (chain 99901): `0xDF49092124646Be37e27193dBa35E8EF2fCDd19d`. `GET https://haven-api-hwim.onrender.com/v1/config` returns it too (`integrator.router`).
