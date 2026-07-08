// Tests for the storage layer — the heart of the "never lose a tab" promise.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { installChromeMock, resetChromeMock, seedLocal, readLocal } from './helpers/chrome-mock.js';

installChromeMock();
const storage = await import('../src/storage/storage.js');

const tab = (url, title = url) => ({ url, title, favIconUrl: '' });

beforeEach(() => resetChromeMock());

test('getSessions returns [] when empty', async () => {
  assert.deepEqual(await storage.getSessions(), []);
});

test('createSession captures only url/title/favIconUrl and a unique id', async () => {
  const s = storage.createSession('My session', [
    { url: 'https://a.com', title: 'A', favIconUrl: 'f', id: 99, extra: 'drop-me' },
  ]);
  assert.equal(s.name, 'My session');
  assert.ok(s.id);
  assert.equal(typeof s.createdAt, 'number');
  assert.deepEqual(s.tabs, [{ url: 'https://a.com', title: 'A', favIconUrl: 'f' }]);
});

test('addSession prepends newest-first and persists', async () => {
  await storage.addSession(storage.createSession('first', [tab('https://1.com')]));
  await storage.addSession(storage.createSession('second', [tab('https://2.com')]));
  const sessions = await storage.getSessions();
  assert.equal(sessions.length, 2);
  assert.equal(sessions[0].name, 'second');
  assert.equal(sessions[1].name, 'first');
});

test('deleteSession removes only the targeted id', async () => {
  const a = await storage.addSession(storage.createSession('a', [tab('https://a.com')]));
  const b = await storage.addSession(storage.createSession('b', [tab('https://b.com')]));
  await storage.deleteSession(a.id);
  const sessions = await storage.getSessions();
  assert.equal(sessions.length, 1);
  assert.equal(sessions[0].id, b.id);
});

test('renameSession updates name and persists; no-op for unknown id', async () => {
  const a = await storage.addSession(storage.createSession('old', [tab('https://a.com')]));
  await storage.renameSession(a.id, 'new name');
  assert.equal((await storage.getSessions())[0].name, 'new name');
  await storage.renameSession('does-not-exist', 'x'); // must not throw
  assert.equal((await storage.getSessions()).length, 1);
});

test('exportData produces a valid, versioned envelope', async () => {
  await storage.addSession(storage.createSession('a', [tab('https://a.com')]));
  const json = await storage.exportData();
  const data = JSON.parse(json);
  assert.equal(data.app, 'Mooru');
  assert.equal(typeof data.version, 'number');
  assert.equal(data.sessions.length, 1);
});

test('importData MERGES and never drops existing sessions', async () => {
  const existing = await storage.addSession(storage.createSession('existing', [tab('https://x.com')]));
  const incoming = {
    sessions: [storage.createSession('imported', [tab('https://y.com')])],
  };
  // force a stable distinct id on the incoming session
  incoming.sessions[0].id = 'incoming-1';
  const { total, added } = await storage.importData(JSON.stringify(incoming));
  const sessions = await storage.getSessions();
  const ids = sessions.map((s) => s.id);
  assert.equal(total, 2);
  assert.equal(added, 1, 'one brand-new session was added');
  assert.ok(ids.includes(existing.id), 'existing session must survive import');
  assert.ok(ids.includes('incoming-1'), 'imported session must be added');
});

test('importData reports added=0 when re-importing the same sessions', async () => {
  const a = await storage.addSession(storage.createSession('v1', [tab('https://a.com')]));
  // Re-import the very same session by id — it updates in place, adds nothing.
  const { total, added } = await storage.importData(JSON.stringify({ sessions: [a] }));
  assert.equal(total, 1);
  assert.equal(added, 0, 're-importing an existing id is an update, not an add');
});

test('importData accepts a bare array (legacy backup shape)', async () => {
  const s = storage.createSession('legacy', [tab('https://z.com')]);
  s.id = 'legacy-1';
  await storage.importData(JSON.stringify([s]));
  assert.equal((await storage.getSessions())[0].id, 'legacy-1');
});

test('importData on the same id updates in place without duplicating', async () => {
  const a = await storage.addSession(storage.createSession('v1', [tab('https://a.com')]));
  const updated = { ...a, name: 'v2' };
  await storage.importData(JSON.stringify({ sessions: [updated] }));
  const sessions = await storage.getSessions();
  assert.equal(sessions.length, 1);
  assert.equal(sessions[0].name, 'v2');
});

test('importData rejects an invalid backup', async () => {
  await assert.rejects(() => storage.importData('{"nope":true}'), /Invalid backup/);
  // Malformed JSON yields the same uniform error (wrapped, not a raw SyntaxError).
  await assert.rejects(() => storage.importData('not json'), /Invalid backup/);
});

