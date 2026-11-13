// Look frames for the Tower film: one still per key moment (frame index = shot), to agree the set, the seating, the
// plaques, the light and the overlays before animating.
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { TeluguFont } from "../../../src/cyclone/ui";
import { ORANGE, SANS, TE } from "../../../src/cyclone2/overlay";
import { CamCfg, V3 } from "../../../src/cyclone2/stage";
import { loadFonts } from "../../../src/utils";
import { LAST, seatPos, tierY, tierZ, Tower, TowerCanvas, useTowerAssets } from "./Tower";

loadFonts();
const toon = (c: string) => new THREE.MeshToonMaterial({ color: c });

// the Constitution, open on a low stand in front of the summit desk
export const Book: React.FC<{ at: V3 }> = ({ at }) => {
  const m = useMemo(() => ({ cover: toon("#5B2A1E"), page: toon("#F4ECD8"), stand: toon("#5A3A26") }), []);
  return (
    <group position={at}>
      <mesh position={[0, 0.35, 0]} material={m.stand}><cylinderGeometry args={[0.05, 0.09, 0.7, 10]} /></mesh>
      <group position={[0, 0.74, 0]} rotation={[-0.55, 0, 0]}>
        <mesh position={[-0.17, 0, 0]} rotation={[0, 0.12, 0]} material={m.cover}><boxGeometry args={[0.34, 0.46, 0.02]} /></mesh>
        <mesh position={[0.17, 0, 0]} rotation={[0, -0.12, 0]} material={m.cover}><boxGeometry args={[0.34, 0.46, 0.02]} /></mesh>
        <mesh position={[-0.16, 0, 0.02]} rotation={[0, 0.12, 0]} material={m.page}><boxGeometry args={[0.31, 0.43, 0.03]} /></mesh>
        <mesh position={[0.16, 0, 0.02]} rotation={[0, -0.12, 0]} material={m.page}><boxGeometry args={[0.31, 0.43, 0.03]} /></mesh>
      </group>
    </group>
  );
};

// three jets in formation streaking past, contrails behind
const Jets: React.FC<{ at: V3 }> = ({ at }) => {
  const m = useMemo(() => ({ body: toon("#8E98A8"), dark: toon("#5E6878"), trail: new THREE.MeshBasicMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.55, toneMapped: false }) }), []);
  const one = (p: V3, k: number) => (
    <group key={k} position={p} rotation={[0, 0, 0.12]}>
      <mesh rotation={[0, 0, -Math.PI / 2]} material={m.body}><coneGeometry args={[0.32, 2.6, 12]} /></mesh>
      <mesh position={[-0.2, 0, 0]} material={m.dark}><boxGeometry args={[0.9, 0.06, 2.2]} /></mesh>
      <mesh position={[-1.05, 0.35, 0]} material={m.dark}><boxGeometry args={[0.5, 0.6, 0.06]} /></mesh>
      <mesh ref={(o) => { if (o) o.layers.set(1); }} position={[-6.5, 0, 0]} material={m.trail}><boxGeometry args={[10, 0.14, 0.14]} /></mesh>
    </group>
  );
  return <group position={at}>{[[0, 0, 0], [-2.4, -0.7, 1.4], [-2.4, -0.7, -1.4]].map((p, k) => one(p as V3, k))}</group>;
};

// the foundation: thousands of small warm lights on the ground in front of the tower, one for every voter
const Voters: React.FC = () => {
  const mesh = useMemo(() => {
    const n = 4200, g = new THREE.SphereGeometry(0.022, 6, 4), mat = new THREE.MeshBasicMaterial({ color: "#FFD38A", toneMapped: false });
    const im = new THREE.InstancedMesh(g, mat, n), o = new THREE.Object3D();
    let s = 7;
    const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let k = 0; k < n; k++) {
      const x = (r() - 0.5) * 40, z = tierZ(LAST) + 2.2 + Math.pow(r(), 0.8) * 10;
      o.position.set(x, 0.05 + r() * 0.04, z); o.scale.setScalar(0.6 + r() * 0.8); o.updateMatrix(); im.setMatrixAt(k, o.matrix);
    }
    im.layers.set(1); return im;
  }, []);
  // dark ground the lights sit on
  return <><mesh rotation-x={-Math.PI / 2} position={[0, 0.01, tierZ(LAST) + 12]}><planeGeometry args={[80, 30]} /><meshToonMaterial color="#2A231E" /></mesh><primitive object={mesh} /></>;
};

