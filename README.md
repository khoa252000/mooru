# Mooru — Tab & Session Manager

Save all your open tabs in one click and restore them anytime. Mooru is a
Chrome extension (Manifest V3) built **reliability-first**, around a single
promise: **never lose a tab.**

Most tab managers eventually let users down — they crash, drop saved tabs after
an update, or quietly change their pricing once you depend on them. Mooru is
built so the tabs you save are still there tomorrow, next week, and after every
update.

## Features

- **One-click save** — capture every open tab in the current window into a
  named session (or use the keyboard shortcut `Ctrl+Shift+S` / `⌘⇧S`).
- **Instant restore** — bring back a whole session in a new window in seconds.
- **Search** across every tab and session you have ever saved.
- **Rename & organize** sessions so you can always find them.
- **Delete with Undo** — nothing is ever lost by accident.
- **Export / import backups** — your data is always yours, in plain JSON.
  Import **merges** by id and never overwrites existing sessions.
- **Fast at scale** — stays snappy with thousands of saved tabs.
- **Options page** — plan status, theme (system / light / dark), and
  backup controls.

## Install

**From the Chrome Web Store:** [Mooru: Tab & Session Manager](https://chromewebstore.google.com/detail/mooru-tab-session-manager/lgechmbbmhkfpmcmnfmphcbnokcmfecd)

**Load unpacked (development / manual install):**

1. Open `chrome://extensions` and enable **Developer mode**.
2. Click **Load unpacked** and select this `mooru/` folder.
3. Open some tabs, click the Mooru icon, and choose **Save all tabs**.
4. After changing code, click the **reload** icon on the extension card.

No build step and no dependencies — load the folder as-is.

## Permissions

Mooru requests the minimum permissions it needs and nothing more:

| Permission | Why |
|---|---|
| `tabs` | Read the URLs/titles of open tabs to save them, and open them to restore. |
| `storage` | Persist saved sessions and preferences locally. |
| `alarms` | Reliably clear the toolbar badge after a save, surviving MV3 service-worker eviction. Collects no data. |

## Privacy

Everything stays on your device. Mooru does not track you, show ads, or send
your data anywhere. See the full [privacy policy](docs/PRIVACY.md).

## Free vs Pro

- **Free, forever:** save, restore, search, rename, and local JSON backups —
  everything you need for everyday use.
- **Pro (coming soon):** cloud sync across devices, unlimited sessions, and
  automatic backups. Not available yet; the free version is fully usable on its
  own today.

## Tech & constraints

- **Vanilla JavaScript + ES modules.** No frameworks, no build step, no runtime
  dependencies.
- **Manifest V3** service worker.
- All persistence goes through a single storage layer
  (`src/storage/storage.js`) and stays backward-compatible — no migration ever
  drops existing sessions.

## Project structure

```
manifest.json       MV3 manifest
src/popup/          Popup UI (popup.html/.css/.js) — most logic lives here
src/options/        Options page
src/background/     Service worker (shortcuts, badge)
src/storage/        storage.js — single source of truth for all reads/writes
src/license/        Free/Pro gating (free-only mode at launch)
src/lib/            Shared helpers (save-tabs, theme)
assets/icons/       Extension icons (16/32/48/128)
privacy-site/       Hosted privacy policy + Terms of Service (static site)
store/              Chrome Web Store listing assets
docs/               Product, architecture, and process docs
test/               Dependency-free unit tests (node:test)
```

## Development

Run the test suite (no dependencies required):

```bash
npm test
```

Regenerate icons from the source artwork:

```bash
npm run icons
```

## Documentation

See [`docs/README.md`](docs/README.md) for the full documentation index (PRD,
architecture, roadmap, changelog, privacy, and more).

## License

Proprietary. Mooru is **not** open source — only the built extension is
distributed, via the Chrome Web Store. See [LICENSE](LICENSE) and
[docs/LICENSING.md](docs/LICENSING.md).
