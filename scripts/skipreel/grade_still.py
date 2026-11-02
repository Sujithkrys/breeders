# Grade a look frame into the reference's measured range before it goes to Flow (Flow keeps the image's colours):
# mean saturation ~48 (chroma scaled down only, never up), blacks lifted to L*≈2, and a gentle highlight curve so the
# practicals (ceiling panels, monitor, phone) reach near-white like a real camera instead of the AI "HDR" glow.
# Usage: python grade_still.py <in.png> <out.png> [target_sat]
import sys
import cv2
import numpy as np

src, out = sys.argv[1], sys.argv[2]
target = float(sys.argv[3]) if len(sys.argv) > 3 else 48
im = cv2.imread(src)
# the blue logos come out glowing like neon; a print on black fabric doesn't emit light → bring them down to ink level
hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV).astype(np.float32)
logo = ((hsv[..., 0] > 100) & (hsv[..., 0] < 130) & (hsv[..., 1] > 150) & (hsv[..., 2] > 110)).astype(np.float32)
logo = cv2.GaussianBlur(cv2.dilate(logo, np.ones((3, 3), np.uint8)), (5, 5), 0)
hsv[..., 2] *= 1 - 0.30 * logo
hsv[..., 0] = hsv[..., 0] * (1 - logo) + 107.5 * logo     # exact Breeders blue #0067FC (hue 215°)
hsv[..., 1] *= 1 - 0.15 * logo
im = cv2.cvtColor(np.clip(hsv, 0, 255).astype(np.uint8), cv2.COLOR_HSV2BGR)
sat = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)[..., 1].mean() / 2.55
lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32)
k = min(1.0, target / max(sat, 1e-6)) ** 0.8               # chroma scale (saturation isn't linear in chroma)
lab[..., 1:] = 128 + (lab[..., 1:] - 128) * k
L = lab[..., 0] / 255.0
p995 = np.percentile(L, 99.5)
hi = np.clip((L - 0.55) / max(1e-6, p995 - 0.55), 0, 1) ** 2  # only the top of the range moves
L = L + hi * (min(0.97, p995 + 0.12) - p995) * (L / max(p995, 1e-6))
L = 0.02 + L * 0.98                                         # lift the blacks a touch
lab[..., 0] = np.clip(L, 0, 1) * 255
cv2.imwrite(out, cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR))
print(f"{src}: sat {sat:.1f} -> scale {k:.2f}")
