# Store screenshots — production kit

Goal: 5 professional Chrome Web Store screenshots at **exactly 1280×800 px**, all
in one consistent branded style. The popup alone (~380 px wide) looks lost on a
1280×800 canvas, so each screenshot places the popup capture inside a branded
marketing frame with a one-line caption.

## Files

- `frame.html` — the 1280×800 marketing frame (brand gradient + caption + popup slot). Captions for all 5 shots are defined in the `SHOTS` object inside it.
- `render.sh` — renders `frame.html` to exact-size PNGs with headless Chrome.
- Your captures go here as `shot-1.png` … `shot-5.png`.
- Output: `store-shot-1.png` … `store-shot-5.png` (upload these to the store).

## The 5 shots (map to captions in `frame.html`)

| # | Feature to capture in the popup | Caption |
|---|---|---|
| 1 | Session list + Save button (hero) | Save every open tab in one click |
| 2 | Restoring a session | Restore your whole workspace instantly |
| 3 | Search box with a query + filtered results | Find any tab you've ever saved |
| 4 | Delete confirm / Undo toast | Delete safely — undo anytime |
| 5 | Options page export/import (or the session list) | Your tabs, always yours |

## Step 1 — Populate the popup with realistic data

Don't hand-save messy tabs. Import the demo backup instead:

1. `python3 tools/make_demo.py` (from the repo root) — regenerates `store/demo-backup.json` with fresh timestamps so relative labels read "5 minutes ago", "yesterday", etc.
2. Load the extension unpacked, open the popup → **Options / Import** → choose `store/demo-backup.json`.
   - Import **merges**, so it won't touch any sessions you already have. To capture a clean list, use a fresh Chrome profile or temporarily rename your own sessions.

## Step 2 — Capture the popup cleanly (macOS)

For each shot, set the popup to the right state (search typed, delete confirming, etc.), then:

- Press **⌘⇧4**, then **Space** → the cursor becomes a camera.
- **Hold Option** and click the popup window → captures the window **without** the macOS drop shadow (the frame adds its own shadow — avoid doubling it).
- Save the file into this folder as `shot-1.png` … `shot-5.png`.

Tip: capture on a Retina display for crisp 2× pixels; the frame scales it down cleanly.

## Step 3 — Render the framed screenshots

```bash
cd store/screenshots
./render.sh            # all shots that have a shot-N.png
./render.sh 1 3        # or just specific ones
```

Each output is verified to be exactly 1280×800. Upload `store-shot-*.png` to the
Chrome Web Store listing (shot 1 first — it's shown largest).

## Editing captions

Open `frame.html` and edit the `SHOTS` object. You can also override per render
without editing the file:

```bash
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
"$CHROME" --headless=new --disable-gpu --window-size=1280,800 \
  --screenshot=store-shot-1.png \
  "file://$PWD/frame.html?shot=1&title=Your%20headline&sub=Your%20subtitle"
```

## Notes

- Format: PNG, exactly 1280×800 — the store's preferred size.
- No external dependencies: system fonts + headless Chrome only (same toolchain the project already uses).
- Keep captions short and benefit-led; the store crops thumbnails aggressively.
