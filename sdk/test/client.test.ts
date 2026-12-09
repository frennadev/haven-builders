import { describe, expect, it, vi } from "vitest";
import { zeroAddress, type Address, type PublicClient, type WalletClient } from "viem";
import {
  HavenClient,
  MAINNET_ADDRESSES,
  MAX_INTEGRATOR_FEE_BPS,
  STOCK_TOKENS,
  elysium,
  integratorRouterAbi,
  splitBuy,
  splitSell,
  startTickFor,
  systemOf,
  withSlippage,
} from "../src/index.js";

const E18 = 10n ** 18n;
const ROUTER = "0x00000000000000000000000000000000000000f1" as Address;
const SITE = "0x00000000000000000000000000000000000051e0" as Address;
const ME = "0x00000000000000000000000000000000000000a1" as Address;
const COIN = "0x00000000000000000000000000000000000000bb" as Address;
const NVDA = STOCK_TOKENS.find((s) => s.symbol === "hNVDA")!;
const CURVE_ID = 3_000_001n;
const STOCK_ID = 2_000_004n;

function mocks(o: { allowance?: bigint } = {}) {
  const sims: any[] = [];
  const writes: any[] = [];
  const reads: any[] = [];
  const publicClient = {
    readContract: vi.fn(async (p: any) => {
      reads.push(p);
      switch (p.functionName) {
        case "poolKey":
          return p.args[0] === CURVE_ID
            ? { currency0: zeroAddress, currency1: COIN, fee: 0, tickSpacing: 60, hooks: MAINNET_ADDRESSES.curveHook }
            : { currency0: NVDA.token, currency1: COIN, fee: 0, tickSpacing: 60, hooks: MAINNET_ADDRESSES.quote2Hook };
        case "allowance": return o.allowance ?? 0n;
        case "stage": return 2;
        case "progressBps": return 5000n;
        case "canGraduate": return false;
        case "curveClosed": return false;
        case "curveLiquidity": return 500n * E18;
        case "graduationLiquidityOf": return 1000n * E18;
        case "pendingCreator": return ME;
        case "price": return 180_000_000n; // $180.00 (USDC 6 dp)
        case "priceAt": return 1_000n;
        case "maxAge": return 900;
        case "paused": return false;
        case "name": return "NVIDIA";
        case "symbol": return "hNVDA";
        case "decimals": return 18;
        case "totalSupply": return 5n * E18;
      }
      throw new Error(`unexpected read ${p.functionName}`);
    }),
    simulateContract: vi.fn(async (p: any) => {
      sims.push(p);
      if (p.functionName === "quoteExactInputSingle") {
        const { exactAmount, zeroForOne } = p.args[0];
        return { result: [zeroForOne ? exactAmount * 1000n : exactAmount / 1000n, 0n] };
      }
      return { result: [CURVE_ID + 1n, COIN] };
    }),
    waitForTransactionReceipt: vi.fn(async () => ({ status: "success" })),
  } as unknown as PublicClient;
  const walletClient = {
    account: { address: ME, type: "json-rpc" },
    chain: elysium,
    writeContract: vi.fn(async (p: any) => {
      writes.push(p);
      return `0x${String(writes.length).padStart(64, "0")}`;
    }),
  } as unknown as WalletClient;
  return { publicClient, walletClient, sims, writes, reads };
}

