#!/bin/bash
# Review video of the Vizag Steel film: 540x960 at 15 fps from the slim public folder, rendered in chunks (each a
# fresh browser, so memory never builds up), joined, with the ffmpeg sound mix. Never overwrites: the name carries
# the version and date. Usage: kathavitu/scripts/steel-preview.sh v1
set -e
cd /d/Breeders
export TEMP=D:/render/.tmp-humans TMP=D:/render/.tmp-humans
V=${1:-v1}; D=$(date +%F); OUT=out/VizagSteel-preview-$V-$D.mp4; W=D:/render/steel/prev-$V
[ -e "$OUT" ] && { echo "exists: $OUT"; exit 1; }
mkdir -p $W
bash kathavitu/scripts/steel-pub.sh
python -E -P -X utf8 kathavitu/scripts/steel-audio.py
N=$(python -c "import json;print(json.load(open('D:/render/steel/vo/timing.json'))['total']*15)")
STEP=240; A=0; : > $W/list.txt
while [ $A -lt $N ]; do
  B=$((A + STEP - 1)); [ $B -ge $N ] && B=$((N - 1)); R=$A-$B
  for TRY in 1 2 3; do
    [ -s "$W/$R.mp4" ] && break
    npx remotion render kathavitu/steel/src/entry.ts SteelFilm15 "$W/$R.mp4" --frames=$R --public-dir=D:/render/steel/pubslim --scale=0.5 --muted --gl=angle --concurrency=1 --timeout=300000 --crf=24 > "$W/$R.log" 2>&1 || rm -f "$W/$R.mp4"
  done
  [ -s "$W/$R.mp4" ] || { echo "chunk $R failed"; exit 1; }
  echo "file '$W/$R.mp4'" >> $W/list.txt; echo "done $R $(date +%H:%M)"
  A=$((B + 1))
done
ffmpeg -v error -y -f concat -safe 0 -i $W/list.txt -c copy $W/video.mp4
ffmpeg -v error -y -i $W/video.mp4 -i D:/render/steel/mix.m4a -c:v copy -c:a copy -shortest "$OUT"
mkdir -p D:/render/steel/pubslim/steel-review; cp "$OUT" D:/render/steel/pubslim/steel-review/latest.mp4
ls -la "$OUT"
