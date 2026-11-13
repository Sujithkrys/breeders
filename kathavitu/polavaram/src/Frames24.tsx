// Polavaram 24-frame sheet: two frames per beat of the final script (VO v5), the premium pass. Real Polavaram ground
// (Copernicus DEM + Sentinel-2 cloudless 2016) for the aerials, dense close-ups for every construction step, the
// riverbed cutaways, the gate test shot and the maps. kathavitu is painted on two machines only (frames 3 and 13).
import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { loadFonts } from "../../../src/utils";
import { Close, CloseKind } from "./close";
import { CutMode } from "./cut";
import { CutShot, MapShot, Rig, SiteShot, Sky, Sun } from "./Frames";
import { useMapAssets } from "./map";
import { RealA, RealGround, RealWater, Tag, toLocal, useRealAssets, levelY } from "./realsite";
import { Stage } from "./site";
import { Assets, Caption, Flow, foamTexture, Gate, Hoist, Label, O, Output, PolavaramTest, Ready, Structure, useAssets, useMats } from "./Test";
import { FlowArrows } from "./site";
import { Crane } from "./vehicles";
import { PolCanals, PolMap, PolStatus } from "./polmap";

loadFonts();
export type Shot =
  | { kind: "map"; mode: "intro" | "canals"; cam: number[]; u?: number }
  | { kind: "real"; cam: number[]; water?: boolean; golden?: boolean; tag?: boolean }
  | { kind: "site"; stage: Stage; cam: number[]; arrows?: "divert" | "breach" | "flood"; u?: number }
  | { kind: "cut"; mode: CutMode; cam: number[]; u?: number }
  | { kind: "close"; what: CloseKind; cam: number[]; u?: number }
  | { kind: "gatelift"; cam: number[]; u?: number }
  | { kind: "spillflow"; cam: number[]; u?: number }
  | { kind: "hero"; cam: number[]; u?: number }
  | { kind: "test"; at: number }
  | { kind: "pm"; which: "mapA" | "map" | "canals" | "status" };
