#!/bin/bash
# free idle programs' RAM every 5 min while the b1+b2 render runs
while ! grep -q "WROTE .*-b2-1080p30-115-v2" D:/render/coringa/long/final/progress30.log 2>/dev/null; do
  powershell -NoProfile -Command "Add-Type -Namespace W -Name P -MemberDefinition '[DllImport(\"psapi.dll\")] public static extern bool EmptyWorkingSet(System.IntPtr h);'; \$s='chrome-headless-shell','node','System','Idle','Memory Compression','Secure System','Registry','smss','csrss','wininit','services','lsass','MsMpEng'; Get-Process | Where-Object { \$s -notcontains \$_.ProcessName } | ForEach-Object { try { [void][W.P]::EmptyWorkingSet(\$_.Handle) } catch {} }" >/dev/null 2>&1
  sleep 300
done
