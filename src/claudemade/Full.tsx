// ClaudeFull: the full screen film (40.5 s) at the approved calibration level (Calib.tsx): per-letter motion-blurred
// type at readable sizes, light (glow, bokeh, flares, sparks), a drifting camera, true motion blur on everything;
// the story scenes from Viral2 (MCP slice, pipeline, prompt, showreel, beat, old editor + slice, now, CTA).
// Opens on "HOLY SH*T." Beat times follow the script's natural read; retimed to the recorded VO later.
import { CameraMotionBlur } from "@remotion/motion-blur";
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ease, ramp } from "../utils";
import { Ambient, Bokeh, Drift, Grid, K, Letters, shots as calib, Sparks, Vignette } from "./Calib";
import { scenes } from "./Viral2";

export const FULL_LEN = 43.5;
export const FULL = { fps: 30, width: 1920, height: 1080, seconds: FULL_LEN };
export const HAS_MIX = true;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const eo = (t: number, a: number, b: number) => ramp(t, [a, b], [0, 1], ease.out);

type Bg = "k" | "w" | "b";
type Dir = "right" | "up" | "down" | "zoom";
type Beat = { t: number; word?: string; bg?: Bg; dir?: Dir; accent?: number; calib?: number; scene?: string; spark?: boolean; sp?: number; off?: number };
// v1 timing (Liam at 1.06×, natural pauses) — only the element scenes get extra internal cuts
export const FULL_BEATS: Beat[] = [
  { t: 0.0, word: "HOLY", dir: "zoom" },
  { t: 0.55, word: "SH*T.", bg: "b", dir: "zoom", spark: true },
  { t: 1.5, calib: 0 },        // I haven't
  { t: 1.92, calib: 1 },       // opened
  { t: 2.18, calib: 2 },       // an editing app + slice
  { t: 3.62, calib: 3 },       // in 30 days
  { t: 4.95, calib: 4 },       // every
  { t: 5.25, calib: 5 },       // frame
  { t: 5.55, word: "YOU'RE WATCHING", dir: "right" },
  { t: 6.45, calib: 6 },       // written by Claude
  { t: 7.72, scene: "nots" },
  { t: 9.5, scene: "mcp" },
  { t: 11.2, word: "IN SOME EDITOR.", bg: "w", dir: "up" },
  { t: 12.5, scene: "direct", sp: 1.2 },
  { t: 14.27, word: "AS CODE.", bg: "b", dir: "zoom", spark: true },
  { t: 15.25, word: "I TYPE", bg: "b", dir: "up" },
  { t: 15.62, word: "ONE SENTENCE.", dir: "right", accent: 12 },
  { t: 16.6, scene: "prompt", sp: 2.8 },
  { t: 18.05, word: "KINETIC TYPE", bg: "b", dir: "right" },
  { t: 18.82, word: "A 3D LOGO", dir: "zoom", accent: 2 },
  { t: 19.68, word: "A CAMERA THAT", bg: "w", dir: "up" },
  { t: 20.33, word: "NEVER STOPS.", dir: "right", accent: 11 },
  { t: 21.55, word: "SECONDS LATER…", dir: "down" },
  { t: 22.6, scene: "demo" },
  { t: 24.2, scene: "demo", off: 1.6 },
  { t: 25.05, scene: "demo", off: 2.5 },
  { t: 25.75, scene: "beat" },
  { t: 27.45, word: "THE OLD WAY?", bg: "w", dir: "up", accent: 11 },
  { t: 28.1, scene: "oldeditor" },
  { t: 32.2, scene: "slice" },
  { t: 33.3, word: "FOR 30 SECONDS.", bg: "b", dir: "right" },
  { t: 35.0, word: "NOW?", bg: "b", dir: "zoom", spark: true },
  { t: 35.55, scene: "now" },
  { t: 37.7, word: "WANT THE SETUP", dir: "right" },
  { t: 38.5, word: "+ MY PROMPT?", bg: "b", dir: "up" },
  { t: 39.65, scene: "cta" },
];
// a gentle camera kick on every spoken word
const KICKS = [0.1, 0.61, 1.57, 1.76, 1.97, 2.21, 2.46, 2.63, 3.14, 3.65, 3.89, 5.01, 5.21, 5.52, 5.72, 6.06, 6.48, 6.74, 6.99, 7.74, 7.89, 8.08, 8.57, 8.74, 8.87, 9.55, 9.68, 9.89, 10.44, 10.72, 11.16, 11.38, 11.59, 12.55, 12.67, 12.93, 13.16, 13.38, 14.27, 14.46, 15.29, 15.42, 15.67, 15.95, 16.82, 16.93, 17.1, 17.33, 17.95, 18.18, 18.7, 18.82, 19.1, 19.55, 19.68, 19.8, 20.06, 20.33, 20.65, 21.59, 21.91, 22.65, 23.33, 23.52, 24.12, 24.25, 24.93, 25.12, 25.65, 25.8, 26.18, 26.61, 26.8, 26.89, 27.5, 27.61, 27.74, 28.36, 29.16, 29.65, 30.38, 30.59, 31.23, 32.01, 32.76, 32.97, 33.33, 33.67, 34.06, 35.02, 35.61, 35.89, 36.38, 36.55, 37.01, 37.14, 37.72, 37.84, 37.99, 38.1, 38.31, 38.55, 38.74, 38.97, 39.7, 40.25, 40.82, 40.95, 41.06, 41.29];