// cam: [pos xyz, target xyz, fov, blur]
export const F: { shot: Shot; label?: string; cap?: React.ReactNode }[] = [
  { shot: { kind: "pm", which: "mapA" }, cap: <><O>Polavaram</O> dam ni, intha pedda Godavari meedha</> },
  { shot: { kind: "pm", which: "map" }, cap: <>ela <O>kadutunnaro</O>, eppudaina aalochinchaaraa?</> },
  { shot: { kind: "close", what: "ghost", cam: [60, 170, 560, 0, 0, -60, 40, 0.1] }, label: "Godavari", cap: <>Paaruthunna neellalo dam kattadam <O>saadhyam kaadhu</O></> },
  { shot: { kind: "close", what: "ghostRed", cam: [-40, 120, 420, 0, 0, -40, 40, 0.1] }, cap: <>Andhuke mundhuga, <O>nadhine</O> pakkaki thippaali</> },
  { shot: { kind: "close", what: "dig", cam: [30, 12, 34, -4, 3, 0, 40, 0.6] }, label: "Spillway Channel", cap: <>Nadhi pakkana <O>podi nela</O> meedha</> },
  { shot: { kind: "gatelift", cam: [10, 22, 60, 0, 24, 2, 44, 0.4] }, label: "Radial Gate", cap: <><O>48</O> gates</> },
  { shot: { kind: "close", what: "piers", cam: [36, 14, 44, 0, 8, 0, 42, 0.6] }, label: "Spillway Piers", cap: <>Oka pedda <O>concrete</O> nirmaanam kattaaru</> },
  { shot: { kind: "site", stage: 2, cam: [-1050, 120, 420, -1050, 40, 0, 45, 0.05] }, label: "Spillway", cap: <>Dheenne <O>spillway</O> antaaru</> },
  { shot: { kind: "close", what: "coffer2", cam: [95, 70, 170, 0, 2, 0, 42, 0.2] }, label: "Cofferdam", cap: <>Nadhiki addanga rendu <O>cofferdams</O> vesaaru</> },
  { shot: { kind: "spillflow", cam: [30, 40, -70, 0, 2, 22, 44, 0.3] }, label: "Spillway", cap: <>Godavari <O>spillway</O> lonchi vellindhi</> },
  { shot: { kind: "close", what: "bed", cam: [10, 6, 30, 0, 2, 0, 40, 0.5] }, label: "Dry Riverbed", cap: <>Madhyalo nadhi nela <O>bayatapadindhi</O></> },
  { shot: { kind: "cut", mode: "seep", cam: [170, 45, 75, 40, -26, -5, 40, 0.4] }, label: "Sand Layers", cap: <>Kindha isuka lonchi <O>leak</O> avuthaayi</> },
  { shot: { kind: "close", what: "cutter", cam: [22, 10, 26, 0, 8, 0, 42, 0.6] }, label: "Trench Cutter", cap: <>Andhuke nela lopale oka <O>goda</O> kattaaru</> },
  { shot: { kind: "close", what: "trench", cam: [10, 2, 30, 0, -2, -3, 42, 0.2] }, label: "Trench Cutter", cap: <>Raayi varaku <O>gunta</O> thavvuthundhi</> },
  { shot: { kind: "cut", mode: "done", cam: [72, 32, 84, 0, -20, 0, 44, 0.4] }, label: "Diaphragm Wall", cap: <>Ee godane <O>diaphragm wall</O> antaaru</> },
  { shot: { kind: "close", what: "flood", cam: [118, 10, 22, 30, -3, -6, 44, 0.3] }, label: "2020 Flood", cap: <><O>2020</O> varadallo</> },
  { shot: { kind: "close", what: "breach", cam: [44, 34, 128, 0, 4, -6, 40, 0.3] }, label: "Cofferdam Breach", cap: <>Pai cofferdam <O>kottukupoyindhi</O></> },
  { shot: { kind: "cut", mode: "crack", cam: [8, 4, 80, 0, -24, 0, 42, 0.4] }, label: "New Wall", cap: <><O>Kotha</O> goda malli kattaalsi vachindhi</> },
  { shot: { kind: "cut", mode: "dam", cam: [165, 75, 95, 34, 2, 0, 40, 0.4] }, label: "Earth & Rockfill Dam", cap: <>Madhyalo <O>matti</O>, chuttu isuka, bayata raallu</> },
  { shot: { kind: "close", what: "roller", cam: [-12, 7.5, 44, -3, -1.2, 0, 38, 0.25] }, label: "Compaction", cap: <>Pora meedha <O>pora</O></> },
  { shot: { kind: "test", at: 60 } },
  { shot: { kind: "test", at: 255 } },
  { shot: { kind: "site", stage: 4, arrows: "flood", cam: [-560, 3300, 2350, -560, 0, -60, 40, 0.02] }, label: "Spillway", cap: <>Dam ni <O>thaakakunda</O>, spillway lonchi bayataki</> },
  { shot: { kind: "pm", which: "canals" }, cap: <>Kudi kaaluva <O>Vijayawada</O> vaipu, edama kaaluva <O>Visakhapatnam</O> vaipu</> },
  { shot: { kind: "pm", which: "status" }, cap: <><O>2027</O> lo poorthi cheyaalani target</> },
  { shot: { kind: "hero", cam: [95, 46, 120, -40, 8, -10, 42, 0.15] }, label: "Polavaram Spillway", cap: <>Follow <O>kathavitu</O></> },
];
export const POL_F24 = F.length;

