/**
 * MedBrains Design System — framework-agnostic token core.
 *
 * Pure data: no `@mantine/core`, no React, no runtime deps. This is the single source of colour /
 * type / spacing values that BOTH the web (Mantine, via `primitives.ts`) and the native device apps
 * (React Native Paper, via `@medbrains/design-system/tokens`) consume — so TV / kiosk / mobile share
 * the exact same IBM Carbon palette as the web instead of re-declaring their own.
 *
 * Web colour comes from the Material-3 roles in `colors.generated.ts` (2026-10-23). The ten-step
 * Carbon palettes below remain for the native apps (`scripts/generate_native_tokens.py`) until
 * they move to the same roles; of these palettes the web theme uses only ochre and slate (legacy `color=` names).
 */

/** Teal — Calm Swiss Clinical primary. Anchor: blue[5] = #0B5D6B. */
export const blue = [
  "#f1fafb",
  "#e6f6f8",
  "#c7eef3",
  "#7ed4e0",
  "#2cb1c4",
  "#0b5d6b",
  "#084954",
  "#063b45",
  "#042930",
  "#02181d",
] as const satisfies readonly string[];

/** Vital green — clinical normal / heartbeat. Anchor [5] = #137333. */
export const cinnabar = [
  "#f5fbf7",
  "#e6f4ea",
  "#ceead6",
  "#6ee79a",
  "#34a853",
  "#137333",
  "#125e2c",
  "#0b4620",
  "#062e14",
  "#031a0b",
] as const satisfies readonly string[];

/** Calm Swiss brand gradient — Deep Teal → Clinical Aqua. */
export const signatureSpectrumStops = ["#042930", "#0b5d6b", "#147a8b", "#7ed4e0"] as const;

/** Green — Clinical normal / support-success. Anchor: mint[4] = #1E8E3E, [5] = #137333. */
export const mint = [
  "#f5fbf7",
  "#e6f4ea",
  "#ceead6",
  "#4ade80",
  "#1e8e3e",
  "#137333",
  "#125e2c",
  "#0b4620",
  "#062e14",
  "#031a0b",
] as const satisfies readonly string[];

/** Emerald alias — kept for legacy semantic imports. Same ramp as mint. */
export const emerald = mint;

/** Gray — Cool Swiss Slate neutral. Pure white at 0 → Slate 900 #0F172A. */
export const ink = [
  "#ffffff",
  "#f6f8fa",
  "#eff3f6",
  "#e3e9ef",
  "#d8e0e8",
  "#94a3b8",
  "#64748b",
  "#526277",
  "#334155",
  "#1e293b",
  "#0f172a",
] as const satisfies readonly string[];

/** Ink dark — Low-glare slate charcoal for night-shift / ICU dark mode. */
export const inkDark = [
  "#f1f5f9",
  "#cbd5e1",
  "#8c9bae",
  "#6b7d92",
  "#425263",
  "#2a3642",
  "#242f3b",
  "#1c252e",
  "#151c23",
  "#0e1318",
] as const satisfies readonly string[];

/** Amber — Clinical caution / support-warning. Anchor: amber[5] = #9A5B00. */
export const amber = [
  "#fffdf7",
  "#fef7e0",
  "#fef0c7",
  "#fbbf24",
  "#d97706",
  "#9a5b00",
  "#764400",
  "#573100",
  "#3b2000",
  "#261400",
] as const satisfies readonly string[];

/** Red — Clinical critical / support-error. Anchor: rose[5] = #C5221F. */
export const rose = [
  "#fffbfb",
  "#fef2f2",
  "#fce8e6",
  "#fca5a5",
  "#dc2626",
  "#c5221f",
  "#991b1b",
  "#690d0b",
  "#450a0a",
  "#2b0606",
] as const satisfies readonly string[];

