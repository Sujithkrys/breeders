#!/bin/bash
cd /d/Breeders; export TEMP=D:/render/.tmp-dow TMP=D:/render/.tmp-dow
R=D:/render/coringa/long/b3; mkdir -p $R; rm -rf $R/bd $R/bm $R/g1 $R/g2 $R/gm
npx remotion bundle kathavitu/dowleswaram/src/entry.ts --out-dir=$R/bd --public-dir=D:/render/dow/pubslim > $R/bd.log 2>&1 || { echo "BUNDLE DOW FAILED"; grep -a -i "error" $R/bd.log | head -5; exit 1; }; echo "bundle dow ok"
grp() { N=$1; IDS=$2; python -c "import json;ids='$IDS'.split(',');json.dump({'ids':[i for i in ids for _ in (0,1)]},open('$R/$N.json','w'))"; C=$(python -c "print(2*len('$IDS'.split(','))-1)")
  npx remotion render $R/bd DowLookWide $R/$N --sequence --image-format=jpeg --jpeg-quality=92 --scale=0.5 --gl=angle --concurrency=1 --timeout=600000 --props=$R/$N.json --frames=0-$C > $R/$N.log 2>&1; echo "group $N exit $? $(ls $R/$N 2>/dev/null | wc -l) files"; sed 's/\x1b\[[0-9;]*m//g' $R/$N.log | grep -a "rror" | grep -av 404 | head -3; }
grp g1 b3-alive,b3-dock,b3-dock-top,b3-steam,b3-dockin,b3-lighthouse,b3-sail,b3-laplace,b3-told,b3-legend,b3-legend2,b3-books,b3-topping,b3-thames,b3-1787
grp g2 b3-43,b3-1832,b3-stocks,b3-title,b3-2pm,b3-8pm,b3-inside,b3-lantern,b3-hell,b3-treasure,b3-dawn,b3-jungle,b3-inland,b3-60,b3-collector,b3-toll
npx remotion bundle kathavitu/districts/src/entry.ts --out-dir=$R/bm --public-dir=D:/render/districts/pub > $R/bm.log 2>&1; echo "bundle map $?"
echo '{"ids":["lv-map-ct","lv-map-ct","lv-map-track","lv-map-track"],"wide":true}' > $R/gm.json
npx remotion render $R/bm DistLookWide $R/gm --sequence --image-format=jpeg --jpeg-quality=92 --scale=0.5 --gl=angle --concurrency=1 --timeout=600000 --props=$R/gm.json --frames=0-3 > $R/gm.log 2>&1; echo "group gm exit $? $(ls $R/gm | wc -l) files"
echo ALLDONE