export const RealShot: React.FC<{ a: Assets; r: RealA; shot: Extract<Shot, { kind: "real" }> }> = ({ a, r, shot }) => {
  const golden = !!shot.golden;
  return (
    <>
      <Sky a={a} />
      <GoldenSun on={golden} at={shot.cam} />
      <hemisphereLight args={["#DCE8F2", "#8A7A62", golden ? 0.35 : 0.6]} />
      <RealGround a={r} warm={golden ? 1 : 0} />
      {shot.water ? <RealWater a={r} asl={45.72} zMax={-2300} tex={a.water} /> : null}
      {shot.tag ? <Tag text="Polavaram" p={toLocal(r, 81.652, 17.276).setY(levelY(r, 40))} h={300} /> : null}
      <Rig cam={shot.cam} near={5} far={60000} fog={[22000, 70000]} />
    </>
  );
};
// a warm low sun for the golden-hour frame, the usual sun otherwise
const GoldenSun: React.FC<{ on: boolean; at: number[] }> = ({ on, at }) => {
  const l = useMemo(() => { const d = new THREE.DirectionalLight(on ? "#FFC58A" : "#FFF3E2", on ? 3.2 : 2.6); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); const sc = d.shadow.camera; sc.left = -7000; sc.right = 7000; sc.top = 7000; sc.bottom = -7000; sc.near = 1; sc.far = 40000; d.shadow.bias = -0.0005; d.shadow.normalBias = 10; return d; }, [on]);
  const dir = on ? new THREE.Vector3(0.75, 0.32, 0.55).normalize() : new THREE.Vector3(0.32, 0.82, 0.48).normalize();
  l.position.set(at[3] + dir.x * 15000, at[4] + dir.y * 15000, at[5] + dir.z * 15000); l.target.position.set(at[3], at[4], at[5]); l.target.updateMatrixWorld();
  return <><primitive object={l} /><primitive object={l.target} /></>;
};
export const CloseShot: React.FC<{ a: Assets; shot: Extract<Shot, { kind: "close" }> }> = ({ a, shot }) => {
  const foam = useMemo(() => foamTexture(), []);
  return (
    <>
      <Sky a={a} />
      <Sun at={shot.cam} span={90} />
      <hemisphereLight args={["#DCE8F2", "#8A7A62", 0.7]} />
      <Close kind={shot.what} t={a} foam={foam} u={shot.u ?? 1} />
      <Rig cam={shot.cam} near={0.2} far={8000} fog={[600, 4000]} />
    </>
  );
};
// a crawler crane on the road deck lowering the middle bay's radial gate between finished piers
export const GateLift: React.FC<{ a: Assets; shot: Extract<Shot, { kind: "gatelift" }> }> = ({ a, shot }) => {
  const m = useMats(a);
  return (
    <>
      <Sky a={a} />
      <Sun at={shot.cam} span={70} />
      <hemisphereLight args={["#DCE8F2", "#8A7A62", 0.8]} />
      <Structure m={m} />
      {[-20, 20].map((x) => <Gate key={x} m={m} x={x} phi={0} />)}
      {[-20, 20].map((x) => [-1, 1].map((sx) => <Hoist key={`${x}${sx}`} m={m} x={x + sx * 7} phi={0} />))}
      <group position={[0, 9 - 7 * (shot.u ?? 0), 0]}><Gate m={m} x={0} phi={0} /></group>
      <Crane p={[0, 25.2, 10.4]} ry={Math.PI} boomLen={30} boomAng={1.2} hook={9.5} />
      <Rig cam={shot.cam} near={0.3} far={8000} fog={[400, 3000]} />
    </>
  );
};

// the cyclone-style map scenes, by name
export const PmShot: React.FC<{ which: "mapA" | "map" | "canals" | "status"; u: number; t: number }> = ({ which, u, t }) =>
  which === "mapA" ? <PolMap u={u * 0.45} t={t} /> : which === "map" ? <PolMap u={0.45 + u * 0.55} t={t} /> : which === "canals" ? <PolCanals u={u} t={t} /> : <PolStatus u={u} t={t} />;
