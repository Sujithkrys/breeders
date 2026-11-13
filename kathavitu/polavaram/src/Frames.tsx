// Polavaram look-frame sheet: one still per beat of the approved script (frame k = beat k + 1), in the test shot's
// look. Maps on NASA Blue Marble, the site at real scale in its five stages, riverbed cutaways like the reference
// bridge video, and beat 9 taken from the finished gate test shot.
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { loadFonts } from "../../../src/utils";
import { Cutaway, CutMode } from "./cut";
import { MapScene, useMapAssets } from "./map";
import { Site, SiteMats, SpillwayWork, Stage, useSiteMats, Barge, FlowArrows, SPILL_C } from "./site";
import { Assets, Caption, foamTexture, Label, O, Output, PolavaramTest, Ready, useAssets } from "./Test";

loadFonts();
export type Shot =
  | { kind: "map"; mode: "intro" | "canals"; cam: number[]; u?: number }
  | { kind: "site"; stage: Stage; cam: number[]; work?: boolean; barge?: boolean; arrows?: "divert" | "breach" | "flood"; u?: number }
  | { kind: "cut"; mode: CutMode; cam: number[]; u?: number }
  | { kind: "test" };
// cam: [pos xyz, target xyz, fov, blur]
const SHOTS: { shot: Shot; label?: string; cap: React.ReactNode }[] = [
  { shot: { kind: "map", mode: "intro", cam: [9, 30, 27, -6, 0, -4, 40, 0] }, cap: <><O>Polavaram</O> dam ni ela kadutunnaru?</> },
  { shot: { kind: "site", stage: 0, barge: true, cam: [250, 48, -260, 120, 14, -400, 38, 0.3] }, label: "Godavari", cap: <>Paaruthunna neellalo dam <O>kattalem</O></> },
  { shot: { kind: "site", stage: 1, work: true, cam: [-830, 92, 250, -995, 42, 20, 40, 0.25] }, label: "Spillway", cap: <>Dheenne <O>spillway</O> antaaru</> },
  { shot: { kind: "site", stage: 2, arrows: "divert", cam: [-560, 3300, 2350, -560, 0, -60, 40, 0.02] }, label: "Cofferdams", cap: <>Godavari <O>spillway</O> lonchi vellindhi</> },
  { shot: { kind: "cut", mode: "seep", cam: [170, 45, 75, 40, -26, -5, 40, 0.4] }, label: "Isuka nela", cap: <>Kindha isuka lonchi <O>leak</O> avuthaayi</> },
  { shot: { kind: "cut", mode: "wall", cam: [72, 14, 72, 20, -14, 0, 40, 0.4] }, label: "Diaphragm Wall", cap: <>Ee godane <O>diaphragm wall</O> antaaru</> },
  { shot: { kind: "site", stage: 3, arrows: "breach", cam: [430, 240, -260, 105, 30, -660, 42, 0.1] }, label: "2020 Flood", cap: <><O>2020</O> varadallo paatha goda dhebbathindhi</> },
  { shot: { kind: "cut", mode: "dam", cam: [165, 75, 95, 34, 2, 0, 40, 0.4] }, label: "Earth & Rockfill Dam", cap: <>Pora meedha <O>pora</O></> },
  { shot: { kind: "test" }, cap: null },
  { shot: { kind: "map", mode: "canals", cam: [2.8, 74, 40, 2.7, 0, 1.5, 40, 0] }, label: "Canals", cap: <>Kudi kaaluva <O>Vijayawada</O> vaipu</> },
  { shot: { kind: "site", stage: 4, cam: [-560, 3300, 2350, -560, 0, -60, 40, 0.02] }, label: "Polavaram Dam", cap: <><O>90%</O> pani poorthayindhi</> },
  { shot: { kind: "site", stage: 4, cam: [380, 150, 760, -220, 40, -40, 44, 0.08] }, cap: <>Follow <O>kathavitu</O></> },
];
export const POL_FRAMES = SHOTS.length;

export const Rig: React.FC<{ cam: number[]; near: number; far: number; fog?: [number, number] }> = ({ cam, near, far, fog }) => {
  const { camera, gl, scene } = useThree(), c = camera as THREE.PerspectiveCamera;
  c.fov = cam[6]; c.near = near; c.far = far; c.position.set(cam[0], cam[1], cam[2]); c.lookAt(cam[3], cam[4], cam[5]); c.updateProjectionMatrix();
  useMemo(() => { gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 0.95; }, [gl]);
  scene.fog = fog ? new THREE.Fog("#C3D2DD", fog[0], fog[1]) : null;
  return null;
};
export const Sky: React.FC<{ a: Assets; flat?: boolean }> = ({ a, flat }) => {
  const { scene } = useThree();
  useMemo(() => { a.sky.mapping = THREE.EquirectangularReflectionMapping; }, [a]);
  scene.environment = a.sky; scene.environmentIntensity = flat ? 0.4 : 0.95; scene.background = flat ? new THREE.Color("#0E1A24") : a.sky;
  return null;
};
// sun high and from downstream-right of the target, shadow box sized to the scene
export const Sun: React.FC<{ at: number[]; span: number }> = ({ at, span }) => {
  const l = useMemo(() => {
    const d = new THREE.DirectionalLight("#FFF3E2", 2.6), sc = d.shadow.camera;
    d.castShadow = true; d.shadow.mapSize.set(2048, 2048); sc.left = -span; sc.right = span; sc.top = span; sc.bottom = -span; sc.near = 1; sc.far = span * 6;
    d.shadow.bias = -0.0004; d.shadow.normalBias = span / 600;
    return d;
  }, [span]);
  const dir = new THREE.Vector3(0.32, 0.82, 0.48).normalize().multiplyScalar(span * 2.5);
  l.position.set(at[3] + dir.x, at[4] + dir.y, at[5] + dir.z); l.target.position.set(at[3], at[4], at[5]); l.target.updateMatrixWorld();
  return <><primitive object={l} /><primitive object={l.target} /></>;
};

