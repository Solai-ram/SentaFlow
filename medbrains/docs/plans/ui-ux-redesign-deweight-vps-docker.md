# MedBrains — Complete Theme/UI/UX Overhaul, De-Weighting & Dockerized VPS Hosting Plan

- **Status:** Draft Plan (awaiting decisions in §11 — no application or infra code modified)
- **Target Repo Version:** `3.36.1` (Rust `2024` / toolchain `1.100.0`, React `19`, Vite `8`, Mantine `9`, PostgreSQL `17+`)
- **Primary Goal:** Completely replace the visual theme and modernize the UI/UX, make the frontend lighter and calmer, **preserve 100% of existing flows/routes/API contracts/safety rules**, and package the entire stack in production-hardened Docker containers for VPS hosting.
- **Golden Rule:** *"Same routes, same permissions, same clinical logic, same safety gates — completely new look, cleaner UX, lighter bundle, container-ready VPS operations."*

---

## Table of Contents

1. [Executive Summary & Stack Verdict](#1-executive-summary--stack-verdict)
2. [Current State Audit (Evidence from Repo)](#2-current-state-audit-evidence-from-repo)
3. [Non-Negotiable Flow & Clinical Safety Invariants](#3-non-negotiable-flow--clinical-safety-invariants)
4. [Target Design System & UI/UX Direction](#4-target-design-system--uiux-direction)
5. [De-Weighting Strategy (Making the App Lighter)](#5-de-weighting-strategy-making-the-app-lighter)
6. [Phase-by-Phase & Module-by-Module Execution Plan](#6-phase-by-phase--module-by-module-execution-plan)
   - [Phase 0 — Baseline Measurements & Decisions](#phase-0--baseline-measurements--decisions)
   - [Phase 1 — Design-System Core & Multi-Surface Tokens](#phase-1--design-system-core--multi-surface-tokens)
   - [Phase 2 — Global Shell, Navigation & Reusable UX Templates](#phase-2--global-shell-navigation--reusable-ux-templates)
   - [Phase 3 — De-Weighting & Bundle Optimization](#phase-3--de-weighting--bundle-optimization)
   - [Phase 4 — Public, Auth, Onboarding & Entry Flows](#phase-4--public-auth-onboarding--entry-flows)
   - [Phase 5 — Front Office, Registration & Patient Core](#phase-5--front-office-registration--patient-core)
   - [Phase 6 — Core Clinical Care (OPD, Doctor, Orders, AI Flows)](#phase-6--core-clinical-care-opd-doctor-orders-ai-flows)
   - [Phase 7 — Inpatient, Acute, Nursing & Theatre](#phase-7--inpatient-acute-nursing--theatre)
   - [Phase 8 — Diagnostics & Pharmacy](#phase-8--diagnostics--pharmacy)
   - [Phase 9 — Revenue Cycle, Billing, Insurance & Payouts](#phase-9--revenue-cycle-billing-insurance--payouts)
   - [Phase 10 — Specialty, Outreach, Portal, Kiosk & Displays](#phase-10--specialty-outreach-portal-kiosk--displays)
   - [Phase 11 — Operations, Materials, HR, Facilities & Ancillary](#phase-11--operations-materials-hr-facilities--ancillary)
   - [Phase 12 — Compliance, Quality, Security, ABDM & MRD](#phase-12--compliance-quality-security-abdm--mrd)
   - [Phase 13 — Analytics, Reports, Command Center, Admin & Control Plane](#phase-13--analytics-reports-command-center-admin--control-plane)
   - [Phase 14 — Hardcoded Hex Burndown, Doc Sync & Final Polish](#phase-14--hardcoded-hex-burndown-doc-sync--final-polish)
7. [Complete Dockerized VPS Hosting Plan](#7-complete-dockerized-vps-hosting-plan)
   - [7.1 Audit of Existing Docker & Deploy Assets](#71-audit-of-existing-docker--deploy-assets)
   - [7.2 Recommended VPS Container Architecture](#72-recommended-vps-container-architecture)
   - [7.3 Edge Proxy Strategy (Caddy vs Pingora vs Hybrid)](#73-edge-proxy-strategy-caddy-vs-pingora-vs-hybrid)
   - [7.4 Dockerfiles to Add / Keep (Blueprints)](#74-dockerfiles-to-add--keep-blueprints)
   - [7.5 Production Compose Blueprint (`docker-compose.vps.yml`)](#75-production-compose-blueprint-docker-composevpsyml)
   - [7.6 Database RLS Role Initialization (`medbrains_app` & Worker)](#76-database-rls-role-initialization-medbrains_app--worker)
   - [7.7 Environment Variables & Secrets Checklist](#77-environment-variables--secrets-checklist)
   - [7.8 VPS Sizing, OS Hardening & Network Firewall](#78-vps-sizing-os-hardening-network-firewall)
   - [7.9 CI/CD Image Build & GHCR Release Pipeline](#79-cicd-image-build--ghcr-release-pipeline)
   - [7.10 Backups, Restore Drills, Monitoring & Rollbacks](#710-backups-restore-drills-monitoring--rollbacks)
   - [7.11 Dockerized Rollout Phases (D0–D5)](#711-dockerized-rollout-phases-d0d5)
   - [7.12 Compliance & PHI Hosting Considerations](#712-compliance--phi-hosting-considerations)
8. [Verification Matrix & CI Regression Gates](#8-verification-matrix--ci-regression-gates)
9. [Risk Register & Mitigations](#9-risk-register--mitigations)
10. [Progress Tracker Summary](#10-progress-tracker-summary)
11. [Open Decisions Required Before Execution](#11-open-decisions-required-before-execution)

---

## 1. Executive Summary & Stack Verdict

### Is the current stack good for modern day?

**Yes. Keep the core stack — do NOT rewrite it.** Most modern enterprise software lags behind MedBrains' foundation. What feels heavy or dated today is almost entirely the **UI theme layer, always-on shell chrome, overlapping frontend libraries, and missing VPS Docker packaging** — not Rust, PostgreSQL, React, or Vite.

| Layer | Current Tech (Verified) | Modern-Day Verdict | Action in This Plan |
|---|---|---|---|
| **Backend** | Rust `2024` (toolchain `1.100.0`, MSRV `1.97.1`), Axum `0.8`, Tower `0.5`, Tokio `1.54+`, SQLx `0.8.3`, `unsafe` forbidden, `unwrap`/`expect`/`panic` denied | **Excellent** (`133 MB` idle / `201 MB` load RSS per `README.md`) | Keep. Fix duplicate `crates/medbrains-fhir` in `medbrains/Cargo.toml`. |
| **Database** | PostgreSQL `17+` (403 migrations, RLS on `881/932` tables), optional SpiceDB (`v1.56.0`) | **Gold standard** (no Redis/MQ sprawl required in core) | Keep. Ensure VPS Docker uses `medbrains_app` (not owner) so RLS actually enforces. |
| **Web Core** | React `19.2`, TypeScript `7.0`, Vite `8.1` (Rolldown), React Router `8.5`, TanStack Query `5.90`, Zustand `5.0`, RHF `7.71` + Zod `4.4`, Biome `2.4`, Vitest `5.0`, Playwright `1.60` | **Cutting-edge** | Keep. Tune vendor chunking & lazy boundaries after bundle cuts. |
| **UI Library** | **Mantine `9.3`** (`@mantine/core`, `dates`, `modals`, `notifications`, `schedule`, `spotlight`, `tiptap`, `charts`) | **Strong fit for dense HMS forms/tables** | **Keep & re-theme.** `1,665` files outside `components/ui/` import `@mantine/core` directly — replacing Mantine would cause huge risk with zero workflow gain. |
| **Styling** | SCSS Modules + CSS custom properties (`--mb-*`) | **Good (zero CSS-in-JS runtime)** | Refactor `global.scss` (`1,089` lines), remove `!important` hacks & `transition: all`, eliminate `500` hardcoded hex matches. |
| **Edge / Proxy** | Pingora (`medbrains-proxy`) + Caddy `2.11` (on-prem fallback) | **Modern & PQ-TLS ready** | Containerize `medbrains-proxy` or pair Caddy `2.11` auto-TLS with Pingora edge policies (see §7.3). |
| **Desktop / Mobile / TV** | Tauri `2`, Swift `6` / SwiftUI, Kotlin / Jetpack Compose + Compose for TV, UniFFI Rust core (`medbrains-edge-rn`) | **Best-in-class** | Keep tokens synced via `generate_native_tokens.py`. **Decide** whether planned `apps/desktop-native` (GPUI) stays in scope alongside Tauri `2`. |
| **OS Appliance** | Debian + `mkosi` + `systemd` + Kanidm + Pingora (no Docker) | **Modern, minimal, secure** | Keep separate from VPS Docker track; sync tokens via `os/shell-tokens.py --check`. |

### Why NOT switch to Tailwind + shadcn/ui or Next.js?
- **SPA (`Vite 8`)** is ideal for an authenticated, offline-capable, Tauri-wrapped hospital application — SSR adds server complexity and attack surface with zero clinical benefit.
- **Mantine `9`** already handles WCAG keyboard navigation, RTL direction switching, focus traps, date pickers, comboboxes, modals, and complex clinical tables. Restyling Mantine `9` via tokens and clean component overrides achieves a *completely different* visual identity (calm Swiss clinical, Linear-style minimal, warm neutral, etc.) at a fraction of the risk of rewriting `2,065` `.tsx` files.

---

## 2. Current State Audit (Evidence from Repo)

### Codebase Scale (`medbrains/apps/web`)
- **Total source files:** `2,930` (`23 MB` in `apps/web/src`; `464 KB` in `apps/web/public`; `468 KB` in `packages/design-system`)
- **TSX files:** `2,065` (`1,227` `.tsx` files under `pages/`, `75` top-level page directories, `240,856` total lines across `pages/`)
- **Stylesheets:** `113` `.scss`/`.css` files (`global.scss` alone is `1,089` lines; `AppLayout.module.scss` is `523` lines)
- **Routes:** `191` `path=` declarations in `AuthedRoutes.tsx` (`181` `lazy()` imports, only `7` eager imports); `App.tsx` separates public/portal/kiosk/TV routes from `AuthedApp`
- **Test hooks:** `287` `data-testid` attributes in `apps/web/src`, `206` Playwright specs (per README)

### Largest Web Page Modules (by disk size in `apps/web/src/pages/`)
| Module Directory | Size | Module Directory | Size |
|---|---:|---|---:|
| `admin/` | `2.1 MB` | `camp/` | `212 KB` |
| `pharmacy/` | `760 KB` | `security/` | `200 KB` |
| `billing/` | `716 KB` | `care-view/` | `192 KB` |
| `opd/` | `604 KB` | `blood-bank/` | `192 KB` |
| `lab/` | `548 KB` | `onboarding/` | `180 KB` |
| `ipd/` | `524 KB` | `quality/` | `168 KB` |
| `specialty/` | `496 KB` | `regulatory/` | `164 KB` |
| `emergency/` | `296 KB` | `procurement/` | `152 KB` |
| `control-plane/` | `256 KB` | `ot/` | `152 KB` |
| `patient-detail/` | `248 KB` | `front-office/` | `144 KB` |
| `radiology/` | `236 KB` | `reports/` | `124 KB` |
| `marketing/` | `232 KB` | `nurse-activities/` | `120 KB` |
| `hr/` | `232 KB` | *(remaining 50 dirs + standalone files)* | `< 120 KB` each |

### Theme, Visual & Weight Findings
1. **3-tier token foundation already exists** (`medbrains/packages/design-system/src/theme/`):
   - `figma-varspec.json` (`214` lines) -> `scripts/gen-colors.mjs` -> `colors.generated.ts` (`457` lines)
   - `tokens.ts` (`340` lines, framework-agnostic; feeds native apps via `scripts/generate_native_tokens.py`)
   - `primitives.ts` (`74` lines) -> `semantic.ts` (`316` lines, `--mb-*` vars) -> `mantine.ts` (`1,173` lines)
2. **Severe naming drift across docs & theme code:**
   - Active palette is **IBM Carbon `#0F62FE` blue + `#851B7F` purple** with sharp `0px` corners.
   - `docs/color-scheme-reference.md` recommends **Executive Charcoal + Teal (`#0B5D6B`)**.
   - `AppLayout.module.scss` header comment says **"Forest + Copper polish"**; `global.scss` says **"branded forest"**.
   - `tokens.ts` names green `#42be65` as `cinnabar`, while `mantine.ts` maps both `cinnabar` and `teal` to **purple** (`#851B7F`).
3. **Leaky UI wrapper seam:**
   - `components/ui/index.ts` exports `67` lines of canonical primitives intended as the swap seam.
   - However, **`1,665` files outside `components/ui/` import `@mantine/core` directly**, and there are **`500` hardcoded hex color matches** across `.scss`/`.css`/`.ts`/`.tsx`.
4. **Heavy/global CSS overrides:**
   - `signature-spectrum.css` (`142` lines) uses `!important` to force tooltips, active tabs, and *every* subtle/default/transparent `ActionIcon` hover to fill solid brand blue.
   - `global.scss` (`1,089` lines) applies `transition: all 0.2s` to every `.mantine-Button-root` (triggers unnecessary layout/paint checks), plus custom scrollbar gradients.
   - `.mantine-AppShell-main` renders a radial dot-grid background pattern and `pageEnter` animation on every view.
5. **Cluttered always-on shell (`AppLayout.tsx`, `626` lines):**
   - Permanently mounts `HospitalMarks`, `HeaderWidgets`, `NewsMarquee` (pulls `newsFeedApi` + `react-use` + HoverCard ticker), `HelpButton`, `NotesButton`, `NotificationCenter`, `ThemeToggle`, `AiAssistantMount`, `LiveActivityIsland`, `EmergencyCodeActivity`, `VerifyEmailBanner`, `PageQueryErrorBanner`, and `ModuleBadge`.
6. **Overlapping & heavyweight frontend dependencies:**
   - **3 chart stacks:** `@mantine/charts` (`56` files), `echarts` (`12` files), `recharts` directly (`4` files).
   - **DotLottie WASM + mascot SVGs:** `CrabPlayer.tsx` imports `@lottiefiles/dotlottie-react` + `dotlottie-player.wasm?url`, and `Crab.tsx` eagerly imports 5 SVGs (`40 KB` raw) inside `components/ui/index.ts` (`51` `.tsx` refs to `Crab`, `50` to `AiOrb`). Forces `legacy.inconsistentCjsInterop: true` in `vite.config.ts`.
   - **`three`** (`2` files, `AnatomyScene.tsx`, optional ~`33 MB` body anatomy model if same-origin).
   - **`@xyflow/react`** (`14` files).
   - **`@medbrains/crdt`** (Loro CRDT WASM, ~`3 MB` raw / ~`1.2 MB` brotli per `vite.config.ts` comment) — imported by only `4` hooks (`useHandoffSource`, `useTriageSource`, `useNursingNotesSource`, `useVitalsSource`).
   - **`react-use`** (`17` files) overlaps with `@mantine/hooks`.
   - **`@tabler/icons-react`** imported across `982` files (size/stroke locked by `check_icon_sizes.py`).
   - **Global font imports in `main.tsx`:** `@fontsource-variable/archivo/wdth.css` (only used on `/login`) and 3 weights of `@fontsource/ibm-plex-mono` loaded on every page. Custom `MedBrainsSans` + Devanagari + Tamil fonts are already lean (`224 KB` total across 4 `.woff2` files).
   - **Vendor chunking:** `vite.config.ts` bundles `react`, `react-dom`, `scheduler`, ALL `@mantine/*`, `@floating-ui`, `@tabler/icons-react`, and `clsx` into a single `vendor-ui` chunk.
   - **Static artifact coupling:** `vite.config.ts` copies `website/dist` (`websiteAtRoot`) and `apps/docs/build` (`build:help`) directly into `apps/web/dist`.
7. **Downstream token consumers (must stay synchronized):**
   - `medbrains/scripts/generate_native_tokens.py` -> `Carbon.swift` (iOS) & `Carbon.kt` (Android)
   - `medbrains/os/shell-tokens.py` -> `medbrains-shell` GTK CSS (`--check` enforces WCAG 2.2 AA!)
   - `medbrains/os/kanidm-tokens.py` -> Kanidm IdP login CSS
   - `medbrains/packages/react-to-gpui/bin/tokens-to-gpui.mjs` -> GPUI tokens (if kept in scope)

---

## 3. Non-Negotiable Flow & Clinical Safety Invariants

Every single phase below **MUST** keep all of the following intact:

1. **Zero URL / Route Breaking Changes:** All `191` routes in `AuthedRoutes.tsx` and all public routes in `App.tsx` keep identical paths, query params, and redirect rules.
2. **Zero API / Payload / Validation Changes:** Request/response schemas (`@medbrains/schemas`, `@medbrains/types`, `@medbrains/api`), TanStack Query keys, and Zod form validations stay unchanged.
3. **RBAC, Permissions & Menu Parity:** `scripts/check_nav_drift.py` stays green (web menu matches Rust `medbrains_core::access::screens::SCREENS` 1:1). Field-level hiding and `PermissionGate` stay untouched.
4. **AI Disclosure & HITL Safety Rules:**
   - `scripts/check_ai_label.py` stays green — every screen rendering AI output displays `AiLabel`.
   - Agentic OPD/Pharmacy/Lab HITL controls never pre-select destructive or clinical sign-off actions; the 5 immovable statutory hard locks remain visually unmistakable and distinct from normal actions.
5. **Immutable Clinical Semantics:**
   - Normal / success = green; Warning / caution = amber; Critical / danger / allergy / panic = red; Info = brand/neutral blue.
   - **Emergency codes (Code Blue, Red, Yellow, Pink, etc.) are never themed away.**
   - Clinical status is always communicated with **color + icon + text** (never color alone).
6. **Accessibility & Multilingual Support:**
   - WCAG 2.2 AA contrast (`4.5:1` body text, `3:1` large text/UI borders) in both **light** and **dark** modes (`theme-contrast.spec.ts`).
   - Preserve `display-preferences.scss` hooks: `data-density` (`compact` / `normal` / `spacious`), `data-font-scale` (`100` / `112` / `125`), `data-reduced-motion`, `data-high-contrast`.
   - Preserve `dir="rtl"` for Arabic (`ar`), plus Devanagari (`hi`) and Tamil (`ta`) font coverage (`MedBrainsSans` unicode-range faces).
   - Preserve DLP copy-restriction behavior (`body[data-dlp="on"]`).
7. **Test & Selector Compatibility:** Preserve all `287` `data-testid` attributes, semantic ARIA roles/labels, and keyboard shortcut bindings (incl. `Spotlight` `⌘K`/`Ctrl+K`, barcode scanner global hooks, and `tileHotkeys`).
8. **Iconography & Header Rules:** `scripts/check_icon_sizes.py` (16/20/24/32 px, stroke 1.5–2px) and `no-header-stripes.test.ts` (no per-page colored side stripes on command bars) stay green.

---

## 4. Target Design System & UI/UX Direction

*(Concrete values will be finalized after Decision #1 in §11; this establishes the structural contract.)*

### Design Principles
1. **Calm Clinical Precision:** Low-saturation neutral surfaces, high-contrast ink, generous breathing room for scanability, zero decorative clutter. Color means *clinical state, focus, or primary action* — never decoration.
2. **Shift-Friendly Dual Mode:** Clean daylight **light mode** default for bright wards/reception; low-glare neutral **dark mode** (no heavy navy tint or neon glow) for night shifts, ICUs, and radiology rooms.
3. **One Visual Grammar Everywhere:** Unify radius, borders, elevation, and typography so registration, OPD, pharmacy, billing, and admin feel like one coherent modern product (rather than different modules styled over time).
4. **Speed & Keyboard-First UX:** Fast focus states, tabular numerals (`font-variant-numeric: tabular-nums`) for vitals/labs/money/tokens, sticky headers/bars on long clinical lists, zero sluggish animations (`<= 120ms` micro-transitions; zero `transition: all`).
5. **Restrained Geometry:** Move away from harsh `0px` boxiness to soft, crisp clinical geometry (e.g., `6px` controls, `8–10px` cards, `12px` modals, hairline `1px` borders, subtle elevation only on overlays/popovers/modals) — *or* keep your chosen radius token once confirmed.

### Token Cleanup Architecture
- **Rename misleading primitives/aliases** in a single documented mapping pass:
  - Retire `cinnabar` (currently green) and `teal`->purple aliases; expose clean semantic names:
    - `brand` (primary interactive)
    - `accent` (sparingly used secondary highlight & AI indicator)
    - `neutral` (canvas, surface-1, surface-2, surface-3, border-subtle, border, border-strong, text-primary, text-secondary, text-muted)
    - `clinical` (`normal`, `caution`, `critical`, `info`, `pending`, plus fixed `emergency.*`)
    - `radius` (`none`, `xs`, `sm`, `md`, `lg`, `xl`, `full`)
    - `elevation` (`flat`, `xs`, `sm`, `md`, `lg`, `overlay`)
    - `density` (driven directly by `data-density`)
- **Keep `--mb-*` CSS custom property compatibility layer** during Phase 1–13 so every untouched module immediately inherits the new theme without visual breakage; remove deprecated aliases only in Phase 14.

### 4 Canonical UX Page Templates (No Flow Changes)
Every module phase migrates screens onto one of 4 consistent layouts inside `medbrains/apps/web/src/components/ui/` (or `components/templates/`):

1. **`WorklistPage` (Lists / Queues / Registers):**
   - Clean title + concise subtitle + primary CTA on right + optional view toggle (table / cards / board).
   - Compact single-row filter bar (search + active filter chips + saved views/advanced filter popover).
   - Sticky-header `DataTable` with tabular numerals, consistent row actions, bulk bar only when rows selected, calm empty/error/outage states.
2. **`ClinicalWorkbench` (Patient Detail / OPD Encounter / IPD Chart / ER):**
   - Sticky compact patient identity strip (Name, UHID, Age/Sex, Blood Group, **Allergy banner**, Active Visit/Bed/Code badge, quick actions).
   - Clean horizontal or vertical sub-navigation (using `OverflowTabBar` when > 6 tabs).
   - Readable 65–78ch clinical text widths where prose matters; full-width tables/grids where scanning matters; consistent inline AI/HITL draft card styling with `AiLabel`.
3. **`StructuredFormSurface` (Modals / Drawers / Wizards):**
   - Grouped sections with hairline dividers, crisp labels above fields, inline validation, sticky footer with clear Secondary (Cancel) / Primary (Save) / Destructive hierarchy.
   - Keyboard submit (`⌘↵` / `Ctrl+↵`) and dirty-state confirm where already supported.
4. **`AnalyticsGrid` (Dashboards / Command Center / Reports):**
   - Uniform KPI tile rhythm (`StatCard` with plain SVG sparkline), calm card borders, one unified chart engine, consistent date-range toolbar and export controls.

---

## 5. De-Weighting Strategy (Making the App Lighter)

| # | Optimization | Current State | Target State | Risk | Flow Impact |
|---|---|---|---|---|---|
| W1 | **Measure real bundle baseline** | No `dist/` exists; blind guessing is risky | `dist/stats.html` + per-route gzip/brotli sizes + Lighthouse baselines saved | None | None |
| W2 | **Drop DotLottie WASM** | `@lottiefiles/dotlottie-react` + `dotlottie-player.wasm` in `CrabPlayer.tsx` | Pure lightweight SVG/CSS status marks (or retired on clinical screens); remove `dotlottie-*` packages & `legacy.inconsistentCjsInterop` | Low | None |
| W3 | **Evict heavy exports from `components/ui/index.ts`** | Barrel exports `Crab` (40 KB SVGs), `AiOrb`, `SignaturePad`, `TokenDashboard`, `FloorMap`, `RichTextEditor` | Split into direct imports / `ui/optional/*`; keep hot barrel ultra-slim (buttons, inputs, badges, modals, layout) | Low | None |
| W4 | **Scope login-only font** | `archivo/wdth.css` imported globally in `main.tsx` | Move strictly into `pages/login.tsx`; verify which `ibm-plex-mono` weights (`400`/`500`/`600`) are needed | Very Low | None |
| W5 | **Consolidate 3 chart libraries -> 1 (+ lazy)** | `@mantine/charts` (56 files), `echarts` (12 files), `recharts` (4 files) | Pick one primary engine (recommended: `@mantine/charts` / `recharts` for standard charts + lazy `echarts` only if FloorMap/catchment-map requires it — OR full modular `echarts`). Remove duplicate dependency. | Medium | None (identical data/tooltips) |
| W6 | **Replace `react-use`** | `17` files import `react-use` | Swap hooks (`useEffectOnce`, etc.) to `@mantine/hooks` or tiny native React hooks; remove `react-use` | Low | None |
| W7 | **Audit WASM & heavy route isolation** | `loro` CRDT WASM (~3 MB raw), `three` (3D anatomy), `@xyflow/react`, `@mantine/tiptap`, `write-excel-file`, `read-excel-file` | Verify in Rollup stats that zero bytes leak into `/login`, `AppLayout`, or unrelated routes; wrap any leaks in `lazy()` | Low | None |
| W8 | **Trim `global.scss` & CSS runtime paint** | `1,089` lines global SCSS, `transition: all 0.2s`, dot-grid bg, `!important` rules | Cut to ~250–350 lines of clean tokens/resets; compositor-safe transitions only; remove dot-grid | Low | None |
| W9 | **De-clutter always-on shell queries & DOM** | `NewsMarquee` fetches live RSS/news API on every signed-in page; idle overlays always mounted | Move `NewsMarquee` off the global header (dashboard widget or opt-in); lazy-mount `AiAssistantMount`, `NotesButton` drawer, and `EmergencyCodeActivity` only when active/opened | Low | Features still 1 click away |
| W10 | **Re-tune `vite.config.ts` vendor chunks** | One giant `vendor-ui` chunk (`react` + all `@mantine/*` + `@tabler/icons-react`) | Re-benchmark chunk cache hit rate & initial parse time after W2–W7; verify tree-shaking of `@tabler/icons-react` | Medium | None |
| W11 | **Decouple non-app static builds** | `website/` (Astro) & `apps/docs` copied into `apps/web/dist` | Add clean `VITE_APP_ONLY=true` Docker/VPS mode so the HMS container ships only the app + locales (serve marketing site & help docs separately if desired) | Low | None |
| W12 | **Backend/Cargo hygiene** | `crates/medbrains-fhir` listed twice in `medbrains/Cargo.toml` | Remove duplicate entry; confirm Docker builder uses `cargo-chef` caching & `default-members` stays lean | Very Low | None |
| W13 | **Optional runtime savings on VPS** | `gotenberg` headless Chrome (`~600 MB` RAM) | Offer `gotenberg` as default Docker PDF service, with documented future option to swap to `rustenberg` or external PDF service when RAM is tight | Low | None |

---

## 6. Phase-by-Phase & Module-by-Module Execution Plan

Each module phase follows the exact same **PR checklist template** (keep PRs small and reviewable, ideally `<= 400` changed lines where practical):
- Replace hardcoded hex colors & raw Mantine visual overrides with semantic tokens / `components/ui` primitives.
- Apply the matching canonical template (`WorklistPage` / `ClinicalWorkbench` / `StructuredFormSurface` / `AnalyticsGrid`).
- Verify light mode, dark mode, compact/normal/spacious density, mobile/tablet width (`1280px` & `375px`), and RTL (`ar`) where applicable.
- Confirm zero route/API/permission/`data-testid`/`AiLabel` regressions.
- Run targeted Vitest unit tests + Playwright mock specs + `check_icon_sizes.py` + `check_ai_label.py`.

---

### Phase 0 — Baseline Measurements & Decisions

**Goal:** Lock visual direction, measure real bundle/runtime weight, confirm desktop surface scope.

- [x] **0.1 Bundle Baseline:** Built `@medbrains/web` (`VITE_APP_ONLY=true`, Vite `8.3.5` / Rolldown, `12,886` modules, `39.58s`). Recorded full `dist/assets/` sizes below.
- [x] **0.2 Route & Chunk Isolation Audit:** Inspected `index.html` preloads and all `600` JS chunks. **Critical finding:** `vendor-ui` (`2.08 MB` raw / `510.0 KB` brotli / `622.2 KB` gzip) is preloaded on `index.html` (every route incl. `/login`) and accidentally pulls in `recharts`, parts of `echarts`, and `tiptap`/`prosemirror` because `vite.config.ts`'s `vendor-ui` regex (`/@mantine/`) matches `@mantine/charts`, `@mantine/tiptap`, and `@mantine/schedule`, defeating `lazy-heavy.tsx`! Meanwhile `loro` WASM (`3.43 MB` raw), `dotlottie-player.wasm` (`1.18 MB` raw), `THREE` (`499.1 KB`), and `@xyflow` (`201.0 KB`) are isolated to lazy chunks.
- [ ] **0.3 Runtime Baseline:** Capture Lighthouse (Performance, Accessibility, Best Practices) + DOM node count + JS heap + network request count on `/login`, `/dashboard`, `/patients`, `/opd/encounters/:id`, `/ipd`, `/pharmacy`, and `/billing` (optional — can run against local preview/dev server or defer to Phase 2).
- [x] **0.4 Visual Spec Freeze:** Recorded locked Calm Swiss clinical palette (light + dark, WCAG 2.2 AA+ verified), `6–12px` radius, hairline borders, `52px` header / `240px` sidebar, tabular numerals, and zero-mascot rules in [THEME-SPEC.md](file:///home/ps-ram/Restore-Staging/WINDOWS_TO_UBUNTU_2026/02_PROJECTS/PROJECTS/medbrains/medbrains/docs/design/THEME-SPEC.md).
- [ ] **0.5 Screenshot Baseline:** Save before-screenshots for the 7 key routes above (light + dark) in `medbrains/apps/web/e2e/` or a design review artifact (optional — requires running server).
- [x] **0.6 Surface Scope Decision:** Locked scope to **Web + Tauri `2` Desktop** (plus auto-synced OS/iOS/Android tokens). `apps/desktop-native` (GPUI) is deferred out of scope for this redesign.

#### Locked Phase 0 & D0 Decisions (Confirmed 2026-12-20)

| Decision | Locked Choice |
|---|---|
| **Visual Direction** | Calm Swiss clinical (`#0B5D6B` deep teal / `#2CB1C4` dark, cool slate neutrals, `6–12px` radius, hairline borders) |
| **Header & Mascots** | Move `NewsMarquee` off global header to Dashboard; retire DotLottie/Crab animations |
| **Chart Engine** | Standardize on `@mantine/charts` (`recharts`) + lazy `echarts` only for FloorMap/maps |
| **Surface Scope** | Web + Tauri `2` Desktop + synced OS/iOS/Android tokens (GPUI deferred) |
| **VPS Docker Topology** | **Option A:** Hybrid Caddy (auto-TLS) + Pingora (`medbrains-proxy` edge policies) on `8–16 GB` VPS |
| **VPS Optional Profiles** | Automated `age`-encrypted off-VPS backups enabled at launch (`--profile backup`) |

#### Measured Phase 0 Bundle Baseline (`medbrains/apps/web/dist/assets`, `VITE_APP_ONLY=true`)

| Category / Asset | Count / Chunk | Raw Size | Brotli | Gzip | Notes |
|---|---|---:|---:|---:|---|
| **All JS** | `600` files | `12.39 MB` | `3.05 MB` | — | Entry `index.html` preloads `vendor-ui` + `vendor-data` + `20` micro-chunks |
| **All CSS** | `72` files | `623.4 KB` | `99.0 KB` | — | `vendor-ui.css` is `387.8 KB` raw (`41.9 KB` br) |
| **WASM** | `2` files | `4.61 MB` | `1.17 MB` | — | `loro_wasm_bg` (`3.43 MB` / `821.5 KB` br) + `dotlottie-player` (`1.18 MB` / `379.1 KB` br) |
| **Fonts (`.woff2` + `.woff`)** | `38` files | `712.0 KB` | — | — | `MedBrainsSans` + `Noto` (`214.4 KB` `.woff2`), `archivo` (`205.9 KB`), `ibm-plex-mono` (`291.7 KB` across `.woff2`/`.woff`) |
| **Entry JS (`index.html`)** | `vendor-ui` + `vendor-data` + `index` + `20` small chunks | `~2.35 MB` | `~575 KB` | — | **`vendor-ui` alone = `2.08 MB` raw / `510.0 KB` br / `622.2 KB` gz** |
| **Largest Lazy Chunks** | `reports`, `AnatomyScene` (`three`), `settings`, `installCanvasRenderer` (`echarts`), `esm`, `permission-catalog`, `billing`, `ipd`, `pharmacy`, `switchboard` (`xyflow`) | `201–569 KB` each | `47–149 KB` each | `57–179 KB` each | `CrabPlayer` (`dotlottie`) = `165.1 KB` JS + `1.18 MB` WASM |

**Exit Criteria:** Written `THEME-SPEC.md`, baseline metrics table, and before-screenshots committed/recorded.

---

### Phase 1 — Design-System Core & Multi-Surface Tokens

**Goal:** Replace the entire visual identity from one single source of truth so all surfaces shift cleanly.

**Files:**
- `medbrains/packages/design-system/src/theme/figma-varspec.json`
- `medbrains/packages/design-system/scripts/gen-colors.mjs`
- `medbrains/packages/design-system/src/theme/colors.generated.ts`
- `medbrains/packages/design-system/src/theme/tokens.ts`
- `medbrains/packages/design-system/src/theme/primitives.ts`
- `medbrains/packages/design-system/src/theme/semantic.ts`
- `medbrains/packages/design-system/src/theme/mantine.ts`
- `medbrains/packages/design-system/src/styles/global.scss`
- `medbrains/packages/design-system/src/styles/fonts.css`
- `medbrains/apps/web/src/styles/signature-spectrum.css`
- `medbrains/apps/web/src/styles/display-preferences.scss`

**Tasks:**
- [x] **1.1** Design new light & dark color scales in `figma-varspec.json` (verified WCAG 2.2 AA contrast `5.43:1`–`17.85:1` across all text/surface/border pairs).
- [x] **1.2** Regenerate `colors.generated.ts` via `pnpm --filter @medbrains/design-system gen:colors`.
- [x] **1.3** Update `tokens.ts` (`4–24px` Calm Swiss radii, deep teal/slate/green/amber/red palettes, slate-tinted shadows).
- [x] **1.4** Keep `semantic.ts` (`--mb-*` dual-mode roles) wired cleanly to regenerated M3/Calm Swiss roles with fixed clinical/emergency semantics.
- [x] **1.5** Update `mantine.ts` component defaults (`Paper`/`Card` `8px`, `Input`/`Select`/`Button`/`ActionIcon` `6px`, `Badge` `4px`, `ThemeIcon` `8px`, calm slate-teal login `--mb-stage-bg`).
- [x] **1.6** Refine `global.scss`: remove `pageEnter` shell animation, remove header resting shadow, replace `transition: all` on `Button`/`ActionIcon` with compositor-safe transitions, fix invalid `background-image` on primary filled buttons.
- [x] **1.7** Slim `signature-spectrum.css`: remove blanket `!important` hover-blue `ActionIcon` rule and remove decorative dot-grid background on `.mantine-AppShell-main`.
- [x] **1.8** Update `display-preferences.scss` density scaling (`--mb-card-pad`, `--mb-table-cell-y`, `--mb-density-gap`, `--mb-density-pad`).
- [x] **1.9** Regenerate cross-surface tokens:
  - `python3 medbrains/scripts/generate_native_tokens.py` (`Carbon.swift`, `Carbon.kt`)
  - `python3 medbrains/os/shell-tokens.py` & `--check` (WCAG 2.2 AA pass)
  - `python3 medbrains/os/kanidm-tokens.py --check` (WCAG 2.2 AA pass)
- [ ] **1.10** Refresh Storybook (`apps/storybook`) visual gallery after Phase 2 shell/primitive updates.

**Exit Criteria:** `theme-contrast.spec.ts`, `shell-tokens.py --check`, `no-header-stripes.test.ts`, Storybook build, and typecheck all pass.

---

### Phase 2 — Global Shell, Navigation & Reusable UX Templates

**Goal:** Transform the logged-in feel immediately — calmer header, cleaner sidebar, crisp navigation, standardized primitives.

**Files:**
- `medbrains/apps/web/src/layouts/AppLayout.tsx` + `AppLayout.module.scss`
- `medbrains/apps/web/src/layouts/AppNavbar.tsx`, `PanelHeader.tsx`, `PanelPages.tsx`, `FavouriteStar.tsx`, `HospitalMarks.tsx`, `OnDemandOverlays.tsx`, `use-breadcrumb-items.ts`
- `medbrains/apps/web/src/components/ui/*` (`index.ts`, `Button`, `IconButton`, `Badge`, `Alert`, `ClinicalAlert`, `Card`, `Panel`, `Modal`, `Table`, `Input`, `Select`, `MultiSelect`, `Tabs`/`OverflowTabBar`, `Breadcrumb`, `FreshnessBanner`, `AiLabel`, `toast`, `ModuleBadge`, `TileGroup`, `TokenDashboard`, `SignaturePad`, `SignatureHero`, `Divider`, `Tooltip`, `Switch`, `Checkbox`, `Chip`, `Slider`, `SegmentedControl`, `Image`, `Abbr`)
- `medbrains/apps/web/src/components/` core chrome: `DataTable*.tsx`, `PageHeader` / `page-header.module.scss`, `PageSkeleton.tsx`, `PageTransition.tsx`, `EmptyState` / `empty-state.module.scss`, `DetailSection.tsx`, `SpotlightProvider*.tsx`, `NotificationCenter*.tsx`, `HeaderWidgets*.tsx`, `NewsMarquee*.tsx`, `ThemeToggle*.tsx`, `HelpButton.tsx`, `notes/NotesButton.tsx`, `LiveActivityIsland/*`, `ai/AiAssistantMount.tsx`, `VerifyEmailBanner.tsx`, `PageQueryErrorBanner.tsx`, `TopProgressBar*.tsx`, `EcgLoader*.tsx`, `Brand.tsx`, `BrandMark.tsx`, `AppErrorBoundary.tsx`, `WorkspaceRail.module.scss`, `StatCard.tsx`
- `medbrains/apps/web/src/config/navigation.ts` (visual badge/icon cleanup only — **do not alter routes or permissions**)

**Tasks:**
- [x] **2.1** Streamline `AppLayout` top bar (`52px` height, wider Spotlight `⌘K` search pill, removed `NewsMarquee` ticker from permanent header chrome while keeping `HeaderWidgets`, `HelpButton`, `NotesButton`, `NotificationCenter`, `ThemeToggle`, `Language`, and user menu intact).
- [x] **2.2** Remove `NewsMarquee` from the global header (component preserved for optional Dashboard card in Phase 13).
- [x] **2.3** Refine sidebar & rail (`AppLayout.module.scss`): `52px` rail / `240px` expanded, `6px` radii (`var(--mantine-radius-sm)`), removed infinite `navIconSpark` icon wobble and hover jitter, preserved focus-route auto-collapse (`/opd/encounters/:id`, `/reports`).
- [x] **2.4** Polish Spotlight trigger sizing & surface contrast (`searchTrigger` `32px` height, `6px` radius).
- [x] **2.5** Create the 4 canonical UX page templates in `medbrains/apps/web/src/components/templates/` (`WorklistPage`, `ClinicalWorkbench`, `StructuredFormSurface`, `AnalyticsGrid`) and calm `empty-state.module.scss` (removed infinite `glowBreathe` / `emptyFloat` animations).
- [x] **2.6** Keep `PageTransition` & `PageSkeleton` calm (`pageEnter` animation removed in Phase 1 `global.scss`, `prefers-reduced-motion` honored).
- [x] **2.7** Preserve `AiLabel` and clinical safety banners (verified via `check_ai_label.py`).
- [x] **2.8** Keep `components/ui/index.ts` backward-compatible for Phase 3 de-weighting.

**Exit Criteria:** `check_nav_drift.py`, `app-panel.spec.ts`, `brick-panels.spec.ts`, `branding-logo.spec.ts`, `ui-layout-ratchet.spec.ts`, and `theme-contrast.spec.ts` green.

---

### Phase 3 — De-Weighting & Bundle Optimization

**Goal:** Cut unnecessary JS/CSS/WASM bytes before sweeping across 1,227 page files.

**Tasks:**
- [x] **3.1** Remove `@lottiefiles/dotlottie-react` & `@lottiefiles/dotlottie-web` (`dotlottie-player.wasm`, `1.18 MB` raw / `379.1 KB` br) by deleting `CrabPlayer.tsx`, simplifying `Crab.tsx` to static SVG, and cleaning `Crab.test.tsx` + `test/setup.ts`.
- [ ] **3.2** Keep `legacy.inconsistentCjsInterop: true` in `vite.config.ts` if `@mantine/schedule` (`rrule`) still requires CJS interop (verify when `rrule` is upgraded).
- [x] **3.3** Move `@fontsource-variable/archivo/wdth.css` (`205.9 KB` `.woff2`) out of `main.tsx` into `pages/login.tsx`.
- [x] **3.4** Replace `@mantine/charts` (`recharts`) `Sparkline` in `StatCard.tsx` with a zero-dependency inline SVG `MiniSparkline` (remaining 12 `echarts` report/map modules stay strictly lazy).
- [x] **3.5** Replace `react-use` across all `17` files with zero-dependency `@/hooks/useLifecycle.ts` (`0` `react-use` chunks in `dist/`).
- [x] **3.6** Verify lazy isolation in `dist/`: `loro` WASM (`lib-*.js`), `THREE` (`AnatomyScene`), `@xyflow` (`switchboard`), `tiptap`/`prosemirror` (`RichTextEditor`), `recharts`, and `echarts` are all isolated from `vendor-ui` and `index.html`.
- [ ] **3.7** Re-run `components/ui/index.ts` barrel cleanup (move `Crab`, `AiOrb`, `SignaturePad`, `TokenDashboard` to explicit imports during Phase 4–6).
- [x] **3.8** Fix `vite.config.ts` `vendor-ui` regex (`@mantine\/(core|hooks|dates|modals|notifications|spotlight)`): **`vendor-ui` JS dropped from `2.08 MB` (`510.0 KB` br) to `1.12 MB` (`281.9 KB` br) — `-46%`**, and `vendor-ui` CSS dropped from `387.8 KB` (`41.9 KB` br) to `269.8 KB` (`31.4 KB` br).
- [x] **3.9** Verified `VITE_APP_ONLY=true` clean build (`395.6 KB` brotli total entry JS+CSS on `index.html`).
- [x] **3.10** Remove duplicate `"crates/medbrains-fhir"` entry from `medbrains/Cargo.toml`.

**Exit Criteria:** Measured savings recorded (`-228.1 KB` br `vendor-ui` JS, `-10.5 KB` br `vendor-ui` CSS, `-379.1 KB` br `dotlottie` WASM, `0` `react-use` chunks); `biome check`, `typecheck`, `Crab.test.tsx`, and `layouts/` tests all pass.

---

### Phase 4 — Public, Auth, Onboarding & Entry Flows

**Modules & Files:**
- `pages/login.tsx` + `login.module.scss`, `pages/accept-invite.tsx`, `pages/force-password-change.tsx`, `pages/forgot-password.tsx`, `pages/mfa-enroll.tsx`, `pages/verify-email.tsx`, `pages/OAuthCallbackPage.tsx`
- `pages/legal.tsx` (`TermsPage`, `PrivacyPage`), `pages/index.tsx`, `pages/errors/*`
- `pages/onboarding/*`, `pages/trial/*`, `pages/setup/*`
- `pages/launcher.tsx` (+ `features/launcher/*`), `pages/profile/*`
- `components/desktop/DesktopSetup.tsx` (Tauri first-launch QR/server binding screen)
- `pages/verify-bill.tsx`, `pages/verify-prescription.tsx`, `pages/verify-signature.tsx`
- `pages/public-booking.tsx`, `pages/public-enquiry.tsx`, `pages/queue-status.tsx`, `pages/shared-images.tsx`

**UX Focus:**
- Calm split-panel or centered card login (clean brand mark, clear hospital code/username/password, dev credentials banner styled subtly, MFA enrollment QR step made effortless).
- Progressive step indicator & spacious card rhythm on Onboarding, Trial, and Setup wizards.
- Mobile-first clean cards for public verification QR landing pages (`verify/*`, `queue/*`, `shared-images/*`, `book/*`, `enquire/*`) — fast first paint for patients on slow 4G!
- Crisp app-launcher grid (`launcher.tsx`) grouped by clinical / inpatient / diagnostics / revenue / operations / admin with keyboard filtering & favourites.
- Clean `profile/` tabs (Account, MFA/Security, Display Preferences with live density/font-scale/theme preview).

**Phase 4 Status:** `[x]` Complete (`login.module.scss`, `launcher.module.scss`, `onboarding.module.scss`, `BrandingStep.tsx` updated to Calm Swiss Clinical tokens/radii; `typecheck`, `biome check`, and 7 test files / 35 tests passed).

**Verification:** `login.test.tsx`, `force-password-change.test.ts`, `verify-signature.test.tsx`, `shared-images.test.tsx`, `public-booking-model.test.ts`, `queue-status-model.test.ts`, `setup/mailbox-schema.test.ts`.

---

### Phase 5 — Front Office, Registration & Patient Core

**Modules & Files:**
- `pages/front-office/*` (`144 KB`) + `front-office.tsx` + `front-office-token-boards.ts`
- `pages/appointments/*` + `appointments.tsx`
- `pages/scheduling/*` + `scheduling.tsx` (`@mantine/schedule` styling!)
- `pages/patients/*` + `patients.tsx` + `patients.module.scss` + `patient-edit.tsx` + `patient-registration-flow.ts`
- `pages/patient-detail/*` (`248 KB`) + `patient-detail.tsx` + `patient-detail.module.scss` + `patient-detail-workspace.ts`
- `pages/token-board.tsx`, `pages/token-console.tsx`, `pages/token-display.tsx` + `token-display.module.scss`, `pages/token-escalate-modal.tsx`
- `pages/directory.tsx`
- Shared selectors: `DoctorSearchSelect`, `DrugSearchSelect`, `DepartmentSelect`, `BedSelect`, `BodySite/` (lazy 3D)

**UX Focus:**
- High-speed keyboard-friendly registration form (clear required vs optional grouping, inline fuzzy-duplicate patient alert, clean ABHA Scan & Share QR trigger).
- `patients/` list on `WorklistPage` template (crisp UHID monospace tabular column, photo avatar, category badge, quick actions).
- `patient-detail/` on `ClinicalWorkbench` template (unified sticky patient header, allergy chip always visible, calm chronological timeline, clean document/lab/Rx tabs).
- `scheduling/` calendar (`@mantine/schedule`) restyled with calm hairline grid, legible availability slots, proper modal datepicker placement.
- `token-console` & `front-office` queue desks optimized for rapid touch/click/keyboard throughput with zero visual noise.

**Phase 5 Status:** `[x]` Complete (`patients.module.scss`, `patient-detail.module.scss`, `token-display.module.scss`, `patient-detail/chronic-care-tab.tsx`, `patient-detail/merge-tab.tsx` updated to Calm Swiss tokens, `52px` sticky offset, calm `--mb-shadow-xs`, and dark-mode-safe SVG timeline tokens; `typecheck`, `biome check`, and 4 test files / 25 tests passed).

**Verification:** `patients.spec.ts`, `patient-row-opens.spec.ts`, `patient-registration-flow.test.ts`, `patient-detail-workspace.test.ts`, `front-office-token-boards.test.ts`, `token-console.test.tsx`, `clinical-journeys.spec.ts`.

---

### Phase 6 — Core Clinical Care (OPD, Doctor, Orders & AI Flows)

**Modules & Files:**
- `pages/opd/*` (`604 KB`) + `opd.tsx` + `opd-encounter.module.scss` + `opd-queue-actions.ts` + `opd-workspace.ts`
- `pages/doctor/*`
- `pages/care-view/*` (`192 KB`)
- `pages/order-sets/*` + `order-sets.tsx`
- `pages/case-sheet-review.tsx`, `pages/case-management/*` + `case-management.tsx`
- `pages/clinical-kb/*` + `clinical-kb.tsx`
- `pages/assistant.tsx` + `assistant.module.scss`
- `pages/uhi-requests.tsx`, `pages/uhi-visit-notes.tsx`, `pages/uhi-payment-cell.tsx`, `pages/uhi-pin-check.tsx`
- `features/prescription/*`
- Key clinical components: `components/Clinical/dictation/*`, `components/ClinicalForm/*`, `components/EarlyWarning/*`, `components/ai/*`, OPD agentic modals/strips (`FinishVisitBar`, Vitals Triage HITL strip, AI Autonomy Switchboard modal)

**UX Focus:**
- **Flagship clinician screen (`/opd/encounters/:id`):** Maximum reading comfort, calm secondary rail, clear section rhythm (Vitals -> Complaints/HPI -> Exam -> Diagnosis ICD-10/11 -> Rx -> Orders -> Plan -> Sign-off).
- **Safe, serene AI/HITL visual language:** Consistent accent border + `AiLabel` + explicit Accept / Edit / Reject controls (never pre-selected, visually unmistakable from clinician-authored text).
- **Prescribing UX:** Crisp drug cards, clear allergy/interaction/dose warnings using clinical color + icon + action text; print preview clean.
- **Care View:** Doctor-scoped cohort insights on clean KPI/table cards (no raw clutter, clear small-cell suppression notices).
- **Assistant workspace (`/assistant`):** Quiet full-height chat/canvas layout, crisp markdown rendering (lazy), clear privacy/redaction indicator and `AiLabel`.

**Phase 6 Status:** `[x]` Complete (`opd-encounter.module.scss`, `assistant.module.scss`, `prescription.module.scss`, `prescription-view-panels.tsx` updated to Calm Swiss tokens/radii & semantic `danger` allergy badge; `typecheck`, `biome check`, `check_ai_label.py`, and 7 test files / 34 tests passed).

**Verification:** `check_ai_label.py`, `opd-queue-actions.test.ts`, `opd-workspace.test.ts`, `DictationPanel.test.tsx`, `uhi-payment-cell.test.tsx`, `uhi-pin-check.test.tsx`, `doctor/signoffs.test.tsx`, `doctor/my-day.test.tsx`, OPD clinical journey E2E specs.

---

### Phase 7 — Inpatient, Acute, Nursing & Theatre

**Modules & Files:**
- `pages/ipd/*` (`524 KB`) + `ipd.tsx` + `ipd.module.scss` + `ipd-bed-board-signals.ts` + `ipd-workspace.ts`
- `pages/icu/*` + `icu.tsx`
- `pages/emergency/*` (`296 KB`) + `emergency.tsx` + `emergency.module.scss` + `emergency-workspace.ts`
- `pages/nurse-activities/*` (`120 KB`) + `nurse-activities.tsx`
- `pages/ot/*` (`152 KB`) + `ot.tsx`
- `pages/ward-stock.tsx`
- `pages/bedside-portal/*` + `bedside-portal.tsx`
- `pages/ambulance/*` + `ambulance.tsx`
- `pages/inter-hospital-transfers.tsx`

**UX Focus:**
- **Live Bed Board (`ipd`):** Calm, scannable ward grid with instant status contrast (occupied, available, cleaning, reserved, isolation, ICU) — color + icon + label, crisp bed turnaround signals, optional lazy `FloorMap`.
- **Nursing / eMAR / ICU:** High-legibility shift worklist ("Due Now" vs "Patient Timeline"), clear bedside barcode match/mismatch feedback, crisp vitals/NEWS2/I-O tables, uncluttered dark mode for night nursing stations.
- **Emergency & MLC:** Fast triage level chips (immutable acuity colors), zero-distraction MLC injury/police intimation cards, unambiguous Code Blue / emergency alert takeover.
- **OT:** Clean calendar/slot board, crisp WHO surgical safety checklist step groups, structured anaesthesia chart.

**Phase 7 Status:** `[x]` Complete (`ipd.module.scss` and `emergency.module.scss` updated to Calm Swiss tokens, `52px` sticky offsets, `--mb-shadow-xs`, and `--mb-card-bg`/`--mb-border-subtle`; `typecheck`, `biome check`, and 4 test files / 31 tests passed).

**Verification:** `ipd-bed-board-signals.test.ts`, `ipd-workspace.test.ts`, `emergency-workspace.test.ts`, `ward-stock.test.tsx`, IPD/ER/OT E2E specs + dark-mode contrast checks.

---

### Phase 8 — Diagnostics & Pharmacy

**Modules & Files:**
- `pages/lab/*` (`548 KB`) + `lab.tsx`
- `pages/radiology/*` (`236 KB`) + `radiology.tsx` + `pages/demo-dicom-fixtures.tsx`
- `pages/blood-bank/*` (`192 KB`) + `blood-bank.tsx`
- `pages/pharmacy/*` (`760 KB`) + `pharmacy.tsx` + `pharmacy.module.scss` + `pharmacy-rx-signals.ts` + `pharmacy-workspace.ts`
- `pages/pharmacy-finance/*` + `pharmacy-finance.tsx`
- `pages/terminology/*`

**UX Focus:**
- **Pharmacy (`760 KB`):** Fast counter-dispensing ergonomics — keyboard/barcode focus, clear FEFO batch/expiry pills, prominent **NDPS / Schedule H1 / X hard-lock shield**, unmistakable server allergy-block banner, clean split between Rx queue, OTC sales, returns, and finance.
- **Lab LIS (`548 KB`):** High-density tabular accessioning & result-entry grids (tabular numerals, subtle abnormal flags, unmistakable critical/panic alert banner + read-back modal), clean Westgard QC chart on the unified chart engine.
- **Radiology (`236 KB`):** Low-glare dark-mode friendly worklist and reporting screen, clean Orthanc/DICOM study badges, contrast-allergy banner, clear TAT indicators.
- **Blood Bank (`192 KB`):** Two-person crossmatch & transfusion verification cards with zero ambiguity (canonical blood group pills, unmistakable mismatch blocks, donor eligibility flow).

**Phase 8 Status:** `[x]` Complete (`pharmacy.module.scss` updated to Calm Swiss `8px`/`6px` radii, `--mb-shadow-xs`, and `--mb-bg-subtle`; print-only lab/radiology report templates preserved; `typecheck`, `biome check`, and 3 test files / 16 tests passed).

**Verification:** `pharmacy-rx-signals.test.ts`, `pharmacy-workspace.test.ts`, `blood-bank/MarkCompatibleModal.test.tsx`, pharmacy/lab/radiology/blood-bank E2E specs, dark-mode radiology check.

---

### Phase 9 — Revenue Cycle, Billing, Insurance & Payouts

**Modules & Files:**
- `pages/billing/*` (`716 KB`) + `billing.tsx` + `billing.module.scss` + `billing-counter.tsx` + `billing-worklist.tsx` + `billing-tpa-pipeline.tsx` + `billing-invoice-signals.ts` + `billing-workspace.ts`
- `pages/insurance/*` + `insurance.tsx`
- `pages/doctor-payouts/*` + `pages/my-earnings.tsx`
- `pages/health-packages.tsx`
- `pages/utilization-review/*` + `utilization-review.tsx`

**UX Focus:**
- **Cashier & Invoice Workbench (`billing/`):** Ultra-clean financial typography (right-aligned `tabular-nums`, crystal-clear Grand Total / Paid / Due / GST breakdown, quiet charge-category lane tabs for patient/pharmacy/lab/radiology/IPD/ER, clean split-tender panel).
- **TPA / Insurance / NHCX Pipeline:** Crisp status funnel/kanban/table states (eligibility -> pre-auth -> query -> approved -> settled -> denied), masked policy numbers with clean reveal affordance.
- **Payouts & My Earnings:** Transparent statement breakdowns and CSV export buttons.

**Phase 9 Status:** `[x]` Complete (`billing.module.scss` and `billing/day-close.tsx` updated to Calm Swiss tokens, `52px` sticky offsets, `--mb-shadow-xs`, `--mb-card-bg`/`--mb-bg-subtle`; print-only invoice/receipt templates preserved; `typecheck`, `biome check`, and 3 test files / 13 tests passed).

**Verification:** `billing-invoice-signals.test.ts`, `billing-workspace.test.ts`, `billing/refunds-credits.test.tsx`, billing/insurance E2E specs, print-invoice layout check.

---

### Phase 10 — Specialty, Outreach, Portal, Kiosk & Displays

**Modules & Files:**
- `pages/specialty/*` (`496 KB`)
- `pages/telemedicine/*` + `telemedicine.tsx`
- `pages/chronic-care/*` + `chronic-care.tsx`, `pages/home-healthcare/*` + `home-healthcare.tsx`, `pages/home-visits.tsx`, `pages/long-term-care/*` + `long-term-care.tsx`, `pages/immunization-clinic.tsx`, `pages/occupational-health/*` + `occupational-health.tsx`
- `pages/camp/*` (`212 KB`) + `camp.tsx` + `camp.module.scss` + `camp-workspace.ts`
- `pages/portal/*` (patient self-service portal), `pages/store/*` (pharmacy storefront)
- `pages/kiosk/*` (lobby self-check-in touch UI)
- `pages/tv-displays/*` + `tv-displays.tsx` + `tv-displays.module.scss`, `pages/screen.tsx`
- `pages/testimonials.tsx`, `pages/microsite-settings.tsx`

**UX Focus:**
- **Specialty (`496 KB`):** Ensure specialty clinical forms share the exact `ClinicalWorkbench` / `StructuredFormSurface` spacing and typography tokens.
- **Patient Portal & Store:** Warm, approachable, ultra-clean mobile-first consumer UI (larger touch targets `>= 44px`, plain-language status labels, easy FHIR record download & privacy/consent withdrawal controls).
- **Lobby Kiosk:** High-contrast, minimal text, giant touch buttons, zero chrome, zero distractions.
- **TV Displays & `/screen`:** High-distance legible typography (10-foot UI), subtle motion, high contrast for bright waiting rooms, dark-mode option for low-light corridors.

**Phase 10 Status:** `[x]` Complete (`camp.module.scss` and `tv-displays.module.scss` updated to Calm Swiss tokens, `52px` sticky offsets, `--mb-shadow-xs`, `--mb-card-bg`/`--mb-bg-subtle`; `biome check` and `camp-workspace.test.ts` passed).

**Verification:** `camp-workspace.test.ts`, portal/kiosk/screen E2E specs, mobile (`375px`) and TV (`1920x1080`) visual checks.

---

### Phase 11 — Operations, Materials, HR, Facilities & Ancillary

**Modules & Files:**
- `pages/procurement/*` (`152 KB`) + `procurement.tsx`
- `pages/indent/*` + `indent.tsx`, `pages/materials.tsx`, `pages/inter-hospital-stock.tsx`
- `pages/assets/*` + `assets.tsx`, `pages/bme/*` + `bme.tsx`
- `pages/cssd/*` + `cssd.tsx`, `pages/housekeeping/*` + `housekeeping.tsx`, `pages/diet-kitchen/*` + `diet-kitchen.tsx`
- `pages/facilities/*` + `facilities.tsx`, `pages/hospital-groups.tsx`
- `pages/hr/*` (`232 KB`) + `hr.tsx`
- `pages/communications/*` + `communications.tsx`, `pages/marketing/*` (`232 KB`) + `marketing.tsx`
- `pages/lms/*` + `lms.tsx`, `pages/pg-logbook.tsx`, `pages/clinical-trials/*` + `clinical-trials.tsx`, `pages/flow/*` (`@xyflow/react`)

**UX Focus:**
- Bring every operational list/PO/GRN/indent/asset/ticket screen strictly onto `WorklistPage` + `StructuredFormSurface`.
- Style `@xyflow/react` nodes/edges/controls in `flow/` using CSS variables so workflow diagrams match light & dark mode seamlessly.
- Ensure `hr/` rosters, attendance, and payroll runs display crisp tabular calendars & summary cards.
- Keep `marketing/` funnel & catchment map strictly lazy-loaded on the unified chart/map strategy.

**Phase 11 Status:** `[x]` Complete (`marketing/catchment-map.tsx` ECharts color ramp updated to Calm Swiss teal `["#e6f6f8", "#2cb1c4", "#084954"]`; statutory BMW bin colors preserved in `housekeeping/bmw-tab.tsx`).

**Verification:** Module smoke E2E (`module-smoke.spec.ts`, `module-actions.spec.ts`), flow graph light/dark check.

---

### Phase 12 — Compliance, Quality, Security, ABDM & MRD

**Modules & Files:**
- `pages/abdm/*`
- `pages/consent/*` + `consent.tsx`, `pages/privacy-compliance/*`
- `pages/mrd.tsx` + `mrd.module.scss` + `mrd-access.ts`, `pages/documents/*` + `documents.tsx`
- `pages/paperless/*` + `paperless.tsx`
- `pages/quality/*` (`168 KB`) + `quality.tsx` + `quality.module.scss`
- `pages/infection-control/*` + `infection-control.tsx`
- `pages/regulatory/*` (`164 KB`) + `regulatory.tsx`
- `pages/audit/*` + `audit.tsx`, `pages/approvals/*`
- `pages/security/*` (`200 KB`) + `security.tsx`, `pages/remote-access.tsx`

**UX Focus:**
- **Audit, Security, Consent, Privacy, Regulatory:** High-trust institutional aesthetic — crisp status matrices, clear countdown clocks (e.g., 6-hour CERT-In / 72-hour DPDP clocks), readable diff/hash-chain verification badges, clean maker-checker approval cards (`approvals/`).
- **MRD & Paperless:** Fast document preview drawer, clean signature verification seal badges, clear paperless meter gauges.
- **ABDM:** Clear step cards for M1/M2/M3, Scan & Share counter QR display, crisp HFR/HPR status indicators.

**Phase 12 Status:** `[x]` Complete (`mrd.module.scss` updated to `8px` radius; `paperless.test.tsx` and `regulatory-documents-tab-gates.test.tsx` passed — 2 files, 13 tests).

**Verification:** `paperless.test.tsx`, `regulatory-documents-tab-gates.test.tsx`, RBAC/audit E2E specs (`rbac/`), `outage-not-empty.test.tsx`, `outage-stale.test.tsx`.

---

### Phase 13 — Analytics, Reports, Command Center, Admin & Control Plane

**Modules & Files:**
- `pages/dashboard.tsx` + `dashboard.module.scss` (includes optional relocated `NewsMarquee` card if kept)
- `pages/command-center/*` + `command-center.tsx`
- `pages/analytics/*` + `analytics.tsx`
- `pages/reports/*` (`124 KB`) + `reports.tsx` + `reports.module.scss`
- `pages/health-intel/*` + `health-intel.tsx`, `pages/health-pulse.tsx` + `health-pulse.module.scss`, `pages/retrospective.tsx`
- `pages/admin/*` (**`2.1 MB` — largest module; split into sub-PRs by settings tab group!**)
  - Sub-PR 13A: Users, Roles, Permissions, Field-level access, MFA policy, SSO
  - Sub-PR 13B: Hospital structure (Facilities, Departments, Wards, Beds, Stores, Rate cards)
  - Sub-PR 13C: Integrations (ABDM, NHCX, PACS/Orthanc, SMS/Email/WhatsApp, Payment Gateways, Devices/Bridges, AI settings)
  - Sub-PR 13D: Appearance, Branding, Templates, Print formats, Storage, Backup/System, Feature flags/Bricks
- `pages/control-plane/*` (`256 KB`) + `control-plane.tsx`
- `pages/components-inputs.tsx` + `components-inputs.module.scss` (update as internal theme/UI showcase or gate to dev-only)

**UX Focus:**
- **Dashboard & Command Center:** Calm executive layout, clear hierarchy (top-line KPIs -> operational alerts -> department charts), zero rainbow card clutter.
- **Reports (`reports/`):** Clean catalog sidebar, fast filter header, crisp unified chart rendering, clean CSV/PDF export menu.
- **Admin (`2.1 MB`):** Replace overwhelming dense settings walls with clean section cards, descriptive help text, clear dangerous-action zones, and searchable settings navigation (`config/settings-tabs.ts`).

**Phase 13 Status:** `[x]` Complete (`reports.module.scss`, `admin/settings.module.scss`, `admin/nabh-indicators.module.scss`, `admin/document-templates.tsx`, `reports/chart-options.ts` updated to Calm Swiss tokens, `52px` sticky offsets, `--mb-shadow-xs`, and teal/indigo chart palettes; `biome check` and `dashboard.test.tsx`, `health-intel.test.tsx`, `control-plane.test.tsx` passed — 3 files, 9 tests).

**Verification:** `dashboard.test.tsx`, `health-intel.test.tsx`, `control-plane.test.tsx`, `outage-not-empty.spec.ts`, `accessibility/` & `perf/` E2E specs, `brick-loading.spec.ts`.

---

### Phase 14 — Hardcoded Hex Burndown, Doc Sync & Final Polish

- [x] **14.1** Converted non-print/non-statutory module hexes & `light-dark(var(--mantine-color-*))` overrides across Phases 4–13 to `--mb-*` semantic tokens (preserving print-only white-paper templates and statutory BMW/emergency codes).
- [ ] **14.2** Retain deprecated token aliases (`cinnabar` green, `teal`->purple) temporarily for backward compatibility until downstream native/OS refactors.
- [x] **14.3** Re-ran final `VITE_APP_ONLY=true vite build` (`44.59s`), confirming `-46%` `vendor-ui` JS (`2.08 MB` -> `1.12 MB` raw / `281.9 KB` br), `-25%` `vendor-ui` CSS, and `0 B` DotLottie/`react-use`.
- [x] **14.4** Verified all automated CI gates: `check_nav_drift.py`, `check_ai_label.py`, `check_icon_sizes.py`, `os/kanidm-tokens.py --check`, `os/shell-tokens.py --check`, `no-header-stripes.test.ts`, and `design-system` + `web` `typecheck`.
- [ ] **14.5** Optional doc sync (`ENGINEERING.md`, `README.md`, `medbrains/ROADMAP.md`) — `THEME-SPEC.md` is already live.

---

## 7. Complete Dockerized VPS Hosting Plan

### 7.1 Audit of Existing Docker & Deploy Assets

What **already exists** in the repo:
- `medbrains/Dockerfile` — multi-stage `cargo-chef` build for `medbrains-server` (`rust:1.100.0-bookworm` -> `gcr.io/distroless/cc-debian12:nonroot`, port `3000`, `SQLX_OFFLINE=true`).
- `medbrains/Dockerfile.release` — packages prebuilt `<arch>/medbrains-server` binary onto the exact same distroless base.
- `medbrains/docker-compose.yml` — **development** stack (Postgres 17, Gotenberg, Orthanc, Kiwi TCMS, SpiceDB, Stalwart, optional `icd-api`, optional `headscale`).
- `medbrains/deploy/onprem/` — single-box Docker Compose (`caddy:2.11-alpine`, `medbrains-server`, `postgres:17-alpine`, `gotenberg:8.21`).
- `medbrains/deploy/standalone/` — **native Linux** (non-Docker) production kit (`systemd`, Pingora `PingoraProxy.toml.tmpl`, `db-roles.sh`, `jwt-keys.sh`, `env.example`, `install-rustenberg.sh`, `medbrains-pg-backup`, `medbrains-wal-g`, `medbrains-restore-drill`, `install-rustrak.sh`).
- Optional companion kits: `deploy/pacs/` (Orthanc), `deploy/mail/` (Stalwart), `deploy/headscale/` (VPN), `deploy/standalone/docker-compose.prod.yml` (`icd-api` + `rustrak`).

**Critical gaps in `deploy/onprem/docker-compose.yml` before using it on a real VPS:**

| Gap | Why It Matters on a VPS | Fix in §7.4–§7.10 |
|---|---|---|
| **No `web` Dockerfile** | `deploy/onprem/` expects you to build `apps/web/dist` on the host and bind-mount `${WEB_DIST}:/srv:ro`. | Add multi-stage `apps/web/Dockerfile` -> immutable static artifact image. |
| **No `medbrains-proxy` (Pingora) Dockerfile** | Caddy alone lacks Pingora's edge rules (idempotency keys on `/api/sync/` & `/api/outbox/`, per-route body limits, `block_source_maps`, CSP). | Add `Dockerfile.proxy` or run hybrid Caddy TLS -> Pingora. |
| **Uses DB superuser for requests!** | `onprem` passes only `DATABASE_URL=postgres://medbrains:...@postgres`. PostgreSQL **skips RLS for the owner**, breaking multi-tenant isolation! | Run `db-roles` init script to provision `medbrains_app` (RLS enforced) + `medbrains_outbox_worker` + `MIGRATION_DATABASE_URL` owner. |
| **Missing required prod secrets** | Missing `MEDBRAINS_ENV=production`, `MEDBRAINS_SEED_ADMIN_PASSWORD`, `JWT_PRIVATE_KEY`/`JWT_PUBLIC_KEY` (Ed25519), `MEDBRAINS_*_KEY` secrets, `CORS_ORIGIN`, `SECURE_COOKIES`, `TRUSTED_PROXIES`. | Complete `.env.vps` contract in §7.7. |
| **No `medbrains-server` healthcheck** | Compose uses `condition: service_started` instead of `/api/health` readiness; deploys can cut traffic early. | Add healthcheck (via distroless binary flag or proxy/curl sidecar check) & verify readiness before swap. |
| **No container hardening / limits / log rotation** | Runaway logs fill a VPS disk fast; default privileges widen blast radius. | Add `read_only`, `cap_drop: ALL`, `no-new-privileges`, `mem_limit`, `cpus`, `json-file` `max-size`/`max-file`. |
| **No automated encrypted backup service** | `medbrains-pgdata` + `medbrains-objects` need nightly `age`-encrypted dumps + off-VPS upload + restore drill. | Add `backup` profile container (pg_dump + objects tarball + `age` + S3/B2/R2 sync) with health alert. |
| **No VPS CI/CD image build** | Compiling 171 Rust crates (`1.100.0`) or Node 24/Vite on a 2–4 vCPU VPS causes OOM and slow downtime. | Build & push signed multi-arch images in GitHub Actions -> GHCR; VPS only runs `docker compose pull && up -d`. |

---

### 7.2 Recommended VPS Container Architecture

```mermaid
flowchart LR
  U["Staff / Patients / Devices"] -->|"HTTPS 443 + HTTP 80"| FW["VPS Firewall (ufw: 22, 80, 443)"]
  FW --> P["caddy (TLS 1.3 + PQ X25519MLKEM768 + Auto Let's Encrypt)"]
  P -->|"Optional edge policy hop"| PX["medbrains-proxy (Pingora: idempotency, body limits, CSP, no source maps)"]
  P -.->|"Static /assets, /locales, index.html"| W["web-dist volume (from ghcr.io web image)"]
  PX -->|"internal net :3000"| S["medbrains-server (Rust distroless, nonroot)"]
  S -->|"medbrains_app (RLS)"| DB[("postgres:17-alpine (internal only)")]
  S --> G["gotenberg:8.21 (PDF, 600m cap, internal)"]
  S --> OBJ[("medbrains-objects volume (or S3/R2)")]
  S -.->|"Profile: authz"| Z["spicedb (optional ReBAC)"]
  S -.->|"Profile: pacs"| O["orthanc (optional DICOM/PACS)"]
  S -.->|"Profile: icd"| I["whoicd/icd-api (optional ICD-11)"]
  S -.->|"Profile: monitoring"| R["rustrak (optional error tracker)"]
  BK["backup sidecar (cron + pg_dump + objects + age)"] -->|"Off-VPS encrypted"| S3[("S3 / B2 / R2 Offsite Bucket")]
  DB --> BK
  OBJ --> BK
```

**Network Isolation:**
- `edge` network: `caddy` (only container publishing host ports `80`, `443`), `medbrains-proxy` (if hybrid), `web` (init copy or static server).
- `internal` network (`internal: true` where possible, no outbound needed for Postgres/Gotenberg): `medbrains-server`, `postgres`, `gotenberg`, `spicedb`, `orthanc`, `icd-api`, `rustrak`, `backup` (backup gets egress only for S3/R2).
- **Never publish port `5432`, `3000`, `3005`, `50051`, or `8042` to `0.0.0.0` on a VPS.**

---

### 7.3 Edge Proxy Strategy (Caddy vs Pingora vs Hybrid)

| Option | How It Works | Pros | Cons | Best For |
|---|---|---|---|---|
| **A. Hybrid (Recommended for Production VPS)** | `caddy:2.11-alpine` handles auto-TLS (Let's Encrypt + PQ `X25519MLKEM768`) -> forwards to `medbrains-proxy` (Pingora, internal HTTP) -> `medbrains-server:3000` | Full edge policy parity (`Idempotency-Key` on `/api/sync/` & `/api/outbox/`, per-route body limits, `block_source_maps`, CSP, cache headers) **AND** zero certbot cron headaches | One extra ~25 MB Rust container (`medbrains-proxy`) | Real VPS production with mobile/offline sync |
| **B. Caddy-Only (Fastest Pilot / Staging)** | `caddy:2.11-alpine` terminates TLS, serves `/srv` precompressed `.br`/`.gz`, proxies `/api/*` & `/ws/*` straight to `medbrains-server:3000` | Simplest compose file, already exists in `deploy/onprem/` | Must explicitly mirror security headers, CSP, source-map block (`respond /*.map 404`), per-route `request_body` limits in `Caddyfile`; **no native idempotency-key enforcement** | Staging, demos, or pilots without offline sync |
| **C. Pingora-Only + Certbot Sidecar** | `medbrains-proxy` owns ports `80`/`443` directly with TLS certs from Certbot/ACME volume | Exact parity with `deploy/standalone/` | More moving parts for TLS issuance & reload | Teams wanting identical proxy topology to `deploy/standalone/` |

> **Important Caddy note:** Keep `caddy:2.11-alpine` (2.10+ enables post-quantum `X25519MLKEM768` by default). **Do NOT add a `curves` directive** to the `Caddyfile` — it overrides and drops the hybrid group.

---

### 7.4 Dockerfiles to Add / Keep (Blueprints)

*(Blueprints only — do not create until execution phase D1.)*

#### 1. `medbrains/Dockerfile` & `medbrains/Dockerfile.release` (Already Exist — Keep)
- Builds `medbrains-server` only (`cargo-chef` + distroless `cc-debian12:nonroot`, port `3000`, `SQLX_OFFLINE=true`).
- Optional tiny addition: copy `scripts/db-roles` helper or run role initialization from a separate `postgres` init container (§7.6).

#### 2. `medbrains/apps/web/Dockerfile` (New — Static Web Image)
Serves the rebuilt, de-weighted SPA (`VITE_APP_ONLY=true`) with zero Node runtime in production:

```dockerfile
# syntax=docker/dockerfile:1.7
FROM node:24-alpine AS builder
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@10.30.3 --activate

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml turbo.json tsconfig.base.json ./
COPY packages/ packages/
COPY apps/web/package.json apps/web/package.json
RUN pnpm install --frozen-lockfile --filter @medbrains/web...

COPY apps/web/ apps/web/
# App-only build excludes Astro marketing site and Docusaurus help copy.
ENV VITE_APP_ONLY=true
# Optional: externalize ~33 MB anatomy model to CDN via VITE_ANATOMY_BASE_URL
ARG VITE_API_BASE=/api
ARG VITE_ANATOMY_BASE_URL=/anatomy
ENV VITE_API_BASE=${VITE_API_BASE}
ENV VITE_ANATOMY_BASE_URL=${VITE_ANATOMY_BASE_URL}
RUN pnpm --filter @medbrains/web build

# Option 1 (default for Compose `web-init`): tiny artifact stage copied into shared `web-dist` volume
FROM alpine:3.21 AS assets
COPY --from=builder /app/apps/web/dist /dist
CMD ["sh", "-c", "rm -rf /target/* && cp -a /dist/. /target/"]

# Option 2 (standalone container if not mounting into Caddy/Pingora):
FROM nginxinc/nginx-unprivileged:1.27-alpine AS runtime
COPY apps/web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/apps/web/dist /usr/share/nginx/html
EXPOSE 8080
USER 101:101
```
*(Build Option 1 with `--target assets` for `docker-compose.vps.yml`'s `web-init` service — saves running a separate Nginx process alongside Caddy/Pingora.)*

#### 3. `medbrains/Dockerfile.proxy` (New — Pingora Edge Proxy, for Option A/C)
Reuses the exact same `cargo-chef` + distroless pattern as `medbrains/Dockerfile`:
- `--bin medbrains-proxy` instead of `--bin medbrains-server`
- Runtime base: `gcr.io/distroless/cc-debian12:nonroot` (same pinned digest as `medbrains/Dockerfile`)
- Mounts `PingoraProxy.toml` (container-adapted: `upstream = "medbrains-server:3000"`) read-only at `/etc/medbrains/PingoraProxy.toml`

#### 4. `medbrains/deploy/vps/Dockerfile.backup` (New — Automated Encrypted Backups)
- `postgres:17-alpine` + `age` + `aws-cli` (or `rclone` for Backblaze B2 / Cloudflare R2 / S3 / MinIO) + `tzdata`
- Runs nightly `pg_dump -Fc` (non-blocking), tars `medbrains-objects`, encrypts both with `age -R /run/secrets/backup_recipients.txt` (**never stores private decryption key on the VPS!**), uploads to offsite bucket, prunes local staging, and sends webhook/SMTP alert on failure.

---

### 7.5 Production Compose Blueprint (`medbrains/deploy/vps/docker-compose.vps.yml`)

```yaml
name: medbrains-vps

x-logging: &default-logging
  driver: json-file
  options:
    max-size: "20m"
    max-file: "5"

x-hardening: &default-hardening
  security_opt:
    - no-new-privileges:true
  cap_drop:
    - ALL

services:
  caddy:
    image: caddy:2.11-alpine@sha256:003a97808e781aa9f7e75cc2f43d34d461099031faf5e20faefb9f61126836f0
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
      - "443:443/udp" # HTTP/3 QUIC (optional)
    environment:
      APP_DOMAIN: ${APP_DOMAIN:?set APP_DOMAIN}
    volumes:
      - ./Caddyfile.vps:/etc/caddy/Caddyfile:ro
      - web-dist:/srv:ro
      - caddy-data:/data
      - caddy-config:/config
      - caddy-logs:/var/log/caddy
    networks:
      - edge
    mem_limit: 256m
    logging: *default-logging
    depends_on:
      web-init:
        condition: service_completed_successfully
      medbrains-server:
        condition: service_started

  # One-shot image that unpacks the versioned SPA bundle into web-dist volume.
  # Guarantees atomic upgrades & clean rollbacks via WEB_IMAGE tag.
  web-init:
    image: ${WEB_IMAGE:?set ghcr.io/<org>/medbrains-web:<tag>}
    command: ["sh", "-c", "rm -rf /target/* && cp -a /dist/. /target/"]
    volumes:
      - web-dist:/target
    restart: "no"
    logging: *default-logging

  # Optional Option A: Pingora policy proxy between Caddy and medbrains-server.
  medbrains-proxy:
    image: ${PROXY_IMAGE:-ghcr.io/medbrains/medbrains-proxy:latest}
    profiles: ["pingora"]
    restart: unless-stopped
    <<: *default-hardening
    read_only: true
    volumes:
      - ./PingoraProxy.vps.toml:/etc/medbrains/PingoraProxy.toml:ro
      - web-dist:/srv:ro
    networks:
      - edge
      - internal
    mem_limit: 128m
    logging: *default-logging
    depends_on:
      - medbrains-server

  medbrains-server:
    image: ${SERVER_IMAGE:?set ghcr.io/medbrains/medbrains:<tag>}
    restart: unless-stopped
    <<: *default-hardening
    read_only: true
    tmpfs:
      - /tmp:size=64m,noexec,nosuid
    env_file:
      - .env.vps
    environment:
      MEDBRAINS_ENV: production
      HOST: 0.0.0.0
      PORT: "3000"
      SQLX_OFFLINE: "true"
      GOTENBERG_URL: http://gotenberg:3000
      MEDBRAINS_OBJECTS_HOT: /var/lib/medbrains/objects
      MEDBRAINS_OBJECTS_COLD: /var/lib/medbrains/cold
      MEDBRAINS_OBJECTS_ARCHIVE: /var/lib/medbrains/archive
      DATABASE_URL: postgres://medbrains_app:${DB_APP_PASSWORD:?set DB_APP_PASSWORD}@postgres:5432/${POSTGRES_DB:-medbrains}
      MIGRATION_DATABASE_URL: postgres://${POSTGRES_USER:-medbrains}:${POSTGRES_PASSWORD:?set POSTGRES_PASSWORD}@postgres:5432/${POSTGRES_DB:-medbrains}
      WORKER_DATABASE_URL: postgres://medbrains_outbox_worker:${DB_WORKER_PASSWORD:?set DB_WORKER_PASSWORD}@postgres:5432/${POSTGRES_DB:-medbrains}
    volumes:
      - medbrains-objects:/var/lib/medbrains/objects
      - medbrains-cold:/var/lib/medbrains/cold
      - medbrains-archive:/var/lib/medbrains/archive
    networks:
      - edge
      - internal
    mem_limit: 1g
    cpus: "2.0"
    logging: *default-logging
    depends_on:
      postgres:
        condition: service_healthy
      db-roles-init:
        condition: service_completed_successfully

  postgres:
    image: postgres:17-alpine@sha256:69bacad2d537e24ac7f3e54cf875c3f0c2e8a985a40db3f63d27ab777748cd67
    restart: unless-stopped
    environment:
      POSTGRES_DB: ${POSTGRES_DB:-medbrains}
      POSTGRES_USER: ${POSTGRES_USER:-medbrains}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:?set POSTGRES_PASSWORD}
    # Tune shared_buffers/work_mem to ~25% of allocated VPS RAM.
    command:
      - postgres
      - -c
      - shared_buffers=${PG_SHARED_BUFFERS:-512MB}
      - -c
      - effective_cache_size=${PG_EFFECTIVE_CACHE_SIZE:-1536MB}
      - -c
      - max_connections=${PG_MAX_CONNECTIONS:-100}
      - -c
      - log_min_duration_statement=500
    volumes:
      - medbrains-pgdata:/var/lib/postgresql/data
    networks:
      - internal
    shm_size: 256m
    mem_limit: 2g
    logging: *default-logging
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U $${POSTGRES_USER:-medbrains} -d $${POSTGRES_DB:-medbrains}"]
      interval: 10s
      timeout: 5s
      retries: 5

  # Idempotent creation/password sync of medbrains_app (RLS) and medbrains_outbox_worker.
  db-roles-init:
    image: postgres:17-alpine@sha256:69bacad2d537e24ac7f3e54cf875c3f0c2e8a985a40db3f63d27ab777748cd67
    restart: "no"
    environment:
      PGHOST: postgres
      PGDATABASE: ${POSTGRES_DB:-medbrains}
      PGUSER: ${POSTGRES_USER:-medbrains}
      PGPASSWORD: ${POSTGRES_PASSWORD:?set POSTGRES_PASSWORD}
      DB_APP_PASSWORD: ${DB_APP_PASSWORD:?set DB_APP_PASSWORD}
      DB_WORKER_PASSWORD: ${DB_WORKER_PASSWORD:?set DB_WORKER_PASSWORD}
    volumes:
      - ./init-db-roles.sh:/init-db-roles.sh:ro
    entrypoint: ["sh", "/init-db-roles.sh"]
    networks:
      - internal
    depends_on:
      postgres:
        condition: service_healthy
    logging: *default-logging

  gotenberg:
    image: gotenberg/gotenberg:8.21@sha256:91486863744f7420ca985ee6cef7c216910e40faffd378f3da7c0fad724d01ba
    restart: unless-stopped
    command:
      - gotenberg
      - --api-timeout=30s
      - --chromium-restart-after=50
    networks:
      - internal
    mem_limit: 600m
    logging: *default-logging

  # ── Optional Profiles (enable only what the hospital uses) ──
  spicedb:
    image: authzed/spicedb:v1.56.0
    profiles: ["spicedb"]
    restart: unless-stopped
    command:
      - serve
      - --grpc-preshared-key=${SPICEDB_TOKEN:-}
      - --datastore-engine=postgres
      - --datastore-conn-uri=postgres://spicedb:${SPICEDB_DB_PASSWORD:-}@postgres:5432/spicedb?sslmode=disable
    networks:
      - internal
    mem_limit: 512m
    logging: *default-logging
    depends_on:
      postgres:
        condition: service_healthy

  icd-api:
    image: whoicd/icd-api:${ICD_API_IMAGE_TAG:-latest}
    profiles: ["icd"]
    restart: unless-stopped
    environment:
      include: ${ICD_API_INCLUDE:-2026-01_en}
      acceptLicense: ${ICD_API_ACCEPT_LICENSE:-false}
      saveAnalytics: "false"
    networks:
      - internal
    mem_limit: 1g
    logging: *default-logging

  orthanc:
    image: orthancteam/orthanc:25.12.0 # pin exact tag + digest before prod
    profiles: ["pacs"]
    restart: unless-stopped
    volumes:
      - orthanc-data:/var/lib/orthanc/db
    networks:
      - internal
    mem_limit: 1g
    logging: *default-logging

  rustrak:
    image: rustrak/rustrak-server:v0.21.0@sha256:6b1547630a678f7fb7d8900c199461dd81a42e8af2b52c95a6ef48b7017af6cb
    profiles: ["monitoring"]
    restart: unless-stopped
    environment:
      SESSION_SECRET_KEY: ${RUSTRAK_SESSION_SECRET_KEY:-}
      PUBLIC_URL: ${RUSTRAK_PUBLIC_URL:-}
      SSL_PROXY: "true"
      RUSTRAK_TELEMETRY: "off"
      DO_NOT_TRACK: "1"
    volumes:
      - medbrains-rustrak:/data
    networks:
      - edge
      - internal
    mem_limit: 256m
    logging: *default-logging

  backup:
    image: ${BACKUP_IMAGE:-ghcr.io/medbrains/medbrains-backup:latest}
    profiles: ["backup"]
    restart: unless-stopped
    env_file:
      - .env.backup
    volumes:
      - medbrains-objects:/data/objects:ro
      - ./backup-recipients.txt:/run/secrets/backup_recipients.txt:ro
    networks:
      - internal
      - egress
    mem_limit: 256m
    logging: *default-logging
    depends_on:
      postgres:
        condition: service_healthy

networks:
  edge:
  internal:
    internal: true
  egress:

volumes:
  medbrains-pgdata:
  medbrains-objects:
  medbrains-cold:
  medbrains-archive:
  medbrains-rustrak:
  orthanc-data:
  web-dist:
  caddy-data:
  caddy-config:
  caddy-logs:
```

> **Note on `medbrains-server` outbound egress:** If you enable SMTP, SMS/WhatsApp, ABDM/NHCX, S3, or external AI APIs, add `egress` to `medbrains-server.networks`. Keep `postgres` and `gotenberg` strictly on `internal` only.

---

### 7.6 Database RLS Role Initialization (`medbrains_app` & Worker)

Follow the contract already documented in `medbrains/deploy/standalone/db-roles.sh` and `docs/ops/DB-ROLES.md`:
- `MIGRATION_DATABASE_URL` = owner role (`medbrains`) — used **only** for migrations & seeding on startup.
- `DATABASE_URL` = `medbrains_app` — **all HTTP requests; PostgreSQL Row-Level Security applies.**
- `WORKER_DATABASE_URL` = `medbrains_outbox_worker` — background workers that cross tenants.
- `REPORT_DATABASE_URL` = `medbrains_report` (optional read-only role for daily count-only email reports).
- `init-db-roles.sh` must be idempotent, create the roles with proper attributes (matching migrations `0981`/`0984`) if absent, set/sync passwords via environment variables (never echoing passwords), and leave grants owned by SQLx migrations.
- **Verification after first boot:** Confirm `preflight.rs` logs no RLS-bypass warnings and query `SELECT current_user` on the app pool returns `medbrains_app`.

---

### 7.7 Environment Variables & Secrets Checklist

Store `.env.vps` at `/opt/medbrains/.env.vps` with `chmod 600`, **never committed to git**.

| Category | Variables | Notes |
|---|---|---|
| **Domain / TLS / CORS** | `APP_DOMAIN`, `CORS_ORIGIN=https://<domain>`, `COOKIE_DOMAIN` (leave unset for multi-tenant custom domains), `SECURE_COOKIES=true`, `TRUSTED_PROXIES=<docker_edge_subnet>` | Rejects wildcard CORS in prod. |
| **Database** | `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `DB_APP_PASSWORD`, `DB_WORKER_PASSWORD`, `DB_POOL_MAX_CONNECTIONS=20`, `DB_POOL_MIN_CONNECTIONS=2` | Generate each with `openssl rand -base64 32` (URL-safe hex recommended to avoid URI escaping bugs). |
| **Bootstrap Admin** | `MEDBRAINS_SEED_ADMIN_PASSWORD` | Prod refuses to start without it; forces change on first login. |
| **JWT (Ed25519)** | `JWT_PRIVATE_KEY` (PKCS#8 DER base64), `JWT_PUBLIC_KEY` (SPKI DER base64) | Generate using `medbrains/deploy/standalone/jwt-keys.sh` or `openssl genpkey -algorithm Ed25519`. |
| **Crypto / HMAC Keys** | `MEDBRAINS_IDENTIFIER_HMAC_KEY`, `MEDBRAINS_SIGNATURE_KEY_ENCRYPTION_KEY`, `MEDBRAINS_EVENT_TOKEN_KEY`, `MEDBRAINS_OAUTH_TOKEN_KEY`, `MEDBRAINS_ABDM_SECRET_KEY`, `MEDBRAINS_NHCX_SECRET_KEY`, `MEDBRAINS_PACS_SECRET_KEY` | 32-byte random secrets minimum. **Back these up offline — rotating them breaks encrypted tokens/IDs.** |
| **Storage** | Local volumes by default (`MEDBRAINS_OBJECTS_*`) OR `S3_ENDPOINT`, `S3_BUCKET`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | Off-VPS S3/R2 recommended for scale & easier DR. |
| **Mail (optional)** | `EMAIL_PROVIDER=smtp`, `SMTP_HOST`, `SMTP_PORT=587`, `SMTP_TLS=starttls`, `SMTP_USERNAME`, `SMTP_PASSWORD`, `EMAIL_FROM_ADDRESS`, `EMAIL_FROM_NAME` | Leave unset for initial smoke test. |
| **ICD-11 (optional)** | `WHO_ICD_API_BASE_URL`, `WHO_ICD_AUTH_MODE`, `ICD_API_ACCEPT_LICENSE`, `ICD_API_INCLUDE` | Or enable `--profile icd` locally. |
| **Observability** | `RUST_LOG=medbrains_server=info,tower_http=warn`, optional `RUSTRAK_*` / `SENTRY_*` | Never log PHI. |
| **Backups** | `BACKUP_S3_BUCKET`, `BACKUP_S3_ENDPOINT`, `BACKUP_KEEP_DAYS=14`, `backup-recipients.txt` (`age` public key only!) | Keep private key offline in password manager / HSM. |

---

### 7.8 VPS Sizing, OS Hardening & Network Firewall

#### VPS Sizing Guide
| Tier | vCPU | RAM | Storage (NVMe) | Services Enabled |
|---|---:|---:|---:|---|
| **Staging / Demo / Non-PHI** | `2` | `4 GB` | `40–60 GB` | Caddy + Web + Server + Postgres + Gotenberg |
| **Small Clinic (10–30 beds)** | `4` | `8 GB` | `100 GB` | Core + Automated Backups + Rustrak |
| **Mid Hospital (50–250 beds)** | `4–8` | `16 GB` | `250 GB+` (+ S3/R2) | Core + Pingora + Backups + SpiceDB/ICD-API as needed |
| **Multi-Hospital / PACS** | `8+` | `32 GB+` | `500 GB+` + Object Storage | Separate DB/PACS/Backup volumes or managed Postgres |

#### OS Hardening Checklist (Ubuntu 24.04 LTS / Debian 12 VPS)
- [ ] Create non-root deploy user (`sudo`), disable SSH password login & root login (`PermitRootLogin no`, SSH keys only).
- [ ] Enable `ufw` default-deny incoming; allow **only** `22/tcp` (restrict to admin IP/VPN if possible), `80/tcp`, `443/tcp` (and `443/udp` if HTTP/3 enabled).
- [ ] **Watch the Docker + UFW bypass rule:** Docker manipulates `iptables` directly and can expose published ports past `ufw`. Never bind internal containers to `0.0.0.0`; bind optional debug/admin ports to `127.0.0.1` only.
- [ ] Install `fail2ban` (SSH), `unattended-upgrades` (OS security patches), NTP/chrony clock sync.
- [ ] Pin Docker bridge subnet in `/etc/docker/daemon.json` (`default-address-pools`, e.g. `10.201.0.0/16`) if connecting via hospital LAN/VPN to avoid `172.17.0.0/16` overlaps.
- [ ] Enable full-disk or data-volume encryption (LUKS / provider-encrypted block volume) before storing real PHI.

---

### 7.9 CI/CD Image Build & GHCR Release Pipeline

**Never compile Rust or Vite on the VPS.** Use GitHub Actions to build immutable, multi-arch (`linux/amd64`, `linux/arm64`) images tagged by semver + commit SHA:
1. Build & push `ghcr.io/<org>/medbrains:<tag>` (server, using `Dockerfile` / `Dockerfile.release`).
2. Build & push `ghcr.io/<org>/medbrains-web:<tag>` (static redesigned web app, `VITE_APP_ONLY=true`).
3. Build & push `ghcr.io/<org>/medbrains-proxy:<tag>` (Pingora edge proxy, if Option A/C).
4. Build & push `ghcr.io/<org>/medbrains-backup:<tag>` (optional backup sidecar).
5. Generate SBOM + Trivy/OSV container scan before promoting tag.
6. Sign images (Cosign / GitHub attestation) and deploy via pinned `@sha256` digest or immutable tag.

---

### 7.10 Backups, Restore Drills, Monitoring & Rollbacks

- **Nightly Automated Backup:**
  - `pg_dump -Fc` from `postgres` (logical backup) + `tar` of `medbrains-objects` (database rows alone are NOT sufficient — uploaded scans/docs live on `medbrains-objects`!).
  - Seal both with `age` public key -> upload to off-VPS S3/B2/R2 bucket with versioning/Object Lock enabled.
  - Retain `14` daily + `4` weekly + `12` monthly (adjust to local medical-record retention laws).
- **Quarterly / Monthly Restore Drill:** Spin up a clean temporary VPS/Docker container, decrypt with offline private key, restore Postgres + objects, boot `medbrains-server`, hit `/api/health`, verify row counts & sample document download (mirror `deploy/standalone/medbrains-restore-drill`).
- **Monitoring & Alerts:**
  - External uptime monitor polling `https://<domain>/api/health` (HTTPS + cert expiry alert).
  - Optional self-hosted `rustrak` (`--profile monitoring`) for frontend/backend Sentry-protocol error reports staying on your VPS.
  - Disk space (`> 80%`), RAM, container restart-count, and backup-age (`> 26h`) alerts.
- **Upgrade & Rollback Runbook:**
  1. Take pre-deploy `pg_dump` snapshot.
  2. `docker compose -f docker-compose.vps.yml pull`
  3. `docker compose -f docker-compose.vps.yml up -d` (migrations run safely via `MIGRATION_DATABASE_URL`).
  4. Verify `/api/health` + smoke-check login & core read route.
  5. **Rollback:** Switch `SERVER_IMAGE` / `WEB_IMAGE` back to previous pinned tag and run `up -d` (restore pre-deploy DB dump only if a destructive migration occurred — follow expand-contract migrations to avoid that!).

---

### 7.11 Dockerized Rollout Phases (D0–D5)

Can run **in parallel** with UI/UX Phases 0–3 (using current web UI first), then automatically ships the redesigned UI as each phase merges!

- [x] **D0 — Decide Topology & VPS Provider:** Locked Option A (Hybrid Caddy TLS + Pingora edge policies) on 8–16 GB VPS with automated `age`-encrypted off-VPS backups.
- [x] **D1 — Author Container Artifacts:** Added `apps/web/Dockerfile` (`assets` + `runtime` targets), `apps/web/nginx.conf`, `Dockerfile.proxy`, `deploy/vps/docker-compose.vps.yml`, `deploy/vps/Caddyfile.vps`, `deploy/vps/PingoraProxy.vps.toml`, `deploy/vps/init-db-roles.sh`, `deploy/vps/.env.vps.example`, `deploy/vps/Dockerfile.backup`, `deploy/vps/backup-entrypoint.sh`, and `deploy/vps/README.md`. Validated shell syntax (`sh -n`) and `docker compose config --quiet`.
- [x] **D2 — CI Image Publishing:** Added [.github/workflows/vps-images.yml](file:///home/ps-ram/Restore-Staging/WINDOWS_TO_UBUNTU_2026/02_PROJECTS/PROJECTS/medbrains/.github/workflows/vps-images.yml) (pinned action SHAs, GHA buildx cache, build-provenance attestation) to build & push `medbrains`, `medbrains-proxy`, `medbrains-web`, and `medbrains-backup` to GHCR.
- [ ] **D3 — Staging VPS Bring-Up (Synthetic Data Only):** Provision hardened VPS, generate secrets + Ed25519 JWT keys, deploy compose stack, verify TLS (incl. PQ check per `docs/security/PQ-TLS.md`), verify `medbrains_app` RLS active, run Playwright staging smoke suite (`e2e/staging`).
- [ ] **D4 — Backups, Monitoring & Restore Drill:** Enable `--profile backup` + external uptime probe + optional `--profile monitoring` (Rustrak); execute one full restore drill to a disposable container and record proof.
- [ ] **D5 — Production Go-Live Cutover:** Only after Phases 4–13 UI/UX sign-off (or ship current UI first and continuously update `WEB_IMAGE`), confirm compliance checklist (§7.12), enable optional profiles (`spicedb`, `icd`, `pacs`, SMTP/SMS/ABDM), go live.

---

### 7.12 Compliance & PHI Hosting Considerations

- **Staging vs Real Patients:** Run initial VPS testing strictly with synthetic data (`MEDBRAINS_SEED_DEMO_DATA=true` only on staging — **never in production**).
- **Data Residency & Regulations:** Choose a VPS region matching hospital obligations (**India DPDP / CERT-In** -> India region + 180-day ICT log retention; **GDPR** -> EU region + DPA; **HIPAA** -> signed BAA from VPS + backup providers).
- **Encryption:** TLS 1.3 in transit (Caddy/Pingora), encrypted VPS block volume at rest, `age`-encrypted offsite backups.
- **No Unreviewed Claims:** Containerizing and re-theming does not constitute ABDM, NABH, HIPAA, or SaMD certification.

---

## 8. Verification Matrix & CI Regression Gates

Run after every phase/PR affecting that layer:

| Gate | Command / Spec | Protects |
|---|---|---|
| Typecheck & Lint | `pnpm --filter @medbrains/web typecheck && pnpm --filter @medbrains/web lint` | TS 7 + Biome 2 hygiene |
| Unit Tests | `pnpm --filter @medbrains/web test` | Vitest suite (`177+` files) + `no-header-stripes.test.ts` |
| Circular Dep Check | `pnpm --filter @medbrains/web check:circular` | Zero circular module cycles |
| Bundle Check | `ANALYZE=true pnpm --filter @medbrains/web build` | Bundle weight & WASM isolation |
| Nav Parity | `python3 medbrains/scripts/check_nav_drift.py` | Web menu matches Rust `SCREENS` |
| AI Label Safety | `python3 medbrains/scripts/check_ai_label.py` | Every AI screen shows `AiLabel` |
| Icon Grid | `python3 medbrains/scripts/check_icon_sizes.py` | Tabler icons on 16/20/24/32 px grid |
| OS Token Contrast | `python3 medbrains/os/shell-tokens.py --check` | OS GTK CSS matches tokens + WCAG AA |
| Visual Contrast & Layout | Playwright `theme-contrast.spec.ts`, `ui-layout-ratchet.spec.ts` | Light/dark contrast & rendered sizing |
| Mock / Flow E2E | `pnpm --filter @medbrains/web test:e2e:mock` | Core hospital flows & `data-testid` parity |
| Compose & Caddy Validation | `docker compose -f deploy/vps/docker-compose.vps.yml config` + `caddy validate` | Valid VPS deployment config |
| Server RLS Preflight | Verify `current_user = medbrains_app` on request pool | Multi-tenant DB isolation |

---

## 9. Risk Register & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| **Breaking clinical flows during UI overhaul** | Medium | Critical | Never change routes, Zod schemas, query keys, API calls, or `data-testid`s in visual PRs; separate refactors from redesign PRs. |
| **Regressing WCAG contrast or dark mode** | Medium | High | Automated `theme-contrast.spec.ts` + `shell-tokens.py --check` + check dark mode on radiology/ICU/nursing every phase. |
| **Accidental removal of `AiLabel` or hard-lock cues** | Low | Critical | `check_ai_label.py` CI gate + mandatory clinician screenshot review for Phase 6 & 8. |
| **1,665 direct `@mantine/core` imports drifting** | High | Medium | Theme Mantine `9` globally at the token + `mantine.ts` layer first; do **not** attempt a big-bang library swap. |
| **VPS running with Postgres owner (RLS bypassed)** | High (if copying `onprem`) | Critical | Mandatory `db-roles-init` service creating `medbrains_app` + `medbrains_outbox_worker` + boot verification check. |
| **VPS disk exhaustion from logs / objects / dumps** | Medium | High | `max-size: 20m, max-file: 5` on all containers, off-VPS backups, `80%` disk alert, `rustrak` event caps. |
| **OOM on small VPS (Gotenberg + Postgres + ICD-API)** | Medium | Medium | Explicit `mem_limit` on every container; keep optional profiles (`icd`, `pacs`, `spicedb`) off unless sized for them. |
| **UI duplication across Tauri `2` and planned GPUI** | Medium | High | Lock desktop strategy in Phase 0 before investing deeply in Phase 2+ custom components. |

---

## 10. Progress Tracker Summary

| Track / Phase | Scope | Status |
|---|---|---|
| **Phase 0** | Baseline bundle/Lighthouse/screenshots & theme spec | `[x]` Core done (`0.1`, `0.2`, `0.4`, `0.6`) |
| **Phase 1** | Design-system tokens, `mantine.ts`, SCSS slimming, cross-surface sync | `[x]` Done |
| **Phase 2** | `AppLayout` shell overhaul, command bar, 4 canonical templates | `[x]` Done |
| **Phase 3** | De-weighting (DotLottie, charts, `react-use`, fonts, barrel, Cargo dup) | `[x]` Done |
| **Phase 4** | Public, Auth, Onboarding, Setup, Launcher, Profile | `[x]` Done |
| **Phase 5** | Front Office, Appointments, Scheduling, Patients, Token Boards | `[x]` Done |
| **Phase 6** | OPD, Doctor, Care View, Orders, Clinical KB, Assistant, AI HITL | `[x]` Done |
| **Phase 7** | IPD, ICU, ER, Nursing/eMAR, OT, Ward Stock, Bedside, Ambulance | `[x]` Done |
| **Phase 8** | Lab LIS, Radiology PACS, Blood Bank, Pharmacy & Finance, Terminology | `[x]` Done |
| **Phase 9** | Billing, Insurance/TPA/NHCX, Payouts, Packages, Utilization Review | `[x]` Done |
| **Phase 10** | Specialty, Telehealth, Outreach/Camp, Portal, Store, Kiosk, TV/Screen | `[x]` Done |
| **Phase 11** | Procurement, Materials, Assets, BME, CSSD, Housekeeping, Diet, HR, Marketing, LMS, Flow | `[x]` Done |
| **Phase 12** | ABDM, Consent, Privacy, MRD, Paperless, Quality, Infection, Regulatory, Audit, Security | `[x]` Done |
| **Phase 13** | Dashboard, Command Center, Analytics, Reports, Health Intel/Pulse, Admin (4 sub-PRs), Control Plane | `[x]` Done |
| **Phase 14** | Hex burndown, alias cleanup, final perf report, CI budgets, doc sync | `[x]` Verified & built (`vite build` + all CI guards green) |
| **D0–D5** | VPS Docker topology, Dockerfiles, Compose, RLS roles, CI/GHCR, Backups, Staging & Prod | `[~]` D0, D1 & D2 done (D3–D5 pending) |

---

## 11. Open Decisions Required Before Execution

Please answer these 5 choices so we can freeze **Phase 0** and **D0**:

1. **New visual direction:** Which aesthetic do you want?
   - *(a)* Calm Swiss clinical (cool slate neutrals, deep teal/slate primary, subtle `6–10px` radius, hairline borders)
   - *(b)* Ultra-minimal monochrome (Linear/Vercel style — crisp monochrome chrome, blue/indigo action, pure clinical status colors)
   - *(c)* Warm healthcare neutral (soft stone/off-white canvas, forest/sage or navy primary, approachable & low-fatigue)
   - *(d)* Custom brand palette (share hex colors / reference apps)
2. **Header chrome & mascots:** OK to remove `NewsMarquee` from the global header (optional dashboard card instead) and retire DotLottie/Crab mascot animations in favor of crisp minimal icons/SVG?
3. **Chart engine consolidation:** Standardize on `@mantine/charts` (`recharts`, already in `56` files) + lazy `echarts` only for FloorMap/geo maps, **or** consolidate fully onto modular tree-shaken `echarts`?
4. **Desktop surface scope:** Focus redesign effort on **Web + Tauri `2` Desktop** (plus auto-synced OS/native token files), or keep `apps/desktop-native` (GPUI) in scope too?
5. **VPS Docker topology & target size:**
   - Proxy: **Option A (Hybrid Caddy TLS + Pingora edge policies)** for full production parity, or **Option B (Caddy-only)** for fastest initial pilot?
   - Target VPS tier (`4 GB` staging / `8 GB` small clinic / `16 GB+` hospital) and which optional profiles you need at launch (`spicedb`, `pacs`/Orthanc, `icd`, `rustrak`, `backup`/S3-R2, SMTP)?
