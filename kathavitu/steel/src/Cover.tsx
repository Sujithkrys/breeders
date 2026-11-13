// Cover / thumbnail for the Vizag Steel film: molten iron pouring from the ladle into the converter (the film's most
// striking moment) in the lower part of the frame, a dark fade at the top, the Telugu title, an English line and the
// kathavitu mark. Same layout as the Polavaram cover.
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { TeluguFont } from "../../../src/cyclone/ui";
import { Output, Ready } from "../../polavaram/src/Test";
import { SteelScene, useSteelAssets } from "./Frames";

export const SteelCover: React.FC = () => {
  const { width, height } = useVideoConfig(), { a, h } = useSteelAssets();
  const cam = [20, 13, 40, -1.2, 16.2, 0, 40, 0.05];
  return (
    <AbsoluteFill style={{ background: "#0B0906" }}>
      <TeluguFont />
      {a ? (
        <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} style={{ position: "absolute", inset: 0 }}>
          <SteelScene a={a} site={null} shot={{ kind: "converter", mode: "charge", cam, u: 0.78, t: 4.4 }} />
          <Output focus={Math.hypot(cam[0] - cam[3], cam[1] - cam[4], cam[2] - cam[5])} blur={cam[7]} />
          <Ready h={h} />
        </ThreeCanvas>
      ) : null}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,6,4,0.92) 0%, rgba(8,6,4,0.7) 24%, rgba(8,6,4,0.12) 44%, rgba(8,6,4,0) 60%, rgba(8,6,4,0) 80%, rgba(8,6,4,0.6) 100%)" }} />
      <div style={{ position: "absolute", left: 64, right: 64, top: 150 }}>
        <div style={{ display: "inline-block", padding: "12px 24px", borderRadius: 999, background: "#E8501F", color: "#fff", fontFamily: "Inter, Geist, sans-serif", fontWeight: 800, fontSize: 30, letterSpacing: "0.1em" }}>● VIZAG STEEL PLANT</div>
        <div style={{ fontFamily: "'Noto Sans Telugu', Geist, sans-serif", fontWeight: 800, fontSize: 138, lineHeight: 1.12, color: "#fff", marginTop: 26, textShadow: "0 8px 40px rgba(0,0,0,0.6)" }}>విశాఖ ఉక్కు</div>
        <div style={{ fontFamily: "'Noto Sans Telugu', Geist, sans-serif", fontWeight: 800, fontSize: 96, lineHeight: 1.15, color: "#FF8A1F", textShadow: "0 8px 40px rgba(0,0,0,0.6)" }}>ఎలా తయారవుతుంది?</div>
        <div style={{ fontFamily: "Inter, Geist, sans-serif", fontWeight: 600, fontSize: 36, color: "rgba(255,255,255,0.85)", marginTop: 22 }}>How ore becomes steel — and why the plant was put up for sale</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 90, textAlign: "center", fontFamily: "Inter, Geist, sans-serif", fontWeight: 700, fontSize: 34, color: "rgba(255,255,255,0.9)", letterSpacing: "0.04em" }}>kathavitu</div>
    </AbsoluteFill>
  );
};
