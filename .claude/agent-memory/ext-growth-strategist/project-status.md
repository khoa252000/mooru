---
name: project-status
description: Current development and launch status of Mooru as of 2026-06-30
metadata:
  type: project
---

As of 2026-06-30, Mooru is pre-launch and QC is nearly passing.

**What is done:**
- MVP v0.1–v0.2 complete: save/restore, search, delete, export/import, session rename, keyboard shortcut, undo-delete, options page, icons, accessibility pass
- License gating architecture complete (license.js, paywall UI, FREE_ONLY_MODE flag)
- FREE_ONLY_MODE = true (cap lifted, no checkout dead-end, paywall shows "Pro coming soon")
- Store listing draft complete (store/LISTING.md): title, short/detailed description, keywords
- Privacy policy drafted (docs/PRIVACY.md) — needs public URL
- EULA/ToS not yet written (WBS 4.5)

**What is NOT done:**
- ExtensionPay NOT wired — adapter stubbed in src/license/license.js, needs ExtensionPay account + extension ID (WBS 4.2)
- Cloud sync NOT built (Phase 4 / WBS 7.x) — backend, sync engine, auto-backup all todo
- Chrome Web Store screenshots and demo video not done (WBS 5.1 partial)
- /cws-publish checklist not run (WBS 5.3)
- Extension NOT submitted/published (WBS 5.4)
- Seed launch not done (WBS 6.1)
- Domain/trademark verification for "Mooru" not done (WBS 1.5)

**Strategic decision locked in ROADMAP.md:**
- Phase 2 = publish free-only first (FREE_ONLY_MODE = true), no billing, no checkout
- Phase 3 = seed launch to get first ~50-100 users and reviews
- Phase 4 = flip FREE_ONLY_MODE = false, wire ExtensionPay, ship cloud sync

**Why:** **Do NOT block publish on cloud sync.** A new listing is invisible without reviews. Ship free-only to build the user base and review flywheel first.

**How to apply:** The critical path to revenue is: finish QC → publish checklist → submit store → seed launch → collect reviews → then wire billing + build cloud sync in parallel.
