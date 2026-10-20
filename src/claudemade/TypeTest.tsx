// Typeface test for the matte black + blue direction: the same two frames set in four professional grotesks with a
// considered treatment (medium weight, natural tracking, clear hierarchy) instead of heavy, crushed "template" type.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { K } from "./MatteLooks";

export const TYPE_TEST = { frames: 4, fps: 30, width: 1920, height: 1080 };
const FACES: [string, string, number][] = [
  ["Satoshi", "Satoshi, sans-serif", -0.035],
  ["General Sans", "'General Sans', sans-serif", -0.035],
  ["Switzer", "Switzer, sans-serif", -0.04],
  ["Geist", "Geist, sans-serif", -0.045],
];
const M = "'Geist Mono', monospace";

export const TypeTest: React.FC = () => {
  const f = Math.min(useCurrentFrame(), FACES.length - 1);
  const [name, fam, tr] = FACES[f];
  return (
    <AbsoluteFill style={{ background: K.bg, color: K.white, overflow: "hidden" }}>
      {/* a soft matte sphere, CSS-lit, so the type is judged with an element */}
      <div style={{ position: "absolute", left: 1080, top: 150, width: 640, height: 640, borderRadius: "50%", background: `radial-gradient(circle at 38% 32%, #8EA6FF 0%, ${K.accent} 45%, #1C2E99 100%)` }} />
      <div style={{ position: "absolute", left: 140, top: 100, fontFamily: M, fontSize: 22, color: K.grey }}>0{f + 1} · {name}</div>
      <div style={{ position: "absolute", left: 140, top: 300, fontFamily: fam }}>
        <div style={{ fontSize: 28, fontWeight: 500, color: K.grey, letterSpacing: "0.01em", marginBottom: 28 }}>Everything you're seeing right now</div>
        <div style={{ fontSize: 176, fontWeight: 500, letterSpacing: `${tr}em`, lineHeight: 0.98 }}>was built<br />by <span style={{ color: K.accent }}>Claude</span></div>
        <div style={{ display: "flex", gap: 40, marginTop: 60, fontSize: 26, fontWeight: 400, color: K.grey }}>
          <span>No editing app</span><span>No 3D software</span><span style={{ color: K.white }}>Just code</span>
        </div>
      </div>
      <div style={{ position: "absolute", left: 140, right: 140, bottom: 110, height: 1, background: K.line }} />
      <div style={{ position: "absolute", left: 140, bottom: 70, fontFamily: fam, fontSize: 22, fontWeight: 500, color: K.grey }}>Built by Claude · 01</div>
    </AbsoluteFill>
  );
};
