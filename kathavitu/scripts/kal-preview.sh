#!/bin/bash
# Review video of the Kaleshwaram film: 540x960 at 15 fps from the slim public folder, rendered in chunks (each a
# fresh browser, so memory never builds up), with the film's own sound (voice when recorded, bed, effects), joined.
# Never overwrites: the name carries the version and date. Usage: kathavitu/scripts/kal-preview.sh v1
set -e
cd /d/Breeders
export TEMP=D:/render/.tmp-humans TMP=D:/render/.tmp-humans
V=${1:-v1}; D=$(date +%F); OUT=out/Kaleshwaram-preview-$V-$D.mp4; W=D:/render/kal/prev-$V
[ -e "$OUT" ] && { echo "exists: $OUT"; exit 1; }
mkdir -p $W
bash kathavitu/scripts/kal-pub.sh
SEC=$(node kathavitu/scripts/kal-cuts.js film)
N=$((SEC * 15)); echo "film $SEC s, $N frames"
STEP=240; A=0; : > $W/list.txt
while [ $A -lt $N ]; do
  B=$((A + STEP - 1)); [ $B -ge $N ] && B=$((N - 1)); R=$A-$B
  for TRY in 1 2 3; do
    [ -s "$W/$R.mp4" ] && break
    npx remotion render kathavitu/kaleshwaram/src/entry.ts KalFilm15 "$W/$R.mp4" --frames=$R --public-dir=D:/render/kal/pubslim --scale=0.5 --gl=angle --concurrency=1 --timeout=300000 --crf=24 > "$W/$R.log" 2>&1 || rm -f "$W/$R.mp4"
  done
  [ -s "$W/$R.mp4" ] || { echo "chunk $R failed"; exit 1; }
  echo "file '$W/$R.mp4'" >> $W/list.txt; echo "done $R $(date +%H:%M)"
  A=$((B + 1))
done
ffmpeg -v error -y -f concat -safe 0 -i $W/list.txt -c copy "$OUT"
ls -la "$OUT"
