// Minimal in-memory mock of the chrome.* APIs Mooru uses.
// Lets us unit-test storage/license logic under Node with no browser, no deps.
// Install via installChromeMock(); reset between tests with resetChromeMock().

let store = {};
let session = {};

function makeArea(backing) {
  return {
    async get(keys) {
      if (keys == null) return { ...backing.data };
      const list = Array.isArray(keys) ? keys : [keys];
      const out = {};
      for (const k of list) if (k in backing.data) out[k] = backing.data[k];
      return out;
    },
    async set(obj) {
      Object.assign(backing.data, structuredClone(obj));
    },
    async remove(keys) {
      const list = Array.isArray(keys) ? keys : [keys];
      for (const k of list) delete backing.data[k];
    },
    async clear() {
      backing.data = {};
    },
  };
}

// Mutable tab fixtures for testing save-tabs.js. Tests set these via setTabs().
let tabs = [];
let createdTabs = [];
let removedTabIds = [];

export function setTabs(list) {
  tabs = list.map((t) => ({ ...t }));
}
export function getCreatedTabs() {
  return createdTabs;
}
export function getRemovedTabIds() {
  return removedTabIds;
}

export function installChromeMock() {
  const localBacking = { data: store };
  const sessionBacking = { data: session };
  globalThis.chrome = {
    storage: {
      local: makeArea(localBacking),
      session: makeArea(sessionBacking),
    },
    tabs: {
      async query() {
        return tabs.map((t) => ({ ...t }));
      },
      async create(props) {
        createdTabs.push(props || {});
        return { id: 9000 + createdTabs.length, ...props };
      },
      async remove(ids) {
        const list = Array.isArray(ids) ? ids : [ids];
        removedTabIds.push(...list);
      },
    },
    runtime: {
      onInstalled: { addListener() {} },
      lastError: null,
    },
  };
  // keep references so reset can swap them
  globalThis.chrome.storage.local.__backing = localBacking;
  globalThis.chrome.storage.session.__backing = sessionBacking;
  return globalThis.chrome;
}

export function resetChromeMock() {
  store = {};
  session = {};
  tabs = [];
  createdTabs = [];
  removedTabIds = [];
  if (globalThis.chrome?.storage) {
    globalThis.chrome.storage.local.__backing.data = store;
    globalThis.chrome.storage.session.__backing.data = session;
  }
}

// Seed the local area directly (bypassing the storage layer) — used to simulate
// pre-existing / legacy data in tests.
export function seedLocal(obj) {
  Object.assign(globalThis.chrome.storage.local.__backing.data, structuredClone(obj));
}

export function readLocal() {
  return { ...globalThis.chrome.storage.local.__backing.data };
}
