// Cover / thumbnail for the Kaleshwaram film: block 7 of the Medigadda barrage at dusk - the deck sunk over the
// piers that went down, cracks across them, the old deck level in red - in the lower part of the frame, a dark fade
// at the top with the Telugu title, an English line and the kathavitu mark. Same layout as the Steel and Polavaram covers.
import React from "react";
import { AbsoluteFill } from "remotion";
import { TeluguFont } from "../../../src/cyclone/ui";
import { ALL, KalScene, Look } from "./Look";
import { DECK, POND, pierX } from "./Barrage";

const cam = [pierX(12) + 2, DECK + 6, 56, pierX(19), DECK - 3, 14, 32, 0.02];
const L = { kind: "barrage", cam, az: 0.8, exposure: 0.72, open: [3, 4], pond: POND, sink: 2.4, cracks: 1, refLine: true } as unknown as Look;
void ALL;

export const KalCover: React.FC = () => (
  <AbsoluteFill style={{ background: "#0B0D10" }}>
    <TeluguFont />
    <KalScene L={L} cam={cam} t={3} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,8,12,0.94) 0%, rgba(6,8,12,0.74) 26%, rgba(6,8,12,0.15) 46%, rgba(6,8,12,0) 60%, rgba(6,8,12,0) 80%, rgba(6,8,12,0.6) 100%)" }} />
    <div style={{ position: "absolute", left: 64, right: 64, top: 150 }}>
      <div style={{ display: "inline-block", padding: "12px 24px", borderRadius: 999, background: "#E8501F", color: "#fff", fontFamily: "Inter, Geist, sans-serif", fontWeight: 800, fontSize: 30, letterSpacing: "0.1em" }}>● KALESHWARAM PROJECT</div>
      <div style={{ fontFamily: "'Noto Sans Telugu', Geist, sans-serif", fontWeight: 800, fontSize: 150, lineHeight: 1.1, color: "#fff", marginTop: 26, textShadow: "0 8px 40px rgba(0,0,0,0.6)" }}>కాళేశ్వరం</div>
      <div style={{ fontFamily: "'Noto Sans Telugu', Geist, sans-serif", fontWeight: 800, fontSize: 92, lineHeight: 1.18, color: "#FF8A1F", textShadow: "0 8px 40px rgba(0,0,0,0.6)" }}>పిల్లర్లు ఎందుకు కుంగాయి?</div>
      <div style={{ fontFamily: "Inter, Geist, sans-serif", fontWeight: 600, fontSize: 36, lineHeight: 1.35, color: "rgba(255,255,255,0.86)", marginTop: 22 }}>How a ₹1.5 lakh crore project lifted the Godavari 500 m — and why its first barrage sank</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 90, textAlign: "center", fontFamily: "Inter, Geist, sans-serif", fontWeight: 700, fontSize: 34, color: "rgba(255,255,255,0.9)", letterSpacing: "0.04em" }}>kathavitu</div>
  </AbsoluteFill>
);