test('importData skips malformed sessions but keeps valid ones', async () => {
  const good = storage.createSession('good', [tab('https://g.com')]);
  good.id = 'good';
  const incoming = {
    sessions: [
      good,
      { id: 'no-tabs', name: 'broken', createdAt: 1 }, // missing tabs[]
      { id: 'str-date', name: 'broken', createdAt: '2024-01-01', tabs: [] }, // string createdAt
      { name: 'no-id', createdAt: 1, tabs: [] }, // missing id
      null,
    ],
  };
  await storage.importData(JSON.stringify(incoming));
  const ids = (await storage.getSessions()).map((s) => s.id);
  assert.deepEqual(ids, ['good']); // only the fully-valid session is written
});

test('isValidSession enforces the restorable shape', () => {
  assert.equal(storage.isValidSession({ id: 'a', name: 'n', createdAt: 1, tabs: [] }), true);
  assert.equal(storage.isValidSession({ id: 'a', name: 'n', createdAt: '1', tabs: [] }), false);
  assert.equal(storage.isValidSession({ id: 'a', name: 'n', createdAt: 1 }), false);
  assert.equal(storage.isValidSession(null), false);
});

test('imported sessions are sorted newest-first by createdAt', async () => {
  const older = storage.createSession('older', [tab('https://o.com')]);
  older.id = 'older'; older.createdAt = 1000;
  const newer = storage.createSession('newer', [tab('https://n.com')]);
  newer.id = 'newer'; newer.createdAt = 2000;
  await storage.importData(JSON.stringify({ sessions: [older, newer] }));
  assert.deepEqual((await storage.getSessions()).map((s) => s.id), ['newer', 'older']);
});

test('one-time legacy migration copies tabvault_sessions to mooru_sessions', async () => {
  const legacy = [{ id: 'leg-1', name: 'legacy', createdAt: 1, tabs: [] }];
  seedLocal({ tabvault_sessions: legacy });
  const sessions = await storage.getSessions();
  assert.equal(sessions[0].id, 'leg-1');
  // and it must now be written under the new key
  assert.deepEqual(readLocal().mooru_sessions, legacy);
  // Regression guard: legacy key must be removed after migration (BUG-007).
  assert.equal(
    readLocal().tabvault_sessions,
    undefined,
    'legacy key must be deleted after migration',
  );
});

test('upsertSession re-inserts a deleted session in chronological order (undo)', async () => {
  const a = storage.createSession('a', [tab('https://a.com')]); a.id = 'a'; a.createdAt = 1000;
  const b = storage.createSession('b', [tab('https://b.com')]); b.id = 'b'; b.createdAt = 3000;
  await storage.upsertSession(a);
  await storage.upsertSession(b);
  await storage.deleteSession(a.id);
  assert.deepEqual((await storage.getSessions()).map((s) => s.id), ['b']);
  await storage.upsertSession(a); // undo
  assert.deepEqual((await storage.getSessions()).map((s) => s.id), ['b', 'a'],
    'restored session lands back in newest-first order');
});

test('upsertSession updates in place without duplicating', async () => {
  const a = storage.createSession('v1', [tab('https://a.com')]); a.id = 'a';
  await storage.upsertSession(a);
  await storage.upsertSession({ ...a, name: 'v2' });
  const sessions = await storage.getSessions();
  assert.equal(sessions.length, 1);
  assert.equal(sessions[0].name, 'v2');
});

test('new key takes precedence over legacy key', async () => {
  seedLocal({
    mooru_sessions: [{ id: 'new', name: 'n', createdAt: 2, tabs: [] }],
    tabvault_sessions: [{ id: 'old', name: 'o', createdAt: 1, tabs: [] }],
  });
  assert.equal((await storage.getSessions())[0].id, 'new');
});

test('getPrefs returns defaults when unset', async () => {
  assert.deepEqual(await storage.getPrefs(), { theme: 'system' });
});

test('setPrefs merges and persists without touching sessions', async () => {
  seedLocal({ mooru_sessions: [{ id: 'a', name: 'A', createdAt: 1, tabs: [] }] });
  await storage.setPrefs({ theme: 'dark' });
  assert.equal((await storage.getPrefs()).theme, 'dark');
  // Sessions untouched by a prefs write.
  assert.equal((await storage.getSessions()).length, 1);
  // Prefs live under their own key, never mixed into session data.
  assert.deepEqual(readLocal().mooru_prefs, { theme: 'dark' });
});

test('getLicenseCache / setLicenseCache round-trip', async () => {
  assert.equal(await storage.getLicenseCache(), null); // unset → null
  const license = { plan: 'pro', paidUntil: 123, checkedAt: 456 };
  await storage.setLicenseCache(license);
  assert.deepEqual(await storage.getLicenseCache(), license);
});

test('setLicenseCache writes its own key and never touches sessions or prefs', async () => {
  seedLocal({
    mooru_sessions: [{ id: 'a', name: 'A', createdAt: 1, tabs: [] }],
    mooru_prefs: { theme: 'dark' },
  });
  await storage.setLicenseCache({ plan: 'pro' });
  // License lives under its own key.
  assert.deepEqual(readLocal().mooru_license, { plan: 'pro' });
  // Sessions and prefs are untouched by a license write.
  assert.equal((await storage.getSessions()).length, 1);
  assert.deepEqual(readLocal().mooru_prefs, { theme: 'dark' });
});
