# Time the 57 phrases of the Kaleshwaram voice-over without speech recognition (Whisper cannot read this Telugu voice).
# Telugu is syllable-timed, so:
#  1. count the syllables (aksharas) of every phrase exactly from the Telugu script (TE in kal-vo.py);
#  2. find the syllable beats in the raw take: peaks of the speech-band loudness (one per spoken syllable);
#  3. choose which pauses end each phrase so that the number of beats in every phrase matches its syllable count
#     (dynamic programming, pauses as the only possible boundaries; a long pause inside a phrase or a sentence end
#     on a very short pause costs extra).
# Writes D:/render/kal/vo/raw.json ([start, end] of each phrase on the raw take) for kal-vo.py (RAWJ=1) and prints a
# check table.  Usage: python kal-align.py
import json, math, re, subprocess
import numpy as np
src = open('D:/Breeders/scripts/kal-vo.py', encoding='utf-8-sig').read()
exec(src.split('def run(')[0])                       # TE, W, RAW, ...
SR = 16000
pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', RAW, '-af', 'highpass=f=300,lowpass=f=3000', '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True).stdout
x = np.frombuffer(pcm, dtype=np.int16).astype(np.float32) / 32768.0
L = len(x) / SR
# loudness in dB, 25 ms windows every 10 ms, lightly smoothed
hop, win = 160, 400
n = (len(x) - win) // hop
fr = np.lib.stride_tricks.as_strided(x, shape=(n, win), strides=(x.strides[0] * hop, x.strides[0]))
db = 10 * np.log10(np.mean(fr * fr, axis=1) + 1e-10)
k = np.array([1, 2, 3, 2, 1], np.float32); k /= k.sum(); db = np.convolve(db, k, mode='same')
floor = np.percentile(db, 20); speech_th = floor + 12
# syllable beats: local maxima, at least 2.5 dB above the dip before and after, >= 90 ms apart, in speech
peaks = []
for i in range(2, n - 2):
    if db[i] < speech_th or db[i] < db[i - 1] or db[i] < db[i + 1]: continue
    lo_l = db[max(0, i - 12):i].min(); lo_r = db[i + 1:i + 13].min()
    if db[i] - max(lo_l, lo_r) < 2.5: continue
    t = (i * hop + win / 2) / SR
    if peaks and t - peaks[-1][0] < 0.09:
        if db[i] > peaks[-1][1]: peaks[-1] = (t, db[i])
        continue
    peaks.append((t, db[i]))
pt = np.array([p[0] for p in peaks])
# syllables of each phrase: an independent vowel, or a consonant not followed by the virama
def syl(s):
    c = 0
    for i, ch in enumerate(s):
        o = ord(ch)
        if 0x0C05 <= o <= 0x0C14: c += 1
        elif 0x0C15 <= o <= 0x0C39 and not (i + 1 < len(s) and ord(s[i + 1]) == 0x0C4D): c += 1
    return c
S = [syl(t) for t in TE]
# pauses (raw take)
e = subprocess.run(['ffmpeg', '-v', 'info', '-i', RAW, '-af', 'silencedetect=noise=-34dB:d=0.12', '-f', 'null', '-'], capture_output=True, text=True).stderr
allp = [(float(b) - float(c), float(b)) for b, c in re.findall(r'silence_end: ([\d.]+) \| silence_duration: ([\d.]+)', e)]
sp0 = allp[0][1] if allp and allp[0][0] < 0.05 else 0.0
ps = [p for p in allp if p[0] > 0.1 and p[1] < L - 0.1]
C = len(ps); gaps = [b - a for a, b in ps]
cnt = lambda a, b: int(((pt >= a) & (pt < b)).sum())
r = len(pt) / sum(S)
RATE = sum(S) / (L - sp0 - sum(gaps))     # syllables per second of speech (a TTS voice keeps a steady rate)
strong = [bool(re.search(r'[.?!;]$', t.strip())) for t in TE]
inner = [len(re.findall(r'[,—;]', t.strip()[:-1])) for t in TE]
def cost(k, i, j):
    a = sp0 if i < 0 else ps[i][1]; e = L if j == C else ps[j][0]
    sw = range(i + 1, j); nlong = sum(1 for q in sw if gaps[q] >= 0.38)
    act = e - a - sum(gaps[q] for q in sw); exp = S[k] / RATE
    c = ((act - exp) / (0.12 * exp + 0.25)) ** 2
    c += 0.8 * max(0, len(sw) - inner[k]) + 2.5 * nlong
    if j < C and strong[k] and gaps[j] < 0.2: c += 1.0
    return c
P = len(TE); INF = 1e18
best = [[INF] * (C + 2) for _ in range(P + 1)]; arg = [[None] * (C + 2) for _ in range(P + 1)]
best[0][0] = 0.0
for k in range(P):
    for i in range(-1, C):
        if best[k][i + 1] >= INF: continue
        for j in range(i + 1, min(C, i + 9) + 1):
            if (k == P - 1) != (j == C): continue
            v = best[k][i + 1] + cost(k, i, j)
            if v < best[k + 1][j + 1]: best[k + 1][j + 1] = v; arg[k + 1][j + 1] = i
js, j = [], C
for k in range(P, 0, -1): js.append(j); j = arg[k][j + 1]
js.reverse()
raw = []
for k, j in enumerate(js):
    i = js[k - 1] if k else -1
    a = sp0 if i < 0 else ps[i][1]; e = L - 0.05 if j == C else ps[j][0]
    raw.append([round(a, 2), round(e, 2)])
json.dump(raw, open(f'{W}/raw.json', 'w'))
print(f'{sum(S)} syllables, {RATE:.2f} syl/s; total cost {best[P][C + 1]:.1f}')
for k, (a, e) in enumerate(raw):
    i = js[k - 1] if k else -1; j = js[k]
    sp = (e - a) - sum(gaps[q] for q in range(i + 1, j))
    print(f'{k:2d} {a:6.2f}-{e:6.2f} syl {S[k]:2d} rate {S[k] / max(0.05, sp):4.1f}')
