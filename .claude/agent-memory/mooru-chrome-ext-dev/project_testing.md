---
name: project-testing
description: Mooru's dependency-free test harness and chrome mock
metadata:
  type: project
---

Tests use Node's built-in `node:test` — NO test dependencies shipped. Run `npm test`
(= `node --test "test/**/*.test.js"`). As of v0.2.0: 47 tests pass.

- `test/helpers/chrome-mock.js` — in-memory chrome mock. installChromeMock/resetChromeMock,
  seedLocal/readLocal for storage; setTabs/getCreatedTabs/getRemovedTabIds for chrome.tabs
  (added in v0.2 to test save-tabs.js). Mocks chrome.storage.local/session, runtime, tabs.
- Test files: storage.test.js, license.test.js, view-helpers.test.js, save-tabs.test.js.
- Pattern: `installChromeMock()` at top, then `await import(...)` the module under test,
  then `beforeEach(() => resetChromeMock())`. Modules only touch `chrome` inside functions,
  so import order is safe.

**How to apply:** extract non-trivial pure logic into testable modules; DOM-heavy popup
code is not unit-tested directly. Keep tests dependency-free.
