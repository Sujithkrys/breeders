#!/bin/bash
# Review video of the Polavaram film: full 30 fps at 360x640 from the slim public folder, joined with the ffmpeg sound
# mix (D:/render/pol/prev-audio.m4a; remake it if the cuts or effects change). Usage: kathavitu/scripts/pol-preview.sh v2
set -e
cd /d/Breeders
export TEMP=D:/render/.tmp-humans TMP=D:/render/.tmp-humans
V=${1:-v1}; D=$(date +%F); OUT=out/Polavaram-preview-$V-$D.mp4; PUB=D:/render/pol/pubslim
python -E -P -X utf8 kathavitu/scripts/pol-audio.py
npx remotion render kathavitu/polavaram/src/entry.ts PolavaramFilm D:/render/pol/prev-video.mp4 --public-dir=$PUB --scale=0.3333 --muted --gl=angle --concurrency=1 --timeout=300000 --crf=26 > D:/render/pol/prev-video.log 2>&1
ffmpeg -v error -y -i D:/render/pol/prev-video.mp4 -i D:/render/pol/prev-audio.m4a -c:v copy -c:a copy -shortest "$OUT"
cp "$OUT" D:/render/pol/pubslim/polavaram-review/latest.mp4
ls -la "$OUT"
