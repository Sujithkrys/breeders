# Robust Video Matting (MobileNetV3, D:/tools/rvm) over public/elon/cut.mp4 -> public/elon/fg.webm (VP9 with alpha):
# the speaker cut out, so the edit can put type behind them. CPU, one frame at a time.
import subprocess, sys, numpy as np, torch
sys.path.insert(0, "D:/tools/rvm/RobustVideoMatting-master")
from model import MattingNetwork
torch.set_num_threads(2)
W, H = 1920, 1080
src, out = sys.argv[1], sys.argv[2]
m = MattingNetwork("mobilenetv3").eval()
m.load_state_dict(torch.load("D:/tools/rvm/rvm_mobilenetv3.pth", map_location="cpu"))
rd = subprocess.Popen(["ffmpeg", "-v", "error", "-i", src, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
wr = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{W}x{H}", "-r", "30", "-i", "-",
                       "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "6M", "-deadline", "good", "-cpu-used", "4", "-row-mt", "1", out], stdin=subprocess.PIPE)
rec = [None] * 4
n = 0
with torch.no_grad():
    while True:
        buf = rd.stdout.read(W * H * 3)
        if len(buf) < W * H * 3: break
        img = np.frombuffer(buf, np.uint8).reshape(H, W, 3)
        x = torch.from_numpy(img).permute(2, 0, 1)[None].float() / 255
        fgr, pha, *rec = m(x, *rec, downsample_ratio=0.25)
        a = (pha[0, 0].clamp(0, 1) * 255).byte().numpy()
        wr.stdin.write(np.dstack([img, a]).tobytes())
        n += 1
        if n % 100 == 0: print(n, flush=True)
wr.stdin.close(); wr.wait()
print("done", n)
