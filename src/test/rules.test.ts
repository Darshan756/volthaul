import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { colors } from "../theme/tokens";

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
  it("every text colour passes WCAG AA (4.5:1) on white and on the page background", () => {
    for (const c of [colors.ink.DEFAULT, colors.primary.DEFAULT, colors.accent.text, colors.muted, colors.onTrack.DEFAULT, colors.atRisk.DEFAULT, colors.offTrack.DEFAULT]) {
      expect(contrast(c, colors.white), c).toBeGreaterThanOrEqual(4.5);
      expect(contrast(c, colors.page), c).toBeGreaterThanOrEqual(4.5);
    }
  });
  it("white button text on primary passes, and the orange accent is only bright enough on the dark ink", () => {
    expect(contrast(colors.white, colors.primary.DEFAULT)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(colors.accent.DEFAULT, colors.ink.DEFAULT)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(colors.accent.DEFAULT, colors.white)).toBeLessThan(3);       // why it's never text on white
  });
  it("the brand colour is not a status colour (buttons never look like 'on track')", () => {
    expect([colors.onTrack.DEFAULT, colors.atRisk.DEFAULT, colors.offTrack.DEFAULT]).not.toContain(colors.primary.DEFAULT);
  });
});
