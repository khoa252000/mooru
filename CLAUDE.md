# CLAUDE.md — Mooru extension

Guidance for Claude Code when working in this folder (the Mooru Chrome extension).
Business strategy & the list of rejected directions: see `../EXTENSION_PLAN.md`.

## What this is

**Mooru** — a Chrome extension (Manifest v3) that saves all open tabs and restores them, built **reliability-first** ("never lose a tab").

- **Goal:** +5M VND/month (~$200) ≈ 30–40 Pro users at ~$5/mo.
- **Wedge:** OneTab/Toby/Workona lose users' tabs + have bait-and-switch pricing — Mooru never loses tabs, stays fast at scale, prices honestly.
- **Name:** coined from "moor" (anchor safely); not locked to "tab" → scalable to broader workspace/notes later.

## Status

- ✅ MVP step 1: save/restore all tabs, search, delete, JSON export/import (merge-on-import).
- ⏭️ Next: session naming, keyboard shortcut, icons, store listing, then Pro cloud sync.

## Structure

```
manifest.json       MV3 manifest
src/popup/          popup UI (popup.html/.css/.js) — most logic lives here
src/background/     service worker (minimal; for shortcuts/Pro backup later)
src/storage/        storage.js — single source of truth for all reads/writes
assets/icons/       extension icons (icon.png source + icon-16/32/48/128.png)
store/              Chrome Web Store listing assets
.claude/skills/     project skills: cws-publish, seed-launch
docs/               PRD, FEASIBILITY, WBS, ROADMAP, ARCHITECTURE, BUSINESS, METRICS, PRIVACY, LICENSING, CHANGELOG, README (index)
store/              LISTING.md (Chrome Web Store listing draft)
```

## Tech & constraints

- **Vanilla JS + ES modules. NO frameworks, NO build step, NO dependencies.** Load unpacked must work directly.
- **Manifest v3.** Permissions minimal: `tabs`, `storage`, `alarms`. (`alarms` schedules clearing the action badge reliably after a save, surviving MV3 service-worker eviction; collects no data.) Justify any new permission; prefer none.
- **No AI in the product** — keeps running cost ~0. (AI only for *building*.)

## RULES (do / don't)

1. **Language — split by direction (STRICT):**
   - **User → you (input):** the user prompts and discusses ideas in **Vietnamese** (so they understand easily). Accept Vietnamese input naturally.
   - **You → user (chat):** reply / explain / discuss in **Vietnamese**.
   - **Anything written down (output):** **English, full — no exceptions.** This covers ALL persisted artifacts: code, comments, file & variable names, commit messages, `docs/*`, `bugs.md`, `feedback.md`, store listings, READMEs, agent/skill definitions, and any new file. If an idea was given in Vietnamese, translate it to English when you write it down.
2. **Never break the core promise ("never lose a tab"):**
   - All persistence goes through `src/storage/storage.js`. Don't touch `chrome.storage` elsewhere.
   - Keep storage **backward-compatible**; no migration may drop existing sessions.
   - Keep **export/import** working; `importData` MUST merge (never overwrite).
3. **Keep it simple & fast:** popup stays snappy with thousands of saved tabs. No heavy DOM, no deps.
4. **Don't re-litigate the idea.** Direction is locked (see `../EXTENSION_PLAN.md` rejected table). Don't propose new business models unless asked.
5. **Distribution isn't free:** plan a one-time seed launch (`/seed-launch`). Don't assume the store brings users with zero promotion.
6. **Before publishing:** verify domain + trademark for "Mooru" and complete `/cws-publish`.
7. **Keep docs in sync (part of Definition of Done):** every feature add/change must update docs in the SAME change — see "## Documentation".

## Documentation — keep in sync (REQUIRED)

Docs live in `docs/`. When you ADD or CHANGE a feature, update docs in the same change:
- `docs/CHANGELOG.md` — **always** (add an entry; bump `manifest.json` version on release).
- `docs/WBS.md` — flip the task status (☐ → ◐ → ☑) or add new tasks.
- `docs/PRD.md` — if scope / features / non-goals change.
- `docs/ARCHITECTURE.md` — if data model, flows, permissions, or storage change.
- `docs/ROADMAP.md` / `docs/BUSINESS.md` — if milestones or monetization change.

A feature is **not "done"** until the relevant docs reflect it. Treat docs as part of the code change.

## How to test (load unpacked)

1. `chrome://extensions` → enable **Developer mode**.
2. **Load unpacked** → select this `mooru/` folder.
3. Open tabs → click the icon → Save all tabs → Restore / Export backup.
4. After code changes, click the **reload** icon on the extension card.

## Monetization & distribution

- Free: save/restore + local backup. **Pro ~$5/mo:** cloud sync, unlimited, auto-backup. Billing via **ExtensionPay**.
- Listing title carries keywords (≤45 chars so the store grid doesn't truncate it): `Mooru: Tab & Session Manager — OneTab Alt`.

## Useful skills

- Project: `/cws-publish` (store submission checklist), `/seed-launch` (one-time launch plan), `/ui-design` (UI/UX design system — invoke before building/redesigning any UI).
- Built-in: `/code-review` before shipping; `/verify` to confirm a change works.
