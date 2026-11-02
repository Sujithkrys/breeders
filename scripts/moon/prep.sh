#!/bin/bash
# prep.sh in.mp4 out.mp4 [rev]: crop Flow's corner mark (zoom 12% to the top-left), upscale to 1620x2880 (lanczos + light sharpen), 30 fps;
# "rev" plays it backwards and holds the last frame for 18 s (the Moon returning)
in="$1"; out="$2"; vf="scale=iw*1.12:ih*1.12:flags=lanczos,crop=iw/1.12:ih/1.12:0:0,scale=1620:2880:flags=lanczos,unsharp=5:5:0.5,fps=30,format=yuv420p"
[ "$3" = "rev" ] && vf="reverse,$vf,tpad=stop_mode=clone:stop_duration=18"
ffmpeg -v error -y -i "$in" -vf "$vf" -an -c:v libx264 -crf 17 -preset medium "$out" && echo "prepped $out"
