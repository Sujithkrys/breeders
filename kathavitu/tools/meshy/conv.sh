#!/bin/bash
# conv.sh <src.glb> <name> <texsize> <targetTris>
export npm_config_cache=D:/npm-cache
G="npx -y @gltf-transform/cli@4"
SRC=$1; NAME=$2; TEX=$3; TARGET=$4
W=D:/meshy/work/$NAME; mkdir -p $W; OUT=D:/Breeders/kathavitu/steel/public/models/$NAME.glb
cd D:/meshy/work
tris() { node D:/meshy/tools/tris.mjs "$1"; }
$G dedup "$SRC" $W/1.glb >/dev/null 2>&1
$G prune $W/1.glb $W/2.glb >/dev/null 2>&1
T0=$(tris $W/2.glb); echo "source triangles: $T0"
if [ "$T0" -gt 60000 ]; then
  $G weld $W/2.glb $W/4.glb >/dev/null 2>&1
  for E in 0.01 0.03; do
    TC=$(tris $W/4.glb)
    [ "$TC" -le $((TARGET*13/10)) ] && break
    R=$(node -e "console.log(Math.max(0.002,$TARGET/$TC).toFixed(4))")
    $G simplify $W/4.glb $W/4b.glb --ratio $R --error $E >/dev/null 2>&1 && mv $W/4b.glb $W/4.glb
    echo "  simplify pass error=$E -> $(tris $W/4.glb)"
  done
else cp $W/2.glb $W/4.glb; fi
$G resize $W/4.glb $W/5.glb --width $TEX --height $TEX >/dev/null 2>&1
$G webp $W/5.glb $W/6.glb --quality 85 >/dev/null 2>&1
$G quantize $W/6.glb "$OUT" >/dev/null 2>&1
T1=$(tris "$OUT"); SZ=$(stat -c %s "$OUT")
echo "RESULT $NAME triangles=$T1 bytes=$SZ ($(node -e "console.log(($SZ/1048576).toFixed(2))") MB) -> $OUT"
rm -rf $W
