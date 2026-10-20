// Sound for ElonReel (src/elon/ElonReel.tsx) -> public/elon/mix.wav: the interview on top, Pine Pro's music low under it,
// a sound on every cut and on the graphics' beats.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SFX = join(ROOT, "audio/sfx");
const SR = 44100;

const CUT = 49.8, BODYS = CUT;
const OUTRO = 3;
const DUR = CUT + OUTRO + 0.2;
const N = Math.round(SR * DUR);
const cache = new Map();
const decode = (path) => {
  if (cache.has(path)) return cache.get(path);
  const raw = execFileSync("ffmpeg", ["-v", "error", "-i", path, "-ac", "2", "-ar", String(SR), "-f", "f32le", "-"], { maxBuffer: 1 << 30 });
  const f = new Float32Array(raw.buffer, raw.byteOffset, raw.length / 4);
  const n = f.length / 2, L = new Float32Array(n), R = new Float32Array(n);
  for (let i = 0; i < n; i++) { L[i] = f[2 * i]; R[i] = f[2 * i + 1]; }
  cache.set(path, [L, R]);
  return [L, R];
};
const sfx = (name) => decode(join(SFX, name));
const bus = () => [new Float32Array(N), new Float32Array(N)];
const MUSIC = bus(), FX = bus(), BIG = bus(), VOICE = bus();
const put = (b, [L, R], t, { gain = 1, from = 0, len, fadeIn = 0.002, fadeOut = 0.02, pan = 0 } = {}) => {
  const s0 = Math.round(t * SR), a = Math.round(from * SR);
  const n = Math.min(len ? Math.round(len * SR) : L.length - a, L.length - a);
  const fi = Math.max(1, fadeIn * SR), fo = Math.max(1, fadeOut * SR);
  const gl = Math.min(1, 1 - pan), gr = Math.min(1, 1 + pan);
  for (let i = 0; i < n; i++) {
    const j = s0 + i;
    if (j < 0) continue;
    if (j >= N) break;
    const e = Math.min(1, i / fi, (n - i) / fo) * gain;
    b[0][j] += L[a + i] * e * gl;
    b[1][j] += R[a + i] * e * gr;
  }
};
const peakCache = new Map();
const peakOf = (name) => {
  if (peakCache.has(name)) return peakCache.get(name);
  const [L, R] = sfx(name), w = Math.round(0.01 * SR);
  let best = 0, at = 0, acc = 0;
  for (let i = 0; i < L.length; i++) {
    acc += Math.abs(L[i]) + Math.abs(R[i]);
    if (i >= w) acc -= Math.abs(L[i - w]) + Math.abs(R[i - w]);
    if (acc > best) { best = acc; at = (i - w / 2) / SR; }
  }
  peakCache.set(name, Math.max(0, at));
  return Math.max(0, at);
};
// place a sound so its loudest moment lands on `t`
const hit = (name, t, gain, opts = {}) => put(opts.big ? BIG : FX, sfx(name), t - peakOf(name), { gain, ...opts });
// play from the file's start (for sounds whose start matters, like typing)
const at = (name, t, gain, opts = {}) => put(opts.big ? BIG : FX, sfx(name), t, { gain, ...opts });




// ---------- voice + music ----------
put(VOICE, decode(join(ROOT, "public/elon/cut.mp4")), 0, { fadeIn: 0.01, fadeOut: 0.1 });
put(MUSIC, decode(join(ROOT, "audio/music/musicdream-dramatic-cinematic-documentary-609202.mp3")), 0, { from: 102.38, len: DUR, gain: 0.42, fadeIn: 0.3, fadeOut: 1.2 });

