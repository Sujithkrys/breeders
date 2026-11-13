// The under-sluice: the arched "tunnels" at the end of each wall (15 vents of ~6 ft between piers on wells, W pp.33,
// 118; BS pp.98-99). The rest of the anicut is a solid weir; this block is where the dry-season river goes THROUGH.
// SluiceBuildScene builds it on camera as a function of t (0 -> 3): wells sunk under each pier, piers rise, arches are
// turned, the deck and the solid wall join it, then the pool fills and the river leaves only through the vents.
// StoneBoatScene: 25-ton country boats loaded with rough stone, poled across to the work (W pp.35-36).
import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { rnd } from "../../../../steel/src/kit";
import { KalLight } from "../../../../kaleshwaram/src/env";
import { SceneProps } from "../../kit";
import { Labourer } from "../../people";
import { useAnicutMats } from "../section/anicut";
import { ShapeWater, Terrain, useSiteMats } from "../site/common";
import { FlowRibbon } from "../site/water";

const VW = 1.83, PWD = 1.0, N = 5;                      // vent width (6 ft), pier width, vents shown
const LEN = N * VW + (N + 1) * PWD, D = 8;               // block length (x) and depth along the flow (z)
const SPRING = 1.9, CREST = 3.66, POOL = 3.05, TAILW = 0.55;
const sm = (a: number, b: number, x: number) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const MID = (5 * 1.83 + 6 * 1.0) / 2;
const pierX = (i: number) => i * (VW + PWD) + PWD / 2;   // pier centre, i = 0..N
const ventX = (i: number) => pierX(i) + PWD / 2 + VW / 2;  // vent centre, i = 0..N-1

