# Pre-Deploy End-to-End Screen & Flow Test Plan

- **Scope:** Full-coverage E2E verification of **every screen** (`131` navigation `SCREENS` + `191` authenticated routes + public/portal/kiosk/TV routes) and **every cross-module clinical/financial flow** before deploying the redesigned UI + Dockerized VPS stack.
- **Rule:** Plan only — execute in order from **Tier 1 (Fast Mock & Visual)** -> **Tier 2 (Full-Stack Live Backend)** -> **Tier 3 (VPS Staging Container Smoke)**.

---

## 1. Existing E2E Inventory (Already in `apps/web/e2e/`)

`medbrains/apps/web/playwright.config.ts` already defines **`239` spec files** across layered Playwright projects:
- **Mock / Visual / UI Ratchet (`mock-chromium`):** `e2e/mock/` (`module-smoke`, `module-actions`, `clinical-journeys`, `theme-contrast`, `ui-layout-ratchet`, `app-panel`, `brick-panels`, `brick-loading`, `branding-logo`, `flow`, `outage-not-empty`, `patient-row-opens`)
- **Screen-by-Screen Coverage:** `e2e/screens/nav-screens-by-role.spec.ts`, `e2e/forms/module-pages-smoke.spec.ts`, `e2e/robustness/crawl.spec.ts`
- **Accessibility & Contrast:** `e2e/accessibility/` (`theme-contrast.spec.ts`, `reflow.spec.ts`, `wcag-aaa-ui-journeys.spec.ts`)
- **Live Full-Stack Flows:** `crud/` (`35` specs), `journeys/` (`66+` specs), `scenarios/` (`27` specs), `linkages/` (`16` specs), `rbac/` (`3` specs), `analytics/` (`6` specs), `payments-live/`, `perf/`, `staging/`

---

## 2. Pre-Deploy Test Execution Plan (5 Tiers)

### Tier 1 — Mocked UI, Visual Contrast & Every-Screen Render Gate (No Backend Reset Needed)
Run against `http://127.0.0.1:5173` (or `playwright test --project mock-chromium`) to catch any broken UI/CSS/layout from Phases 1–14 across every screen:
1. **All-screen render & console-error sweep:** `e2e/mock/module-smoke.spec.ts` + `e2e/mock/module-actions.spec.ts` (iterates `flattenModuleTargets()` from `e2e/mock/screens.ts` — every `NAV_GROUPS` screen).
2. **Light + Dark Contrast & Layout Ratchet:** `e2e/mock/theme-contrast.spec.ts` + `e2e/mock/ui-layout-ratchet.spec.ts` (verifies WCAG AA contrast on the new Calm Swiss `#0B5D6B`/`#2CB1C4` & dark `#0C2229` sidebar, plus zero clipped/overlapping controls).
3. **Shell, Launcher & Brick Panels:** `e2e/mock/app-panel.spec.ts`, `e2e/mock/brick-panels.spec.ts`, `e2e/mock/brick-loading.spec.ts`, `e2e/mock/branding-logo.spec.ts`, `e2e/mock/clinical-journeys.spec.ts`.

### Tier 2 — Every Route & Role Crawl Against Live Backend (`127.0.0.1:3001` or Docker Staging)
Verify that every route renders cleanly with real PostgreSQL 17 + RLS + RBAC (zero 500s, zero uncaught pageerrors, zero leaked horizontal overflow):
1. **Every-screen by role:** `e2e/screens/nav-screens-by-role.spec.ts` (walks every screen per hospital role: Admin, Doctor, Nurse, Pharmacist, Lab Tech, Radiologist, Reception/Front Office, Billing Cashier).
2. **Every module form smoke:** `e2e/forms/module-pages-smoke.spec.ts` + `e2e/forms/patient-register.spec.ts` + `e2e/forms/patient-edit.spec.ts`.
3. **Deep route crawler:** `e2e/robustness/crawl.spec.ts` + `e2e/robustness/regulatory-documents-tabs.spec.ts`.
4. **Reflow & WCAG Journeys:** `e2e/accessibility/reflow.spec.ts` (`1280px` desktop & `375px` mobile) + `e2e/accessibility/wcag-aaa-ui-journeys.spec.ts`.

### Tier 3 — End-to-End Business & Clinical Journeys (Multi-Screen Flows)
Run `journeys`, `scenarios`, and `linkages` projects (`playwright.config.ts`) to prove every multi-screen workflow works end to end:

