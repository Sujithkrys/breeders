// Sound for ClaudeFull (src/claudemade/Full.tsx) -> public/claudefull/mix5.wav. Usage: node scripts/compose-full.mjs [vo.mp3] [voStart]
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SFX = join(ROOT, "audio/sfx");
const SR = 44100;

// mirrors FULL_BEATS in src/claudemade/Full.tsx
const S = { body: 43.5 };
const DUR = S.body;
const N = Math.round(SR * DUR);
const VO_FILE = process.argv[2] ?? join(ROOT, "audio/claudefull-vo.wav"); // Liam, 1.06× (pitch kept), natural pauses
const VO_AT = Number(process.argv[3] ?? 0.1);
const CUTS = [0, 0.55, 1.5, 1.92, 2.18, 3.62, 4.95, 5.25, 5.55, 6.45, 7.72, 9.5, 11.2, 12.5, 14.27, 15.25, 15.62, 16.6, 18.05, 18.82, 19.68, 20.33, 21.55, 22.6, 24.2, 25.05, 25.75, 27.45, 28.1, 32.2, 33.3, 35.0, 35.55, 37.7, 38.5, 39.65];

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
const HOLDS = [];
const hold = (x) => x + HOLDS.reduce((a, [p, d]) => (x > p ? a + d : a), 0);
const hit = (name, t0, gain, opts = {}, t = hold(t0)) => put(opts.big ? BIG : FX, sfx(name), t - peakOf(name), { gain, ...opts });
// play from the file's start (for sounds whose start matters, like typing)
const at = (name, t0, gain, opts = {}, t = hold(t0)) => put(opts.big ? BIG : FX, sfx(name), t, { gain, ...opts });



// ---------- voice + music ----------
if (VO_FILE) put(VOICE, decode(VO_FILE), VO_AT, { fadeIn: 0.005, fadeOut: 0.05 });
put(MUSIC, decode(join(ROOT, "audio/music/musicdream-dramatic-cinematic-documentary-609202.mp3")), 0.5, { from: 102.38, len: S.body, gain: 0.55, fadeIn: 0.05, fadeOut: 1.2 });

const CLICK = "mixkit-hard-pop-click-2364.wav", IMP = "05 Impact.wav", POP = "Pop 1.mp3", MC = "Mouse Click.mp3", TYPE = "keyboard-typing-5997.mp3";
const WH = ["Swishes/Fast swish.wav", "Swishes/Fast zing.wav", "Swishes/Short whip.wav", "Swishes/Sharp swoosh.wav"];
CUTS.slice(1).forEach((x, i) => { hit(WH[i % 4], x, 0.22, { pan: (i % 3 - 1) * 0.2 }); hit(CLICK, x, 0.13); });
// HOLY SH*T.
hit("Swishes/Future zing.wav", 0.05, 0.2); hit(IMP, 0.6, 0.45, { big: true }); hit("Subdrop Low+Hi/SD_Low+Hi_02.wav", 0.6, 0.4, { big: true });
// editing app: blade, sparks
hit("Swishes/Delay woosh.wav", 2.3, 0.16); hit("Swishes/Sharp swoosh.wav", 3.15, 0.34); hit("Wine Glass Shatter.mp3", 3.2, 0.12); hit(IMP, 3.25, 0.34, { big: true });
// 30 days
for (let i = 0; i < 10; i++) hit("Clicks/Click_03.wav", 3.62 + i * 0.06, 0.09); hit(IMP, 4.07, 0.24, { big: true });
// frame
hit(IMP, 5.42, 0.24, { big: true }); hit("camera shot flash 2.wav", 5.45, 0.16);
// written by Claude
hit("shot light energy.mp3", 6.7, 0.24); hit("Swishes/Golden swoosh.wav", 6.75, 0.24); hit(IMP, 6.95, 0.36, { big: true }); hit("Bells/Bells 03.wav", 7.1, 0.12);
// not a template / plugin
[8.07, 8.77].forEach((x) => { hit(IMP, x, 0.24, { big: true }); hit("Swishes/Short whip.wav", x, 0.16); });
// MCP: pops, clicks, blade
[9.5, 9.7, 9.9].forEach((x) => hit(POP, x + 0.1, 0.16)); [10.4, 10.7].forEach((x) => hit(MC, x, 0.24));
hit("Swishes/Sharp swoosh.wav", 10.85, 0.32); hit(IMP, 10.95, 0.38, { big: true }); hit("Subdrop Low+Hi/SD_Low+Hi_04.wav", 11.0, 0.26, { big: true });
hit(IMP, 11.25, 0.22, { big: true });
// direct pipeline, AS CODE
[12.55, 12.76, 12.97].forEach((x) => hit(POP, x + 0.05, 0.18)); hit("shot light energy.mp3", 13.2, 0.2); hit(IMP, 14.32, 0.36, { big: true });
// prompt, send, the slams
at(TYPE, 16.7, 0.28, { from: 0.4, len: 1.35, fadeOut: 0.1 }); hit(MC, 18.0, 0.36); hit("Iphone Send.wav", 18.02, 0.2);
[18.05, 18.82, 19.68, 20.33].forEach((x) => hit(IMP, x + 0.05, 0.22, { big: true }));
// seconds later… type, 3D, camera
hit("ES_Riser Suction 5 - SFX Producer.mp3", 21.6, 0.16); hit(IMP, 22.65, 0.36, { big: true }); hit(IMP, 24.25, 0.28, { big: true }); hit("Swishes/Space ship fly by.wav", 25.05, 0.26);
// all on the beat
[0.12, 0.36, 0.6, 0.84].forEach((p) => { hit(IMP, 25.75 + p * 1.6, 0.22, { big: true }); hit(POP, 25.75 + p * 1.6, 0.16); });
// old editor labels
for (let i = 0; i < 6; i++) hit(POP, 28.1 + i * 0.74 + 0.1, 0.18, { pan: (i % 3 - 1) * 0.3 }); hit("Glitch transition sounds/T6.wav", 31.9, 0.14);
// the slice, 8 hours, 30 seconds
hit("Swishes/Sharp swoosh.wav", 32.25, 0.34); hit("Wine Glass Shatter.mp3", 32.3, 0.14); hit("Subdrop Low+Hi/SD_Low+Hi_04.wav", 32.45, 0.3, { big: true }); hit(IMP, 32.8, 0.32, { big: true }); hit(IMP, 33.35, 0.26, { big: true });
// now
hit(IMP, 35.05, 0.36, { big: true }); [35.55, 36.25, 36.95].forEach((x) => { hit(POP, x + 0.15, 0.22); hit("Digital HUD Interface Sounds/Select - 01.wav", x + 0.15, 0.12); });
// cta
hit("Swishes/Golden swoosh.wav", 39.75, 0.26); hit("Bells/Bells 03.wav", 40.1, 0.14);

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
const vDuck = envDuck(VOICE, 0.35, 0.05, 0.01, 0.4); // the voice dips only the music, gently
const mix = bus();
for (let c = 0; c < 2; c++) for (let i = 0; i < N; i++) mix[c][i] = MUSIC[c][i] * 1.5 * duck[i] * vDuck[i] + FX[c][i] * 2.6 + BIG[c][i] * 2.0 + VOICE[c][i] * 1.6;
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
const out = join(ROOT, "public/claudefull/mix5.wav");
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