export const SluiceBuildScene: React.FC<SceneProps> = ({ sa, ka, dt, t }) => {
  const am = useAnicutMats(sa, dt), sm0 = useSiteMats(sa, dt), gl = useThree((st) => st.gl);
  gl.localClippingEnabled = true;
  const p = Math.max(0, Math.min(1, t / 3));             // build progress over the shot
  const wells = sm(0.0, 0.2, p), rise = sm(0.2, 0.72, p), water = sm(0.78, 0.94, p);
  const h = -0.7 + (CREST + 0.8) * rise;                  // the masonry is up to this height (course by course)
  const o = useMemo(() => {
    // the block: one stone mass with N round-arched tunnels through it (vent floor at 0, springing SPRING), extruded along the flow
    const sh = new THREE.Shape([new THREE.Vector2(0, -0.7), new THREE.Vector2(LEN, -0.7), new THREE.Vector2(LEN, CREST), new THREE.Vector2(0, CREST)]);
    for (let i = 0; i < N; i++) {
      const x0 = ventX(i) - VW / 2, x1 = ventX(i) + VW / 2, hole = new THREE.Path();
      hole.moveTo(x0, 0); hole.lineTo(x1, 0); hole.lineTo(x1, SPRING); hole.absarc(ventX(i), SPRING, VW / 2, 0, Math.PI, false); hole.lineTo(x0, 0); sh.holes.push(hole);
    }
    const block = new THREE.ExtrudeGeometry(sh, { depth: D, bevelEnabled: false, curveSegments: 20 });
    const clip = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
    const stone = am.stone as THREE.MeshStandardMaterial; stone.clippingPlanes = [clip]; stone.clipShadows = true; stone.side = THREE.DoubleSide;   // this scene's own textured stone (made per scene), cut at the rising course
    const ring = new THREE.CylinderGeometry(0.95, 0.95, 1.8, 24, 1, true);
    return { block, clip, stone, ring };
  }, [am]);
  o.clip.constant = h;
  const men: [number, number, number, "hammer" | "carry" | "lift"][] = [[pierX(1) + 0.2, 0, -1.6, "hammer"], [pierX(3), 0, -1.8, "lift"], [LEN + 2, 0, 3, "carry"], [-6, 0, -2, "carry"]];
  return (
    <>
      <KalLight a={ka} at={[0, 0, 0, MID, 1, 4]} az={2.4} span={44} sun={3.8} exposure={0.82} minEl={0.3} env={0.6} />
      <Terrain h={() => 0} x0={-70} x1={80} z0={-70} z1={80} dx={1} m={sm0.sand} />
      {/* 1. brick wells on the sand under every pier, front and rear, sinking as the sand is dug out of them */}
      {rise < 0.15 ? Array.from({ length: N + 1 }, (_, i) => [1.2, D - 1.2].map((z, k) => <mesh key={`${i}${k}`} geometry={o.ring} material={am.brick} position={[pierX(i), 1.1 - wells * 1.9, z]} castShadow />)) : null}
      {/* 2. the block rising course by course: piers, then the arches close over the tunnels, then the top */}
      <mesh geometry={o.block} material={o.stone} castShadow receiveShadow />
      {/* 3. the solid weir joining it, rising with it: front wall + flat crest, then the long back slope */}
      <mesh material={o.stone} position={[-24, (CREST - 0.7) / 2 - 0.35 + 0.35, 2.9]} scale={[48, CREST + 0.7, 5.8]} castShadow receiveShadow><boxGeometry /></mesh>
      <mesh material={o.stone} position={[-24, CREST / 2 - 0.4, 10]} rotation={[-Math.atan2(CREST - 0.4, 8.5), 0, 0]} scale={[48, 0.8, 9.6]} castShadow receiveShadow><boxGeometry /></mesh>
      {/* 4. water: the pool held back (below the crest); the river leaves only through the tunnels, flowing on downstream */}
      {water > 0 ? <>
        <ShapeWater a={ka} y={0.3 + (POOL - 0.3) * water} outline={[[-70, -70], [LEN + 40, -70], [LEN + 40, -0.05], [-70, -0.05]]} t={t} color="#5C6D72" distortion={0.9} size={1.0} speed={0.4} env={0.8} rough={0.25} />
        {Array.from({ length: N }, (_, i) => <ShapeWater key={i} a={ka} y={0.25 + 0.95 * water} outline={[[ventX(i) - VW / 2 + 0.02, -0.1], [ventX(i) + VW / 2 - 0.02, -0.1], [ventX(i) + VW / 2 - 0.02, D + 0.1], [ventX(i) - VW / 2 + 0.02, D + 0.1]]} t={t} color="#6A7C80" distortion={1.6} size={0.6} speed={2.4} dir={[0, 1]} env={0.6} rough={0.3} />)}
        <ShapeWater a={ka} y={TAILW} outline={[[0, D + 0.05], [LEN + 40, D + 0.05], [LEN + 40, 80], [-70, 80], [-70, 15], [0, 15]]} t={t} color="#5E6E70" distortion={1.5} size={1.1} speed={1.6} env={0.6} rough={0.3} />
        {Array.from({ length: N }, (_, i) => <FlowRibbon key={i} pts={[[ventX(i), D + 0.2], [ventX(i) + 0.3, D + 6], [ventX(i) + 1, D + 14]]} y={TAILW + 0.02} w={VW * 1.1} t={t} speed={2.2} lines={0.6} lace={0.35} seed={i + 2} />)}
      </> : null}
      {men.map(([x, y, z, a], i) => <Labourer key={i} action={a} p={[x, y, z]} ry={i % 2 ? 0.4 : -2.6} t={t} seed={30 + i} phase={i * 0.21} />)}
    </>
  );
};