// ---------- sound design (mirrors SCENES in src/elon/edit.tsx) ----------
const SCENES = [0, 2.45, 4.45, 5.8, 7.95, 10.4, 13.35, 16.85, 19.4, 25.55, 28.7, 32.1, 36.3, 38.65, 42.25, 47.4];
const POP = "Pop 1.mp3", TICK = "Clicks/Click_03.wav", CLICK = "mixkit-hard-pop-click-2364.wav";
const WH = ["Swishes/Short whip.wav", "Swishes/Sharp swoosh.wav", "Swishes/Fast swish.wav", "Swishes/Fast zing.wav"];
SCENES.slice(1).forEach((c, i) => hit(WH[i % WH.length], c, 0.2, { pan: (i % 3 - 1) * 0.25 }));
// the hook: After Effects struck out
hit("Subdrop Low+Hi/SD_Low+Hi_02.wav", 0.05, 0.3, { big: true });
hit("Swishes/Short whip.wav", 0.55, 0.16, { pan: -0.2 }); hit("Swishes/Short whip.wav", 0.8, 0.16, { pan: 0.2 });
hit("Digital HUD Interface Sounds/Wrong.wav", 0.88, 0.12);
// exceed
hit("Swishes/Golden swoosh.wav", 1.96, 0.24); hit("05 Impact.wav", 2.0, 0.24, { big: true });
// everyone, summed, out-run
for (let c = 0; c < 8; c++) hit(TICK, 2.5 + c * 0.08, 0.07, { pan: (c / 7 - 0.5) * 0.8 });
hit("Swishes/Delay woosh.wav", 3.42, 0.2); hit("Swishes/Future zing.wav", 3.96, 0.2); hit(POP, 4.4, 0.16);
// five years
hit("Digital HUD Interface Sounds/HUD Screen - 01.wav", 4.5, 0.12); hit("Swishes/Future swoosh.wav", 5.0, 0.16); hit("Bells/Bells 03.wav", 5.55, 0.08);
// his guess
hit(TICK, 6.6, 0.12); hit(POP, 7.32, 0.16);
// the mosaic
for (let i = 0; i < 12; i++) hit(POP, 8.1 + i * 0.07 + 0.12, 0.08, { pan: ((i % 6) / 5 - 0.5) * 0.8 });
for (let i = 0; i < 12; i++) hit(CLICK, 9.6 + i * 0.09 + 0.1, 0.07, { pan: ((i % 6) / 5 - 0.5) * 0.8 });
hit("Swishes/Golden swoosh.wav", 12.45, 0.2); hit("Bells/Bells 03.wav", 12.6, 0.1);
// control
hit("05 Impact.wav", 15.7, 0.22, { big: true }); hit(POP, 16.25, 0.16);
// the chart
hit(TICK, 17.15, 0.1); hit(POP, 19.55, 0.14); hit(POP, 20.0, 0.14);
hit("Cinematic Whoosh Swoosh Sounds - pack 2/Cinematic Whoosh 03.wav", 21.2, 0.26); hit(TICK, 22.35, 0.12); hit(POP, 25.0, 0.14);
// in charge
hit("Swishes/Golden swoosh.wav", 27.95, 0.2);
// evolution
hit("Digital HUD Interface Sounds/HUD Screen - 02.wav", 28.8, 0.1); [28.95, 30.45, 31.55].forEach((x) => hit(POP, x, 0.15)); hit("Swishes/Short whip.wav", 30.65, 0.12);
// the story
hit(TICK, 33.95, 0.11); hit(TICK, 35.45, 0.11);
// bananas
hit("Pop Bubble Sound Effect.mp3", 38.02, 0.22); hit("05 Impact.wav", 38.0, 0.2, { big: true });
// the off switch
hit("Subdrop Low+Hi/SD_Low+Hi_04.wav", 38.7, 0.3, { big: true });
hit("Digital HUD Interface Sounds/HUD Screen - 03.wav", 40.45, 0.1); hit("Swishes/Short whip.wav", 41.6, 0.14);
// abundance
for (let i = 0; i < 14; i++) hit(POP, 44.65 + i * 0.05, 0.06, { pan: ((i % 7) / 6 - 0.5) * 0.9 });
hit("Bells/Bells 03.wav", 47.1, 0.1);
// end card (BreedersOutro at CUT)
hit("Swishes/Golden swoosh.wav", CUT + 0.4, 0.26);
hit("05 Impact.wav", CUT + 0.85, 0.32, { big: true });
hit("Bells/Bells 03.wav", CUT + 1.4, 0.14);
// enjoy the ride
hit("Swishes/Golden swoosh.wav", 49.0, 0.22); hit("Subdrop Low+Hi/SD_Low+Hi_02.wav", 49.05, 0.22, { big: true });

