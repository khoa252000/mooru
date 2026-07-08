// Mooru storage layer — reliability-first.
// All reads/writes go through here. Data is always recoverable via exportData(),
// and importData() MERGES (never overwrites) so a restore can't destroy sessions.

const STORAGE_KEY = 'mooru_sessions';
const LEGACY_KEY = 'tabvault_sessions'; // pre-rename key — migrated once so existing data is never lost
const PREFS_KEY = 'mooru_prefs';
const LICENSE_KEY = 'mooru_license'; // owned by license.js only — its own key, never mixed with sessions

// User preferences (UI only — never affects saved sessions). Kept in its own key
// so it can never collide with or risk session data.
const DEFAULT_PREFS = Object.freeze({ theme: 'system' }); // 'system' | 'light' | 'dark'

export async function getPrefs() {
  const r = await chrome.storage.local.get([PREFS_KEY]);
  return { ...DEFAULT_PREFS, ...(r[PREFS_KEY] || {}) };
}

export async function setPrefs(patch) {
  const next = { ...(await getPrefs()), ...patch };
  await chrome.storage.local.set({ [PREFS_KEY]: next });
  return next;
}

// License cache lives under its own key, managed solely by license.js. Routed
// through here so chrome.storage is touched in exactly ONE place (the "single
// door" invariant). The shape is opaque to storage.js; license.js owns it.
export async function getLicenseCache() {
  const r = await chrome.storage.local.get([LICENSE_KEY]);
  return r[LICENSE_KEY] || null;
}

export async function setLicenseCache(license) {
  await chrome.storage.local.set({ [LICENSE_KEY]: license });
  return license;
}

// A session is valid only if it has the minimum restorable shape. Used to filter
// imports so a malformed third-party/backup entry can never pollute storage,
// crash the popup renderer, or corrupt the createdAt sort (NaN). Strict on types.
export function isValidSession(s) {
  return (
    !!s &&
    typeof s.id === 'string' &&
    s.id.length > 0 &&
    typeof s.name === 'string' &&
    typeof s.createdAt === 'number' &&
    Array.isArray(s.tabs)
  );
}

export async function getSessions() {
  const result = await chrome.storage.local.get([STORAGE_KEY, LEGACY_KEY]);
  if (Array.isArray(result[STORAGE_KEY])) return result[STORAGE_KEY];
  // One-time migration from the old key — never lose existing data.
  if (Array.isArray(result[LEGACY_KEY])) {
    await chrome.storage.local.set({ [STORAGE_KEY]: result[LEGACY_KEY] });
    // Remove the legacy key now that data lives under the new key — avoids
    // double storage usage and confusing duplicate state. Order matters: the
    // copy above is awaited first, so a failure here never loses data.
    await chrome.storage.local.remove(LEGACY_KEY);
    return result[LEGACY_KEY];
  }
  return [];
}

async function writeSessions(sessions) {
  await chrome.storage.local.set({ [STORAGE_KEY]: sessions });
}

export function createSession(name, tabs) {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name,
    createdAt: Date.now(),
    tabs: tabs.map((t) => ({ url: t.url, title: t.title, favIconUrl: t.favIconUrl })),
  };
}

export async function addSession(session) {
  const sessions = await getSessions();
  sessions.unshift(session);
  await writeSessions(sessions);
  return session;
}

// Re-insert (or update) a session, keeping the list sorted newest-first by
// createdAt. Used by "undo delete" so a restored session lands back in its
// original chronological position — never lost, never out of order.
export async function upsertSession(session) {
  const sessions = await getSessions();
  const byId = new Map(sessions.map((s) => [s.id, s]));
  byId.set(session.id, session);
  const merged = Array.from(byId.values()).sort((a, b) => b.createdAt - a.createdAt);
  await writeSessions(merged);
  return merged;
}

export async function deleteSession(id) {
  const sessions = await getSessions();
  await writeSessions(sessions.filter((s) => s.id !== id));
}

export async function renameSession(id, name) {
  const sessions = await getSessions();
  const s = sessions.find((x) => x.id === id);
  if (s) s.name = name;
  await writeSessions(sessions);
}

export async function exportData() {
  const sessions = await getSessions();
  return JSON.stringify(
    { app: 'Mooru', version: 1, exportedAt: Date.now(), sessions },
    null,
    2
  );
}

// Merge imported sessions with existing (keyed by id) so importing a backup
// never deletes current data — core to the "never lose a tab" promise.
// Returns { total, added }: `total` is the session count after the merge,
// `added` is how many were brand-new (not updates of an existing id).
export async function importData(json) {
  // Wrap JSON.parse so malformed text yields our uniform 'Invalid backup file'
  // error instead of a raw SyntaxError — keeps the UI message and tests stable.
  let data;
  try {
    data = JSON.parse(json);
  } catch {
    throw new Error('Invalid backup file');
  }
  const incoming = Array.isArray(data) ? data : data.sessions;
  if (!Array.isArray(incoming)) throw new Error('Invalid backup file');
  const existing = await getSessions();
  const byId = new Map(existing.map((s) => [s.id, s]));
  // Only merge entries with the full restorable shape. A malformed entry
  // (missing tabs/name, or a string/NaN createdAt) is skipped so it can never
  // pollute storage, crash the renderer, or corrupt the createdAt sort (NaN).
  // Track how many were brand-new (not already present by id) vs. updates so
  // the UI can report "X new added (Y total)" instead of just a total (BUG-042).
  let added = 0;
  for (const s of incoming) {
    if (!isValidSession(s)) continue;
    if (!byId.has(s.id)) added++;
    byId.set(s.id, s);
  }
  const merged = Array.from(byId.values()).sort((a, b) => b.createdAt - a.createdAt);
  await writeSessions(merged);
  // Returns an object (not a bare count) — callers destructure { total, added }.
  return { total: merged.length, added };
}
