cd /d/Breeders
job() { export TEMP=D:/render/.tmp-$1 TMP=D:/render/.tmp-$1; s0=$(date +%s); npx remotion render $2 $3 D:/render/coringa/p260/$1 --sequence --image-format=jpeg --jpeg-quality=88 --public-dir=$4 --scale=0.25 --gl=angle --concurrency=1 --timeout=600000 --props=$5 --frames=$6 > D:/render/coringa/p260/$1.log 2>&1; echo "$1 exit $? $(( $(date +%s)-s0 ))s" >> D:/render/coringa/p260/status.txt; }
job map kathavitu/districts/src/entry.ts DistLook D:/render/districts/pub D:/render/coringa/p260/map.json 0-160
( job b0 kathavitu/dowleswaram/src/entry.ts CorBody15 D:/render/dow/pubslim D:/render/coringa/p260/body.json 0-683 ) &
sleep 30
job b1 kathavitu/dowleswaram/src/entry.ts CorBody15 D:/render/dow/pubslim D:/render/coringa/p260/body.json 684-1368
wait
job hook kathavitu/dowleswaram/src/entry.ts DowLook D:/render/dow/pubslim D:/render/coringa/p260/hook.json 0-112
echo ALLDONE >> D:/render/coringa/p260/status.txt