type Shot = { c: CamCfg; extra?: React.ReactNode; count?: string; title?: React.ReactNode };
const top = tierY(0), P0 = seatPos(0, 0);
const SHOTS: Shot[] = [
  { c: { pos: [0, 6.0, 31], target: [0, 4.4, 0], fov: 40 }, count: "25",
    title: <div style={{ fontFamily: TE, fontWeight: 800, fontSize: 84, lineHeight: 1.25, color: "#fff", textShadow: "0 6px 30px rgba(0,0,0,0.5)" }}>మన దేశాన్ని<br />నడిపిస్తున్నది ఎవరు?</div> },
  { c: { pos: [0.7, top + 1.15, tierZ(0) + 3.0], target: [0, top + 0.85, P0[2]], fov: 36 }, count: "01" },
  { c: { pos: [0, tierY(1) + 1.2, tierZ(1) + 3.9], target: [0, tierY(1) + 0.85, tierZ(1) - 0.4], fov: 36 }, count: "03" },
  { c: { pos: [-1.8, tierY(3) + 1.4, tierZ(3) + 6.2], target: [0.4, tierY(3) + 0.85, tierZ(3) - 0.4], fov: 40 }, count: "06" },
  { c: { pos: [2.8, tierY(5) + 1.3, tierZ(5) + 5.6], target: [0.2, tierY(5) + 1.3, tierZ(5) - 0.4], fov: 44 }, count: "16", extra: <Jets at={[1.5, tierY(5) + 4.0, tierZ(5) + 0.6]} /> },
  { c: { pos: [0, 2.2, tierZ(LAST) + 15], target: [0, 3.8, 0], fov: 48 }, extra: <Voters />,
    title: <div style={{ fontFamily: TE, fontWeight: 800, fontSize: 110, color: "#fff", textShadow: "0 6px 30px rgba(0,0,0,0.5)" }}>మన ఓటు.</div> },
  // 6: the summit, wider, to show the President's canopy; 7: a minister close-up to compare cut-outs with the reference
  { c: { pos: [2.2, top + 1.9, tierZ(0) + 6.2], target: [0, top + 1.5, P0[2]], fov: 40 }, count: "01" },
  { c: { pos: [seatPos(3, 0)[0] + 0.15, tierY(3) + 1.05, tierZ(3) + 2.3], target: [seatPos(3, 0)[0], tierY(3) + 0.85, tierZ(3) - 0.4], fov: 34 }, count: "06" },
];
export const POWER_LOOK = { frames: SHOTS.length };

const Counter: React.FC<{ n: string }> = ({ n }) => (
  <div style={{ position: "absolute", top: 70, right: 60, fontFamily: "'Geist Mono', monospace", fontWeight: 700, fontSize: 40, color: "#fff", letterSpacing: 2, textShadow: "0 2px 12px rgba(0,0,0,0.5)" }}>
    <span style={{ color: ORANGE }}>{n}</span>{n === "25" ? "" : " / 25"}
  </div>
);

export const PowerLook: React.FC = () => {
  const f = Math.min(useCurrentFrame(), SHOTS.length - 1), sh = SHOTS[f], { a, h } = useTowerAssets();
  return (
    <AbsoluteFill style={{ background: "#141A30" }}>
      <TeluguFont />
      {a ? <TowerCanvas c={sh.c} h={h}><Tower a={a} t={1.3 + f} extra={sh.extra} /></TowerCanvas> : null}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,10,20,0.45) 0%, rgba(8,10,20,0) 20%, rgba(8,10,20,0) 75%, rgba(8,10,20,0.5) 100%)" }} />
      {sh.count ? <Counter n={sh.count} /> : null}
      {sh.title ? <div style={{ position: "absolute", left: 0, right: 0, top: f === 0 ? 210 : 1500, textAlign: "center" }}>{sh.title}</div> : null}
      <div style={{ position: "absolute", left: 60, top: 76, fontFamily: SANS, fontWeight: 700, fontSize: 30, color: "rgba(255,255,255,0.85)" }}>kathavitu</div>
    </AbsoluteFill>
  );
};
