// Look frames for the lift film in the cyclone2 look: one still per shot of the watercolour v2 (24 shots), frame
// index = shot, for a contact sheet before the build.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { TeluguFont } from "../cyclone/ui";
import { Box, Cyl } from "../cyclone2/kit2";
import { Callout, Chip, INK, LTitle, ORANGE, RED, SANS, TE } from "../cyclone2/overlay";
import { Cam, CamCfg, Paper, project, Stage, SUN, V3 } from "../cyclone2/stage";
import { Character } from "../lift/people";
import { Buffers, Building, C, Cabin, FLOOR, Hoist, MachineRoom, PIT, Rails, SHEAVE, Sparks, TOP } from "./kit";

const Sky: React.FC<{ red?: boolean }> = ({ red }) => (red ? <Paper a="#6B2A3A" b="#F08A6A" c="#3A1E2A" /> : <Paper a="#3C6FD1" b="#F7B98C" c="#2A3F7A" />);
const Lights: React.FC = () => (
  <>
    <ambientLight intensity={1.1} />
    <directionalLight position={[SUN[0] * 20, SUN[1] * 20, SUN[2] * 20]} intensity={1.6} />
  </>
);
type P = (p: V3) => [number, number, boolean];
type Look = { cam: CamCfg; world: React.ReactNode; over: (P: P) => React.ReactNode; red?: number; dim?: number };
const xy = ([x, y]: [number, number, boolean]) => ({ x, y });
const SY = SHEAVE[1];
const T = (te: string, en: string) => <LTitle te={te} en={en} k={1} dark />;
// a centred paper card low in the frame, with an optional ✓ / ✕ badge
const Card: React.FC<{ te: string; en: string; icon?: "ok" | "no"; color?: string; top?: number }> = ({ te, en, icon, color = ORANGE, top = 1180 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "22px 34px", borderRadius: 26, background: "rgba(255,252,245,0.96)", boxShadow: "0 16px 40px rgba(20,20,40,0.28)", borderLeft: `8px solid ${color}` }}>
      {icon ? <div style={{ width: 66, height: 66, borderRadius: 33, background: icon === "ok" ? "#22A563" : RED, color: "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 40, display: "flex", alignItems: "center", justifyContent: "center" }}>{icon === "ok" ? "✓" : "✕"}</div> : null}
      <div>
        <div style={{ fontFamily: TE, fontWeight: 700, fontSize: 40, color: INK, lineHeight: 1.25 }}>{te}</div>
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 20, letterSpacing: "0.1em", color: "rgba(22,24,29,0.55)", marginTop: 4 }}>{en}</div>
      </div>
    </div>
  </div>
);
// speed streaks for a falling cabin
const Streaks: React.FC<{ x0: number; x1: number }> = ({ x0, x1 }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    {Array.from({ length: 16 }, (_, i) => { const x = x0 + ((i * 137) % (x1 - x0)), y = 300 + ((i * 271) % 1100); return <line key={i} x1={x} y1={y} x2={x} y2={y + 160 + (i % 4) * 60} stroke="rgba(255,255,255,0.55)" strokeWidth={i % 3 ? 3 : 5} strokeLinecap="round" />; })}
  </svg>
);
const LAYERS: [V3, string, string][] = [[[0, 11.4, 0.05], "1", "Steel ropes"], [[0.92, TOP + 1.04, 0.4], "2", "Governor"], [[1.0, FLOOR * 2 - 0.3, 0.05], "3", "Safety brakes"], [[0.45, PIT + 0.6, 0.05], "4", "Buffers"]];
const Numbers: React.FC<{ P: P; bad?: boolean }> = ({ P, bad }) => (
  <>
    {LAYERS.map(([p, n, t]) => {
      const [x, y] = P(p);
      return (
        <div key={n} style={{ position: "absolute", left: x, top: y, transform: "translate(-50%,-50%)", display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 62, height: 62, borderRadius: 31, background: bad && n === "3" ? "#555" : ORANGE, color: "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 36, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 0 8px rgba(255,90,31,0.25)" }}>{bad && n === "3" ? "?" : n}</div>
          <Chip bg="rgba(255,252,245,0.94)" color="#16181D" style={{ fontSize: 24, textDecoration: bad && n === "3" ? "line-through" : "none" }}>{t}</Chip>
        </div>
      );
    })}
  </>
);
const HERO: CamCfg = { pos: [3.2, 7.4, 20], target: [-0.2, 6.9, 0], fov: 44 };
const IN_CAB: CamCfg = { pos: [0.9, 4.9, 6.4], target: [0, 4.4, 0], fov: 40 };
const full = (y: number, o: { brake?: number; ropes?: number; rust?: boolean; cut?: boolean; noGear?: boolean; light?: number } = {}) => (
  <><Rails /><Cabin y={y} brake={o.brake} light={o.light} noGear={o.noGear} /><Hoist cabinY={y} ropes={o.ropes} rust={o.rust} cut={o.cut} /><MachineRoom /><Buffers /></>
);

