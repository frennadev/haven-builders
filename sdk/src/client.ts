import {
  maxUint256,
  zeroAddress,
  type Account,
  type Address,
  type Hash,
  type Hex,
  type PublicClient,
  type WalletClient,
} from "viem";
import {
  creatorFeesAbi,
  erc20Abi,
  hypeFactoryAbi,
  hypeRouterAbi,
  integratorRouterAbi,
  quoteFactoryAbi,
  quoteRouterAbi,
  stockVaultAbi,
  v4QuoterAbi,
} from "./abis.js";
import { CURVE_FIRST_ID, MAINNET_ADDRESSES, QUOTE2_FIRST_ID, QUOTE_FIRST_ID, STOCK_TOKENS, type HavenAddresses, type StockToken } from "./addresses.js";
import { HAVEN_API, elysiumPublicClient } from "./chain.js";
import { assertFeeBps, splitBuy, splitSell, withSlippage } from "./fees.js";

export type System = "curve" | "quote2" | "quote" | "fair";
export const STAGES = ["Created", "OpeningBatch", "Trading", "Graduating", "Listed", "Failed"] as const;
export type Stage = (typeof STAGES)[number];

export interface PoolKey {
  currency0: Address;
  currency1: Address;
  fee: number;
  tickSpacing: number;
  hooks: Address;
}

export interface CreateCoinParams {
  name: string;
  symbol: string;
  /** Coin trade fee in pips (1_000_000 = 100%), within the factory's bounds. Default 20_000 (2%). */
  tradeFeePips?: number;
  listingOn?: boolean;
  windowSecs?: number;
  salt?: Hex;
  burnBps?: number;
  image?: string;
  description?: string;
  website?: string;
  twitter?: string;
  telegram?: string;
  discord?: string;
  metadataURI?: string;
}

export interface Integrator {
  address: Address;
  /** 0..MAX_INTEGRATOR_FEE_BPS, on top of Haven's fee. */
  feeBps: number;
}

export interface HavenClientOptions {
  publicClient?: PublicClient;
  walletClient?: WalletClient;
  /** RPC used when no publicClient is given. Default the public Elysium RPC (with a User-Agent). */
  rpcUrl?: string;
  /** Haven read API (price, chart, listing status). Default the hosted haven-api. */
  apiUrl?: string;
  /** Override any address, e.g. `integratorRouter` once it is deployed. */
  addresses?: Partial<HavenAddresses>;
  /** Default integrator for trades and launches through the router. */
  integrator?: Integrator;
  fetch?: typeof fetch;
}

export interface BuyQuote {
  coinId: bigint;
  quoteToken: Address;
  amountIn: bigint;
  integratorFee: bigint;
  amountToPool: bigint;
  coinsOut: bigint;
  minCoinsOut: bigint;
}

export interface SellQuote {
  coinId: bigint;
  quoteToken: Address;
  coinsIn: bigint;
  amountFromPool: bigint;
  integratorFee: bigint;
  amountOut: bigint;
  minAmountOut: bigint;
}

export interface TxRequest {
  address: Address;
  abi: readonly unknown[];
  functionName: string;
  args: readonly unknown[];
  value?: bigint;
}


/** Coin id ranges: curve > 3,000,000 > quote2 > 2,000,000 > quote v1 > 1,000,000 > fair launch. */
export function systemOf(coinId: bigint): System {
  if (coinId > CURVE_FIRST_ID) return "curve";
  if (coinId > QUOTE2_FIRST_ID) return "quote2";
  if (coinId > QUOTE_FIRST_ID) return "quote";
  return "fair";
}

export function randomSalt(): Hex {
  const b = new Uint8Array(32);
  globalThis.crypto.getRandomValues(b);
  return `0x${[...b].map((x) => x.toString(16).padStart(2, "0")).join("")}` as Hex;
}

