#!/bin/bash
# user, 2026-11-26: finish batch 2, then stop rendering and shut the laptop down (b3 + b4 later)
L=D:/render/coringa/long/final/progress30.log
n=0
until grep -q "WROTE .*-b2-1080p30" $L 2>/dev/null; do
  sleep 20; n=$((n+1))
  if [ $((n % 15)) -eq 0 ]; then powershell -NoProfile -ExecutionPolicy Bypass -Command "Add-Type -Namespace W -Name P -MemberDefinition '[DllImport(\"psapi.dll\")] public static extern bool EmptyWorkingSet(System.IntPtr h);'; \$s='chrome-headless-shell','node','System','Idle','Memory Compression','Secure System','Registry','smss','csrss','wininit','services','lsass','MsMpEng'; Get-Process | Where-Object { \$s -notcontains \$_.ProcessName } | ForEach-Object { try { [void][W.P]::EmptyWorkingSet(\$_.Handle) } catch {} }" >/dev/null 2>&1; fi
done
sleep 5
powershell -NoProfile -Command "Get-CimInstance Win32_Process | Where-Object { \$_.CommandLine -match 'run30.py|remotion|chrome-headless' } | ForEach-Object { Stop-Process -Id \$_.ProcessId -Force -ErrorAction SilentlyContinue }"
echo "$(date +%H:%M:%S) batch 2 done - render stopped, shutting down (user request)" >> $L
shutdown //s //t 60
