#!/bin/bash
# Dowleswaram motion test renders (DowMotion), one render at a time via the shared lock D:/render/dow/.lock.
# Usage: kathavitu/scripts/dow-motion.sh stills <name> <frames e.g. 0,15,30> [scale=0.5] [props json]
#        kathavitu/scripts/dow-motion.sh video  <out.mp4> <frames e.g. 0-149> [scale=1] [props json]
cd /d/Breeders
export TEMP=D:/render/.tmp-dow TMP=D:/render/.tmp-dow; mkdir -p D:/render/.tmp-dow D:/render/dow/motion
MODE=$1; N=$2; FR=$3; SC=${4:-0.5}; PR=${5:-'{}'}; LOCK=D:/render/dow/.lock
until mkdir "$LOCK" 2>/dev/null; do sleep 5; done
trap 'rmdir "$LOCK" 2>/dev/null' EXIT
bash kathavitu/scripts/dow-pub.sh
echo "$PR" > D:/render/dow/motion/props.json
if [ "$MODE" = stills ]; then
  OUT=D:/render/dow/motion/$N; mkdir -p "$OUT"; rm -f "${OUT:?}"/*
  for F in ${FR//,/ }; do
    npx remotion still kathavitu/dowleswaram/src/entry.ts DowMotion "$OUT/f$(printf %03d $F).jpg" --frame=$F --image-format=jpeg --jpeg-quality=90 --public-dir=D:/render/dow/pubslim --scale=$SC --gl=angle --timeout=400000 --props=D:/render/dow/motion/props.json >> $OUT.log 2>&1 || echo "still $F failed"
  done
  ls "$OUT"
else
  npx remotion render kathavitu/dowleswaram/src/entry.ts DowMotion "$N" --frames=$FR --public-dir=D:/render/dow/pubslim --scale=$SC --gl=angle --concurrency=1 --timeout=400000 --props=D:/render/dow/motion/props.json > D:/render/dow/motion/video.log 2>&1
  echo "exit $?"; tail -3 D:/render/dow/motion/video.log
fi
