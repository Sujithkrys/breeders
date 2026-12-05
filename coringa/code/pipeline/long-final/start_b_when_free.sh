#!/bin/bash
# start the second render worker (pass B, the odd frames) only once there is enough free RAM for it
cd D:/render/coringa/long/final
while true; do
  av=$(powershell -NoProfile -Command "[int](Get-Counter '\Memory\Available MBytes').CounterSamples[0].CookedValue")
  if [ "${av:-0}" -gt 2600 ]; then echo "$(date +%H:%M:%S) RAM free ${av} MB - starting worker B" >> progress.log; python run_b.py > run_b.out 2>&1; break; fi
  grep -q "pass A done" progress.log && { echo "$(date +%H:%M:%S) worker B not needed separately" >> progress.log; break; }
  sleep 30
done
