# Flow only makes 16:9 video, and crops a 4:3 image to 16:9 (losing its top and bottom); the edit then crops the
# sides back to 4:3, so the approved framing came out ~1.33x zoomed. Fix: hand Flow a 16:9 image whose centre 4:3
# IS the approved look frame.
#   pad  <frame4x3.png> <out_padded.png>              → 1920×1080 canvas, the frame in the middle, flat grey side bars
#                                                        (ChatGPT is asked to fill only the bars: continue the room)
#   mirror <frame4x3.png> <out.png>                   → 1920×1080, the bars filled locally with mirrored, softened edges
#   seat <frame4x3.png> <filled16x9.png> <out.png>    → paste the approved frame back exactly into the centre of the
#                                                        filled image (feathered 24 px seam), so the centre is pixel-exact
import sys
import cv2
import numpy as np

W, H, CW = 1920, 1080, 1440                           # 16:9 canvas and its 4:3 centre
mode = sys.argv[1]
frame = cv2.resize(cv2.imread(sys.argv[2]), (CW, H), interpolation=cv2.INTER_AREA)
x0 = (W - CW) // 2
if mode == "pad":
    out = np.full((H, W, 3), 128, np.uint8)
    out[:, x0:x0 + CW] = frame
    cv2.imwrite(sys.argv[3], out)
elif mode == "mirror":
    # no ChatGPT: fill the bars locally with the frame's own edges, mirrored, softened and darkened. The edit crops the
    # bars away again, so they only have to keep Flow from cropping (and from inventing anything that matters)
    out = cv2.copyMakeBorder(frame, 0, 0, x0, W - CW - x0, cv2.BORDER_REFLECT)
    side = np.zeros((H, W), np.float32)
    side[:, :x0] = 1
    side[:, x0 + CW:] = 1
    side = cv2.blur(side, (41, 1))[..., None]
    soft = (cv2.GaussianBlur(out, (0, 0), 18) * 0.7).astype(np.float32)
    cv2.imwrite(sys.argv[3], (out * (1 - side) + soft * side).astype(np.uint8))
elif mode == "seat":
    filled = cv2.resize(cv2.imread(sys.argv[3]), (W, H), interpolation=cv2.INTER_CUBIC)
    a = np.zeros((H, W), np.float32)
    a[:, x0:x0 + CW] = 1
    a = cv2.blur(cv2.erode(a, np.ones((1, 49), np.uint8)), (49, 1))[..., None]
    big = np.zeros_like(filled)
    big[:, x0:x0 + CW] = frame
    cv2.imwrite(sys.argv[4], (big * a + filled * (1 - a)).astype(np.uint8))
