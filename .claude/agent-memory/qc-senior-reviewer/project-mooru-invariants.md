---
name: project-mooru-invariants
description: Core reliability invariants, architecture rules, and recurring bug patterns found in the Mooru codebase — updated after v0.2 full re-verify pass (2026-06-29)
metadata:
  type: project
---

## Core invariants that must never break

1. All `chrome.storage` access must go through `src/storage/storage.js` (sessions + prefs + license). Verified clean after v0.2 fix pass — global grep finds zero direct `chrome.storage` calls outside `storage.js`.
2. `importData` MUST merge by `id`, never overwrite. Verified in storage.js. `isValidSession` filter added to protect against malformed entries.
3. No migration may drop sessions. The legacy-key migration (tabvault_sessions → mooru_sessions) copies THEN removes the old key (`storage.js:61`). Verified — regression test for the remove step now exists at `storage.test.js:140–144` (BUG-030 Verified 2026-06-29).
4. Free-tier limit gates only NEW saves; existing sessions over the cap are never hidden or deleted. Verified in license.js:47–50.
5. "Save & close" closes tabs AFTER successful save, never before. Verified at popup.js:253.
6. Rename commit must storage-write FIRST, mutate in-memory SECOND. Verified at popup.js:317–325 (BUG-023 fixed).
7. Import error must always be a uniform `Error('Invalid backup file')` — not a raw `SyntaxError`. Verified — `JSON.parse` wrapped at storage.js:125–130 (BUG-017 fixed).

## Confirmed fixed patterns (re-verified 2026-06-29)

All bugs BUG-001 through BUG-029 are now Verified or Verified-Wontfix. Key fixes:

- **Single-door storage invariant (BUG-001):** `license.js` imports `getLicenseCache`/`setLicenseCache` from `storage.js`. Zero direct `chrome.storage` outside `storage.js`.
- **Import malformed-session filter (BUG-003, BUG-021):** `isValidSession` predicate wired in `importData`. String `createdAt` and missing `tabs` dropped before sort.
- **Delete listener stacking (BUG-004):** `wireDelete` uses a single persistent listener, no stacking.
- **Blur-on-escape race (BUG-005, BUG-028):** `blur → commit(false)` everywhere. Only Enter saves. Undo-toast side-effect eliminated.
- **isSavable filter (BUG-006):** `file://`, `data:`, `blob:`, `javascript:` added to SKIP_PREFIXES.
- **closeTabs windowId (BUG-022):** `chrome.tabs.create({ windowId })` pinned to source window.
- **Rename mutation order (BUG-023):** storage write before in-memory mutation.
- **SW badge stickiness (BUG-024, BUG-025):** `chrome.alarms` replaces `setTimeout` for badge clear.
- **options import stale count (BUG-026):** `renderPlan` called after import.

## Recurring patterns to check on EVERY future review

- Any new file: grep for `chrome.storage` — must not appear outside `storage.js`.
- Any new import handler: confirm `isValidSession` is used, not a loose `if (s && s.id)` guard.
- Any inline-edit flow: verify `blur → commit(false)`, Enter-only saves.
- Any `render()` call from an async action (undo, import): check whether a rename/edit input can be active at that moment.
- Any service worker timer: use `chrome.alarms`, never `setTimeout` for anything that must survive eviction.
- Docs: CHANGELOG + WBS must be updated in same change as feature. ARCHITECTURE.md data model section if storage keys change.

## Test coverage status (after BUG-036–045 fix verify pass — 2026-06-29)

48/48 tests pass (QC independently confirmed: `node --test`). Dev reported "47" in claim — actual count is 48 because `faviconFallback` test (ok 48) is present. No test was dropped; dev count was stale/off-by-one. All pass. Breakdowns:
- `storage.test.js`: 20 tests — excellent. Includes `added=0` re-import test (BUG-042) and legacy-key removal assertion (BUG-030).
- `license.test.js`: 11 tests — excellent.
- `save-tabs.test.js`: 8 tests — good.
- `view-helpers.test.js`: 9 tests — good; includes isSavable schemes and faviconFallback hostname.

All previously open gaps are now closed. No known untested critical paths remain.

## Docs compliance status (after v0.2 fix pass + BUG-031–035 verify pass 2026-06-29)

