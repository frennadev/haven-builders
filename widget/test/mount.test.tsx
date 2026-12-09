// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { act } from "react";
import { mount, autoMount } from "../src/mount.js";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
afterEach(() => { document.body.innerHTML = ""; });

describe("mount", () => {
  it("renders into a shadow root and unmounts cleanly", async () => {
    const el = document.createElement("div");
    document.body.appendChild(el);
    let h!: ReturnType<typeof mount>;
    await act(async () => { h = mount(el, { type: "launch", quotes: ["HYPE"] }); });
    expect(el.shadowRoot?.textContent).toContain("Symbol");
    expect(el.textContent).toBe("");
    await act(async () => { h.unmount(); });
    expect(el.shadowRoot?.childNodes.length).toBe(0);
  });
  it("auto-mounts data-attribute elements and applies the theme", async () => {
    document.body.innerHTML = `<div id="a" data-haven-widget="launch" data-theme-accent="#ff0000" data-integrator="0x1111111111111111111111111111111111111111" data-fee-bps="900"></div>`;
    await act(async () => { autoMount(); });
    const root = document.getElementById("a")!.shadowRoot!;
    expect(root.querySelector(".hw-root")?.getAttribute("style")).toContain("#ff0000");
    expect(root.textContent).toContain("100 bps");
  });
});
