#!/bin/bash
# Refresh the slim public folder for the steel film (hard links, so nothing is copied): textures, models, people, map, fonts.
PUB=D:/render/steel/pubslim
cd /d/Breeders/public
for d in steel polavaram/tex lift/people cyclone/tex cyclone/geo fonts; do
  find "$d" -type f | while read -r f; do mkdir -p "$PUB/$(dirname "$f")"; ln -f "$f" "$PUB/$f" 2>/dev/null; done
done
exit 0
