#!/bin/bash
# Build the plain HTML film page (live from the code) into D:/render/dow/pubslim and serve it on port 3020.
cd /d/Breeders
bash kathavitu/scripts/dow-pub.sh
npx esbuild kathavitu/dowleswaram/src/htmlview.tsx --bundle --outfile=D:/render/dow/pubslim/film.js --format=iife --jsx=automatic --loader:.glb=file --loader:.png=file --loader:.jpg=file --define:process.env.NODE_ENV='"production"' --minify --log-level=warning || exit 1
cat > D:/render/dow/pubslim/film.html <<'H'
<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dowleswaram - live</title>
<style>html,body{margin:0;background:#0E1013}</style></head><body><div id="root"></div><script src="film.js"></script></body></html>
H
echo built
