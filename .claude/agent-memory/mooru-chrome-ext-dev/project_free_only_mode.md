---
name: project-free-only-mode
description: Mooru launches free-only first; FREE_ONLY_MODE flag gates the Pro cap/paywall
metadata:
  type: project
---

Decision (2026-06-29): Mooru launches **free-only** before Pro. Pro = "coming soon",
ExtensionPay NOT wired. No session cap, no buy paywall, no checkout dead-end.

**Why:** a new store listing is invisible until reviews accumulate, and a non-functional
checkout frustrates the OneTab/Toby refugees we want as advocates. Free-only removes
friction → grows user base → review/ranking flywheel. It's a TIMING change, not a model
change — revenue still comes only from Pro subscriptions later.

**How implemented (single reversible switch):** `FREE_ONLY_MODE = true` in
`src/license/license.js`. While true:
- `canSaveMore()` → always true; `remainingFreeSlots()` → Infinity (both short-circuit
  on the flag before the Pro/cap logic, which is preserved underneath untouched).
- So `save-tabs.js` never returns LIMIT_REACHED → popup `doSave` never opens the paywall;
  service-worker LIMIT_REACHED badge branch is dead but kept.
- popup `applyLicenseChrome()`: early-returns when flag on → hides Pro badge, blanks the
  free-slots counter, never fires the BUG-043 low-slots toast.
- popup `applyFreeOnlyPaywall()` (called in init): hides #upgradeBtn, rewrites .paywall-note
  to "Pro is coming soon". options.js `renderPlan()` early-returns when flag on: "Free —
  unlimited", hides upgradeBtn, no "X of 50 left" counter.
- Paywall markup + all gating logic KEPT intact behind the flag.

**To re-enable Pro:** flip `FREE_ONLY_MODE = false` AND wire `freeProvider` to the
ExtensionPay adapter (license.js TODO). Cap, slot counter, paywall all return unchanged.

**Tests:** license.test.js / save-tabs.test.js branch on `L.FREE_ONLY_MODE` (or skip via
`{ skip: FREE_ONLY_MODE }`) so the suite is green in EITHER flag state and documents both.
49 tests (1 skipped when flag on).

**How to apply:** never re-introduce a hard cap or buy-CTA without gating it behind this
flag; keep the suite flag-aware. See [[project-module-map]].
