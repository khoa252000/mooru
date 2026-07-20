# Changelog — Mooru

All notable changes. Format based on Keep a Changelog. Update on EVERY feature add/change
(see CLAUDE.md doc-sync rule). Bump `manifest.json` version to match.

## [1.0.0] — 2026-07-08 — first public release
First Chrome Web Store release: reliable save/restore of all open tabs, search, rename,
delete-with-undo, JSON export/import (merge-on-import), keyboard quick-save, options page,
and a free-only launch mode with an honest "Pro is coming soon" message. Hardened by three
QC bug sweeps (50 bugs verified), full a11y pass, finalized store listing/SEO, hosted
privacy policy + Terms of Service, and the production icon set.

### Added — store launch prep
- Store screenshot kit (`store/screenshots/`): a 1280×800 branded marketing
  `frame.html` (caption + popup slot) plus `render.sh` to produce exact-size
  PNGs via headless Chrome, and a `README.md` workflow. No dependencies.
- Demo-data generator `tools/make_demo.py` → `store/demo-backup.json`
  (6 realistic sessions, 42 tabs) to import for clean, believable screenshots;
  timestamps are computed at run time so relative-time labels stay fresh.
- Root `README.md` rewritten as a proper project overview (features, install,
  permissions, privacy, structure, development, license).
- Options page now links to the live Privacy Policy and Terms of Service
  (`https://mooru.vercel.app/` and `/terms`), replacing the placeholder note
  that was held back until a genuine hosted URL existed (closes BUG-016).

### Changed — hosted legal pages
- Redesigned the Privacy Policy and Terms pages (`privacy-site/`) on the Mooru
  design system: shared `style.css`, sticky brand nav, accent callout, permission
  cards, a Terms table of contents, print styles, light/dark, and `color-mix`
  fallbacks. Deployed at `https://mooru.vercel.app/` (privacy) and `/terms`.
- Added `vercel.json` (`outputDirectory: privacy-site`, `cleanUrls`) and
  `.vercelignore` so only the static legal site is served — the extension source,
  docs, and internal notes are never uploaded to the host.
- Updated the hosted URLs from the old preview domain to `mooru.vercel.app`
  across `store/LISTING.md` and `docs/TERMS.md`.

### Added — legal
- Terms of Service & EULA: canonical `docs/TERMS.md` plus a hostable page
  `privacy-site/terms.html` (same style as the privacy page, deployable at
  `/terms.html` on the existing Vercel domain). Covers license grant, free/Pro plans &
  billing, "as is" warranty disclaimer, liability cap, and data-loss responsibility.

### Fixed — QA pass (BUG-048/049/050)
- Footer quick-save hint no longer flashes the wrong shortcut: the `#shortcutHint` span
  now starts `hidden` with an empty `<kbd>`, and `applyShortcutHint()` un-hides it with the
  platform-correct label (no more `Ctrl+Shift+S` flicker on macOS). (BUG-048)
- `package.json` version bumped `0.2.0` → `1.0.0` to match `manifest.json`. (BUG-049)
- Added direct unit tests for `getLicenseCache`/`setLicenseCache` in `test/storage.test.js`:
  a get/set round-trip plus a key-isolation test proving a license write never touches
  `mooru_sessions` or `mooru_prefs`. (BUG-050)

### Changed — free-only launch mode
- Added a single launch toggle `FREE_ONLY_MODE` in `src/license/license.js` (default `true`).
  While on, Mooru ships **free-only**: the 50-session free cap is lifted (saving is
  unlimited), `canSaveMore()` never blocks and `remainingFreeSlots()` reports `Infinity`,
  so a save never hits `LIMIT_REACHED` and never opens the buy paywall.
- The popup no longer shows the "X free slots left" counter or the one-time low-slots
  warning toast (BUG-043) while free-only — there is no cap to warn about.
- The paywall/upgrade UI is kept in the DOM but is no longer a buy-now dead-end: the
  popup paywall and the options Plan card show an honest "Pro is coming soon" message
  with no checkout button. All Pro gating logic is preserved behind the flag.
- To re-enable Pro later: flip `FREE_ONLY_MODE = false` and wire `freeProvider` to the
  ExtensionPay adapter — the cap, slot counter, and paywall all return unchanged.

