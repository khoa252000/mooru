// Options page — DOM glue. Persistence via storage.js; license via license.js.

import { getPrefs, setPrefs, exportData, importData, getSessions } from '../storage/storage.js';
import {
  getCachedLicense,
  refreshLicense,
  freeProvider,
  isPro,
  inGrace,
  remainingFreeSlots,
  FREE_SESSION_LIMIT,
  FREE_ONLY_MODE,
} from '../license/license.js';
import { applyTheme } from '../lib/theme.js';

const els = {
  planBadge: document.getElementById('planBadge'),
  planStatus: document.getElementById('planStatus'),
  graceNote: document.getElementById('graceNote'),
  freeLimit: document.getElementById('freeLimit'),
  upgradeBtn: document.getElementById('upgradeBtn'),
  theme: document.getElementById('theme'),
  exportBtn: document.getElementById('exportBtn'),
  importBtn: document.getElementById('importBtn'),
  importFile: document.getElementById('importFile'),
  status: document.getElementById('status'),
};

let statusTimer = null;
function showStatus(msg) {
  clearTimeout(statusTimer);
  els.status.textContent = msg;
  els.status.hidden = false;
  statusTimer = setTimeout(() => (els.status.hidden = true), 3000);
}

async function renderPlan(license) {
  // Free-only launch: no cap, no checkout. Show an honest "coming soon" plan
  // card with no buy button and no "X of 50 left" counter. See FREE_ONLY_MODE.
  if (FREE_ONLY_MODE) {
    els.planBadge.textContent = 'Free';
    els.upgradeBtn.hidden = true;
    els.planStatus.textContent = 'Free plan — everything is unlimited right now.';
    els.freeLimit.textContent =
      'Pro (cloud sync, auto-backup) is coming soon. Your saved tabs are always free to keep and export.';
    els.graceNote.hidden = true;
    return;
  }

  const pro = isPro(license);
  els.planBadge.textContent = pro ? 'Pro' : 'Free';
  els.upgradeBtn.hidden = pro;

  if (pro) {
    els.planStatus.textContent = 'Pro plan — thank you.';
    els.freeLimit.textContent = 'Unlimited sessions.';
  } else {
    els.planStatus.textContent = 'Free plan.';
    const sessions = await getSessions();
    const left = remainingFreeSlots(sessions.length, license);
    els.freeLimit.textContent = `Free tier limit: ${FREE_SESSION_LIMIT} sessions (${left} left). Existing sessions are never deleted.`;
  }

  if (inGrace(license)) {
    els.graceNote.hidden = false;
    els.graceNote.textContent =
      'Offline grace active: your Pro access stays valid while we cannot reach the billing server.';
  } else {
    els.graceNote.hidden = true;
  }
}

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

async function init() {
  const prefs = await getPrefs();
  applyTheme(prefs.theme);
  els.theme.value = prefs.theme;

  const license = await getCachedLicense();
  await renderPlan(license);

  els.theme.addEventListener('change', async () => {
    const theme = els.theme.value;
    applyTheme(theme);
    await setPrefs({ theme });
    showStatus('Theme saved.');
  });

  els.upgradeBtn.addEventListener('click', () => {
    // TODO(monetization): wire ExtensionPay — extpay.openPaymentPage().
    showStatus('Checkout is not available in this early build yet.');
  });

  els.exportBtn.addEventListener('click', async () => {
    triggerDownload('mooru-backup.json', await exportData());
    showStatus('Backup exported.');
  });
  els.importBtn.addEventListener('click', () => els.importFile.click());
  els.importFile.addEventListener('change', async () => {
    const file = els.importFile.files[0];
    if (!file) return;
    try {
      const { total, added } = await importData(await file.text());
      showStatus(
        `Imported. ${added} new ${added === 1 ? 'session' : 'sessions'} added (${total} total).`
      );
      // Refresh the plan card so the free-slots count reflects the import
      // instead of showing a stale pre-import number until the page reloads.
      await renderPlan(await getCachedLicense());
    } catch (e) {
      showStatus('Import failed — file unreadable. Your sessions are untouched.');
      console.error('Mooru import failed:', e);
    } finally {
      els.importFile.value = '';
    }
  });

  // Background refresh; never downgrades on failure.
  refreshLicense(freeProvider)
    .then((lic) => renderPlan(lic))
    .catch(() => {});
}

init();
