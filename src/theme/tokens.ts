// The design system's tokens — the design rules:
// colour A · Light + Route Blue, typography B · IBM Plex Sans + IBM Plex Mono. The ONE place these values are written:
// Tailwind reads them (tailwind.config.ts) and so does code that can't use classes (the 3D city, its flat picture, the logo).
//
// Contrast (WCAG 2.2, checked in src/test/rules.test.ts): every text colour ≥ 4.5:1 on white and on the page; `control`
// (input and chip borders) ≥ 3:1; `accent` is for graphics only (3.6:1 on white, 6.4:1 on the map), `accent.text` for words.
export const colors = {
  transparent: "transparent",
  current: "currentColor",
  white: "#FFFFFF",
  page: "#F7F9FC",                                               // page background
  surface: "#FFFFFF",                                            // cards
  text: { DEFAULT: "#0F172A", muted: "#475569" },                // 17.9:1 · 7.6:1
  line: "#E2E8F0",                                               // dividers and card edges (decorative, not for controls)
  control: "#64748B",                                            // input, chip and checkbox borders — 4.8:1 (≥ 3:1 rule)
  primary: { DEFAULT: "#1D4ED8", hover: "#1E40AF", soft: "#EFF4FF" },   // actions and links — 6.7:1; white on it 6.7:1
  accent: { DEFAULT: "#EA580C", text: "#C2410C", soft: "#FFF4ED", onMap: "#F97316" }, // routes and highlights; words in accent.text
  onTrack: { DEFAULT: "#15803D", soft: "#E8F5EC" },              // status only, always with an icon and the word
  atRisk: { DEFAULT: "#B45309", soft: "#FEF4E6" },
  offTrack: { DEFAULT: "#B91C1C", soft: "#FDECEC" },
  map: { ground: "#DCE3EC", block: "#F1F5F9", building: "#FFFFFF", buildingTall: "#E8EDF4", park: "#D8EEDF", traffic: "#94A3B8", sky: "#FFFFFF" }, // the light 3D map: streets, blocks, buildings, parks, other traffic
  chart: ["#1D4ED8", "#EA580C", "#64748B", "#0F766E"],            // series order: primary, accent, two neutrals (colour-blind safe pairs)
} as const;

// Fluid sizes (clamp, bounded in rem so zoom and text-size settings still work); body never under 16 px; nothing a
// visitor must read under 14 px (caption 13 is for chart axes only). Headings 1.2 line height, reading text 1.5.
export const fontSize = {
  display: ["clamp(2.5rem, 1.9rem + 2.4vw, 3.75rem)", { lineHeight: "1.1", letterSpacing: "-0.02em", fontWeight: "600" }],
  // phones only (under 600): the hero headline sized to the screen, so its longest phrase ("Move anything", 6.48 em wide)
  // fills about 95% of the text width (100vw − 2 × 16 px padding): 42 px at 320, 52 at 390, 57 at 430; 40–60 px bounds
  "display-fit": ["clamp(2.5rem, (100vw - 2rem) * 0.146, 3.75rem)", { lineHeight: "1.1", letterSpacing: "-0.02em", fontWeight: "600" }],
  h1: ["clamp(2rem, 1.7rem + 1.2vw, 2.75rem)", { lineHeight: "1.15", letterSpacing: "-0.015em", fontWeight: "600" }],
  h2: ["clamp(1.625rem, 1.45rem + 0.7vw, 2.125rem)", { lineHeight: "1.2", letterSpacing: "-0.01em", fontWeight: "600" }],
  h3: ["clamp(1.25rem, 1.18rem + 0.3vw, 1.5rem)", { lineHeight: "1.3", fontWeight: "600" }],
  lead: ["clamp(1.125rem, 1.09rem + 0.15vw, 1.25rem)", { lineHeight: "1.55" }],
  body: ["1rem", { lineHeight: "1.5" }],
  label: ["0.875rem", { lineHeight: "1.45" }],
  kpi: ["clamp(2rem, 1.7rem + 1.2vw, 2.75rem)", { lineHeight: "1.1", fontWeight: "600" }],
  caption: ["0.8125rem", { lineHeight: "1.4" }],
} as const;

export const fontFamily = {
  sans: ["IBM Plex Sans", "system-ui", "sans-serif"],
  mono: ["IBM Plex Mono", "ui-monospace", "monospace"],             // codes and IDs only (plates, trip codes, step labels, formulas); every amount is Plex Sans with tabular figures (14 Dec)
} as const;

// 8 px base with 4 px half-steps (4 only for fine gaps inside components)
export const spacing = { 0: "0", px: "1px", 1: "4px", 2: "8px", 3: "12px", 4: "16px", 6: "24px", 8: "32px", 11: "44px", 12: "48px", 16: "64px", 24: "96px" } as const;

// Material 3's window sizes: compact < 600 (default), medium ≥ 600, expanded ≥ 840, large ≥ 1200
export const screens = { md: "600px", lg: "840px", xl: "1200px" } as const;

export const radius = { none: "0", sm: "8px", md: "12px", lg: "16px", full: "9999px" } as const;
export const shadow = {
  card: "0 1px 2px rgba(15,23,42,.05), 0 2px 8px rgba(15,23,42,.05)",
  raised: "0 4px 12px rgba(15,23,42,.08), 0 12px 32px rgba(15,23,42,.08)",
} as const;

export const sizes = {
  minHeight: { target: "44px", main: "48px", bar: "64px" },          // targets 44; main buttons 48 on phones
  minWidth: { target: "44px" },
  height: { "visual-sm": "20rem", "visual-md": "24rem", "visual-lg": "32rem" },
  maxWidth: { content: "1200px", prose: "66ch" },                    // reading width at most 66 characters
} as const;
