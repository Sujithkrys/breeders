# Time the 57 phrases of the Kaleshwaram voice-over from syllable counts (no speech recognition: Whisper cannot read
# this Telugu voice). A TTS voice keeps a very steady syllable rate, so each phrase's speaking time is close to its
# syllable count (counted exactly from the Telugu script) divided by that rate. Phrase boundaries may fall on any
# pause or anywhere in speech (every 0.06 s); a boundary on a pause is preferred, a sentence end inside speech or a
# long pause inside a phrase costs extra. Dynamic programming finds the best set of boundaries.
# Writes D:/render/kal/vo/raw.json ([start, end] on the raw take, used by kal-vo.py with RAWJ=1) + a check table.
import json, re, subprocess, bisect
src = open('D:/Breeders/scripts/kal-vo.py', encoding='utf-8-sig').read()
exec(src.split('def run(')[0])                       # TE, W, RAW
L = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', RAW], capture_output=True, text=True).stdout)
e = subprocess.run(['ffmpeg', '-v', 'info', '-i', RAW, '-af', 'silencedetect=noise=-34dB:d=0.1', '-f', 'null', '-'], capture_output=True, text=True).stderr
allp = [(float(b) - float(c), float(b)) for b, c in re.findall(r'silence_end: ([\d.]+) \| silence_duration: ([\d.]+)', e)]
sp0 = allp[0][1] if allp and allp[0][0] < 0.05 else 0.0
ps = [p for p in allp if p[0] > 0.1 and p[1] < L - 0.1]
def syl(s):
    c = 0
    for i, ch in enumerate(s):
        o = ord(ch)
        if 0x0C05 <= o <= 0x0C14: c += 1
        elif 0x0C15 <= o <= 0x0C39 and not (i + 1 < len(s) and ord(s[i + 1]) == 0x0C4D): c += 1
    return c
S = [syl(t) for t in TE]
def sil_in(a, b): return sum(max(0.0, min(b, q1) - max(a, q0)) for q0, q1 in ps)
def long_in(a, b): return sum(1 for q0, q1 in ps if q1 - q0 >= 0.38 and q0 >= a - 1e-6 and q1 <= b + 1e-6)
RATE = sum(S) / (L - sp0 - sum(b - a for a, b in ps))
strong = [bool(re.search(r'[.?!;]$', t.strip())) for t in TE]
inner = [len(re.findall(r'[,—;]', t.strip()[:-1])) for t in TE]
# candidate boundaries: (end of the phrase before, start of the phrase after, on a pause?)
cand = [(q0, q1, True) for q0, q1 in ps]
g = sp0 + 0.06
while g < L - 0.1:
    if not any(q0 - 0.03 <= g <= q1 + 0.03 for q0, q1 in ps): cand.append((g, g, False))
    g += 0.06
cand.sort()
N = len(cand)
starts_c = [sp0] + [c[1] for c in cand]; ends_c = [c[0] for c in cand] + [L - 0.03]
def cost(k, i, j):          # phrase k from candidate i (index into starts_c) to candidate j (index into ends_c)
    a, b = starts_c[i], ends_c[j]
    if b - a < 0.15: return None
    sp = (b - a) - sil_in(a, b); exp = S[k] / RATE
    c = ((sp - exp) / (0.1 * exp + 0.2)) ** 2
    c += 2.5 * max(0, long_in(a, b) - inner[k])
    if j < N and not cand[j][2]: c += 1.5 + (2.0 if strong[k] else 0.0)
    return c
P = len(TE); INF = 1e18
best = [dict() for _ in range(P + 1)]; arg = [dict() for _ in range(P + 1)]
best[0][0] = 0.0
for k in range(P):
    exp = S[k] / RATE
    for i, v0 in best[k].items():
        a = starts_c[i]
        lo = bisect.bisect_left(ends_c, a + 0.5 * exp); hi = bisect.bisect_right(ends_c, a + 2.2 * exp + 1.2)
        rng = [N] if k == P - 1 else range(lo, min(hi, N))
        for j in rng:
            c = cost(k, i, j)
            if c is None: continue
            v = v0 + c; nxt = j + 1 if j < N else N + 1
            if v < best[k + 1].get(nxt, INF): best[k + 1][nxt] = v; arg[k + 1][nxt] = (i, j)
end = best[P].get(N + 1)
if end is None: raise SystemExit('no alignment found')
raw, node = [None] * P, N + 1
for k in range(P, 0, -1):
    i, j = arg[k][node]; raw[k - 1] = [round(starts_c[i], 2), round(ends_c[j], 2)]; node = i
json.dump(raw, open(f'{W}/raw.json', 'w'))
print(f'{sum(S)} syllables at {RATE:.2f}/s; cost {end:.1f}')
for k, (a, b) in enumerate(raw):
    sp = (b - a) - sil_in(a, b)
    print(f'{k:2d} {a:6.2f}-{b:6.2f} syl {S[k]:2d} rate {S[k] / max(0.05, sp):4.1f}')