// a country boat loaded with rough stone, a boatman poling it (positions x along the crossing, t-driven)
const hullGeo = (() => {
  const s = new THREE.Shape([[-5, 0], [-3.6, 1.15], [3.6, 1.15], [5.2, 0], [3.6, -1.15], [-3.6, -1.15]].map(([x, z]) => new THREE.Vector2(x, z)));
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.85, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 2 }); g.rotateX(Math.PI / 2); g.translate(0, 0.85, 0); return g;
})();
const StoneBoat: React.FC<{ p: [number, number, number]; ry: number; t: number; seed: number; rock: THREE.Material; wood: THREE.Material }> = ({ p, ry, t, seed, rock, wood }) => {
  const stones = useMemo(() => { const R = rnd(seed), out: [number, number, number, number][] = []; for (let i = 0; i < 26; i++) out.push([-3.2 + R() * 6.2, 0.95 + R() * 0.45, (R() - 0.5) * 1.6, 0.22 + R() * 0.28]); return out; }, [seed]);
  const bob = 0.05 * Math.sin(t * 1.6 + seed);
  return (
    <group position={[p[0], p[1] - 0.45 + bob, p[2]]} rotation={[0.01 * Math.sin(t * 1.3 + seed), ry, 0.015 * Math.sin(t * 1.1 + seed)]}>
      <mesh geometry={hullGeo} material={wood} castShadow receiveShadow />
      {stones.map(([x, y, z, r], i) => <mesh key={i} material={rock} position={[x, y, z]} rotation={[i, i * 1.7, i * 0.6]} scale={[r * 1.3, r, r * 1.1]} castShadow><dodecahedronGeometry args={[1, 0]} /></mesh>)}
      <Labourer action="push" p={[4.3, 0.9, 0]} ry={-Math.PI / 2} t={t} seed={seed + 3} />
      <mesh material={wood} position={[5.4, 0.2, 0.5]} rotation={[0, 0, 0.5]} scale={[0.05, 6, 0.05]}><cylinderGeometry /></mesh>
    </group>
  );
};
export const StoneBoatScene: React.FC<SceneProps> = ({ sa, ka, dt, t }) => {
  const am = useAnicutMats(sa, dt), sm0 = useSiteMats(sa, dt);
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ color: "#6B4A30", roughness: 0.85 }), []);
  return (
    <>
      <KalLight a={ka} at={[0, 0, 0, 0, 0, 0]} az={2.5} span={60} sun={3.8} exposure={0.82} minEl={0.3} env={0.6} />
      <Terrain h={(x, z) => (z < -40 ? 1.2 : -1.5)} x0={-300} x1={300} z0={-300} z1={300} dx={3} m={sm0.sand} />
      <ShapeWater a={ka} y={0} outline={[[-300, -39], [300, -39], [300, 300], [-300, 300]]} t={t} color="#5C6D72" distortion={1.2} size={1.1} speed={0.8} env={0.8} rough={0.25} />
      {/* the work beyond: the temporary bund and the wall going up on it */}
      <mesh material={am.stone} position={[0, 1.6, -46]} scale={[160, 3.2, 6]} castShadow receiveShadow><boxGeometry /></mesh>
      {[-30, -8, 14, 36].map((x, i) => <Labourer key={i} action={i % 2 ? "carry" : "hammer"} p={[x, 3.2, -46]} ry={0.2} t={t} seed={60 + i} />)}
      <StoneBoat p={[-6 + t * 1.2, 0, -12]} ry={0.05} t={t} seed={3} rock={am.boulder} wood={wood} />
      <StoneBoat p={[16 + t * 0.9, 0, -24]} ry={-0.08} t={t} seed={8} rock={am.boulder} wood={wood} />
    </>
  );
};

import { DowLook } from "../../kit";
export const SLUICE_LOOKS: DowLook[] = [
  { id: "sluice-build", Scene: SluiceBuildScene, cam: [MID + 17, 9, 30, MID - 6, 1.2, 4, 42, 0.02], t: 3, sky: "cloud", haze: [120, 1400], hazeColor: "#D8C8AE", glow: 0.12,
    label: "Under-sluices", tags: [{ t: "6 ft vents (tunnels)", at: [ventX(2), 1.2, D], dy: -190 }, { t: "Solid wall", at: [-12, CREST, 3], dy: -150 }] },
  { id: "boats-stone", Scene: StoneBoatScene, cam: [-6, 3.6, 12, 4, 0.9, -16, 40, 0.04], t: 3, sky: "cloud", haze: [120, 1600], hazeColor: "#D8C8AE", glow: 0.12,
    label: "By boat", tags: [{ t: "Stone by boat", at: [-2.4, 1.6, -12], dy: -170 }] },
];
