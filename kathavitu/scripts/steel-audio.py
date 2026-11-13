# Mix the Vizag Steel soundtrack with ffmpeg from kathavitu/steel/src/Film.tsx (the FX list, MUSIC_VOL) and the phrase timing
# written by kathavitu/scripts/steel-vo.py (D:/render/steel/vo/timing.json), so the mix always matches the cut: the two VO
# parts, the quiet music bed, and each effect at its phrase. Writes D:/render/steel/mix.m4a.
import json, re, subprocess
film = open('D:/Breeders/src/steel/Film.tsx', encoding='utf8').read()
T = json.load(open('D:/render/steel/vo/timing.json'))
B0, K, total = T['B0'], T['K'], T['total']
mv = float(re.search(r'export const MUSIC_VOL = ([\d.]+)', film).group(1))
fx = []
for f, part, ph, delay, dur, vol in re.findall(r'\["([\w.]+)", "([AB])", (\d+), (-?[\d.]+), ([\d.]+), ([\d.]+)\],', film[film.index('export const FX'):]):
    start = (T['A'][int(ph)][0] if part == 'A' else B0 + T['B'][int(ph)][0]) + float(delay) * K
    fx.append((f, max(0.0, start), float(dur), float(vol)))
P = 'D:/Breeders/public/steel'
inputs = ['-i', f'{P}/vo/vo.mp3', '-i', f'{P}/sfx/music.mp3', '-i', f'{P}/vo/voB.mp3']
ms = int(B0 * 1000)
chains = ['[0]volume=1[vo]', f'[1]atrim=0:{total},volume={mv},afade=t=in:d=1,afade=t=out:st={total - 1.6:.2f}:d=1.5[mu]', f'[2]adelay={ms}|{ms}[vb]']
labels = ['[vo]', '[mu]', '[vb]']; n = 3
for k, (f, at, dur, vol) in enumerate(fx):
    ms = int(at * 1000); inputs += ['-i', f'{P}/sfx/{f}']
    chains.append(f'[{n}]atrim=0:{dur},afade=t=in:d=0.06,afade=t=out:st={max(0.05, dur - 0.35):.2f}:d=0.35,volume={vol},adelay={ms}|{ms}[a{k}]'); labels.append(f'[a{k}]'); n += 1
graph = ';'.join(chains) + ';' + ''.join(labels) + f'amix=inputs={len(labels)}:normalize=0:duration=longest,atrim=0:{total},alimiter=limit=0.95[out]'
open('D:/render/steel/mix-graph.txt', 'w').write(graph)
subprocess.run(['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex_script', 'D:/render/steel/mix-graph.txt', '-map', '[out]', '-c:a', 'aac', '-b:a', '192k', 'D:/render/steel/mix.m4a'], check=True)
print('mixed', len(fx), 'effects,', total, 's')
