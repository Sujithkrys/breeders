// The lime-mortar pit: burnt lime, sand and water turned together with mamoties in a shallow pit ringed by a trodden
// earth bund, and a mason lifting a basket of the thick mortar to carry to the wall (chunam: "the excellence of the
// mortar made from the hydraulic lime of the neighbourhood" - Committee, Jan 1849). Pit size, mix and tools are
// illustrative.
import React, { useMemo } from "react";
import * as THREE from "three";
import { Plume } from "../../../../steel/src/life";
import { rnd } from "../../../../steel/src/kit";
import { KalLight } from "../../../../kaleshwaram/src/env";
import { SceneProps } from "../../kit";
import { Labourer } from "../../people";
import { Rocks, pilePts, rockGeoSmooth } from "../works/common";
import { P3, cycU, liftPoint, phaseFor, toWorld, useQMats } from "./common";
import { KilnBody, useKilnMats } from "./Kiln";

const PR = 1.05;       // pit radius
const LIFT_Y = 0.12;   // the paste's mean level above the ground (the bund holds it)
export const MORTAR_CAM_AZ = -0.4;   // the camera's bearing from the pit (used to place the men facing it)
const FAR = MORTAR_CAM_AZ + Math.PI;
const DIGGERS = [{ a: FAR + 0.38, seed: 51, u: 0.5 }, { a: FAR - 0.38, seed: 52, u: 0.03 }];

// the paste: thick and lumpy, ploughed into ridges by the strokes, heaped where each blade drags it, with clots
function mortarH(x: number, z: number) {
  let h = 0.018 * Math.sin(x * 9.1 + z * 3.3) * Math.cos(z * 8.3 - x * 2.1) + 0.012 * Math.sin(x * 23 + z * 19) * Math.cos(x * 17 - z * 7);
  h += 0.02 * Math.pow(Math.abs(Math.sin(x * 13.7 + Math.sin(z * 5.1) * 2) * Math.sin(z * 12.9 + Math.cos(x * 4.3) * 2)), 3);   // clots
  h += 0.024 * Math.pow(Math.abs(Math.sin(Math.hypot(x, z) * 21 + Math.atan2(x, z) * 3 + Math.sin(x * 2.3) * 1.5)), 1.6);   // turned-over furrows
  for (const d of DIGGERS) {
    const dx = Math.sin(d.a), dz = Math.cos(d.a), along = x * dx + z * dz, across = -x * dz + z * dx;
    const w = Math.exp(-Math.pow(across / 0.4, 2));
    h += 0.045 * w * Math.pow(Math.abs(Math.sin(along * 17 + d.a)), 1.5) * Math.exp(-Math.pow((along - 0.3) / 0.5, 2));   // stroke ridges
    h += 0.09 * Math.exp(-Math.pow(across / 0.2, 2) - Math.pow((along - 0.42) / 0.13, 2));                                  // the heap a blade drags
    h -= 0.04 * Math.exp(-Math.pow(across / 0.13, 2) - Math.pow((along - 0.6) / 0.1, 2));                                   // the bite
  }
  return h;
}
// the trodden earth bund round the pit: a ragged ridge, foot-pressed, crumbs of earth and splashes of mortar on it
function bundH(r: number, a: number) {
  const k = (r - PR) / 0.55, ridge = Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, k))));
  const foot = Math.exp(-Math.pow(Math.sin(a * 5 + 0.7) * 3, 2)) * Math.exp(-Math.pow((k - 0.5) / 0.25, 2));
  return ridge * (0.17 + 0.03 * Math.sin(a * 7) + 0.02 * Math.sin(a * 23 + r * 9)) + 0.015 * Math.sin(a * 41 + r * 31) * Math.cos(a * 17 - r * 13) - 0.05 * foot;
}

