#!/usr/bin/env bash
# Render one still of a UPSC Unique Ranger composition.
#   bash upsc-unique-ranger/scripts/still.sh <CompositionId> <out.jpg> [scale]
# Run from the repo root. Uses software WebGL (works in the cloud container; on a laptop with a GPU you can drop --gl).
set -euo pipefail
id="$1"; out="$2"; scale="${3:-1}"
browser=""
for b in /opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell; do [ -x "$b" ] && browser="--browser-executable=$b"; done
npx remotion still upsc-unique-ranger/src/index.ts "$id" "$out" \
  --public-dir upsc-unique-ranger/public --gl=swangle --scale="$scale" \
  --image-format=jpeg --jpeg-quality=92 --timeout=600000 $browser
