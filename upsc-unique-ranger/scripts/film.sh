#!/usr/bin/env bash
# Render the Article 1 film in resumable 300-frame chunks, then join them into one MP4.
#   bash upsc-unique-ranger/scripts/film.sh            (from the repo root)
# Chunks: /tmp/upsc-film/chunk-NNNN.mp4 (kept between runs; delete one to re-render it)
# Output: upsc-unique-ranger/films/article-1/video/article-1-film.mp4 (1080x1920, 30 fps, silent)
set -euo pipefail
comp="${COMP:-A1-Film}"; total="${TOTAL:-3147}"; size=300; conc="${CONC:-3}"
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
    npx remotion render "$work/bundle" "$comp" "$f.tmp.mp4" --frames=$a-$b --gl=swangle --concurrency=$conc \
      --crf=16 --timeout=900000 $browser > "$work/chunk-$a.log" 2>&1
    mv "$f.tmp.mp4" "$f"
  fi
  echo "file '$f'" >> "$work/list.txt"
done
ffmpeg -loglevel error -y -f concat -safe 0 -i "$work/list.txt" -c copy -movflags +faststart "$out/article-1-film.mp4"
# Add the voice-over when AUDIO is set (the film is already timed to it).
if [ -n "${AUDIO:-}" ]; then
  ffmpeg -loglevel error -y -i "$out/article-1-film.mp4" -i "$AUDIO" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest \
    -movflags +faststart "$out/article-1-film-voice.mp4"
fi
echo "done $(date +%H:%M:%S): $out"
