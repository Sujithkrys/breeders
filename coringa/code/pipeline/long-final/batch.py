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

# ---- validation: empty/half-loaded frames inside shots (3D view crashed mid-chunk) -> re-render those frames alone
from PIL import Image, ImageStat
import statistics
def det(f): return ImageStat.Stat(Image.open(f).convert("L").resize((64, 36))).stddev[0]
def bad_frames(b, seq):
    s = json.load(open(f"{R}/{b}/sched115.json"))["sched"]; bad = []
    for sid, st, du in s:
        a, e = int(round(st * 30)), min(len(seq), int(round((st + du) * 30)))
        if e - a < 6: continue
        vals = [det(seq[i]) for i in range(a, e)]
        ref = statistics.median(vals)
        bad += [a + j for j, v in enumerate(vals) if v < 0.55 * ref]
    return bad
def runs(xs):
    out = []
    for x in sorted(xs):
        if out and x <= out[-1][1] + 1: out[-1][1] = x
        else: out.append([x, x])
    return out
def validate(b):
    sd = f"{R}/{b}/seq30g"
    for rnd in range(2):
        seq = sorted(glob.glob(sd + "/*.jpg")); bad = bad_frames(b, seq)
        log(f"{b} check {rnd}: {len(bad)} empty frames")
        if not bad: return
        pj = f"{R}/{b}/sched115ns.json"
        for a, e in runs(bad):
            a0, e1 = max(0, a - 2), min(len(seq) - 1, e + 2); d = f"{R}/{b}/fix_{a0}"
            shutil.rmtree(d, ignore_errors=True)
            subprocess.run(f'npx remotion render {R}/bd CorLongFinal {d} --sequence --image-format=jpeg --jpeg-quality=92 --gl=angle --concurrency=1 --timeout=900000 --props={pj} --frames={a0 - 1 if a0 > 0 else 0}-{e1}', shell=True, env=env, stdout=open(d + ".log", "w"), stderr=subprocess.STDOUT)
            fs = files(d); fs = fs[1:] if a0 > 0 else fs
            for k, f in enumerate(fs):
                t = f"{sd}/{a0 + k:05d}.jpg"; os.remove(t); os.link(f, t)
            log(f"{b} re-rendered frames {a0}-{e1} alone")
    # whatever is still empty at a shot start (scene loading) -> first good frame of the shot
    subprocess.run(["python", f"{R}/fixblank.py", b])
def build(b):
    N = render(b)
    # frames -> seq30g (no encode yet)
    seq = []
    for d in sorted(glob.glob(f"{R}/{b}/g30/c*/")):
        fs = files(d); a = int(os.path.basename(os.path.normpath(d))[1:]); seq += fs[1:] if a > 0 else fs
    seq = seq[:N]; sd = f"{R}/{b}/seq30g"; shutil.rmtree(sd, ignore_errors=True); os.makedirs(sd)
    for i, f in enumerate(seq): os.link(f, f"{sd}/{i:05d}.jpg")
    validate(b)
    out = f"D:/Breeders/out/Coringa-long-{b}-1080p30-115-v1-{DAY}.mp4"
    subprocess.run(["python", f"{R}/encode.py", b, out], check=True)
    log(f"WROTE {out}")
import sys
for b in sys.argv[1:]: build(b)
log("BATCH DONE")
