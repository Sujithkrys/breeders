#!/bin/bash
# A second worker for a kal-final.sh run: renders that run's chunks from the LAST one backwards, while kal-final.sh
# works forwards, so two chunks render at once. Each chunk is rendered to a temp name and moved into place only when
# complete (kal-final.sh then skips it and still lists it for the join). It stops when the next chunk down is one the
# main run has started or is about to reach (its own logs are *.w2.log, the main run's are *.log).
# Usage: FPS=30 bash kathavitu/scripts/kal-worker2.sh v5
cd /d/Breeders
export TEMP=D:/render/.tmp-w2 TMP=D:/render/.tmp-w2; mkdir -p D:/render/.tmp-w2
V=${1:-v5}; FPS=${FPS:-30}; COMP=KalFilm; [ "$FPS" = 25 ] && COMP=KalFilm25; W=D:/render/kal/final-$V
N=$(( $(node kathavitu/scripts/kal-cuts.js film) * FPS )); STEP=$((FPS * 8))
LAST=$(( (N - 1) / STEP ))
main_at() {   # the highest chunk index the main run has started
  local m=-1
  for f in "$W"/*-*.log; do
    [[ "$f" == *.w2.log ]] && continue; [ -e "$f" ] || continue
    local a=${f##*/}; a=${a%%-*}; local i=$((a / STEP)); [ $i -gt $m ] && m=$i
  done
  echo $m
}
for ((c = LAST; c >= 0; c--)); do
  A=$((c * STEP)); B=$((A + STEP - 1)); [ $B -ge $N ] && B=$((N - 1)); R=$A-$B
  [ -s "$W/$R.mp4" ] && continue
  M=$(main_at); [ $c -le $((M + 2)) ] && { echo "worker2: stop at chunk $c (main at $M)"; break; }
  for TRY in 1 2 3; do
    npx remotion render kathavitu/kaleshwaram/src/entry.ts $COMP "$W/w2-$R.mp4" --frames=$R --public-dir=D:/render/kal/pubslim --muted --gl=angle --concurrency=1 --timeout=400000 --crf=17 > "$W/$R.w2.log" 2>&1 && [ -s "$W/w2-$R.mp4" ] && break
    rm -f "$W/w2-$R.mp4"; echo "worker2: retry $R ($TRY)"
  done
  [ -s "$W/w2-$R.mp4" ] && { [ -s "$W/$R.mp4" ] && rm -f "$W/w2-$R.mp4" || mv "$W/w2-$R.mp4" "$W/$R.mp4"; echo "worker2: done $R $(date +%H:%M)"; }
done
echo "worker2: finished"
