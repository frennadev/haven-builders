// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { createElement } from "react";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const ME = "0x2222222222222222222222222222222222222222";
const ZERO = "0x0000000000000000000000000000000000000000";
const state = { pending: ZERO as string, createCalls: 0, acceptCalls: 0, viaRouter: true };

vi.mock("@havenhl/sdk", async (orig) => {
  const real = await orig<typeof import("@havenhl/sdk")>();
  class FakeClient {
    async createCoin() { state.createCalls++; state.pending = ME; return { hash: "0xabc", coinId: 77n, token: "0x3333333333333333333333333333333333333333", mustAcceptCreator: state.viaRouter }; }
    async pendingCreator() { return state.pending; }
    async acceptCreator() { state.acceptCalls++; state.pending = ZERO; return "0xdef"; }
  }
  return { ...real, HavenClient: FakeClient };
});
vi.mock("../src/wallet.js", async (orig) => {
  const real = await orig<typeof import("../src/wallet.js")>();
  return { ...real, browserPublicClient: () => ({ waitForTransactionReceipt: async () => ({ status: "success" }) }) };
});

import { HavenLaunchForm } from "../src/index.js";

const wallet = { account: { address: ME }, getChainId: async () => 99901 };
let container: HTMLDivElement;
afterEach(() => container?.remove());

async function fill(el: HTMLInputElement | HTMLTextAreaElement, v: string) {
  const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, "value")!.set!.call(el, v);
  await act(async () => { el.dispatchEvent(new Event("input", { bubbles: true })); });
}
const flush = () => act(async () => { await new Promise((r) => setTimeout(r, 10)); });

async function launch(viaRouter: boolean) {
  state.viaRouter = viaRouter; state.pending = ZERO; state.createCalls = 0; state.acceptCalls = 0;
  container = document.createElement("div");
  document.body.appendChild(container);
  const created: unknown[] = [];
  await act(async () => {
    createRoot(container).render(createElement(HavenLaunchForm, {
      integrator: "0x1111111111111111111111111111111111111111", feeBps: 50, walletClient: wallet, pinMetadata: async () => "ipfs://m", onCreated: (c) => created.push(c),
    }));
  });
  const inputs = container.querySelectorAll<HTMLInputElement>("input.hw-input");
  await fill(inputs[0], "Acme Coin");
  await fill(inputs[1], "acme");
  await act(async () => { container.querySelector("form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })); });
  await flush();
  return created;
}

describe("creator handover after a router launch", () => {
  it("shows the pending step, then accepted once acceptCreator confirms", async () => {
    const created = await launch(true);
    expect(state.createCalls).toBe(1);
    expect(created).toHaveLength(1);
    expect(container.textContent).toContain("Pending your acceptance");
    const btn = [...container.querySelectorAll("button")].find((b) => b.textContent === "Accept creator role")!;
    expect(btn).toBeTruthy();
    expect(btn.disabled).toBe(false);
    await act(async () => { btn.click(); });
    await flush();
    expect(state.acceptCalls).toBe(1);
    expect(container.textContent).toContain("Accepted");
    expect(container.textContent).not.toContain("Accept creator role");
  });
  it("shows no accept step for a launch that did not go through the router", async () => {
    await launch(false);
    expect(container.textContent).toContain("is live");
    expect(container.textContent).not.toContain("Creator role");
  });
});
