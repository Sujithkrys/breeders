// "Bhoomi lo rendhram" storyboard: one still per shot of the planned film, in our combination (Remotion + Three.js,
// toon paint + ink outlines + painted sky). Frame index = shot. The film is built from these once they are accepted.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { TeluguFont } from "../cyclone/ui";
import { Callout, Chip, LTitle, ORANGE, RED, SANS, TE } from "../cyclone2/overlay";
import { Cam, CamCfg, Paper, project, Stage, V3 } from "../cyclone2/stage";
import { Arrow3D } from "../cyclone2/lab";
import { Compass, CoreChamber, Earth, earthTunnelY, FaceArrows, FieldLines, Gauge, Hyderabad, Lights, Ravi, Rig, TunnelInside } from "./World";

type P = (p: V3) => [number, number, boolean];
type Shot = { cam: CamCfg; sky: [string, string, string]; world: React.ReactNode; over: (P: P) => React.ReactNode };
const xy = ([x, y]: [number, number, boolean]) => ({ x, y });
const T = (te: string, en: string, dark = true) => <LTitle te={te} en={en} k={1} dark={dark} />;
const DAY: [string, string, string] = ["#3C78D8", "#F7C08C", "#7A5A44"];
const SPACE: [string, string, string] = ["#10183A", "#283470", "#0B1030"];
const HOT: [string, string, string] = ["#7A2A1A", "#F2A03A", "#3A120A"];
const t = 2.0;
const Big: React.FC<{ text: string; sub?: string; top?: number }> = ({ text, sub, top = 1180 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center", color: "#fff", textShadow: "0 6px 30px rgba(0,0,0,0.55)" }}>
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 140, letterSpacing: "-0.04em", lineHeight: 1 }}>{text}</div>
    {sub ? <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: "0.14em", marginTop: 14, opacity: 0.85 }}>{sub}</div> : null}
  </div>
);
const R3 = 3;

