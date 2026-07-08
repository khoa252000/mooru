// Mooru licensing — free vs Pro gating.
//
// HARD RULES (see docs/LICENSING.md §2 — tied to the core promise):
//   1. A license check NEVER deletes, hides, or risks saved sessions. It only
//      reports booleans; the UI locks *features*, never data.
//   2. Offline grace: a cached paid status stays valid for GRACE_MS so a network
//      blip or provider outage never locks out a paying user.
//   3. Downgrade/cancel locks Pro features at period end — data stays exportable.
//
// The actual payment provider (ExtensionPay/Stripe or a Merchant of Record) is
// injected via a small adapter, so this module is fully unit-testable and the
// extension ships with NO third-party dependency until that adapter is wired.

// All chrome.storage access goes through storage.js (the "single door" rule),
// even for the license key — license.js never touches chrome.storage directly.
import { getLicenseCache, setLicenseCache } from '../storage/storage.js';

export const FREE_SESSION_LIMIT = 50;
export const GRACE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

// --- Free-only launch toggle -----------------------------------------------
//
// FREE_ONLY_MODE is the single switch for the initial "free-only" launch:
// Pro is announced as "coming soon" but billing (ExtensionPay) is NOT wired
// yet, so we must NOT cap saves or show a buy-now paywall that dead-ends.
//
// While true:
//   - the free session cap is lifted (saving is effectively unlimited),
//   - canSaveMore() never blocks and remainingFreeSlots() reports Infinity,
//   - callers therefore never hit LIMIT_REACHED and never open the buy paywall,
//   - the UI shows an honest "Pro is coming soon" message instead of checkout.
//
// To re-enable Pro later (cloud sync / unlimited / auto-backup behind billing):
// flip this to `false` and wire `freeProvider` to the ExtensionPay adapter.
// All the original gating logic below is preserved and takes effect again as-is.
export const FREE_ONLY_MODE = true;

// Capabilities that require Pro.
export const PRO_FEATURES = Object.freeze(['cloud_sync', 'unlimited_sessions', 'auto_backup']);

const FREE = Object.freeze({ plan: 'free', paid: false, lastPaidAt: 0, checkedAt: 0 });

// --- Pure logic (no storage / no clock side effects) -----------------------

// Decide whether a cached license counts as Pro *right now*.
// `now` is injected so this is deterministic and testable.
export function isPro(license, now = Date.now()) {
  if (!license) return false;
  if (license.paid) return true;
  // Offline grace: was paid recently → keep Pro until the grace window lapses.
  if (license.lastPaidAt && now - license.lastPaidAt < GRACE_MS) return true;
  return false;
}

export function inGrace(license, now = Date.now()) {
  return !!license && !license.paid && isPro(license, now);
}

export function featureEnabled(name, license, now = Date.now()) {
  if (!PRO_FEATURES.includes(name)) return true; // free feature
  return isPro(license, now);
}

// Free tier caps the number of *new* sessions you can create. Existing sessions
// over the cap are never deleted or hidden — only further saves are gated.
export function canSaveMore(sessionCount, license, now = Date.now()) {
  if (FREE_ONLY_MODE) return true; // free-only launch: never cap saves
  if (isPro(license, now)) return true;
  return sessionCount < FREE_SESSION_LIMIT;
}

export function remainingFreeSlots(sessionCount, license, now = Date.now()) {
  if (FREE_ONLY_MODE) return Infinity; // free-only launch: unlimited
  if (isPro(license, now)) return Infinity;
  return Math.max(0, FREE_SESSION_LIMIT - sessionCount);
}

// Normalise whatever the provider returns into our cached shape.
export function normalize(raw, now = Date.now()) {
  const paid = !!(raw && raw.paid);
  return {
    plan: paid ? 'pro' : 'free',
    paid,
    lastPaidAt: paid ? now : raw?.lastPaidAt || 0,
    checkedAt: now,
  };
}

// --- Storage-backed cache --------------------------------------------------

export async function getCachedLicense() {
  const cached = await getLicenseCache();
  return cached || { ...FREE };
}

async function writeLicense(license) {
  await setLicenseCache(license);
  return license;
}

// Refresh from the payment provider, merging with the cache so a failed/empty
// fetch NEVER downgrades a recently-paid user (offline grace preserved).
export async function refreshLicense(provider, now = Date.now()) {
  const cached = await getCachedLicense();
  let raw;
  try {
    raw = await provider.fetchStatus();
  } catch {
    // Network/provider failure → keep the cached status untouched (data-safe).
    return cached;
  }
  const next = normalize(raw, now);
  // Preserve the most recent known paid timestamp for grace calculations.
  if (!next.paid && cached.lastPaidAt) next.lastPaidAt = cached.lastPaidAt;
  return writeLicense(next);
}

// Default provider: free. Replace with the ExtensionPay adapter to enable Pro.
// TODO(monetization): wire ExtensionPay — `extpay.getUser()` → { paid: user.paid }.
// Requires an ExtensionPay account + extension id; until then everyone is free,
// which is the safe default (no data locked, nothing broken).
export const freeProvider = {
  async fetchStatus() {
    return { paid: false };
  },
};
