// Popup — DOM glue only. All persistence goes through storage.js; all pure
// logic lives in view-helpers.js / save-tabs.js / license.js.

import {
  getSessions,
  deleteSession,
  upsertSession,
  renameSession,
  exportData,
  importData,
  getPrefs,
} from '../storage/storage.js';
import {
  refreshLicense,
  freeProvider,
  getCachedLicense,
  isPro,
  remainingFreeSlots,
  FREE_ONLY_MODE,
} from '../license/license.js';
import { saveCurrentWindow, closeTabs, SaveResult } from '../lib/save-tabs.js';
import { applyTheme } from '../lib/theme.js';
import { matchesQuery, relativeTime, faviconFallback, formatShortcut } from './view-helpers.js';

const TABS_PREVIEW = 6;
// Warn the user once when the free tier is nearly exhausted so the paywall is
// never a surprise (BUG-043). Also visually emphasizes the slot counter.
const LOW_SLOTS_THRESHOLD = 10;

const els = {
  list: document.getElementById('list'),
  search: document.getElementById('search'),
  clearSearch: document.getElementById('clearSearch'),
  resultCount: document.getElementById('resultCount'),
  saveBtn: document.getElementById('saveBtn'),
  saveCloseBtn: document.getElementById('saveCloseBtn'),
  exportBtn: document.getElementById('exportBtn'),
  importBtn: document.getElementById('importBtn'),
  importFile: document.getElementById('importFile'),
  optionsBtn: document.getElementById('optionsBtn'),
  proBadge: document.getElementById('proBadge'),
  freeSlots: document.getElementById('freeSlots'),
  shortcutHint: document.getElementById('shortcutHint'),
  shortcutKbd: document.getElementById('shortcutKbd'),
  toast: document.getElementById('toast'),
  paywall: document.getElementById('paywall'),
  paywallClose: document.getElementById('paywallClose'),
  upgradeBtn: document.getElementById('upgradeBtn'),
};

// In-memory view state. `sessions` is the source list loaded from storage.
let state = {
  sessions: [],
  license: null,
  query: '',
  expanded: new Set(), // session ids showing all tabs
  busy: false,
  lowSlotsWarned: false, // one-time low-free-slots toast guard (BUG-043)
};
let toastTimer = null;

// ---- Data loading ----------------------------------------------------------

async function loadSessions() {
  state.sessions = await getSessions();
}

function applyLicenseChrome() {
  // Free-only launch: there is no cap and no buy paywall, so the slot counter
  // and the low-slots warning are meaningless. Show nothing extra (the Pro
  // badge stays hidden because nobody is Pro yet). See FREE_ONLY_MODE.
  if (FREE_ONLY_MODE) {
    els.proBadge.hidden = true;
    els.freeSlots.textContent = '';
    els.freeSlots.classList.remove('free-slots--low');
    return;
  }

  const pro = isPro(state.license);
  els.proBadge.hidden = !pro;
  if (pro) {
    els.freeSlots.textContent = '';
    els.freeSlots.classList.remove('free-slots--low');
    return;
  }

  const left = remainingFreeSlots(state.sessions.length, state.license);
  els.freeSlots.textContent = `${left} free ${left === 1 ? 'slot' : 'slots'} left`;

  // Emphasize + warn once when the free tier is nearly used up, so the paywall
  // is never a surprise (BUG-043). The guard keeps the toast from re-firing on
  // every render(); it resets only when the popup is reopened.
  const low = left <= LOW_SLOTS_THRESHOLD && left > 0;
  els.freeSlots.classList.toggle('free-slots--low', low);
  if (low && !state.lowSlotsWarned) {
    state.lowSlotsWarned = true;
    showToast(
      `Only ${left} free ${left === 1 ? 'slot' : 'slots'} left. Upgrade to Pro for unlimited sessions.`
    );
  }
}

// ---- Rendering -------------------------------------------------------------

function render() {
  const q = state.query.trim();
  const filtered = q ? state.sessions.filter((s) => matchesQuery(s, q)) : state.sessions;

  els.clearSearch.hidden = !q;
  els.resultCount.textContent = q ? `${filtered.length} of ${state.sessions.length}` : '';
  applyLicenseChrome();

  els.list.innerHTML = '';

  if (state.sessions.length === 0) {
    renderEmptyFirstRun();
    return;
  }
  if (filtered.length === 0) {
    renderEmptySearch(q);
    return;
  }

  const frag = document.createDocumentFragment();
  for (const s of filtered) frag.appendChild(buildCard(s));
  els.list.appendChild(frag);
}

