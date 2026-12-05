# Coringa LONG video, final 1080p render. Two passes of the 15-fps composition:
#   pass A = the even 30-fps frames (half=0), pass B = the odd ones (half=1). After pass A a complete film is assembled
#   (each frame shown twice); after pass B the true 30-fps film. 150-frame chunks, one at a time, checked + retried;
#   anything already rendered is skipped, so the job can resume after the laptop sleeps.
import json, os, subprocess, glob, shutil, time, math
R = "D:/render/coringa/long/final"; os.chdir("D:/Breeders")
BATCHES = ["b1", "b2", "b3", "b4"]
env = dict(os.environ, TEMP="D:/render/.tmp-dow", TMP="D:/render/.tmp-dow")
def log(m):
    line = time.strftime("%H:%M:%S ") + m; print(line, flush=True); open(R + "/progress.log", "a", encoding="utf-8").write(line + "\n")
def dur(b): return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f"{R}/{b}/voice.wav"], capture_output=True, text=True).stdout)
def nframes(b): return math.ceil(dur(b) * 15)
def props(b, half):
    d = json.load(open(f"{R}/{b}/sched.json")); d["half"] = half; d["fast"] = True
    pj = f"{R}/{b}/props{half}.json"; json.dump(d, open(pj, "w")); return pj
def cnt(d): return len(glob.glob(d + "/element-*"))
def render_pass(b, half):
    N = nframes(b); pj = props(b, half)
    for a in range(0, N, 150):
        e = min(N - 1, a + 149); want = e - a + 1; d = f"{R}/{b}/p{half}/c{a:05d}"
        for tr in range(3):
            if cnt(d) >= want: break
            shutil.rmtree(d, ignore_errors=True); os.makedirs(os.path.dirname(d), exist_ok=True)
            subprocess.run(f'npx remotion render {R}/bd CorLongF15 {d} --sequence --image-format=jpeg --jpeg-quality=92 --gl=angle --concurrency=1 --timeout=900000 --props={pj} --frames={a}-{e}', shell=True, env=env, stdout=open(d + ".log", "w"), stderr=subprocess.STDOUT)
        log(f"{b} pass{'AB'[half]} chunk {a}-{e} {cnt(d)}/{want}")
def frames(b, half):
    out = []
    for d in sorted(glob.glob(f"{R}/{b}/p{half}/c*/")): out += sorted(glob.glob(d + "element-*"), key=lambda f: int(f.split("element-")[1].split(".")[0]))
    return out
def dark(f):
    from PIL import Image, ImageStat
    im = Image.open(f).convert("L").resize((96, 54)); return ImageStat.Stat(im.crop((0, 20, 96, 40))).mean[0] < 14
def assemble(tag):
    seqd = f"{R}/seq"; shutil.rmtree(seqd, ignore_errors=True); os.makedirs(seqd)
    parts = []
    for b in BATCHES:
        A, B = frames(b, 0), frames(b, 1)
        N = nframes(b)
        if len(A) < N: log(f"assemble {tag}: {b} pass A incomplete ({len(A)}/{N}), stopping here"); break
        seq = []
        for i in range(N):
            seq.append(A[i]); seq.append(B[i] if i < len(B) else A[i])
        # black first frames of a chunk/scene: use the neighbour
        for i in range(len(seq)):
            if dark(seq[i]):
                nb = next((seq[j] for j in list(range(i + 1, min(i + 4, len(seq)))) + list(range(i - 1, max(i - 4, -1), -1)) if not dark(seq[j])), None)
                if nb: seq[i] = nb
        bd = f"{seqd}/{b}"; os.makedirs(bd)
        for i, f in enumerate(seq): os.link(f, f"{bd}/{i:05d}.jpg") if not os.path.exists(f"{bd}/{i:05d}.jpg") else None
        v = f"{R}/{b}_{tag}.mp4"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "30", "-i", f"{bd}/%05d.jpg", "-i", f"{R}/{b}/voice.wav", "-c:v", "libx264", "-crf", "17", "-preset", "medium", "-pix_fmt", "yuv420p",
                        "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", f"{v}"], check=True)
        parts.append(v); log(f"assembled {b} ({len(seq)} frames)")
    if not parts: return
    open(f"{R}/list_{tag}.txt", "w").write("".join(f"file '{p}'\n" for p in parts))
    out = f"D:/Breeders/out/Coringa-long-1080p30-{tag}-{time.strftime('%Y-%m-%d')}.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{R}/list_{tag}.txt", "-c", "copy", "-movflags", "+faststart", out], check=True)
    log(f"WROTE {out}")

log("start")
for b in BATCHES: render_pass(b, 0)
log("pass A done"); assemble("v1")
for b in BATCHES: render_pass(b, 1)
log("pass B done"); assemble("v2")
log("ALL DONE")
