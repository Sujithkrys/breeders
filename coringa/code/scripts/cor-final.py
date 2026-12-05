# Coringa 1080p30 final render, done safely on this low-RAM laptop.
# Parts: caption sheet (47 transparent PNGs), map move (districts), film body (300-frame chunks), hook.
# Heavy chunks (storm / 1839 / hook) run alone on one worker; light chunks may run two at once when > 3.5 GB RAM is free.
# Every chunk is checked (frame count) and re-run up to twice. Progress -> D:/render/coringa/final/progress.log
import json, os, subprocess, sys, time, glob, shutil
R = "D:/render/coringa/final"; os.chdir("D:/Breeders")
S = json.load(open(R + "/sched.json"))
BODY, MAP_END = S["body"], S["map_end"]
HEAVY = {f"f{i:02d}" for i in list(range(15, 29)) + list(range(33, 39)) + list(range(42, 47))}
def log(m):
    line = time.strftime("%H:%M:%S ") + m; print(line, flush=True); open(R + "/progress.log", "a", encoding="utf-8").write(line + "\n")
def free_gb():
    o = subprocess.run(["powershell", "-NoProfile", "-Command", "(Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory"], capture_output=True, text=True).stdout.strip()
    try: return int(o) / 1048576
    except: return 0
def bundle(entry, out, pub):
    if os.path.exists(out + "/index.html"): return
    subprocess.run(f'npx remotion bundle {entry} --out-dir={out} --public-dir={pub}', shell=True, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
def start(name, serve, comp, frames, props, fmt="jpeg"):
    out = f"{R}/{name}"; os.makedirs(out, exist_ok=True)
    env = dict(os.environ, TEMP=f"D:/render/.tmp-{name}", TMP=f"D:/render/.tmp-{name}"); os.makedirs(env["TEMP"], exist_ok=True)
    pj = f"{R}/{name}.props.json"; json.dump(props, open(pj, "w"))
    cmd = f'npx remotion render {serve} {comp} {out} --sequence --image-format={fmt} --jpeg-quality=92 --gl=angle --concurrency=1 --timeout=900000 --props={pj} --frames={frames[0]}-{frames[1]}'
    return subprocess.Popen(cmd, shell=True, env=env, stdout=open(f"{R}/{name}.log", "w"), stderr=subprocess.STDOUT)
def count(name): return len(glob.glob(f"{R}/{name}/element-*"))
def run_jobs(jobs):   # jobs: (name, serve, comp, (a,b), props, heavy, fmt)
    pending = list(jobs); running = {}; tries = {}
    while pending or running:
        for n, (p, job) in list(running.items()):
            if p.poll() is not None:
                want = job[3][1] - job[3][0] + 1; got = count(n)
                if got >= want: log(f"done {n} ({got} frames)"); del running[n]
                else:
                    tries[n] = tries.get(n, 0) + 1; log(f"FAILED {n} ({got}/{want}) try {tries[n]}"); del running[n]
                    if tries[n] <= 2: shutil.rmtree(f"{R}/{n}", ignore_errors=True); pending.insert(0, job)
                    else: log(f"GIVING UP {n}"); sys.exit(1)
        if pending and count(pending[0][0]) >= pending[0][3][1] - pending[0][3][0] + 1 and True:
            log(f"skip {pending[0][0]} (already rendered)"); pending.pop(0); continue
        if pending:
            job = pending[0]; heavy = job[5]
            busy_heavy = any(j[5] for _, j in running.values())
            ok = (not running) or (not heavy and not busy_heavy and len(running) < 2 and free_gb() > 3.5)
            if ok:
                pending.pop(0); log(f"start {job[0]} frames {job[3][0]}-{job[3][1]}{' (heavy, alone)' if heavy else ''}")
                running[job[0]] = (start(job[0], job[1], job[2], job[3], job[4], job[6]), job)
        time.sleep(5)

subprocess.run("bash kathavitu/scripts/dow-pub.sh", shell=True)
for f in glob.glob("kathavitu/districts/public/geo/*"): shutil.copyfile(f, "D:/render/districts/pub/geo/" + os.path.basename(f)) if not os.path.exists("D:/render/districts/pub/geo/" + os.path.basename(f)) else None
log("bundling (once)")
bundle("kathavitu/dowleswaram/src/entry.ts", R + "/bundle_dow", "D:/render/dow/pubslim")
bundle("kathavitu/districts/src/entry.ts", R + "/bundle_dist", "D:/render/districts/pub")
log("bundles ready")
BD, DD = R + "/bundle_dow", R + "/bundle_dist"
jobs = [("caps", BD, "CorCapSheet", (0, 46), {}, False, "png")]
nmap = round((MAP_END - 4.2) * 30)
jobs.append(("map", DD, "DistLook", (0, nmap - 1), {"ids": ["cor-map-move"] * nmap, "ts": [i / 30 * 8 / (MAP_END - 4.2) for i in range(nmap)], "nosub": True}, False, "jpeg"))
# body chunks: 300 frames, heavy if any frame falls in a heavy shot
st = []; acc = 0
for sid, d in BODY: st.append((acc, sid)); acc += d
def heavy_at(f):
    s = f / 30; cur = BODY[0][0]
    for a, sid in st:
        if a <= s: cur = sid
    return cur in HEAVY
total = round(acc * 30)
for a in range(0, total, 300):
    b = min(total - 1, a + 299)
    hv = any(heavy_at(f) for f in range(a, b + 1, 10))
    jobs.append((f"body_{a:05d}", BD, "CorBody", (a, b), {"nosub": True}, hv, "jpeg"))
jobs.append(("hook", BD, "DowLook", (0, 125), {"ids": ["re-wide"] * 126, "ts": [i / 30 for i in range(126)], "nosub": True}, True, "jpeg"))
log(f"{len(jobs)} jobs, body {total} frames")
run_jobs(jobs)
log("ALL RENDERED")
