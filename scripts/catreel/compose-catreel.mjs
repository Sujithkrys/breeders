// Sound for the Breeders cat reel (src/catreel/CatReel.tsx) → public/catreel/audio/mix.wav.
// Voice: public/catreel/audio/master.wav (the user's recording, placed by timeline2.py). Music: the track from the
// user's reference reel, low under the voice. Every UI action
// and every edit gets its own sound, timed from public/catreel/timeline.json with the same constants as the reel.
// Usage: node scripts/catreel/compose-catreel.mjs
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const SFX = join(ROOT, "audio/sfx");
const SR = 44100;
const TL = JSON.parse(readFileSync(join(ROOT, "public/catreel/timeline.json"), "utf8"));
const DUR = TL.seconds + 0.5;
const N = Math.round(SR * DUR);
// mirrors CatReel.tsx
const CARD = 1.6;
const T = { type0: 0.1, type1: 0.62, send: 0.72, edit: 0.78, zoom0: CARD + 0.9 };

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

const S = Object.fromEntries(TL.scenes.map((s) => [s.k, s]));
// typing: a stretch of a real keyboard recording under each typed command, a different stretch each time
// (the user chose this over per-key ticks; no whoosh/transition sounds anywhere, also their choice)
let typed = 0;
const typing = (start, a, b) => {
  at("keyboard-typing-5997.mp3", start + a - 0.02, 0.55, { from: 0.4 + ((typed++ * 1.37) % 13), len: b - a + 0.1, fadeIn: 0.01, fadeOut: 0.06 });
};

// ---------- voice + music ----------
put(VOICE, decode(join(ROOT, "public/catreel/audio/master.wav")), 0, { gain: 1 });
// the music from the user's reference reel (audio/music/reference-DesQj6ro0HP-music.m4a, 22 s, music only), kept low:
// it plays from the top, then the stretch 3.67–22.0 s loops (both ends are phrase starts after its built-in dropouts)
// MUSIC=none renders without music (for auditioning beds against the finished voice and sounds)
if (process.env.MUSIC !== "none") {
  const REF = decode(join(ROOT, "audio/music/reference-DesQj6ro0HP-music.m4a"));
  const L0 = 3.67, L1 = 22.0, G = 0.42;
  put(MUSIC, REF, 0, { from: 0, len: L1, gain: G, fadeIn: 0.05, fadeOut: 0.03 });
  for (let t = L1; t < DUR; t += L1 - L0) put(MUSIC, REF, t, { from: L0, len: Math.min(L1 - L0, DUR - t), gain: G, fadeIn: 0.03, fadeOut: t + (L1 - L0) >= DUR ? 1.2 : 0.03 });
}

// ---------- hook ----------
{
  const h = S.hook, w = h.words.map(([, t]) => h.lineT + t);
  hit("Subdrop Low+Hi/SD_Low+Hi_02.wav", 0.02, 0.3, { big: true });
  [2, 4, 6, 7].forEach((i) => hit("Clicks/Click_03.wav", w[i], 0.1));
  hit("mixkit-hard-pop-click-2364.wav", w[8], 0.22);           // "this good," lands in blue
  hit("Bells/Bells 03.wav", w[10] + 0.08, 0.08);
  hit("05 Impact.wav", w[12], 0.34, { big: true });
}
// ---------- Claude opens ----------
{
  const t0 = S.home.t;
  hit("ES_Suction Pop 5 - SFX Producer.mp3", t0 + 0.26, 0.2);   // the take attaches
  at("keyboard press.mp3", t0 + 0.5, 0.3);
  hit("Pop 1.mp3", t0 + 0.56, 0.12);                             // command list pops up
}
// ---------- the eleven commands ----------
const ACCENT = {
  depth: (e) => { hit("05 Impact.wav", e(0.42), 0.3, { big: true }); },
  orbit: (e) => { hit("Pop 1.mp3", e(0.45), 0.12, { pan: -0.3 }); hit("Pop 1.mp3", e(0.6), 0.12, { pan: 0.3 }); },
  wall: (e) => { hit("mixkit-electricity-static-power-up-2600.wav", e(0.2), 0.12); hit("Camera/lens-zooming-in-and-out.wav", e(0.55), 0.14); },
  track: (e) => { hit("Digital HUD Interface Sounds/Select - 01.wav", e(0.2), 0.18); hit("Digital HUD Interface Sounds/Select - 02.wav", e(0.55), 0.16, { pan: 0.3 }); hit("Digital HUD Interface Sounds/Select - 03.wav", e(0.75), 0.16, { pan: -0.3 }); },
  keynote: (e) => { hit("Bells/Bells 02.wav", e(0.8), 0.07); },
  split: (e) => { hit("Mouse Click.mp3", e(1.28), 0.3); },
  rank: (e) => { hit("Pop 1.mp3", e(0.45), 0.12, { pan: -0.2 }); hit("Pop 1.mp3", e(0.62), 0.12, { pan: 0.2 }); hit("04 Grand Hit B.wav.wav", e(0.86), 0.34, { big: true }); },
  data: (e) => { at("Digital counting.mp3", e(0.1), 0.1, { len: 0.9, fadeOut: 0.1 }); hit("mixkit-hard-pop-click-2364.wav", e(1.1), 0.22); hit("Bells/Bells 03.wav", e(1.15), 0.09); },
  freeze: (e) => { hit("Camera/camera-shutter-click.wav", e(0.45), 0.42); hit("Paper Slide 03.wav", e(0.85), 0.2); },
  caption: (e, sc) => { const w = sc.words; hit("mixkit-hard-pop-click-2364.wav", sc.lineT + w[w.length - 1][1], 0.26); },
  pip: (e) => { hit("Mouse Click.mp3", e(1.24), 0.3); },
};
TL.scenes.filter((s) => s.cmd).forEach((sc, i) => {
  const t0 = sc.t;
  typing(t0, T.type0, T.type1);
  at("keyboard press.mp3", t0 + T.send - 0.02, 0.4);   // send: a plain key press (no swoosh, no hum while generating)
  ACCENT[sc.k]((r) => t0 + CARD + r, sc);
});
// ---------- the close ----------
{
  const t0 = S.cta.t;
  typing(t0, 0.1, 0.6);
  at("keyboard press.mp3", t0 + 0.68, 0.4);
  hit("Message sound.mp3", t0 + 0.88, 0.16);
  hit("Pop 1.mp3", t0 + 0.95, 0.12);
  const pf = (l) => t0 + 2.0 + l;   // PackFrame's own time (Z1 - 0.2)
  hit("mixkit-hard-pop-click-2364.wav", pf(0.3), 0.2);
  hit("Pop 1.mp3", pf(1.0), 0.14);
  hit("Bells/Bells 03.wav", pf(1.25), 0.12);                    // the gold crown
  [0, 1, 2, 3, 4, 5].forEach((k) => hit("Pop 1.mp3", pf(0.5 + k * 0.1), 0.06, { pan: ((k % 3) - 1) * 0.4 }));
  hit("05 Impact.wav", pf(1.85), 0.36, { big: true });            // "Comment breeders" + the end-card sounds
  hit("Bells/Bells 01.wav", pf(2.05), 0.1);
}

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
const BODY = Math.round(TL.seconds * SR);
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
const out = process.env.OUT ?? join(ROOT, "public/catreel/audio/mix.wav");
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
