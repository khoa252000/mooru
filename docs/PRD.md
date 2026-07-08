# PRD — Mooru

Product Requirements Document. Owner: solo founder/dev. Status: living document.

## 1. Overview
Mooru is a Chrome extension (Manifest v3) that saves all open tabs into named sessions and restores them on demand — built **reliability-first** under one promise: **"never lose a tab."**

## 2. Problem
Heavy browser users keep dozens–hundreds of tabs open (slow machine, fear of closing). Existing tab/session managers (OneTab, Toby, Workona) solve saving/restoring but their #1 user complaint is **losing saved tabs** (crashes, failed updates, wiped storage), plus slowdowns at scale and bait-and-switch pricing.

## 3. Target users
- Primary: power users, developers, researchers, heavy-tab knowledge workers.
- Acquisition focus: **OneTab/Toby refugees** actively seeking a reliable alternative.

## 4. Value proposition
Save & restore tabs like the incumbents, but: never lose data, stay fast with thousands of tabs, honest pricing, one-click simple.

## 5. Goals & success metrics
- Business goal: **+5M VND/month (~$200)** ≈ 30–40 Pro users at ~$5/mo.
- Product metrics: install→save activation rate; free→Pro conversion (target 2–5%); zero data-loss incidents; rating ≥ 4.5★.

## 6. Scope
### In scope (MVP)
- Save all open tabs (current window) into a session.
- Restore a session into a new window.
- Search, delete, list sessions.
- JSON export / import (merge-on-import).
### Shipped in v0.2 (polish + monetization scaffolding)
- Inline session rename; delete with undo.
- Keyboard shortcut to save the current window (`commands` manifest key — no new permission).
- Options page (theme preference, plan status, backup, privacy).
- Redesigned popup on the design system (dark mode, all states, a11y, perf at scale).
- Free/Pro license model: gating reports booleans only; offline grace; data-safe failure.
- Free-tier session limit (50) with an honest upsell paywall (existing data never gated).
  **Currently dormant: launch is free-only (`FREE_ONLY_MODE = true`) — the 50-cap is lifted
  (unlimited saves), no checkout, paywall shows "Pro is coming soon". Re-enabled when Pro
  ships (flip the flag + wire ExtensionPay).**
- Extension icons; proprietary LICENSE notice.
### In scope (next)
- Wire ExtensionPay account for real Pro checkout; store listing assets + submission.
### In scope (Pro, later)
- Cloud sync across devices, unlimited sessions, scheduled auto-backup.

## 7. Non-goals
- No AI features (keeps cost ~0).
- Not a full bookmark manager, not a read-later app, not a team collaboration tool (initially).
- No data hosting beyond opt-in Pro cloud sync.

## 8. Constraints
- Manifest v3; minimal permissions (`tabs`, `storage`, `alarms`). `alarms` schedules clearing the action badge reliably after a save, surviving MV3 service-worker eviction; it collects no data.
- Vanilla JS + ES modules; no build step, no dependencies.
- All persistence via `src/storage/storage.js`; backward-compatible, never drops data.

## 9. Key risks
- Crowded category → mitigate via sharp "never lose a tab" positioning + migration-moment timing.
- Free incumbents → Pro must be genuinely worth it (cloud sync).
- Distribution: a new listing won't rank without a one-time seed launch.

## 10. Related docs
WBS → `WBS.md` · Roadmap → `ROADMAP.md` · Architecture → `ARCHITECTURE.md` · Monetization → `BUSINESS.md` · Changes → `CHANGELOG.md`.
