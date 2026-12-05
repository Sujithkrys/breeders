# encode a batch: frames (seq30g) + voice + subtitle PNGs on their intervals -> out/<name>
import json, glob, subprocess, sys, os
R = 'D:/render/coringa/long/final'; b, out = sys.argv[1], sys.argv[2]; sd = f'{R}/{b}/seq30g'
caps = json.load(open(f'{R}/subsheet.json', encoding='utf-8'))['subs']; tl = json.load(open(f'{R}/{b}/subs.json', encoding='utf-8'))
pngs = sorted(glob.glob(f'{R}/caps/element-*.png'), key=lambda f: int(f.split('element-')[1].split('.')[0]))
inp = ['-framerate', '30', '-i', f'{sd}/%05d.jpg', '-i', f'{R}/{b}/voice115b.wav' if os.path.exists(f'{R}/{b}/voice115b.wav') else f'{R}/{b}/voice115.wav']; parts = []; chain = '[0:v]'
for k, (a, e, t) in enumerate(tl):
    inp += ['-i', pngs[caps.index(t)]]; o = f'[v{k}]'; parts.append(f"{chain}[{k + 2}:v]overlay=0:0:enable='between(t,{a:.3f},{e - 0.001:.3f})'{o}"); chain = o
open(f'{R}/{b}/capgraph.txt', 'w').write(';'.join(parts))
subprocess.run(['ffmpeg', '-v', 'error', '-y', *inp, '-filter_complex_script', f'{R}/{b}/capgraph.txt', '-map', chain, '-map', '1:a', '-c:v', 'libx264', '-crf', '17', '-preset', 'medium',
                '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest', '-movflags', '+faststart', out], check=True)
print(out)