// the spillway at work, from above the reservoir: the current runs into all three open bays and pours down the face
export const SpillFlow: React.FC<{ a: Assets; shot: Extract<Shot, { kind: "spillflow" }> }> = ({ a, shot }) => {
  const m = useMats(a), u = shot.u ?? 0.5;
  return (
    <>
      <Sky a={a} />
      <Sun at={shot.cam} span={80} />
      <hemisphereLight args={["#DCE8F2", "#8A7A62", 0.8]} />
      <Structure m={m} />
      {[-20, 0, 20].map((x) => <Gate key={x} m={m} x={x} phi={(14 * Math.PI) / 180} />)}
      {[-20, 0, 20].map((x) => [-1, 1].map((sx) => <Hoist key={`${x}${sx}`} m={m} x={x + sx * 7} phi={(14 * Math.PI) / 180} />))}
      {[-20, 0, 20].map((x) => <group key={x} position={[x, 0, 0]}><Flow m={m} a={a} s={9 + u * 4} /></group>)}
      {[-20, 0, 20].map((x) => <FlowArrows key={x} y={14.5} size={3.4} every={2.2} shift={u * 4} pts={[[x, -110], [x, -14]]} />)}
      <Rig cam={shot.cam} near={0.3} far={8000} fog={[400, 3000]} />
    </>
  );
};
// the closing reveal: the detailed spillway bay repeated into a long row of radial gates, the reservoir held behind,
// water pouring through every third bay, the camera gliding along the row
const HERO_N = 7;
export const SpillHero: React.FC<{ a: Assets; shot: Extract<Shot, { kind: "hero" }> }> = ({ a, shot }) => {
  const m = useMats(a), u = shot.u ?? 0.5, open = (14 * Math.PI) / 180;
  const groups = Array.from({ length: HERO_N }, (_, k) => (k - (HERO_N - 1) / 2) * 60);
  return (
    <>
      <Sky a={a} />
      <Sun at={shot.cam} span={260} />
      <hemisphereLight args={["#DCE8F2", "#8A7A62", 0.8]} />
      {groups.map((gx, gi) => (
        <group key={gx} position={[gx, 0, 0]}>
          <Structure m={m} bare />
          {[-20, 0, 20].map((x, bi) => { const isOpen = (gi * 3 + bi) % 3 === 1; return (
            <React.Fragment key={x}>
              <Gate m={m} x={x} phi={isOpen ? open : 0} />
              {[-1, 1].map((sx) => <Hoist key={sx} m={m} x={x + sx * 7} phi={isOpen ? open : 0} />)}
              {isOpen ? <group position={[x, 0, 0]}><Flow m={m} a={a} s={9 + u * 4} /></group> : null}
            </React.Fragment>
          ); })}
        </group>
      ))}
      <mesh position={[0, 14, -1500]} rotation={[-Math.PI / 2, 0, 0]} material={m.lake}><planeGeometry args={[6000, 2998]} /></mesh>
      <mesh position={[0, -23.2, 1200]} rotation={[-Math.PI / 2, 0, 0]} material={m.pool}><planeGeometry args={[6000, 2400]} /></mesh>
      <Rig cam={shot.cam} near={0.5} far={9000} fog={[700, 5000]} />
    </>
  );
};
export const PolavaramFrames24: React.FC = () => {
  const f = useCurrentFrame(), { width, height } = useVideoConfig();
  const k = Math.min(f, F.length - 1), { shot, label, cap } = F[k];
  const { a, h } = useAssets();
  const map = useMapAssets();
  const real = useRealAssets(true);       // always loaded: in a sequence render the page lives across frames
  if (shot.kind === "test") return <><Sequence from={f - shot.at} layout="none"><PolavaramTest /></Sequence><Ready h={h} /></>;
  if (shot.kind === "pm") return <AbsoluteFill><PmShot which={shot.which} u={0.8} t={2} />{cap ? <Caption s={1} a={0} b={9}>{cap}</Caption> : null}<Ready h={h} /></AbsoluteFill>;
  const cam = shot.cam, focus = Math.hypot(cam[0] - cam[3], cam[1] - cam[4], cam[2] - cam[5]);
  return (
    <AbsoluteFill style={{ background: "#AFC3D0" }}>
      {a ? (
        <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} style={{ position: "absolute", inset: 0 }}>
          {shot.kind === "site" ? <SiteShot a={a} shot={shot} />
            : shot.kind === "cut" ? <CutShot a={a} shot={shot} />
            : shot.kind === "map" ? <MapShot a={a} shot={shot} map={map} />
            : shot.kind === "close" ? <CloseShot a={a} shot={shot} />
            : shot.kind === "gatelift" ? <GateLift a={a} shot={shot} />
            : shot.kind === "spillflow" ? <SpillFlow a={a} shot={shot} />
            : shot.kind === "hero" ? <SpillHero a={a} shot={shot} />
            : real ? <RealShot a={a} r={real} shot={shot} /> : null}
          <Output focus={focus} blur={cam[7]} ao={shot.kind !== "map"} />
          <Ready h={h} />
        </ThreeCanvas>
      ) : null}
      {/* a soft grade: gentle vignette so every frame sits in the same light */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(10,14,18,0.28) 100%)", pointerEvents: "none" }} />
      {label ? <Label s={1} a={0} b={9} text={label} /> : null}
      {cap ? <Caption s={1} a={0} b={9}>{cap}</Caption> : null}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 70, textAlign: "center", fontFamily: "Inter, Geist, sans-serif", fontWeight: 600, fontSize: 26, color: "rgba(255,255,255,0.75)" }}>kathavitu</div>
    </AbsoluteFill>
  );
};
