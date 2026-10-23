// The reel cover for the lift explainer: one dramatic frame from the film's world (ropes snapped, safety brakes biting
// with sparks, two scared riders) and the hook as the title. 1080x1920; the title sits inside the centre 1080x1350 so
// it survives Instagram's 4:5 profile-grid crop.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Building, Cabin, Cam, FLOOR, Hoist, ORANGE, Rails, Scene, Sparks } from "./kit";
import { Character } from "./people";

export const LIFT_COVER = { fps: 30, width: 1080, height: 1920, frames: 1 };
const SANS = "Geist, Inter, sans-serif";
const Y = FLOOR + 1.0;

export const LiftCover: React.FC = () => (
  <AbsoluteFill style={{ background: "#1A0F0D" }}>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #A9CDEA 0%, #DCEAF3 50%, #EFE6D8 100%)" }} />
    <Scene dim={0.85}>
      {/* low in the shaft, looking up at the cabin */}
      <Cam pos={[3.2, Y - 1.4, 3.4]} target={[0.1, Y + 1.2, 0]} fov={52} />
      <Building showFloors={false} />
      <Rails />
      <Hoist cabinY={Y} cut />
      <Cabin y={Y} cut brake={1}>
        <Character who="elizabeth" anim="terrified" t={1.2} p={[0.25, 0, -0.1]} ry={1.0} />
        <Character who="josh" anim="lookaround" t={1.5} p={[-0.35, 0, 0.3]} ry={1.3} />
      </Cabin>
      <Sparks at={[1.03, Y - 0.2, 0.05]} t={0.45} n={40} />
      <Sparks at={[-1.03, Y - 0.2, 0.05]} t={0.8} n={40} />
    </Scene>
    {/* darken top and bottom so the title owns the frame */}
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,8,8,0.72) 0%, rgba(10,8,8,0.15) 34%, rgba(10,8,8,0) 55%, rgba(10,8,8,0.55) 100%)" }} />
    <div style={{ position: "absolute", left: 70, right: 70, top: 330, textAlign: "center", fontFamily: SANS, color: "#fff", textShadow: "0 6px 30px rgba(0,0,0,0.45)" }}>
      <div style={{ display: "inline-block", padding: "10px 22px", borderRadius: 999, background: ORANGE, fontSize: 34, fontWeight: 600, letterSpacing: "0.02em", marginBottom: 30 }}>3D EXPLAINED</div>
      <div style={{ fontSize: 132, fontWeight: 700, letterSpacing: "-0.045em", lineHeight: 0.98 }}>
        Lift <span style={{ color: ORANGE }}>cable</span>
      </div>
      <div style={{ fontSize: 132, fontWeight: 700, letterSpacing: "-0.045em", lineHeight: 0.98 }}>tegithe?</div>
      <div style={{ marginTop: 26, fontSize: 46, fontWeight: 500, letterSpacing: "-0.02em", opacity: 0.92 }}>Nijamga kindhaki paduthundha?</div>
    </div>
  </AbsoluteFill>
);
