# Which of our stills is this image? (verifies the picture attached in Flow before a generation is sent)
# Usage: python which_still.py <image> <stillsDir>
import glob, os, sys
import cv2
import numpy as np
def sig(p):
    g = cv2.imread(p, cv2.IMREAD_GRAYSCALE)
    g = cv2.resize(g, (64, 48), interpolation=cv2.INTER_AREA).astype(np.float32)
    return (g - g.mean()) / (g.std() + 1e-6)
q = sig(sys.argv[1])
scores = sorted(((float((q * sig(f)).mean()), os.path.basename(f)) for f in glob.glob(os.path.join(sys.argv[2], "shot*.png")) if "_cut" not in f), reverse=True)
print(scores[0][1], round(scores[0][0], 3), "| next:", scores[1][1], round(scores[1][0], 3))
