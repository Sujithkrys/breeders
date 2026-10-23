# Robust Video Matting (MobileNetV3, D:/tools/rvm): cuts Rajinikanth out of a RajiniFilms still or clip so the edit can
# set type behind him. Usage: python matte.py <in.png|in.mp4> <out.png|out.webm>. Images -> RGBA PNG; videos -> VP9 with
# alpha at the clip's own size and frame rate. CPU, one frame at a time (the recurrent state carries across frames).
import json, subprocess, sys, numpy as np, torch
sys.path.insert(0, "D:/tools/rvm/RobustVideoMatting-master")
from model import MattingNetwork

torch.set_num_threads(2)
src, out = sys.argv[1], sys.argv[2]
probe = json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,r_frame_rate", "-of", "json", src]))["streams"][0]
W, H, fps = probe["width"], probe["height"], probe["r_frame_rate"]
m = MattingNetwork("mobilenetv3").eval()
m.load_state_dict(torch.load("D:/tools/rvm/rvm_mobilenetv3.pth", map_location="cpu"))
image = out.lower().endswith(".png")
rd = subprocess.Popen(["ffmpeg", "-v", "error", "-i", src, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
if image:
    wr = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{W}x{H}", "-i", "-", "-frames:v", "1", out], stdin=subprocess.PIPE)
else:
    wr = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{W}x{H}", "-r", fps, "-i", "-",
                           "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "5M", "-deadline", "good", "-cpu-used", "4", "-row-mt", "1", out], stdin=subprocess.PIPE)
rec = [None] * 4
n = 0
# a still gets a few passes so the recurrent state settles before the frame that is kept
passes = 4 if image else 1
with torch.no_grad():
    while True:
        buf = rd.stdout.read(W * H * 3)
        if len(buf) < W * H * 3: break
        img = np.frombuffer(buf, np.uint8).reshape(H, W, 3)
        x = torch.from_numpy(img).permute(2, 0, 1)[None].float() / 255
        for _ in range(passes):
            fgr, pha, *rec = m(x, *rec, downsample_ratio=0.4)
        a = (pha[0, 0].clamp(0, 1) * 255).byte().numpy()
        wr.stdin.write(np.dstack([img, a]).tobytes())
        n += 1
wr.stdin.close(); wr.wait()
print("done", n, "frames ->", out)