const looks: Look[] = [
  // 1 — cable snaps: the cabin falls, people inside
  {
    cam: { pos: [4.2, 3.4, 3.4], target: [0, 5.6, 0], fov: 46 }, red: 0.15,
    world: (
      <><Building corridors={false} /><Rails /><Hoist cabinY={4.6} cut /><Buffers />
        <Cabin y={4.6} open light={0.6}>
          <Character toon who="elizabeth" anim="terrified" t={0.8} p={[0.1, 0, 0.1]} ry={0.9} />
          <Character toon who="josh" anim="lookaround" t={1.0} p={[-0.45, 0, -0.3]} ry={0.6} />
        </Cabin>
      </>
    ),
    over: () => <><Streaks x0={80} x1={1000} />{T("Cable తెగిపోతే ఏమవుతుంది?", "WHAT IF THE CABLE SNAPS?")}</>,
  },
  // 2 — the myth: it just drops to the pit
  {
    cam: { pos: [3.6, 7.5, 2.6], target: [0, 0.4, 0], fov: 46 }, red: 0.3,
    world: <><Building corridors={false} /><Rails /><Cabin y={1.2} light={0.5} /><Hoist cabinY={1.2} cut /><Buffers /></>,
    over: () => <>{T("లిఫ్ట్ కిందకి పడిపోతుందా?", "WHAT MOST PEOPLE THINK")}<Card te="ఇది నిజం కాదు" en="A MYTH" icon="no" color={RED} top={1240} /></>,
  },
  // 3 — four safety layers
  { cam: HERO, world: <><Building cutFront />{full(FLOOR * 2)}</>, over: (P) => <>{T("లిఫ్ట్ లో 4 safety layers", "FOUR SAFETY LAYERS")}<Numbers P={P} /></> },
  // 4 — layer 1: steel ropes
  {
    cam: { pos: [2.4, 7.4, 4.4], target: [0, 8.9, 0], fov: 48 },
    world: <><Building corridors={false} cutFront /><Rails /><Cabin y={4.8} /><Hoist cabinY={4.8} glow={0.35} /><MachineRoom /></>,
    over: (P) => <>{T("ఒక్క cable కాదు", "LAYER 1 · STEEL ROPES")}<Callout {...xy(P([0.1, 9.4, 0.05]))} dx={230} dy={-140} te="3–8 steel ropes" en="MANY TIMES THE LIFT'S WEIGHT" color={ORANGE} k={1} big="×8" /></>,
  },
  // 5 — layer 2: the machine room
  {
    cam: { pos: [3.9, TOP + 2.4, 3.4], target: [0, TOP + 0.85, -0.25], fov: 40 },
    world: <><Building corridors={false} /><Rails /><Hoist cabinY={FLOOR * 3} /><MachineRoom spin={0.6} govGlow={0.5} /></>,
    over: (P) => (
      <>
        {T("Machine room లో governor", "LAYER 2 · OVERSPEED GOVERNOR")}
        <Callout {...xy(P([0.92, TOP + 1.04, 0.4]))} dx={130} dy={-190} te="Governor" en="WATCHES THE SPEED" color={ORANGE} k={1} />
        <Callout {...xy(P([-0.68, SY, -0.42]))} dx={-120} dy={180} te="Motor" en="TURNS THE ROPE WHEEL" color={C.blue} k={1} />
        <Callout {...xy(P([0, SY + 0.46, -0.42]))} dx={-60} dy={-210} te="Rope wheel" en="SHEAVE" color={C.yellow} k={1} />
      </>
    ),
  },
  // 6 — the lift goes too fast
  {
    cam: { pos: [4.0, 5.2, 3.8], target: [0, 6.0, 0], fov: 44 },
    world: <><Building corridors={false} /><Rails /><Cabin y={5.0} /><Hoist cabinY={5.0} glow={0.2} /><Buffers /></>,
    over: () => <><Streaks x0={120} x1={960} />{T("Speed limit కంటే ఎక్కువ అయితే…", "TOO FAST")}<Card te="Speed 2× limit" en="OVERSPEED" color={RED} top={1240} /></>,
  },
  // 7 — the governor trips and grabs its rope
  {
    cam: { pos: [2.6, TOP + 1.5, 1.9], target: [0.9, TOP + 1.0, 0.4], fov: 34 },
    world: <><Building corridors={false} /><Rails /><Hoist cabinY={FLOOR * 3} /><MachineRoom spin={1.2} trip={1} govGlow={1} /></>,
    over: (P) => <>{T("Governor rope ని పట్టుకుంటుంది", "THE GOVERNOR TRIPS")}<Callout {...xy(P([0.92, TOP + 1.04, 0.4]))} dx={-240} dy={260} te="Rope locked" en="FLYWEIGHTS SWING OUT" color={ORANGE} k={1} /></>,
  },
  // 8 — the safety brakes bite the rails
  {
    cam: { pos: [3.6, 4.4, 3.4], target: [0.7, 4.7, 0.05], fov: 44 },
    world: <><Building corridors={false} /><Rails /><Cabin y={4.8} brake={1} /><Hoist cabinY={4.8} /><Sparks at={[1.08, 4.42, 0.1]} t={0.37} n={40} /></>,
    over: (P) => (
      <>
        {T("Safety brakes rails ని పట్టుకుంటాయి", "LAYER 3 · SAFETY GEAR")}
        <Callout {...xy(P([1.02, 4.5, 0.05]))} dx={-280} dy={220} te="Safety brakes" en="WEDGES GRIP THE RAIL" color={RED} k={1} />
        <Callout {...xy(P([1.16, 6.6, 0.05]))} dx={-260} dy={-200} te="Steel rail" en="GUIDE RAIL" color={C.steelD} k={1} />
      </>
    ),
  },
  // 9 — power off, every rope cut: it still holds
  {
    cam: { pos: [4.4, 5.6, 4.2], target: [0, 6.2, 0], fov: 46 }, dim: 0.35,
    world: <><Building corridors={false} /><Rails /><Cabin y={4.8} brake={1} light={0.15} /><Hoist cabinY={4.8} cut /></>,
    over: () => <>{T("Current పోయినా, ropes తెగినా", "POWER OFF · ROPES CUT")}<Card te="Mechanical గా ఆగుతుంది" en="IT STILL HOLDS" icon="ok" color="#22A563" top={1240} /></>,
  },
  // 10 — layer 3: buffers in the pit
  {
    cam: { pos: [3.4, -0.2, 2.4], target: [0, -0.9, 0.05], fov: 40 },
    world: <><Building corridors={false} /><Rails /><Cabin y={PIT + 1.18} /><Hoist cabinY={PIT + 1.2} /><Buffers squash={0.5} pulley={false} /></>,
    over: (P) => <>{T("Shaft కింద buffers", "BUFFERS IN THE PIT")}<Callout {...xy(P([-0.45, PIT + 0.5, 0.05]))} dx={-200} dy={220} te="Buffers" en="A SOFT STOP" color={C.yellow} k={1} /></>,
  },
  // 11 — layer 4: the motor brake
  {
    cam: { pos: [1.9, TOP + 1.5, 1.4], target: [0.44, SY, -0.42], fov: 34 },
    world: <><Building corridors={false} /><Rails /><Hoist cabinY={FLOOR * 3} /><MachineRoom brakeClosed={1} /></>,
    over: (P) => <>{T("Motor దగ్గర brake", "LAYER 4 · MOTOR BRAKE")}<Callout {...xy(P([0.44, SY + 0.3, -0.42]))} dx={-230} dy={-200} te="Brake shoes" en="CLAMP WHEN POWER IS OFF" color={RED} k={1} /></>,
  },
  // 12 — then why accidents?
  { cam: HERO, red: 0.35, world: <><Building cutFront />{full(FLOOR * 2, { light: 0.5 })}</>, over: (P) => <>{T("మరి accidents ఎందుకు?", "ONE LAYER IS MISSING")}<Numbers P={P} bad /></> },
  // 13 — cause 1: no maintenance, rusty ropes
  {
    cam: { pos: [2.4, 7.4, 4.4], target: [0, 8.9, 0], fov: 48 }, red: 0.12,
    world: <><Building corridors={false} cutFront /><Rails /><Cabin y={4.8} /><Hoist cabinY={4.8} rust /><MachineRoom /></>,
    over: () => <>{T("Maintenance చేయకపోవడం", "CAUSE 1 · NO MAINTENANCE")}<Card te="తుప్పు పట్టిన ropes" en="RUSTY ROPES" icon="no" color={RED} top={1240} /></>,
  },
  // 14 — cause 2: cheap lifts with no safety gear
  {
    cam: { pos: [3.6, 4.4, 3.4], target: [0.6, 4.7, 0.05], fov: 44 }, red: 0.12,
    world: <><Building corridors={false} /><Rails /><Cabin y={4.8} noGear /><Hoist cabinY={4.8} /></>,
    over: (P) => <>{T("Safety gear లేని cheap lifts", "CAUSE 2 · NO SAFETY GEAR")}<Callout {...xy(P([0.9, 4.45, 0.05]))} dx={-260} dy={240} te="Brakes లేవు!" en="NOTHING TO GRIP THE RAIL" color={RED} k={1} /></>,
  },
  // 15 — cause 3: overload
  {
    cam: IN_CAB,
    world: (
      <>
        <Building doorOpen={(i) => (i === 1 ? 1 : 0)} /><Rails /><Hoist cabinY={FLOOR} />
        <Cabin y={FLOOR} open>
          <Character toon who="megan" anim="nervous" t={1.2} p={[-0.5, 0, 0.35]} ry={0.5} scale={0.95} />
          <Character toon who="lewis" anim="phone" t={1.0} p={[0.45, 0, 0.45]} ry={-0.5} scale={0.95} />
          <Character toon who="josh" anim="idle" t={0.5} p={[-0.55, 0, -0.35]} ry={0.3} />
          <Character toon who="pete" anim="idle" t={2.0} p={[0.05, 0, -0.4]} ry={0.1} />
          <Character toon who="elizabeth" anim="idle" t={1.4} p={[0.55, 0, -0.3]} ry={-0.4} />
        </Cabin>
      </>
    ),
    over: () => <>{T("Overload", "CAUSE 3 · OVERLOAD")}<div style={{ position: "absolute", left: 0, right: 0, top: 1240, display: "flex", justifyContent: "center" }}><Chip bg={RED} style={{ fontSize: 44, fontWeight: 800, padding: "18px 34px" }}>MAX 4 PERSONS</Chip></div></>,
  },
  // 16 — cause 4: the door opens with no cabin behind it
  {
    cam: { pos: [0.7, FLOOR * 2 + 1.7, 5.0], target: [0, FLOOR * 2 + 0.5, 0], fov: 44 }, red: 0.3,
    world: (
      <><Building doorOpen={(i) => (i === 2 ? 1 : 0)} /><Rails /><Cabin y={PIT + 1.3} light={0.3} /><Hoist cabinY={PIT + 1.3} /><Buffers />
        <Character toon who="lewis" anim="phone" t={1.0} p={[-0.1, FLOOR * 2, 2.0]} ry={Math.PI} />
      </>
    ),
    over: (P) => <>{T("Cabin లేకుండా door open", "CAUSE 4 · DOOR PROBLEMS")}<Callout {...xy(P([0, FLOOR * 2 + 1.0, 0]))} dx={200} dy={-260} te="Cabin లేదు!" en="EMPTY SHAFT" color={RED} k={1} /></>,
  },
  // 17 — sensors bypassed
  {
    cam: { pos: [1.5, FLOOR * 2 + 1.4, 2.6], target: [0.66, FLOOR * 2 + 1.1, 1.25], fov: 34 }, red: 0.2,
    world: (
      <><Building /><Rails /><Hoist cabinY={FLOOR * 2} /><Cabin y={FLOOR * 2} />
        {/* the door-lock sensor on the landing door frame, taped over */}
        <Box p={[0.66, FLOOR * 2 + 1.1, 1.3]} s={[0.1, 0.22, 0.08]} c={C.navy} />
        <Cyl p={[0.66, FLOOR * 2 + 1.16, 1.35]} r0={0.025} h={0.02} rot={[Math.PI / 2, 0, 0]} c="#7CE0B0" emit={0.8} />
        <Box p={[0.66, FLOOR * 2 + 1.12, 1.35]} s={[0.16, 0.06, 0.02]} c={C.yellow} r={[0, 0, 0.3]} />
        <Box p={[0.66, FLOOR * 2 + 1.08, 1.355]} s={[0.16, 0.06, 0.02]} c={C.yellow} r={[0, 0, -0.25]} />
      </>
    ),
    over: (P) => <>{T("Safety sensors bypass", "SENSORS TAPED OVER")}<Callout {...xy(P([0.66, FLOOR * 2 + 1.1, 1.36]))} dx={-260} dy={260} te="Sensor bypass" en="DOOR OPENS ANYWHERE" color={RED} k={1} /></>,
  },
  // 18 — so what should you do?
  { cam: { pos: [2.4, 6.6, 15], target: [-0.2, 6.4, 0], fov: 44 }, world: <><Building cutFront />{full(FLOOR)}</>, over: () => T("మరి మీరు ఏం చేయాలి?", "WHAT YOU CAN DO") },
  // 19 — check the inspection certificate
  {
    cam: IN_CAB,
    world: (
      <><Building doorOpen={(i) => (i === 1 ? 1 : 0)} /><Rails /><Hoist cabinY={FLOOR} />
        <Cabin y={FLOOR} open>
          <Box p={[-0.42, 1.55, -0.66]} s={[0.46, 0.34, 0.02]} c="#FFF6E2" />
          <Box p={[-0.42, 1.55, -0.648]} s={[0.4, 0.04, 0.01]} c="#22A563" />
          <Character toon who="josh" anim="idle" t={0.5} p={[0.3, 0, 0.1]} ry={-0.8} />
        </Cabin>
      </>
    ),
    over: () => <>{T("Inspection certificate ఉందా?", "HABIT 1")}<Card te="Certificate చూడండి" en="CHECK THE INSPECTION CERTIFICATE" icon="ok" color="#22A563" /></>,
  },
  // 20 — never overload
  {
    cam: IN_CAB,
    world: (
      <><Building doorOpen={(i) => (i === 1 ? 1 : 0)} /><Rails /><Hoist cabinY={FLOOR} />
        <Cabin y={FLOOR} open>
          <Box p={[0.1, 1.75, -0.66]} s={[0.5, 0.26, 0.02]} c={RED} />
          <Character toon who="megan" anim="idle" t={0.8} p={[-0.35, 0, 0.1]} ry={0.4} />
          <Character toon who="pete" anim="idle" t={1.6} p={[0.4, 0, -0.1]} ry={-0.4} />
        </Cabin>
      </>
    ),
    over: () => <>{T("Limit కంటే ఎక్కువ వద్దు", "HABIT 2")}<Card te="Overload చేయకండి" en="NEVER OVERLOAD" icon="no" color={RED} /></>,
  },
  // 21 — never force the doors
  {
    cam: { pos: [0.4, FLOOR * 2 + 1.5, 5.2], target: [0, FLOOR * 2 + 1.0, 1.2], fov: 42 },
    world: <><Building doorOpen={(i) => (i === 2 ? 0.18 : 0)} /><Rails /><Hoist cabinY={FLOOR * 3} /><Character toon who="megan" anim="nervous" t={1.0} p={[-0.05, FLOOR * 2, 1.9]} ry={Math.PI} /></>,
    over: () => <>{T("Door ని force చేయకండి", "HABIT 3")}<Card te="Door ని force గా open చేయకండి" en="NEVER FORCE THE DOORS" icon="no" color={RED} /></>,
  },
  // 22 — in a fire, take the stairs
  {
    cam: { pos: [-2.0, FLOOR + 1.6, 6.4], target: [-1.6, FLOOR + 1.2, 1.2], fov: 44 }, red: 0.25,
    world: (
      <><Building /><Rails /><Hoist cabinY={0} />
        <Box p={[-2.6, FLOOR + 2.5, 1.36]} s={[0.9, 0.34, 0.04]} c="#22A563" emit={0.6} />
        <Box p={[-2.6, FLOOR + 2.5, 1.385]} s={[0.6, 0.12, 0.01]} c="#FFFFFF" emit={0.6} />
        <Character toon who="elizabeth" anim="terrified" t={0.6} p={[-1.4, FLOOR, 2.3]} ry={-0.6} />
      </>
    ),
    over: () => <>{T("Fire time లో stairs", "HABIT 4")}<Card te="Lift వాడకండి, stairs వాడండి" en="IN A FIRE: STAIRS, NOT THE LIFT" icon="no" color={RED} /></>,
  },
  // 23 — stuck? press the alarm and wait
  {
    cam: { pos: [0.6, FLOOR + 1.6, 1.6], target: [0.62, FLOOR + 1.3, -0.66], fov: 36 },
    world: (
      <><Building cutFront /><Rails /><Hoist cabinY={FLOOR} />
        <Cabin y={FLOOR} open light={0.7}>
          <Cyl p={[0.62, 1.47, -0.63]} r0={0.04} h={0.03} rot={[Math.PI / 2, 0, 0]} c={C.yellow} emit={1} />
        </Cabin>
      </>
    ),
    over: () => <>{T("Stuck అయితే alarm నొక్కండి", "HABIT 5")}<Card te="Alarm నొక్కి wait చేయండి" en="STUCK? PRESS ALARM AND WAIT" icon="ok" color="#22A563" /></>,
  },
  // 24 — a maintained lift is safe
  {
    cam: { pos: [3.6, 9.4, 18], target: [-0.2, 8.2, 0], fov: 44 },
    world: <><Building cutFront />{full(FLOOR * 2.6)}</>,
    over: () => <>{T("సరిగ్గా maintain చేసిన లిఫ్ట్ safe", "A MAINTAINED LIFT IS SAFE")}<Card te="Maintained lift = safe" en="CHAALA SAFE" icon="ok" color="#22A563" top={1240} /></>,
  },
];
export const LIFT3_LOOKS = { fps: 30, width: 1080, height: 1920, frames: looks.length };

export const Lift3Looks: React.FC = () => {
  const f = useCurrentFrame(), L = looks[Math.min(f, looks.length - 1)];
  const P = (p: V3) => project(L.cam, p);
  return (
    <AbsoluteFill style={{ background: "#F7B98C" }}>
      <TeluguFont />
      <Stage>
        <Cam {...L.cam} />
        <Sky red={(L.red ?? 0) > 0.2} />
        <Lights />
        {L.world}
      </Stage>
      {L.red ? <AbsoluteFill style={{ background: `rgba(200,30,40,${L.red * 0.5})`, mixBlendMode: "multiply" }} /> : null}
      {L.dim ? <AbsoluteFill style={{ background: `rgba(10,12,30,${L.dim})` }} /> : null}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 56, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: "0.14em", color: "rgba(255,255,255,0.82)", textShadow: "0 1px 8px rgba(0,0,0,0.7)" }}>kathavithu</div>
      {L.over(P)}
    </AbsoluteFill>
  );
};
