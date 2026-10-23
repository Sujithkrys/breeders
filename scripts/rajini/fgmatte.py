# Whole-subject cut-out for RajiniFilms: rembg's general salient-object model (isnet-general-use), which keeps his auto,
# cart, horse, bicycle and cow along with him (RVM only finds people). Usage:
#   python fgmatte.py <in.png> <out.png>
#   python fgmatte.py <in.mp4> <out.webm> [ranges]   ranges like "1.4-5.7,6.9-7.5": only those seconds are cut out; the
#   rest is written fully transparent, so the webm stays frame-for-frame with the clip (VP9 with alpha)
# Models cache under D:/u2net. CPU.
import os, subprocess, sys, json
os.environ.setdefault("U2NET_HOME", "D:/u2net")
import numpy as np
from PIL import Image
from rembg import new_session, remove

sess = new_session("isnet-general-use")
src, out = sys.argv[1], sys.argv[2]

def alpha(img: np.ndarray) -> np.ndarray:
    a = np.array(remove(Image.fromarray(img), session=sess, only_mask=True, post_process_mask=False), dtype=np.float32)
    # firm up semi-transparent interiors (a white horse's belly came out see-through) while keeping soft edges
    return (np.clip((a - 40) / (200 - 40), 0, 1) * 255).astype(np.uint8)

if out.lower().endswith(".png"):
    img = np.array(Image.open(src).convert("RGB"))
    Image.fromarray(np.dstack([img, alpha(img)])).save(out)
    print("done", out)
    sys.exit()

probe = json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,r_frame_rate", "-of", "json", src]))["streams"][0]
W, H, fps = probe["width"], probe["height"], probe["r_frame_rate"]
ranges = [tuple(map(float, r.split("-"))) for r in sys.argv[3].split(",")] if len(sys.argv) > 3 else [(0.0, 1e9)]
num, den = map(float, fps.split("/"))
rate = num / den
rd = subprocess.Popen(["ffmpeg", "-v", "error", "-i", src, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
wr = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{W}x{H}", "-r", fps, "-i", "-",
                       "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "5M", "-deadline", "good", "-cpu-used", "4", "-row-mt", "1", out], stdin=subprocess.PIPE)
n = 0
while True:
    buf = rd.stdout.read(W * H * 3)
    if len(buf) < W * H * 3: break
    img = np.frombuffer(buf, np.uint8).reshape(H, W, 3)
    t = n / rate
    a = alpha(img) if any(a0 <= t <= a1 for a0, a1 in ranges) else np.zeros((H, W), np.uint8)
    wr.stdin.write(np.dstack([img, a]).tobytes())
    n += 1
    if n % 24 == 0: print(n, flush=True)
wr.stdin.close(); wr.wait()
print("done", n, "frames ->", out)
