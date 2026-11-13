// Macro: a loaded wagon's iron wheel rolling DOWN the gravity railway on a timber rail capped with a flat iron strip
// (Walch 1896: round logs 6-7 in thick, 20 ft long, "adzed to a level on the surface, with flat two-inch iron screwed
// down upon it"; "the wagons run the whole way of themselves"). The camera rides with the wagon, so the track streams
// past: sleepers, spikes, wedges, chips. The brakesman stands on the rear step with his weight on the wooden lever.
// Wheel design, gauge and brake are illustrative (track sizes copied from works/Railway.tsx).
import React, { useMemo } from "react";
import * as THREE from "three";
import { Plume } from "../../../../steel/src/life";
import { rnd } from "../../../../steel/src/kit";
import { KalLight } from "../../../../kaleshwaram/src/env";
import { SceneProps } from "../../kit";
import { Labourer } from "../../people";
import { Blocks, Palm, Pole, Rocks } from "../works/common";
import { QM, useQMats } from "./common";

const G = 1.0, LOG_R = 0.083, SEG = 6.1, SL_R = 0.08, SL_Y = 0.03;
const RAIL_Y = SL_Y + SL_R + LOG_R, STRIP_T = 0.013, STRIP_W = 0.05;
export const TOP = RAIL_Y + LOG_R + STRIP_T;
const WHEEL_R = 0.28, V = 1.3;
const Z0 = 14, Z1 = -40;

// the track, shifted by -s along z (the wagon stays put, the world streams past)
const Track: React.FC<{ m: QM; s: number }> = ({ m, s }) => {
  const meshes = useMemo(() => {
    const R = rnd(11), o = new THREE.Object3D();
    const nSeg = Math.ceil((Z0 - Z1) / SEG) + 1;
    // logs with a flat adzed top (a cylinder with its top shaved: scale y a little and clip with the strip bed)
    const logs = new THREE.InstancedMesh(new THREE.CylinderGeometry(LOG_R, LOG_R * 1.04, SEG - 0.04, 20, 1).rotateX(Math.PI / 2), m.bark, nSeg * 2);
    const beds = new THREE.InstancedMesh(new THREE.BoxGeometry(0.085, 0.02, SEG - 0.06), m.planks, nSeg * 2);
    const strips = new THREE.InstancedMesh(new THREE.BoxGeometry(STRIP_W, STRIP_T, SEG - 0.05), m.ironWorn, nSeg * 2);
    for (let sg = 0; sg < nSeg; sg++) for (let k = 0; k < 2; k++) {
      const zc = Z0 - (sg + 0.5) * SEG + (k ? SEG * 0.5 : 0), x = (k ? 1 : -1) * G / 2, i = sg * 2 + k;
      o.position.set(x, RAIL_Y, zc); o.rotation.set((R() - 0.5) * 0.004, (R() - 0.5) * 0.003, R() * 6); o.updateMatrix(); logs.setMatrixAt(i, o.matrix);
      o.position.set(x, RAIL_Y + LOG_R - 0.006, zc); o.rotation.set(0, 0, 0); o.updateMatrix(); beds.setMatrixAt(i, o.matrix);
      o.position.set(x, RAIL_Y + LOG_R + STRIP_T / 2 + 0.003, zc); o.updateMatrix(); strips.setMatrixAt(i, o.matrix);
    }
    const nSl = Math.floor((Z0 - Z1) / 0.9), sl = new THREE.InstancedMesh(new THREE.CylinderGeometry(SL_R, SL_R * 1.1, 1.75, 16).rotateZ(Math.PI / 2), m.sleeper, nSl);
    const wedges = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.09, 0.14), m.plankDark, nSl * 4);
    for (let i = 0; i < nSl; i++) {
      const z = Z0 - 0.4 - i * 0.9 + (R() - 0.5) * 0.12;
      o.position.set((R() - 0.5) * 0.12, SL_Y, z); o.rotation.set(R() * 6, (R() - 0.5) * 0.08, 0); o.updateMatrix(); sl.setMatrixAt(i, o.matrix);
      for (let k = 0; k < 4; k++) { const x = (k < 2 ? -1 : 1) * G / 2 + (k % 2 ? 1 : -1) * (LOG_R + 0.03); o.position.set(x, SL_Y + SL_R + 0.03, z); o.rotation.set(0, (R() - 0.5) * 0.3, (k % 2 ? -1 : 1) * 0.25); o.updateMatrix(); wedges.setMatrixAt(i * 4 + k, o.matrix); }
    }
    // square-headed spikes along the strip, alternating sides
    const nSc = Math.floor((Z0 - Z1) / 0.32), sc = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.014, 0.02, 0.014, 4).rotateY(Math.PI / 4), m.spike, nSc * 2);
    for (let i = 0; i < nSc; i++) for (let k = 0; k < 2; k++) { o.position.set((k ? 1 : -1) * G / 2 + (i % 2 ? 0.015 : -0.015), TOP + 0.007, Z0 - 0.2 - i * 0.32); o.rotation.set((R() - 0.5) * 0.15, (R() - 0.5) * 0.4, (R() - 0.5) * 0.15); o.updateMatrix(); sc.setMatrixAt(i * 2 + k, o.matrix); }
    for (const im of [logs, beds, strips, sl, wedges, sc]) { im.castShadow = im.receiveShadow = true; im.computeBoundingSphere(); }
    return [logs, beds, strips, sl, wedges, sc];
  }, [m]);
  const chips = useMemo(() => { const R = rnd(5), out: number[][] = []; for (let i = 0; i < 3200; i++) { const z = Z0 - R() * (Z0 - Z1), x = (R() - 0.5) * 3.6; out.push([x, 0.0, z, 0.012 + R() * R() * 0.06]); } return out; }, []);
  const lumps = useMemo(() => { const R = rnd(9), out: number[][] = []; for (let i = 0; i < 90; i++) { const z = Z0 - R() * (Z0 - Z1), x = (R() < 0.5 ? -1 : 1) * (0.9 + R() * 1.5); out.push([x, 0.03, z, 0.05 + R() * 0.12]); } return out; }, []);
  return <group position={[0, 0, -s]}>{meshes.map((im, i) => <primitive key={i} object={im} />)}<Rocks pts={chips} m={m.chip} seed={21} flat={0.55} /><Rocks pts={lumps} m={m.chip} seed={22} /></group>;
};

