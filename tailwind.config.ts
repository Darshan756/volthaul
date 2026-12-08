import type { Config } from "tailwindcss";
import { colors, fontFamily, fontSize, radius, screens, shadow, sizes, spacing } from "./src/theme/tokens";

// Tailwind's own palette, type, spacing and breakpoints are REPLACED by the design tokens (not extended): only the design
// system exists, so a colour, size or breakpoint outside it can't be typed by accident.
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    colors: colors as unknown as Record<string, string>,
    fontFamily: fontFamily as unknown as Record<string, string[]>,
    fontSize: fontSize as unknown as Record<string, [string, Record<string, string>]>,
    spacing,
    screens,
    borderRadius: radius,
    boxShadow: { none: "none", ...shadow },
    extend: { ...sizes },
  },
  plugins: [],
} satisfies Config;