const SHOTS: Shot[] = [
  // 1 — the hook: Hyderabad cut open, the shaft, Ravi at the rim
  { cam: { pos: [12.5, 7.5, 19], target: [0, -2.6, -3], fov: 42 }, sky: DAY,
    world: <Hyderabad t={t} ravi={<Ravi p={[1.75, 0, 0.9]} t={t} anim="lookaround" ry={-2.3} s={1.1} />} />,
    over: (P) => <>{T("భూమిలో రంధ్రం తవ్వి దూకితే?", "WHAT IF YOU JUMPED THROUGH THE EARTH?")}<Callout {...xy(P([0.5, -5, 2]))} dx={-260} dy={200} te="నేరుగా భూమి గుండా" en="STRAIGHT DOWN" color={ORANGE} k={1} dark /></> },
  // 2 — how far: 12,742 km
  { cam: { pos: [0, 0.4, 11], target: [0, 0, 0], fov: 40 }, sky: SPACE,
    world: <Earth t={t} r={R3} india="front"><Arrow3D t={t} color="#FF5A1F" r={0.05} pts={[[0, 3.3, 0.6], [0, 0, 1.4], [0, -3.3, 0.6]]} /></Earth>,
    over: () => <>{T("ఎంత దూరం?", "STRAIGHT THROUGH, SURFACE TO SURFACE")}<Big text="12,742 km" sub="EARTH'S DIAMETER" top={1300} /></> },
  // 3 — the deepest hole ever dug: 12 km
  { cam: { pos: [9, 3.2, 15], target: [0, -1.8, 0], fov: 44 }, sky: DAY,
    world: <><Hyderabad t={t} /><group position={[0, 0, 2]}><Rig t={t} bitY={-9.8} /></group></>,
    over: () => <>{T("మనిషి తవ్విన లోతైన రంధ్రం", "THE DEEPEST HOLE EVER DUG")}<Big text="12 km" sub="KOLA, RUSSIA · STOPPED AT 180°C" top={1320} /></> },
  // 4 — the drill bit, close
  { cam: { pos: [1.9, -8.9, 5.3], target: [0, -9.6, 2], fov: 30 }, sky: DAY,
    world: <><Hyderabad t={t} /><group position={[0, 0, 2]}><Rig t={t} bitY={-9.8} /></group></>,
    over: (P) => <>{T("డ్రిల్ బిట్", "A TRI-CONE DRILL BIT, GRINDING ROCK")}<Callout {...xy(P([0.15, -9.8, 2.1]))} dx={-240} dy={260} te="రాయిని తొలుస్తుంది" en="CUTTERS TURN AND CRUSH" color={ORANGE} k={1} dark /></> },
  // 5 — the jump
  { cam: { pos: [4.2, 1.2, 7.4], target: [0, -1.4, 1.6], fov: 38 }, sky: DAY,
    world: <Hyderabad t={t} ravi={<Ravi p={[0, -1.2, 1.5]} t={0.6} anim="terrified" from="elizabeth" rot={[0.15, -0.5, 0.1]} s={1.1} />} />,
    over: () => T("రవి దూకేశాడు!", "AND HE JUMPS") },
  // 6 — the Earth cut in half: the layers, the tunnel, Ravi falling
  { cam: { pos: [10.5, 4.2, 10.5], target: [0, -0.2, 0], fov: 40 }, sky: SPACE,
    world: <Earth t={t} r={R3} cut tunnel={1}><FaceArrows t={t} r={R3} /><Ravi p={[0.06, earthTunnelY(R3, 0.12) - 0.05, 0.06]} t={0.6} anim="terrified" from="elizabeth" s={0.1} /></Earth>,
    over: (P) => <>{T("భూమి లోపల పొరలు", "THROUGH THE LAYERS")}
      <Callout {...xy(P([1.35, 2.55, 0.05]))} dx={-170} dy={-200} te="క్రస్ట్" en="CRUST · ~35 KM" color="#8A6A4C" k={1} dark />
      <Callout {...xy(P([2.0, -0.6, 0.05]))} dx={150} dy={-260} te="మాంటిల్" en="MANTLE · TO 2,900 KM" color={ORANGE} k={1} dark />
      <Callout {...xy(P([0.9, -0.9, 0.05]))} dx={170} dy={260} te="ద్రవ ఇనుము" en="LIQUID OUTER CORE" color="#F2B23A" k={1} dark />
      <Callout {...xy(P([0.25, 0.15, 0.05]))} dx={-220} dy={320} te="5,400°C" en="SOLID INNER CORE" color={RED} k={1} dark /></> },
  // 7 — the crust: falling past rock, looking down the shaft
  { cam: { pos: [0.7, 3.4, 0.7], target: [0, -14, 0], fov: 60, up: [0, 0, -1] }, sky: HOT,
    world: <><TunnelInside t={t} depth={0.05} /><Ravi p={[0, -1.4, 0.2]} t={0.8} anim="terrified" from="elizabeth" rot={[-1.2, 0, 0.3]} s={1} /></>,
    over: () => <>{T("రాతి పొరల గుండా", "FALLING THROUGH THE CRUST")}<Big text="35 km" sub="ABOUT 1.5 MINUTES INTO THE FALL" top={1340} /></> },
  // 8 — the mantle: hot rock that flows
  { cam: { pos: [4.4, 3.6, 4.4], target: [0.3, 1.4, 0.3], fov: 38 }, sky: SPACE,
    world: <Earth t={t} r={R3} cut tunnel={1}><FaceArrows t={t} r={R3} /><Ravi p={[0.06, earthTunnelY(R3, 0.18) - 0.05, 0.06]} t={0.6} anim="terrified" from="elizabeth" s={0.14} /></Earth>,
    over: (P) => <>{T("మాంటిల్: ప్రవహించే రాయి", "THE MANTLE: ROCK THAT FLOWS")}<Callout {...xy(P([0.9, 1.9, 0.06]))} dx={170} dy={-200} te="3,700°C వరకు" en="UP TO 3,700°C" color={RED} k={1} dark /></> },
  // 9 — speed: a gauge pinned near the top
  { cam: { pos: [0, 0, 11], target: [0, 0.4, 0], fov: 40 }, sky: HOT,
    world: <Gauge v={0.93} />,
    over: () => <>{T("వేగం పెరుగుతూనే ఉంటుంది", "FASTER AND FASTER")}<Big text="28,000" sub="KM/H AT THE CENTRE" top={1320} /></> },
  // 10 — the liquid iron core: Earth's magnetic field, a compass
  { cam: { pos: [12, 4, 12], target: [0, -0.3, 0], fov: 42 }, sky: SPACE,
    world: <><Earth t={t} r={R3} cut tunnel={1}><FaceArrows t={t} r={R3} /></Earth><FieldLines t={t} r={R3} /><Compass p={[3.4, -4.3, 2]} a={0.4} s={0.9} /></>,
    over: () => <>{T("ద్రవ ఇనుము = అయస్కాంత క్షేత్రం", "THE LIQUID CORE MAKES EARTH'S MAGNETIC FIELD")}</> },
  // 11 — the centre: weightless among iron crystals
  { cam: { pos: [2.0, 0.6, 3.6], target: [0, 0.1, 0], fov: 56 }, sky: HOT,
    world: <><CoreChamber t={t} /><Ravi p={[0, -0.8, 0]} t={0.6} anim="terrified" from="elizabeth" rot={[0.35, 0.6, 0.3]} s={1.1} /></>,
    over: () => <>{T("భూమి మధ్యలో: బరువే లేదు!", "AT THE CENTRE: WEIGHTLESS")}<div style={{ position: "absolute", left: 0, right: 0, top: 1300, display: "flex", justifyContent: "center", gap: 14 }}><Chip bg="rgba(20,16,28,0.8)" style={{ fontSize: 30 }}>5,400°C</Chip><Chip bg="rgba(20,16,28,0.8)" style={{ fontSize: 30 }}>3.6 million atm</Chip><Chip bg="rgba(47,95,245,0.9)" style={{ fontSize: 30 }}>0 g</Chip></div></> },
  // 12 — past the centre: slowing down on the way up
  { cam: { pos: [10.5, 1.6, 10.5], target: [0, -0.8, 0], fov: 40 }, sky: SPACE,
    world: <Earth t={t} r={R3} cut tunnel={1}><FaceArrows t={t} r={R3} /><Ravi p={[0.06, earthTunnelY(R3, 0.78) - 0.05, 0.06]} t={0.6} anim="terrified" from="elizabeth" s={0.1} /><Arrow3D t={t} color="#7CD3FF" r={0.04} pts={[[0.3, -2.9, 0.05], [0.3, -2.2, 0.05], [0.3, -1.6, 0.05]]} /></Earth>,
    over: () => <>{T("ఇప్పుడు వేగం తగ్గుతుంది", "NOW GRAVITY SLOWS YOU DOWN")}</> },
  // 13 — where you come out: the open Pacific
  { cam: { pos: [0, 0, 11], target: [0, 0, 0], fov: 40 }, sky: SPACE,
    world: <Earth t={t} r={R3} india="back"><Arrow3D t={t} color="#FF5A1F" r={0.05} pts={[[-0.45, -0.9, 3.4], [-0.45, -0.9, 3.8], [-0.4, -0.85, 4.2]]} /></Earth>,
    over: (P) => <>{T("బయటకి వచ్చేది ఎక్కడ?", "WHERE DO YOU COME OUT?")}<Callout {...xy(P([-0.45, -0.9, 2.8]))} dx={-180} dy={260} te="పసిఫిక్ మహాసముద్రం" en="PACIFIC OCEAN · 17° S, 102° W" color="#2F5FF5" k={1} dark /></> },
  // 14 — 42 minutes, and back again
  { cam: { pos: [10, 3.2, 10], target: [0, -0.4, 0], fov: 40 }, sky: SPACE,
    world: <Earth t={t} r={R3} cut tunnel={1}><Arrow3D t={t} color="#FF5A1F" r={0.06} pts={[[0.45, 2.6, 0.05], [0.5, 0, 0.05], [0.45, -2.6, 0.05]]} /><Arrow3D t={t} color="#7CD3FF" r={0.06} pts={[[0.05, -2.6, 0.45], [0.05, 0, 0.5], [0.05, 2.6, 0.45]]} /></Earth>,
    over: () => <>{T("42 నిమిషాల్లో అటువైపు", "42 MINUTES TO THE OTHER SIDE")}<Big text="42 min" sub="THEN BACK AGAIN — FOREVER, WITHOUT AIR" top={1330} /></> },
  // 15 — reality: it can't be done
  { cam: { pos: [10.5, 4.2, 10.5], target: [0, -0.2, 0], fov: 40 }, sky: HOT,
    world: <Earth t={t} r={R3} cut tunnel={0.5} />,
    over: () => <>{T("కానీ ఇది అసాధ్యం", "BUT IT'S IMPOSSIBLE")}<div style={{ position: "absolute", left: 0, right: 0, top: 1300, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}><Chip bg={RED} style={{ fontSize: 34, fontWeight: 800 }}>✕ 5,400°C · rock melts the tunnel</Chip><Chip bg="rgba(20,16,28,0.85)" style={{ fontSize: 30 }}>Kola stopped at just 12 km</Chip></div></> },
  // 16 — the question: would you jump?
  { cam: { pos: [6.2, 2.6, 8.4], target: [0.6, 0, 0.5], fov: 36 }, sky: DAY,
    world: <Hyderabad t={t} ravi={<Ravi p={[1.75, 0, 0.9]} t={1.4} anim="lookaround" ry={-0.6} s={1.1} />} />,
    over: () => <>{T("మీరు దూకుతారా?", "WOULD YOU JUMP? COMMENT BELOW")}</> },
];
export const EH3_BOARD = { fps: 30, width: 1080, height: 1920, frames: SHOTS.length };

export const EarthHole3Board: React.FC = () => {
  const f = Math.min(useCurrentFrame(), SHOTS.length - 1), S = SHOTS[f];
  const P: P = (p) => project(S.cam, p);
  return (
    <AbsoluteFill style={{ background: S.sky[1] }}>
      <TeluguFont />
      <Stage>
        <Cam {...S.cam} />
        <Paper a={S.sky[0]} b={S.sky[1]} c={S.sky[2]} />
        <Lights />
        {S.world}
      </Stage>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,8,14,0.45) 0%, rgba(10,8,14,0) 20%, rgba(10,8,14,0) 74%, rgba(10,8,14,0.45) 100%)" }} />
      {S.over(P)}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 56, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: "0.14em", color: "rgba(255,255,255,0.82)", textShadow: "0 1px 8px rgba(0,0,0,0.7)" }}>kathavitu</div>
      <span style={{ display: "none", fontFamily: TE }} />
    </AbsoluteFill>
  );
};
