import { describe, expect, it } from "vitest";
import {
  clampFeeBps, clampSlippageBps, clampTradeFeePips, cleanAddress, resolveIntegrator, parseCoinId, optionsFromDataset, MAX_FEE_BPS,
} from "../src/options.js";

const ADDR = "0x1111111111111111111111111111111111111111";

describe("clampFeeBps", () => {
  it("keeps 0..100 and clamps the rest", () => {
    expect(MAX_FEE_BPS).toBe(100);
    expect(clampFeeBps(0)).toBe(0);
    expect(clampFeeBps(37)).toBe(37);
    expect(clampFeeBps(100)).toBe(100);
    expect(clampFeeBps(101)).toBe(100);
    expect(clampFeeBps(10_000)).toBe(100);
    expect(clampFeeBps(-5)).toBe(0);
  });
  it("accepts numeric strings and truncates fractions", () => {
    expect(clampFeeBps("25")).toBe(25);
    expect(clampFeeBps(" 25.9 ")).toBe(25);
    expect(clampFeeBps("500")).toBe(100);
  });
  it("treats junk as zero", () => {
    for (const v of [undefined, null, "", "abc", NaN, Infinity, {}, []]) expect(clampFeeBps(v)).toBe(0);
  });
});

describe("slippage and trade fee clamps", () => {
  it("clamps slippage, falling back to the default for junk", () => {
    expect(clampSlippageBps(50)).toBe(50);
    expect(clampSlippageBps(99_999)).toBe(5000);
    expect(clampSlippageBps(-1)).toBe(0);
    expect(clampSlippageBps("x")).toBe(100);
    expect(clampSlippageBps(undefined, 300)).toBe(300);
  });
  it("clamps the coin trade fee into Haven's range", () => {
    expect(clampTradeFeePips(1)).toBe(12_000);
    expect(clampTradeFeePips(1e9)).toBe(30_000);
    expect(clampTradeFeePips(undefined)).toBe(20_000);
  });
});

describe("integrator resolution", () => {
  it("needs a valid, non-zero address", () => {
    expect(resolveIntegrator(ADDR, 50)).toEqual({ address: ADDR, feeBps: 50 });
    expect(resolveIntegrator(ADDR, 5000)?.feeBps).toBe(100);
    expect(resolveIntegrator(undefined, 50)).toBeUndefined();
    expect(resolveIntegrator("0xabc", 50)).toBeUndefined();
    expect(resolveIntegrator("0x0000000000000000000000000000000000000000", 50)).toBeUndefined();
  });
  it("defaults the fee to zero when only an address is given", () => {
    expect(resolveIntegrator(ADDR, undefined)?.feeBps).toBe(0);
  });
});

describe("parseCoinId", () => {
  it("accepts positive integers", () => {
    expect(parseCoinId("42")).toBe(42n);
    expect(parseCoinId(7)).toBe(7n);
    expect(parseCoinId(3_000_005n)).toBe(3_000_005n);
  });
  it("rejects everything else", () => {
    for (const v of ["", "0", "-1", "1.5", "abc", 0, -3, 1.5, undefined, null, "1e3"]) expect(parseCoinId(v)).toBeUndefined();
  });
});

describe("cleanAddress", () => {
  it("rejects non-strings", () => expect(cleanAddress(123)).toBeUndefined());
});

describe("optionsFromDataset", () => {
  it("reads the data attributes", () => {
    const o = optionsFromDataset({
      havenWidget: "trade", integrator: ADDR, feeBps: "50", coinId: "12", quote: "hNVDA", quotes: "HYPE, hNVDA", slippageBps: "75",
      themeAccent: "#ff0000", themeFontFamily: "Inter", themeLogoAlt: "Acme", themeBogus: "x",
    });
    expect(o).toMatchObject({ type: "trade", integrator: ADDR, feeBps: "50", coinId: "12", quote: "hNVDA", quotes: ["HYPE", "hNVDA"], slippageBps: "75" });
    expect(o.theme).toEqual({ accent: "#ff0000", fontFamily: "Inter", logoAlt: "Acme" });
  });
  it("ignores an unknown type", () => {
    expect(optionsFromDataset({ havenWidget: "banner" }).type).toBeUndefined();
  });
});
