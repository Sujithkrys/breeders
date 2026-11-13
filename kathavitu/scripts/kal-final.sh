#!/bin/bash
# Final Kaleshwaram film at 1080x1920 / 30 fps, rendered in chunks (each a fresh browser, so memory never builds up),
# each chunk checked for blank (washed-out) frames and re-rendered if any, joined losslessly, then the ffmpeg sound
# mix (kathavitu/scripts/kal-audio.js) added. Never overwrites: the name carries the version and date.
# Usage: kathavitu/scripts/kal-final.sh v1
cd /d/Breeders
export TEMP=D:/render/.tmp-humans TMP=D:/render/.tmp-humans
V=${1:-v1}; FPS=${FPS:-30}; COMP=KalFilm; [ "$FPS" = 25 ] && COMP=KalFilm25; D=$(date +%F); OUT=out/Kaleshwaram-1080p-$V-$D.mp4; W=D:/render/kal/final-$V
[ -e "$OUT" ] && { echo "exists: $OUT"; exit 1; }
mkdir -p $W
bash kathavitu/scripts/kal-pub.sh
node kathavitu/scripts/kal-audio.js || exit 1
N=$(( $(node kathavitu/scripts/kal-cuts.js film) * FPS )); echo "frames $N at $FPS fps"
STEP=$((FPS * 8)); A=0; : > $W/list.txt
while [ $A -lt $N ]; do
  B=$((A + STEP - 1)); [ $B -ge $N ] && B=$((N - 1)); R=$A-$B
  for TRY in 1 2 3 4; do
    if [ ! -s "$W/$R.mp4" ]; then
      npx remotion render kathavitu/kaleshwaram/src/entry.ts $COMP "$W/$R.mp4" --frames=$R --public-dir=D:/render/kal/pubslim --muted --gl=angle --concurrency=1 --timeout=400000 --crf=17 > "$W/$R.log" 2>&1 || rm -f "$W/$R.mp4"
    fi
    [ -s "$W/$R.mp4" ] || { echo "retry $R ($TRY)"; continue; }
    # a blank frame = most of the picture near white (a lost 3D context); sample 3 frames a second
    BAD=$(ffmpeg -v error -i "$W/$R.mp4" -vf "fps=3,scale=54:96,format=gray" -f rawvideo - 2>/dev/null | python -c "
import sys
d = sys.stdin.buffer.read(); n = 54 * 96; bad = 0
for i in range(len(d) // n):
    f = d[i * n:(i + 1) * n]
    if sum(1 for b in f if b > 232) > 0.62 * n: bad += 1
print(bad)")
    [ "$BAD" = "0" ] && break
    echo "blank frames in $R ($BAD), re-rendering"; mv "$W/$R.mp4" "$W/$R.bad$TRY.mp4"
  done
  [ -s "$W/$R.mp4" ] || { echo "chunk $R failed"; exit 1; }
  echo "file '$W/$R.mp4'" >> $W/list.txt; echo "done $R $(date +%H:%M)"
  A=$((B + 1))
done
ffmpeg -v error -y -f concat -safe 0 -i $W/list.txt -c copy $W/video.mp4 || exit 1
ffmpeg -v error -y -i $W/video.mp4 -i D:/render/kal/mix.m4a -c:v copy -c:a copy -shortest "$OUT" || exit 1
ls -la "$OUT"