### Fixed — platform-aware quick-save shortcut hint
- The popup footer hint and the Save button title now show the **real** quick-save
  shortcut per platform: `Ctrl+Shift+S` on Windows/Linux, `⌘⇧S` on macOS (it previously
  always showed `Ctrl+Shift+S`, which is wrong on Mac). The label is read live from
  `chrome.commands.getAll()` so a user-rebound shortcut (chrome://extensions/shortcuts)
  is reflected too; falls back to the manifest default formatted for the OS. Pure
  formatting extracted to `formatShortcut()` in `view-helpers.js` (unit-tested).

### Fixed — paywall/tooltip cosmetic polish (free-only mode)
- Save button no longer hardcodes `(Ctrl+Shift+S)` in its static HTML `title`; the tooltip
  starts as "Save all tabs" and `applyShortcutHint()` fills in the OS-correct shortcut,
  so Mac users never see a wrong `Ctrl+Shift+S` flash on popup open (BUG-046).
- `applyFreeOnlyPaywall()` now also rewrites the `#paywallTitle` heading to "Pro is coming
  soon", matching the note below it; previously it still read "Upgrade to Mooru Pro" in
  free-only mode (BUG-047). Markup unchanged, so flipping the flag off restores the heading.

- (next: wire ExtensionPay account for real Pro checkout; cloud sync backend; store screenshots/video + submission.)

### Fixed (QC bug sweep #2 — a11y & free-limit UX, 2026-06-29)
- Accessibility (screen readers):
  - Delete button announces confirm mode via an `aria-label` ("Confirm delete — press
    again within 3 seconds") and clears it on revert, so the visual-only state change is
    no longer silent to assistive tech (BUG-036).
  - Rename input `aria-label` now names the session and the Enter/Escape hints (BUG-037).
  - Session cards expose `aria-label` "<name> — N tabs. Press Enter to restore." so the
    keyboard restore affordance is discoverable (BUG-038).
  - Paywall close button `aria-label` is now "Close paywall" (BUG-040).
  - `#freeSlots` counter has `aria-live="polite" aria-atomic="true"` so slot-count changes
    are announced after a save (BUG-041).
  - `#proBadge` has `aria-label="Pro plan"` for clear plan-status context (BUG-045).
- UX:
  - Popup footer shows a `Ctrl+Shift+S` quick-save hint and the Save button gains a
    matching `title`, so the keyboard shortcut is discoverable in-UI (BUG-039).
  - Early free-limit warning: when ≤ 10 free slots remain, the slot counter is emphasized
    and a one-time toast fires, so the paywall is never a surprise (BUG-043).
  - Import toast now reports new-vs-total ("X new added (Y total)") so users can verify
    the merge added what they expected; `importData` returns `{ total, added }` (BUG-042).
- Docs / consistency:
  - Options page Privacy section lists the `alarms` permission alongside `tabs`/`storage`,
    matching the manifest (BUG-044).

### Fixed (QC bug sweep, 2026-06-29)
- Reliability / data-safety:
  - `importData` now validates each session via `isValidSession` and skips malformed
    entries (missing `tabs`/`name`, or non-numeric `createdAt`) so a bad backup can
    never pollute storage, crash the renderer, or corrupt the newest-first sort (BUG-003, BUG-021).
  - `importData` wraps `JSON.parse` so malformed text yields a uniform `Invalid backup file`
    error instead of a raw `SyntaxError` (BUG-017).
  - `isSavable` now also skips `file://`, `data:`, `blob:`, and `javascript:` URLs that
    cannot be reliably restored — preventing dead links (BUG-006).
  - "Save & close" creates the placeholder blank tab in the same `windowId` as the tabs
    being closed, so switching windows mid-save can't strand a blank tab / close the
    wrong window (BUG-022).
  - Rename persists to storage first and only mutates the in-memory name on success;
    rename input now cancels (not saves) on blur, so an unrelated re-render (e.g. Undo)
    can never silently commit a partial rename (BUG-005, BUG-023, BUG-028).
- Architecture / correctness:
  - `license.js` now reads/writes its cache through `storage.js`
    (`getLicenseCache`/`setLicenseCache`) — `chrome.storage` is touched in exactly one
    place (BUG-001).
  - Toolbar badge auto-clear uses `chrome.alarms` instead of `setTimeout`, so the clear
    survives MV3 worker eviction and rapid saves don't clear early (BUG-024, BUG-025).
    Added the zero-prompt `alarms` permission.
  - Delete confirm uses a single click listener driven by `dataset` state (no stacked
    listeners) (BUG-004).
  - Tab links open via `chrome.tabs.create` with `preventDefault`, so the popup never
    navigates itself away (BUG-011).
  - Popup clears pending search/toast timers on `unload` (BUG-013).
- UX / a11y:
  - Paywall modal now traps Tab focus while open (BUG-010).
  - `defaultName` uses a locale-stable `YYYY-MM-DD HH:mm` format (BUG-012).
  - Favicon fallback glyph derives from the hostname, not the URL scheme
    (e.g. `x.com` → `X`, not `H`) (BUG-018).
  - Options "Dark" theme defines proper `--shadow-sm`/`--shadow-md` so cards aren't flat (BUG-027).
  - Options page refreshes the plan/free-slots card after a successful import (BUG-026).
  - Removed the placeholder `github.com` "Privacy policy" link; it returns with a real
    hosted URL via the CWS publish checklist (BUG-016).
- Docs: ARCHITECTURE.md now documents all storage keys (`mooru_prefs`, `mooru_license`),
  the `alarms` permission, and the updated savable filter (BUG-029).

- Listing / SEO: store title shortened and unified to `Mooru: Tab & Session Manager — OneTab Alt`
  (41 chars, ≤45 so the Chrome Web Store grid doesn't truncate it) across `manifest.json`,
  `store/LISTING.md`, the `cws-publish` skill, and CLAUDE.md; short description front-loads
  "tab & session manager" + "OneTab alternative" (126 chars). Documented the `alarms`
  permission justification in the `cws-publish` skill, CLAUDE.md, and PRIVACY.md to match
  the manifest (kept; clears the action badge across MV3 worker eviction).
- Branding: replaced the extension icon with the final artwork. Regenerated
  `assets/icons/icon-{16,32,48,128}.png` from the new 1254×1254 square source
  `assets/icons/icon.png` via macOS `sips` (no upscaling; manifest `icons` and
  `action.default_icon` already reference these paths).

## [0.2.0] — MVP polish + monetization scaffolding
### Added
- Popup redesign on the Mooru design system: design tokens (`:root`) with dark
  mode via `prefers-color-scheme` and an explicit theme override, sticky header
  + search, single scroll region, quiet footer with an Options gear.
- Session cards with favicons (lazy-loaded, fallback glyph), tab preview (top 6
  + "+N more" expand), relative timestamps.
- Inline **rename** (uses `storage.renameSession`).
- Two-step inline **delete** confirm + **Undo toast** (uses
  `storage.upsertSession` to restore the session in its original order).
- All five UI states: first-run empty, no-search-results, loading skeleton,
  error, populated.
- Keyboard: `/` focuses search, `Esc` clears search, `Enter` on a focused card
  restores it; visible focus rings throughout.
- **Options page** (`options_page`): plan/grace status, free-tier limit, theme
  preference (system/light/dark) persisted via storage, export/import, privacy.
- **Keyboard shortcut** `Ctrl/Cmd+Shift+S` to save the current window from the
  background (`commands` manifest key — not a new permission); feedback via the
  action badge (no `notifications` permission needed).
- **License module** (`src/license/license.js`): free/Pro gating with 7-day
  offline grace and data-safe failure; gating reports booleans only and never
  touches saved sessions. Default provider is "everyone free".
- **Free-tier limit** (50 sessions): when reached, Save opens an honest upsell
  **paywall** instead of saving — existing sessions are never deleted or hidden.
- Shared helpers: `src/lib/save-tabs.js` (savable filter + limit-aware save,
  reused by popup and service worker), `src/lib/theme.js`, `src/popup/view-helpers.js`.
- User preferences (`getPrefs`/`setPrefs`) in storage under their own key.
- Extension **icons** (16/32/48/128) generated by `tools/make_icons.py`.
- Proprietary **LICENSE** notice at repo root.
- Dependency-free test suite (Node `node:test`): 43 tests covering storage,
  license, view-helpers, and save-tabs logic.

### Notes / TODO (documented, out of scope this release)
- Real Pro checkout (ExtensionPay account + extension id) is stubbed — the
  Upgrade button shows an honest "not available yet" message. No data is gated
  beyond the free session count; everything stays exportable.
- EULA/ToS URL, store screenshots/video/submission, seed-launch, and the Pro
  cloud-sync backend remain future work.

## [0.1.0] — MVP step 1
### Added
- Save all open tabs (current window) into a named session.
- "Save & close" to free memory (opens a blank tab, closes saved ones).
- Restore a session into a new window.
- List, search, and delete saved sessions.
- JSON export / import backup; import **merges** by id (never overwrites).
- Storage layer (`storage.js`) as single source of truth.
- One-time migration from legacy `tabvault_sessions` key → `mooru_sessions`.
