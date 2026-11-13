# Pace the Kaleshwaram voice-over and time every phrase of the script (kathavitu/kaleshwaram/src/timing.ts, v7).
# 1. faster-whisper (medium, Telugu, word timestamps; model cached in D:/hf-cache/hub) transcribes the raw ElevenLabs
#    take once (cached in D:/render/kal/vo/words.json).
# 2. The script's Telugu text is matched to the transcript character by character (difflib), which gives the start and
#    end of each of the 57 phrases on the raw take; where a phrase was not matched its time is interpolated.
# 3. The take is played SPEED times faster and every pause longer than CAP is cut to CAP (from the middle, short
#    fades); the phrase times are mapped through the same speed-up and cuts.
# Writes kathavitu/kaleshwaram/public/vo/vo.mp3 and kathavitu/kaleshwaram/src/timing.gen.ts.  Usage: python kal-vo.py [speed] [cap]
import difflib, json, os, re, subprocess, sys
W = 'D:/render/kal/vo'; PUB = 'D:/Breeders/public/kaleshwaram/vo'; RAW = os.environ.get('RAWF', f'{W}/vo100.mp3')
SPEED = float(sys.argv[1]) if len(sys.argv) > 1 else 1.12
CAP = float(sys.argv[2]) if len(sys.argv) > 2 else 0.32
# the 57 phrases of timing.ts PH, as spoken (Telugu, numbers in words) - same order, same split
TE = [
 "దాదాపు లక్షన్నర కోట్ల ప్రాజెక్ట్.", "ప్రారంభించిన నాలుగున్నర ఏళ్ల లోపలే,", "మొదటి బ్యారేజ్ పిల్లర్లు భూమిలోకి దిగిపోయాయి.",
 "ఇదే కాళేశ్వరం.", "కాగ్ అంచనా ప్రకారం దీని ఖర్చు లక్షన్నర కోట్లు దాటుతుంది.", "ప్రపంచంలో అతి పెద్ద మల్టీ-స్టేజ్ లిఫ్ట్ ఇరిగేషన్ ప్రాజెక్ట్ అని", "ప్రభుత్వం, కట్టిన కంపెనీ ప్రచారం చేశాయి.", "అసలు ఈ ప్రాజెక్ట్ ఎందుకు కట్టారు?",
 "మేడిగడ్డ బ్యారేజ్ గోదావరిని సముద్ర మట్టానికి వంద మీటర్ల ఎత్తులో నిలిపేలా కట్టారు.", "కానీ నీళ్లు చేరాల్సిన అతి ఎత్తైన రిజర్వాయర్ —", "ఆరు వందల పద్దెనిమిది మీటర్ల ఎత్తులో ఉంది.", "మధ్యలో రెండు వందల కిలోమీటర్లకు పైగా దూరం.",
 "అంటే నది నీళ్లని ఐదు వందల మీటర్లకు పైగా ఎక్కించాలి.", "అందుకే నదిని మెట్ల దారిగా మార్చారు.", "మొదటి మెట్టు — మేడిగడ్డ బ్యారేజ్.", "గేట్లు మూసి, నదిని ఆపి, నీళ్లని నిల్వ చేశారు.",
 "అక్కడి నుంచి పంపులు నీళ్లని పైకి తోడి,", "పైన ఉన్న బ్యారేజ్‌లోకి పోశాయి.", "మేడిగడ్డ నుంచి అన్నారం,", "అన్నారం నుంచి సుందిళ్ల — మూడు బ్యారేజ్‌లు.",
 "తర్వాత ఎల్లంపల్లి దాటి,", "భూమి కింద జంట టన్నెల్స్‌లో —", "చీకటిలో నది ప్రయాణం.",
 "ఆ టన్నెల్స్ చివర, భూమి లోపల ఒక భారీ గుహ.", "అందులో 'బాహుబలి' అని పిలిచే ఏడు పంపులు.", "ఒక్క పంపుకి, లక్షల ఇళ్లకు సరిపోయే కరెంట్ కావాలి.",
 "చివరికి రెండు వేల ఇరవై, మేలో,", "ఆరు వందల పద్దెనిమిది మీటర్ల ఎత్తులో ఉన్న కొండపోచమ్మ సాగర్‌కి", "గోదావరి నీళ్లు చేరాయి!",
 "కానీ ఈ ప్రయాణం చాలా ఖరీదు.", "ప్రాజెక్ట్‌ని పూర్తి స్థాయిలో నడిపిస్తే,", "కరెంట్ బిల్లే సంవత్సరానికి పది వేల కోట్ల పైనే —", "ఇది కాగ్ అంచనా.",
 "ఇంక రెండు వేల ఇరవై మూడు, అక్టోబర్ ఇరవై ఒకటి సాయంత్రం,", "ఒక పెద్ద శబ్దం.", "మేడిగడ్డ బ్యారేజ్ ఏడవ బ్లాక్‌లో ఇరవయ్యవ పిల్లర్", "ఒకటి పాయింట్ రెండు ఐదు మీటర్ల దాకా భూమిలోకి దిగిపోయింది.", "చుట్టూ ఉన్న చాలా పిల్లర్లకి పగుళ్లు వచ్చాయి.",
 "ఎందుకు?", "బ్యారేజ్ ఇసుక నేల మీద ఉంది.", "కింద నుంచి నీళ్లు ఊరుకుంటూ ఆ ఇసుకని తోసుకుపోయాయి.", "ఫౌండేషన్ కింద ఖాళీ ఏర్పడింది.",
 "డ్యామ్ సేఫ్టీ అథారిటీ తీర్పు —", "ప్లానింగ్, డిజైన్, క్వాలిటీ, నిర్వహణలో లోపాలు.", "మూడు బ్యారేజ్‌లకి రిపేర్లు తప్పనిసరి.", "దెబ్బతిన్న బ్లాక్‌ని జాగ్రత్తగా తీసేయాలి,", "లేదా స్థిరపరచాలి అని చెప్పింది.",
 "ఇప్పటికి మూడు బ్యారేజ్‌ల గేట్లు తెరిచే ఉన్నాయి;", "మేడిగడ్డ నుంచి పంపింగ్ ఆగిపోయింది.", "రెండు వేల ఇరవై ఆరు, నవంబర్‌లో ప్రభుత్వం", "దాదాపు నాలుగు వేల నూట తొంభై మూడు కోట్ల రిపేర్లకి ఆమోదం తెలిపింది;", "పనులు డిసెంబర్‌లో మొదలవ్వాలి.",
 "అంటే —", "గోదావరిని ఐదు వందల మీటర్లకు పైగా ఎక్కించిన ప్రాజెక్ట్,", "మొదటి మెట్టు దగ్గరే దెబ్బ తిన్నది.", "లక్షన్నర కోట్ల ప్రాజెక్ట్ మళ్ళీ నిలబడుతుందా?", "కామెంట్స్‌లో చెప్పండి.",
]
def run(*a): return subprocess.run(a, capture_output=True, text=True, encoding='utf8', errors='ignore')
def dur(f): return float(run('ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f).stdout)
def silences(f, d=0.2):
    e = run('ffmpeg', '-v', 'info', '-i', f, '-af', f'silencedetect=noise=-34dB:d={d}', '-f', 'null', '-').stderr
    return [(float(b) - float(c), float(b)) for b, c in re.findall(r'silence_end: ([\d.]+) \| silence_duration: ([\d.]+)', e)]
norm = lambda s: re.sub(r'[\s\W_]+', '', s)

# ---- 1. words with times (or, with FAST=1, the phrases fitted to the pauses by their length - seconds, not minutes)
WJ = f'{W}/words.json'
FAST = os.environ.get('FAST') == '1' or os.environ.get('RAWJ') == '1'
if os.environ.get('RAWJ') == '1':
    # phrase times fitted by kathavitu/scripts/kal-align2.py (syllable counts against a steady speaking rate)
    rj = json.load(open(f'{W}/raw.json'))
    starts = [a for a, b in rj]; ends = [b for a, b in rj]; words = []
elif FAST:
    import math
    L0 = dur(RAW); allp = silences(RAW, 0.12)
    sp0 = allp[0][1] if allp and allp[0][0] < 0.05 else 0.0
    ps = [s for s in allp if s[0] > 0.1 and s[1] < L0 - 0.1]
    C = len(ps); gaps = [b - a for a, b in ps]
    ln = [len(norm(t)) for t in TE]
    strong = [bool(re.search(r'[.?!;]$', t.strip())) for t in TE]
    inner = [len(re.findall(r'[,—;]', t.strip()[:-1])) for t in TE]
    rate = (L0 - sp0 - sum(gaps)) / sum(ln)
    def cost(k, i, j):
        a = sp0 if i < 0 else ps[i][1]; e = L0 if j == C else ps[j][0]
        sw = range(i + 1, j); g = sum(gaps[q] for q in sw); nlong = sum(1 for q in sw if gaps[q] >= 0.38)
        act = max(0.05, e - a - g); c = 3 * math.log(act / (ln[k] * rate)) ** 2
        c += 2.0 * max(0, len(sw) - inner[k]) + 6.0 * nlong
        if j < C and strong[k] and gaps[j] < 0.38: c += 3.0 + 10.0 * (0.38 - gaps[j])
        return c
    P = len(TE); INF = 1e18
    best = [[INF] * (C + 2) for _ in range(P + 1)]; arg = [[None] * (C + 2) for _ in range(P + 1)]
    best[0][0] = 0.0
    for k in range(P):
        for i in range(-1, C):
            if best[k][i + 1] >= INF: continue
            for j in range(i + 1, min(C, i + 8) + 1):
                if (k == P - 1) != (j == C): continue
                v = best[k][i + 1] + cost(k, i, j)
                if v < best[k + 1][j + 1]: best[k + 1][j + 1] = v; arg[k + 1][j + 1] = i
    js, j = [], C
    for k in range(P, 0, -1): js.append(j); j = arg[k][j + 1]
    js.reverse()
    starts, ends = [], []
    for k, j in enumerate(js):
        i = js[k - 1] if k else -1
        starts.append(sp0 if i < 0 else ps[i][1]); ends.append(L0 - 0.05 if j == C else ps[j][0])
    words = []
elif not os.path.exists(WJ):
    from faster_whisper import WhisperModel
    m = WhisperModel(os.environ.get('WMODEL', 'medium'), device='cpu', compute_type='int8', download_root='D:/hf-cache/hub', cpu_threads=4)
    segs, _ = m.transcribe(RAW, language='te', word_timestamps=True, beam_size=int(os.environ.get('WBEAM', '5')), vad_filter=False, condition_on_previous_text=False, temperature=0.0,
                           initial_prompt=' '.join(TE[:6]))
    words = [{'w': w.word, 'a': w.start, 'b': w.end} for s in segs for w in s.words]
    json.dump(words, open(WJ, 'w', encoding='utf8'), ensure_ascii=False)
if not FAST: words = json.load(open(WJ, encoding='utf8'))
# ---- 2. characters of the transcript with times, matched to the script's characters
if not FAST:
  tc, tt = [], []
  for w in words:
      s = norm(w['w'])
      for i, ch in enumerate(s): tc.append(ch); tt.append(w['a'] + (w['b'] - w['a']) * (i + 0.5) / max(1, len(s)))
  sc, owner = [], []
  for k, p in enumerate(TE):
      for ch in norm(p): sc.append(ch); owner.append(k)
  sm = difflib.SequenceMatcher(None, sc, tc, autojunk=False)
  st = [None] * len(sc)
  for a, b, n in sm.get_matching_blocks():
      for i in range(n): st[a + i] = tt[b + i]
  starts, ends, matched = [None] * len(TE), [None] * len(TE), [0] * len(TE)
  for i, t in enumerate(st):
      if t is None: continue
      k = owner[i]; matched[k] += 1
      if starts[k] is None: starts[k] = t
      ends[k] = t
  # unmatched phrases: interpolate between neighbours
  L = dur(RAW)
  for k in range(len(TE)):
      if starts[k] is None or matched[k] < max(2, len(norm(TE[k])) * 0.25):
          prev = next((ends[j] for j in range(k - 1, -1, -1) if ends[j] is not None and matched[j] >= 2), 0.0)
          nxt = next((starts[j] for j in range(k + 1, len(TE)) if starts[j] is not None and matched[j] >= 2), L)
          starts[k], ends[k] = prev + 0.05, max(prev + 0.3, nxt - 0.05)
          print(f'  phrase {k} interpolated')

else:
  matched = [99] * len(TE)
# snap each phrase start back to the end of the pause just before it (word starts from whisper run a little late)
sil = silences(RAW, 0.12)
for k in range(len(TE)):
    before = [b for a, b in sil if b <= starts[k] + 0.12 and b >= starts[k] - 0.6]
    if before: starts[k] = min(starts[k], before[-1])
    if k and starts[k] < ends[k - 1]: starts[k] = ends[k - 1]
raw = [(round(a, 2), round(max(a + 0.2, b + 0.15), 2)) for a, b in zip(starts, ends)]

# ---- 3. pace: speed up, cap the pauses, loudness
fast = f'{W}/fast.wav'
run('ffmpeg', '-v', 'error', '-y', '-i', RAW, '-af', f'atempo={SPEED}', '-ar', '44100', '-ac', '1', fast)
D = dur(fast); fs = [s for s in silences(fast) if s[0] > 0.05 and s[1] < D - 0.05 and s[1] - s[0] > CAP]
keep, t = [], 0.0
for a, b in fs: keep.append((t, a + CAP / 2)); t = b - CAP / 2
keep.append((t, D))
parts = ';'.join(f'[0]atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.012,afade=t=out:st={b - a - 0.012:.3f}:d=0.012[p{i}]' for i, (a, b) in enumerate(keep))
graph = parts + ';' + ''.join(f'[p{i}]' for i in range(len(keep))) + f'concat=n={len(keep)}:v=0:a=1,loudnorm=I=-15:TP=-1.2:LRA=9[out]'
open(f'{W}/graph.txt', 'w').write(graph)
os.makedirs(PUB, exist_ok=True)
r = run('ffmpeg', '-v', 'error', '-y', '-i', fast, '-filter_complex_script', f'{W}/graph.txt', '-map', '[out]', '-ar', '44100', '-b:a', '192k', f'{PUB}/vo.mp3')
if r.stderr.strip(): print(r.stderr[-300:])
def m(tf):
    cut = 0.0
    for a, b in fs:
        x0, x1 = a + CAP / 2, b - CAP / 2
        if tf >= x1: cut += x1 - x0
        elif tf > x0: cut += tf - x0
    return tf - cut
OFF = 0.6     # the voice starts 0.6 s into the film (as the estimated timing did)
T = [[round(OFF + m(a / SPEED), 2), round(OFF + m(b / SPEED), 2)] for a, b in raw]
vlen = round(dur(f'{PUB}/vo.mp3'), 2)
total = int(max(OFF + vlen, T[-1][1]) + 2.2) + 1      # (the last phrases may not be recorded yet)
json.dump({'raw': raw, 'T': T, 'speed': SPEED, 'cap': CAP, 'vo': vlen}, open(f'{W}/timing.json', 'w'))
open('D:/Breeders/src/kaleshwaram/timing.gen.ts', 'w', encoding='utf8').write(
    f'// GENERATED by kathavitu/scripts/kal-vo.py (speed {SPEED}x, pauses capped at {CAP} s, voice from {OFF} s). Phrase [start, end] in film seconds.\n'
    f'export const VT: [number, number][] = {json.dumps(T)};\nexport const VO_FILM_SECONDS = {total};\n')
for k, (p, (a, b)) in enumerate(zip(TE, T)): print(f'{k:2d} {a:6.2f}-{b:6.2f} m{matched[k]:3d}/{len(norm(p)):3d}')
print(f'speed {SPEED}x cap {CAP}: voice {vlen} s, film {total} s')
