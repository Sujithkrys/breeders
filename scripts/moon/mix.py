# mix.py: build public/moon/mix.wav for the Flow cut — VO (full), a low music bed (ducked under the voice), cut whooshes, impacts at
# the key moments, a riser into the Moon's vanishing, synthesised rain/wind/sea beds, and the Moon's return chime. 48 kHz stereo.
import subprocess, numpy as np, sys, os, wave
SR = 48000; DUR = 121.0; N = int(SR * DUR)
A = 'D:/Breeders/audio'
def load(path, start=0.0, dur=None):
    cmd = ['ffmpeg', '-v', 'error', '-i', path, '-ss', str(start)] + (['-t', str(dur)] if dur else []) + ['-f', 'f32le', '-ac', '2', '-ar', str(SR), '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, dtype=np.float32).reshape(-1, 2)
mix = np.zeros((N, 2), np.float32)
def put(x, at, gain=1.0, fade_out=0.0, fade_in=0.0):
    i = int(at * SR); x = x[: max(0, N - i)] * gain
    if len(x) == 0 or i >= N: return
    x = x.copy()
    if fade_in: n = min(len(x), int(fade_in * SR)); x[:n] *= np.linspace(0, 1, n)[:, None]
    if fade_out: n = min(len(x), int(fade_out * SR)); x[-n:] *= np.linspace(1, 0, n)[:, None]
    mix[i:i + len(x)] += x
def noise(dur, kind='pink', seed=1):
    r = np.random.default_rng(seed); w = r.standard_normal(int(dur * SR)).astype(np.float32)
    if kind == 'brown': w = np.cumsum(w); w -= w.mean(); w /= np.abs(w).max() + 1e-9; w *= 3
    elif kind == 'pink': f = np.fft.rfft(w); k = np.arange(len(f)); k[0] = 1; w = np.fft.irfft(f / np.sqrt(k), len(w)).astype(np.float32); w /= np.abs(w).max() + 1e-9; w *= 2.5
    return np.stack([w, np.roll(w, 97)], 1)
vo = load('D:/Breeders/public/moon/vo.wav')
voice_env = np.convolve(np.abs(vo[:, 0]), np.ones(2400) / 2400, 'same')
# music bed under the voice: ducked while the voice speaks
mus = load(f'{A}/music/musicdream-dramatic-cinematic-documentary-609202.mp3', 8.0, DUR)
L = min(len(mus), len(voice_env)); mus = mus[:L]
duck = 1 - 0.55 * np.clip(voice_env[:L] / 0.05, 0, 1)
duck = np.convolve(duck, np.ones(4800) / 4800, 'same')[:, None]
put(mus * duck * 0.18, 0, 1.0, fade_out=4.0, fade_in=2.0)
put(vo, 0, 1.0)
sfx = lambda n: load(f'{A}/sfx/{n}')
# the Moon vanishes (film 3.45 s): riser in, hit, low boom
put(sfx('ES_Riser Suction 5 - SFX Producer.mp3'), 1.6, 0.35)
put(sfx('05 Impact.wav'), 3.4, 0.55); put(sfx('11 Universe Boom A.wav'), 3.4, 0.35)
# cuts: soft whooshes
for t in [7.15, 22.37, 25.57, 37.59, 43.16, 54.53, 64.05, 78.44, 91.62, 97.35]:
    put(sfx('Short Whoosh.mp3'), t - 0.12, 0.22)
put(sfx('Fast whoosh.wav'), 33.1, 0.25)
# mechanism shots: a deep pulse as the top starts to wobble and as the tides collapse
put(sfx('01 Boom.wav'), 84.2, 0.35); put(sfx('12 Universe Boom B.wav'), 35.6, 0.25)
# beds
put(sfx('Spooky Wind.wav'), 18.0, 0.22, fade_out=1.0, fade_in=0.8)
rain = noise(9.4, 'pink', 3); band = rain - np.roll(rain, 20); put(band, 64.05, 0.035, fade_out=1.5, fade_in=1.5)
sea = noise(3.2, 'brown', 5); put(sea, 22.37, 0.05, fade_out=1.0, fade_in=1.0)
wind = noise(2.4, 'pink', 8); put(wind, 97.35, 0.05, fade_out=0.8, fade_in=0.6)
put(sfx('12 Universe Boom B.wav'), 66.5, 0.3); put(sfx('11 Universe Boom A.wav'), 70.6, 0.3)
# the Moon returns (film ~103 s): a bell, and an end chime when the question lands
bells = sorted(os.listdir(f'{A}/sfx/Bells'))
put(load(f'{A}/sfx/Bells/{bells[0]}', 0, 4.0), 102.9, 0.3, fade_out=1.5)
put(sfx('05 Impact.wav'), 109.0, 0.25); put(load(f'{A}/sfx/Bells/{bells[min(1, len(bells) - 1)]}', 0, 4.0), 109.0, 0.25, fade_out=2.0)
# master: soft limit, then loudness to about -16 LUFS
mix = np.tanh(mix * 0.9).astype(np.float32)
raw = 'D:/render/moon-mix-raw.wav'
with wave.open(raw, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype('<i2').tobytes())
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=9', '-ar', '48000', 'D:/Breeders/public/moon/mix.wav'])
print('mix ok', os.path.getsize('D:/Breeders/public/moon/mix.wav'))
