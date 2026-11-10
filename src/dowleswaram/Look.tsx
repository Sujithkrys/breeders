// Dowleswaram look sheet: one frame per key shot, at final quality, in the film's own layout (label, tags, caption).
// Each scene file exports its own looks (so they can be built in parallel); this file only lines them up and renders.
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, getInputProps, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFonts } from "../utils";
import { Caption, Label, Ready } from "../polavaram/Test";
import { KOutput, useKalAssets } from "../kaleshwaram/env";
import { Tags, useSteelAssets } from "../steel/Frames";
import { Haze, KCam, NoHaze } from "../kaleshwaram/Scenes";
import { DowLook, useDowTex } from "./kit";
import { BRANCH_LOOKS } from "./scenes/Branches";
import { SECTION_LOOKS } from "./scenes/Section";
import { WORKS_LOOKS } from "./scenes/Works";
import { HERO_LOOKS } from "./scenes/Hero";
import { DRAWING_LOOKS } from "./scenes/Drawing";
import { DEMO_LOOKS } from "./scenes/Demo";
import { QUARRY_LOOKS } from "./scenes/Quarry";
import { SITE_LOOKS } from "./scenes/Site";
import { BUILD_LOOKS } from "./scenes/Build";
import { RIVER_LOOKS } from "./scenes/River";

loadFonts();
// sheet v3 = film order (script v6). Ids not listed here go to the end; listed ids that don't exist yet are skipped.
export const ORDER = [
  // L1-3 hook, not a bridge, 1847 plan, the empty river
  "hook-aerial", "drawing-table", "not-bridge", "drawing-lift", "river-1847", "survey-1847", "build-1",
  // L4 four arms
  "branches", "branches-walls",
  // L5-7 stone + gravel, gravity railway, lime, people (1847)
  "quarry-face", "quarry-blocks", "railway-wide", "railway", "railway-wheel", "kiln-out", "kiln-cut", "crowd",
  // L8 dry season, bunds (1847)
  "coffer-wide", "coffer-chain", "build-2",
  // L9 sand, the problem
  "cut-river", "wall-sinks",
  // L10 wells (1847) -> walls on them (1848)
  "wells-ring", "build-3", "wells-row", "river-1848", "wells-rise", "build-4",
  // L11 sand between the walls (1848), the anicut, 19 ft crest (1849)
  "seep-stop", "sand", "build-5", "river-1849", "exploded-apart", "body", "build-6", "masons-crest",
  // L12-13 falling water digs; boulder bed below the slope sinks and fills the hole
  "fall-digs", "boulder-bed", "boulder-fill", "hero-slope",
  // L14-15 floods; Orr carries on (1850)
  "river-flood", "flood-hit", "build-7",
  // L16 1850 bank to bank
  "river-1850", "closing-throw", "closing", "bank-to-bank",
  // L17 1852 complete, cost
  "build-8", "river-1852", "hero", "hero-sluices",
  // L18 the river kept digging: 5 lakh tons in 20 years (after 1852)
  "talus",
  // L19-20 more than a hundred years; new barrage; end
  "hero-dusk", "today", "drawing-end",
];
const ALL: DowLook[] = [...BRANCH_LOOKS, ...WORKS_LOOKS, ...SECTION_LOOKS, ...HERO_LOOKS, ...DRAWING_LOOKS, ...DEMO_LOOKS, ...QUARRY_LOOKS, ...SITE_LOOKS, ...BUILD_LOOKS, ...RIVER_LOOKS];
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
const Progress: React.FC<{ year: string; k: number }> = ({ year, k }) => (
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
const dash = (s: string) => s.replace(/\s+[—–]\s+/g, " - ").replace(/[—–]/g, "-");
const dashNode = (n: React.ReactNode): React.ReactNode =>
  typeof n === "string" ? dash(n)
    : Array.isArray(n) ? n.map((c, i) => <React.Fragment key={i}>{dashNode(c)}</React.Fragment>)
    : React.isValidElement(n) ? React.cloneElement(n as React.ReactElement<{ children?: React.ReactNode }>, undefined, dashNode((n as React.ReactElement<{ children?: React.ReactNode }>).props.children))
    : n;

// props: { only: [look indices per frame] } or { ids: ["wells", ...] }; t per frame via { ts: [...] }
export const DowLookComp: React.FC = () => {
  const f = useCurrentFrame(), { width, height } = useVideoConfig();
  const p = getInputProps() as { only?: number[]; ids?: string[]; ts?: number[] };
  const idx = p.ids ? Math.max(0, LOOKS.findIndex((l) => l.id === p.ids![Math.min(f, p.ids!.length - 1)])) : p.only ? p.only[Math.min(f, p.only.length - 1)] : f;
  const L = LOOKS[Math.min(idx, LOOKS.length - 1)];
  const t = p.ts ? p.ts[Math.min(f, p.ts.length - 1)] : L.t ?? 3;
  return (
    <AbsoluteFill style={{ background: "#B9B3AC" }}>
      <DowScene L={L} cam={L.cam} t={t} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 58%, rgba(8,10,14,0.3) 100%)", pointerEvents: "none" }} />
      {L.tags ? <Tags cam={L.cam} tags={L.tags.map((g) => ({ ...g, t: dash(g.t) }))} site={null} w={width} h={height} label={!!L.label} /> : null}
      {L.label ? <Label s={1} a={0} b={9} text={dash(L.label)} /> : null}
      {L.cap ? <Caption s={1} a={0} b={9}>{dashNode(L.cap)}</Caption> : null}
      {L.progress ? <Progress {...L.progress} /> : null}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 70, textAlign: "center", fontFamily: FONT, fontWeight: 600, fontSize: 26, color: "rgba(255,255,255,0.75)" }}>kathavitu</div>
    </AbsoluteFill>
  );
};