- CHANGELOG.md: ✅ `[0.2.0]` section present.
- WBS.md: ✅ sections 3 and 4 updated; 4.2 correctly ◐.
- ARCHITECTURE.md: ✅ all four storage keys documented; permissions rationale (`alarms`, windows no-permission-needed) documented.
- PRD.md: ✅ §8 updated — `tabs`, `storage`, `alarms` listed with badge-clear rationale (BUG-031 Verified).
- agent files: ✅ `mooru-chrome-ext-dev.md:16`, `.claude/agents/.claude/agents/mooru-project-manager.md:16`, `user-persona-feedback.md:41`, `qc-senior-reviewer.md:21` — all now correctly state `tabs, storage, alarms` with rationale (BUG-032–035 Verified).

**Why:** Docs were consistently missed in early v0.2. After fix pass, docs are now in sync.
**How to apply:** Still check CHANGELOG and WBS on every review. They are the most likely to slip. Also check agent system-prompts when permissions change — BUG-031–035 showed agents can hold stale permission lists.

## QC STATUS as of 2026-06-30 — full re-verify pass (BUG-001–047 all Verified)

bugs.md: **OPEN BUGS** — 3 open (BUG-048 Nit, BUG-049 Low, BUG-050 Low), 47 verified. Test suite: 49 tests / 48 pass / 1 skip / 0 fail.

### Full re-verify pass results (2026-06-30)
All 47 previously Verified bugs confirmed still correct against live code. Key spot checks:
- Single-door invariant: global grep finds zero `chrome.storage` outside `storage.js`. ✅
- `isValidSession` filter wired in `importData`. ✅
- `renameSession` storage-first pattern at `popup.js:317–325`. ✅
- `blur → commit(false)` at `popup.js:381`. ✅
- `chrome.alarms` badge-clear in service-worker. ✅
- Legacy key removal at `storage.js:61`. ✅
- `tabvault_sessions` removal regression guard at `storage.test.js:140–144`. ✅

### New bugs found in 2026-06-30 pass (BUG-048 through BUG-050)
- **BUG-048 (Nit):** `#shortcutHint` footer span is not `hidden` in HTML and hardcodes `Ctrl+Shift+S` in `<kbd>`. On macOS, wrong key shown for ~100ms. Same class of bug as BUG-046 (fixed saveBtn.title) — that fix wasn't applied to the footer hint. Fix: add `hidden` attr to span and remove hardcoded text from `<kbd>`.
- **BUG-049 (Low):** `package.json` version still `"0.2.0"` while `manifest.json` is `"1.0.0"`. Docs-sync rule violation. Fix: update `package.json` to `"1.0.0"`.
- **BUG-050 (Low):** `getLicenseCache`/`setLicenseCache` functions in `storage.js` have no direct unit tests in `storage.test.js`. Exercised indirectly via `license.test.js` but key-isolation (license write must not touch sessions/prefs) is untested at the storage layer. Fix: add two tests to `storage.test.js`.

### Recurring pattern confirmed: async HTML-vs-JS race
BUG-046 and BUG-048 are the same class of defect: static HTML text hardcodes a platform-specific value that JS corrects asynchronously. The fix pattern is consistent: start with either empty or hidden content, let the async JS own the final value. Check ANY HTML element whose content is overwritten by an async init function — it should start blank or hidden.

---

## QC STATUS as of 2026-06-29 — free-only launch mode + shortcut hint review (BUG-046–047)

bugs.md: **OPEN BUGS** — 2 open (BUG-046 Nit, BUG-047 Low), 45 verified. Test suite: 49 tests / 48 pass / 1 skip / 0 fail.

