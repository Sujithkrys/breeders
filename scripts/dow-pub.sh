#!/bin/bash
# Refresh the slim public folder for the Dowleswaram film (hard links, nothing copied): textures, models, terrain, fonts.
PUB=D:/render/dow/pubslim
cd /d/Breeders/public
for d in steel/tex steel/models polavaram/tex kaleshwaram/tex kaleshwaram/models dowleswaram bridge fracture fonts; do
  [ -d "$d" ] || continue
  find "$d" -type f | while read -r f; do mkdir -p "$PUB/$(dirname "$f")"; ln -f "$f" "$PUB/$f" 2>/dev/null; done
done
exit 0