function toCreateTuple(p: CreateCoinParams) {
  return {
    name: p.name,
    symbol: p.symbol,
    tradeFeePips: p.tradeFeePips ?? 20_000,
    listingOn: p.listingOn ?? true,
    windowSecs: p.windowSecs ?? 300,
    salt: p.salt ?? randomSalt(),
    burnBps: p.burnBps ?? 0,
    image: p.image ?? "",
    description: p.description ?? "",
    website: p.website ?? "",
    twitter: p.twitter ?? "",
    telegram: p.telegram ?? "",
    discord: p.discord ?? "",
    metadataURI: p.metadataURI ?? "",
  };
}

export class HavenClient {
  readonly publicClient: PublicClient;
  readonly walletClient?: WalletClient;
  readonly addresses: HavenAddresses;
  readonly apiUrl: string;
  readonly integrator?: Integrator;
  private readonly fetcher: typeof fetch;

  constructor(opts: HavenClientOptions = {}) {
    this.publicClient = opts.publicClient ?? elysiumPublicClient(opts.rpcUrl);
    this.walletClient = opts.walletClient;
    this.addresses = { ...MAINNET_ADDRESSES, ...opts.addresses };
    this.apiUrl = (opts.apiUrl ?? HAVEN_API).replace(/\/$/, "");
    if (opts.integrator) assertFeeBps(opts.integrator.feeBps);
    this.integrator = opts.integrator;
    this.fetcher = opts.fetch ?? globalThis.fetch.bind(globalThis);
  }

  // ───────────── systems and pools ─────────────

  private factoryOf(coinId: bigint): { address: Address; quoted: boolean } {
    const A = this.addresses;
    switch (systemOf(coinId)) {
      case "curve": return { address: A.curveFactory, quoted: false };
      case "quote2": return { address: A.quote2Factory, quoted: true };
      case "quote": return { address: A.quoteFactory, quoted: true };
      default: return { address: A.factory, quoted: false };
    }
  }

  /** The fee contract where the coin's creator claims fees (and accepts a creator handover). */
  feesOf(coinId: bigint): Address {
    const A = this.addresses;
    return ({ curve: A.curveFees, quote2: A.quote2Fees, quote: A.quoteFees, fair: A.creatorFees } as const)[systemOf(coinId)];
  }

  private routerAddress(): Address {
    const r = this.addresses.integratorRouter;
    if (!r) throw new Error("integratorRouter is not configured yet: pass addresses.integratorRouter, or use the direct path");
    return r;
  }

  async getPoolKey(coinId: bigint): Promise<PoolKey> {
    const f = this.factoryOf(coinId);
    const k = (await this.publicClient.readContract({
      address: f.address,
      abi: f.quoted ? quoteFactoryAbi : hypeFactoryAbi,
      functionName: "poolKey",
      args: [coinId],
    })) as PoolKey;
    return { currency0: k.currency0, currency1: k.currency1, fee: Number(k.fee), tickSpacing: Number(k.tickSpacing), hooks: k.hooks };
  }

  // ───────────── quotes ─────────────

  private async quoteExactIn(key: PoolKey, zeroForOne: boolean, exactAmount: bigint): Promise<bigint> {
    const { result } = await this.publicClient.simulateContract({
      address: this.addresses.v4Quoter,
      abi: v4QuoterAbi,
      functionName: "quoteExactInputSingle",
      args: [{ poolKey: key, zeroForOne, exactAmount, hookData: "0x" }],
    });
    return (result as readonly [bigint, bigint])[0];
  }

  /** Coins out for `amountIn` (HYPE or quote wei), Haven's fee inside the pool, integrator fee taken first. */
  async quoteBuy(a: { coinId: bigint; amountIn: bigint; feeBps?: number; slippageBps?: number }): Promise<BuyQuote> {
    const key = await this.getPoolKey(a.coinId);
    const { fee, net } = splitBuy(a.amountIn, a.feeBps ?? this.integrator?.feeBps ?? 0);
    const coinsOut = await this.quoteExactIn(key, true, net);
    return {
      coinId: a.coinId, quoteToken: key.currency0, amountIn: a.amountIn, integratorFee: fee, amountToPool: net,
      coinsOut, minCoinsOut: withSlippage(coinsOut, a.slippageBps ?? 100),
    };
  }