function renderEmptyFirstRun() {
  const div = document.createElement('div');
  div.className = 'state';
  div.innerHTML = `
    <h2>Never lose a tab</h2>
    <p>Save all your open tabs into one session and restore them anytime.</p>
  `;
  const btn = document.createElement('button');
  btn.className = 'btn btn-primary';
  btn.textContent = 'Save all tabs';
  btn.addEventListener('click', onSave);
  div.appendChild(btn);
  els.list.appendChild(div);
}

function renderEmptySearch(q) {
  const div = document.createElement('div');
  div.className = 'state';
  const h = document.createElement('h2');
  h.textContent = 'No matches';
  const p = document.createElement('p');
  p.textContent = `No sessions match “${q}”.`;
  const link = document.createElement('button');
  link.className = 'link';
  link.textContent = 'Clear search';
  link.addEventListener('click', clearSearch);
  div.append(h, p, link);
  els.list.appendChild(div);
}

function buildCard(session) {
  const card = document.createElement('div');
  card.className = 'session';
  card.setAttribute('role', 'listitem');
  card.tabIndex = 0;
  card.dataset.id = session.id;

  // Head: name + meta
  const head = document.createElement('div');
  head.className = 'session-head';
  const name = document.createElement('span');
  name.className = 'session-name';
  name.textContent = session.name;
  const meta = document.createElement('span');
  meta.className = 'session-meta';
  const count = session.tabs.length;
  meta.textContent = `${count} ${count === 1 ? 'tab' : 'tabs'} · ${relativeTime(session.createdAt)}`;
  head.append(name, meta);

  // Expose the Enter-to-restore affordance to assistive tech. Without this a
  // screen reader announces only "listitem, <name>" and the keyboard action
  // is undiscoverable (BUG-038).
  card.setAttribute(
    'aria-label',
    `${session.name} — ${count} ${count === 1 ? 'tab' : 'tabs'}. Press Enter to restore.`
  );

  // Actions
  const actions = document.createElement('div');
  actions.className = 'session-actions';
  const restoreBtn = mkBtn('Restore', 'btn btn-ghost', () => restore(session));
  const renameBtn = mkBtn('Rename', 'btn btn-quiet', () => beginRename(card, session));
  const deleteBtn = mkBtn('Delete', 'btn btn-quiet', null);
  wireDelete(deleteBtn, session);
  actions.append(restoreBtn, renameBtn, deleteBtn);

  // Tabs preview
  const ul = document.createElement('ul');
  ul.className = 'tabs';
  const showAll = state.expanded.has(session.id);
  const shown = showAll ? session.tabs : session.tabs.slice(0, TABS_PREVIEW);
  for (const t of shown) ul.appendChild(buildTabRow(t));
  if (!showAll && session.tabs.length > TABS_PREVIEW) {
    const more = document.createElement('button');
    more.className = 'tab-more';
    more.textContent = `+${session.tabs.length - TABS_PREVIEW} more`;
    more.addEventListener('click', () => {
      state.expanded.add(session.id);
      render();
    });
    ul.appendChild(more);
  }

  card.append(head, actions, ul);

  // Enter on a focused card restores it.
  card.addEventListener('keydown', (e) => {
    if (e.target === card && e.key === 'Enter') {
      e.preventDefault();
      restore(session);
    }
  });

  return card;
}

function buildTabRow(tab) {
  const li = document.createElement('li');

  let icon;
  if (tab.favIconUrl && /^https?:/i.test(tab.favIconUrl)) {
    icon = document.createElement('img');
    icon.className = 'fav';
    icon.loading = 'lazy';
    icon.width = 16;
    icon.height = 16;
    icon.alt = '';
    icon.src = tab.favIconUrl;
    icon.addEventListener('error', () => icon.replaceWith(fallbackGlyph(tab)));
  } else {
    icon = fallbackGlyph(tab);
  }

  const a = document.createElement('a');
  a.href = tab.url || '#';
  a.target = '_blank';
  a.rel = 'noreferrer';
  a.title = tab.url || '';
  a.textContent = tab.title || tab.url || 'Untitled';
  // Open programmatically so the popup never navigates itself away (some
  // popup/panel contexts ignore target="_blank"). The href stays for a11y,
  // middle-click, and "copy link address".
  if (tab.url) {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      chrome.tabs.create({ url: tab.url, active: true });
    });
  }

  li.append(icon, a);
  return li;
}

function fallbackGlyph(tab) {
  const span = document.createElement('span');
  span.className = 'fav-fallback';
  span.textContent = faviconFallback(tab);
  return span;
}

