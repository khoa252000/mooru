// Shared "save the current window" logic, used by both the popup and the
// background service worker so the savable filter and free-limit gating stay
// identical everywhere. All persistence goes through storage.js.

import { getSessions, addSession, createSession } from '../storage/storage.js';
import { getCachedLicense, canSaveMore } from '../license/license.js';
import { isSavable, defaultName } from '../popup/view-helpers.js';

// Result codes so callers can react (UI toast, paywall, notification) without
// this module needing to know about any particular surface.
export const SaveResult = Object.freeze({
  SAVED: 'saved',
  NOTHING_TO_SAVE: 'nothing_to_save',
  LIMIT_REACHED: 'limit_reached',
});

// Save all savable tabs of the current window into a new session.
// Honours the free-tier limit: if at cap, returns LIMIT_REACHED and saves
// NOTHING — it never deletes or blocks access to existing sessions.
export async function saveCurrentWindow({ name } = {}) {
  const tabs = await chrome.tabs.query({ currentWindow: true });
  const savable = tabs.filter(isSavable);
  if (savable.length === 0) return { result: SaveResult.NOTHING_TO_SAVE, session: null };

  const [sessions, license] = await Promise.all([getSessions(), getCachedLicense()]);
  if (!canSaveMore(sessions.length, license)) {
    return { result: SaveResult.LIMIT_REACHED, session: null, savable };
  }

  const session = await addSession(createSession(name || defaultName(), savable));
  return { result: SaveResult.SAVED, session, savable };
}

// Close the given tabs without closing the window: open a blank tab first so the
// window always has at least one tab left. The blank tab is pinned to the SAME
// window as the tabs being closed (via windowId) — otherwise, if focus moved to
// another window between save and close, the blank tab would land in the wrong
// window and the original window would close entirely (losing the user's place).
export async function closeTabs(tabs) {
  const ids = tabs.map((t) => t.id).filter((id) => id != null);
  if (ids.length === 0) return;
  const windowId = tabs[0]?.windowId;
  await chrome.tabs.create(windowId != null ? { windowId } : {});
  await chrome.tabs.remove(ids);
}
