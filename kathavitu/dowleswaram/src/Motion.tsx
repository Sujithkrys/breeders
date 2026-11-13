// DowMotion: a 5 s motion test of the rigged labourer (people.tsx) - a small works site in golden light, a crew at
// work, the camera slowly pushing in. props { quick: true } = the 3 s, 3-man first cut (walk, carry, dig).
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, getInputProps, useCurrentFrame, useVideoConfig } from "remotion";
import { KalLight, groundMat, useGround } from "../../kaleshwaram/src/env";
import { DowScene } from "./Look";
import { DowLook, SceneProps, triMat } from "./kit";
import { Action, Labourer, labourerTravel } from "./people";
import { Blocks, Rocks, pilePts, stackBlocks } from "./scenes/works/common";

const QUICK_CAM = (k: number) => [lerp(0.9, 0.6, k), lerp(2.9, 2.5, k), lerp(7.6, 6.3, k), -0.3, 0.8, -1.2, 36, 0.15];
const FULL_CAM = (k: number) => [lerp(0.7, 0.45, k), lerp(5.2, 4.3, k), lerp(11.8, 9.6, k), 0.1, 0.55, -1.4, 40, 0.12];
function lerp(a: number, b: number, k: number) { return a + (b - a) * k; }

const QuickScene: React.FC<SceneProps> = ({ ka, dt, cam, t }) => {
  const gr = useGround();
  const m = useMemo(() => ({
    ground: gr ? groundMat(gr, "sand", 200, 200, 3.2, "#E3CDB0") : new THREE.MeshStandardMaterial({ color: "#B59A78", roughness: 1 }),
    rough: triMat(dt, "rubble", 0.9, "#D8B490", 1.1),
    soil: gr ? groundMat(gr, "mud", 3, 3, 1.5, "#B89878") : new THREE.MeshStandardMaterial({ color: "#7A6048", roughness: 1 }),
  }), [gr, dt]);
  const heap = useMemo(() => pilePts([1.4, 0, -1.6], 0.9, 0.5, 70, 9, 0.08, 0.2), []);
  return (
    <>
      <KalLight a={ka} at={cam} az={-1.0} span={12} sun={3.6} exposure={0.8} minEl={0.22} env={0.65} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={m.ground} receiveShadow><planeGeometry args={[200, 200]} /></mesh>
      {/* loose earth where the digger works */}
      <mesh position={[0.55, -0.06, 1.0]} scale={[0.9, 0.17, 1.0]} material={m.soil} receiveShadow castShadow><sphereGeometry args={[1, 24, 12]} /></mesh>
      <Rocks pts={heap} m={m.rough} seed={9} />
      <Labourer action="dig" p={[-0.75, 0, 0.55]} ry={1.15} t={t} seed={1} />
      <Labourer action="walk" p={[-2.6, 0, -2.4]} ry={1.35} t={t} seed={2} phase={0.2} />
      <Labourer action="carry" p={[1.1, 0, -4.6]} ry={-0.3} t={t} seed={3} phase={0.6} />
    </>
  );
};

// a small tram wagon of dressed stone (simplified from the railway scene's wagon)
const Wagon: React.FC<{ m: Record<string, THREE.Material>; dist: number }> = ({ m, dist }) => {
  const L = 1.6, W = 1.05, R = 0.22, deck = 0.62, spin = -dist / R;
  return (
    <group>
      {[-0.52, 0.52].map((z) => [-1, 1].map((sx) => <mesh key={`${z}${sx}`} position={[sx * 0.46, R, z]} rotation={[spin, 0, Math.PI / 2]} material={m.iron} castShadow><cylinderGeometry args={[R, R, 0.07, 22]} /></mesh>))}
      {[-1, 1].map((sx) => <mesh key={sx} position={[sx * 0.4, deck - 0.12, 0]} material={m.dark} castShadow><boxGeometry args={[0.12, 0.13, L + 0.15]} /></mesh>)}
      <mesh position={[0, deck, 0]} material={m.planks} castShadow receiveShadow><boxGeometry args={[W, 0.06, L]} /></mesh>
      {[-1, 1].map((sz) => <mesh key={sz} position={[0, deck + 0.2, sz * (L / 2 - 0.03)]} material={m.planks} castShadow><boxGeometry args={[W, 0.34, 0.06]} /></mesh>)}
      {[-1, 1].map((sx) => <mesh key={sx} position={[sx * (W / 2 - 0.03), deck + 0.12, 0]} material={m.planks} castShadow><boxGeometry args={[0.05, 0.2, L]} /></mesh>)}
      <Blocks b={[[-0.22, deck + 0.03, -0.3, 0.45, 0.36, 0.6, 0.03], [0.24, deck + 0.03, -0.32, 0.42, 0.34, 0.55, -0.04], [0.0, deck + 0.03, 0.38, 0.8, 0.38, 0.5, 0.02]]} m={m.dressed} />
    </group>
  );
};

