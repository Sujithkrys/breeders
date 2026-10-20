// Sound for SfxReel (src/sfxreel/SfxReel.tsx) -> public/sfxreel/mix.wav: each sound of the pack starts the moment its
// pill meets the playhead (onset-aligned), levelled to one loudness, cut softly just after the next one arrives
// (the last rings out), then a gentle limiter.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SR = 44100, DUR = 15, N = SR * DUR;
const T0 = 0.5, GAP = 0.58; // mirrors SfxReel.tsx
const waves = JSON.parse(readFileSync(join(ROOT, "public/sfxreel/waves.json"), "utf8"));
const decode = (p) => {
  const raw = execFileSync("ffmpeg", ["-v", "error", "-i", p, "-ac", "2", "-ar", String(SR), "-f", "f32le", "-"], { maxBuffer: 1 << 30 });
  const f = new Float32Array(raw.buffer, raw.byteOffset, raw.length / 4);
  const n = f.length / 2, L = new Float32Array(n), R = new Float32Array(n);
  for (let i = 0; i < n; i++) { L[i] = f[2 * i]; R[i] = f[2 * i + 1]; }
  return [L, R];
};
const mix = [new Float32Array(N), new Float32Array(N)];
waves.forEach((w, k) => {
  const [L, R] = decode(join(ROOT, "audio/sfx", w.file));
  let on = 0; while (on < L.length && Math.max(Math.abs(L[on]), Math.abs(R[on])) < 0.01) on++;
  // loudness: RMS over the first 0.5 s after the onset
  let ss = 0, cnt = 0; for (let i = on; i < Math.min(L.length, on + SR / 2); i++) { ss += L[i] * L[i] + R[i] * R[i]; cnt += 2; }
  const g = Math.min(4, 0.16 / Math.sqrt(ss / Math.max(1, cnt) + 1e-9));
  const s0 = Math.round((T0 + k * GAP) * SR);
  const last = k === waves.length - 1;
  const len = last ? N - s0 : Math.round((GAP + 0.35) * SR), fo = Math.round((last ? 1.2 : 0.3) * SR);
  const pan = ((k % 2) ? 0.15 : -0.15);
  for (let i = 0; i < len && on + i < L.length && s0 + i < N; i++) {
    const e = Math.min(1, i / 40, (len - i) / fo) * g;
    mix[0][s0 + i] += L[on + i] * e * (1 - pan);
    mix[1][s0 + i] += R[on + i] * e * (1 + pan);
  }
});
// soft-knee limiter to -1 dBFS
const CEIL = 0.89;
let env = 0; const rel = Math.exp(-1 / (0.08 * SR));
const out = Buffer.alloc(44 + N * 4);
out.write("RIFF", 0); out.writeUInt32LE(36 + N * 4, 4); out.write("WAVE", 8); out.write("fmt ", 12); out.writeUInt32LE(16, 16);
out.writeUInt16LE(1, 20); out.writeUInt16LE(2, 22); out.writeUInt32LE(SR, 24); out.writeUInt32LE(SR * 4, 28); out.writeUInt16LE(4, 32); out.writeUInt16LE(16, 34);
out.write("data", 36); out.writeUInt32LE(N * 4, 40);
let peak = 0;
for (let i = 0; i < N; i++) {
  const p = Math.max(Math.abs(mix[0][i]), Math.abs(mix[1][i]));
  env = Math.max(p, env * rel);
  const g = env > CEIL ? CEIL / env : 1;
  for (let c = 0; c < 2; c++) { const v = Math.max(-1, Math.min(1, mix[c][i] * g)); peak = Math.max(peak, Math.abs(v)); out.writeInt16LE(Math.round(v * 32767), 44 + (i * 2 + c) * 2); }
}
const dst = join(ROOT, "public/sfxreel/mix.wav");
mkdirSync(dirname(dst), { recursive: true });
writeFileSync(dst, out);
console.log(`Wrote ${dst} (peak ${peak.toFixed(3)})`);