const lumpGeo = rockGeoSmooth(5, 1);
export const MortarScene: React.FC<SceneProps> = (props) => {
  const { ka, cam, t } = props, m = useQMats(props), km = useKilnMats(m);
  const t0 = props.L.t ?? 3;
  // matt lime paste: off-white grey, no sky reflection, its grain from the rock normals (uv-mapped on the pit's plane)
  const paste = useMemo(() => {
    const n = m.rockN.clone(); n.wrapS = n.wrapT = THREE.RepeatWrapping; n.repeat.set(1.6, 1.6); n.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ color: "#6C6862", roughness: 0.8, metalness: 0, normalMap: n, normalScale: new THREE.Vector2(0.8, 0.8), envMapIntensity: 0.25 });
  }, [m]);
  const pasteDark = useMemo(() => { const x = paste.clone(); x.color.set("#76716A"); return x; }, [paste]);
  const surf = useMemo(() => {
    const pg = new THREE.PlaneGeometry(2 * PR + 0.1, 2 * PR + 0.1, 280, 280); pg.rotateX(-Math.PI / 2);
    const p = pg.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), z = p.getZ(i); const r = Math.hypot(x, z);
      if (r > PR) { x *= PR / r; z *= PR / r; p.setX(i, x); p.setZ(i, z); }
      p.setY(i, LIFT_Y + mortarH(x, z) - 0.05 * Math.pow(Math.min(1, r / PR), 8));
    }
    pg.computeVertexNormals(); return pg;
  }, []);
  const bund = useMemo(() => {
    const g = new THREE.RingGeometry(PR - 0.06, PR + 0.6, 200, 14); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z), a = Math.atan2(x, z); p.setY(i, r < PR ? LIFT_Y - 0.02 : bundH(r, a)); }
    g.computeVertexNormals(); return g;
  }, []);
  // clots of paste on the surface, crumbs of earth and dried splashes on the bund
  const clots = useMemo(() => { const R = rnd(71), o: number[][] = []; for (let i = 0; i < 160; i++) { const a = R() * 6.28, r = Math.sqrt(R()) * (PR - 0.08), x = Math.sin(a) * r, z = Math.cos(a) * r; o.push([x, LIFT_Y + mortarH(x, z) + 0.002, z, 0.008 + R() * R() * 0.018]); } return o; }, []);
  const crumbs = useMemo(() => { const R = rnd(72), o: number[][] = []; for (let i = 0; i < 420; i++) { const a = R() * 6.28, r = PR + 0.05 + R() * 0.9; o.push([Math.sin(a) * r, Math.max(0, bundH(Math.min(r, PR + 0.6), a)) + 0.004, Math.cos(a) * r, 0.012 + R() * R() * 0.05]); } return o; }, []);
  const splash = useMemo(() => { const R = rnd(73), o: number[][] = []; for (let i = 0; i < 50; i++) { const a = R() * 6.28, r = PR + 0.05 + R() * 0.5; o.push([Math.sin(a) * r, bundH(r, a) + 0.002, Math.cos(a) * r, 0.01 + R() * 0.015]); } return o; }, []);
  const sandHeap = useMemo(() => pilePts([1.9, 0, -2.2], 0.8, 0.45, 260, 62, 0.04, 0.08), []);
  const limeHeap = useMemo(() => pilePts([-2.2, 0, -1.9], 0.7, 0.36, 220, 63, 0.04, 0.09), []);
  // the mason, behind the pit facing the camera, lifting a basket of mortar
  const mp: P3 = [Math.sin(FAR) * 2.2, 0, Math.cos(FAR) * 2.2], mry = MORTAR_CAM_AZ;
  const uM = cycU("lift", t, phaseFor("lift", 0.3, t0, 1, 56), 1, 56);
  const [by, bz] = liftPoint(Math.min(uM, 0.39));
  const bw = toWorld(mp, mry, [0, by, bz]);
  return (
    <>
      <KalLight a={ka} at={cam} az={0.5} span={6} sun={3.8} exposure={0.8} minEl={0.3} env={0.6} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={m.dust} receiveShadow><planeGeometry args={[200, 200]} /></mesh>
      <mesh geometry={surf} material={paste} receiveShadow castShadow />
      <mesh geometry={bund} material={m.earth} receiveShadow castShadow />
      {void clots}{void pasteDark}
      <Rocks pts={crumbs} m={m.earth} seed={75} flat={0.6} />
      <Rocks pts={splash} m={paste} seed={76} geo={lumpGeo} flat={0.35} />
      <Rocks pts={sandHeap} m={m.sand} seed={65} flat={0.6} />
      <mesh position={[1.9, 0, -2.2]} scale={[0.8, 0.42, 0.8]} material={m.sand} castShadow receiveShadow><sphereGeometry args={[1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      <Rocks pts={limeHeap} m={m.lime} seed={66} geo={lumpGeo} />
      <mesh position={[-2.2, 0, -1.9]} scale={[0.7, 0.34, 0.7]} material={m.mortarDry} castShadow receiveShadow><sphereGeometry args={[1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      {/* a clay water pot on the bund */}
      <mesh position={[0.95, 0.38, -1.35]} material={m.clay} castShadow receiveShadow scale={[1, 0.9, 1]}><sphereGeometry args={[0.2, 24, 16]} /></mesh>
      <mesh position={[0.95, 0.58, -1.35]} material={m.clay} castShadow><cylinderGeometry args={[0.08, 0.1, 0.07, 20]} /></mesh>
      {/* the two men turning the mix: both blades biting into the paste */}
      {DIGGERS.map((d, i) => <Labourer key={i} action="dig" p={[Math.sin(d.a) * (PR + 0.62), 0, Math.cos(d.a) * (PR + 0.62)]} ry={d.a + Math.PI} t={t} seed={d.seed} phase={phaseFor("dig", d.u, t0, 0.85, d.seed)} speed={0.85} tint={i === 1 ? { dhoti: "#E4D4BE", turban: "#A8402A" } : { dhoti: "#EFE6D8", turban: "#F0E9DC" }} />)}
      <Labourer action="lift" p={mp} ry={mry} t={Math.min(t, t0 + 0.4)} seed={56} phase={phaseFor("lift", 0.3, t0, 1, 56)} prop={false} tint={{ dhoti: "#F2EBDF", turban: "#C4682C" }} />
      <group position={bw} rotation={[0, mry, 0]}>
        <mesh material={m.basket} castShadow><cylinderGeometry args={[0.3, 0.17, 0.17, 18, 1, true]} /></mesh>
        <mesh material={m.basket} position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.17, 18]} /></mesh>
        <mesh position={[0, 0.14, 0]} scale={[0.27, 0.1, 0.27]} material={paste} castShadow><sphereGeometry args={[1, 24, 12]} /></mesh>
      </group>
      {/* beyond: a lime kiln smoking, palms and trees on the works ground */}
      <group position={[8, 0, -24]}><KilnBody m={m} km={km} t={t + 1} /></group>
      <Plume p={[-2.1, 0.3, -1.9]} t={t} n={30} rise={0.8} spread={1.2} size={0.5} life={4} wind={[0.6, 0.1, 0.3]} color="#F4F0E8" opacity={0.14} seed={67} />
      <Plume p={[0, 1.0, 0]} t={t} n={140} rise={1.5} spread={5} size={0.016} life={9} wind={[0.4, 0.2, 0.3]} color="#FFE7B8" opacity={0.9} seed={68} />
    </>
  );
};
