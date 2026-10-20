// Sound for ClaudeViral2 (src/claudemade/Viral2.tsx) -> public/viral2/mix.wav. Usage: node scripts/compose-viral2.mjs [vo.mp3] [voStart]
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SFX = join(ROOT, "audio/sfx");
const SR = 44100;

// mirrors BEATS2 in src/claudemade/Viral2.tsx
const BEATS = [
  { t: 0.0, fx: "smear" },
  { t: 0.4, fx: "stretch" },
  { t: 0.8, scene: "editorapp" },
  { t: 1.9, scene: "days" },
  { t: 3.4, fx: "pop" },
  { t: 4.1, fx: "smear" },
  { t: 4.9, scene: "written" },
  { t: 6.6, scene: "nots" },
  { t: 8.0, scene: "mcp" },
  { t: 10.2, scene: "direct" },
  { t: 12.4, fx: "pop" },
  { t: 12.9, fx: "stretch" },
  { t: 13.6, scene: "prompt" },
  { t: 17.6, fx: "drop" },
  { t: 18.4, scene: "demo" },
  { t: 21.4, scene: "beat" },
  { t: 24.0, fx: "glitch" },
  { t: 24.6, scene: "oldeditor" },
  { t: 28.2, scene: "slice" },
  { t: 30.4, fx: "pop" },
  { t: 31.0, scene: "now" },
  { t: 33.6, fx: "smear" },
  { t: 34.4, fx: "stretch" },
  { t: 35.2, scene: "cta" },
];
const S = { body: 39.5 };
const DUR = S.body;
const N = Math.round(SR * DUR);
const VO_FILE = process.argv[2];
const VO_AT = Number(process.argv[3] ?? 0);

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
put(MUSIC, decode(join(ROOT, "audio/music/musicdream-dramatic-cinematic-documentary-609202.mp3")), 0, { from: 102.38, len: S.body, gain: 0.55, fadeIn: 0.1, fadeOut: 1.2 });

// ---------- a hit on every word, sounds on every scene beat ----------
const CLICK = "mixkit-hard-pop-click-2364.wav", IMP = "05 Impact.wav", POP = "Pop 1.mp3", MC = "Mouse Click.mp3", TYPE = "keyboard-typing-5997.mp3";
const WH = { stretch: "Swishes/Fast zing.wav", smear: "Swishes/Fast swish.wav", pop: "Swishes/Short whip.wav", drop: "Swishes/Sharp swoosh.wav", glitch: "Glitch transition sounds/T3.wav" };
BEATS.forEach((b, i) => {
  if (b.fx) { hit(WH[b.fx], b.t, 0.24, { pan: (i % 3 - 1) * 0.2 }); hit(CLICK, b.t, 0.16); if (i % 3 === 0) hit(IMP, b.t, 0.2, { big: true }); }
  else hit("Swishes/Short whip.wav", b.t, 0.2, { pan: (i % 3 - 1) * 0.2 });
});
hit("Subdrop Low+Hi/SD_Low+Hi_02.wav", 0.02, 0.34, { big: true });
hit("Swishes/Delay woosh.wav", 1.2, 0.14);
for (let i = 0; i < 12; i++) hit("Clicks/Click_03.wav", 2.0 + i * 0.085, 0.1, { pan: (i % 2 - 0.5) * 0.4 }); hit(IMP, 3.0, 0.26, { big: true });
hit("Swishes/Golden swoosh.wav", 5.1, 0.22); hit(IMP, 5.7, 0.28, { big: true });
hit(IMP, 6.97, 0.22, { big: true }); hit(IMP, 7.67, 0.22, { big: true });
[8.05, 8.25, 8.45].forEach((x) => hit(POP, x + 0.1, 0.16)); [9.0, 9.3, 9.6].forEach((x) => hit(MC, x, 0.22));
hit("Swishes/Sharp swoosh.wav", 9.35, 0.3); hit(IMP, 9.45, 0.38, { big: true }); hit("Subdrop Low+Hi/SD_Low+Hi_04.wav", 9.5, 0.26, { big: true });
[10.2, 10.45, 10.7].forEach((x) => hit(POP, x + 0.1, 0.18)); hit("shot light energy.mp3", 11.0, 0.22);
at(TYPE, 13.9, 0.3, { from: 0.4, len: 2.8, fadeOut: 0.15 }); hit(MC, 17.1, 0.4); hit("Iphone Send.wav", 17.15, 0.22);
hit("ES_Riser Suction 5 - SFX Producer.mp3", 17.7, 0.16); hit(IMP, 18.4, 0.36, { big: true });
hit("Swishes/Future zing.wav", 19.4, 0.24); hit("Swishes/Space ship fly by.wav", 20.4, 0.24);
[0.12, 0.36, 0.6, 0.84].forEach((p) => { hit(IMP, 21.4 + p * 2.5, 0.22, { big: true }); hit(POP, 21.4 + p * 2.5, 0.16); });
for (let i = 0; i < 6; i++) hit(POP, 24.7 + i * 0.5 + 0.1, 0.16, { pan: (i % 3 - 1) * 0.3 }); hit("Glitch transition sounds/T6.wav", 27.2, 0.14);
hit("Swishes/Sharp swoosh.wav", 28.25, 0.32); hit("Wine Glass Shatter.mp3", 28.3, 0.12); hit("Subdrop Low+Hi/SD_Low+Hi_04.wav", 28.5, 0.3, { big: true }); hit(IMP, 28.95, 0.3, { big: true });
[31.0, 31.55, 32.1].forEach((x) => { hit(POP, x + 0.15, 0.22); hit("Digital HUD Interface Sounds/Select - 01.wav", x + 0.15, 0.12); });
hit("Swishes/Golden swoosh.wav", 35.3, 0.26); hit("Bells/Bells 03.wav", 35.7, 0.14);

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
const out = join(ROOT, "public/viral2/mix.wav");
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