  /** HYPE or quote out for `coinsIn`, integrator fee taken from the output. */
  async quoteSell(a: { coinId: bigint; coinsIn: bigint; feeBps?: number; slippageBps?: number }): Promise<SellQuote> {
    const key = await this.getPoolKey(a.coinId);
    const out = await this.quoteExactIn(key, false, a.coinsIn);
    const { fee, net } = splitSell(out, a.feeBps ?? this.integrator?.feeBps ?? 0);
    return {
      coinId: a.coinId, quoteToken: key.currency0, coinsIn: a.coinsIn, amountFromPool: out, integratorFee: fee,
      amountOut: net, minAmountOut: withSlippage(net, a.slippageBps ?? 100),
    };
  }

  // ───────────── trades ─────────────

  /**
   * The contract call for a buy. Through the integrator router when an integrator is set (and the
   * router is configured), otherwise the existing Haven router directly.
   */
  async buildBuy(a: {
    coinId: bigint; amountIn: bigint; recipient: Address; slippageBps?: number; integrator?: Integrator | null; minCoinsOut?: bigint;
  }): Promise<{ tx: TxRequest; quote: BuyQuote; spender?: Address; quoteToken: Address }> {
    const integ = a.integrator === undefined ? this.integrator : a.integrator ?? undefined;
    const feeBps = integ?.feeBps ?? 0;
    const quote = await this.quoteBuy({ coinId: a.coinId, amountIn: a.amountIn, feeBps, slippageBps: a.slippageBps });
    const key = await this.getPoolKey(a.coinId);
    const min = a.minCoinsOut ?? quote.minCoinsOut;
    const native = key.currency0 === zeroAddress;
    if (integ) {
      const router = this.routerAddress();
      const tx: TxRequest = native
        ? { address: router, abi: integratorRouterAbi, functionName: "buyWithHype", args: [key, min, a.recipient, integ.address, feeBps], value: a.amountIn }
        : { address: router, abi: integratorRouterAbi, functionName: "buyWithQuote", args: [key, a.amountIn, min, a.recipient, integ.address, feeBps] };
      return { tx, quote, spender: native ? undefined : router, quoteToken: key.currency0 };
    }
    if (native) {
      // The HYPE router pays the caller; the recipient is the sender.
      const tx: TxRequest = { address: this.hypeRouterOf(a.coinId), abi: hypeRouterAbi, functionName: "swapExactHypeForTokens", args: [key, min], value: a.amountIn };
      return { tx, quote, quoteToken: key.currency0 };
    }
    const qr = this.quoteRouterOf(a.coinId);
    return { tx: { address: qr, abi: quoteRouterAbi, functionName: "buyExactIn", args: [key, a.amountIn, min, a.recipient] }, quote, spender: qr, quoteToken: key.currency0 };
  }

  async buildSell(a: {
    coinId: bigint; coinsIn: bigint; recipient: Address; slippageBps?: number; integrator?: Integrator | null; minAmountOut?: bigint;
  }): Promise<{ tx: TxRequest; quote: SellQuote; spender: Address; coin: Address }> {
    const integ = a.integrator === undefined ? this.integrator : a.integrator ?? undefined;
    const feeBps = integ?.feeBps ?? 0;
    const quote = await this.quoteSell({ coinId: a.coinId, coinsIn: a.coinsIn, feeBps, slippageBps: a.slippageBps });
    const key = await this.getPoolKey(a.coinId);
    const min = a.minAmountOut ?? quote.minAmountOut;
    const native = key.currency0 === zeroAddress;
    if (integ) {
      const router = this.routerAddress();
      const tx: TxRequest = {
        address: router, abi: integratorRouterAbi, functionName: native ? "sellForHype" : "sellForQuote",
        args: [key, a.coinsIn, min, a.recipient, integ.address, feeBps],
      };
      return { tx, quote, spender: router, coin: key.currency1 };
    }
    if (native) {
      const r = this.hypeRouterOf(a.coinId);
      return { tx: { address: r, abi: hypeRouterAbi, functionName: "swapExactTokensForHype", args: [key, a.coinsIn, min] }, quote, spender: r, coin: key.currency1 };
    }
    const qr = this.quoteRouterOf(a.coinId);
    return { tx: { address: qr, abi: quoteRouterAbi, functionName: "sellExactIn", args: [key, a.coinsIn, min, a.recipient] }, quote, spender: qr, coin: key.currency1 };
  }

