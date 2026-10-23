// A 2.5D shot for PrabhasArchive: one realistic still split into layers (scripts/prabhas/layers.py) and animated in
// code, so his face stays exact in every frame (Flow refuses prominent people, and AI video drifts faces anyway).
//   plate  the scene with him removed, drifting slowly          (far)
//   fx     weather behind him: rain, mist, sparks, dust         (mid)
//   word   the one big word, set behind him                     (mid)
//   fg     him, pushing in faster than the plate: the parallax  (near)
//   fx     weather in front of him, bigger and softer           (nearest)
//   light  rays, flare, grade, grain
import React from "react";
import { AbsoluteFill, Img, random, staticFile } from "remotion";
import { ease, ramp } from "../utils";
import { BigWord } from "../rajini/films/type2";

export type Weather = "rain" | "spray" | "mist" | "sparks" | "dust" | "embers" | "none";
export type ShotSpec = {
  id: string; // the layer files: public/prabhas/{plate,fg}/<id>.png
  word: string;
  wordY: number; // where the word sits: his neck/shoulder height, so he covers the fewest letters
  wordColor?: string;
  weather: Weather;
  rays?: string; // colour of the light rays, if any
  push?: number; // how far he comes toward us over the shot (1.04 = 4%)
  pan?: number; // plate drift in px
};

const fill: React.CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" };

// rain: thin streaks falling at a slant, looping; `near` makes them longer, brighter, softer and fewer
const Rain: React.FC<{ t: number; near?: boolean; seed: string }> = ({ t, near, seed }) => {
  const n = near ? 70 : 220;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", filter: near ? "blur(1.6px)" : undefined }}>
      {Array.from({ length: n }, (_, i) => {
        const r = (k: string) => random(`${seed}${near ? "n" : "f"}${i}${k}`);
        const speed = (near ? 2600 : 1700) * (0.8 + 0.4 * r("v"));
        const len = (near ? 150 : 70) * (0.7 + 0.6 * r("l"));
        const y = ((r("y") * 2200 + t * speed) % 2200) - 200;
        const x = r("x") * 1180 - 50 + y * 0.12;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: near ? 3 : 1.6, height: len, borderRadius: 2, background: "linear-gradient(rgba(255,240,215,0), rgba(255,240,215,0.85))", opacity: (near ? 0.55 : 0.4) * (0.5 + 0.5 * r("o")), transform: "rotate(-7deg)" }} />
        );
      })}
    </AbsoluteFill>
  );
};

// soft round drops close to the lens
const Bokeh: React.FC<{ t: number; seed: string; color: string; count?: number; rise?: boolean }> = ({ t, seed, color, count = 18, rise }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {Array.from({ length: count }, (_, i) => {
      const r = (k: string) => random(`${seed}b${i}${k}`);
      const size = 18 + r("s") * 50;
      const v = (rise ? -1 : 1) * (40 + r("v") * 90);
      const y = (((r("y") * 2100 + t * v) % 2100) + 2100) % 2100 - 100;
      const x = r("x") * 1080 + Math.sin(t * 0.8 + i) * 14;
      return <div key={i} style={{ position: "absolute", left: x, top: y, width: size, height: size, borderRadius: "50%", background: color, opacity: 0.12 + r("o") * 0.25, filter: `blur(${4 + r("b") * 6}px)` }} />;
    })}
  </AbsoluteFill>
);

// sparks or embers: bright points with short trails, falling (sparks) or drifting up (embers)
const Sparks: React.FC<{ t: number; seed: string; up?: boolean; color: string; near?: boolean }> = ({ t, seed, up, color, near }) => (
  <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
    {Array.from({ length: near ? 30 : 80 }, (_, i) => {
      const r = (k: string) => random(`${seed}s${near ? "n" : "f"}${i}${k}`);
      const v = (up ? -1 : 1) * (near ? 520 : 300) * (0.6 + 0.8 * r("v"));
      const y = (((r("y") * 2100 + t * v) % 2100) + 2100) % 2100 - 100;
      const x = r("x") * 1080 + Math.sin(t * (1 + r("w") * 2) + i) * 30;
      const s = near ? 7 : 3.5;
      return <div key={i} style={{ position: "absolute", left: x, top: y, width: s, height: s * (up ? 2.2 : 5), borderRadius: s, background: color, boxShadow: `0 0 ${s * 3}px ${color}`, opacity: 0.5 + 0.5 * Math.abs(Math.sin(t * 7 + i)), filter: near ? "blur(1.2px)" : undefined }} />;
    })}
  </AbsoluteFill>
);

