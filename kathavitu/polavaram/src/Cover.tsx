// Cover / thumbnail for the Polavaram film: the long row of spillway gates with the river bursting out (the film's
// closing reveal), a dark fade at the top, the Telugu title, an English line and the kathavitu mark.
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { TeluguFont } from "../../../src/cyclone/ui";
import { SpillHero } from "./Frames24";
import { Output, Ready, useAssets } from "./Test";

export const PolavaramCover: React.FC = () => {
  const { width, height } = useVideoConfig(), { a, h } = useAssets();
  const cam = [70, 30, 95, -40, 10, -10, 44, 0.12];
  return (
    <AbsoluteFill style={{ background: "#0B1116" }}>
      <TeluguFont />
      {a ? (
        <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} style={{ position: "absolute", inset: 0 }}>
          <SpillHero a={a} shot={{ kind: "hero", cam, u: 0.7 }} />
          <Output focus={Math.hypot(cam[0] - cam[3], cam[1] - cam[4], cam[2] - cam[5])} blur={cam[7]} />
          <Ready h={h} />
        </ThreeCanvas>
      ) : null}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,9,14,0.88) 0%, rgba(5,9,14,0.55) 30%, rgba(5,9,14,0) 52%, rgba(5,9,14,0) 78%, rgba(5,9,14,0.6) 100%)" }} />
      <div style={{ position: "absolute", left: 64, right: 64, top: 150 }}>
        <div style={{ display: "inline-block", padding: "12px 24px", borderRadius: 999, background: "#E8501F", color: "#fff", fontFamily: "Inter, Geist, sans-serif", fontWeight: 800, fontSize: 30, letterSpacing: "0.1em" }}>● POLAVARAM PROJECT</div>
        <div style={{ fontFamily: "'Noto Sans Telugu', Geist, sans-serif", fontWeight: 800, fontSize: 132, lineHeight: 1.12, color: "#fff", marginTop: 26, textShadow: "0 8px 40px rgba(0,0,0,0.6)" }}>పోలవరం డ్యామ్</div>
        <div style={{ fontFamily: "'Noto Sans Telugu', Geist, sans-serif", fontWeight: 800, fontSize: 104, lineHeight: 1.15, color: "#FF8A1F", textShadow: "0 8px 40px rgba(0,0,0,0.6)" }}>ఎలా కడుతున్నారు?</div>
        <div style={{ fontFamily: "Inter, Geist, sans-serif", fontWeight: 600, fontSize: 36, color: "rgba(255,255,255,0.85)", marginTop: 22 }}>How do you build a dam on the Godavari?</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 90, textAlign: "center", fontFamily: "Inter, Geist, sans-serif", fontWeight: 700, fontSize: 34, color: "rgba(255,255,255,0.9)", letterSpacing: "0.04em" }}>kathavitu</div>
    </AbsoluteFill>
  );
};
