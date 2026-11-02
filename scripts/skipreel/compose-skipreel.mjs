// Sound for "Why your videos get skipped" (src/skipreel/SkipReel.tsx) → public/skipreel/audio/mix.wav.
// Voice: public/skipreel/audio/vo.mp3 (ElevenLabs). Music: mixkit "Trap" (free), from its beat at 12 s, ducked under the
// voice; it cuts out while "nothing moves" (the picture freezes) and slams back on "Change the shot". No whooshes (the
// user's preference): impacts on the big words, pops on key words, glitches, clicks on the rapid cuts, real keyboard
// typing, a tape rewind for the replay, dings on the checks and the Breeders end-card hit. Times = voice-over seconds.
// Usage: node scripts/skipreel/compose-skipreel.mjs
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
  // from the beat; out while the picture freezes ("Nothing moves" 12.84 → 14.25), back on "Change the shot"
  put(MUSIC, M, 0, { from: 12, len: 12.84, gain: 0.42, fadeIn: 0.02, fadeOut: 0.04 });
  put(MUSIC, M, 14.25, { from: 12 + 14.25, len: DUR - 14.25, gain: 0.42, fadeIn: 0.01, fadeOut: 1.0 });
}
const keys = (t, len, from = 1) => at("keyboard-typing-5997.mp3", t, 0.45, { from, len, fadeIn: 0.01, fadeOut: 0.06 });
const POP = "Pop 1.mp3", CLICK = "mixkit-hard-pop-click-2364.wav", IMPACT = "05 Impact.wav";
// ---------- hook ----------
hit("Subdrop Low+Hi/SD_Low+Hi_02.wav", 0.02, 0.3, { big: true });
hit(CLICK, 0.80, 0.24);                                     // three seconds. (arc lands)
hit("Glitch transition sounds/T3.wav", 2.9, 0.22);          // they're gone.
hit("Glitch.wav", 3.75, 0.16);                              // ...and it snaps away
// ---------- why people skip / and how to stop it ----------
keys(4.65, 0.9, 2);
hit(IMPACT, 4.72, 0.34, { big: true });                     // SKIP
hit(POP, 5.64, 0.12);
hit(IMPACT, 5.98, 0.26, { big: true });                     // STOP IT.
// ---------- 1 ----------
hit("04 Grand Hit B.wav.wav", 7.16, 0.26, { big: true });   // the numeral
hit(POP, 7.96, 0.12);
at("08 Rewinding.wav", 8.32, 0.12, { len: 0.9, fadeOut: 0.3 }); // SLOW. (a slow wind)
hit("Camera/camera-shutter-click.wav", 9.32, 0.4);          // the snap zoom
hit(IMPACT, 9.92, 0.24, { big: true });                     // THE MOMENT
hit(CLICK, 11.07, 0.18);                                    // the strike-through
// ---------- 2 ----------
hit("04 Grand Hit B.wav.wav", 11.96, 0.26, { big: true });
hit("Camera/camera-shutter-click.wav", 12.84, 0.34);        // the picture freezes (music stops)
hit(CLICK, 13.04, 0.2);                                     // MOVES.
[14.25, 14.62, 14.9, 15.38, 15.72].forEach((t, i) => {      // a click on every cut, a pop on every word
  hit(`Clicks/Click_0${(i % 4) + 1}.wav`, t, 0.32);
  hit(POP, t + 0.03, 0.12, { pan: ((i % 3) - 1) * 0.3 });
});
hit(IMPACT, 14.27, 0.3, { big: true });                     // the music slams back
// ---------- 3 ----------
hit("04 Grand Hit B.wav.wav", 16.70, 0.26, { big: true });
hit(CLICK, 18.10, 0.22);                                    // HEAR YOU.
[19.1, 19.28, 19.78, 20.08, 20.24].forEach((t, i) => hit(POP, t + 0.02, 0.13, { pan: ((i % 3) - 1) * 0.35 }));
hit(IMPACT, 20.94, 0.36, { big: true });                    // BIG
hit(CLICK, 21.30, 0.24);                                    // AND BOLD.
// ---------- the payoff ----------
hit(POP, 22.54, 0.12);
at("mixkit-fast-tape-rewind-cinematic-transition-1092.wav", 23.35, 0.16, { len: 0.5, fadeOut: 0.1 });
keys(23.55, 0.45, 6);
[23.6, 24.02, 24.46].forEach((t) => { hit(CLICK, t, 0.2); hit("Bells/Bells 03.wav", t + 0.05, 0.1); });
// ---------- comment HOOK ----------
hit(POP, 25.36, 0.12);
hit(IMPACT, 25.68, 0.34, { big: true });                    // HOOK
hit(POP, 26.18, 0.1);
hit(CLICK, 27.12, 0.2);                                     // THE FULL GUIDE
hit("Glitch transition sounds/T3.wav", 29.44, 0.2);         // SKIPPED.
hit(IMPACT, 30.36, 0.34, { big: true });                    // the Breeders end card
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
const vDuckM = envDuck(VOICE, 0.35, 0.03, 0.01, 0.4);           // the voice dips the music a little (it stays audible)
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
const out = process.env.OUT ?? join(ROOT, "public/skipreel/audio/mix.wav");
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
