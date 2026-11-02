// The YouTube / reel cover for the watercolour lift film (v2): the falling-cabin frame from the 4K render (riders with
// hands up, the pit below), zoomed onto the cabin, with the hook as the title. 1080x1920; the title sits inside the
// centre 1080x1350 so it survives Instagram's 4:5 profile-grid crop.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { TeluguFont } from "../cyclone/ui";
import { ORANGE } from "./kit";

export const LIFT_COVER_V2 = { fps: 30, width: 1080, height: 1920, frames: 1 };
const SANS = "Geist, Inter, sans-serif", TE = "'Noto Sans Telugu', Geist, sans-serif";
// the frame is 2160x3840; the cabin's centre sits near (1120, 1640) in it
const Z = 1.45, CX = 1120, CY = 1640, AT_Y = 1180;

export const LiftCoverV2: React.FC = () => (
  <AbsoluteFill style={{ background: "#1A1512", overflow: "hidden" }}>
    <TeluguFont />
    <Img src={staticFile("lift/v2/f1.png")} style={{ position: "absolute", maxWidth: "none", width: 2160 * 0.5 * Z, height: 3840 * 0.5 * Z, left: 540 - CX * 0.5 * Z, top: AT_Y - CY * 0.5 * Z }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(14,10,8,0.78) 0%, rgba(14,10,8,0.35) 30%, rgba(14,10,8,0) 46%, rgba(14,10,8,0) 78%, rgba(14,10,8,0.6) 100%)" }} />
    <div style={{ position: "absolute", left: 50, right: 50, top: 250, textAlign: "center", color: "#fff", textShadow: "0 6px 30px rgba(0,0,0,0.5)" }}>
      <div style={{ display: "inline-block", padding: "12px 26px", borderRadius: 999, background: ORANGE, fontFamily: SANS, fontSize: 36, fontWeight: 700, letterSpacing: "0.06em", marginBottom: 26 }}>LIFT SAFETY</div>
      {/* Telugu stacks conjuncts below the line (ఫ్ట్), so the second line sits well clear of the first */}
      <div style={{ fontFamily: TE, fontSize: 124, fontWeight: 800, lineHeight: 1.2, whiteSpace: "nowrap" }}>
        లిఫ్ట్ <span style={{ color: ORANGE }}>cable</span>
      </div>
      <div style={{ fontFamily: TE, fontSize: 124, fontWeight: 800, lineHeight: 1.2, marginTop: 34 }}>తెగితే?</div>
      <div style={{ display: "inline-block", marginTop: 34, padding: "12px 28px", borderRadius: 999, background: "rgba(14,16,22,0.72)", fontFamily: TE, fontSize: 48, fontWeight: 700 }}>నిజంగా కిందకి పడుతుందా?</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 56, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: "0.14em", color: "rgba(255,255,255,0.85)", textShadow: "0 1px 8px rgba(0,0,0,0.7)" }}>kathavitu</div>
  </AbsoluteFill>
);

// the 16:9 version for YouTube's long-video thumbnail slot: the scared riders on the right, the hook on the left
export const LIFT_COVER_V2_WIDE = { fps: 30, width: 1920, height: 1080, frames: 1 };
const WZ = 1.35, WX = 1500, WY = 600;
export const LiftCoverV2Wide: React.FC = () => (
  <AbsoluteFill style={{ background: "#1A1512", overflow: "hidden" }}>
    <TeluguFont />
    <Img src={staticFile("lift/v2/f1.png")} style={{ position: "absolute", maxWidth: "none", width: 2160 * WZ, height: 3840 * WZ, left: WX - CX * WZ, top: WY - CY * WZ }} />
    <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(14,10,8,0.86) 0%, rgba(14,10,8,0.7) 42%, rgba(14,10,8,0.05) 66%, rgba(14,10,8,0) 100%)" }} />
    <div style={{ position: "absolute", left: 90, top: 170, color: "#fff", textShadow: "0 6px 30px rgba(0,0,0,0.5)" }}>
      <div style={{ display: "inline-block", padding: "12px 26px", borderRadius: 999, background: ORANGE, fontFamily: SANS, fontSize: 40, fontWeight: 700, letterSpacing: "0.06em", marginBottom: 26 }}>LIFT SAFETY</div>
      <div style={{ fontFamily: TE, fontSize: 150, fontWeight: 800, lineHeight: 1.12, whiteSpace: "nowrap" }}>
        లిఫ్ట్ <span style={{ color: ORANGE }}>cable</span>
      </div>
      <div style={{ fontFamily: TE, fontSize: 150, fontWeight: 800, lineHeight: 1.12 }}>తెగితే?</div>
      <div style={{ display: "inline-block", marginTop: 26, padding: "12px 28px", borderRadius: 999, background: "rgba(255,255,255,0.14)", fontFamily: TE, fontSize: 52, fontWeight: 700 }}>నిజంగా కిందకి పడుతుందా?</div>
    </div>
    <div style={{ position: "absolute", left: 96, bottom: 56, fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: "0.14em", color: "rgba(255,255,255,0.85)" }}>kathavitu</div>
  </AbsoluteFill>
);