| Domain | Critical E2E Flow Specs to Pass |
|---|---|
| **Auth & Onboarding** | Login (`DEFAULT` + MFA/force-password-change), `trial-signup`, `admin-setup`, `role-access`, `deactivated-user-revoked` |
| **Registration & OPD** | `ui-patient-registration` -> `walk-in` -> `token-queue-p0` -> `ui-opd-workflow` -> `opd-visit` -> `case-sheet` -> `ai-dictation` / `ai-draft-accept` -> `unsigned-notes` |
| **IPD, ER & OT** | `ui-emergency-triage` -> `emergency-mlc` -> `er-to-ward` -> `ipd-admission` -> `ipd-bed-board` -> `admission-nursing-assessment` -> `bed-lifecycle` -> `code-blue` -> `discharge-checklist` |
| **Pharmacy & Blood Bank** | `ui-pharmacy-dispense` -> `pharmacy-dispense` -> `ndps-dual-signature` -> `dispense-stock-billing` -> `rx-review-fanout` -> `transfusion-reaction` |
| **Lab & Radiology** | `lab-order` -> `lab-draw-queue` -> `lab-bench-worklist` -> `lab-critical-notification` -> `analyzer-bridge` -> `radiology` |
| **Billing & Insurance** | `ui-billing-invoice` -> `billing-invoice` -> `collect-anywhere` -> `order-to-receipt` -> `cancellation-reverses-charge` -> `tpa-board` -> `insurance-preauth` -> `doctor-payouts` |
| **Operations, Camp & Portal** | `indent-procurement-linking`, `cssd-load-contents`, `bme-breakdown`, `camp-real-data`, `teleconsult-portal`, `storefront-p2`, `screen-pairing`, `report-exports` |
| **Security & RBAC** | `rbac/cross-role-writes.spec.ts`, `rbac/role-blocking.spec.ts`, `rbac/layer-coverage.spec.ts`, `break-glass.spec.ts`, `audit-refusals.spec.ts` |

### Tier 4 — Gaps Not Covered by `NAV_GROUPS` (Manual / New Spec Checklist)
`e2e/mock/screens.ts` only enumerates `NAV_GROUPS`. Before deploy, add/verify explicit E2E checks for:
- **Public & QR Verification Routes:** `/login`, `/terms`, `/privacy`, `/onboarding`, `/trial`, `/verify/rx/:token`, `/verify/bill`, `/verify/signature/:token`, `/queue/:token`, `/shared-images/:token`, `/book/:tenantCode`, `/enquire/:tenantCode`.
- **Standalone / Kiosk / Patient / TV Routes:** `/portal/:tenantCode`, `/store/:tenantCode`, `/kiosk/checkin`, `/screen`, `/token-display`, `/assistant` (full-screen workspace), `/profile` (density/theme/font-scale live persistence).
- **Dynamic Detail Routes:** `/patients/:id`, `/opd/encounters/:id` (Vitals Triage HITL + FinishVisitBar + Switchboard), `/ipd/admissions/:id`, `/billing/invoices/:id`, `/emergency/visits/:id`, `/admin/settings` (all tab groups).

### Tier 5 — Pre-Deploy VPS Docker Staging Gate (`D3` + `D4`)
Once Tiers 1–4 are green locally:
1. Boot `deploy/vps/docker-compose.vps.yml` on staging VPS with **synthetic data only**.
2. Verify `https://<staging-domain>/api/health` (`200 OK`), TLS 1.3 / PQ handshake, and PostgreSQL `current_user = medbrains_app` (RLS active).
3. Run `E2E_BASE_URL=https://<staging-domain>` with `e2e/staging/` + `e2e/scenarios/golden-patient-journey.spec.ts` + `e2e/scenarios/full-clinical-journey.spec.ts`.
4. Verify nightly `age`-encrypted backup + restore drill (`D4`) before production cutover (`D5`).

---

## 3. Go / No-Go Release Gate Criteria
- **0** failed specs in `mock-chromium`, `screens`, `forms`, `accessibility`, `rbac`, `linkages`, and `scenarios`
- **0** uncaught `pageerror` or `5xx` API responses across all `131` `SCREENS` + public/detail routes
- **0** WCAG AA contrast or layout-ratchet regressions in light & dark mode (`1280px` & `375px`)
- **Verified** `medbrains-server` RLS role (`medbrains_app`) + `age` backup restore drill on VPS staging