const FullScene: React.FC<SceneProps> = ({ ka, dt, cam, t }) => {
  const gr = useGround();
  const m = useMemo(() => ({
    ground: gr ? groundMat(gr, "sand", 200, 200, 3.2, "#E3CDB0") : new THREE.MeshStandardMaterial({ color: "#B59A78", roughness: 1 }),
    rough: triMat(dt, "rubble", 0.9, "#D8B490", 1.1),
    dressed: triMat(dt, "cutStone", 1.6, "#F4D2AC", 0.6),
    soil: gr ? groundMat(gr, "mud", 6, 6, 1.6, "#A88868") : new THREE.MeshStandardMaterial({ color: "#7A6048", roughness: 1 }),
    planks: triMat(dt, "planks", 0.9, "#B89C7E", 1.1), dark: triMat(dt, "planks", 0.9, "#7A6048", 1.1),
    iron: new THREE.MeshStandardMaterial({ color: "#2E2824", metalness: 0.4, roughness: 0.6 }),
    trunk: new THREE.MeshStandardMaterial({ color: "#4A3E32", roughness: 1 }), leaf: new THREE.MeshStandardMaterial({ color: "#4E5A2E", roughness: 0.9, side: THREE.DoubleSide }),
  }), [gr, dt]);
  const P = useMemo(() => ({
    berm: [...pilePts([-0.2, 0, 2.4], 2.4, 0.2, 520, 21, 0.04, 0.11)].filter((q) => Math.hypot(q[0] + 0.2, q[2] - 2.4) > 1.6),
    pick: pilePts([-1.42, 0, -1.3], 0.35, 0.18, 14, 31, 0.08, 0.14),
    land: pilePts([1.35, 0, -3.35], 0.8, 0.4, 60, 32, 0.1, 0.2),
    stack: stackBlocks([-3.2, 0, -9.0], 2, 3, 2, 0.8, 0.45, 0.55, 5, 0.3),
  }), []);
  // pusher: walks +x from x = -3.2 at z = -4.6, the wagon just ahead of his hands
  const pushX = -3.4 + labourerTravel("push", t, 0.1, 1, 6);
  return (
    <>
      <KalLight a={ka} at={cam} az={-1.0} span={14} sun={3.6} exposure={0.8} minEl={0.22} env={0.65} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={m.ground} receiveShadow><planeGeometry args={[200, 200]} /></mesh>
      {/* the pit: dark dug earth, a berm of loose spoil around it */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.2, 0.004, 2.4]} material={m.soil} receiveShadow><circleGeometry args={[1.7, 40]} /></mesh>
      <Rocks pts={P.berm} m={m.soil} seed={21} flat={0.5} />
      <Labourer action="dig" p={[-1.25, 0, 2.5]} ry={1.25} t={t} seed={1} />
      <Labourer action="dig" p={[0.95, 0, 2.05]} ry={-1.75} t={t} seed={7} phase={0.45} tint={{ turban: "#B8873A" }} />
      {/* stone dresser at a block */}
      <group position={[1.75, 0, -0.5]} rotation={[0, -1.45, 0]}><Blocks b={[[0, 0, 0.62, 0.8, 0.55, 0.5, 0]]} m={m.dressed} /></group>
      <Labourer action="hammer" p={[1.75, 0, -0.5]} ry={-1.45} t={t} seed={4} />
      {/* stone thrower: picks from the small pile at his feet, heaves onto the heap */}
      <Rocks pts={P.pick} m={m.rough} seed={31} />
      <Rocks pts={P.land} m={m.rough} seed={32} />
      <Labourer action="throw" p={[-1.8, 0, -1.0]} ry={2.2} t={t} seed={5} phase={0.15} tint={{ turban: "#2B3566" }} />
      {/* rope hauler */}
      <group position={[-0.6, 0, -2.4]} rotation={[0, -2.6, 0]}>
        {[-0.3, 0.3].map((x) => <mesh key={x} position={[x, 0.08, 4.3]} rotation={[Math.PI / 2, 0, 0]} material={m.dark} castShadow><cylinderGeometry args={[0.08, 0.08, 1.2, 10]} /></mesh>)}
        <Blocks b={[[0, 0.15, 4.3, 0.9, 0.55, 0.7, 0]]} m={m.dressed} />
      </group>
      <Labourer action="pull" p={[-0.6, 0, -2.4]} ry={-2.6} t={t} seed={8} />
      {/* basket lifter */}
      <Labourer action="lift" p={[0.4, 0, -0.9]} ry={0.5} t={t} seed={9} phase={0.05} />
      {/* wagon and its pusher */}
      <group position={[pushX, 0, -6.8]} rotation={[0, Math.PI / 2, 0]}>
        <group position={[0, 0, 0.62 + 0.8]}><Wagon m={m} dist={pushX} /></group>
      </group>
      <Labourer action="push" p={[-3.4, 0, -6.8]} ry={Math.PI / 2} t={t} seed={6} phase={0.1} />
      {/* head-load carriers coming in */}
      <Labourer action="carry" p={[2.2, 0, -6.4]} ry={-0.2} t={t} seed={3} phase={0.6} />
      <Labourer action="carry" p={[1.25, 0, -8.9]} ry={-0.1} t={t} seed={2} phase={0.37} speed={0.8} tint={{ turban: "#1C1814" }} />
      {/* foreman idling, looking around */}
      <Labourer action="idle" p={[1.45, 0, 4.4]} ry={-2.7} t={t} seed={10} tint={{ turban: "#EADCC4" }} />
      <Blocks b={P.stack} m={m.dressed} />
    </>
  );
};


