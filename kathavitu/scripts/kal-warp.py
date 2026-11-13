# Fit the voice to the video that is already rendered: every phrase of the raw ElevenLabs take (located word by word by
# kathavitu/scripts/kal-mms.py -> D:/render/kal/vo/raw.json) is cut out and placed where that phrase's caption and shot are in
# the film (the timing the video was rendered with: D:/render/kal/vo/timing.gen.render-v1.ts), sped up only as much as
# it needs to fit (around the film's 1.06x, never outside 1.0-1.3x). The music and effects are mixed back in exactly as
# before, and the new soundtrack is put on the existing video without re-encoding it.
# Usage: python kal-warp.py <video in> <video out>
import json, re, subprocess, sys
W = 'D:/render/kal/vo'; RAW = f'{W}/vo100.mp3'
VIN, VOUT = sys.argv[1], sys.argv[2]
g = open(f'{W}/timing.gen.render-v1.ts', encoding='utf8').read()
VT = json.loads(re.search(r'VT: \[number, number\]\[\] = (\[.*\]);', g).group(1)); FILM = int(re.search(r'VO_FILM_SECONDS = (\d+)', g).group(1))
R = json.load(open(f'{W}/raw.json'))
BASE, LO, HI, LEAD = 1.06, 1.0, 1.3, 0.04       # base pace, speed limits, voice leads its caption by 40 ms
place, prev_end, rows = [], 0.0, []
for k, ((ra, rb), (ta, tb)) in enumerate(zip(R, VT[:len(R)])):
    d = rb - ra
    start = max(ta - LEAD, prev_end + 0.06)
    nxt = VT[k + 1][0] - LEAD if k + 1 < len(VT) else FILM - 1.5
    if k == len(R) - 1 and k + 1 < len(VT): nxt = VT[k + 1][0] + 0.6     # the take ends here
    room = max(0.2, nxt - 0.08 - start)                 # it must be finished before the next phrase begins
    s = max(LO, BASE, d / room); s = min(HI, s)
    if d / s > room and s < HI: s = min(HI, d / room)
    place.append((ra, rb, s, start)); prev_end = start + d / s
    rows.append(f'{k:2d} film {ta:6.2f}  voice {start:6.2f}-{prev_end:6.2f}  x{s:.2f}' + ('  OVER by %.2f s' % (prev_end - nxt) if prev_end > nxt + 0.02 else ''))
print('\n'.join(rows))
# the voice track: each phrase trimmed (with 30 ms handles), sped up, faded at its edges, delayed to its place
inp, ch, lab = [], [], []
for i, (ra, rb, s, st) in enumerate(place):
    a, b = max(0.0, ra - 0.03), rb + 0.03
    ch.append(f'[0]atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS,atempo={s:.4f},afade=t=in:d=0.015,afade=t=out:st={max(0.0, (b - a) / s - 0.03):.3f}:d=0.03,adelay={int(st * 1000)}|{int(st * 1000)}[v{i}]')
    lab.append(f'[v{i}]')
graph = ';'.join(ch) + ';' + ''.join(lab) + f'amix=inputs={len(lab)}:normalize=0:duration=longest,apad,atrim=0:{FILM},loudnorm=I=-15:TP=-1.2:LRA=9[out]'
open(f'{W}/warp-graph.txt', 'w').write(graph)
r = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', RAW, '-filter_complex_script', f'{W}/warp-graph.txt', '-map', '[out]', '-ar', '44100', '-c:a', 'pcm_s16le', f'{W}/vo-warp.wav'], capture_output=True, text=True)
if r.returncode: print(r.stderr[-800:]); sys.exit(1)
# music + effects as before (kal-audio.js with the warped voice, already at film time, so no delay)
r = subprocess.run(['node', 'kathavitu/scripts/kal-audio.js'], cwd='D:/Breeders', env={**__import__('os').environ, 'VOFILE': f'{W}/vo-warp.wav', 'VODELAY': '0', 'GEN': f'{W}/timing.gen.render-v1.ts'}, capture_output=True, text=True)
print(r.stdout.strip(), r.stderr[-500:])
if r.returncode: sys.exit(1)
r = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', VIN, '-i', 'D:/render/kal/mix.m4a', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'copy', '-shortest', VOUT], capture_output=True, text=True)
if r.returncode: print(r.stderr[-500:]); sys.exit(1)
print('wrote', VOUT)