function mkBtn(label, className, onClick) {
  const b = document.createElement('button');
  b.className = className;
  b.textContent = label;
  if (onClick) b.addEventListener('click', onClick);
  return b;
}

// ---- Actions ---------------------------------------------------------------

async function onSave() {
  await doSave({ close: false });
}
async function onSaveClose() {
  await doSave({ close: true });
}

async function doSave({ close }) {
  if (state.busy) return;
  state.busy = true;
  els.saveBtn.disabled = true;
  els.saveCloseBtn.disabled = true;
  try {
    const { result, session, savable } = await saveCurrentWindow();
    if (result === SaveResult.LIMIT_REACHED) {
      openPaywall();
      return;
    }
    if (result === SaveResult.NOTHING_TO_SAVE) {
      showToast('No savable tabs in this window.');
      return;
    }
    // Close AFTER a successful save so tabs are never lost on a save failure.
    if (close && savable) await closeTabs(savable);
    await loadSessions();
    render();
    markEntering(session.id);
    showToast(`Saved ${session.tabs.length} ${session.tabs.length === 1 ? 'tab' : 'tabs'}.`);
  } catch (e) {
    showToast('Save failed. Your existing tabs are untouched.');
    console.error('Mooru save failed:', e);
  } finally {
    state.busy = false;
    els.saveBtn.disabled = false;
    els.saveCloseBtn.disabled = false;
  }
}

function markEntering(id) {
  const card = els.list.querySelector(`.session[data-id="${CSS.escape(id)}"]`);
  if (card) card.classList.add('entering');
}

async function restore(session) {
  const urls = session.tabs.map((t) => t.url).filter(Boolean);
  if (urls.length === 0) {
    showToast('This session has no restorable tabs.');
    return;
  }
  try {
    await chrome.windows.create({ url: urls });
  } catch (e) {
    // The session is never modified by restore, so data is safe regardless.
    showToast('Could not open the window. Your session is still saved.');
    console.error('Mooru restore failed:', e);
  }
}

function beginRename(card, session) {
  const head = card.querySelector('.session-head');
  const nameEl = head.querySelector('.session-name');
  if (!nameEl) return; // already editing

  const input = document.createElement('input');
  input.className = 'rename-input';
  input.value = session.name;
  // Name the field with the session being renamed plus the key hints so a
  // screen reader user knows which session this edits and how to commit/cancel
  // (BUG-037).
  input.setAttribute(
    'aria-label',
    `Rename "${session.name}" — press Enter to save, Escape to cancel`
  );
  nameEl.replaceWith(input);
  input.focus();
  input.select();

  let done = false;
  const commit = async (save) => {
    if (done) return;
    done = true;
    const next = input.value.trim();
    if (save && next && next !== session.name) {
      try {
        // Persist FIRST; only update the in-memory list after storage confirms,
        // so a failed write never leaves the UI showing a name that isn't saved.
        await renameSession(session.id, next);
        session.name = next;
      } catch (e) {
        console.error('Mooru rename failed:', e);
        showToast('Rename failed. Please try again.');
      }
    }
    render();
  };
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') commit(true);
    else if (e.key === 'Escape') commit(false);
  });
  // Blur = cancel (commit(false)). This is the safe inline-edit pattern: losing
  // focus — including when render() tears the input out of the DOM (e.g. on an
  // unrelated Undo) — must never silently save. Enter is the only way to save.
  input.addEventListener('blur', () => commit(false));
}

// Two-step inline confirm on a SINGLE click listener. State lives entirely in
// btn.dataset.confirming, so there is no listener stacking — the first click
// arms confirm mode, the second (within 3s) deletes, and it auto-reverts.
function wireDelete(btn, session) {
  const original = btn.textContent;
  let timer = null;

  const revert = () => {
    clearTimeout(timer);
    timer = null;
    btn.dataset.confirming = '0';
    btn.textContent = original;
    // Drop the override so the button announces its plain label again.
    btn.removeAttribute('aria-label');
    btn.classList.add('btn-quiet');
    btn.classList.remove('btn-danger');
  };

  btn.addEventListener('click', async () => {
    if (btn.dataset.confirming === '1') {
      revert(); // clears timer + resets label before the card is re-rendered
      await performDelete(session);
      return;
    }
    btn.dataset.confirming = '1';
    btn.textContent = 'Confirm?';
    // The "Confirm?" text change is visual-only; an aria-label makes assistive
    // tech announce the new mode and the 3s window so a screen-reader user is
    // not left silent in confirm state (BUG-036).
    btn.setAttribute('aria-label', 'Confirm delete — press again within 3 seconds');
    btn.classList.remove('btn-quiet');
    btn.classList.add('btn-danger');
    timer = setTimeout(revert, 3000);
  });
}

