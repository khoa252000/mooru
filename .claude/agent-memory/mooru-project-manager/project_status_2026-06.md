---
name: project-status-2026-06
description: Mooru status snapshot as of 2026-06-29 — bug log state, permission/SEO loop, release gates, publish blockers
metadata:
  type: project
---

State observed 2026-06-29 (snapshot — verify against files before acting).

**Bug log (`bugs.md`, repo root — NOT docs/):** BUG-001→034 logged. 001→030 Verified (BUG-019 Verified-Wontfix-by-design). BUG-031→034 = stale "tabs, storage only" permission refs in PRD/agent-prompts; Dev set them **Fixed** but NOT yet QC re-verified.
**Why:** alarms permission was added (badge clear, MV3-eviction-safe); docs/agents lagged.
**How to apply:** Header still must flip to PASS only when 0 open AND all Fixed→Verified. Re-verify BUG-031→034 before declaring PASS.

**qc-senior-reviewer.md note:** Dev also fixed the same stale ref in `.claude/agents/qc-senior-reviewer.md:21` (now correctly lists `tabs, storage, alarms`) but did NOT log it as a bug. Per convention only QC logs bugs → should be logged as BUG-035 then verified, even though the code change is already present.

**Title/SEO (locked 2026-06-29):** `Mooru: Tab & Session Manager — OneTab Alt` (41 chars), synced across manifest.json, store/LISTING.md, cws-publish skill, CLAUDE.md. Short desc 126 chars.

**Permissions (locked):** tabs, storage, alarms. alarms is zero-prompt, no data, justified everywhere (PRIVACY.md:22, ARCHITECTURE, cws-publish). Do NOT add `windows` (BUG-019: not a real manifest permission).

**Roadmap position:** Phase 1 (MVP+polish, v0.2) done in code. In Phase 2 (publish v1.0). Blockers are USER TODOs, not Dev/QC: WBS 1.5 domain+trademark check, 4.2 ExtensionPay account wiring, 4.5 EULA/ToS, 5.1 screenshots+demo video, 5.2 privacy policy public URL, 5.3 /cws-publish, 5.4 submit.

**Convention:** bugs.md workflow = persona-feedback → feedback.md → QC logs → Dev fixes (Open→Fixed) → QC re-verifies (Fixed→Verified) → PASS at 0 open. Dev should not self-mark Verified.
