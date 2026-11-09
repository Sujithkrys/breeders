# Word-level forced alignment of the Kaleshwaram voice-over with Meta's MMS aligner (torchaudio MMS_FA, multilingual,
# works on romanised text). The Telugu script (TE in kal-vo.py, exactly as spoken, numbers in words) is romanised
# letter by letter, the raw take is run through the model in 15 s windows (one pass over 2 min would not fit in
# memory), and every word gets its start and end. Each phrase starts at its first word and ends at its last.
# Writes D:/render/kal/vo/raw.json (used by kal-vo.py with RAWJ=1) and D:/render/kal/vo/words-mms.json.
# Needs: torch + torchaudio in D:/pylibs, model cache in D:/torch-cache.  Usage: python kal-mms.py
import sys, os, json, re, subprocess
sys.path.insert(0, 'D:/pylibs'); os.environ.setdefault('TORCH_HOME', 'D:/torch-cache')
import numpy as np, torch, torchaudio
src = open('D:/Breeders/scripts/kal-vo.py', encoding='utf-8-sig').read()
exec(src.split('def run(')[0])                       # TE, W, RAW
NP = int(os.environ.get('NPHR', len(TE))); P0 = int(os.environ.get('PHR0', 0)); TE = TE[P0:NP]   # the phrases this take contains
RAW = os.environ.get('RAWF', RAW); OUTJ = os.environ.get('OUTJ', f'{W}/raw.json')

# ---- Telugu script -> plain latin letters (what MMS_FA's tokenizer knows: a-z and ')
V = {'అ': 'a', 'ఆ': 'aa', 'ఇ': 'i', 'ఈ': 'ii', 'ఉ': 'u', 'ఊ': 'uu', 'ఋ': 'ru', 'ఎ': 'e', 'ఏ': 'ee', 'ఐ': 'ai', 'ఒ': 'o', 'ఓ': 'oo', 'ఔ': 'au'}
M = {'ా': 'aa', 'ి': 'i', 'ీ': 'ii', 'ు': 'u', 'ూ': 'uu', 'ృ': 'ru', 'ె': 'e', 'ే': 'ee', 'ై': 'ai', 'ొ': 'o', 'ో': 'oo', 'ౌ': 'au'}
K = {'క': 'k', 'ఖ': 'kh', 'గ': 'g', 'ఘ': 'gh', 'ఙ': 'n', 'చ': 'ch', 'ఛ': 'chh', 'జ': 'j', 'ఝ': 'jh', 'ఞ': 'n', 'ట': 't', 'ఠ': 'th', 'డ': 'd',
     'ఢ': 'dh', 'ణ': 'n', 'త': 't', 'థ': 'th', 'ద': 'd', 'ధ': 'dh', 'న': 'n', 'ప': 'p', 'ఫ': 'ph', 'బ': 'b', 'భ': 'bh', 'మ': 'm', 'య': 'y',
     'ర': 'r', 'ఱ': 'r', 'ల': 'l', 'ళ': 'l', 'వ': 'v', 'శ': 'sh', 'ష': 'sh', 'స': 's', 'హ': 'h'}
def roman(word):
    out, i = [], 0
    while i < len(word):
        ch = word[i]
        if ch in K:
            out.append(K[ch]); nx = word[i + 1] if i + 1 < len(word) else ''
            if nx in M: out.append(M[nx]); i += 1
            elif nx == '్': i += 1
            else: out.append('a')
        elif ch in V: out.append(V[ch])
        elif ch == 'ం': out.append('m')
        elif ch == 'ః': out.append('h')
        i += 1
    return ''.join(out)
words, owner = [], []
for k, p in enumerate(TE):
    for w in re.split(r'[\s\-—,.;?!\'"‘’]+', p):
        r = roman(w)
        if r: words.append(r); owner.append(k)

# ---- audio -> emissions, window by window
bundle = torchaudio.pipelines.MMS_FA
SR = bundle.sample_rate
pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', RAW, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True).stdout
wav = torch.from_numpy(np.frombuffer(pcm, dtype=np.int16).astype(np.float32) / 32768.0)
model = bundle.get_model(with_star=False); model.eval()
torch.set_num_threads(4)
WIN = 15 * SR; ems = []
with torch.inference_mode():
    for a in range(0, len(wav), WIN):
        seg = wav[a:a + WIN]
        if len(seg) < SR // 10: seg = torch.nn.functional.pad(seg, (0, SR // 10 - len(seg)))
        em, _ = model(seg.unsqueeze(0)); ems.append(em[0])
        print(f'  window {a // WIN + 1}/{(len(wav) + WIN - 1) // WIN}', flush=True)
emission = torch.cat(ems).unsqueeze(0)
sec_per_frame = len(wav) / SR / emission.shape[1]
tokenizer, aligner = bundle.get_tokenizer(), bundle.get_aligner()
spans = aligner(emission[0], tokenizer(words))
wt = [(s[0].start * sec_per_frame, s[-1].end * sec_per_frame) for s in spans]
json.dump([{'w': w, 'k': k, 'a': round(a, 3), 'b': round(b, 3)} for w, k, (a, b) in zip(words, owner, wt)], open(OUTJ.replace('.json', '-words.json'), 'w'))
raw = []
for k in range(len(TE)):
    ix = [i for i, o in enumerate(owner) if o == k]
    raw.append([round(wt[ix[0]][0] - 0.03, 2), round(wt[ix[-1]][1] + 0.05, 2)])
json.dump(raw, open(OUTJ, 'w'))
for k, (a, b) in enumerate(raw): print(f'{k:2d} {a:6.2f}-{b:6.2f} {words[[i for i, o in enumerate(owner) if o == k][0]]} ... {words[[i for i, o in enumerate(owner) if o == k][-1]]}')
