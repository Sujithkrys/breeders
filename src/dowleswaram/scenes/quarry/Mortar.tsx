// The lime-mortar pit: burnt lime, sand and water turned together with mamoties in a shallow earthen pit, and a mason
// lifting a basket of the wet mortar to carry to the wall (chunam: "the excellence of the mortar made from the
// hydraulic lime of the neighbourhood" - Committee, Jan 1849). Pit size, mix and tools are illustrative.
import React, { useMemo } from "react";
import * as THREE from "three";
import { Plume } from "../../../steel/life";
import { rnd } from "../../../steel/kit";
import { KalLight } from "../../../kaleshwaram/env";
import { SceneProps } from "../../kit";
import { Labourer } from "../../people";
import { Rocks, pilePts, rockGeoSmooth } from "../works/common";
import { P3, cycU, liftPoint, phaseFor, toWorld, useQMats } from "./common";

const PR = 1.05;   // pit radius
const LIFT_Y = 0.17; // the mix sits in a low earth bund on the ground
const DIGGERS = [{ a: 2.0, seed: 51, ph: 0.0 }, { a: 2.75, seed: 52, ph: 0.45 }, { a: 3.5, seed: 53, ph: 0.2 }, { a: -1.25, seed: 55, ph: 0.7 }];
// the mortar surface: thick and wet, ploughed into ridges by the strokes, heaped where each blade drags it
function mortarH(x: number, z: number) {
  let h = -0.07 + 0.02 * Math.sin(x * 9.1 + z * 3.3) * Math.cos(z * 8.3 - x * 2.1) + 0.01 * Math.sin(x * 23 + z * 19) + 0.006 * Math.sin(x * 61 - z * 47) * Math.sin(z * 53);
  for (const d of DIGGERS) {
    const dx = Math.sin(d.a), dz = Math.cos(d.a), along = x * dx + z * dz, across = -x * dz + z * dx;
    const w = Math.exp(-Math.pow(across / 0.45, 2));
    h += 0.04 * w * Math.sin(along * 19 + d.a) * Math.exp(-Math.pow((along - 0.3) / 0.45, 2));          // stroke ridges
    h += 0.07 * Math.exp(-Math.pow(across / 0.22, 2) - Math.pow((along - 0.42) / 0.14, 2));             // the heap a blade drags
  }
  return h;
}

