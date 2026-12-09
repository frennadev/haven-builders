import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { MAINNET_ADDRESSES } from "@havenhl/sdk";
import type { Address } from "viem";

const here = dirname(fileURLToPath(import.meta.url));
const FILE = join(here, "..", ".sandbox", "state.json");

/** The quote2 opening batch (settles stock-quoted coins), from the SDK's mainnet addresses. */
export const QUOTE2 = { factory: MAINNET_ADDRESSES.quote2Factory, batch: MAINNET_ADDRESSES.quote2Batch };

export interface KitState {
  coinId: string;
  token: Address;
  quote: string;
  startTick: number;
  launchTx: string;
}

export function saveState(s: KitState): void {
  mkdirSync(dirname(FILE), { recursive: true });
  writeFileSync(FILE, JSON.stringify(s, null, 2));
}

export function loadState(): KitState {
  if (!existsSync(FILE)) throw new Error("No launched coin yet. Run examples/03-launch-through-router.ts first (or `npm run sandbox`).");
  return JSON.parse(readFileSync(FILE, "utf8")) as KitState;
}