/** Cyan — Carbon support-info. Anchor: sky[5] = Cyan 60 #0072c3. */
export const sky = [
  "#e5f6ff",
  "#bae6ff",
  "#82cfff",
  "#33b1ff",
  "#1192e8",
  "#0072c3",
  "#00539a",
  "#003a6d",
  "#012749",
  "#061727",
] as const satisfies readonly string[];

/** Violet — Apple system premium / AI. Anchor: violet[5] = #5E5CE6. */
export const violet = [
  "#EFEEFF",
  "#D7D5FF",
  "#B8B5FF",
  "#9591FF",
  "#7472FF",
  "#5E5CE6",
  "#4B4ABD",
  "#383894",
  "#26266B",
  "#141342",
] as const satisfies readonly string[];

/** Ochre — warm engagement (billing, revenue). */
export const ochre = [
  "#FFF7ED",
  "#FFEDD5",
  "#FED7AA",
  "#FDBA74",
  "#FB923C",
  "#F97316",
  "#EA580C",
  "#C2410C",
  "#9A3412",
  "#7C2D12",
] as const satisfies readonly string[];

/** Teal — healthcare-adjacent calm. */
export const teal = [
  "#F0FDFA",
  "#CCFBF1",
  "#99F6E4",
  "#5EEAD4",
  "#2DD4BF",
  "#14B8A6",
  "#0D9488",
  "#0F766E",
  "#115E59",
  "#134E4A",
] as const satisfies readonly string[];

/** Slate — cool neutral. Reserved for dim chrome. */
export const slate = [
  "#F8FAFC",
  "#F1F5F9",
  "#E2E8F0",
  "#CBD5E1",
  "#94A3B8",
  "#64748B",
  "#475569",
  "#334155",
  "#1E293B",
  "#0F172A",
] as const satisfies readonly string[];

/** Spacing — 4px grid. */
export const space = {
  "3xs": "4px",
  "2xs": "8px",
  xs: "10px",
  sm: "12px",
  md: "16px",
  lg: "20px",
  xl: "24px",
  "2xl": "32px",
  "3xl": "40px",
  "4xl": "56px",
  "5xl": "72px",
} as const;

/** Radius — Calm Swiss Clinical geometry (4–12px scale; full for circles). */
export const radius = {
  none: "0",
  xs: "4px",
  sm: "6px",
  md: "8px",
  lg: "12px",
  xl: "16px",
  "2xl": "20px",
  "3xl": "24px",
  full: "9999px",
} as const;

/** Type scale — 16px body base, proportional. */
export const fontSize = {
  xs: "13px",
  sm: "14px",
  md: "17px",
  lg: "19px",
  xl: "21px",
  "2xl": "23px",
  "3xl": "27px",
  "4xl": "33px",
  "5xl": "40px",
  "6xl": "52px",
  "7xl": "62px",
} as const;

export const lineHeight = {
  none: "1",
  display: "1.04",
  tight: "1.1",
  snug: "1.25",
  normal: "1.45",
  relaxed: "1.6",
  loose: "1.75",
} as const;

export const fontWeight = {
  thin: "200",
  light: "300",
  /** MedBrains Sans' easy-read Regular: a little heavier than 400 for low contrast and cheap screens. */
  regular: "440",
  medium: "500",
  semibold: "600",
  bold: "700",
} as const;

export const letterSpacing = {
  tightest: "-0.04em",
  tighter: "-0.02em",
  tight: "-0.01em",
  normal: "0",
  wide: "0.02em",
  caps: "0.08em",
  capsLoose: "0.14em",
} as const;

/**
 * Font stacks. Sans is MedBrains Sans (IBM Plex Sans with Atkinson Hyperlegible Next's
 * b d p q l 1, slashed zero, spacing +12, body at weight 440; see
 * docs/design/fonts/MEDBRAINS-SANS.md), self-hosted by `styles/fonts.css`, whose family also carries
 * Noto Sans Devanagari and Tamil by unicode-range. Noto's Devanagari headline sits at its Latin cap
 * height and Plex's cap height is 98% of Noto's, so they pair at the same size with no adjustment.
 * "MedBrains Sans Fallback" is local Arial resized to the same metrics, shown until the font
 * arrives, so nothing moves on swap. Other Indian scripts use Noto where the device has it.
 */
