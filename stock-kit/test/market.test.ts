import { describe, expect, it } from "vitest";
import { MAX_OPEN_TICK, MIN_OPEN_TICK, marketCapForTick, tickForMarketCap } from "../src/market.js";
import { isLocalRpc, requireSandbox, loadEnv } from "../src/env.js";

describe("tickForMarketCap", () => {
  it("is on the 60 grid and falls as the market cap rises", () => {
    for (const m of [1, 10, 100, 1_000, 123_456]) expect(tickForMarketCap(m) % 60).toBe(0);
    expect(tickForMarketCap(10_000)).toBeLessThan(tickForMarketCap(1_000));
  });
  it("matches known values", () => {
    expect(tickForMarketCap(100)).toBe(161_160);
    expect(tickForMarketCap(1_000)).toBe(138_120);
  });
  it("round-trips within one grid step", () => {
    for (const m of [10, 1_000, 50_000]) expect(Math.abs(marketCapForTick(tickForMarketCap(m)) / m - 1)).toBeLessThan(0.01 * 1.5);
  });
  it("rejects what can't open", () => {
    for (const m of [0, -1, NaN, Infinity, 1e30, 1e-12]) expect(() => tickForMarketCap(m)).toThrow();
    expect(MIN_OPEN_TICK).toBeLessThan(MAX_OPEN_TICK);
  });
});

describe("sandbox guard", () => {
  it("only treats loopback RPCs as local", () => {
    expect(isLocalRpc("http://127.0.0.1:8545")).toBe(true);
    expect(isLocalRpc("http://localhost:8545")).toBe(true);
    expect(isLocalRpc("https://rpc.elysium.kinetiq.xyz")).toBe(false);
    expect(isLocalRpc("not a url")).toBe(false);
  });
  it("refuses to send on a non-local RPC", () => {
    const prev = process.env.RPC_URL;
    process.env.RPC_URL = "https://rpc.elysium.kinetiq.xyz";
    try { expect(() => requireSandbox(loadEnv())).toThrow(/local fork/); } finally { prev === undefined ? delete process.env.RPC_URL : (process.env.RPC_URL = prev); }
  });
});
