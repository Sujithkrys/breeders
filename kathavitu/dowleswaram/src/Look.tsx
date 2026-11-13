// Dowleswaram look sheet: one frame per key shot, at final quality, in the film's own layout (label, tags, caption).
// Each scene file exports its own looks (so they can be built in parallel); this file only lines them up and renders.
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, getInputProps, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFonts } from "../../../src/utils";
import { Caption, Label, Ready } from "../../polavaram/src/Test";
import { KOutput, useKalAssets } from "../../kaleshwaram/src/env";
import { Tags, useSteelAssets } from "../../steel/src/Frames";
import { Haze, KCam, NoHaze } from "../../kaleshwaram/src/Scenes";
import { DowLook, useDowTex } from "./kit";
import { SECTION_LOOKS } from "./scenes/Section";
import { WORKS_LOOKS } from "./scenes/Works";
import { HERO_LOOKS } from "./scenes/Hero";
import { DRAWING_LOOKS } from "./scenes/Drawing";
import { DEMO_LOOKS } from "./scenes/Demo";
import { QUARRY_LOOKS } from "./scenes/Quarry";
import { SITE_LOOKS } from "./scenes/Site";
import { BUILD_LOOKS, LAPSE_LOOKS, SEQ_LOOKS } from "./scenes/Build";
import { SLUICE_LOOKS } from "./scenes/sluice/SluiceBuild";
import { DIORAMA_LOOKS } from "./scenes/cut/Diorama";
import { MOTOR_LOOKS } from "../../motor/src/MotorLooks";
import { EXPLODED_LOOKS } from "../../motor/src/Exploded";
import { PHYSICS_LOOKS } from "../../motor/src/Physics";
import { DETAIL_LOOKS } from "../../motor/src/DetailTest";
import { BRIDGE_LOOKS } from "../../bridge/src/BridgeLooks";
import { FRACTURE_LOOKS } from "../../fracture/src/FractureLooks";
import { RIVER_LOOKS } from "./scenes/River";
import { DELTA_LOOKS } from "./scenes/Delta";

loadFonts();
// sheet v3 = film order (script v6). Ids not listed here go to the end; listed ids that don't exist yet are skipped.
export const ORDER = [
  // L1 hook
  "hook-aerial", "drawing-table",
  // L2 not a bridge
  "not-bridge",
  // L3 Cotton, 1847
  "drawing-lift", "river-1847", "survey-1847", "build-1",
  // L4 four arms
  "branches", "branches-walls",
  // L5 stone + gravel, gravity railway, 400 t/day
  "quarry-face", "quarry-blocks", "railway-wide", "railway", "railway-wheel",
  // L6 lime, 10,000
  "kiln-out", "kiln-cut", "crowd",
  // L7 dry season: enclose, drain, bale out
  "river-1848", "coffer-wide", "coffer-chain", "coffer-drain", "build-2",
  // L8 sand problem
  "cut-river", "wall-sinks",
  // L9 wells, front + rear walls
  "wells-ring", "build-3", "wells-rise", "build-4",
  // L10 sand between, stone on top, 19 ft
  "seep-stop", "exploded-apart", "build-6", "masons-crest",
  // L11-12 falling water digs; boulder bed sinks and fills
  "fall-digs", "boulder-bed", "boulder-fill", "hero-slope",
  // L13 floods, 1850 bank to bank
  "river-flood", "flood-hit", "build-7", "closing", "bank-to-bank",
  // L14 1852 complete, cost
  "build-8", "river-1852", "hero", "hero-sluices",
  // L15 famine district -> 6 lakh acres watered within 40 years
  "famine-1830s", "delta-canals",
  // L16 a hundred years plus; new barrage
  "hero-dusk", "today",
  // L17 end: built by hand on sand -> the delta made a rice bowl (last image)
  "drawing-end", "delta-wide",
];
// BRANCH_LOOKS (satellite-texture aerials) retired: "branches" and "branches-walls" now come from the River scenes
const ALL: DowLook[] = [...WORKS_LOOKS, ...SECTION_LOOKS, ...HERO_LOOKS, ...DRAWING_LOOKS, ...DEMO_LOOKS, ...QUARRY_LOOKS, ...SITE_LOOKS, ...BUILD_LOOKS, ...LAPSE_LOOKS, ...SEQ_LOOKS, ...SLUICE_LOOKS, ...DIORAMA_LOOKS, ...MOTOR_LOOKS, ...EXPLODED_LOOKS, ...PHYSICS_LOOKS, ...DETAIL_LOOKS, ...BRIDGE_LOOKS, ...FRACTURE_LOOKS, ...RIVER_LOOKS, ...DELTA_LOOKS];
// clean copies (no label, tags, caption, progress) for covers / thumbnails
ALL.push(...["crowd", "closing", "anicut-low", "hook-barrage", "seq-08", "wells-row"].map((id) => ALL.find((l) => l.id === id)).filter((l): l is DowLook => !!l)
  .map((l) => ({ ...l, id: "cv-" + l.id, label: undefined, tags: undefined, tagsFn: undefined, cap: undefined, progress: undefined, overlay: undefined })));