export const fontFamily = {
  sans: "'MedBrains Sans', 'MedBrains Sans Fallback', 'Noto Sans Bengali', 'Noto Sans Telugu', 'Noto Sans Kannada', 'Noto Sans Malayalam', 'Noto Sans Gujarati', 'Noto Sans Gurmukhi', 'Noto Sans Oriya', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Noto Sans', sans-serif",
  display: "'MedBrains Sans', 'MedBrains Sans Fallback', 'IBM Plex Serif', Georgia, serif",
  mono: "'IBM Plex Mono', 'SF Mono', ui-monospace, Menlo, monospace",
} as const;

export const shadowLight = {
  xs: "0 1px 2px rgba(15, 23, 42, 0.04)",
  sm: "0 1px 3px rgba(15, 23, 42, 0.06), 0 1px 2px rgba(15, 23, 42, 0.04)",
  md: "0 6px 20px rgba(15, 23, 42, 0.08), 0 2px 6px rgba(15, 23, 42, 0.04)",
  lg: "0 16px 40px rgba(15, 23, 42, 0.12), 0 4px 12px rgba(15, 23, 42, 0.06)",
  xl: "0 20px 48px rgba(15, 23, 42, 0.14), 0 8px 16px rgba(15, 23, 42, 0.06)",
  "2xl": "0 28px 72px rgba(15, 23, 42, 0.18), 0 12px 24px rgba(15, 23, 42, 0.08)",
} as const;

export const shadowDark = {
  xs: "0 1px 2px rgba(0, 0, 0, 0.32)",
  sm: "0 1px 3px rgba(0, 0, 0, 0.40), 0 1px 2px rgba(0, 0, 0, 0.24)",
  md: "0 6px 20px rgba(0, 0, 0, 0.44), 0 2px 6px rgba(0, 0, 0, 0.28)",
  lg: "0 16px 40px rgba(0, 0, 0, 0.52), 0 4px 12px rgba(0, 0, 0, 0.34)",
  xl: "0 20px 48px rgba(0, 0, 0, 0.56), 0 8px 16px rgba(0, 0, 0, 0.38)",
  "2xl": "0 28px 72px rgba(0, 0, 0, 0.64), 0 12px 24px rgba(0, 0, 0, 0.44)",
} as const;

export const duration = {
  instant: "0ms",
  fast: "120ms",
  medium: "200ms",
  slow: "320ms",
  slower: "480ms",
  ambient: "640ms",
} as const;

export const easing = {
  standard: "cubic-bezier(0.2, 0, 0, 1)",
  emphasis: "cubic-bezier(0.3, 0, 0, 1)",
  spring: "cubic-bezier(0.34, 1.56, 0.64, 1)",
  decel: "cubic-bezier(0, 0, 0, 1)",
  accel: "cubic-bezier(0.3, 0, 1, 1)",
  linear: "linear",
} as const;

export const zIndex = {
  base: 0,
  raised: 10,
  sticky: 100,
  appShell: 200,
  topProgress: 250,
  dropdown: 300,
  overlay: 400,
  modal: 500,
  popover: 600,
  tooltip: 700,
  toast: 800,
  spotlight: 900,
  max: 1000,
} as const;

/**
 * Emergency Code Layer — NOT themeable, patient-safety critical. Identical on every deployment and
 * every device; operators rely on muscle memory. Single source; RN + web both import from here.
 */
export const emergencyCodes = {
  blue: "#1E63B8", // cardiac
  red: "#C8102E", // fire
  pink: "#E24C94", // abduction
  black: "#0A0A0A", // bomb
  yellow: "#E6B422", // disaster
  orange: "#E86A1F", // hazmat
} as const;