export const SiteShot: React.FC<{ a: Assets; shot: Extract<Shot, { kind: "site" }> }> = ({ a, shot }) => {
  const foam = useMemo(() => foamTexture(), []);
  const m: SiteMats = useSiteMats(a, foam);
  const close = !!(shot.work || shot.barge);
  return (
    <>
      <Sky a={a} />
      <Sun at={shot.cam} span={close ? 260 : 2600} />
      <hemisphereLight args={["#DCE8F2", "#8A7A62", 0.7]} />
      <Site stage={shot.stage} m={m} sand={a.sand} extra={<>
        {shot.work ? <SpillwayWork m={m} /> : null}
        {shot.barge ? <Barge p={[120, 12.6, -400]} ry={0.35} rz={0.04} /> : null}
        {shot.arrows === "divert" ? <FlowArrows y={25.5} size={70} shift={(shot.u ?? 0) * 3} pts={[[0, -1500], [-30, -1050], [-750, -1000], [SPILL_C, -420], [SPILL_C, -60]]} /> : null}
        {shot.arrows === "divert" ? <FlowArrows y={10.5} size={70} shift={(shot.u ?? 0) * 3} pts={[[SPILL_C, 220], [SPILL_C, 650], [-750, 1220], [-80, 1500]]} /> : null}
        {shot.arrows === "flood" ? <FlowArrows y={47} size={70} shift={(shot.u ?? 0) * 3} pts={[[0, -1500], [-30, -1050], [-750, -1000], [SPILL_C, -420], [SPILL_C, -60]]} /> : null}
        {shot.arrows === "flood" ? <FlowArrows y={10.5} size={70} shift={(shot.u ?? 0) * 3} pts={[[SPILL_C, 220], [SPILL_C, 650], [-750, 1220], [-80, 1500]]} /> : null}
        {shot.arrows === "breach" ? <FlowArrows y={41.5} size={30} every={1.8} color="#FFC07A" pts={[[110, -880], [110, -730]]} /> : null}
        {shot.arrows === "breach" ? <FlowArrows y={23.5} size={30} every={1.8} color="#FFC07A" pts={[[110, -570], [105, -440], [90, -300]]} /> : null}
      </>} />
      <Rig cam={shot.cam} near={1} far={30000} fog={[4500, 24000]} />
    </>
  );
};
export const CutShot: React.FC<{ a: Assets; shot: Extract<Shot, { kind: "cut" }> }> = ({ a, shot }) => (
  <>
    <Sky a={a} />
    <Sun at={shot.cam} span={140} />
    <hemisphereLight args={["#DCE8F2", "#8A7A62", 0.8]} />
    <Cutaway mode={shot.mode} t={a} u={shot.u ?? 1} />
    <Rig cam={shot.cam} near={0.5} far={6000} />
  </>
);
export type MapA = NonNullable<ReturnType<typeof useMapAssets>>;
export const MapShot: React.FC<{ a: Assets; shot: Extract<Shot, { kind: "map" }>; map: MapA | null }> = ({ a, shot, map }) => {
  return (
    <>
      <Sky a={a} flat />
      <ambientLight intensity={1.2} />
      {map ? <MapScene mode={shot.mode} a={map} u={shot.u ?? 1} /> : null}
      <Rig cam={shot.cam} near={0.1} far={2000} />
    </>
  );
};

export const PolavaramFrames: React.FC = () => {
  const f = useCurrentFrame(), { width, height } = useVideoConfig();
  const k = Math.min(f, SHOTS.length - 1), { shot, label, cap } = SHOTS[k];
  const { a, h } = useAssets();
  const map = useMapAssets();        // loaded out here so the capture waits for it (inside the canvas it raced the capture)
  // beat 9 is the test shot itself, held at 8.5 s (a shifted Sequence, so it runs at its own time)
  if (shot.kind === "test") return <><Sequence from={f - 255} layout="none"><PolavaramTest /></Sequence><Ready h={h} /></>;
  const cam = shot.cam, focus = Math.hypot(cam[0] - cam[3], cam[1] - cam[4], cam[2] - cam[5]);
  return (
    <AbsoluteFill style={{ background: "#AFC3D0" }}>
      {a ? (
        <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} style={{ position: "absolute", inset: 0 }}>
          {shot.kind === "site" ? <SiteShot a={a} shot={shot} /> : shot.kind === "cut" ? <CutShot a={a} shot={shot} /> : <MapShot a={a} shot={shot} map={map} />}
          <Output focus={focus} blur={cam[7]} ao={shot.kind !== "map"} />
          <Ready h={h} />
        </ThreeCanvas>
      ) : null}
      {label ? <Label s={1} a={0} b={9} text={label} /> : null}
      {cap ? <Caption s={1} a={0} b={9}>{cap}</Caption> : null}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 70, textAlign: "center", fontFamily: "Inter, Geist, sans-serif", fontWeight: 600, fontSize: 26, color: "rgba(255,255,255,0.75)" }}>kathavitu</div>
    </AbsoluteFill>
  );
};
