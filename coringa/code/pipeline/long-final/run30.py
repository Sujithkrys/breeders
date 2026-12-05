# Coringa LONG video, 1080p 30 fps, voice at 1.15x. Batch by batch: render -> fix black chunk-start frames -> encode
# with its voice -> out/Coringa-long-<b>-1080p30-115-v1. After all four: the joined full film.
# Each chunk starts one frame early and drops it (the first frame of a render can come out black).
# Two browser tabs (concurrency 2) when there is >= 2.2 GB free RAM, else one. Done chunks are skipped (resumable).
import json, os, subprocess, glob, shutil, time
R = "D:/render/coringa/long/final"; os.chdir("D:/Breeders")
VER = "v2"
env = dict(os.environ, TEMP="D:/render/.tmp-dow", TMP="D:/render/.tmp-dow")
DAY = time.strftime("%Y-%m-%d")
def log(m):
    line = time.strftime("%H:%M:%S ") + m; print(line, flush=True); open(R + "/progress30.log", "a", encoding="utf-8").write(line + "\n")
def avail_gb():
    o = subprocess.run(["powershell", "-NoProfile", "-Command", "[int](Get-Counter '\\Memory\\Available MBytes').CounterSamples[0].CookedValue"], capture_output=True, text=True).stdout.strip()
    try: return int(o) / 1024
    except: return 0
def dur(b): return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f"{R}/{b}/voice115.wav"], capture_output=True, text=True).stdout)
def files(d): return sorted(glob.glob(d + "/element-*"), key=lambda f: int(f.split("element-")[1].split(".")[0]))
def render(b):
    N = int(dur(b) * 30) + 1; C = 300
    d0 = json.load(open(f"{R}/{b}/sched115.json")); d0["nosub"] = True; pj = f"{R}/{b}/sched115ns.json"; json.dump(d0, open(pj, "w"))
    for a in range(0, N, C):
        e = min(N - 1, a + C - 1); a0 = max(0, a - 1); want = e - a0 + 1; d = f"{R}/{b}/g30/c{a:05d}"
        os.makedirs(os.path.dirname(d), exist_ok=True)
        for tr in range(3):
            if len(files(d)) >= want: break
            shutil.rmtree(d, ignore_errors=True)
            conc = 2 if avail_gb() >= 2.2 and tr == 0 else 1
            t0 = time.time()
            subprocess.run(f'npx remotion render {R}/bd CorLongFinal {d} --sequence --image-format=jpeg --jpeg-quality=92 --gl=angle --concurrency={conc} --timeout=900000 --props={pj} --frames={a0}-{e}', shell=True, env=env, stdout=open(d + ".log", "w"), stderr=subprocess.STDOUT)
            log(f"{b} {a}-{e} conc{conc} {len(files(d))}/{want} {time.time() - t0:.0f}s")
    return N
def dark(f):
    from PIL import Image, ImageStat
    return ImageStat.Stat(Image.open(f).convert("L").resize((96, 54)).crop((0, 20, 96, 40))).mean[0] < 14
def assemble(b, N):
    seq = []
    for d in sorted(glob.glob(f"{R}/{b}/g30/c*/")):
        fs = files(d); a = int(os.path.basename(os.path.normpath(d))[1:])
        seq += fs[1:] if a > 0 else fs
    seq = seq[:N]
    for i in range(len(seq)):
        if dark(seq[i]):
            nb = next((seq[j] for j in list(range(i + 1, min(i + 5, len(seq)))) + list(range(i - 1, max(i - 5, -1), -1)) if not dark(seq[j])), None)
            if nb: seq[i] = nb; log(f"{b} black frame {i} replaced")
    sd = f"{R}/{b}/seq30g"; shutil.rmtree(sd, ignore_errors=True); os.makedirs(sd)
    for i, f in enumerate(seq): os.link(f, f"{sd}/{i:05d}.jpg")
    caps = json.load(open(f"{R}/subsheet.json", encoding="utf-8"))["subs"]
    tl = json.load(open(f"{R}/{b}/subs.json", encoding="utf-8"))
    pngs = sorted(glob.glob(f"{R}/caps/element-*.png"), key=lambda f: int(f.split("element-")[1].split(".")[0]))
    inp = ["-framerate", "30", "-i", f"{sd}/%05d.jpg", "-i", f"{R}/{b}/voice115.wav"]
    parts, chain = [], "[0:v]"
    for k, (a, e, t) in enumerate(tl):
        inp += ["-i", pngs[caps.index(t)]]
        o = f"[v{k}]"; parts.append(f"{chain}[{k + 2}:v]overlay=0:0:enable='between(t,{a:.3f},{e - 0.001:.3f})'{o}"); chain = o
    open(f"{R}/{b}/capgraph.txt", "w").write(";".join(parts))
    out = f"D:/Breeders/out/Coringa-long-{b}-1080p30-115-{VER}-{DAY}.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", *inp, "-filter_complex_script", f"{R}/{b}/capgraph.txt", "-map", chain, "-map", "1:a", "-c:v", "libx264", "-crf", "17", "-preset", "medium",
                    "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", "-movflags", "+faststart", out], check=True)
    log(f"WROTE {out} ({len(seq)} frames)"); return out
log("start 1.15x 30fps")
outs = []
import sys
for b in (sys.argv[1:] or ["b1", "b2", "b3", "b4"]):
    outs.append(assemble(b, render(b)))
open(f"{R}/list30.txt", "w").write("".join(f"file '{p}'\n" for p in outs))
full = f"D:/Breeders/out/Coringa-long-FULL-1080p30-{VER}-{DAY}.mp4"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{R}/list30.txt", "-c", "copy", "-movflags", "+faststart", full], check=True)
log(f"WROTE {full}"); log("ALL DONE")