const lumpGeo = rockGeoSmooth(5, 1);
export const MortarScene: React.FC<SceneProps> = (props) => {
  const { ka, cam, t } = props, m = useQMats(props);
  // wet lime mortar: grey-white paste with a wet sheen (its own uv-mapped grain on the pit's plane)
  const wet = useMemo(() => { const n = m.rockN.clone(); n.wrapS = n.wrapT = THREE.RepeatWrapping; n.repeat.set(5, 5); n.needsUpdate = true; return new THREE.MeshPhysicalMaterial({ color: "#55524C", roughness: 0.3, clearcoat: 0.5, clearcoatRoughness: 0.35, normalMap: n, normalScale: new THREE.Vector2(0.5, 0.5), envMapIntensity: 1.0 }); }, [m]);
  const t0 = props.L.t ?? 3;
  const surf = useMemo(() => {
    const g = new THREE.CircleGeometry(PR + 0.05, 160, 0, Math.PI * 2); g.rotateX(-Math.PI / 2);
    // densify: a circle has only one ring of vertices, so use a plane clipped to the circle instead
    const pg = new THREE.PlaneGeometry(2 * PR + 0.1, 2 * PR + 0.1, 260, 260); pg.rotateX(-Math.PI / 2);
    const p = pg.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); if (r > PR) { p.setX(i, x * PR / r); p.setZ(i, z * PR / r); }
      p.setY(i, r > PR ? mortarH(x * PR / r, z * PR / r) + 0.05 : mortarH(x, z) + 0.05 * Math.pow(r / PR, 6)); }
    pg.computeVertexNormals(); g.dispose(); return pg;
  }, []);
  // the earth rim of the pit and the ground around
  const rim = useMemo(() => { const g = new THREE.TorusGeometry(PR + 0.14, 0.2, 12, 96); g.rotateX(Math.PI / 2); g.scale(1, 0.32, 1); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, p.getY(i) + 0.02 * Math.sin(Math.atan2(x, z) * 9)); } g.computeVertexNormals(); return g; }, []);
  // splashes: wet clods flung from the blades, a few on the rim
  const clods = useMemo(() => { const R = rnd(61), o: number[][] = []; for (let i = 0; i < 70; i++) { const a = R() * 6.28, r = PR - 0.1 + R() * 0.45; o.push([Math.sin(a) * r, 0.04, Math.cos(a) * r, 0.02 + R() * 0.035]); } return o; }, []);
  const sandHeap = useMemo(() => pilePts([2.1, 0, -1.6], 0.8, 0.45, 260, 62, 0.04, 0.08), []);
  const limeHeap = useMemo(() => pilePts([-2.0, 0, -1.6], 0.7, 0.36, 220, 63, 0.04, 0.09), []);
  // the mason lifting a basket of mortar at the rim
  const mp: P3 = [Math.sin(1.25) * 1.9, 0, Math.cos(1.25) * 1.9], mry = 1.25 + Math.PI;
  const uM = cycU("lift", t, phaseFor("lift", 0.3, t0, 1, 56), 1, 56);
  const [by, bz] = liftPoint(Math.min(uM, 0.39));
  const bw = toWorld(mp, mry, [0, by, bz]);
  return (
    <>
      <KalLight a={ka} at={cam} az={0.5} span={6} sun={4.0} exposure={0.8} minEl={0.28} env={0.7} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, 0]} material={m.groundSand} receiveShadow><planeGeometry args={[200, 200]} /></mesh>
      <mesh geometry={surf} material={wet} position={[0, LIFT_Y, 0]} receiveShadow castShadow />
      <mesh geometry={rim} material={m.wetSand} position={[0, 0.08, 0]} receiveShadow castShadow />
      <Rocks pts={clods} m={wet} seed={64} geo={lumpGeo} flat={0.5} />
      <Rocks pts={sandHeap} m={m.sand} seed={65} flat={0.6} />
      <mesh position={[2.1, 0, -1.6]} scale={[0.8, 0.42, 0.8]} material={m.sand} castShadow receiveShadow><sphereGeometry args={[1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      <Rocks pts={limeHeap} m={m.lime} seed={66} geo={lumpGeo} />
      <mesh position={[-2.0, 0, -1.6]} scale={[0.7, 0.34, 0.7]} material={m.mortarDry} castShadow receiveShadow><sphereGeometry args={[1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      {/* a clay water pot at the rim */}
      <mesh position={[1.6, 0.2, -0.95]} material={m.clay} castShadow receiveShadow scale={[1, 0.9, 1]}><sphereGeometry args={[0.22, 24, 16]} /></mesh>
      <mesh position={[1.6, 0.42, -0.95]} material={m.clay} castShadow><cylinderGeometry args={[0.09, 0.11, 0.08, 20]} /></mesh>
      {/* the men turning the mix */}
      {DIGGERS.map((d, i) => <Labourer key={i} action="dig" p={[Math.sin(d.a) * (PR + 0.62), 0, Math.cos(d.a) * (PR + 0.62)]} ry={d.a + Math.PI} t={t} seed={d.seed} phase={d.ph} speed={0.85} tint={i === 1 ? { dhoti: "#E4D4BE", turban: "#A8402A" } : { dhoti: "#EFE6D8", turban: "#F0E9DC" }} />)}
      <Labourer action="lift" p={mp} ry={mry} t={Math.min(t, t0 + 0.4)} seed={56} phase={phaseFor("lift", 0.3, t0, 1, 56)} prop={false} tint={{ dhoti: "#F2EBDF", turban: "#C4682C" }} />
      <group position={bw} rotation={[0, mry, 0]}>
        <mesh material={m.basket} castShadow><cylinderGeometry args={[0.3, 0.17, 0.17, 18, 1, true]} /></mesh>
        <mesh position={[0, 0.13, 0]} scale={[0.28, 0.1, 0.28]} material={wet} castShadow><sphereGeometry args={[1, 24, 12]} /></mesh>
      </group>
      <Plume p={[-2.6, 0.4, -1]} t={t} n={30} rise={0.8} spread={1.2} size={0.5} life={4} wind={[0.6, 0.1, 0.3]} color="#F4F0E8" opacity={0.14} seed={67} />
      <Plume p={[0, 1.0, 0.5]} t={t} n={140} rise={1.5} spread={5} size={0.016} life={9} wind={[0.4, 0.2, 0.3]} color="#FFE7B8" opacity={0.9} seed={68} />
    </>
  );
};
