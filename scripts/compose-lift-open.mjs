// Sound for the lift explainer's cold open (src/lift/LiftFilm.tsx) → public/lift/open-sfx.wav, played from frame 0 under
// the narration (which starts at OPEN). Tension rises into the rope snap, the fall builds as an incoming rush, and at the
// freeze it cuts dead to a single suspense hit. Shot 2's rewind gets the tape-rewind sound.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SFX = join(ROOT, "audio/sfx");
const SR = 44100;
// mirrors LiftFilm.tsx
const OPEN = 4.6, SNAP = 0.85, FREEZE = 4.05;
const REWIND = OPEN + 4.36 - 0.15 + 0.5; // shot 2 starts on line 1, the rewind half a second in
const DUR = REWIND + 3.2;
const N = Math.round(SR * DUR);

const decode = (path) => {
  const raw = execFileSync("ffmpeg", ["-v", "error", "-i", path, "-ac", "2", "-ar", String(SR), "-f", "f32le", "-"], { maxBuffer: 1 << 30 });
  const f = new Float32Array(raw.buffer, raw.byteOffset, raw.length / 4);
  const n = f.length / 2, L = new Float32Array(n), R = new Float32Array(n);
  for (let i = 0; i < n; i++) { L[i] = f[2 * i]; R[i] = f[2 * i + 1]; }
  return [L, R];
};
const cache = new Map();
const sfx = (name) => cache.get(name) ?? (cache.set(name, decode(join(SFX, name))), cache.get(name));
const mix = [new Float32Array(N), new Float32Array(N)];
const put = ([L, R], t, { gain = 1, from = 0, len, fadeIn = 0.002, fadeOut = 0.02, pan = 0 } = {}) => {
  const s0 = Math.round(t * SR), a = Math.round(from * SR);
  const n = Math.min(len ? Math.round(len * SR) : L.length - a, L.length - a);
  const fi = Math.max(1, fadeIn * SR), fo = Math.max(1, fadeOut * SR);
  const gl = Math.min(1, 1 - pan), gr = Math.min(1, 1 + pan);
  for (let i = 0; i < n; i++) {
    const j = s0 + i;
    if (j < 0) continue;
    if (j >= N) break;
    const e = Math.min(1, i / fi, (n - i) / fo) * gain;
    mix[0][j] += L[a + i] * e * gl;
    mix[1][j] += R[a + i] * e * gr;
  }
};
const peakOf = (name) => {
  const [L, R] = sfx(name), w = Math.round(0.01 * SR);
  let best = 0, at = 0, acc = 0;
  for (let i = 0; i < L.length; i++) {
    acc += Math.abs(L[i]) + Math.abs(R[i]);
    if (i >= w) acc -= Math.abs(L[i - w]) + Math.abs(R[i - w]);
    if (acc > best) { best = acc; at = (i - w / 2) / SR; }
  }
  return Math.max(0, at);
};
// place a sound so its loudest moment lands on `t`
const hit = (name, t, gain, opts = {}) => put(sfx(name), t - peakOf(name), { gain, ...opts });

// ---------- A: strain → snap ----------
hit("Swishes/Reverse riser 01.wav", SNAP, 0.5, { fadeIn: 0.3 });
hit("07 Line Break.wav", SNAP, 0.9);
hit("13 Metal Slam.wav", SNAP + 0.02, 0.55);
// ---------- B, C, D: the fall builds as one incoming rush, cut dead at the freeze ----------
{
  const name = "14 Incoming Crash.wav", p = peakOf(name), lead = FREEZE - SNAP - 0.1;
  put(sfx(name), SNAP + 0.1, { from: Math.max(0, p - lead), len: lead, gain: 0.85, fadeIn: 0.15, fadeOut: 0.008 });
}
hit("Cinematic Whoosh Swoosh Sounds - pack 2/Cinematic Whoosh 03.wav", 1.25, 0.35, { pan: -0.2 });
hit("Cinematic Whoosh Swoosh Sounds - pack 1/02.wav", 2.15, 0.35, { pan: 0.2 });
hit("Cinematic Whoosh Swoosh Sounds - pack 1/05.wav", 3.45, 0.4);
// ---------- the freeze: silence, then one suspense hit under the question ----------
hit("mixkit-cinematic-glass-hit-suspense-677.wav", FREEZE + 0.02, 0.8);
hit("Cinematic Sub Drop/Cinematic Sub Drop - 02.wav", FREEZE + 0.02, 0.9);
// ---------- shot 2: the fall rewinds ----------
put(sfx("08 Rewinding.wav"), REWIND, { gain: 0.32, fadeOut: 0.3 });

// ---------- master: match the narration's level, keep peaks under the ceiling ----------
const vo = decode(join(ROOT, "public/lift/vo/vo.wav"));
let vs = 0, vn = 0;
for (const ch of vo) for (let i = 0; i < ch.length; i++) if (Math.abs(ch[i]) > 0.01) { vs += ch[i] * ch[i]; vn++; }
const voRms = Math.sqrt(vs / vn);
let ss = 0;
const BODY = Math.round(FREEZE * SR);
for (const ch of mix) for (let i = 0; i < BODY; i++) ss += ch[i] * ch[i];
const rms = Math.sqrt(ss / (2 * BODY));
let gain = (voRms * 1.1) / rms, peak = 0;
for (const ch of mix) for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(ch[i]) * gain);
const CEIL = 0.89;
if (peak > CEIL) gain *= CEIL / peak; // a plain gain cut is enough for a few seconds of effects
const out = join(ROOT, "public/lift/open-sfx.wav");
mkdirSync(dirname(out), { recursive: true });
const buf = Buffer.alloc(44 + N * 4);
buf.write("RIFF", 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write("WAVE", 8);
buf.write("fmt ", 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
buf.write("data", 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) for (let c = 0; c < 2; c++) buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, mix[c][i] * gain)) * 32767), 44 + (i * 2 + c) * 2);
writeFileSync(out, buf);
console.log(`wrote ${out}  ${DUR.toFixed(2)}s  voRms ${voRms.toFixed(3)}  fxRms ${(rms * gain).toFixed(3)}  peak ${Math.min(peak, CEIL).toFixed(2)}`);
