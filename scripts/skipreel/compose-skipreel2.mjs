// Sound for v2 of "Why your videos get skipped" (src/skipreel/SkipReel2.tsx) → public/skipreel2/audio/mix.wav.
// Built after the reference's sound design (measured: docs/skipreel-reference-study.md): ONE continuous beat bed under
// everything, sitting only a few dB below the voice; soft ticks on the blue key words only (~1 every 2 s, not every
// word); a handful of big hits (stop it, the tip numbers, the moment, BIG, HOOK, the end card); real keyboard typing on
// the paw shots; phone taps + a send for the comment box. The beat stops dead only for "Nothing moves" (the joke) and
// slams back on "Change the shot". No whooshes (the user's preference). Times = voice-over seconds.
// Usage: node scripts/skipreel/compose-skipreel2.mjs
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const SFX = join(ROOT, "audio/sfx");
const SR = 44100;
const DUR = 31.5 + 0.3;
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
// place a sound so its loudest moment lands on `t`; `at` plays from the file's start
const hit = (name, t, gain, opts = {}) => put(opts.big ? BIG : FX, sfx(name), t - peakOf(name), { gain, ...opts });
const at = (name, t, gain, opts = {}) => put(opts.big ? BIG : FX, sfx(name), t, { gain, ...opts });


// ---------- voice + music ----------
put(VOICE, decode(join(ROOT, "public/skipreel/audio/vo.mp3")), 0, { gain: 1 });
{
  const M = decode(join(ROOT, "audio/sfx/mixkit-trap-305.mp3"));
  put(MUSIC, M, 0, { from: 12, len: 12.84, gain: 0.55, fadeIn: 0.02, fadeOut: 0.03 });                 // stops dead: "Nothing moves"
  put(MUSIC, M, 14.25, { from: 12 + 14.25, len: 30.3 - 14.25, gain: 0.55, fadeIn: 0.005, fadeOut: 0.06 }); // back on "Change"
}
const keys = (t, len, from = 1, g = 0.42) => at("keyboard-typing-5997.mp3", t, g, { from, len, fadeIn: 0.01, fadeOut: 0.06 });
const TICK = "Digital HUD Interface Sounds/Select - 01.wav", TICK2 = "Digital HUD Interface Sounds/Select - 02.wav";
const CLICK = "mixkit-hard-pop-click-2364.wav", IMPACT = "05 Impact.wav", GRAND = "04 Grand Hit B.wav.wav";
const PIX = "Digital HUD Interface Sounds/HUD Screen - 02.wav";
// ---------- hook ----------
hit("Subdrop Low+Hi/SD_Low+Hi_02.wav", 0.02, 0.28, { big: true });
hit(TICK, 0.8, 0.22);                                         // "three seconds." sweeps round the head
hit("Glitch transition sounds/T3.wav", 3.62, 0.18);           // "gone." blows away
hit("Glitch.wav", 4.72, 0.14);                                // "skip" skips frames
hit(TICK2, 4.15, 0.12);                                       // the tracked tag pins on
hit(IMPACT, 5.98, 0.3, { big: true });                        // STOP IT.
hit(PIX, 7.05, 0.16);                                         // pixel cut
// ---------- 1 ----------
hit(GRAND, 7.16, 0.24, { big: true });
hit(TICK, 8.34, 0.14);                                        // "slow."
hit(IMPACT, 9.82, 0.28, { big: true });                       // THE MOMENT (punch-in)
hit(CLICK, 11.13, 0.16);                                      // the strike-through
// ---------- 2 ----------
hit(GRAND, 11.96, 0.24, { big: true });
hit("Camera/camera-shutter-click.wav", 12.84, 0.3);           // the picture freezes; the beat stops
[14.25, 14.62, 14.9, 15.38, 15.72].forEach((t, i) => hit(`Clicks/Click_0${(i % 4) + 1}.wav`, t, 0.26, { pan: ((i % 3) - 1) * 0.3 }));
hit(IMPACT, 14.27, 0.28, { big: true });                      // the beat slams back
keys(14.25, 0.37, 1); keys(15.72, 0.85, 3);                   // the paw typing
hit(PIX, 16.6, 0.16);
// ---------- 3 ----------
hit(GRAND, 16.7, 0.24, { big: true });
hit(TICK, 18.1, 0.14);                                        // "hear you."
hit(TICK2, 19.3, 0.11); hit(TICK, 20.26, 0.11);               // the word wall: only its blue words tick
hit(IMPACT, 20.94, 0.34, { big: true });                      // BIG
hit(CLICK, 21.64, 0.2);                                       // "bold." slams
// ---------- the payoff ----------
hit(TICK2, 22.5, 0.11);                                       // the timeline tag
[24.0, 24.18, 24.46].forEach((t, i) => hit("Digital HUD Interface Sounds/Notification.wav", t, 0.1 + i * 0.02));
hit(PIX, 25.1, 0.16);
// ---------- comment HOOK ----------
hit(IMPACT, 25.68, 0.32, { big: true });                      // HOOK
[25.7, 25.81, 25.92, 26.03].forEach((t) => hit(CLICK, t, 0.07));  // typing H-O-O-K on the phone
hit("Iphone Send.wav", 26.92, 0.22);                          // sent
hit(TICK, 27.12, 0.12);                                       // "the full guide"
hit("Glitch transition sounds/T3.wav", 29.44, 0.18);          // "skipped" stutters
hit(PIX, 30.3, 0.16);
hit(IMPACT, 30.36, 0.34, { big: true });                      // the Breeders end card
hit("Bells/Bells 01.wav", 30.5, 0.1);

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
const duck = envDuck(BIG, 0.5, 0.25, 0.002, 0.22);              // big hits dip the music
const vDuckM = envDuck(VOICE, 0.22, 0.03, 0.01, 0.4);           // the voice dips the bed only a touch: it stays full, like the reference
const vDuckF = envDuck(VOICE, 0.3, 0.03, 0.01, 0.3);            // and the sounds a little
const mix = bus();
for (let c = 0; c < 2; c++) for (let i = 0; i < N; i++) mix[c][i] = MUSIC[c][i] * duck[i] * vDuckM[i] + (FX[c][i] * 0.7 + BIG[c][i] * 0.75) * vDuckF[i] + VOICE[c][i] * 2.2;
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
const BODY = Math.round(31.5 * SR);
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
const out = process.env.OUT ?? join(ROOT, "public/skipreel2/audio/mix.wav");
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
