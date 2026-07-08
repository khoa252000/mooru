// Tests for license/gating logic. CRITICAL: gating must be data-safe —
// it reports booleans only and never touches saved sessions.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { installChromeMock, resetChromeMock, readLocal } from './helpers/chrome-mock.js';

installChromeMock();
const L = await import('../src/license/license.js');

const NOW = 1_000_000_000_000;
const free = { plan: 'free', paid: false, lastPaidAt: 0, checkedAt: NOW };
const paid = { plan: 'pro', paid: true, lastPaidAt: NOW, checkedAt: NOW };

beforeEach(() => resetChromeMock());

test('isPro: paid is pro, free is not', () => {
  assert.equal(L.isPro(paid, NOW), true);
  assert.equal(L.isPro(free, NOW), false);
  assert.equal(L.isPro(null, NOW), false);
});

test('isPro: offline grace keeps a lapsed-but-recent payer as Pro', () => {
  const lapsed = { plan: 'pro', paid: false, lastPaidAt: NOW, checkedAt: NOW };
  assert.equal(L.isPro(lapsed, NOW + L.GRACE_MS - 1), true, 'within grace → Pro');
  assert.equal(L.isPro(lapsed, NOW + L.GRACE_MS + 1), false, 'past grace → free');
  assert.equal(L.inGrace(lapsed, NOW + 1), true);
});

test('featureEnabled gates Pro features but allows free ones', () => {
  assert.equal(L.featureEnabled('cloud_sync', free, NOW), false);
  assert.equal(L.featureEnabled('cloud_sync', paid, NOW), true);
  assert.equal(L.featureEnabled('anything_free', free, NOW), true);
});

test('canSaveMore: free is capped, Pro is unlimited (when FREE_ONLY_MODE is off)', () => {
  // Pro is always unlimited regardless of the launch flag.
  assert.equal(L.canSaveMore(99999, paid, NOW), true);
  if (L.FREE_ONLY_MODE) {
    // Free-only launch: the cap is lifted — free users are never blocked.
    assert.equal(L.canSaveMore(L.FREE_SESSION_LIMIT, free, NOW), true);
    assert.equal(L.canSaveMore(99999, free, NOW), true);
  } else {
    // Pro era: the free cap applies again.
    assert.equal(L.canSaveMore(L.FREE_SESSION_LIMIT - 1, free, NOW), true);
    assert.equal(L.canSaveMore(L.FREE_SESSION_LIMIT, free, NOW), false);
  }
});

test('remainingFreeSlots counts down and never goes negative (when FREE_ONLY_MODE is off)', () => {
  assert.equal(L.remainingFreeSlots(10, paid, NOW), Infinity);
  if (L.FREE_ONLY_MODE) {
    // Free-only launch: unlimited for everyone.
    assert.equal(L.remainingFreeSlots(0, free, NOW), Infinity);
    assert.equal(L.remainingFreeSlots(99999, free, NOW), Infinity);
  } else {
    assert.equal(L.remainingFreeSlots(0, free, NOW), L.FREE_SESSION_LIMIT);
    assert.equal(L.remainingFreeSlots(L.FREE_SESSION_LIMIT + 5, free, NOW), 0);
  }
});

test('normalize maps provider output to the cached shape', () => {
  assert.deepEqual(L.normalize({ paid: true }, NOW), {
    plan: 'pro', paid: true, lastPaidAt: NOW, checkedAt: NOW,
  });
  assert.deepEqual(L.normalize({ paid: false }, NOW), {
    plan: 'free', paid: false, lastPaidAt: 0, checkedAt: NOW,
  });
});

test('refreshLicense persists a paid status', async () => {
  const provider = { async fetchStatus() { return { paid: true }; } };
  const out = await L.refreshLicense(provider, NOW);
  assert.equal(out.paid, true);
  assert.equal(readLocal().mooru_license.plan, 'pro');
});

test('refreshLicense keeps cache on provider failure (offline grace preserved)', async () => {
  // seed a recently-paid cache
  await L.refreshLicense({ async fetchStatus() { return { paid: true }; } }, NOW);
  const flaky = { async fetchStatus() { throw new Error('network down'); } };
  const out = await L.refreshLicense(flaky, NOW + 1000);
  assert.equal(out.paid, true, 'must not downgrade on a failed check');
});

test('refreshLicense preserves lastPaidAt when provider reports unpaid', async () => {
  await L.refreshLicense({ async fetchStatus() { return { paid: true }; } }, NOW);
  const out = await L.refreshLicense({ async fetchStatus() { return { paid: false }; } }, NOW + 1000);
  assert.equal(out.paid, false);
  assert.equal(out.lastPaidAt, NOW, 'lastPaidAt retained so grace can apply');
  assert.equal(L.isPro(out, NOW + 1000), true, 'still in grace right after cancel');
});

test('freeProvider defaults everyone to free', async () => {
  assert.deepEqual(await L.freeProvider.fetchStatus(), { paid: false });
});

test('getCachedLicense returns a free default when nothing stored', async () => {
  assert.equal((await L.getCachedLicense()).plan, 'free');
});
