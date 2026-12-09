import { describe, expect, it } from "vitest";
import { parseEther } from "viem";
import { feeLines, formatAmount, havenFeeOnBuy, havenFeeOnSell, openTickForMarketCap, MIN_OPEN_TICK, MAX_OPEN_TICK } from "../src/feeDisplay.js";

describe("fee math", () => {
  it("takes Haven's fee on the pool input for a buy", () => {
    // 2% (20000 pips) of 1 HYPE
    expect(havenFeeOnBuy(parseEther("1"), 20_000)).toBe(parseEther("0.02"));
    expect(havenFeeOnBuy(0n, 20_000)).toBe(0n);
  });
  it("grosses the fee back up on a sell", () => {
    // pool pays 0.98 after a 2% fee -> the fee was 0.02
    expect(havenFeeOnSell(parseEther("0.98"), 20_000)).toBe(parseEther("0.02"));
    expect(havenFeeOnSell(parseEther("1"), 1_000_000)).toBe(0n);
  });
});

describe("formatAmount", () => {
  it("trims zeros and caps decimals", () => {
    expect(formatAmount(parseEther("1.5"))).toBe("1.5");
    expect(formatAmount(parseEther("2"))).toBe("2");
    expect(formatAmount(parseEther("0.123456789"))).toBe("0.123456");
    expect(formatAmount(0n)).toBe("0");
  });
  it("marks dust instead of rounding to zero", () => {
    expect(formatAmount(1n)).toBe("<0.000001");
  });
});

describe("feeLines", () => {
  const base = { quoteSymbol: "HYPE", coinSymbol: "ABC" };
  it("lays out a buy with units", () => {
    const l = feeLines({
      ...base, side: "buy", amountToPool: parseEther("0.995"), integratorFee: parseEther("0.005"),
      expectedOut: parseEther("1000"), minOut: parseEther("990"), tradeFeePips: 20_000,
    });
    expect(l.integrator).toBe("0.005 HYPE");
    expect(l.haven).toBe("0.0199 HYPE");
    expect(l.expected).toBe("1000 ABC");
    expect(l.minReceived).toBe("990 ABC");
  });
  it("lays out a sell in quote units", () => {
    const l = feeLines({
      ...base, side: "sell", amountToPool: parseEther("1000"), amountFromPool: parseEther("0.98"), integratorFee: parseEther("0.0049"),
      expectedOut: parseEther("0.9751"), minOut: parseEther("0.9653"), tradeFeePips: 20_000,
    });
    expect(l.haven).toBe("0.02 HYPE");
    expect(l.integrator).toBe("0.0049 HYPE");
    expect(l.minReceived).toBe("0.9653 HYPE");
  });
  it("shows n/a when the coin's fee is unknown, and a zero integrator fee as zero", () => {
    const l = feeLines({ ...base, side: "buy", amountToPool: 1n, integratorFee: 0n, expectedOut: 1n, minOut: 1n, tradeFeePips: null });
    expect(l.haven).toBe("n/a");
    expect(l.integrator).toBe("0 HYPE");
  });
});

describe("openTickForMarketCap", () => {
  it("is on the 60 grid", () => {
    const t = openTickForMarketCap(100)!;
    expect(t % 60).toBe(0);
    // 1e9 coins / 100 quote = 1e7 coins per quote -> ln(1e7)/ln(1.0001) ~ 161,180
    expect(t).toBeGreaterThan(161_000);
    expect(t).toBeLessThan(161_300);
  });
  it("is lower for a bigger market cap", () => {
    expect(openTickForMarketCap(1000)!).toBeLessThan(openTickForMarketCap(10)!);
  });
  it("rejects invalid or out-of-bounds values", () => {
    for (const v of [0, -1, NaN, Infinity]) expect(openTickForMarketCap(v)).toBeNull();
    expect(openTickForMarketCap(1e30)).toBeNull();
    expect(openTickForMarketCap(1e-12)).toBeNull();
    const t = openTickForMarketCap(1e9)!;
    expect(t).toBeGreaterThanOrEqual(MIN_OPEN_TICK);
    expect(t).toBeLessThanOrEqual(MAX_OPEN_TICK);
  });
});
