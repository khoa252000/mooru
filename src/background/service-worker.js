// Mooru service worker (Manifest v3) — kept minimal.
// Handles the keyboard command to save the current window. All persistence goes
// through storage.js (via the shared save-tabs helper). Feedback is shown through
// the action badge (no notifications permission). The badge auto-clear uses
// chrome.alarms (not setTimeout) so the clear still fires after the MV3 worker is
// evicted — otherwise a stale badge could linger on the toolbar indefinitely.

import { saveCurrentWindow, SaveResult } from '../lib/save-tabs.js';

const CLEAR_BADGE_ALARM = 'mooru-clear-badge';

chrome.runtime.onInstalled.addListener(() => {
  console.log('Mooru installed.');
});

// Briefly flash a badge so the user gets feedback without a popup. The clear is
// scheduled via an alarm: re-creating the alarm replaces any pending one, so
// rapid successive saves each get a full display window (no premature clear),
// and the clear survives a worker eviction.
function flashBadge(text, color) {
  chrome.action.setBadgeBackgroundColor({ color });
  chrome.action.setBadgeText({ text });
  // Minimum alarm delay is ~30s in production builds; that is acceptable here —
  // the badge is informational and self-heals on the next save regardless.
  chrome.alarms.create(CLEAR_BADGE_ALARM, { delayInMinutes: 0.5 });
}

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === CLEAR_BADGE_ALARM) chrome.action.setBadgeText({ text: '' });
});

chrome.commands.onCommand.addListener(async (command) => {
  if (command !== 'save-current-window') return;
  try {
    const { result, session } = await saveCurrentWindow();
    if (result === SaveResult.SAVED) {
      flashBadge(String(session.tabs.length), '#4f46e5');
    } else if (result === SaveResult.LIMIT_REACHED) {
      // At the free cap — never silently save nothing without a signal. The "!"
      // badge prompts the user to open the popup (where the paywall explains).
      flashBadge('!', '#e11d48');
    } else {
      // Nothing savable (e.g. only chrome:// tabs).
      flashBadge('–', '#71717a');
    }
  } catch (e) {
    flashBadge('!', '#e11d48');
    console.error('Mooru shortcut save failed:', e);
  }
});
