#!/usr/bin/env bash
# Render several stills: bash upsc-unique-ranger/scripts/batch.sh <outdir> <scale> <id> [id...]
set -uo pipefail
out="$1"; scale="$2"; shift 2; mkdir -p "$out"
for id in "$@"; do
  if bash "$(dirname "$0")/still.sh" "A1-$id" "$out/$id.jpg" "$scale" > "$out/$id.log" 2>&1; then echo "ok  $id"; else echo "ERR $id"; tail -5 "$out/$id.log"; fi
done
