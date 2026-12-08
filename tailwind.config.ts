import type { Config } from "tailwindcss";
import { colors, fontSize, radius, sizes, spacing } from "./src/theme/tokens";

// Tailwind's own palette, type sizes and spacing are REPLACED by the tokens (not extended): only the design system
// exists, so a colour or size outside it can't be typed by accident.
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    colors,
    fontFamily: { sans: ["Inter", "system-ui", "sans-serif"] },
    fontSize: fontSize as unknown as Record<string, [string, Record<string, string>]>,
    spacing,
    borderRadius: radius,
    extend: { ...sizes, boxShadow: { card: "0 1px 2px rgba(11,27,43,.06), 0 4px 16px rgba(11,27,43,.06)" } },
  },
  plugins: [],
} satisfies Config;