async function performDelete(session) {
  // Snapshot for undo BEFORE deleting — data-safe restore in original order.
  const snapshot = structuredClone(session);
  await deleteSession(session.id);
  await loadSessions();
  render();
  showToast(`Deleted “${truncate(session.name)}”.`, {
    actionLabel: 'Undo',
    onAction: async () => {
      await upsertSession(snapshot);
      await loadSessions();
      render();
      markEntering(snapshot.id);
    },
  });
}

function truncate(s, n = 28) {
  return s.length > n ? s.slice(0, n - 1) + '…' : s;
}

// ---- Search ----------------------------------------------------------------

let searchTimer = null;
function onSearchInput() {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    state.query = els.search.value;
    render();
  }, 80);
}
function clearSearch() {
  els.search.value = '';
  state.query = '';
  render();
  els.search.focus();
}

// ---- Export / Import -------------------------------------------------------

function triggerDownload(filename, text) {
  const blob = new Blob([text], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function onExport() {
  triggerDownload('mooru-backup.json', await exportData());
  showToast('Backup exported.');
}

async function onImport() {
  const file = els.importFile.files[0];
  if (!file) return;
  try {
    const { total, added } = await importData(await file.text());
    await loadSessions();
    render();
    // Report new vs. total so the user can verify the merge added what they
    // expected (and that re-importing the same backup adds nothing) — BUG-042.
    showToast(
      `Imported. ${added} new ${added === 1 ? 'session' : 'sessions'} added (${total} total).`
    );
  } catch (e) {
    showToast('Import failed — file unreadable. Your sessions are untouched.');
    console.error('Mooru import failed:', e);
  } finally {
    els.importFile.value = '';
  }
}

// ---- Paywall ---------------------------------------------------------------

// Keep keyboard focus inside the modal while it is open (aria-modal="true"
// promises this to assistive tech). Without a trap, Tab escapes onto the
// session cards behind the overlay, allowing accidental actions.
function trapPaywallFocus(e) {
  if (e.key !== 'Tab') return;
  const focusable = els.paywall.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );
  if (focusable.length === 0) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}

function openPaywall() {
  els.paywall.hidden = false;
  els.paywallClose.focus();
  els.paywall.addEventListener('keydown', trapPaywallFocus);
}
function closePaywall() {
  els.paywall.removeEventListener('keydown', trapPaywallFocus);
  els.paywall.hidden = true;
  els.saveBtn.focus();
}
function onUpgrade() {
  // TODO(monetization): wire ExtensionPay — extpay.openPaymentPage().
  // No checkout configured yet; keep data-safe + honest.
  showToast('Checkout is not available in this early build yet.');
  closePaywall();
}

// Free-only launch: the paywall must never be a buy-now dead-end. Convert the
// CTA into an honest "Pro is coming soon" message with no checkout button.
// The paywall markup is kept intact so flipping FREE_ONLY_MODE off restores the
// full upsell. Called once from init().
function applyFreeOnlyPaywall() {
  if (!FREE_ONLY_MODE) return;
  if (els.upgradeBtn) els.upgradeBtn.hidden = true;
  const title = els.paywall && els.paywall.querySelector('#paywallTitle');
  if (title) title.textContent = 'Pro is coming soon';
  const note = els.paywall && els.paywall.querySelector('.paywall-note');
  if (note) {
    note.textContent =
      'Pro is coming soon. Everything is free and unlimited right now — your tabs are always safe and exportable.';
  }
}

// ---- Toast -----------------------------------------------------------------

function showToast(message, opts = {}) {
  clearTimeout(toastTimer);
  els.toast.innerHTML = '';
  const span = document.createElement('span');
  span.textContent = message;
  els.toast.appendChild(span);

  if (opts.actionLabel && opts.onAction) {
    const btn = document.createElement('button');
    btn.className = 'toast-action';
    btn.textContent = opts.actionLabel;
    btn.addEventListener('click', () => {
      hideToast();
      opts.onAction();
    });
    els.toast.appendChild(btn);
  }
  els.toast.hidden = false;
  toastTimer = setTimeout(hideToast, 4000);
}
function hideToast() {
  clearTimeout(toastTimer);
  els.toast.hidden = true;
  els.toast.innerHTML = '';
}

// ---- Keyboard shortcuts ----------------------------------------------------

// True on macOS. Chrome uses the ⌘ (Command) modifier there instead of Ctrl,
// so the hint must adapt or Mac users are told to press the wrong keys.
// Prefer the modern UA-Client-Hints API; fall back to navigator.platform.
function isMacPlatform() {
  const p =
    (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
  return /mac/i.test(p);
}

// Show the REAL quick-save shortcut. The user may have rebound it in
// chrome://extensions/shortcuts, so read the live binding via chrome.commands
// (no permission needed). Fall back to the manifest default, formatted for the
// current platform. Updates both the footer hint and the Save button title.
async function applyShortcutHint() {
  const mac = isMacPlatform();
  let accel = mac ? 'Command+Shift+S' : 'Ctrl+Shift+S'; // manifest default
  try {
    const cmds = await chrome.commands.getAll();
    const cmd = cmds.find((c) => c.name === 'save-current-window');
    if (cmd && cmd.shortcut) accel = cmd.shortcut; // live binding, already platform-correct
  } catch {
    /* commands API unavailable → keep the platform default */
  }

  const label = formatShortcut(accel, mac);
  if (!label) {
    // No shortcut bound at all — hide the hint rather than show an empty key.
    if (els.shortcutHint) els.shortcutHint.hidden = true;
    if (els.saveBtn) els.saveBtn.title = 'Save all tabs';
    return;
  }
  if (els.shortcutKbd) els.shortcutKbd.textContent = label;
  if (els.shortcutHint) {
    els.shortcutHint.hidden = false;
    els.shortcutHint.title = `${label} saves the current window without opening this popup`;
  }
  if (els.saveBtn) els.saveBtn.title = `Save all tabs (${label})`;
}

function onGlobalKeydown(e) {
  if (!els.paywall.hidden && e.key === 'Escape') {
    closePaywall();
    return;
  }
  const typing = e.target === els.search || /^(INPUT|TEXTAREA)$/.test(e.target.tagName);
  if (e.key === '/' && !typing) {
    e.preventDefault();
    els.search.focus();
  } else if (e.key === 'Escape' && e.target === els.search) {
    clearSearch();
  }
}

// ---- Init ------------------------------------------------------------------

async function init() {
  // Theme first to avoid a flash.
  try {
    const prefs = await getPrefs();
    applyTheme(prefs.theme);
  } catch {
    /* prefs are non-critical; default to system theme */
  }

  // Loading skeleton while we read storage.
  els.list.setAttribute('aria-busy', 'true');
  els.list.innerHTML =
    '<div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div>';

  try {
    state.license = await getCachedLicense();
    await loadSessions();
  } catch (e) {
    console.error('Mooru load failed:', e);
    els.list.setAttribute('aria-busy', 'false');
    els.list.innerHTML = '';
    const div = document.createElement('div');
    div.className = 'state';
    div.innerHTML = '<h2>Could not load</h2><p>Try reopening Mooru. Your data is safe.</p>';
    els.list.appendChild(div);
    return;
  }

  els.list.setAttribute('aria-busy', 'false');
  render();

  // Wire controls.
  els.saveBtn.addEventListener('click', onSave);
  els.saveCloseBtn.addEventListener('click', onSaveClose);
  els.search.addEventListener('input', onSearchInput);
  els.clearSearch.addEventListener('click', clearSearch);
  els.exportBtn.addEventListener('click', onExport);
  els.importBtn.addEventListener('click', () => els.importFile.click());
  els.importFile.addEventListener('change', onImport);
  els.optionsBtn.addEventListener('click', () => chrome.runtime.openOptionsPage());
  els.paywallClose.addEventListener('click', closePaywall);
  els.upgradeBtn.addEventListener('click', onUpgrade);
  applyFreeOnlyPaywall();
  applyShortcutHint(); // platform-correct + live quick-save shortcut in the UI
  document.addEventListener('keydown', onGlobalKeydown);

  // Clear pending timers when the popup closes so no callback runs in a context
  // that is about to be destroyed (and to stay clean if ever hosted in a panel).
  window.addEventListener('unload', () => {
    clearTimeout(searchTimer);
    clearTimeout(toastTimer);
  });

  // Refresh license in the background; never downgrades on failure (see license.js).
  refreshLicense(freeProvider)
    .then((lic) => {
      state.license = lic;
      applyLicenseChrome();
    })
    .catch(() => {});
}

// The list container is a <main>; switch to <ul> semantics for cards via role.
els.list.setAttribute('role', 'list');
init();
