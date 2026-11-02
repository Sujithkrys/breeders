#!/bin/bash
# flow4k.sh out.mp4: render the 4K master of the Flow cut in 4 chunks (two at a time), join them losslessly, add the mix
cd /d/Breeders; export TEMP=D:/render/.tmp-ov TMP=D:/render/.tmp-ov
out="$1"; d=/d/render/flow4k-chunks; mkdir -p $d; rm -f $d/*.mp4
python scripts/moon/flow4k.py $d/c0.mp4 0 900 > $d/c0.log 2>&1 & python scripts/moon/flow4k.py $d/c1.mp4 900 1800 > $d/c1.log 2>&1 & wait
python scripts/moon/flow4k.py $d/c2.mp4 1800 2700 > $d/c2.log 2>&1 & python scripts/moon/flow4k.py $d/c3.mp4 2700 3630 > $d/c3.log 2>&1 & wait
printf "file '%s'\n" $d/c0.mp4 $d/c1.mp4 $d/c2.mp4 $d/c3.mp4 > $d/list.txt
ffmpeg -v error -y -f concat -safe 0 -i $d/list.txt -i public/moon/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -t 121 -movflags +faststart "$out"
echo "JOIN-DONE $? $(date +%T)"
