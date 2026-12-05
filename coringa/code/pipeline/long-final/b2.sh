#!/bin/bash
cd /d/Breeders; export TEMP=D:/render/.tmp-dow TMP=D:/render/.tmp-dow
R=D:/render/coringa/long/b2; mkdir -p $R; rm -rf $R/bd $R/bm $R/g1 $R/g2 $R/gm
npx remotion bundle kathavitu/dowleswaram/src/entry.ts --out-dir=$R/bd --public-dir=D:/render/dow/pubslim > $R/bd.log 2>&1 || { echo "BUNDLE DOW FAILED"; grep -a -i error $R/bd.log | head -5; exit 1; }; echo "bundle dow ok"
grp() { N=$1; IDS=$2; python -c "import json;ids='$IDS'.split(',');json.dump({'ids':[i for i in ids for _ in (0,1)]},open('$R/$N.json','w'))"; C=$(python -c "print(2*len('$IDS'.split(','))-1)")
  npx remotion render $R/bd DowLookWide $R/$N --sequence --image-format=jpeg --jpeg-quality=92 --scale=0.5 --gl=angle --concurrency=1 --timeout=600000 --props=$R/$N.json --frames=0-$C > $R/$N.log 2>&1; echo "group $N exit $? $(ls $R/$N 2>/dev/null | wc -l) files"; sed 's/\x1b\[[0-9;]*m//g' $R/$N.log | grep -a "rror" | grep -av 404 | head -3; }
grp g1 b2-title,b2-hurricane,b2-9am,b2-9am2,b2-10am,b2-11am,b2-bore,b2-noon,b2-roofs,b2-family,b2-collapse,b2-collapse2
grp g2 b2-4000,b2-letter,b2-terrace,b2-terrace2,b2-receded,b2-toll,b2-well,b2-rice,b2-why,b2-topping,b2-moon,b2-samebay,b2-uppena
npx remotion bundle kathavitu/districts/src/entry.ts --out-dir=$R/bm --public-dir=D:/render/districts/pub > $R/bm.log 2>&1; echo "bundle map $?"
echo '{"ids":["lv-map-flood","lv-map-flood","lv-map-wind","lv-map-wind","lv-map-bag","lv-map-bag"],"wide":true}' > $R/gm.json
npx remotion render $R/bm DistLookWide $R/gm --sequence --image-format=jpeg --jpeg-quality=92 --scale=0.5 --gl=angle --concurrency=1 --timeout=600000 --props=$R/gm.json --frames=0-5 > $R/gm.log 2>&1; echo "group gm exit $? $(ls $R/gm | wc -l) files"
echo ALLDONE
