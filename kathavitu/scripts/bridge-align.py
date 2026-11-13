# Time the 20 sentences of the sea bridge voice (1.15x take) from syllable counts + pauses (Whisper can't read this
# Telugu TTS reliably). Sentence ends must fall on pauses; dynamic programming picks the 19 pauses whose split gives
# each sentence a speaking time closest to its syllable count / the voice's steady rate.
# Usage: python kathavitu/scripts/bridge-align.py kathavitu/bridge/public/vo/vo-v4-115.mp3 > D:/render/bridge-times.json
import re, subprocess, sys, json, importlib.util
spec = importlib.util.spec_from_file_location("tl", "D:/Breeders/scripts/bridge-timeline.py"); src = open("D:/Breeders/scripts/bridge-timeline.py", encoding="utf8").read()
P = eval(src.split("P = ", 1)[1].split("\nTAIL")[0])
VO = sys.argv[1]
L = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", VO], capture_output=True, text=True).stdout)
e = subprocess.run(["ffmpeg", "-hide_banner", "-i", VO, "-af", "silencedetect=noise=-38dB:d=0.18", "-f", "null", "-"], capture_output=True, text=True).stderr
st = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", e)]; en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", e)]
ps = [(a, b) for a, b in zip(st, en)]
lead = ps[0][1] if ps and ps[0][0] < 0.05 else 0.0
ps = [p for p in ps if p[0] > 0.05 and p[1] < L - 0.05]
tail = L
def aks(t): return sum(1 for i, ch in enumerate(t) if "\u0C05" <= ch <= "\u0C39" and (t[i + 1] if i + 1 < len(t) else "") != "\u0C4D") + 2 * sum(1 for ch in t if ch.isascii() and ch.isalpha())
A = [aks(t) for t, _, _ in P]; n = len(A)
def speech(a, b): return (b - a) - sum(max(0, min(b, q1) - max(a, q0)) for q0, q1 in ps)
last = ps[-1][1] if ps and L - ps[-1][1] < 0.05 else L
# ends at the very end: if the file ends in silence, the last sentence ends at that silence's start
e2 = subprocess.run(["ffmpeg", "-hide_banner", "-i", VO, "-af", "areverse,silencedetect=noise=-38dB:d=0.05", "-f", "null", "-"], capture_output=True, text=True).stderr
m = re.findall(r"silence_end: ([\d.]+)", e2); end_speech = L - float(m[0]) if m and float(re.findall(r"silence_start: ([\d.]+)", e2)[0]) < 0.05 else L
rate = sum(A) / speech(lead, end_speech)
INF = 1e18; m_ = len(ps)
# dp[i][j]: best cost with sentence i ending at pause j (pauses indexed 0..m_-1; sentence n-1 ends at end_speech)
starts = [lead] + [q1 for _, q1 in ps]; ends = [q0 for q0, _ in ps]
dp = [[INF] * m_ for _ in range(n)]; bk = [[-1] * m_ for _ in range(n)]
for j in range(m_):
    d = speech(lead, ends[j]); dp[0][j] = (d - A[0] / rate) ** 2
for i in range(1, n - 1):
    for j in range(m_):
        for k in range(j):
            if dp[i - 1][k] >= INF: continue
            d = speech(ps[k][1], ends[j]); c = dp[i - 1][k] + (d - A[i] / rate) ** 2
            if c < dp[i][j]: dp[i][j], bk[i][j] = c, k
best, bj = INF, -1
for k in range(m_):
    if dp[n - 2][k] >= INF: continue
    c = dp[n - 2][k] + (speech(ps[k][1], end_speech) - A[n - 1] / rate) ** 2
    if c < best: best, bj = c, k
cuts = [bj]
for i in range(n - 2, 0, -1): cuts.append(bk[i][cuts[-1]])
cuts = cuts[::-1]
times, a = [], lead
for i in range(n):
    b = ends[cuts[i]] if i < n - 1 else end_speech
    times.append([round(a, 2), round(b, 2)]); a = ps[cuts[i]][1] if i < n - 1 else a
for (te, sub, _), (x, y), k in zip(P, times, A): sys.stderr.write(f"{x:7.2f} {y:7.2f}  {y - x:5.2f}s  exp {k / rate:5.2f}  {sub[:60]}\n")
print(json.dumps(times))
