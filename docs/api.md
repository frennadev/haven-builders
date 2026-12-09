# Public API (/v1)

Read-only HTTP API for Haven on Elysium (chain 99901). Open CORS, no key. Rate limited per IP (120 requests a minute by default).

Base URL: `https://haven-api-hwim.onrender.com`

`GET /v1` lists the routes:

```
GET /v1/config
GET /v1/coins?sort=new|volume24h|mcap|progress&stage=&limit=&offset=
GET /v1/coins/:id
GET /v1/coins/:id/price
GET /v1/coins/:id/chart?interval=60|300|900|3600|14400|86400&limit=
GET /v1/coins/:id/trades?limit=&before=
GET /v1/coins/:id/quote?side=buy|sell&amount=<wei>&feeBps=0..100&slippageBps=
GET /v1/coins/:id/status
GET /v1/stocks
GET /v1/stocks/:symbolOrToken
GET /v1/integrators/:address
```

Amounts are strings of wei (18 decimals unless noted). Addresses are lower or mixed case; compare them case-insensitively. Timestamps are unix seconds.

## Coin ids

| Range | System |
| --- | --- |
| 1 to 1,000,000 | fair launch |
| 1,000,001 to 2,000,000 | quoted launch v1 |
| 2,000,001 to 3,000,000 | quoted launch v2 (stock tokens are quotes here) |
| above 3,000,000 | curve launch |

## `GET /v1/config`

Chain id, contract addresses, quote settings and the integrator router.

```json
{
  "chainId": 99901,
  "addresses": { "poolManager": "0xE2e1…", "quote2Factory": "0x8a2c…", "integratorRouter": "0xDF49…" },
  "integrator": { "router": "0xDF49092124646Be37e27193dBa35E8EF2fCDd19d", "maxFeeBps": 100 }
}
```

## `GET /v1/coins`

Query: `sort` (`new`, `volume24h`, `mcap`, `progress`), `stage`, `limit`, `offset`. Returns `{ "coins": [ … ] }` with each coin's id, token, name, symbol, creator, image, stage, trade fee and volume.

## `GET /v1/coins/:id`

One coin's details (as in the list).

## `GET /v1/coins/:id/price`

```json
{ "id": "3", "token": "0x7853…", "symbol": "HAVEN", "stage": "Graduating", "priceE18": "209356279292", "mcap": "…", "volume24h": "…", "quote": null, "hypeUsdE18": "59601500000000000000", "asOf": "1796777133" }
```

`priceE18` is the coin price in its quote asset × 1e18. `hypeUsdE18` is HYPE in USD × 1e18.

## `GET /v1/coins/:id/chart`

Query: `interval` in seconds (`60`, `300`, `900`, `3600`, `14400`, `86400`), `limit`. Returns `{ "interval": 3600, "candles": [{ "t", "open", "high", "low", "close", "volumeHype", "trades" }] }`.

## `GET /v1/coins/:id/trades`

Query: `limit`, `before` (a cursor from the previous response's `next`). Returns `{ "next", "trades": [{ "ts", "side", "opening", "sender", "trader", "hype", "tokens", "priceE18", "tx" }] }`.

## `GET /v1/coins/:id/status`

```json
{
  "id": "3",
  "stage": "Graduating",
  "listingOn": true,
  "graduated": true,
  "listed": false,
  "listing": null,
  "curve": null,
  "progress": { "volumeUsd": "…", "volumeTargetUsd": "…", "volumeBps": 626 },
  "graduationLog": []
}
```

- `stage`: `Created`, `OpeningBatch`, `Trading`, `Graduating`, `Listed` or `Failed`.
- `curve`: for curve coins, `{ available, progressBps, canGraduate, closed, liquidity, graduationLiquidity }`. `null` for other coins. `available: false` means the chain read failed, not that the curve is closed.
- `listing`: HyperCore listing details once listed.
- Coins quoted in a stock token do not graduate or list on HyperCore yet.

## `GET /v1/coins/:id/quote`

A read-only quote from the pool, with an optional integrator fee.

| Query | Meaning |
| --- | --- |
| `side` | `buy` (default) or `sell` |
| `amount` | positive integer in wei: quote in for a buy, coins in for a sell |
| `feeBps` | integrator fee, 0 to 100 (default 0) |
| `slippageBps` | 0 to 5000 (default 100) |

Buy response:

```json
{ "coinId": "3", "side": "buy", "quoteToken": "0x0000…", "poolKey": { "…": "…" }, "amountIn": "1000000000000000000", "integratorFee": "5000000000000000", "amountToPool": "995000000000000000", "coinsOut": "…", "minCoinsOut": "…", "feeBps": 50, "slippageBps": 100 }
```

Sell response has `coinsIn`, `amountFromPool`, `integratorFee`, `amountOut`, `minAmountOut`.

Errors: `400` bad parameter, `404` unknown coin, `422` no quote (the pool is not trading or the amount is too large), `502` the RPC provider is unavailable, retry shortly, `503` quotes not configured.

## `GET /v1/stocks`, `GET /v1/stocks/:symbolOrToken`

Haven's stock tokens with metadata and the vault price feed.

```json
{ "symbol": "hNVDA", "name": "NVIDIA", "token": "0xa6cb…", "vault": "0x4b70…", "decimals": 18, "underlying": "xyz:NVDA", "logo": "ipfs://…", "metadataURI": "ipfs://…", "usdPerTokenE18": "130650000000000000000", "hypePerTokenE18": "…", "health": { "priceAgeSecs": 161, "maxAge": 900, "stale": false, "paused": false } }
```

`/v1/stocks` returns `{ "stocks": [ … ] }`. Price fields are `null` when the feed can't be read. Treat `health.stale: true` as a stale USD value.

## `GET /v1/integrators/:address`

Launches attributed to an integrator address, and volume and fees per quote asset.

```json
{
  "integrator": "0x3c44…",
  "launches": [{ "factory": "0x…", "coinId": "2000006", "creator": "0x…", "token": "0x…", "quote": "0x…", "viaRouter": true, "block": "…", "tx": "0x…" }],
  "volume": [{ "quote": "0x0000000000000000000000000000000000000000", "trades": 12, "traders": 5, "volume": "…", "fees": "…" }]
}
```

`quote` `0x000…0` is HYPE. `400` for a malformed address.
