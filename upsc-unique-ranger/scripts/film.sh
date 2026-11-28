#!/usr/bin/env bash
# Render the Article 1 film in resumable 300-frame chunks, then join them into one MP4.
#   bash upsc-unique-ranger/scripts/film.sh            (from the repo root)
# Chunks: /tmp/upsc-film/chunk-NNNN.mp4 (kept between runs; delete one to re-render it)
# Output: $OUT/$NAME-film.mp4 (1080x1920, 30 fps) and, with AUDIO set, $OUT/$NAME-film-voice.mp4
# Other films: COMP=DL-Film TOTAL=5394 NAME=delimitation OUT=upsc-unique-ranger/films/delimitation/video WORK=/tmp/upsc-dl AUDIO=...
set -euo pipefail
comp="${COMP:-A1-Film}"; total="${TOTAL:-3147}"; name="${NAME:-article-1}"; size=300; conc="${CONC:-3}"
work="${WORK:-/tmp/upsc-film}"; out="${OUT:-upsc-unique-ranger/films/article-1/video}"
mkdir -p "$work" "$out"
# Browser: $BROWSER_EXECUTABLE if set (Oracle/ARM setup sets it), else the cloud container's, else Remotion's own.
browser=""
if [ -n "${BROWSER_EXECUTABLE:-}" ]; then browser="--browser-executable=$BROWSER_EXECUTABLE"
else for b in /opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell; do [ -x "$b" ] && browser="--browser-executable=$b"; done; fi
echo "bundling"; npx remotion bundle upsc-unique-ranger/src/index.ts --public-dir upsc-unique-ranger/public --out-dir "$work/bundle" > "$work/bundle.log" 2>&1
: > "$work/list.txt"
for ((a = 0; a < total; a += size)); do
  b=$((a + size - 1)); [ $b -ge $total ] && b=$((total - 1))
  f="$work/chunk-$(printf %04d $a).mp4"
  if [ ! -s "$f" ]; then
    echo "render $a-$b  $(date +%H:%M:%S)"
    # up to 3 tries: a software-GL tab occasionally freezes; a fresh browser usually gets through
    for try in 1 2 3; do
      if timeout 5400 npx remotion render "$work/bundle" "$comp" "$f.tmp.mp4" --frames=$a-$b --gl=swangle --concurrency=$conc \
           --crf=16 --timeout=300000 $browser > "$work/chunk-$a.log" 2>&1; then break; fi
      echo "  retry $try for $a-$b"; pkill -f chrome-headless-shell || true; sleep 5
    done
    [ -s "$f.tmp.mp4" ] || { echo "chunk $a-$b failed"; exit 1; }
    mv "$f.tmp.mp4" "$f"
  fi
  echo "file '$f'" >> "$work/list.txt"
done
ffmpeg -loglevel error -y -f concat -safe 0 -i "$work/list.txt" -c copy -movflags +faststart "$out/$name-film.mp4"
# Add the voice-over when AUDIO is set (the film is already timed to it).
if [ -n "${AUDIO:-}" ]; then
  ffmpeg -loglevel error -y -i "$out/$name-film.mp4" -i "$AUDIO" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest \
    -movflags +faststart "$out/$name-film-voice.mp4"
fi
echo "done $(date +%H:%M:%S): $out"
