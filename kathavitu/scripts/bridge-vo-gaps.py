# Insert silent pauses after chosen sentences of the bridge voice, so the single take has time for the steps.
# Usage: python kathavitu/scripts/bridge-vo-gaps.py <in.mp3> <times.json> <out.mp3> <out_times.json> "<i>:<sec>,<i>:<sec>,..."
# Each gap goes in the middle of the silence after sentence i; the times json is shifted to match.
import json, subprocess, sys

src, tj, out, oj, spec = sys.argv[1:6]
times = json.load(open(tj))
gaps = {int(a): float(b) for a, b in (g.split(":") for g in spec.split(","))}
cuts = []   # (cut time in the source, gap length)
for i, g in sorted(gaps.items()):
    cuts.append(((times[i][1] + times[i + 1][0]) / 2, g))
parts, filt, prev = [], [], 0.0
for k, (c, g) in enumerate(cuts):
    filt.append(f"[0:a]atrim={prev}:{c},asetpts=PTS-STARTPTS[a{k}];anullsrc=r=44100:cl=mono,atrim=0:{g}[s{k}]")
    parts += [f"[a{k}]", f"[s{k}]"]; prev = c
filt.append(f"[0:a]atrim=start={prev},asetpts=PTS-STARTPTS[last]"); parts.append("[last]")
fc = ";".join(filt) + ";" + "".join(parts) + f"concat=n={len(parts)}:v=0:a=1[out]"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-filter_complex", fc, "-map", "[out]", "-ac", "1", "-b:a", "192k", out], check=True)
shift, new = 0.0, []
for i, (a, b) in enumerate(times):
    new.append([round(a + shift, 2), round(b + shift, 2)])
    if i in gaps: shift += gaps[i]
json.dump(new, open(oj, "w"))
print("total shift", shift, "last sentence ends", new[-1][1])
