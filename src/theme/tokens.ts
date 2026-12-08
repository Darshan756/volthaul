// The design system's tokens — option A · Route Blue. The ONE place colours, type, spacing and
// corners are written: Tailwind reads them (tailwind.config.ts) and so does code that can't use classes (the 3D city,
// the flat fallback picture, the logo). Contrast (WCAG): every text colour is ≥ 4.5:1 on white; accent is for graphics
// on dark only (6.2:1 on ink).
export const colors = {
  transparent: "transparent",
  current: "currentColor",
  white: "#FFFFFF",
  ink: { DEFAULT: "#0B1B2B", soft: "#13283D", line: "#22384D" },
  primary: { DEFAULT: "#1D4ED8", hover: "#1E40AF", soft: "#EAF0FD" },
  accent: { DEFAULT: "#F97316", text: "#C2410C", soft: "#FFF1E7" },
  page: "#F6F8FA",
  surface: "#FFFFFF",
  line: "#E2E7EE",
  muted: "#475569",
  onTrack: { DEFAULT: "#15803D", soft: "#E7F4EC" },
  atRisk: { DEFAULT: "#B45309", soft: "#FDF3E3" },
  offTrack: { DEFAULT: "#B91C1C", soft: "#FDECEC" },
  // the 3D city's buildings (two navy steps between ink and ink.line)
  city: { building: "#16314A", buildingTall: "#1E4466", sky: "#9DB7D5" },
} as const;

export const fontSize = {
  display: ["3rem", { lineHeight: "3.5rem", letterSpacing: "-0.02em", fontWeight: "700" }],
  h1: ["2.25rem", { lineHeight: "2.75rem", letterSpacing: "-0.015em", fontWeight: "700" }],
  h2: ["1.75rem", { lineHeight: "2.25rem", letterSpacing: "-0.01em", fontWeight: "700" }],
  h3: ["1.25rem", { lineHeight: "1.75rem", fontWeight: "600" }],
  body: ["1rem", { lineHeight: "1.5rem" }],
  label: ["0.875rem", { lineHeight: "1.25rem" }],
  kpi: ["2.5rem", { lineHeight: "2.75rem", letterSpacing: "-0.02em", fontWeight: "700" }],
  caption: ["0.8125rem", { lineHeight: "1.125rem" }],          // chart axes only — nothing a visitor must read is under 14
} as const;

export const spacing = { 0: "0", px: "1px", 1: "4px", 2: "8px", 3: "12px", 4: "16px", 6: "24px", 8: "32px", 11: "44px", 12: "48px", 16: "64px", 24: "96px" } as const;
export const radius = { none: "0", sm: "8px", md: "12px", lg: "16px", full: "9999px" } as const;
export const sizes = {
  minHeight: { target: "44px", bar: "64px" }, minWidth: { target: "44px" },
  height: { "visual-sm": "20rem", "visual-md": "24rem", "visual-lg": "34rem" },
  maxWidth: { content: "1200px", prose: "640px" },
} as const;
