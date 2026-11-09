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

loadFonts();
// sheet v3 = film order (script v6). Ids not listed here go to the end; listed ids that don't exist yet are skipped.
export const ORDER = [
  // hook: lines 1-3
  "hook-aerial", "hook-crest", "drawing-table", "drawing-lift", "not-bridge", "survey-1847", "build-1",
  // line 4: four arms
  "branches", "branches-lanka", "branches-walls",
  // lines 5-7: stone, railway, lime, people
  "quarry-face", "quarry-blocks", "railway-wide", "railway", "railway-wheel", "kiln-out", "kiln-cut", "mortar", "crowd",
  // line 8: dry season, river turned aside
  "coffer-wide", "coffer-chain", "coffer-water", "build-2",
  // lines 9-11: sand, wells, sand locked in
  "cut-river", "wall-sinks", "wells-ring", "wells", "build-3", "wells-row", "wells-rise", "build-4", "seep-stop", "sand", "sand-close", "build-5",
  // line 12: the wall
  "exploded-apart", "exploded-labelled", "body", "build-6", "masons-crest",
  // lines 13-14: drop wall vs slope
  "drop-wall", "drop-scour", "slope-water", "slope-vs-drop", "hero-slope",
  // lines 15-16: floods, more stone
  "flood-hit", "flood-stones", "closing-throw", "talus", "build-7",
  // line 17: 1850
  "closing", "build-8", "bank-to-bank",
  // lines 18-20: complete, cost, 120 years, end
  "hero", "hero-sluices", "hero-dusk", "drawing-end",
];
const ALL: DowLook[] = [...BRANCH_LOOKS, ...WORKS_LOOKS, ...SECTION_LOOKS, ...HERO_LOOKS, ...DRAWING_LOOKS, ...DEMO_LOOKS, ...QUARRY_LOOKS, ...SITE_LOOKS, ...BUILD_LOOKS];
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
      {L.tags ? <Tags cam={L.cam} tags={L.tags} site={null} w={width} h={height} label={!!L.label} /> : null}
      {L.label ? <Label s={1} a={0} b={9} text={L.label} /> : null}
      {L.cap ? <Caption s={1} a={0} b={9}>{L.cap}</Caption> : null}
      {L.progress ? <Progress {...L.progress} /> : null}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 70, textAlign: "center", fontFamily: FONT, fontWeight: 600, fontSize: 26, color: "rgba(255,255,255,0.75)" }}>kathavitu</div>
    </AbsoluteFill>
  );
};