// a cast-iron spoked wheel: tyre with a flange on the inside, eight flat spokes, a boss; the spokes are drawn as a
// sharp copy plus a fan of faint copies across the shutter, so they smear like a real fast exposure
const tyreGeo = new THREE.CylinderGeometry(WHEEL_R, WHEEL_R, 0.08, 48, 1, true).rotateZ(Math.PI / 2);
const tyreIn = new THREE.CylinderGeometry(WHEEL_R - 0.035, WHEEL_R - 0.035, 0.08, 48, 1, true).rotateZ(Math.PI / 2);
const ringGeo = new THREE.RingGeometry(WHEEL_R - 0.035, WHEEL_R, 48, 1).rotateY(Math.PI / 2);
const flangeGeo = new THREE.CylinderGeometry(WHEEL_R + 0.05, WHEEL_R + 0.05, 0.022, 48, 1, true).rotateZ(Math.PI / 2);
const flangeFace = new THREE.RingGeometry(WHEEL_R - 0.03, WHEEL_R + 0.05, 48, 1).rotateY(Math.PI / 2);
const spokeGeo = new THREE.BoxGeometry(0.024, WHEEL_R - 0.06, 0.05).translate(0, (WHEEL_R - 0.06) / 2 + 0.03, 0);
const bossGeo = new THREE.CylinderGeometry(0.065, 0.075, 0.13, 20).rotateZ(Math.PI / 2);
const Wheel: React.FC<{ m: QM; spin: number; blur: number; side: number; ghost: THREE.Material }> = ({ m, spin, blur, side, ghost }) => (
  <group>
    <group rotation={[spin, 0, 0]}>
      <mesh geometry={tyreGeo} material={m.ironWorn} castShadow receiveShadow />
      <mesh geometry={tyreIn} material={m.ironDark} />
      {[-0.04, 0.04].map((x) => <mesh key={x} geometry={ringGeo} material={m.ironDark} position={[x, 0, 0]} />)}
      <mesh geometry={flangeGeo} material={m.ironDark} position={[-side * 0.045, 0, 0]} castShadow />
      {[-0.055, -0.035].map((d) => <mesh key={d} geometry={flangeFace} material={m.ironDark} position={[side * d, 0, 0]} />)}
      <mesh geometry={bossGeo} material={m.ironDark} castShadow />
      <mesh material={m.screw} position={[side * 0.07, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.035, 0.035, 0.03, 6]} /></mesh>
      {Array.from({ length: 8 }, (_, i) => <mesh key={i} geometry={spokeGeo} material={m.ironDark} rotation={[i * Math.PI / 4, 0, 0]} castShadow={i % 2 === 0} />)}
    </group>
    {blur > 0.05 ? Array.from({ length: 7 }, (_, k) => (
      <group key={k} rotation={[spin - blur * ((k + 1) / 7), 0, 0]}>
        {Array.from({ length: 8 }, (_, i) => <mesh key={i} geometry={spokeGeo} material={ghost} rotation={[i * Math.PI / 4, 0, 0]} />)}
      </group>
    )) : null}
  </group>
);

