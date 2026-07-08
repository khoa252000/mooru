#!/usr/bin/env bash
# Render Mooru store screenshots to exact 1280x800 PNGs using headless Chrome.
# Usage:
#   ./render.sh          # render all 5 shots that have a shot-N.png capture
#   ./render.sh 1 3      # render only shots 1 and 3
#
# Prereqs: place your popup captures as shot-1.png .. shot-5.png in this folder
# (see README.md for how to capture the popup cleanly).

set -euo pipefail
cd "$(dirname "$0")"

CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
[ -x "$CHROME" ] || { echo "Chrome not found at: $CHROME (override with CHROME=...)"; exit 1; }

shots=("$@")
[ ${#shots[@]} -eq 0 ] && shots=(1 2 3 4 5)

for n in "${shots[@]}"; do
  out="store-shot-$n.png"
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars \
    --force-device-scale-factor=1 --window-size=1280,800 \
    --screenshot="$out" "file://$PWD/frame.html?shot=$n" >/dev/null 2>&1
  # Verify exact dimensions when `sips` is available (macOS).
  if command -v sips >/dev/null 2>&1; then
    dims=$(sips -g pixelWidth -g pixelHeight "$out" | awk '/pixel/{printf "%s ", $2}')
    echo "rendered $out  (${dims}px)"
  else
    echo "rendered $out"
  fi
done
