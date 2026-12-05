#!/bin/bash
# stop the render once batch 2's video is written (user: render b1 + b2 tonight, b3 + b4 after review)
L=D:/render/coringa/long/final/progress30.log
until grep -q "WROTE .*-b2-1080p30" $L 2>/dev/null; do sleep 20; done
powershell -NoProfile -Command "Get-CimInstance Win32_Process | Where-Object { \$_.CommandLine -match 'run30.py|remotion|chrome-headless' } | ForEach-Object { Stop-Process -Id \$_.ProcessId -Force -ErrorAction SilentlyContinue }"
echo "$(date +%H:%M:%S) stopped after batch 2 (user request)" >> $L