// drifting haze: two large soft bands crossing slowly (mist off a waterfall, sea spray, desert dust)
const Haze: React.FC<{ t: number; color: string; strength?: number }> = ({ t, color, strength = 0.35 }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {[0, 1].map((k) => (
      <div key={k} style={{ position: "absolute", left: -400 + ((t * (60 + k * 40) + k * 500) % 1900) - 300, top: 300 + k * 700, width: 1400, height: 900, borderRadius: "50%", background: `radial-gradient(closest-side, ${color}, transparent)`, opacity: strength, filter: "blur(30px)" }} />
    ))}
  </AbsoluteFill>
);

const Behind: React.FC<{ w: Weather; t: number; id: string }> = ({ w, t, id }) => {
  if (w === "rain") return <Rain t={t} seed={id} />;
  if (w === "sparks") return <Sparks t={t} seed={id} color="#FFB347" />;
  if (w === "embers") return <Sparks t={t} seed={id} up color="#FFC861" />;
  if (w === "spray" || w === "mist") return <Haze t={t} color="rgba(255,255,255,0.9)" strength={0.25} />;
  if (w === "dust") return <Haze t={t} color="rgba(214,170,120,0.9)" strength={0.3} />;
  return null;
};
const Front: React.FC<{ w: Weather; t: number; id: string }> = ({ w, t, id }) => {
  if (w === "rain") return (<><Rain t={t} near seed={id} /><Bokeh t={t} seed={id} color="rgba(255,226,180,0.9)" /></>);
  if (w === "sparks") return <Sparks t={t} seed={id} near color="#FFC56E" />;
  if (w === "embers") return (<><Sparks t={t} seed={id} up near color="#FFD27A" /><Bokeh t={t} seed={id} rise color="rgba(255,200,110,0.9)" count={12} /></>);
  if (w === "spray" || w === "mist") return <Bokeh t={t} seed={id} color="rgba(255,255,255,0.9)" count={14} />;
  if (w === "dust") return <Bokeh t={t} seed={id} color="rgba(230,190,140,0.9)" count={16} />;
  return null;
};

// light rays from the top corner, breathing slowly
const Rays: React.FC<{ t: number; color: string }> = ({ t, color }) => (
  <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen", opacity: 0.32 + 0.08 * Math.sin(t * 1.3) }}>
    {[0, 1, 2, 3].map((k) => (
      <div key={k} style={{ position: "absolute", right: -200 + k * 120, top: -300, width: 120 + k * 30, height: 2600, background: `linear-gradient(${color}, transparent 70%)`, transform: `rotate(${28 + k * 5}deg)`, transformOrigin: "top", filter: "blur(22px)", opacity: 0.6 - k * 0.1 }} />
    ))}
  </AbsoluteFill>
);

// film grain and a gentle vignette over everything
export const Finish: React.FC<{ frame: number }> = ({ frame }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,0.38))" }} />
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: 0.11, mixBlendMode: "overlay" }}>
      <filter id={`grain${frame % 3}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={frame % 30} />
      </filter>
      <rect width="100%" height="100%" filter={`url(#grain${frame % 3})`} />
    </svg>
  </AbsoluteFill>
);

// `t` is seconds into the shot, `len` the shot's length
export const Shot: React.FC<{ spec: ShotSpec; t: number; len: number }> = ({ spec, t, len }) => {
  const k = ease.inOut(Math.min(1, t / len));
  const push = spec.push ?? 1.045;
  const pan = spec.pan ?? 24;
  // both layers start at the same scale and anchor (he sits exactly on his own background), then part ways:
  // the room drifts sideways and barely grows; he comes toward us faster, with a slow breath of vertical drift
  const bg: React.CSSProperties = { transform: `translateX(${pan * k}px) scale(${1.05 + 0.015 * k})` };
  const fg: React.CSSProperties = { transform: `translateY(${Math.sin(t * 0.9) * 3 * k}px) scale(${1.05 + (push - 1) * k})` };
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={bg}>
        <Img src={staticFile(`prabhas/plate/${spec.id}.png`)} style={fill} />
      </AbsoluteFill>
      <Behind w={spec.weather} t={t} id={spec.id} />
      <BigWord text={spec.word} t={t} mode="rise" y={spec.wordY} color={spec.wordColor ?? "#FFF4E2"} seed={spec.id} />
      <AbsoluteFill style={fg}>
        <Img src={staticFile(`prabhas/fg/${spec.id}.png`)} style={fill} />
      </AbsoluteFill>
      <Front w={spec.weather} t={t} id={spec.id} />
      {spec.rays ? <Rays t={t} color={spec.rays} /> : null}
      <AbsoluteFill style={{ background: "#000", opacity: 1 - ramp(t, [0, 0.25]), pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