// debug: one man doing one action up close (props { solo: "hammer" }); frames step through his cycle
const SoloScene: React.FC<SceneProps & { act: Action }> = ({ ka, dt, cam, t, act }) => {
  const m = useMemo(() => ({ dressed: triMat(dt, "cutStone", 1.6, "#F4D2AC", 0.6), planks: triMat(dt, "planks", 0.9, "#B89C7E", 1.1), dark: triMat(dt, "planks", 0.9, "#7A6048", 1.1), iron: new THREE.MeshStandardMaterial({ color: "#2E2824", roughness: 0.6 }) }), [dt]);
  const tr = labourerTravel(act, t, 0, 1, 1);
  return (
    <>
      <KalLight a={ka} at={cam} az={-0.4} span={6} sun={3.4} exposure={0.85} minEl={0.3} env={0.8} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[60, 60]} /><meshStandardMaterial color="#9C8A74" roughness={1} /></mesh>
      {act === "hammer" ? <Blocks b={[[0, 0, 0.62, 0.8, 0.55, 0.5, 0]]} m={m.dressed} /> : null}
      {act === "push" ? <group position={[0, 0, tr + 1.42]}><Wagon m={m} dist={tr} /></group> : null}
      <Labourer action={act} t={t} seed={1} />
    </>
  );
};

export const DowMotionComp: React.FC = () => {
  const f = useCurrentFrame(), { fps, durationInFrames } = useVideoConfig();
  const p = getInputProps() as { quick?: boolean; solo?: Action; az?: number };
  const quick = !!p.quick, t = f / fps, k = Math.min(1, f / Math.max(1, (quick ? 90 : durationInFrames) - 1));
  const kk = k * k * (3 - 2 * k);
  const L: DowLook = useMemo(() => ({ id: "motion", Scene: p.solo ? ((sp: SceneProps) => <SoloScene {...sp} act={p.solo!} />) : quick ? QuickScene : FullScene, cam: [0, 0, 0, 0, 0, 0, 35], haze: [40, 400], hazeColor: "#D2B08A", glow: 0.1 }), [quick, p.solo]);
  let cam = quick ? QUICK_CAM(kk) : FULL_CAM(kk);
  if (p.solo) { const z = labourerTravel(p.solo, t, 0, 1, 1), a = p.az ?? 0.9; cam = [Math.sin(a) * 3.6, 1.5, z + Math.cos(a) * 3.6, 0, 0.75, z, 38, 0]; }
  return (
    <AbsoluteFill style={{ background: "#B9B3AC" }}>
      <DowScene L={L} cam={cam} t={t} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 58%, rgba(8,10,14,0.3) 100%)", pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
