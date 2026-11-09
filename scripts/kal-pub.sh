#!/bin/bash
# Refresh the slim public folder for the Kaleshwaram film (hard links, nothing copied): textures, models, map, fonts.
PUB=D:/render/kal/pubslim
cd /d/Breeders/public
for d in steel/tex steel/models steel/sfx polavaram/tex kaleshwaram cyclone/tex cyclone/geo fonts; do
  find "$d" -type f | while read -r f; do mkdir -p "$PUB/$(dirname "$f")"; ln -f "$f" "$PUB/$f" 2>/dev/null; done
done
exit 0