describe("fee math and helpers", () => {
  it("mirrors the router", () => {
    expect(MAX_INTEGRATOR_FEE_BPS).toBe(100);
    expect(splitBuy(10n * E18, 100)).toEqual({ fee: E18 / 10n, net: 99n * E18 / 10n });
    expect(splitSell(1000n, 75)).toEqual({ fee: 7n, net: 993n });
    expect(() => splitBuy(1n, 101)).toThrow(RangeError);
    expect(() => splitBuy(1n, 1.5)).toThrow(RangeError);
    expect(withSlippage(10_000n, 50)).toBe(9_950n);
    expect(() => withSlippage(1n, 6000)).toThrow(RangeError);
  });

  it("maps coin ids to systems", () => {
    expect(systemOf(3_000_001n)).toBe("curve");
    expect(systemOf(2_000_001n)).toBe("quote2");
    expect(systemOf(1_000_001n)).toBe("quote");
    expect(systemOf(5n)).toBe("fair");
  });

  it("computes an opening tick on the 60 grid", () => {
    expect(startTickFor(1) ).toBe(0);
    const t = startTickFor(1_000_000);
    expect(t % 60).toBe(0);
    expect(1.0001 ** t).toBeLessThanOrEqual(1_000_000);
    expect(1.0001 ** (t + 60)).toBeGreaterThan(1_000_000);
    expect(() => startTickFor(0)).toThrow();
  });

  it("ships the stock token list and an Elysium chain with a User-Agent transport", () => {
    expect(STOCK_TOKENS.length).toBeGreaterThan(3);
    expect(NVDA.token).toMatch(/^0x[0-9a-fA-F]{40}$/);
    expect(elysium.id).toBe(99901);
    expect(MAINNET_ADDRESSES.integratorRouter).toBe("0xDF49092124646Be37e27193dBa35E8EF2fCDd19d");
  });
});

describe("quotes", () => {
  it("quotes a HYPE buy net of the integrator fee on the coin's pool", async () => {
    const m = mocks();
    const c = new HavenClient({ publicClient: m.publicClient, integrator: { address: SITE, feeBps: 100 } });
    const q = await c.quoteBuy({ coinId: CURVE_ID, amountIn: 10n * E18, slippageBps: 100 });
    expect(q.integratorFee).toBe(E18 / 10n);
    expect(q.amountToPool).toBe(99n * E18 / 10n);
    expect(q.coinsOut).toBe(99n * E18 / 10n * 1000n);
    expect(q.minCoinsOut).toBe((q.coinsOut * 9900n) / 10000n);
    expect(m.sims[0].address).toBe(MAINNET_ADDRESSES.v4Quoter);
    expect(m.sims[0].args[0]).toMatchObject({ zeroForOne: true, exactAmount: q.amountToPool, poolKey: { hooks: MAINNET_ADDRESSES.curveHook } });
    expect(m.reads[0].address).toBe(MAINNET_ADDRESSES.curveFactory);
  });

  it("quotes a stock-token sell with the fee off the output", async () => {
    const m = mocks();
    const c = new HavenClient({ publicClient: m.publicClient });
    const q = await c.quoteSell({ coinId: STOCK_ID, coinsIn: 1_000_000n, feeBps: 75, slippageBps: 0 });
    expect(q.quoteToken).toBe(NVDA.token);
    expect(q.amountFromPool).toBe(1000n);
    expect(q.integratorFee).toBe(7n);
    expect(q.amountOut).toBe(993n);
    expect(q.minAmountOut).toBe(993n);
    expect(m.reads[0].address).toBe(MAINNET_ADDRESSES.quote2Factory);
  });
});