  /** Quote, approve the quote token if needed, then send the buy. Returns the tx hash and the quote used. */
  async buy(a: { coinId: bigint; amountIn: bigint; recipient?: Address; slippageBps?: number; integrator?: Integrator | null }) {
    const account = this.account();
    const built = await this.buildBuy({ ...a, recipient: a.recipient ?? account.address });
    if (built.spender) await this.ensureAllowance(built.quoteToken, built.spender, a.amountIn);
    return { hash: await this.send(built.tx), quote: built.quote };
  }

  /** Quote, approve the coin if needed, then send the sell. */
  async sell(a: { coinId: bigint; coinsIn: bigint; recipient?: Address; slippageBps?: number; integrator?: Integrator | null }) {
    const account = this.account();
    const built = await this.buildSell({ ...a, recipient: a.recipient ?? account.address });
    await this.ensureAllowance(built.coin, built.spender, a.coinsIn);
    return { hash: await this.send(built.tx), quote: built.quote };
  }

  private hypeRouterOf(coinId: bigint): Address {
    return systemOf(coinId) === "curve" ? this.addresses.curveRouter : this.addresses.router;
  }

  private quoteRouterOf(coinId: bigint): Address {
    return systemOf(coinId) === "quote2" ? this.addresses.quote2Router : this.addresses.quoteRouter;
  }

  // ───────────── launches ─────────────

  /**
   * The contract call for a launch.
   *  - quote omitted (or "HYPE"): a HYPE curve launch.
   *  - quote = a stock token (or any open quote) with `startTick`: a quote2 open-quote launch.
   *  - quote with no startTick: an admin-configured quote (quote2 `createCoin`).
   * With an integrator (and a configured router) it goes through the integrator router: the caller is
   * then proposed as creator and must call `acceptCreator(coinId)`. Without one it calls the factory
   * directly (creator = caller, optional opening commitment via `commitAmount`).
   */
  buildCreateCoin(a: {
    params: CreateCoinParams; quote?: Address | "HYPE"; startTick?: number; integrator?: Integrator | null; commitAmount?: bigint;
  }): { tx: TxRequest; approve?: { token: Address; spender: Address; amount: bigint } } {
    const p = toCreateTuple(a.params);
    const integ = a.integrator === undefined ? this.integrator : a.integrator ?? undefined;
    const hype = !a.quote || a.quote === "HYPE";
    const quote = hype ? zeroAddress : (a.quote as Address);
    if (integ) {
      if (a.commitAmount) throw new Error("an opening commitment cannot go through the integrator router; commit to the batch directly");
      const router = this.routerAddress();
      if (hype) return { tx: { address: router, abi: integratorRouterAbi, functionName: "createHypeCoin", args: [p, integ.address] } };
      if (a.startTick !== undefined) {
        // The factory round-trips 0.001 of the quote through the router (returned in the same call).
        return {
          tx: { address: router, abi: integratorRouterAbi, functionName: "createQuoteCoinAt", args: [p, quote, a.startTick, integ.address] },
          approve: { token: quote, spender: router, amount: 10n ** 15n },
        };
      }
      return { tx: { address: router, abi: integratorRouterAbi, functionName: "createQuoteCoin", args: [p, quote, integ.address] } };
    }
    const commit = a.commitAmount ?? 0n;
    if (hype) {
      return { tx: { address: this.addresses.curveFactory, abi: hypeFactoryAbi, functionName: "createCoin", args: [p], value: commit } };
    }
    const f = this.addresses.quote2Factory;
    if (a.startTick !== undefined) {
      // createCoinAt probes 0.001 of the quote from the caller (approve the factory); a commitment is
      // pulled by the batch (approve the batch separately).
      return {
        tx: { address: f, abi: quoteFactoryAbi, functionName: "createCoinAt", args: [p, quote, commit, a.startTick] },
        approve: { token: quote, spender: f, amount: 10n ** 15n },
      };
    }
    return { tx: { address: f, abi: quoteFactoryAbi, functionName: "createCoin", args: [p, quote, commit] } };
  }

