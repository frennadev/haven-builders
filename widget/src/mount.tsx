import { createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { HavenLaunchForm } from "./LaunchForm.js";
import { HavenTradePanel } from "./TradePanel.js";
import { optionsFromDataset, type WidgetOptions } from "./options.js";
import { CSS } from "./styles.js";

export interface MountOptions extends WidgetOptions {
  type: "launch" | "trade";
}
export interface MountedWidget {
  update(next: Partial<MountOptions>): void;
  unmount(): void;
}

const mounted = new WeakMap<Element, MountedWidget>();

function render(root: Root, o: MountOptions) {
  if (o.type === "trade") {
    root.render(createElement(HavenTradePanel, { ...o, coinId: o.coinId as string | number | bigint }));
  } else {
    root.render(createElement(HavenLaunchForm, o));
  }
}

/** Mounts a widget into `el` inside a shadow root, so host page styles do not leak in or out. */
export function mount(el: Element, options: MountOptions): MountedWidget {
  mounted.get(el)?.unmount();
  const shadow = (el as HTMLElement).shadowRoot ?? el.attachShadow({ mode: "open" });
  shadow.replaceChildren();
  const host = document.createElement("div");
  shadow.appendChild(host);
  const base = document.createElement("style");
  base.textContent = `:host{display:block}${CSS}`;
  shadow.prepend(base);
  const root = createRoot(host);
  let current = options;
  render(root, current);
  const handle: MountedWidget = {
    update(next) { current = { ...current, ...next }; render(root, current); },
    unmount() { root.unmount(); shadow.replaceChildren(); mounted.delete(el); },
  };
  mounted.set(el, handle);
  return handle;
}

/** Mounts every `[data-haven-widget]` element found under `scope`. */
export function autoMount(scope: ParentNode = document): MountedWidget[] {
  const out: MountedWidget[] = [];
  scope.querySelectorAll<HTMLElement>("[data-haven-widget],[data-haven]").forEach((el) => {
    if (mounted.has(el)) return;
    const o = optionsFromDataset(el.dataset);
    out.push(mount(el, { ...o, type: o.type ?? "launch" }));
  });
  return out;
}
