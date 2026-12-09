import { isAddress, zeroAddress, type Address } from "viem";
import type { Integrator } from "@havenhl/sdk";
import type { Theme } from "./theme.js";

/** The router's cap (HavenIntegratorRouter.MAX_INTEGRATOR_FEE_BPS). */
export const MAX_FEE_BPS = 100;
export const MAX_SLIPPAGE_BPS = 5_000;
export const DEFAULT_SLIPPAGE_BPS = 100;
/** Haven's allowed coin trade fee range, in pips. */
export const MIN_TRADE_FEE_PIPS = 12_000;
export const MAX_TRADE_FEE_PIPS = 30_000;
export const DEFAULT_TRADE_FEE_PIPS = 20_000;

function toInt(v: unknown): number {
  const n = typeof v === "string" ? Number(v.trim()) : typeof v === "number" ? v : Number.NaN;
  return Number.isFinite(n) ? Math.trunc(n) : Number.NaN;
}

/** An integer in [0, MAX_FEE_BPS]; anything unparseable is 0. */
export function clampFeeBps(v: unknown): number {
  const n = toInt(v);
  return Number.isNaN(n) ? 0 : Math.min(Math.max(n, 0), MAX_FEE_BPS);
}

/** An integer in [0, MAX_SLIPPAGE_BPS]; anything unparseable is the default. */
export function clampSlippageBps(v: unknown, fallback = DEFAULT_SLIPPAGE_BPS): number {
  const n = toInt(v);
  return Number.isNaN(n) ? fallback : Math.min(Math.max(n, 0), MAX_SLIPPAGE_BPS);
}

export function clampTradeFeePips(v: unknown): number {
  const n = toInt(v);
  return Number.isNaN(n) ? DEFAULT_TRADE_FEE_PIPS : Math.min(Math.max(n, MIN_TRADE_FEE_PIPS), MAX_TRADE_FEE_PIPS);
}

/** A usable, non-zero EVM address, or undefined. */
export function cleanAddress(v: unknown): Address | undefined {
  if (typeof v !== "string") return undefined;
  const s = v.trim();
  return isAddress(s, { strict: false }) && s.toLowerCase() !== zeroAddress ? (s as Address) : undefined;
}

/** With no valid integrator address there is no integrator fee and no router attribution. */
export function resolveIntegrator(address: unknown, feeBps: unknown): Integrator | undefined {
  const a = cleanAddress(address);
  return a ? { address: a, feeBps: clampFeeBps(feeBps) } : undefined;
}

/** A coin id as bigint, or undefined for anything that is not a positive integer. */
export function parseCoinId(v: unknown): bigint | undefined {
  if (typeof v === "bigint") return v > 0n ? v : undefined;
  const s = typeof v === "number" ? (Number.isSafeInteger(v) ? String(v) : "") : typeof v === "string" ? v.trim() : "";
  return /^\d{1,30}$/.test(s) && BigInt(s) > 0n ? BigInt(s) : undefined;
}

export interface WidgetOptions {
  type?: "launch" | "trade";
  /** Where the integrator fee is paid. Without it there is no integrator fee. */
  integrator?: string;
  /** 0..100, clamped. */
  feeBps?: number | string;
  /** Trade panel: the coin to trade. */
  coinId?: string | number | bigint;
  /** Quote type label: "HYPE" or a stock token symbol such as "hNVDA" (launch form default, trade label). */
  quote?: string;
  /** Launch form: quotes the creator may pick. Default HYPE and every stock token. */
  quotes?: string[];
  slippageBps?: number | string;
  /** Launch form: coin trade fee in pips (clamped to Haven's range). */
  tradeFeePips?: number | string;
  theme?: Theme;
  apiUrl?: string;
  rpcUrl?: string;
  explorerUrl?: string;
  /** Host-provided EIP-1193 provider. Default window.ethereum. */
  provider?: unknown;
  /** Host-provided viem wallet client (with an account). Wins over `provider`. */
  walletClient?: unknown;
  /** Launch form: upload an image and return its ipfs:// or https:// link. Default: the Haven API. */
  uploadImage?: (file: File) => Promise<string>;
  /** Launch form: pin coin metadata and return its link. Default: the Haven API. */
  pinMetadata?: (meta: Record<string, string>) => Promise<string>;
  /** Called with each transaction hash the widget sends. */
  onTx?: (hash: string) => void;
  /** Launch form: called once a coin is created. */
  onCreated?: (coin: { coinId: bigint; token: Address; hash: string; viaRouter: boolean }) => void;
}

const THEME_KEYS: Record<string, keyof Theme> = {
  accent: "accent", accenttext: "accentText", background: "background", surface: "surface", text: "text",
  mutedtext: "mutedText", border: "border", danger: "danger", radius: "radius", fontfamily: "fontFamily",
  logo: "logo", logoalt: "logoAlt",
};

/** Options from `data-*` attributes: data-type, data-integrator, data-fee-bps, data-coin-id, data-quote,
 *  data-quotes (comma separated), data-slippage-bps, data-trade-fee-pips, data-api-url, data-rpc-url,
 *  data-explorer-url, and data-theme-<name> (accent, accent-text, background, surface, text, muted-text,
 *  border, danger, radius, font-family, logo, logo-alt). */
export function optionsFromDataset(ds: Record<string, string | undefined>): WidgetOptions {
  const o: WidgetOptions = {};
  const type = ds.haven ?? ds.havenWidget ?? ds.type;
  if (type === "launch" || type === "trade") o.type = type;
  if (ds.integrator) o.integrator = ds.integrator;
  if (ds.feeBps !== undefined) o.feeBps = ds.feeBps;
  if (ds.coinId) o.coinId = ds.coinId;
  if (ds.quote) o.quote = ds.quote;
  if (ds.quotes) o.quotes = ds.quotes.split(",").map((s) => s.trim()).filter(Boolean);
  if (ds.slippageBps !== undefined) o.slippageBps = ds.slippageBps;
  if (ds.tradeFeePips !== undefined) o.tradeFeePips = ds.tradeFeePips;
  if (ds.apiUrl) o.apiUrl = ds.apiUrl;
  if (ds.rpcUrl) o.rpcUrl = ds.rpcUrl;
  if (ds.explorerUrl) o.explorerUrl = ds.explorerUrl;
  const theme: Record<string, string> = {};
  for (const [k, v] of Object.entries(ds)) {
    if (!k.startsWith("theme") || k.length <= 5 || v === undefined) continue;
    const key = THEME_KEYS[k.slice(5).toLowerCase()];
    if (key) theme[key] = v;
  }
  if (Object.keys(theme).length) o.theme = theme as Theme;
  return o;
}
