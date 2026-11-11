#!/usr/bin/env bash
# Render every Article 1 look and build the frame sheet.
#   bash upsc-unique-ranger/scripts/sheet.sh [scale]     (from the repo root)
# Frames: upsc-unique-ranger/films/article-1/frames/sheet-v2/<id>.jpg; sheet: .../frames/article-1-sheet-v2.jpg
set -uo pipefail
scale="${1:-0.5}"
here="$(cd "$(dirname "$0")" && pwd)"
out="$here/../films/article-1/frames/sheet-v2"
ids=$(grep -oE '^\s+(mapLook|docLook|hallLook)\("[a-z0-9-]+"|^\s+\{ id: "[a-z0-9-]+"' "$here/../src/article-1/looks.tsx" | grep -oE '"[a-z0-9-]+"' | tr -d '"')
bash "$here/batch.sh" "$out" "$scale" $ids
rm -f "$out"/*.log
python3 -I "$here/contact.py" "$out/../article-1-sheet-v2.jpg" 6 300 $(for i in $ids; do echo "$out/$i.jpg"; done)
