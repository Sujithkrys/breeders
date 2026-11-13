# Mix the Polavaram preview soundtrack with ffmpeg straight from kathavitu/polavaram/src/Film.tsx (CUT, SPEED and the <Fx> list),
# so the preview always matches the film: VO, the quiet music bed, and each effect at its shot. Seconds, not frames.
import re, subprocess
src = open('D:/Breeders/src/polavaram/Film.tsx', encoding='utf8').read()
speed = float(re.search(r'const SPEED = ([\d.]+)', src).group(1))
cut = [float(x) / speed for x in re.search(r'const CUT = \[([^\]]+)\]', src).group(1).replace('\n', ' ').split(',')]
fx = re.findall(r'<Fx file="([^"]+)" from=\{at\((\d+)(?:, ([\d.]+))?\)\} dur=\{([\d.]+)\} vol=\{([\d.]+)\} />', src)
P = 'D:/Breeders/public/polavaram'
end = cut[-1] + 1.6
inputs = ['-i', f'{P}/vo/vo115.mp3', '-i', f'{P}/sfx/music.mp3']
chains = ['[0]volume=1[vo]', f'[1]atrim=0:{end:.2f},volume=0.09,afade=t=in:d=1,afade=t=out:st={cut[-1]:.2f}:d=1.5[mu]']
labels = ['[vo]', '[mu]']
for k, (f, shot, delay, dur, vol) in enumerate(fx):
    t = cut[int(shot)] + float(delay or 0); ms = int(t * 1000)
    inputs += ['-i', f'{P}/sfx/{f}']
    chains.append(f'[{k + 2}]atrim=0:{dur},volume={vol},adelay={ms}|{ms}[a{k}]'); labels.append(f'[a{k}]')
graph = ';'.join(chains) + ';' + ''.join(labels) + f'amix=inputs={len(labels)}:normalize=0:duration=longest,atrim=0:{end:.2f},alimiter=limit=0.95[out]'
subprocess.run(['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex', graph, '-map', '[out]', '-c:a', 'aac', '-b:a', '160k', 'D:/render/pol/prev-audio.m4a'], check=True)
print('mixed', len(fx), 'effects,', round(end, 1), 's')
