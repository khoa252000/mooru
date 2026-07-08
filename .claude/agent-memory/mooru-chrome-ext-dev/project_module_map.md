---
name: project-module-map
description: Where each piece of Mooru logic lives across src/ as of v0.2.0
metadata:
  type: project
---

Module map (v0.2.0+). ALL chrome.storage access funnels through storage.js — no
exceptions (license.js routes its cache through storage.js helpers since the BUG-001 fix).

- `src/storage/storage.js` — single source of truth + the ONLY file touching
  chrome.storage. Exports: getSessions, addSession, upsertSession (merge-by-id + sort
  newest-first, used by undo-delete), deleteSession, renameSession, createSession,
  exportData, importData (MERGES by id; wraps JSON.parse → 'Invalid backup file';
  filters via isValidSession so malformed/string-createdAt entries are dropped;
  RETURNS { total, added } — added = brand-new ids, used for "X new (Y total)" toast),
  getPrefs/setPrefs (`mooru_prefs`), getLicenseCache/setLicenseCache (`mooru_license`,
  used by license.js), isValidSession (exported predicate: id+name strings, createdAt
  number, tabs array).
- `src/license/license.js` — free/Pro gating, booleans only, never touches sessions.
  isPro/inGrace/featureEnabled/canSaveMore/remainingFreeSlots (FREE_SESSION_LIMIT=50),
  normalize, getCachedLicense, refreshLicense (keeps cache on provider failure — never
  downgrades), freeProvider (default everyone free; ExtensionPay wiring is a documented TODO).
  7-day offline GRACE_MS.
- `src/lib/save-tabs.js` — shared savable-filter + limit-aware save, used by BOTH popup
  and service worker. Exports saveCurrentWindow() → {result, session, savable} with
  SaveResult.{SAVED, NOTHING_TO_SAVE, LIMIT_REACHED}, and closeTabs() (opens a blank tab
  first so the window survives). Save-before-close is enforced here + in popup.
- `src/lib/theme.js` — applyTheme(theme) sets/removes documentElement[data-theme].
- `src/popup/view-helpers.js` — pure DOM-free: matchesQuery, defaultName (locale-stable
  `Session YYYY-MM-DD HH:mm` via en-CA/en-GB), relativeTime, isSavable (skips chrome://,
  edge://, about:, chrome-extension://, devtools://, file://, data:, blob:, javascript:),
  escapeHtml, faviconFallback (hostname-derived letter, strips www., '?' fallback).
- `src/popup/popup.js` — DOM glue only. Uses textContent / DOM setters everywhere (no
  user data in innerHTML → no XSS). Delete = two-step inline confirm + undo toast
  (snapshot via structuredClone before delete). Rename = inline input. Tabs preview top 6.
- `src/options/options.html/.css/.js` — options_page; theme pref, plan/grace status, backup, privacy.
- `src/background/service-worker.js` — minimal MV3 worker. Handles command
  "save-current-window" (Ctrl/Cmd+Shift+S). Feedback via chrome.action badge (NO
  notifications permission). Badge auto-clear uses chrome.alarms ('mooru-clear-badge'),
  NOT setTimeout — survives MV3 worker eviction; re-creating the alarm replaces a pending one.
- `manifest.json` — permissions `tabs`,`storage`,`alarms` (alarms = zero-prompt, for the
  badge clear). `commands` and `options_page` are manifest keys, NOT permissions.
  NOTE: chrome.windows.create needs NO permission — `"windows"` is NOT a valid MV3
  permission string (adding it triggers an "Unrecognized permission" warning). Icons at
  assets/icons/icon-{16,32,48,128}.png.
- `tools/make_icons.py` — PIL-based anchor-mark icon generator (`npm run icons`). Brand indigo #4f46e5.

**How to apply:** when adding features, reuse save-tabs.js for any save path; keep all
storage in storage.js; gate via license.js booleans without ever blocking data access.