  /** Simulate (to read the new coin id and token), approve the probe amount if needed, then send. */
  async createCoin(a: Parameters<HavenClient["buildCreateCoin"]>[0]): Promise<{ hash: Hash; coinId: bigint; token: Address; mustAcceptCreator: boolean }> {
    const account = this.account();
    const built = this.buildCreateCoin(a);
    if (built.approve) await this.ensureAllowance(built.approve.token, built.approve.spender, built.approve.amount);
    const { result } = await this.publicClient.simulateContract({ ...(built.tx as object), account } as never);
    const [coinId, token] = result as readonly [bigint, Address];
    const hash = await this.send(built.tx);
    return { hash, coinId, token, mustAcceptCreator: built.tx.abi === integratorRouterAbi };
  }

  /** Who may call acceptCreator for a coin (non-zero after a router launch until accepted). */
  async pendingCreator(coinId: bigint): Promise<Address> {
    return (await this.publicClient.readContract({ address: this.feesOf(coinId), abi: creatorFeesAbi, functionName: "pendingCreator", args: [coinId] })) as Address;
  }

  /** Take over the creator role (and creator fees) of a coin launched through the integrator router. */
  async acceptCreator(coinId: bigint): Promise<Hash> {
    return this.send({ address: this.feesOf(coinId), abi: creatorFeesAbi, functionName: "acceptCreator", args: [coinId] });
  }

  // ───────────── status, price, chart ─────────────

  /** On-chain stage and, for curve coins, progress to graduation; HyperCore listing from the API. */
  async getStatus(coinId: bigint) {
    const f = this.factoryOf(coinId);
    const stageN = Number(await this.publicClient.readContract({ address: f.address, abi: f.quoted ? quoteFactoryAbi : hypeFactoryAbi, functionName: "stage", args: [coinId] }));
    const stage: Stage = STAGES[stageN] ?? "Created";
    let curve: { progressBps: number; canGraduate: boolean; closed: boolean; liquidity: bigint; graduationLiquidity: bigint } | null = null;
    if (systemOf(coinId) === "curve") {
      const rd = (functionName: string) =>
        this.publicClient.readContract({ address: f.address, abi: hypeFactoryAbi, functionName, args: [coinId] } as never) as Promise<unknown>;
      const [progressBps, canGraduate, closed, liquidity, target] = await Promise.all([
        rd("progressBps"), rd("canGraduate"), rd("curveClosed"), rd("curveLiquidity"), rd("graduationLiquidityOf"),
      ]);
      curve = { progressBps: Number(progressBps), canGraduate: Boolean(canGraduate), closed: Boolean(closed), liquidity: BigInt(liquidity as bigint), graduationLiquidity: BigInt(target as bigint) };
    }
    let listing: { coreTokenIndex: string; spotIndex: string; ticker: string; tx: string } | null = null;
    try {
      listing = (await this.api<{ listing: typeof listing }>(`/v1/coins/${coinId}/status`)).listing ?? null;
    } catch {
      listing = null;
    }
    return { coinId, stage, graduated: stage === "Graduating" || stage === "Listed", listed: stage === "Listed" || listing !== null, curve, listing };
  }

  /** Last price (quote wei per coin × 1e18), market cap and 24h volume, from the Haven API. */
  getPrice(coinId: bigint) {
    return this.api<{ priceE18: string | null; mcap: string | null; volume24h: string; quote: unknown; hypeUsdE18: string | null; stage: string }>(`/v1/coins/${coinId}/price`);
  }

  /** OHLCV candles. interval in seconds: 60, 300, 900, 3600, 14400 or 86400. */
  getChart(coinId: bigint, o: { interval?: number; limit?: number } = {}) {
    const q = new URLSearchParams({ interval: String(o.interval ?? 300), limit: String(o.limit ?? 300) });
    return this.api<{ interval: number; candles: { t: string; open: string; high: string; low: string; close: string; volumeHype: string; trades: number }[] }>(
      `/v1/coins/${coinId}/chart?${q}`,
    );
  }

