# MedBrains Design System — Calm Swiss Clinical Spec (`THEME-SPEC.md`)

- **Status:** Approved Phase 0 Spec (2026-12-20)
- **Supersedes:** `medbrains/docs/color-scheme-reference.md` (Forest/Copper & multi-scheme shortlist)
- **In-Scope Surfaces:** Web (`apps/web`), Tauri `2` Desktop (`apps/desktop`), and synced OS/Mobile tokens (`os/shell-tokens.py`, `os/kanidm-tokens.py`, `scripts/generate_native_tokens.py` for SwiftUI & Jetpack Compose). `apps/desktop-native` (GPUI) is deferred.

---

## 1. Visual Philosophy

1. **Calm Swiss Clinical:** Cool slate neutrals, deep clinical teal primary (`#0B5D6B` light / `#2CB1C4` dark), hairline `1px` borders, subtle `6–10px` radii, and zero decorative gradients, dot-grids, or mascot animations.
2. **Color = Meaning:** Neutral chrome recedes; color signals **primary action**, **focus**, **AI attribution** (indigo accent + `AiLabel`), or **clinical status**.
3. **Shift-Friendly Dual Mode:** Crisp daylight light mode for bright wards/reception; low-glare slate-charcoal dark mode for night shifts, ICU, and radiology.
4. **Immutable Clinical Semantics:** Normal (green), Warning (amber), Critical/Danger (red), and Emergency Codes are fixed across every surface and **always paired with an icon or text label**.

---

## 2. Verified Color Tokens (WCAG 2.2 AA+ Checked)

### Light Mode (Default)

| Role | Token | Hex | Contrast Verified |
|---|---|---|---:|
| Canvas | `bg.canvas` | `#F6F8FA` | — |
| Surface (Cards/Panels) | `bg.default` | `#FFFFFF` | — |
| Surface Subtle (Stripes/Hover) | `bg.subtle` | `#EFF3F6` | — |
| Surface Muted | `bg.muted` | `#E3E9EF` | — |
| Border Default | `border.default` | `#D8E0E8` | — |
| Border Strong | `border.strong` | `#B6C4D0` | — |
| Text Primary | `fg.default` | `#0F172A` | `17.85:1` on surface / `16.77:1` on canvas |
| Text Secondary | `fg.secondary` | `#334155` | `10.35:1` on surface |
| Text Muted | `fg.muted` | `#526277` | `6.23:1` on surface / `5.58:1` on subtle |
| Primary (Deep Teal) | `brand.emphasis` | `#0B5D6B` | `7.52:1` on surface |
| Primary Hover | `brand.emphasisHover` | `#084954` | — |
| On Primary | `brand.onEmphasis` | `#FFFFFF` | `7.52:1` on primary |
| AI / Secondary Accent (Indigo) | `accent.emphasis` | `#4F46E5` | `6.29:1` (`#FFFFFF` on accent) |
| Clinical Normal / Success | `status.success` | `#137333` | `5.95:1` on surface (container `#E6F4EA`) |
| Clinical Warning / Caution | `status.warning` | `#9A5B00` | `5.43:1` on surface (container `#FEF7E0`) |
| Clinical Critical / Danger | `status.danger` | `#C5221F` | `5.80:1` on surface (container `#FCE8E6`) |

### Dark Mode (Night Shift / ICU / Radiology)

| Role | Token | Hex | Contrast Verified |
|---|---|---|---:|
| Canvas | `bg.canvas` | `#0E1318` | — |
| Surface (Cards/Panels) | `bg.default` | `#151C23` | — |
| Surface Subtle | `bg.subtle` | `#1C252E` | — |
| Surface Muted | `bg.muted` | `#242F3B` | — |
| Border Default | `border.default` | `#2A3642` | — |
| Border Strong | `border.strong` | `#425263` | — |
| Text Primary | `fg.default` | `#F1F5F9` | `15.68:1` on surface / `17.04:1` on canvas |
| Text Secondary | `fg.secondary` | `#CBD5E1` | `11.57:1` on surface |
| Text Muted | `fg.muted` | `#8C9BAE` | `6.07:1` on surface / `5.48:1` on subtle |
| Primary (Clinical Aqua Teal) | `brand.emphasis` | `#2CB1C4` | `6.70:1` on surface |
| Primary Hover | `brand.emphasisHover` | `#43C5D8` | — |
| On Primary | `brand.onEmphasis` | `#071E23` | `6.72:1` on primary |
| AI / Secondary Accent (Indigo) | `accent.emphasis` | `#818CF8` | `6.24:1` (`#0F1126` on accent) |
| Clinical Normal / Success | `status.success` | `#4ADE80` | `9.86:1` on surface |
| Clinical Warning / Caution | `status.warning` | `#FBBF24` | `10.29:1` on surface |
| Clinical Critical / Danger | `status.danger` | `#F87171` | `6.21:1` on surface |

---

## 3. Geometry, Elevation & Layout Rules

| Token | Value | Usage |
|---|---|---|
| `radius.xs` | `4px` | Badges, tags, small chips, kbd |
| `radius.sm` | `6px` | Inputs, buttons, table action controls, nav items |
| `radius.md` | `8px` | Cards, panels, dropdowns, alerts |
| `radius.lg` | `12px` | Modals, drawers, spotlight command palette |
| `radius.full` | `9999px` | Avatars, status dots, pill switches |
| `shadow.flat` | `none` | Cards & panels (use `1px solid border.default`) |
| `shadow.sm` | `0 1px 2px rgba(15, 23, 42, 0.06)` | Sticky headers / raised toolbars |
| `shadow.md` | `0 6px 20px rgba(15, 23, 42, 0.10)` | Popovers, menus, dropdowns |
| `shadow.lg` | `0 16px 40px rgba(15, 23, 42, 0.16)` | Modals, drawers, command palette |
| **Sidebar Width** | `52px` rail / `240px` expanded | Auto-collapses on `/opd/encounters/:id` & `/reports` |
| **Header Height** | `52px` | Single quiet row; `NewsMarquee` moved off header |

---

## 4. Typography, Density & Motion

- **Primary UI Font:** `MedBrains Sans` (with Devanagari + Tamil `unicode-range` faces, `MedBrains Sans Fallback` metric-matched local fallback).
- **Monospace Font:** `IBM Plex Mono` (`400`, `500`, `600` only) for UHIDs, lab codes, ICD codes, batch numbers, and audit hashes.
- **Display Font:** `Archivo` scoped strictly to `/login` (never loaded in authenticated app entry).
- **Numeric Discipline:** `font-variant-numeric: tabular-nums` on vitals, lab values, timers, token numbers, and currency/billing tables.
- **Density Modes (`data-density`):** `compact` (high-density lab/billing/pharmacy), `normal` (default), `spacious` (touch/portal/consultation).
- **Motion:** Compositor-only transitions (`background-color`, `border-color`, `color`, `transform`) `<= 120ms`. Zero `transition: all`, zero DotLottie/Crab animations, zero background dot-grid.

---

## 5. Visualization & Component Rules

- **Standard Charts:** `@mantine/charts` (`recharts`), styled via `--mb-*` tokens; `StatCard` uses lightweight inline SVG sparklines.
- **Spatial / Map Views:** Lazy-loaded `echarts` strictly inside `lazy-heavy.tsx` (`FloorMap`, `catchment-map`).
- **Clinical AI & Hard Locks:** Every AI output displays `AiLabel` with the indigo accent (`accent.emphasis`) and explicit Accept/Edit/Reject controls; the 5 immovable statutory hard locks keep distinct high-contrast danger/warning shields.

