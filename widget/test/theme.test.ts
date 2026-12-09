import { describe, expect, it } from "vitest";
import { themeVars, safeColor, safeLogoUrl, safeFont, safeRadius, DEFAULT_THEME } from "../src/theme.js";

describe("theme sanitising", () => {
  it("accepts ordinary colours and refuses injected CSS", () => {
    expect(safeColor("#abc", "#000")).toBe("#abc");
    expect(safeColor("rgb(1, 2, 3)", "#000")).toBe("rgb(1, 2, 3)");
    expect(safeColor("red; background:url(//evil)", "#000")).toBe("#000");
    expect(safeColor(undefined, "#111")).toBe("#111");
  });
  it("only allows https or inline image logos", () => {
    expect(safeLogoUrl("https://a.example/logo.png")).toBe("https://a.example/logo.png");
    expect(safeLogoUrl("data:image/png;base64,AAAA")).toBeDefined();
    expect(safeLogoUrl("javascript:alert(1)")).toBeUndefined();
    expect(safeLogoUrl("http://a.example/x.png")).toBeUndefined();
  });
  it("keeps radius and font values tame", () => {
    expect(safeRadius("12px", "8px")).toBe("12px");
    expect(safeRadius("1px; x:y", "8px")).toBe("8px");
    expect(safeFont("Inter, sans-serif", "x")).toBe("Inter, sans-serif");
    expect(safeFont("a;b{}", "x")).toBe("x");
  });
  it("produces CSS variables and defaults carry no brand", () => {
    const v = themeVars({ accent: "#ff0000" }) as Record<string, string>;
    expect(v["--hw-accent"]).toBe("#ff0000");
    expect(v["--hw-bg"]).toBe(DEFAULT_THEME.background);
    expect(JSON.stringify(DEFAULT_THEME).toLowerCase()).not.toContain("haven");
  });
});