  getCoin(coinId: bigint) {
    return this.api<Record<string, unknown>>(`/v1/coins/${coinId}`);
  }

  listCoins(o: { sort?: "new" | "volume24h" | "mcap" | "progress"; stage?: Stage; limit?: number; offset?: number } = {}) {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(o)) if (v !== undefined) q.set(k, String(v));
    return this.api<{ coins: Record<string, unknown>[] }>(`/v1/coins${q.size ? `?${q}` : ""}`);
  }

  getIntegratorStats(address: Address) {
    return this.api<{ launches: unknown[]; volume: { quote: string; trades: number; traders: number; volume: string; fees: string }[] }>(
      `/v1/integrators/${address}`,
    );
  }

  // ───────────── stock tokens ─────────────

  listStockTokens(): readonly StockToken[] {
    return STOCK_TOKENS;
  }

  stockToken(symbolOrToken: string): StockToken {
    const k = symbolOrToken.toLowerCase();
    const s = STOCK_TOKENS.find((t) => t.symbol.toLowerCase() === k || t.token.toLowerCase() === k);
    if (!s) throw new Error(`unknown stock token ${symbolOrToken}`);
    return s;
  }

  /** On-chain name, symbol, decimals and supply of a stock token. */
  async getStockTokenMetadata(symbolOrToken: string) {
    const s = this.stockToken(symbolOrToken);
    const rd = (functionName: string) => this.publicClient.readContract({ address: s.token, abi: erc20Abi, functionName } as never) as Promise<unknown>;
    const [name, symbol, decimals, totalSupply] = await Promise.all([rd("name"), rd("symbol"), rd("decimals"), rd("totalSupply")]);
    return { ...s, name: String(name), symbol: String(symbol), decimals: Number(decimals), totalSupply: BigInt(totalSupply as bigint) };
  }

  /** The vault's keeper-posted price: USD per token × 1e18 (the vault posts USDC 6 dp), its age and freshness. */
  async getStockPrice(symbolOrToken: string, nowSecs: number = Math.floor(Date.now() / 1000)) {
    const s = this.stockToken(symbolOrToken);
    const rd = (functionName: string) => this.publicClient.readContract({ address: s.vault, abi: stockVaultAbi, functionName } as never) as Promise<unknown>;
    const [price, priceAt, maxAge, paused] = await Promise.all([rd("price"), rd("priceAt"), rd("maxAge"), rd("paused")]);
    const at = Number(priceAt);
    return {
      symbol: s.symbol,
      token: s.token,
      usdPerTokenE18: BigInt(price as bigint) * 10n ** 12n,
      priceAt: at,
      ageSecs: Math.max(0, nowSecs - at),
      fresh: !paused && nowSecs - at <= Number(maxAge),
      paused: Boolean(paused),
    };
  }

  // ───────────── plumbing ─────────────

  private account(): Account {
    const acc = this.walletClient?.account;
    if (!acc) throw new Error("a walletClient with an account is required to send transactions");
    return acc;
  }

  private async send(tx: TxRequest): Promise<Hash> {
    const account = this.account();
    return this.walletClient!.writeContract({ ...(tx as object), account, chain: this.walletClient!.chain ?? null } as never);
  }

  /** Approve `spender` for `amount` of `token` if the current allowance is lower. */
  async ensureAllowance(token: Address, spender: Address, amount: bigint, opts: { infinite?: boolean } = {}): Promise<Hash | undefined> {
    const owner = this.account().address;
    const current = (await this.publicClient.readContract({ address: token, abi: erc20Abi, functionName: "allowance", args: [owner, spender] })) as bigint;
    if (current >= amount) return undefined;
    const hash = await this.send({ address: token, abi: erc20Abi, functionName: "approve", args: [spender, opts.infinite ? maxUint256 : amount] });
    await this.publicClient.waitForTransactionReceipt({ hash });
    return hash;
  }

  private async api<T>(path: string): Promise<T> {
    const res = await this.fetcher(`${this.apiUrl}${path}`, { headers: { accept: "application/json" } });
    if (!res.ok) throw new Error(`Haven API ${res.status} for ${path}`);
    return (await res.json()) as T;
  }
}

