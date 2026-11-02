# flow4k.py out.mp4 F0 F1: one chunk (frames F0..F1-1, video only) of the 4K master of the Flow cut, built without
# rendering the clips through the browser; scripts/moon/flow4k.sh renders the chunks two at a time, joins them and adds
# the sound (one graph over the whole film with every clip open stalled ffmpeg at the end).
# The video layer is rebuilt in ffmpeg straight from public/moon/clips at 2160x3840 with the same timeline as MoonFlow
# (SEGS in src/moon/Flow.tsx: source in/out, speed, 0.7 s dissolves between different clips, the turtle crop), then the
# graphics layer rendered by Remotion (composition MoonFlowOverlay, transparent PNGs in D:/render/ov4k) goes on top,
# public/moon/mix.wav is added when the chunks are joined.
import math, re, subprocess, sys
FPS, W, H, XF = 30, 2160, 3840, 0.7
src = open('src/moon/Flow.tsx', encoding='utf8').read()
block = src[src.index('export const SEGS'):]
block = block[:block.index('];')]
segs = []
for m in re.finditer(r'\{ a: ([\d.]+), b: ([\d.]+), clip: "([^"]+)", s0: ([\d.]+), s1: ([\d.]+)(.*?)\}', block):
    a, b, clip, s0, s1, rest = float(m[1]), float(m[2]), m[3], float(m[4]), float(m[5]), m[6]
    z = re.search(r'zoom: \[([\d.]+), ([\d.]+), ([\d.]+), ([\d.]+)\]', rest)
    segs.append(dict(a=a, b=b, clip=clip, s0=s0, s1=s1, zoom=[float(x) for x in z.groups()] if z else None))
vo_len = float(re.search(r'VO_LEN = ([\d.]+)', open('src/moon/timing.ts', encoding='utf8').read())[1])
total = math.ceil(vo_len + float(re.search(r'seconds: Math\.ceil\(VO_LEN \+ ([\d.]+)\)', src)[1]))
out, F0, F1 = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
T0, n_out = F0 / FPS, F1 - F0

inputs, chains, labels = [], [], []
for i, g in enumerate(segs):
    pre = XF if i > 0 and segs[i - 1]['clip'] != g['clip'] else 0
    start = round((g['a'] - pre) * FPS) / FPS
    dout = g['b'] - g['a'] + pre + 2 / FPS
    if start >= F1 / FPS or start + dout <= T0: continue
    rate = (g['s1'] - g['s0']) / (g['b'] - g['a'])
    st = round(max(0, g['s0'] - pre * rate) * FPS) / FPS
    k = len(labels)
    inputs += ['-ss', f'{st:.4f}', '-t', f'{dout * rate + 0.2:.4f}', '-i', f'public/moon/clips/{g["clip"]}.mp4']
    # shot-local timing (speed, dissolve fade), then shift onto the chunk's clock and drop what falls before it
    f = f'[{k}:v]setpts=(PTS-STARTPTS)/{rate:.6f},fps={FPS},trim=duration={dout:.4f},format=yuva420p,'
    if pre: f += f'fade=t=in:st=0:d={pre}:alpha=1,'
    f += f'setpts=PTS+{start - T0:.4f}/TB,trim=start=0,'
    if g['zoom']:
        zf, ox, oy = g['zoom'][0], g['zoom'][2] / 100, g['zoom'][3] / 100
        zw, zh = round(W * zf / 2) * 2, round(H * zf / 2) * 2
        f += f'scale={zw}:{zh}:flags=lanczos,crop={W}:{H}:{round((zw - W) * ox)}:{round((zh - H) * oy)}'
    else:
        f += f'scale={W}:{H}:flags=lanczos'
    chains.append(f + f'[v{i}]'); labels.append(f'v{i}')
n = len(labels)
inputs += ['-start_number', str(F0), '-framerate', str(FPS), '-i', 'D:/render/ov4k/element-%04d.png']
fc = [f'color=c=0x05060C:s={W}x{H}:r={FPS}:d={n_out / FPS + 0.5},format=yuv420p[base]'] + chains
prev = 'base'
for j, l in enumerate(labels):
    fc.append(f'[{prev}][{l}]overlay=eof_action=pass:repeatlast=0[m{j}]'); prev = f'm{j}'
fc.append(f'[{n}:v]format=rgba[ov]')
fc.append(f'[{prev}][ov]overlay=eof_action=pass:format=auto,format=yuv420p[vout]')
cmd = ['ffmpeg', '-v', 'error', '-stats', '-y', *inputs, '-filter_complex', ';'.join(fc), '-map', '[vout]', '-frames:v', str(n_out),
       '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', str(FPS), out]
print(n, 'shots in frames', F0, F1)
sys.exit(subprocess.run(cmd).returncode)
