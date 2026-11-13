// Look frames for the premium Tower (frame index = shot): wide, the President's throne, VP + PM, a minister close-up,
// the ministers' rows, the forces.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { TeluguFont } from "../../../src/cyclone/ui";
import { ORANGE, SANS, TE } from "../../../src/cyclone2/overlay";
import { CamCfg } from "../../../src/cyclone2/stage";
import { loadFonts } from "../../../src/utils";
import { PremiumCanvas, PremiumTower, seatPos, tierY, tierZ, usePremiumAssets } from "./Premium";

loadFonts();
type Shot = { c: CamCfg; count?: string; title?: React.ReactNode };
const R = seatPos(3, 0);
const SHOTS: Shot[] = [
  { c: { pos: [0, 7.4, 36], target: [0, 6.2, 0], fov: 40 }, count: "25",
    title: <div style={{ fontFamily: TE, fontWeight: 800, fontSize: 84, lineHeight: 1.25, color: "#fff", textShadow: "0 6px 30px rgba(0,0,0,0.6)" }}>మన దేశాన్ని<br />నడిపిస్తున్నది ఎవరు?</div> },
  { c: { pos: [0, tierY(0) + 2.7, tierZ(0) + 8.6], target: [0, tierY(0) + 2.5, -1.8], fov: 44 }, count: "01" },
  { c: { pos: [0, tierY(1) + 1.5, tierZ(1) + 4.8], target: [0, tierY(1) + 1.2, tierZ(1) - 0.3], fov: 40 }, count: "03" },
  { c: { pos: [R[0] + 0.35, tierY(3) + 1.3, tierZ(3) + 3.1], target: [R[0], tierY(3) + 1.15, tierZ(3) - 0.3], fov: 36 }, count: "06" },
  { c: { pos: [-2.4, tierY(3) + 1.8, tierZ(3) + 7.6], target: [0.4, tierY(3) + 1.1, tierZ(3) - 0.3], fov: 40 }, count: "08" },
  { c: { pos: [2.6, tierY(6) + 1.6, tierZ(6) + 6.6], target: [0, tierY(6) + 1.3, tierZ(6) - 0.3], fov: 42 }, count: "21" },
];
export const POWER_LOOK2 = { frames: SHOTS.length };

export const PowerLook2: React.FC = () => {
  const f = Math.min(useCurrentFrame(), SHOTS.length - 1), sh = SHOTS[f], { a, h } = usePremiumAssets();
  return (
    <AbsoluteFill style={{ background: "#050507" }}>
      <TeluguFont />
      {a ? <PremiumCanvas c={sh.c} h={h}><PremiumTower a={a} /></PremiumCanvas> : null}
      <div style={{ position: "absolute", top: 70, right: 60, fontFamily: "'Geist Mono', monospace", fontWeight: 700, fontSize: 40, color: "#fff", letterSpacing: 2 }}>
        <span style={{ color: ORANGE }}>{sh.count}</span>{sh.count === "25" ? "" : " / 25"}
      </div>
      <div style={{ position: "absolute", left: 60, top: 76, fontFamily: SANS, fontWeight: 700, fontSize: 30, color: "rgba(255,255,255,0.85)" }}>kathavitu</div>
      {sh.title ? <div style={{ position: "absolute", left: 0, right: 0, top: 210, textAlign: "center" }}>{sh.title}</div> : null}
    </AbsoluteFill>
  );
};
