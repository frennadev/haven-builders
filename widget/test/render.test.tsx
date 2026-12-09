import { describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";
import { createElement } from "react";
import { HavenLaunchForm, HavenTradePanel } from "../src/index.js";

const ADDR = "0x1111111111111111111111111111111111111111";

describe("components render without a wallet", () => {
  it("launch form shows its fields, the quote choices and no brand name", () => {
    const html = renderToString(createElement(HavenLaunchForm, { integrator: ADDR, feeBps: 50 }));
    expect(html).toContain("Name");
    expect(html).toContain("Symbol");
    expect(html).toContain("hNVDA");
    expect(html).toContain("Connect wallet");
    expect(html.toLowerCase()).not.toMatch(/pons|float/);
  });
  it("launch form can be limited to chosen quotes", () => {
    const html = renderToString(createElement(HavenLaunchForm, { quotes: ["HYPE"] }));
    expect(html).not.toContain("hNVDA");
  });
  it("trade panel shows tabs and rejects a bad coin id", () => {
    expect(renderToString(createElement(HavenTradePanel, { coinId: 12 }))).toContain("Slippage");
    expect(renderToString(createElement(HavenTradePanel, { coinId: "nope" }))).toContain("valid coinId");
  });
  it("renders a themed logo from a safe url only", () => {
    const ok = renderToString(createElement(HavenLaunchForm, { theme: { logo: "https://a.example/l.png", logoAlt: "Acme" } }));
    expect(ok).toContain("https://a.example/l.png");
    const bad = renderToString(createElement(HavenLaunchForm, { theme: { logo: "javascript:alert(1)" } }));
    expect(bad).not.toContain("javascript:");
  });
});
