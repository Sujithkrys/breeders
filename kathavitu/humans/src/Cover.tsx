// Cover for "Manushulu okkasaariga maayam aithe?": the same Charminar view split on a diagonal, NOW (dusk, crowd,
// lights) above and 1,000 YEARS LATER (forest, the broken minaret) below, with the big Telugu title. Two steps:
// HumansCoverPlates renders the two clean views (frames 0 and 1), HumansCover lays them out with the type.
import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { TeluguFont } from "../../../src/cyclone/ui";
import { SANS, TE } from "../../../src/cyclone2/overlay";
import { Post, VH, VW } from "../../../src/cyclone2/stage";
import { loadFonts } from "../../../src/utils";
import { Builder } from "./build";
import { world } from "./city";
import { CamSet, GL, Lights, LOOKS, Meshes, NORMALS } from "./stage";

loadFonts();
const PLATES = [{ Y: 0, look: "dusk" }, { Y: 1000, look: "golden" }];
export const HumansCoverPlates: React.FC = () => {
  const f = Math.min(useCurrentFrame(), 1), p = PLATES[f], look = LOOKS[p.look];
  const g = useMemo(() => { const b = new Builder(); world(b, p.Y, look.lit); return b.finish(); }, [p, look.lit]);
  return (
    <AbsoluteFill style={{ background: look.sky[0] }}>
      <ThreeCanvas width={VW} height={VH} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} style={{ position: "absolute", inset: 0 }}>
        <GL fog={look.fog} />
        <CamSet pos={[4, 44, -158]} target={[0, 24, 0]} fov={40} />
        <Lights look={look} extra={look.lit ? <>
          {[[-17, -17], [17, -17], [-17, 17], [17, 17]].map(([x, z]) => <pointLight key={`${x}${z}`} position={[x, 5, z]} color="#FFB060" intensity={900} decay={2} />)}
          <pointLight position={[-12, 40, 0]} color="#FFC890" intensity={1400} decay={2} />
        </> : null} />
        <Meshes g={g} />
        <Post strength={1} ink={0.55} fade={[200, 420]} normalMat={NORMALS} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

// the split runs down the middle with a slight lean: NOW on the left, 1,000 YEARS on the right (mirrored, so the broken minaret is on its side)
const CUT = "polygon(0 0, 52% 0, 48% 100%, 0 100%)", CUT2 = "polygon(52% 0, 100% 0, 100% 100%, 48% 100%)";
const Chip: React.FC<{ te: string; en: string; style: React.CSSProperties }> = ({ te, en, style }) => (
  <div style={{ position: "absolute", ...style, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 4 }}>
    <div style={{ fontFamily: TE, fontWeight: 800, fontSize: 46, color: "#FFFFFF", background: "#FF5A1F", padding: "6px 18px 10px", borderRadius: 10 }}>{te}</div>
    <div style={{ fontFamily: "'Geist Mono', monospace", fontWeight: 700, fontSize: 24, letterSpacing: 4, color: "#FFFFFF", textShadow: "0 2px 10px rgba(0,0,0,0.7)", paddingLeft: 4 }}>{en}</div>
  </div>
);
export const HumansCover: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <TeluguFont />
    <Img src={staticFile("humans/cover-now.jpeg")} style={{ position: "absolute", inset: 0, width: VW, height: VH, clipPath: CUT }} />
    <div style={{ position: "absolute", inset: 0, clipPath: CUT2 }}><Img src={staticFile("humans/cover-1000.jpeg")} style={{ position: "absolute", inset: 0, width: VW, height: VH, transform: "scaleX(-1)" }} /></div>
    {/* the seam: a bright line of light where the years tear */}
    <svg width={VW} height={VH} style={{ position: "absolute", inset: 0 }}>
      <line x1={VW * 0.52} y1={0} x2={VW * 0.48} y2={VH} stroke="#FFF2D8" strokeWidth={9} />
      <line x1={VW * 0.52} y1={0} x2={VW * 0.48} y2={VH} stroke="#FFB060" strokeWidth={30} opacity={0.35} />
    </svg>
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 26%, rgba(0,0,0,0) 72%, rgba(0,0,0,0.55) 100%)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 120, textAlign: "center" }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, letterSpacing: 2, color: "#FFD23A", textShadow: "0 3px 14px rgba(0,0,0,0.6)" }}>WHAT IF ALL HUMANS VANISHED?</div>
      <div style={{ fontFamily: TE, fontWeight: 800, fontSize: 168, lineHeight: 1.12, color: "#FFFFFF", marginTop: 10, whiteSpace: "nowrap", textShadow: "0 6px 30px rgba(0,0,0,0.6)" }}>మనుషులు</div>
      <div style={{ fontFamily: TE, fontWeight: 800, fontSize: 168, lineHeight: 1.12, color: "#FF5A1F", whiteSpace: "nowrap", textShadow: "0 6px 30px rgba(0,0,0,0.55)" }}>మాయమైతే?</div>
    </div>
    <Chip te="ఇప్పుడు" en="NOW" style={{ left: 50, bottom: 260 }} />
    <Chip te="1000 ఏళ్ల తర్వాత" en="1,000 YEARS LATER" style={{ right: 50, bottom: 260, alignItems: "flex-end" }} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 70, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 36, color: "#FFFFFF", opacity: 0.9 }}>kathavitu</div>
  </AbsoluteFill>
);
export const HUMANS_COVER = { width: VW, height: VH };