describe("trades", () => {
  it("refuses router trades until the router address is configured", async () => {
    const m = mocks();
    const c = new HavenClient({ ...m, addresses: { integratorRouter: undefined }, integrator: { address: SITE, feeBps: 50 } });
    await expect(c.buildBuy({ coinId: CURVE_ID, amountIn: E18, recipient: ME })).rejects.toThrow(/integratorRouter/);
  });

  it("buys HYPE coins through the integrator router with the right args and value", async () => {
    const m = mocks();
    const c = new HavenClient({ ...m, addresses: { integratorRouter: ROUTER }, integrator: { address: SITE, feeBps: 50 } });
    const { hash, quote } = await c.buy({ coinId: CURVE_ID, amountIn: 2n * E18, slippageBps: 200 });
    expect(hash).toMatch(/^0x/);
    expect(m.writes).toHaveLength(1); // no approval for HYPE
    const w = m.writes[0];
    expect(w.address).toBe(ROUTER);
    expect(w.functionName).toBe("buyWithHype");
    expect(w.value).toBe(2n * E18);
    expect(w.args.slice(1)).toEqual([quote.minCoinsOut, ME, SITE, 50]);
    expect(w.abi).toBe(integratorRouterAbi);
  });

  it("buys stock-token coins via the router after approving the quote token", async () => {
    const m = mocks();
    const c = new HavenClient({ ...m, addresses: { integratorRouter: ROUTER }, integrator: { address: SITE, feeBps: 100 } });
    await c.buy({ coinId: STOCK_ID, amountIn: 100n * E18, recipient: SITE });
    expect(m.writes.map((w) => w.functionName)).toEqual(["approve", "buyWithQuote"]);
    expect(m.writes[0]).toMatchObject({ address: NVDA.token, args: [ROUTER, 100n * E18] });
    expect(m.writes[1].args[1]).toBe(100n * E18);
    expect(m.writes[1].args[3]).toBe(SITE);
  });

  it("skips the approval when the allowance is enough, and sells directly without an integrator", async () => {
    const m = mocks({ allowance: 10n ** 30n });
    const c = new HavenClient({ ...m });
    await c.sell({ coinId: CURVE_ID, coinsIn: 5n * E18, slippageBps: 0 });
    expect(m.writes.map((w) => w.functionName)).toEqual(["swapExactTokensForHype"]);
    expect(m.writes[0].address).toBe(MAINNET_ADDRESSES.curveRouter);
    expect(m.writes[0].args[1]).toBe(5n * E18);
    await c.sell({ coinId: STOCK_ID, coinsIn: 5n * E18 });
    expect(m.writes[1]).toMatchObject({ address: MAINNET_ADDRESSES.quote2Router, functionName: "sellExactIn" });
  });

  it("builds a router sell with the net minimum", async () => {
    const m = mocks();
    const c = new HavenClient({ ...m, addresses: { integratorRouter: ROUTER } });
    const { tx, quote, spender } = await c.buildSell({ coinId: STOCK_ID, coinsIn: 1_000_000n, recipient: ME, integrator: { address: SITE, feeBps: 100 }, slippageBps: 0 });
    expect(spender).toBe(ROUTER);
    expect(tx.functionName).toBe("sellForQuote");
    expect(tx.args).toEqual([expect.anything(), 1_000_000n, quote.minAmountOut, ME, SITE, 100]);
    expect(quote.amountOut).toBe(990n);
  });

  it("needs a wallet to send", async () => {
    const m = mocks();
    const c = new HavenClient({ publicClient: m.publicClient });
    await expect(c.buy({ coinId: CURVE_ID, amountIn: 1n })).rejects.toThrow(/walletClient/);
  });
});

describe("launches and creator", () => {
  const params = { name: "Builder", symbol: "BLD", salt: `0x${"11".repeat(32)}` as const };

  it("creates a HYPE coin through the router and flags acceptCreator", async () => {
    const m = mocks();
    const c = new HavenClient({ ...m, addresses: { integratorRouter: ROUTER }, integrator: { address: SITE, feeBps: 0 } });
    const r = await c.createCoin({ params });
    expect(r.coinId).toBe(CURVE_ID + 1n);
    expect(r.mustAcceptCreator).toBe(true);
    expect(m.writes[0]).toMatchObject({ address: ROUTER, functionName: "createHypeCoin" });
    expect(m.writes[0].args[0]).toMatchObject({ name: "Builder", symbol: "BLD", tradeFeePips: 20_000, listingOn: true, windowSecs: 300 });
    expect(m.writes[0].args[1]).toBe(SITE);
  });

  it("creates a stock-token coin via the router (probe approval) and directly", async () => {
    const m = mocks();
    const c = new HavenClient({ ...m, addresses: { integratorRouter: ROUTER } });
    const viaRouter = c.buildCreateCoin({ params, quote: NVDA.token, startTick: 120, integrator: { address: SITE, feeBps: 0 } });
    expect(viaRouter.tx.functionName).toBe("createQuoteCoinAt");
    expect(viaRouter.tx.args.slice(1)).toEqual([NVDA.token, 120, SITE]);
    expect(viaRouter.approve).toEqual({ token: NVDA.token, spender: ROUTER, amount: 10n ** 15n });
    expect(() => c.buildCreateCoin({ params, integrator: { address: SITE, feeBps: 0 }, commitAmount: 1n })).toThrow(/commit/);

    const direct = c.buildCreateCoin({ params, quote: NVDA.token, startTick: 120, commitAmount: 5n });
    expect(direct.tx).toMatchObject({ address: MAINNET_ADDRESSES.quote2Factory, functionName: "createCoinAt" });
    expect(direct.tx.args.slice(1)).toEqual([NVDA.token, 5n, 120]);
    const hype = c.buildCreateCoin({ params, commitAmount: 3n * E18 });
    expect(hype.tx).toMatchObject({ address: MAINNET_ADDRESSES.curveFactory, functionName: "createCoin", value: 3n * E18 });
    const r = await c.createCoin({ params });
    expect(r.mustAcceptCreator).toBe(false);
  });

  it("reads pendingCreator and accepts on the coin's fee contract", async () => {
    const m = mocks();
    const c = new HavenClient({ ...m });
    expect(await c.pendingCreator(CURVE_ID)).toBe(ME);
    await c.acceptCreator(CURVE_ID);
    await c.acceptCreator(STOCK_ID);
    expect(m.writes.map((w) => [w.address, w.functionName])).toEqual([
      [MAINNET_ADDRESSES.curveFees, "acceptCreator"],
      [MAINNET_ADDRESSES.quote2Fees, "acceptCreator"],
    ]);
  });
});

