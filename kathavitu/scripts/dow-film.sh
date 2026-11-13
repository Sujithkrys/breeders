#!/bin/bash
# Dowleswaram film (DowFilm) at 1080x1920 / 30 fps, rendered in 300-frame chunks (a fresh browser each, so memory
# never builds up). Every chunk is checked for blank (washed-out, a lost 3D context) frames AND for frozen frames
# (two frames in a row the same: every shot moves, so that can only be a stall) and re-rendered if it has any.
# Chunks are joined losslessly, then the voice-over is muxed in. Never overwrites: version + date in the name.
# Usage: kathavitu/scripts/dow-film.sh v1 [scale (default 1 = 1080x1920; 2 = 4K)]
cd /d/Breeders
export TEMP=D:/render/.tmp-dow TMP=D:/render/.tmp-dow; mkdir -p D:/render/.tmp-dow
V=${1:-v1}; SC=${2:-1}; D=$(date +%F); RES=${RES:-$([ "$SC" = "2" ] && echo 4K || echo 1080p)}
OUT=out/${NAME:-Dowleswaram}-$RES-$V-$D.mp4; W=D:/render/dow/film-${NAME:-Dowleswaram}-$V-$RES
[ -e "$OUT" ] && { echo "exists: $OUT"; exit 1; }
LOCK=D:/render/dow/.lock; until mkdir "$LOCK" 2>/dev/null; do sleep 5; done; trap 'rmdir "$LOCK" 2>/dev/null' EXIT
mkdir -p $W
bash kathavitu/scripts/dow-pub.sh
# build the project ONCE (the public folder is copied once, not per chunk: saves disk space and ~25 s a chunk)
B=D:/render/dow/bundle-film; rm -rf $B
npx remotion bundle kathavitu/dowleswaram/src/entry.ts --public-dir=D:/render/dow/pubslim --out-dir=$B > $W/bundle.log 2>&1 || { echo "bundle failed"; tail -5 $W/bundle.log; exit 1; }
N=$(python -c "import re;print(round(float(re.search(r'FILM_SECONDS = ([0-9.]+)',open('${TL:-src/dowleswaram/timeline.gen.ts}').read()).group(1))*${FPS:-30}))")
echo "frames: $N"
STEP=300; A=0; : > $W/list.txt
while [ $A -lt $N ]; do
  E=$((A + STEP - 1)); [ -s "$W/$A-$((A + 599)).mp4" ] && E=$((A + 599))   # reuse a finished 600-frame piece from an earlier run
  [ $E -ge $N ] && E=$((N - 1)); R=$A-$E
  for TRY in 1 2 3 4; do
    if [ ! -s "$W/$R.mp4" ]; then
      npx remotion render $B ${COMP:-DowFilm} "$W/$R.mp4" --frames=$R --image-format=jpeg --jpeg-quality=95 --scale=$SC --muted --gl=angle --concurrency=$( { [ $TRY -gt 1 ] || [[ ",$SAFE," == *",$R,"* ]]; } && echo 1 || echo ${CONC:-2}) --timeout=400000 --crf=16 > "$W/$R.try$TRY.log" 2>&1 || rm -f "$W/$R.mp4"   # a retry renders one frame at a time (safe on RAM)
    fi
    [ -s "$W/$R.mp4" ] || { echo "retry $R ($TRY)"; continue; }
    BAD=$(ffmpeg -v error -i "$W/$R.mp4" -vf "scale=108:192,format=gray" -f rawvideo - 2>/dev/null | python -c "
import sys
d = sys.stdin.buffer.read(); n = 108 * 192; blank = frozen = 0; prev = None
for i in range(len(d) // n):
    f = d[i * n:(i + 1) * n]
    if sum(1 for b in f if b > 232) > 0.62 * n: blank += 1
    if prev is not None and sum(abs(a - b) for a, b in zip(f, prev)) / n < 0.005: frozen += 1   # a true repeat (a stalled frame) is ~0; slow shots still differ by >0.005
    prev = f
print(blank + frozen, blank, frozen)")
    set -- $BAD; [ "$1" = "0" ] && break
    echo "chunk $R: $2 blank, $3 frozen frames - re-rendering"; mv "$W/$R.mp4" "$W/$R.bad$TRY.mp4"
  done
  [ -s "$W/$R.mp4" ] || { echo "chunk $R failed"; exit 1; }
  echo "file '$W/$R.mp4'" >> $W/list.txt; echo "done $R $(date +%H:%M)"
  A=$((E + 1))
done
ffmpeg -v error -y -f concat -safe 0 -i $W/list.txt -c copy $W/video.mp4 || exit 1
# the voice (timing.ts VO_FILE), loudness-normalised to -16 LUFS; the picture runs on past it (the held last image)
VO=public/$(python -c "import re;print(re.search(r'VO_FILE[^\"]*\"([^\"]+)\"',open('${TL:-src/dowleswaram/timeline.gen.ts}').read()).group(1))")
if [ -f "$VO" ]; then
  ffmpeg -v error -y -i $W/video.mp4 -i "$VO" -map 0:v -map 1:a -c:v copy -af "loudnorm=I=-16:TP=-1.5:LRA=11,apad" -c:a aac -b:a 192k -ar 48000 -t $(python -c "print($N/${FPS:-30})") "$OUT" || exit 1
else cp $W/video.mp4 "$OUT"; fi
# patch any scene-load flash frames (1-3 frame jumps at shot/chunk starts) with the next good frame
mv "$OUT" "$W/raw.mp4" && python kathavitu/scripts/dow-deflash.py "$W/raw.mp4" "$OUT" || exit 1
rm -f $W/*.bad*.mp4; rm -rf $B
ls -la "$OUT"
