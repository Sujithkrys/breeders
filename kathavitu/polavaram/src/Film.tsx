// Polavaram film, first cut: the 24 approved shots cut to the voiceover (ElevenLabs take, played at 1.15x = 96.9 s),
// each with a slow camera push, the truck tipping and the gate lowering; the gate test shot plays as itself. Sound:
// the VO, a quiet documentary bed, and effects only on the key moments (river, rocks, engine, cutter, flood, hoist,
// water burst). Shot boundaries are at pauses in the 1.0x take, divided by the speed.
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFonts } from "../../../src/utils";
import { CutShot, MapShot, SiteShot } from "./Frames";
import { CloseShot, F, GateLift, PmShot, RealShot, Shot, SpillFlow, SpillHero } from "./Frames24";
import { useMapAssets } from "./map";
import { useRealAssets } from "./realsite";
import { Label, Output, PolavaramTest, Ready, useAssets } from "./Test";
import { TimedCaption } from "./captions";

loadFonts();
const SPEED = 1;   // CUT is measured on vo115.mp3 itself (whisper sentence times), so no conversion
// where each shot starts in the 1.0x take (seconds); the last value is the end of the VO
const CUT = [0, 2.6, 6.12, 9.04, 12.04, 14.6, 16.18, 18.24, 20.16, 25.3, 28.94, 31.16, 40.24, 43.1, 50.46, 52.88, 55.5, 58.04, 60.44, 68.22, 71.62, 76.52, 78.3, 80.36, 87.2, 92.78, 96.86]
  .map((t) => t / SPEED);
export const POL_FILM = { fps: 30, seconds: Math.ceil(CUT[CUT.length - 1] + 1.6) };

// a slow push towards the target over the shot (and a touch of drift), so every shot moves
const moveCam = (cam: number[], u: number) => {
  const k = 0.14 * u;
  return [cam[0] + (cam[3] - cam[0]) * k + (cam[3] - cam[0]) * 0.02 * Math.sin(u * 2), cam[1] + (cam[4] - cam[1]) * k, cam[2] + (cam[5] - cam[2]) * k, cam[3], cam[4], cam[5], cam[6], cam[7]];
};

export const PolavaramFilm: React.FC = () => {
  const f = useCurrentFrame(), { fps, width, height } = useVideoConfig(), s = f / fps;
  let k = 0;
  while (k < F.length - 1 && s >= CUT[k + 1]) k++;
  const t0 = CUT[k], t1 = CUT[k + 1], u = Math.max(0, Math.min(1, (s - t0) / (t1 - t0)));
  const { shot, label } = F[k];
  const { a, h } = useAssets();
  const map = useMapAssets();
  const real = useRealAssets(true);
  const audio = <Sound />;
  // the gate shots are the test shot itself: hoist close-up (its 0-4 s), then the water bursting out (its 5-9 s)
  if (shot.kind === "test") {
    const from = shot.at === 60 ? 0.6 : 5.2, offset = Math.round((from + (s - t0)) * fps);
    return (
      <AbsoluteFill>
        <Sequence from={f - offset} layout="none"><PolavaramTest bare /></Sequence>
        <TimedCaption s={s} />
        <Ready h={h} />
        {audio}
      </AbsoluteFill>
    );
  }
  if (shot.kind === "pm") return (
    <AbsoluteFill>
      <PmShot which={shot.which} u={u} t={s - t0} />
      <TimedCaption s={s} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 70, textAlign: "center", fontFamily: "Inter, Geist, sans-serif", fontWeight: 600, fontSize: 26, color: "rgba(255,255,255,0.75)" }}>kathavitu</div>
      <Ready h={h} />
      {audio}
    </AbsoluteFill>
  );
  const cam = moveCam(shot.cam, u), focus = Math.hypot(cam[0] - cam[3], cam[1] - cam[4], cam[2] - cam[5]);
  const live = { ...shot, cam, u } as Shot;
  return (
    <AbsoluteFill style={{ background: "#AFC3D0" }}>
      {a ? (
        <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} style={{ position: "absolute", inset: 0 }}>
          {live.kind === "site" ? <SiteShot a={a} shot={live} />
            : live.kind === "cut" ? <CutShot a={a} shot={live} />
            : live.kind === "map" ? <MapShot a={a} shot={live} map={map} />
            : live.kind === "close" ? <CloseShot a={a} shot={live} />
            : live.kind === "gatelift" ? <GateLift a={a} shot={live} />
            : live.kind === "spillflow" ? <SpillFlow a={a} shot={live} />
            : live.kind === "hero" ? <SpillHero a={a} shot={live} />
            : live.kind === "real" && real ? <RealShot a={a} r={real} shot={live} /> : null}
          <Output focus={focus} blur={cam[7]} ao={shot.kind !== "map"} />
          <Ready h={h} />
        </ThreeCanvas>
      ) : null}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(10,14,18,0.28) 100%)", pointerEvents: "none" }} />
      {label ? <Label s={s - t0} a={0.15} b={t1 - t0 + 1} text={label} /> : null}
      <TimedCaption s={s} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 70, textAlign: "center", fontFamily: "Inter, Geist, sans-serif", fontWeight: 600, fontSize: 26, color: "rgba(255,255,255,0.75)" }}>kathavitu</div>
      {audio}
    </AbsoluteFill>
  );
};

// ---------- sound: VO, a quiet bed, effects on the key moments only ----------
const at = (shot: number, delay = 0) => Math.round((CUT[shot] + delay) * 30);
const Fx: React.FC<{ file: string; from: number; dur: number; vol: number }> = ({ file, from, dur, vol }) => (
  <Sequence from={from} durationInFrames={Math.round(dur * 30)} layout="none"><Audio src={staticFile(`polavaram/sfx/${file}`)} volume={vol} /></Sequence>
);
const Sound: React.FC = () => {
  const end = Math.round(CUT[CUT.length - 1] * 30);
  return (
    <>
      <Audio src={staticFile("polavaram/vo/vo115.mp3")} volume={1} />
      <Audio src={staticFile("polavaram/sfx/music.mp3")} volume={(fr) => 0.09 * interpolate(fr, [0, 30, end - 30, end + 45], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
      <Fx file="river.wav" from={at(2)} dur={6} vol={0.375} />
      <Fx file="flood.wav" from={at(3)} dur={3} vol={0.225} />
      <Fx file="grind.wav" from={at(4, 0.3)} dur={2.4} vol={0.188} />
      <Fx file="engine.wav" from={at(8)} dur={4.5} vol={0.225} />
      <Fx file="rocks.wav" from={at(8, 1.2)} dur={2.6} vol={0.262} />
      <Fx file="river.wav" from={at(9)} dur={3.6} vol={0.262} />
      <Fx file="grind.wav" from={at(13, 0.2)} dur={4} vol={0.262} />
      <Fx file="flood.wav" from={at(15)} dur={5} vol={0.413} />
      <Fx file="engine.wav" from={at(19, 0.3)} dur={3} vol={0.225} />
      <Fx file="hydraulic.wav" from={at(20, 1.8)} dur={3.1} vol={0.262} />
      <Fx file="burst.wav" from={at(21)} dur={3.5} vol={0.375} />
      <Fx file="burst.wav" from={at(22)} dur={2} vol={0.225} />
      <Fx file="river.wav" from={at(23)} dur={6} vol={0.188} />
    </>
  );
};
