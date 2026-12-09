import type { CSSProperties, ReactNode } from "react";

export interface Theme {
  /** Buttons, active tabs, focus ring. */
  accent?: string;
  /** Text on accent-coloured buttons. */
  accentText?: string;
  background?: string;
  /** Inputs and cards. */
  surface?: string;
  text?: string;
  mutedText?: string;
  border?: string;
  /** Error text. */
  danger?: string;
  /** A CSS length ("12px", "0.5rem") or a number of pixels. */
  radius?: string | number;
  fontFamily?: string;
  /** An https:// or data:image URL, or (React only) any node. Nothing is shown by default. */
  logo?: string | ReactNode;
  logoAlt?: string;
}

export const DEFAULT_THEME = {
  accent: "#2563eb",
  accentText: "#ffffff",
  background: "#ffffff",
  surface: "#f4f5f7",
  text: "#111827",
  mutedText: "#6b7280",
  border: "#e1e4ea",
  danger: "#b91c1c",
  radius: "10px",
  fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
} as const;

const COLOR = /^(#[0-9a-f]{3,8}|(rgb|hsl)a?\([\d\s.,%/-]+\)|[a-z]{3,24}|transparent)$/i;
const LENGTH = /^\d+(\.\d+)?(px|rem|em|%)$/;

/** Only plain colour and length values get through, so a theme string can never inject CSS. */
export function safeColor(v: unknown, fallback: string): string {
  return typeof v === "string" && COLOR.test(v.trim()) ? v.trim() : fallback;
}

export function safeRadius(v: unknown, fallback: string): string {
  if (typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 64) return `${v}px`;
  return typeof v === "string" && LENGTH.test(v.trim()) ? v.trim() : fallback;
}

export function safeFont(v: unknown, fallback: string): string {
  if (typeof v !== "string") return fallback;
  const s = v.trim();
  return s && s.length <= 200 && /^[\w\s,"'.-]+$/.test(s) ? s : fallback;
}

/** An https:// or inline image URL (no javascript:, no http). */
export function safeLogoUrl(v: unknown): string | undefined {
  if (typeof v !== "string") return undefined;
  const s = v.trim();
  return /^https:\/\/[^\s"'<>()]+$/.test(s) || /^data:image\/(png|jpeg|gif|webp);base64,[A-Za-z0-9+/=]+$/.test(s) ? s : undefined;
}

/** The CSS custom properties a theme produces. */
export function themeVars(t: Theme = {}): CSSProperties {
  const d = DEFAULT_THEME;
  return {
    "--hw-accent": safeColor(t.accent, d.accent),
    "--hw-accent-text": safeColor(t.accentText, d.accentText),
    "--hw-bg": safeColor(t.background, d.background),
    "--hw-surface": safeColor(t.surface, d.surface),
    "--hw-text": safeColor(t.text, d.text),
    "--hw-muted": safeColor(t.mutedText, d.mutedText),
    "--hw-border": safeColor(t.border, d.border),
    "--hw-danger": safeColor(t.danger, d.danger),
    "--hw-radius": safeRadius(t.radius, d.radius),
    "--hw-font": safeFont(t.fontFamily, d.fontFamily),
  } as CSSProperties;
}
