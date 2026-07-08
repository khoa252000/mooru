import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  installChromeMock,
  resetChromeMock,
  setTabs,
  getCreatedTabs,
  getRemovedTabIds,
  readLocal,
} from './helpers/chrome-mock.js';

installChromeMock();

const { saveCurrentWindow, closeTabs, SaveResult } = await import('../src/lib/save-tabs.js');
const { getSessions } = await import('../src/storage/storage.js');
const { FREE_SESSION_LIMIT, FREE_ONLY_MODE } = await import('../src/license/license.js');

beforeEach(() => resetChromeMock());

test('saveCurrentWindow: filters non-savable tabs and saves a session', async () => {
  setTabs([
    { id: 1, url: 'https://a.com', title: 'A' },
    { id: 2, url: 'chrome://settings', title: 'Settings' },
    { id: 3, url: 'https://b.com', title: 'B' },
  ]);
  const { result, session } = await saveCurrentWindow();
  assert.equal(result, SaveResult.SAVED);
  assert.equal(session.tabs.length, 2);
  assert.deepEqual(
    session.tabs.map((t) => t.url),
    ['https://a.com', 'https://b.com']
  );
  const sessions = await getSessions();
  assert.equal(sessions.length, 1);
});

test('saveCurrentWindow: nothing savable returns NOTHING_TO_SAVE and saves nothing', async () => {
  setTabs([{ id: 1, url: 'chrome://newtab', title: 'New' }]);
  const { result, session } = await saveCurrentWindow();
  assert.equal(result, SaveResult.NOTHING_TO_SAVE);
  assert.equal(session, null);
  assert.equal((await getSessions()).length, 0);
});

test('saveCurrentWindow: at the free limit returns LIMIT_REACHED and saves nothing (Pro-era gating, when FREE_ONLY_MODE is off)', { skip: FREE_ONLY_MODE }, async () => {
  // Seed the storage with exactly FREE_SESSION_LIMIT sessions.
  const seeded = Array.from({ length: FREE_SESSION_LIMIT }, (_, i) => ({
    id: `s${i}`,
    name: `S${i}`,
    createdAt: i,
    tabs: [],
  }));
  globalThis.chrome.storage.local.__backing.data.mooru_sessions = seeded;

  setTabs([{ id: 1, url: 'https://a.com', title: 'A' }]);
  const before = (await getSessions()).length;
  const { result, savable } = await saveCurrentWindow();
  assert.equal(result, SaveResult.LIMIT_REACHED);
  assert.equal(savable.length, 1, 'still reports what would have been saved');
  // Data-safe: existing sessions untouched, nothing added.
  assert.equal((await getSessions()).length, before);
});

test('saveCurrentWindow: free-only mode saves past the old free limit without blocking', { skip: !FREE_ONLY_MODE }, async () => {
  // Seed MORE than the old cap, then prove another save still succeeds.
  const seeded = Array.from({ length: FREE_SESSION_LIMIT + 3 }, (_, i) => ({
    id: `s${i}`,
    name: `S${i}`,
    createdAt: i,
    tabs: [],
  }));
  globalThis.chrome.storage.local.__backing.data.mooru_sessions = seeded;

  setTabs([{ id: 1, url: 'https://a.com', title: 'A' }]);
  const before = (await getSessions()).length;
  const { result, session } = await saveCurrentWindow();
  assert.equal(result, SaveResult.SAVED, 'never LIMIT_REACHED in free-only mode');
  assert.equal(session.tabs.length, 1);
  assert.equal((await getSessions()).length, before + 1, 'the new session is persisted');
});

test('closeTabs: opens a blank tab first, then removes the saved tabs', async () => {
  await closeTabs([{ id: 11 }, { id: 12 }]);
  assert.equal(getCreatedTabs().length, 1, 'a blank tab is created so the window survives');
  assert.deepEqual(getRemovedTabIds(), [11, 12]);
});

test('closeTabs: creates the blank tab in the same window as the closed tabs', async () => {
  await closeTabs([{ id: 11, windowId: 7 }, { id: 12, windowId: 7 }]);
  const created = getCreatedTabs();
  assert.equal(created.length, 1);
  assert.equal(created[0].windowId, 7, 'blank tab is pinned to the source window');
});

test('closeTabs: no-op when there are no tabs to close', async () => {
  await closeTabs([]);
  assert.equal(getCreatedTabs().length, 0);
  assert.deepEqual(getRemovedTabIds(), []);
});

test('saveCurrentWindow then closeTabs does not write into session storage state', async () => {
  setTabs([{ id: 5, url: 'https://x.com', title: 'X' }]);
  const { savable } = await saveCurrentWindow();
  await closeTabs(savable);
  // Session persisted; one blank tab created; saved tab removed.
  assert.equal(readLocal().mooru_sessions.length, 1);
  assert.deepEqual(getRemovedTabIds(), [5]);
});