### Free-only launch mode — verified clean
- `FREE_ONLY_MODE = true` in `license.js:36`. Flag is a single export.
- `canSaveMore()` returns `true` unconditionally (line 67). `remainingFreeSlots()` returns `Infinity` (line 73). Downstream gating logic preserved below the flag — reversible by setting to `false`.
- `save-tabs.js` UNTOUCHED. `LIMIT_REACHED` branch in `doSave()` becomes dead code — correct, harmless, Pro-ready.
- `applyLicenseChrome()` early-returns at line 72-77: hides Pro badge, clears freeSlots text, removes low CSS class. BUG-043 low-slots toast path is bypassed cleanly.
- `applyFreeOnlyPaywall()` hides `upgradeBtn`, overwrites `.paywall-note`. Paywall unreachable via normal user flow (canSaveMore never false). **Does NOT update `#paywallTitle` — logged as BUG-047 (Low).**
- `options.js renderPlan()` early-returns at line 40-47: shows "Free plan — everything is unlimited right now", hides upgradeBtn, no session counter. Correct.
- `storage.js` NOT touched. Schema unchanged. Single-door invariant intact.
- `importData` merge-on-import behavior unchanged. Confirmed no overwrite path.

### Shortcut hint (`formatShortcut` + `applyShortcutHint`) — verified
- `formatShortcut(accel, mac)` in `view-helpers.js:91–100`: splits on `+`, maps Mac modifier symbols. Handles empty/undefined → `''`. Handles Chrome returning pre-formatted `⌘⇧S` (no `+`) gracefully (returns as-is).
- `applyShortcutHint()` reads live binding via `chrome.commands.getAll()`, falls back to platform-correct default. Updates both `#shortcutKbd` text and `saveBtn.title`.
- Unit test ok 49 (`formatShortcut: verbose on Win/Linux, Mac symbols on Mac`) — all cases pass.
- **BUG-046 (Nit):** popup.html:15 hardcodes `title="Save all tabs (Ctrl+Shift+S)"` — Mac sees wrong tooltip for ~100ms before async correction. Fix: remove shortcut from static HTML title, let `applyShortcutHint()` own it fully.

### Docs sync — verified for this change
- CHANGELOG.md `[Unreleased]` section: both changes (free-only mode + shortcut hint) are documented.
- WBS.md: task 4.7 (free-only launch mode) marked ☑. Task 3.7 (shortcut hint) covered by ☑ 3.7.
- ROADMAP.md Phase 2: explicitly documents free-only first approach and why (reviews needed before paywall).
- PRD.md §6: free-only dormant cap documented.
- ARCHITECTURE.md: `FREE_ONLY_MODE` flag described in `license.js` entry.

### Test count correction (recurring issue)
Test count was 48 in prior session; now 49 (formatShortcut test added). Dev correctly reported "48 pass/1 skip" for THIS run. Skip = LIMIT_REACHED test (skip: FREE_ONLY_MODE). New skip = 53-session test (skip: !FREE_ONLY_MODE → runs now). One LIMIT_REACHED test (skip: FREE_ONLY_MODE) is now the skip. Net: same 1 skip, different test. All data-loss-critical paths still tested.

## Feedback triage summary — BUG-036 through BUG-045 (2026-06-29)

Triaged from persona feedback. All 10 bugs were UX/a11y/polish — no data-loss path. Core merge-on-import and single-door invariants remain clean.

**Verified BUG-042 (import merge — most sensitive):** `storage.js` merge logic unchanged. `byId` initialized from existing, incoming upserted by id. `added` counter tracks new ids only. Returns `{ total, added }` without changing session shape. No overwrite risk. Test suite confirms: existing sessions survive import, re-import gives `added=0`.

**Verified BUG-043 (low-slots warning):** `lowSlotsWarned` flag is in-memory state only (never written to storage). Toast fires once per popup lifetime. `license.js` import list unchanged. No schema change, no single-door violation.

**Key a11y patterns found this pass (check on future a11y-touching changes):**
- Interactive state changes (confirm mode, toggles) need `aria-label` update or `aria-live`. Delete confirm was the canonical miss.
- Dynamic inputs need session-specific `aria-label` (not static generic labels).
- Footer dynamic counters need `aria-live="polite" aria-atomic="true"`.
- Keyboard affordances (Enter-to-restore) must be in `aria-label` on the target element.
- Paywall close button context: "Close" is not enough — "Close paywall" is correct.

## BUG-019 verdict (permanent note)

`"windows"` is NOT a valid MV3 permission string. `chrome.windows` API is available to all extensions without any permission declaration. Adding `"windows"` would cause Chrome to warn about unrecognized manifest keys and could block Web Store automated review. The original bug suggestion was incorrect; Dev's WONTFIX reasoning is sound. Documented in ARCHITECTURE.md:63–64.
