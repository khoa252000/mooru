# Roadmap — Mooru

Phased milestones. Dates are relative (no fixed deadlines; solo, part-time).

## Phase 0 — Foundation ✅
PRD, name, scaffold, storage layer. **Done.**

## Phase 1 — MVP usable (v0.1–0.2) — **Done (code)**
Save/restore/search/delete/export + polish (rename, delete-undo, shortcut, icons, perf, options, design system).
Free/Pro gating model + paywall UI scaffolded (offline grace, data-safe).
Exit criteria: dogfood-ready, zero data-loss in testing. ✅

## Phase 2 — Free-only launch + published (v1.0)
Ship **free-only** first (`FREE_ONLY_MODE = true` in `license.js`): save/restore unlimited,
no cap, no checkout, paywall shows an honest "Pro is coming soon". Store listing + assets,
privacy policy + EULA/ToS, submit & pass review. **ExtensionPay is NOT wired yet** — the
gating model is built and dormant behind the flag.
Rationale: a brand-new listing is invisible until reviews accumulate, and a buy-now
dead-end (checkout not live) frustrates early adopters. Build a free user base + reviews
first; turn on Pro once the funnel exists.
Exit criteria: live on Chrome Web Store, free-only, zero data-loss.

## Phase 3 — First users (free) & reviews
One-time seed launch (OneTab/Toby refugees), collect reviews, iterate.
Target: a free user base + review flywheel that ranks the listing in store search.

## Phase 4 — Turn on Pro + cloud sync (v1.x)
Flip `FREE_ONLY_MODE = false`, wire **ExtensionPay** to `freeProvider`, ship Pro value:
backend on VPS, cross-device sync, unlimited (re-capped for free), scheduled auto-backup.
The free cap, slot counter, and paywall all return unchanged when the flag flips.
Target: first paying users; **5M VND/month** (~30–40 Pro users); scale toward $1k–5k/mo if traction holds.

## North star
Reliability reputation ("the tab manager that never loses your tabs") → reviews → store ranking → compounding organic installs.
