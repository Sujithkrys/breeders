#!/bin/bash
# Render Kaleshwaram look frames at full size. Usage: kathavitu/scripts/kal-look.sh <name> [comma-separated look indices] [scale]
cd /d/Breeders
export TEMP=D:/render/.tmp-humans TMP=D:/render/.tmp-humans
N=$1; ONLY=$2; SC=${3:-1}; OUT=D:/render/kal/$N; mkdir -p "$OUT"; rm -f "${OUT:?}"/*
bash kathavitu/scripts/kal-pub.sh
if [ -n "$ONLY" ]; then CNT=$(echo $ONLY | tr ',' '
' | wc -l); echo "{\"only\":[$ONLY]${KTS:+,\"ts\":[$KTS]}}" > $OUT.props.json; ARGS="--props=$OUT.props.json --frames=0-$((CNT-1))"; else ARGS=""; fi
npx remotion render kathavitu/kaleshwaram/src/entry.ts KalLook "$OUT" --sequence --image-format=jpeg --jpeg-quality=92 --public-dir=D:/render/kal/pubslim --scale=$SC --gl=angle --concurrency=1 --timeout=300000 $ARGS > $OUT.log 2>&1
echo "exit $?"; sed 's/\[[0-9;]*m//g' $OUT.log | grep -a "Error\|error" | grep -av "404" | head -5; ls "$OUT"
