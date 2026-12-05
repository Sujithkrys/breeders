#!/bin/bash
cd /d/Breeders; export TEMP=D:/render/.tmp-dow TMP=D:/render/.tmp-dow
R=D:/render/coringa/long/b4; mkdir -p $R; rm -rf $R/bd $R/bm $R/g1 $R/g2 $R/gm
npx remotion bundle kathavitu/dowleswaram/src/entry.ts --out-dir=$R/bd --public-dir=D:/render/dow/pubslim > $R/bd.log 2>&1 || { echo "BUNDLE DOW FAILED"; grep -a -i "error" $R/bd.log | head -8; exit 1; }; echo "bundle dow ok"
grp() { N=$1; IDS=$2; python -c "import json;ids='$IDS'.split(',');json.dump({'ids':[i for i in ids for _ in (0,1)]},open('$R/$N.json','w'))"; C=$(python -c "print(2*len('$IDS'.split(','))-1)")
  npx remotion render $R/bd DowLookWide $R/$N --sequence --image-format=jpeg --jpeg-quality=92 --scale=0.5 --gl=angle --concurrency=1 --timeout=600000 --props=$R/$N.json --frames=0-$C > $R/$N.log 2>&1; echo "group $N exit $? $(ls $R/$N 2>/dev/null | wc -l) files"; sed 's/\x1b\[[0-9;]*m//g' $R/$N.log | grep -a "rror" | grep -av 404 | head -3; }
grp g1 b4-claims,b4-twist,b4-mag,b4-mag2,b4-pop,b4-book,b4-chain2,b4-chain3,b4-rumour,b4-truth,b4-truth2,b4-silt,b4-silt2
grp g2 b4-silt3,b4-trade,b4-zero,b4-inland,b4-kakinada,b4-mangrove,b4-mangrove2,b4-shelter,b4-shelter2,b4-changed,b4-1787,b4-hope,b4-end
npx remotion bundle kathavitu/districts/src/entry.ts --out-dir=$R/bm --public-dir=D:/render/districts/pub > $R/bm.log 2>&1 || { echo "BUNDLE MAP FAILED"; grep -a -i "error" $R/bm.log | head -8; }; echo "bundle map done"
echo '{"ids":["lv-map-1737","lv-map-1737","lv-map-kak","lv-map-kak","lv-map-montha","lv-map-montha"],"wide":true}' > $R/gm.json
npx remotion render $R/bm DistLookWide $R/gm --sequence --image-format=jpeg --jpeg-quality=92 --scale=0.5 --gl=angle --concurrency=1 --timeout=600000 --props=$R/gm.json --frames=0-5 > $R/gm.log 2>&1; echo "group gm exit $? $(ls $R/gm | wc -l) files"
echo ALLDONE
