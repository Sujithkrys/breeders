// Sound for FramerFilm (src/framer/FramerFilm.tsx) -> public/framer/mix.wav. Usage: node scripts/compose-framer.mjs [vo.mp3] [voStart]
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SFX = join(ROOT, "audio/sfx");
const SR = 44100;

// mirrors src/framer/FramerFilm.tsx
const CUTS = [0, 1.1, 1.7, 2.3, 2.9, 3.5, 3.9, 4.5, 4.9, 5.6, 6.2, 6.9, 7.4, 8.6, 9.2, 9.8, 10.4, 11.2, 12.2, 13.0, 13.6, 14.6, 15.4, 16.0, 16.5, 17.0, 17.6, 18.6, 19.2, 19.9, 20.4, 21.6, 23.6, 25.0];
const S = { body: 27 };
const DUR = S.body + 3;
const N = Math.round(SR * DUR);
const VO_FILE = process.argv[2]; // the voiceover, when recorded
const VO_AT = Number(process.argv[3] ?? 0.2);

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
if (VO_FILE) put(VOICE, decode(VO_FILE), VO_AT, { fadeIn: 0.005, fadeOut: 0.05 });
put(MUSIC, decode(join(ROOT, "audio/music/musicdream-dramatic-cinematic-documentary-609202.mp3")), 0, { from: 102.38, len: S.body + 0.6, gain: 0.62, fadeIn: 0.2, fadeOut: 0.8 });

// ---------- a sound on every cut and every change ----------
const POP = "Pop 1.mp3", CLICK = "mixkit-hard-pop-click-2364.wav", MC = "Mouse Click.mp3", TICK = "Clicks/Click_03.wav";
const WH = ["Swishes/Short whip.wav", "Swishes/Sharp swoosh.wav", "Swishes/Fast swish.wav", "Swishes/Fast zing.wav"];
CUTS.slice(1).forEach((c, i) => { hit(WH[i % 4], c, 0.2, { pan: (i % 3 - 1) * 0.25 }); hit(CLICK, c + 0.01, 0.12); });
hit("Subdrop Low+Hi/SD_Low+Hi_02.wav", 0.05, 0.3, { big: true });
at("keyboard-typing-5997.mp3", 0.05, 0.28, { from: 0.4, len: 0.85, fadeOut: 0.08 });
[0.6, 0.66, 0.72, 0.78, 0.84].forEach((x) => hit(POP, x + 0.1, 0.1));
hit(MC, 1.4, 0.4); hit("Iphone Send.wav", 1.45, 0.2);
for (let i = 0; i < 8; i++) hit(TICK, 1.75 + i * 0.06, 0.09);
hit("Swishes/Golden swoosh.wav", 2.35, 0.24);
hit(MC, 3.2, 0.35); hit(POP, 3.22, 0.16);
hit(MC, 4.12, 0.35); hit("Digital HUD Interface Sounds/Select - 01.wav", 4.15, 0.14); hit(MC, 4.62, 0.3);
hit("shot light energy.mp3", 5.0, 0.26); hit("Cinematic Whoosh Swoosh Sounds - pack 2/Cinematic Whoosh 03.wav", 5.1, 0.24);
hit("Swishes/Future zing.wav", 6.35, 0.18);
hit("05 Impact.wav", 7.4, 0.36, { big: true }); hit("Bells/Bells 03.wav", 7.5, 0.1);
for (let i = 0; i < 5; i++) hit(POP, 8.65 + i * 0.1, 0.12, { pan: (i - 2) * 0.2 });
hit(MC, 9.45, 0.36); hit(TICK, 9.95, 0.1); hit(TICK, 10.1, 0.1); hit(TICK, 10.25, 0.1);
hit("Swishes/Short whip.wav", 10.75, 0.14); hit(POP, 11.6, 0.14); hit("Digital HUD Interface Sounds/Right (bells).wav", 11.7, 0.12);
for (let i = 0; i < 6; i++) hit(POP, 13.05 + i * 0.07 + 0.12, 0.14, { pan: (i / 5 - 0.5) * 0.8 });
hit("Swishes/Delay woosh.wav", 13.7, 0.2);
hit("Glitch transition sounds/T3.wav", 15.95, 0.1); hit("Glitch transition sounds/T3.wav", 16.45, 0.1);
[17.6, 17.9, 18.15].forEach((x) => hit(POP, x + 0.1, 0.14));
hit(MC, 19.6, 0.45); hit("Swishes/Golden swoosh.wav", 19.7, 0.26); hit("05 Impact.wav", 19.9, 0.36, { big: true });
at("keyboard-typing-5997.mp3", 19.95, 0.22, { from: 0.4, len: 0.3, fadeOut: 0.05 });
hit("Message sound.mp3", 20.55, 0.2); at("Display Digits 1.wav", 20.5, 0.1, { len: 1.0, fadeOut: 0.2 });
hit("Subdrop Low+Hi/SD_Low+Hi_04.wav", 23.6, 0.3, { big: true }); hit("Swishes/Golden swoosh.wav", 24.0, 0.2);
hit("05 Impact.wav", 25.0, 0.34, { big: true }); hit("Bells/Bells 03.wav", 25.3, 0.12);
hit("Swishes/Golden swoosh.wav", S.body + 0.4, 0.26); hit("05 Impact.wav", S.body + 0.85, 0.32, { big: true }); hit("Bells/Bells 03.wav", S.body + 1.4, 0.14);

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
const vDuck = envDuck(VOICE, 0.6, 0.05, 0.01, 0.4); // the voice dips the music and sounds
const mix = bus();
for (let c = 0; c < 2; c++) for (let i = 0; i < N; i++) mix[c][i] = (MUSIC[c][i] * 0.9 * duck[i] + FX[c][i] * 0.95 + BIG[c][i] * 0.9) * vDuck[i] + VOICE[c][i] * 2.6;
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
const BODY = Math.round(S.body * SR);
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
const out = join(ROOT, "public/framer/mix.wav");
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