describe("status, price, chart, stock tokens", () => {
  it("combines on-chain curve progress with the API listing", async () => {
    const m = mocks();
    const fetch = vi.fn(async (url: string) =>
      new Response(JSON.stringify(url.endsWith("/status") ? { listing: null } : {}), { status: 200 }),
    ) as unknown as typeof globalThis.fetch;
    const c = new HavenClient({ publicClient: m.publicClient, fetch, apiUrl: "https://api.test/" });
    const s = await c.getStatus(CURVE_ID);
    expect(s).toMatchObject({ stage: "Trading", graduated: false, listed: false, curve: { progressBps: 5000, closed: false, liquidity: 500n * E18 } });
    expect((fetch as any).mock.calls[0][0]).toBe("https://api.test/v1/coins/3000001/status");
    const st = await c.getStatus(STOCK_ID);
    expect(st.curve).toBeNull();
  });

  it("reads price and chart from the API", async () => {
    const m = mocks();
    const urls: string[] = [];
    const fetch = (async (url: string) => {
      urls.push(url);
      return new Response(JSON.stringify({ ok: true }), { status: url.includes("404") ? 404 : 200 });
    }) as unknown as typeof globalThis.fetch;
    const c = new HavenClient({ publicClient: m.publicClient, fetch, apiUrl: "https://api.test" });
    await c.getPrice(CURVE_ID);
    await c.getChart(CURVE_ID, { interval: 3600, limit: 10 });
    await c.listCoins({ sort: "volume24h", limit: 5 });
    expect(urls).toEqual([
      "https://api.test/v1/coins/3000001/price",
      "https://api.test/v1/coins/3000001/chart?interval=3600&limit=10",
      "https://api.test/v1/coins?sort=volume24h&limit=5",
    ]);
    await expect(c.getCoin(404n)).rejects.toThrow(/404/);
  });

  it("reads stock token metadata and the vault price feed", async () => {
    const m = mocks();
    const c = new HavenClient({ publicClient: m.publicClient });
    const meta = await c.getStockTokenMetadata("HNVDA");
    expect(meta).toMatchObject({ symbol: "hNVDA", decimals: 18, totalSupply: 5n * E18, token: NVDA.token });
    const p = await c.getStockPrice(NVDA.token, 1_500);
    expect(p).toEqual({ symbol: "hNVDA", token: NVDA.token, usdPerTokenE18: 180n * E18, priceAt: 1000, ageSecs: 500, fresh: true, paused: false });
    expect((await c.getStockPrice("hNVDA", 3_000)).fresh).toBe(false);
    expect(() => c.stockToken("hFOO")).toThrow();
  });
});
