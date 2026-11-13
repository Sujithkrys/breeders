#!/bin/bash
# Final Polavaram film at 1080x1920 / 30 fps, rendered in chunks (each a fresh browser, so memory never builds up -
# one long run ran Chrome out of memory at frame 2147), joined losslessly, then the ffmpeg sound mix added.
# Usage: kathavitu/scripts/pol-final.sh v1
set -e
cd /d/Breeders
export TEMP=D:/render/.tmp-humans TMP=D:/render/.tmp-humans
V=${1:-v1}; D=$(date +%F); OUT=out/Polavaram-1080p-$V-$D.mp4; W=D:/render/pol/chunks
[ -e "$OUT" ] && { echo "exists: $OUT"; exit 1; }
mkdir -p $W
python -E -P -X utf8 kathavitu/scripts/pol-audio.py
for R in 0-599 600-1199 1200-1799 1800-2149 2150-2499 2500-2969; do
  [ -s "$W/$R.mp4" ] && { echo "have $R"; continue; }
  npx remotion render kathavitu/polavaram/src/entry.ts PolavaramFilm "$W/$R.mp4" --frames=$R --public-dir=D:/render/pol/pubslim --muted --gl=angle --concurrency=1 --timeout=300000 --crf=17 > "$W/$R.log" 2>&1
  echo "done $R $(date +%H:%M)"
done
( for R in 0-599 600-1199 1200-1799 1800-2149 2150-2499 2500-2969; do echo "file '$W/$R.mp4'"; done ) > $W/list.txt
ffmpeg -v error -y -f concat -safe 0 -i $W/list.txt -c copy D:/render/pol/final-video.mp4
ffmpeg -v error -y -i D:/render/pol/final-video.mp4 -i D:/render/pol/prev-audio.m4a -c:v copy -c:a aac -b:a 192k -shortest "$OUT"
ls -la "$OUT"