export const LOOKS: DowLook[] = [...ORDER.map((id) => ALL.find((l) => l.id === id)).filter((l): l is DowLook => !!l), ...ALL.filter((l) => !ORDER.includes(l.id))];
export const DOW_LOOKS = LOOKS.length;
const FONT = "Inter, Geist, sans-serif";

export const DowScene: React.FC<{ L: DowLook; cam: number[]; t: number; grade?: string }> = ({ L, cam, t, grade }) => {
  const { width, height } = useVideoConfig();
  const { a: sa, h: sh } = useSteelAssets(), { a: ka, h: kh } = useKalAssets();
  const dt = useDowTex();
  const kk = ka ? ((L.sky && ka[L.sky]) || ka) : null;
  const focus = Math.hypot(cam[0] - cam[3], cam[1] - cam[4], cam[2] - cam[5]);
  const S = L.Scene;
  return sa && ka && dt ? (
    <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} style={{ position: "absolute", inset: 0, filter: grade ?? "contrast(1.06) saturate(1.08)" }}>
      <S sa={sa} ka={kk!} dt={dt} cam={cam} t={t} L={L} />
      {L.haze ? <Haze near={L.haze[0]} far={L.haze[1]} color={L.hazeColor} /> : <NoHaze />}
      <KCam cam={cam} near={0.2} far={20000} />
      <KOutput focus={focus} blur={cam[7] ?? 0} ao glow={L.glow} />
      <Ready h={sh} /><Ready h={kh} />
    </ThreeCanvas>
  ) : null;
};

// build-progress tracker: a thin bar 1847 -> 1852 with the share of the anicut built, under the top label
export const Progress: React.FC<{ year: string; k: number }> = ({ year, k }) => (
  <div style={{ position: "absolute", left: 90, right: 90, top: 340, fontFamily: FONT, color: "#fff" }}>
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 30, fontWeight: 600, opacity: 0.85, textShadow: "0 2px 10px rgba(0,0,0,0.5)" }}>
      <span>1847</span><span style={{ color: "#FF5A1F", fontWeight: 800, opacity: 1 }}>{year}</span><span>1852</span>
    </div>
    <div style={{ marginTop: 12, height: 10, borderRadius: 5, background: "rgba(255,255,255,0.28)", overflow: "hidden" }}>
      <div style={{ width: `${Math.round(Math.max(0, Math.min(1, k)) * 100)}%`, height: "100%", background: "#FF5A1F", borderRadius: 5 }} />
    </div>
  </div>
);

// on-screen text uses a short hyphen, never the long em/en dash (user rule): applied to captions, labels and tags
export const dash = (s: string) => s.replace(/\s+[—–]\s+/g, " - ").replace(/[—–]/g, "-");
export const dashNode = (n: React.ReactNode): React.ReactNode =>
  typeof n === "string" ? dash(n)
    : Array.isArray(n) ? n.map((c, i) => <React.Fragment key={i}>{dashNode(c)}</React.Fragment>)
    : React.isValidElement(n) ? React.cloneElement(n as React.ReactElement<{ children?: React.ReactNode }>, undefined, dashNode((n as React.ReactElement<{ children?: React.ReactNode }>).props.children))
    : n;

// props: { only: [look indices per frame] } or { ids: ["wells", ...] }; t per frame via { ts: [...] }
export const DowLookComp: React.FC = () => {
  const f = useCurrentFrame(), { width, height } = useVideoConfig();
  const p = getInputProps() as { only?: number[]; ids?: string[]; ts?: number[]; dts?: number[] };   // dts: offsets added to each look's own t (motion audit)
  const idx = p.ids ? Math.max(0, LOOKS.findIndex((l) => l.id === p.ids![Math.min(f, p.ids!.length - 1)])) : p.only ? p.only[Math.min(f, p.only.length - 1)] : f;
  const L = LOOKS[Math.min(idx, LOOKS.length - 1)];
  const t = p.ts ? p.ts[Math.min(f, p.ts.length - 1)] : (L.t ?? 3) + (p.dts ? p.dts[Math.min(f, p.dts.length - 1)] : 0);
  return (
    <AbsoluteFill style={{ background: "#B9B3AC" }}>
      <DowScene L={L} cam={L.camFn ? L.camFn(t) : L.cam} t={t} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 58%, rgba(8,10,14,0.3) 100%)", pointerEvents: "none" }} />
      {L.tags || L.tagsFn ? <Tags cam={L.camFn ? L.camFn(t) : L.cam} tags={(L.tagsFn ? L.tagsFn(t) : L.tags!).map((g) => ({ ...g, t: dash(g.t) }))} site={null} w={width} h={height} label={!!L.label} /> : null}
      {L.label ? <Label s={1} a={0} b={9} text={dash(L.label)} /> : null}
      {L.cap ? <Caption s={1} a={0} b={9}>{dashNode(L.cap)}</Caption> : null}
      {L.progress ? <Progress {...L.progress} /> : null}
      {L.overlay ?? null}
      {L.id.startsWith("cv-") ? null : <div style={{ position: "absolute", left: 0, right: 0, bottom: 70, textAlign: "center", fontFamily: FONT, fontWeight: 600, fontSize: 26, color: "rgba(255,255,255,0.75)" }}>kathavitu</div>}
    </AbsoluteFill>
  );
};
