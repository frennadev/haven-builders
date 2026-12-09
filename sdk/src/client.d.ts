import { type Address, type Hash, type Hex, type PublicClient, type WalletClient } from "viem";
import { type HavenAddresses, type StockToken } from "./addresses.js";
export type System = "curve" | "quote2" | "quote" | "fair";
export declare const STAGES: readonly ["Created", "OpeningBatch", "Trading", "Graduating", "Listed", "Failed"];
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
export declare function systemOf(coinId: bigint): System;
export declare function randomSalt(): Hex;
export declare class HavenClient {
    readonly publicClient: PublicClient;
    readonly walletClient?: WalletClient;
    readonly addresses: HavenAddresses;
    readonly apiUrl: string;
    readonly integrator?: Integrator;
    private readonly fetcher;
    constructor(opts?: HavenClientOptions);
    private factoryOf;
    /** The fee contract where the coin's creator claims fees (and accepts a creator handover). */
    feesOf(coinId: bigint): Address;
    private routerAddress;
    getPoolKey(coinId: bigint): Promise<PoolKey>;
    private quoteExactIn;
    /** Coins out for `amountIn` (HYPE or quote wei), Haven's fee inside the pool, integrator fee taken first. */
    quoteBuy(a: {
        coinId: bigint;
        amountIn: bigint;
        feeBps?: number;
        slippageBps?: number;
    }): Promise<BuyQuote>;
    /** HYPE or quote out for `coinsIn`, integrator fee taken from the output. */
    quoteSell(a: {
        coinId: bigint;
        coinsIn: bigint;
        feeBps?: number;
        slippageBps?: number;
    }): Promise<SellQuote>;
    /**
     * The contract call for a buy. Through the integrator router when an integrator is set (and the
     * router is configured), otherwise the existing Haven router directly.
     */
    buildBuy(a: {
        coinId: bigint;
        amountIn: bigint;
        recipient: Address;
        slippageBps?: number;
        integrator?: Integrator | null;
        minCoinsOut?: bigint;
    }): Promise<{
        tx: TxRequest;
        quote: BuyQuote;
        spender?: Address;
        quoteToken: Address;
    }>;
    buildSell(a: {
        coinId: bigint;
        coinsIn: bigint;
        recipient: Address;
        slippageBps?: number;
        integrator?: Integrator | null;
        minAmountOut?: bigint;
    }): Promise<{
        tx: TxRequest;
        quote: SellQuote;
        spender: Address;
        coin: Address;
    }>;
    /** Quote, approve the quote token if needed, then send the buy. Returns the tx hash and the quote used. */
    buy(a: {
        coinId: bigint;
        amountIn: bigint;
        recipient?: Address;
        slippageBps?: number;
        integrator?: Integrator | null;
    }): Promise<{
        hash: `0x${string}`;
        quote: BuyQuote;
    }>;
    /** Quote, approve the coin if needed, then send the sell. */
    sell(a: {
        coinId: bigint;
        coinsIn: bigint;
        recipient?: Address;
        slippageBps?: number;
        integrator?: Integrator | null;
    }): Promise<{
        hash: `0x${string}`;
        quote: SellQuote;
    }>;
    private hypeRouterOf;
    private quoteRouterOf;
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
        params: CreateCoinParams;
        quote?: Address | "HYPE";
        startTick?: number;
        integrator?: Integrator | null;
        commitAmount?: bigint;
    }): {
        tx: TxRequest;
        approve?: {
            token: Address;
            spender: Address;
            amount: bigint;
        };
    };
    /** Simulate (to read the new coin id and token), approve the probe amount if needed, then send. */
    createCoin(a: Parameters<HavenClient["buildCreateCoin"]>[0]): Promise<{
        hash: Hash;
        coinId: bigint;
        token: Address;
        mustAcceptCreator: boolean;
    }>;
    /** Who may call acceptCreator for a coin (non-zero after a router launch until accepted). */
    pendingCreator(coinId: bigint): Promise<Address>;
    /** Take over the creator role (and creator fees) of a coin launched through the integrator router. */
    acceptCreator(coinId: bigint): Promise<Hash>;
    /** On-chain stage and, for curve coins, progress to graduation; HyperCore listing from the API. */
    getStatus(coinId: bigint): Promise<{
        coinId: bigint;
        stage: "Created" | "OpeningBatch" | "Trading" | "Graduating" | "Listed" | "Failed";
        graduated: boolean;
        listed: boolean;
        curve: {
            progressBps: number;
            canGraduate: boolean;
            closed: boolean;
            liquidity: bigint;
            graduationLiquidity: bigint;
        } | null;
        listing: null;
    }>;
    /** Last price (quote wei per coin × 1e18), market cap and 24h volume, from the Haven API. */
    getPrice(coinId: bigint): Promise<{
        priceE18: string | null;
        mcap: string | null;
        volume24h: string;
        quote: unknown;
        hypeUsdE18: string | null;
        stage: string;
    }>;
    /** OHLCV candles. interval in seconds: 60, 300, 900, 3600, 14400 or 86400. */
    getChart(coinId: bigint, o?: {
        interval?: number;
        limit?: number;
    }): Promise<{
        interval: number;
        candles: {
            t: string;
            open: string;
            high: string;
            low: string;
            close: string;
            volumeHype: string;
            trades: number;
        }[];
    }>;
    getCoin(coinId: bigint): Promise<Record<string, unknown>>;
    listCoins(o?: {
        sort?: "new" | "volume24h" | "mcap" | "progress";
        stage?: Stage;
        limit?: number;
        offset?: number;
    }): Promise<{
        coins: Record<string, unknown>[];
    }>;
    getIntegratorStats(address: Address): Promise<{
        launches: unknown[];
        volume: {
            quote: string;
            trades: number;
            traders: number;
            volume: string;
            fees: string;
        }[];
    }>;
    listStockTokens(): readonly StockToken[];
    stockToken(symbolOrToken: string): StockToken;
    /** On-chain name, symbol, decimals and supply of a stock token. */
    getStockTokenMetadata(symbolOrToken: string): Promise<{
        name: string;
        symbol: string;
        decimals: number;
        totalSupply: bigint;
        underlying: string;
        token: Address;
        vault: Address;
        logo: string;
        metadataURI: string;
    }>;
    /** The vault's keeper-posted price: USD per token × 1e18 (the vault posts USDC 6 dp), its age and freshness. */
    getStockPrice(symbolOrToken: string, nowSecs?: number): Promise<{
        symbol: string;
        token: `0x${string}`;
        usdPerTokenE18: bigint;
        priceAt: number;
        ageSecs: number;
        fresh: boolean;
        paused: boolean;
    }>;
    private account;
    private send;
    /** Approve `spender` for `amount` of `token` if the current allowance is lower. */
    ensureAllowance(token: Address, spender: Address, amount: bigint, opts?: {
        infinite?: boolean;
    }): Promise<Hash | undefined>;
    private api;
}
