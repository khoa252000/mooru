---
name: project-data-model
description: Mooru Session/Tab shape and chrome.storage.local keys
metadata:
  type: project
---

Data model (storage.js):
- Session { id: `${Date.now()}-${rand}`, name: string, createdAt: epoch ms, tabs: Tab[] }
- Tab { url, title, favIconUrl }  — createSession strips everything else off a chrome tab.

chrome.storage.local keys:
- `mooru_sessions` (array) — the sessions. Sorted newest-first (by createdAt) on writes that re-sort.
- `tabvault_sessions` — LEGACY key, migrated once into mooru_sessions (never dropped).
- `mooru_prefs` — `{ theme: 'system'|'light'|'dark' }`, defaults via DEFAULT_PREFS.
- `mooru_license` — owned by license.js only: `{ plan, paid, lastPaidAt, checkedAt }`.

**How to apply:** keep new persisted shapes backward-compatible; add new keys rather than
reshaping mooru_sessions. importData merges by id and must never overwrite.