// ---------- mix + master ----------
const envDuck = (src, depth, ref, attS, relS) => {
  const d = new Float32Array(N).fill(1);
  let env = 0;
  const att = Math.exp(-1 / (attS * SR)), rel = Math.exp(-1 / (relS * SR));
  for (let i = 0; i < N; i++) {
    const lvl = Math.max(Math.abs(src[0][i]), Math.abs(src[1][i]));
    env = lvl > env ? att * env + (1 - att) * lvl : rel * env + (1 - rel) * lvl;
    d[i] = 1 - depth * Math.min(1, env / ref);
  }
  return d;
};
const duck = envDuck(BIG, 0.5, 0.25, 0.002, 0.22); // big hits dip the music
const vDuck = envDuck(VOICE, 0.6, 0.05, 0.01, 0.4); // the voice dips the music
const fDuck = envDuck(VOICE, 0.2, 0.08, 0.01, 0.3); // and only nudges the sounds, so every beat stays audible
const mix = bus();
for (let c = 0; c < 2; c++) for (let i = 0; i < N; i++) mix[c][i] = MUSIC[c][i] * 0.9 * duck[i] * vDuck[i] + (FX[c][i] * 2.2 + BIG[c][i] * 1.6) * fDuck[i] + VOICE[c][i] * 2.6;
{
  let env = 0;
  const att = Math.exp(-1 / (0.025 * SR)), rel = Math.exp(-1 / (0.2 * SR));
  for (let i = 0; i < N; i++) {
    const lvl = Math.max(Math.abs(mix[0][i]), Math.abs(mix[1][i]));
    env = lvl > env ? att * env + (1 - att) * lvl : rel * env + (1 - rel) * lvl;
    const db = 20 * Math.log10(env + 1e-9);
    const g = db > -12 ? 10 ** ((-(db + 12) / 3) / 20) : 1;
    mix[0][i] *= g; mix[1][i] *= g;
  }
}
let sum = 0;
const BODY = Math.round(BODYS * SR);
for (const x of mix) for (let i = 0; i < BODY; i++) sum += x[i] * x[i];
const gain = 0.2 / Math.sqrt(sum / (2 * BODY));
const CEIL = 0.89, LA = Math.round(0.006 * SR), REL = Math.exp(-1 / (0.1 * SR));
const need = new Float32Array(N);
for (let i = 0; i < N; i++) { const p = Math.max(Math.abs(mix[0][i]), Math.abs(mix[1][i])) * gain; need[i] = p > CEIL ? CEIL / p : 1; }
const gr = new Float32Array(N);
{
  let g = 1;
  const dq = [];
  for (let i = 0; i < N + LA; i++) {
    if (i < N) { while (dq.length && need[dq[dq.length - 1]] >= need[i]) dq.pop(); dq.push(i); }
    const j = i - LA;
    if (j < 0) continue;
    while (dq.length && dq[0] < j) dq.shift();
    const target = dq.length ? need[dq[0]] : 1;
    g = target < g ? target : target - (target - g) * REL;
    gr[j] = g;
  }
}
const out = join(ROOT, "public/elon/mix.wav");
mkdirSync(dirname(out), { recursive: true });
const buf = Buffer.alloc(44 + N * 4);
buf.write("RIFF", 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write("WAVE", 8);
buf.write("fmt ", 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
buf.write("data", 36); buf.writeUInt32LE(N * 4, 40);
let peak = 0;
for (let i = 0; i < N; i++) for (let c = 0; c < 2; c++) {
  let v2 = mix[c][i] * gain * gr[i];
  v2 = Math.max(-CEIL, Math.min(CEIL, v2));
  peak = Math.max(peak, Math.abs(v2));
  buf.writeInt16LE(Math.round(v2 * 32767), 44 + (i * 2 + c) * 2);
}
writeFileSync(out, buf);
console.log(`Wrote ${out} (gain ${gain.toFixed(2)}, peak ${peak.toFixed(3)})`);
