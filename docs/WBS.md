# WBS — Mooru (Work Breakdown Structure)

Hierarchical breakdown of all work. Status: ☐ todo · ◐ in progress · ☑ done.
Update task status here whenever work is started/finished (see CLAUDE.md doc-sync rule).

## 1. Product & Planning
- 1.1 ☑ Define problem, users, wedge
- 1.2 ☑ Name selection (Mooru) + collision check
- 1.3 ☑ PRD / docs set (PRD, FEASIBILITY, WBS, ROADMAP, ARCHITECTURE, BUSINESS, METRICS, PRIVACY, CHANGELOG, README)
- 1.4 ☑ Feasibility review documented (`docs/FEASIBILITY.md`)
- 1.5 ☐ Verify domain (mooru.app/.com) + trademark

## 2. MVP — Core (v0.1)
- 2.1 ☑ Manifest v3 scaffold
- 2.2 ☑ Storage layer (`storage.js`) with export/import merge + legacy migration
- 2.3 ☑ Save all open tabs → session
- 2.4 ☑ Restore session (new window)
- 2.5 ☑ List / search / delete sessions
- 2.6 ☑ Save & close (free memory)
- 2.7 ☑ JSON export / import backup

## 3. MVP — Polish (v0.2)
- 3.1 ☑ Session rename (inline edit; `renameSession`)
- 3.2 ☑ Keyboard shortcut (save current window; `commands` + service worker)
- 3.3 ☑ Extension icons (final artwork; 16/32/48/128 PNG generated from `assets/icons/icon.png` via macOS `sips`)
- 3.4 ☑ Empty/edge states + large-library performance pass (top-N tabs, lazy favicons, debounced search)
- 3.5 ☑ Options page (free-tier limit, theme preference, export/import, privacy)
- 3.6 ☑ Accessibility pass (screen-reader labels for delete-confirm, rename, cards, paywall close, pro badge, live free-slots counter)
- 3.7 ☑ Free-limit UX (in-UI shortcut hint, early low-slots warning + emphasis, import new-vs-total toast)

## 4. Monetization
- 4.1 ☑ Define free vs Pro feature gates (`src/license/license.js`)
- 4.2 ◐ Integrate ExtensionPay (adapter stubbed; needs an ExtensionPay account + extension id)
- 4.3 ☑ Pro paywall UI + license check (in-popup upsell; honest "no checkout yet" stub)
- 4.4 ☑ License model: offline grace + data-safe failure (see `docs/LICENSING.md`)
- 4.5 ☐ Draft & publish EULA/ToS (warranty disclaimer + liability cap)
- 4.6 ☑ Add proprietary LICENSE notice to repo
- 4.7 ☑ Free-only launch mode (`FREE_ONLY_MODE` flag in `license.js`): lifts the 50-cap,
  hides slot counter + low-slots warning, paywall/upgrade UI shows honest "Pro is coming
  soon" with no checkout dead-end. Reversible — flip flag + wire ExtensionPay (4.2) for Pro.

## 5. Store Launch (v1.0)
- 5.1 ◐ Listing copy drafted (`store/LISTING.md`); still need screenshots + demo video
- 5.2 ◐ Privacy policy drafted (`docs/PRIVACY.md`), contact added; still need public URL + disclosures
- 5.3 ☐ Run `/cws-publish` checklist
- 5.4 ☐ Submit to Chrome Web Store

## 6. Growth
- 6.1 ☐ Run `/seed-launch` (Reddit/PH/threads)
- 6.2 ☐ Collect first reviews
- 6.3 ☐ Iterate from review feedback

## 7. Pro — Cloud Sync (v1.x)
- 7.1 ☐ Backend on VPS (auth + sync API)
- 7.2 ☐ Sync engine (conflict-safe, never lose)
- 7.3 ☐ Scheduled auto-backup
- 7.4 ☐ Cross-device tested
