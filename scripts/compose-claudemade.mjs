// Sound for ClaudeMade (src/claudemade/Film.tsx) -> public/claudemade/mix.wav. Usage: node scripts/compose-claudemade.mjs [vo.mp3] [voStart]
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SFX = join(ROOT, "audio/sfx");
const SR = 44100;

// mirrors src/claudemade/Film.tsx
const SC = [0, 2.0, 4.0, 6.2, 9.0, 11.2, 13.2, 14.4, 20.4, 21.6, 22.6, 24.0, 25.2, 26.8, 28.0, 32.5, 35.0, 38.5];
const S = { body: 42 };
const DUR = S.body;
const N = Math.round(SR * DUR);
const VO_FILE = process.argv[2];
const VO_AT = Number(process.argv[3] ?? 0.1);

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
put(MUSIC, decode(join(ROOT, "audio/music/musicdream-dramatic-cinematic-documentary-609202.mp3")), 0, { from: 102.38, len: S.body, gain: 0.6, fadeIn: 0.2, fadeOut: 1.5 });

// ---------- a hit on every slam, strike, shatter and pill ----------
const POP = "Pop 1.mp3", CLICK = "mixkit-hard-pop-click-2364.wav", TICK = "Clicks/Click_03.wav", IMP = "05 Impact.wav";
const WH = ["Swishes/Short whip.wav", "Swishes/Sharp swoosh.wav", "Swishes/Fast swish.wav", "Swishes/Fast zing.wav"];
SC.slice(1).forEach((c, i) => hit(WH[i % 4], c, 0.22, { pan: (i % 3 - 1) * 0.25 }));
const slam = (x, g = 0.32) => { hit(IMP, x, g, { big: true }); hit(CLICK, x, 0.14); };
hit("Swishes/Future zing.wav", 0.4, 0.2); slam(0.95, 0.4); hit("Subdrop Low+Hi/SD_Low+Hi_02.wav", 1.0, 0.3, { big: true });
hit("Swishes/Sharp swoosh.wav", 2.6, 0.18); hit("Swishes/Sharp swoosh.wav", 3.0, 0.18, { pan: 0.3 }); slam(3.05, 0.2);
hit(POP, 4.15, 0.2); hit("Glitch transition sounds/T3.wav", 5.2, 0.14); hit("Glitch transition sounds/T3.wav", 5.35, 0.14);
hit("Wine Glass Shatter.mp3", 5.9, 0.16); slam(5.9, 0.3);
[0, 0.9, 1.8].forEach((d) => { hit(TICK, 6.2 + d, 0.12); hit("Swishes/Short whip.wav", 6.65 + d, 0.16); });
hit("Glitch transition sounds/T6.wav", 8.4, 0.14);
hit("shot light energy.mp3", 9.6, 0.24); hit("Bells/Bells 03.wav", 9.9, 0.1);
slam(11.6, 0.28); slam(12.2, 0.32);
for (let i = 0; i < 6; i++) hit(TICK, 13.3 + i * 0.08, 0.08); slam(13.65, 0.34);
slam(14.4, 0.24); at("keyboard-typing-5997.mp3", 14.9, 0.3, { from: 0.4, len: 4.9, fadeOut: 0.2 }); hit("Mouse Click.mp3", 20.1, 0.4); hit("Iphone Send.wav", 20.15, 0.2);
hit("Swishes/Delay woosh.wav", 21.0, 0.2); hit("ES_Riser Suction 5 - SFX Producer.mp3", 21.0, 0.16);
slam(21.6, 0.4); 
hit("Cinematic Whoosh Swoosh Sounds - pack 2/Cinematic Whoosh 03.wav", 23.1, 0.22); slam(23.4, 0.26);
hit("Swishes/Space ship fly by.wav", 24.2, 0.22);
slam(25.3, 0.22); slam(25.6, 0.3); hit("Swishes/Fast zing.wav", 26.0, 0.2); hit("Swishes/Fast swish.wav", 26.5, 0.2);
slam(26.85, 0.36); slam(27.25, 0.42); hit("Subdrop Low+Hi/SD_Low+Hi_04.wav", 27.3, 0.3, { big: true });
slam(28.0, 0.22); [0.9, 1.6, 2.2, 2.8, 3.4].forEach((d, i) => { hit(POP, 28 + d, 0.18, { pan: (i - 2) * 0.15 }); hit("Clock Tick.mp3", 28 + d, 0.12); }); hit("Swishes/Sharp swoosh.wav", 32.1, 0.24);
slam(32.5, 0.22); [0.9, 1.4, 1.9].forEach((d) => { hit(POP, 32.5 + d, 0.22); hit("Digital HUD Interface Sounds/Select - 01.wav", 32.5 + d, 0.12); });
[0.2, 0.55, 0.9, 1.25, 1.6].forEach((d) => hit("Message sound.mp3", 35 + d, 0.08)); slam(37.0, 0.3); slam(37.3, 0.38);
hit("Swishes/Golden swoosh.wav", 38.6, 0.26); hit("Bells/Bells 03.wav", 39.0, 0.14);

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
const out = join(ROOT, "public/claudemade/mix.wav");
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
