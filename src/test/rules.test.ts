import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { colors, fontFamily, fontSize, screens, sizes } from "../theme/tokens";

// The design-system rules, checked automatically.
const SRC = join(__dirname, "..");
const files = (dir: string): string[] => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? (f === "test" ? [] : files(p)) : /\.(tsx?|css)$/.test(f) ? [p] : [];
});
const code = files(SRC).filter((f) => !f.endsWith(join("theme", "tokens.ts")));

function luminance(hex: string) {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(1 + i, 3 + i), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a: string, b: string) => { const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

describe("design-system rules", () => {
  it("no colour is typed outside the tokens file (every colour comes from the design system)", () => {
    const offenders = code.filter((f) => /["'`]#[0-9a-fA-F]{3,8}\b|rgb\(/.test(readFileSync(f, "utf8").replace(/href="#[a-z-]*"/g, "")));
    expect(offenders).toEqual([]);
  });
  it("no made-up Tailwind values like w-[123px] or text-[#abc] (only the token classes exist)", () => {
    const offenders = code.filter((f) => /\b[a-z-]+-\[[^\]]+\]/.test(readFileSync(f, "utf8")));
    expect(offenders).toEqual([]);
  });
  it("every text colour passes WCAG AA (4.5:1) on white and on the page (rule 3)", () => {
    for (const c of [colors.text.DEFAULT, colors.text.muted, colors.primary.DEFAULT, colors.accent.text, colors.onTrack.DEFAULT, colors.atRisk.DEFAULT, colors.offTrack.DEFAULT]) {
      expect(contrast(c, colors.white), c).toBeGreaterThanOrEqual(4.5);
      expect(contrast(c, colors.page), c).toBeGreaterThanOrEqual(4.5);
    }
  });
  it("input and chip borders reach 3:1 (WCAG 1.4.11); the plain line colour is never used for controls", () => {
    expect(contrast(colors.control, colors.white)).toBeGreaterThanOrEqual(3);
    expect(contrast(colors.control, colors.page)).toBeGreaterThanOrEqual(3);
    const offenders = code.filter((f) => /<(input|select|textarea|button)[^>]*border-line/.test(readFileSync(f, "utf8")));
    expect(offenders).toEqual([]);
  });
  it("white text on the action colour passes; the orange accent is a graphic (≥ 3:1), and the route and pins stand out on the light map", () => {
    expect(contrast(colors.white, colors.primary.DEFAULT)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(colors.accent.DEFAULT, colors.white)).toBeGreaterThanOrEqual(3);
    // the light 3D map: the route (blue) and the pins (blue, deep orange) stand out from the streets at ≥ 3:1 (WCAG 1.4.11)
    expect(contrast(colors.primary.DEFAULT, colors.map.ground)).toBeGreaterThanOrEqual(3);
    expect(contrast(colors.accent.text, colors.map.ground)).toBeGreaterThanOrEqual(3);
  });
  it("the brand colour is not a status colour (buttons never look like 'on track')", () => {
    expect([colors.onTrack.DEFAULT, colors.atRisk.DEFAULT, colors.offTrack.DEFAULT]).not.toContain(colors.primary.DEFAULT);
  });
  it("typography B: IBM Plex Sans for text, IBM Plex Mono for figures; body 16 px, nothing to read under 14 (rule 2)", () => {
    expect(fontFamily.sans[0]).toBe("IBM Plex Sans");
    expect(fontFamily.mono[0]).toBe("IBM Plex Mono");
    expect(fontSize.body[0]).toBe("1rem");
    expect(fontSize.label[0]).toBe("0.875rem");
    for (const k of ["display", "h1", "h2", "h3", "lead", "kpi"] as const) expect(fontSize[k][0]).toMatch(/^clamp\(\d/);   // fluid, bounded in rem
    expect(sizes.maxWidth.prose).toBe("66ch");
  });
  it("every grid can shrink to the screen: a grid always names its columns (grid-cols-1 = minmax(0, 1fr)) — rule 11", () => {
    // a grid without columns sizes them to their content, and a 3D canvas or chart inside then widens the whole page on phones
    const offenders = code.flatMap((f) => [...readFileSync(f, "utf8").matchAll(/className=(?:"([^"]*)"|\{`([^`]*)`\})/g)]
      .map((m) => (m[1] ?? m[2]).split(/\s+/))
      .filter((c) => c.includes("grid") && !c.some((x) => x.startsWith("grid-cols-")))
      .map((c) => `${f}: ${c.join(" ")}`));
    expect(offenders).toEqual([]);
  });
  it("screen sizes are Material 3's window classes (rule 11) and targets 44 / 48 (rule 13)", () => {
    expect(screens).toEqual({ md: "600px", lg: "840px", xl: "1200px" });
    expect(sizes.minHeight.target).toBe("44px");
    expect(sizes.minHeight.main).toBe("48px");
  });
});