const size = (s: string) => Math.min(300, 1560 / (s.length * 0.82));
const WordShot: React.FC<{ b: Beat; t: number }> = ({ b, t }) => {
  const bg = b.bg ?? "k", t0 = b.t;
  const fill = bg === "w" ? K.white : bg === "b" ? K.blue : K.black, fg = bg === "w" ? K.black : K.white;
  return (
    <AbsoluteFill style={{ background: fill }}>
      <Grid c={bg === "w" ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.1)"} />
      {bg === "k" ? <><Ambient o={0.4} /><Bokeh t={t} n={8} seed={Math.round(t0 * 10)} /><Vignette /></> : null}
      <Drift t={t} t0={t0} z={[1.06, 1.0]}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <Letters text={b.word!} t={t} t0={t0} size={size(b.word!)} color={fg} dir={b.dir} stagger={Math.min(0.04, 0.4 / b.word!.length)} accent={b.accent ?? -1} accentColor={bg === "b" ? K.black : K.blue} />
        </AbsoluteFill>
      </Drift>
      {b.spark ? <Sparks t={t} t0={t0 + 0.15} x={960} y={540} n={50} /> : null}
    </AbsoluteFill>
  );
};

const Body: React.FC = () => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  let i = FULL_BEATS.length - 1;
  while (i > 0 && t < FULL_BEATS[i].t) i--;
  const b = FULL_BEATS[i];
  const lt = b.t + (t - b.t) * (b.sp ?? 1) + (b.off ?? 0); // the scene's own clock: sped up and/or offset
  const node = b.calib !== undefined ? calib[b.calib].r(lt, b.t) : b.scene ? scenes[b.scene](lt, b.t) : <WordShot b={b} t={t} />;
  const kick = KICKS.reduce((m, k) => (t >= k ? Math.max(m, Math.exp(-(t - k) * 9)) : m), 0);
  const settle = (i === 0 ? 1 : 1 + 0.04 * (1 - eo(t, b.t, b.t + 0.22))) * (1 + 0.015 * kick);
  const flash = i === 0 ? 0 : Math.max(0, 1 - (t - b.t) / 0.06) * 0.18;
  return (
    <>
      <AbsoluteFill style={{ transform: `scale(${lerp(1, settle, 1)})` }}>{node}</AbsoluteFill>
      {flash > 0 ? <AbsoluteFill style={{ background: "#fff", opacity: flash }} /> : null}
    </>
  );
};
export const ClaudeFull: React.FC = () => (
  <AbsoluteFill style={{ background: K.black }}>
    {HAS_MIX ? <Audio src={staticFile("claudefull/mix5.wav")} /> : null}
    <CameraMotionBlur shutterAngle={180} samples={5}><Body /></CameraMotionBlur>
  </AbsoluteFill>
);
