/** @type {import('tailwindcss').Config} */
// The design system's tokens (option A · Route Blue, chosen 8 Dec 2026). Tailwind's own palette, sizes and spacing are
// replaced, not extended: only these exist, so nothing outside the system can be typed by accident.
// Contrast (WCAG): every text colour here is ≥ 4.5:1 on white; accent (orange) is for graphics on dark only.
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    colors: {
      transparent: "transparent",
      current: "currentColor",
      white: "#FFFFFF",
      ink: { DEFAULT: "#0B1B2B", soft: "#13283D", line: "#22384D" },      // text, the dark hero and footer
      primary: { DEFAULT: "#1D4ED8", hover: "#1E40AF", soft: "#EAF0FD" },  // buttons, links, chart series 1 — 6.7:1
      accent: { DEFAULT: "#F97316", text: "#C2410C", soft: "#FFF1E7" },    // routes and highlights on dark (6.2:1 on ink); text-orange on light 5.2:1
      page: "#F6F8FA",
      surface: "#FFFFFF",
      line: "#E2E7EE",
      muted: "#475569",                                                     // secondary text — 7.6:1
      onTrack: { DEFAULT: "#15803D", soft: "#E7F4EC" },                     // status: always with ✓ and the word
      atRisk: { DEFAULT: "#B45309", soft: "#FDF3E3" },                      // status: always with ! and the word
      offTrack: { DEFAULT: "#B91C1C", soft: "#FDECEC" },                    // status: always with ✕ and the word
    },
    fontFamily: { sans: ["Inter", "system-ui", "sans-serif"] },
    fontSize: {                       // [size, line height] — nothing a visitor reads is under 14 (caption is chart axes only)
      display: ["3rem", { lineHeight: "3.5rem", letterSpacing: "-0.02em", fontWeight: "700" }],
      h1: ["2.25rem", { lineHeight: "2.75rem", letterSpacing: "-0.015em", fontWeight: "700" }],
      h2: ["1.75rem", { lineHeight: "2.25rem", letterSpacing: "-0.01em", fontWeight: "700" }],
      h3: ["1.25rem", { lineHeight: "1.75rem", fontWeight: "600" }],
      body: ["1rem", { lineHeight: "1.5rem" }],
      label: ["0.875rem", { lineHeight: "1.25rem" }],
      kpi: ["2.5rem", { lineHeight: "2.75rem", letterSpacing: "-0.02em", fontWeight: "700" }],
      caption: ["0.8125rem", { lineHeight: "1.125rem" }],
    },
    spacing: { 0: "0", px: "1px", 1: "4px", 2: "8px", 3: "12px", 4: "16px", 6: "24px", 8: "32px", 11: "44px", 12: "48px", 16: "64px", 24: "96px" },
    borderRadius: { none: "0", sm: "8px", md: "12px", lg: "16px", full: "9999px" },
    extend: {
      minHeight: { target: "44px", bar: "64px" }, minWidth: { target: "44px" },
      height: { "visual-sm": "20rem", "visual-md": "24rem", "visual-lg": "34rem" },   // the hero's 3D city: phone / tablet / computer
      maxWidth: { content: "1200px", prose: "640px" },
      boxShadow: { card: "0 1px 2px rgba(11,27,43,.06), 0 4px 16px rgba(11,27,43,.06)" },
    },
  },
  plugins: [],
};