export const WheelScene: React.FC<SceneProps> = (props) => {
  const { ka, cam, t } = props, m = useQMats(props);
  const s = V * t, spin = s / WHEEL_R;
  const ghost = useMemo(() => { const g = m.ironDark.clone(); g.onBeforeCompile = m.ironDark.onBeforeCompile; g.customProgramCacheKey = () => "tri-rust-ghost"; g.transparent = true; g.opacity = 0.2; g.depthWrite = false; return g; }, [m]);
  const L = 2.3, W = 0.8, axleY = TOP + WHEEL_R, deckY = axleY + 0.2;
  const blocks = useMemo(() => [[-0.0, 0, -0.55, 0.62, 0.42, 0.9, 0.02], [0.0, 0, 0.45, 0.6, 0.45, 0.8, 0.04], [0.0, 0.42, -0.4, 0.55, 0.36, 0.7, 0.1]], []);
  const brake = 0.55 + 0.05 * Math.sin(t * 3.1);   // how hard he leans on it
  const lx = G / 2 + 0.2;
  const rearZ = -0.72;
  return (
    <>
      <KalLight a={ka} at={cam} az={0.35} span={5} sun={4.2} exposure={0.8} minEl={0.3} env={0.6} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, 0]} material={m.ground} receiveShadow><planeGeometry args={[200, 200]} /></mesh>
      <Track m={m} s={s} />
      {/* the wagon: wheels, axles, bearing blocks, beams, deck, side boards, load */}
      {[-0.72, 0.72].map((wz) => [-1, 1].map((sx) => <group key={`${wz}${sx}`} position={[sx * G / 2, axleY, wz]}><Wheel m={m} spin={spin + wz * 3 + sx} blur={0.24} side={sx} ghost={ghost} /></group>))}
      {[-0.72, 0.72].map((wz) => <mesh key={wz} position={[0, axleY, wz]} rotation={[0, 0, Math.PI / 2]} material={m.ironDark} castShadow><cylinderGeometry args={[0.032, 0.032, G + 0.26, 12]} /></mesh>)}
      {[-0.72, 0.72].map((wz) => [-1, 1].map((sx) => <mesh key={`b${wz}${sx}`} position={[sx * (G / 2 - 0.1), axleY + 0.04, wz]} material={m.plankDark} castShadow receiveShadow><boxGeometry args={[0.1, 0.16, 0.24]} /></mesh>))}
      {[-1, 1].map((sx) => <mesh key={sx} position={[sx * (G / 2 - 0.1), deckY - 0.1, 0]} material={m.planks} castShadow receiveShadow><boxGeometry args={[0.13, 0.15, L + 0.25]} /></mesh>)}
      {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[0, deckY, -L / 2 + (i + 0.5) * (L / 6)]} material={m.planks} castShadow receiveShadow><boxGeometry args={[W, 0.05, L / 6 - 0.012]} /></mesh>)}
      {[-1, 1].map((sx) => <mesh key={`s${sx}`} position={[sx * (W / 2 - 0.025), deckY + 0.13, 0]} material={m.planks} castShadow receiveShadow><boxGeometry args={[0.045, 0.22, L]} /></mesh>)}
      {[-1, 1].map((sx) => [-1, -0.33, 0.33, 1].map((k) => <mesh key={`k${sx}${k}`} position={[sx * (W / 2 + 0.02), deckY + 0.12, k * (L / 2 - 0.06)]} material={m.plankDark} castShadow><boxGeometry args={[0.06, 0.42, 0.07]} /></mesh>))}
      {[-1, 1].map((sx) => [-1, 1].map((sz) => <mesh key={`i${sx}${sz}`} position={[sx * (W / 2 + 0.003), deckY + 0.13, sz * (L / 2 - 0.12)]} material={m.iron} castShadow><boxGeometry args={[0.052, 0.23, 0.05]} /></mesh>))}
      <group position={[0, deckY + 0.025, 0]}><Blocks b={blocks} m={m.dressed} /></group>
      {/* the rear step and the brake: a long timber lever pivoted on the beam, a wooden shoe pressed on the rear wheel */}
      <mesh position={[0, axleY + 0.02, -L / 2 - 0.28]} material={m.planks} castShadow receiveShadow><boxGeometry args={[W, 0.05, 0.42]} /></mesh>
      {[-1, 1].map((sx) => <mesh key={sx} position={[sx * (G / 2 - 0.1), axleY + 0.02, -L / 2 - 0.15]} material={m.plankDark} castShadow><boxGeometry args={[0.1, 0.1, 0.5]} /></mesh>)}
      <Pole a={[lx - 0.05, axleY + WHEEL_R + 0.06, rearZ - 0.12]} b={[lx + 0.02, axleY + 1.0 - brake * 0.3, -L / 2 - 0.55]} r={0.028} m={m.plankDark} />
      <mesh position={[lx - 0.08, axleY + WHEEL_R + 0.06, rearZ - 0.12]} rotation={[0, 0, Math.PI / 2]} material={m.ironDark} castShadow><cylinderGeometry args={[0.02, 0.02, 0.16, 8]} /></mesh>
      <Pole a={[G / 2 + 0.02, axleY + WHEEL_R + 0.04, rearZ - 0.16]} b={[G / 2 + 0.02, axleY + 0.12, rearZ - WHEEL_R - 0.06]} r={0.016} m={m.ironDark} />
      <mesh position={[G / 2 + 0.0, axleY + 0.06, rearZ - WHEEL_R - 0.05]} rotation={[-0.25, 0, 0]} material={m.plankDark} castShadow><boxGeometry args={[0.09, 0.22, 0.07]} /></mesh>
      <Labourer action="idle" p={[0.12, axleY + 0.045, -L / 2 - 0.3]} ry={0.25} t={t} seed={11} tint={{ dhoti: "#EDE3D2", turban: "#F0E9DD" }} />
      {/* grit and dust thrown off where iron meets iron */}
      <Plume p={[G / 2, TOP + 0.01, rearZ - 0.15]} t={t} n={40} rise={0.25} spread={0.35} size={0.12} life={1.4} wind={[0.15, 0.05, -1.6]} color="#DCC3A0" opacity={0.25} seed={61} />
      <Plume p={[G / 2, TOP + 0.01, 0.72 - 0.15]} t={t + 0.7} n={30} rise={0.2} spread={0.3} size={0.1} life={1.2} wind={[0.15, 0.05, -1.6]} color="#DCC3A0" opacity={0.2} seed={62} />
      <Plume p={[0.6, 0.6, -1]} t={t} n={120} rise={1.2} spread={3} size={0.012} life={8} wind={[0.3, 0.2, -1.4]} color="#FFE7B8" opacity={0.9} seed={63} />
      {/* beyond: the quarry spoil and palms, soft in the distance */}
      <Palm p={[7, 0, -22]} h={11} trunk={m.trunk} leaf={m.leaf} seed={4} />
      <Palm p={[-6, 0, -28]} h={12} trunk={m.trunk} leaf={m.leaf} seed={5} lean={-0.05} />
    </>
  );
};
