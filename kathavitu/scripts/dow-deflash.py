# Find "load flashes" in a rendered film (a 1-3 frame run that jumps away from the picture and straight back:
# a 3D scene's first frames drawn before its textures reached the GPU, at shot starts and chunk starts) and
# replace each run with the next good frame. Usage: python kathavitu/scripts/dow-deflash.py in.mp4 out.mp4
# Prints the runs; if there are none it copies the file unchanged.
import shutil, subprocess, sys
src, dst = sys.argv[1], sys.argv[2]
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-vf", "scale=54:96,format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
n = 54 * 96; F = [raw[i * n:(i + 1) * n] for i in range(len(raw) // n)]
D = lambda a, b: sum(abs(x - y) for x, y in zip(F[a], F[b])) / n
# a flash = a run of 1-3 frames that jumps away from the picture and straight BACK to it (the frames either side of
# the run match each other); a dissolve or a cut never comes back, so it is never flagged
runs = []
for i in range(1, len(F) - 4):
    if D(i - 1, i) <= 18: continue
    for L in (1, 2, 3):
        if i + L >= len(F) or D(i + L - 1, i + L) <= 18: continue
        back = D(i - 1, i + L) < 7                                              # jumps away and straight back
        black = all(sum(F[j]) / n < 40 for j in range(i, i + L))                # or a near-black load frame at a cut
        if back or black: runs.append((i, i + L - 1)); break
runs = sorted(set(runs))
print("flash runs:", runs)
if not runs: shutil.copy(src, dst); raise SystemExit(0)
parts, cur = [], "0:v"
for k, (a, b) in enumerate(runs):
    parts.append(f"[{cur}]split=2[m{k}][r{k}];[m{k}][r{k}]freezeframes=first={a}:last={b}:replace={b + 1}[v{k + 1}]"); cur = f"v{k + 1}"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-filter_complex", ";".join(parts), "-map", f"[{cur}]", "-map", "0:a?",
                "-c:v", "libx264", "-crf", "16", "-preset", "medium", "-pix_fmt", "yuv420p", "-threads", "2", "-c:a", "copy", dst], check=True)
