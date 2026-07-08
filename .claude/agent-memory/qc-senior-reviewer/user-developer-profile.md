---
name: user-developer-profile
description: Developer profile for the Mooru project — role, technical level, and collaboration preferences observed in the first session
metadata:
  type: user
---

## Role and project

Solo founder/developer building Mooru, a Chrome extension MV3 (reliability-first tab manager). Working toward ~30-40 Pro subscribers (~$200/mo). Not a large team — single developer making all technical and business decisions.

## Technical level

Strong: the codebase shows disciplined architecture (storage.js single source of truth, ES modules, no deps, comprehensive test coverage for the storage and license layers). The developer understands MV3 constraints, async/await patterns, and has proactively added grace-period logic for the license layer — above-average care for reliability.

## Communication preference

Converse in Vietnamese. All code, comments, and file content in English (per CLAUDE.md rule 1).

## What to emphasize in reviews

- Data safety first: anything that could lose a session or corrupt storage is Critical — flag loudly in Vietnamese.
- The developer cares about the "never lose a tab" promise deeply; frame all storage-touching bugs in those terms.
- Business context matters: this is a solo project aimed at monetization, so UX polish (paywall, options page) and Chrome Web Store compliance (privacy policy placeholder, permissions) are real shipping blockers, not just nice-to-haves.
