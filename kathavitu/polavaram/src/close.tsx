// Close, ground-level construction scenes for the Polavaram frames (metres, y up, river flowing towards +z). Each
// variant is one dense, readable subject like the reference videos: real machines, real surfaces, people at work.
import React, { useMemo } from "react";
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Character } from "../../../src/lift/people";
import { box, extrudeZY, TexSet, worldUV } from "./kit";
import { TrenchCutter, vm } from "./vehicles";
import { DumpTruck2 as DumpTruck, Excavator2 as Excavator, Roller2 as Roller } from "./machines";
import { Barriers, Formwork, LightMast, MixerTruck, RebarCage, Scaffold, TowerCrane } from "./detail";
import { FlowArrows } from "./site";

export type CloseKind = "coffer2" | "trench" | "ghost" | "ghostRed" | "dump" | "under" | "dig" | "piers" | "coffer" | "bed" | "cutter" | "roller" | "flood" | "breach";
type T = { concrete: TexSet; deck: TexSet; rock: TexSet; sand: TexSet; water: THREE.Texture };

function useCloseMats(t: T, foam: THREE.Texture) {
  return useMemo(() => {
    const wn = (r: number) => { const n = t.water.clone(); n.repeat.set(r, r); n.needsUpdate = true; return n; };
    return {
      concrete: new THREE.MeshStandardMaterial({ ...t.concrete, color: "#E6E1D7", aoMapIntensity: 0.7 }),
      sand: new THREE.MeshStandardMaterial({ ...t.sand, color: "#C8B08A" }),
      wetSand: new THREE.MeshStandardMaterial({ ...t.sand, color: "#8F7A5C", roughness: 0.55 }),
      clay: new THREE.MeshStandardMaterial({ ...t.sand, color: "#8B5E3B" }),
      rock: new THREE.MeshStandardMaterial({ ...t.rock, color: "#A99F90" }),
      river: new THREE.MeshStandardMaterial({ color: "#3A6C6E", roughness: 0.06, metalness: 0.1, normalMap: wn(1), normalScale: new THREE.Vector2(1.3, 1.3) }),
      riverDeep: new THREE.MeshStandardMaterial({ color: "#4F9AA6", roughness: 0.1, transparent: true, opacity: 0.32, depthWrite: false }),
      brown: new THREE.MeshStandardMaterial({ color: "#6E5133", roughness: 0.25, metalness: 0.05, normalMap: wn(1), normalScale: new THREE.Vector2(2.4, 2.4) }),
      // the torrent: glossy brown water with fast-moving ripples, thin white streaks over it (not a solid foam sheet)
      heavy: new THREE.MeshStandardMaterial({ color: "#2F5E66", roughness: 0.08, metalness: 0.12, normalMap: wn(1), normalScale: new THREE.Vector2(2.2, 2.2) }),
      heavyFast: new THREE.MeshStandardMaterial({ color: "#3C7076", roughness: 0.1, metalness: 0.1, normalMap: wn(3), normalScale: new THREE.Vector2(2.4, 2.4) }),
      brownFast: new THREE.MeshStandardMaterial({ color: "#4A321C", roughness: 0.22, metalness: 0, envMapIntensity: 0.45, normalMap: wn(3), normalScale: new THREE.Vector2(1.8, 1.8) }),
      streaks: new THREE.MeshStandardMaterial({ color: "#E9DFCF", roughness: 0.7, alphaMap: foam, transparent: true, opacity: 0.22, depthWrite: false }),
      brownBox: new THREE.MeshStandardMaterial({ color: "#7A5A38", roughness: 0.3, transparent: true, opacity: 0.78 }),
      foamBrown: new THREE.MeshStandardMaterial({ color: "#D9C6A4", roughness: 0.7, alphaMap: foam, transparent: true, opacity: 0.7, depthWrite: false }),
      foam: new THREE.MeshStandardMaterial({ color: "#F4F7F6", roughness: 0.7, alphaMap: foam, transparent: true, depthWrite: false }),
      slurry: new THREE.MeshStandardMaterial({ color: "#6F5B3F", roughness: 0.2, metalness: 0.05 }),
      puddle: new THREE.MeshStandardMaterial({ color: "#5D7C80", roughness: 0.05, metalness: 0.2 }),
      grass: new THREE.MeshStandardMaterial({ ...t.sand, color: "#5E7A3A" }),
      clayDark: new THREE.MeshStandardMaterial({ ...t.sand, color: "#74492C" }),
      stoneDark: new THREE.MeshStandardMaterial({ ...t.rock, color: "#6F6556" }),
      stoneLight: new THREE.MeshStandardMaterial({ ...t.rock, color: "#C9BBA2" }),
      stake: new THREE.MeshStandardMaterial({ color: "#E9E4D8", roughness: 0.7 }),
      flag: new THREE.MeshStandardMaterial({ color: "#FF6A1A", roughness: 0.6 }),
      slurryGlass: new THREE.MeshStandardMaterial({ color: "#6E5A3E", roughness: 0.25, transparent: true, opacity: 0.55, depthWrite: false }),
      mudDot: new THREE.MeshStandardMaterial({ color: "#8A6E48", roughness: 0.6 }),
      stone: (() => { const st = new THREE.MeshStandardMaterial({ ...t.rock, color: "#C4BBAE", roughness: 0.92 }); return st; })(),
    };
  }, [t, foam]);
}
// ground: a big textured slab with gentle noise, top at y = 0
const Ground: React.FC<{ m: THREE.Material; size?: number; at?: [number, number] }> = ({ m, size = 400, at = [0, 0] }) => {
  const g = useMemo(() => {
    const p = new THREE.PlaneGeometry(size, size, 120, 120); p.rotateX(-Math.PI / 2); p.translate(at[0], 0, at[1]);
    const a = p.attributes.position;
    for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i); a.setY(i, 0.25 * Math.sin(x * 0.21) * Math.cos(z * 0.17) + 0.12 * Math.sin(x * 0.9 + z * 0.7)); }
    p.computeVertexNormals(); return worldUV(p, 5);
  }, [size, at]);
  return <mesh geometry={g} material={m} receiveShadow />;
};
const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
// quarry rock: a fine sphere pushed by smooth noise (so the surface stays whole) and cut by a few flat planes for the
// broken faces; four variants, instanced with varied scale and turn
const rockGeo = (seed: number) => {
  const g = mergeVertices(new THREE.IcosahedronGeometry(1, 4)), p = g.attributes.position, v = new THREE.Vector3();
  const r = rng(seed * 7 + 3), planes = Array.from({ length: 5 }, () => ({ n: new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize(), d: 0.62 + r() * 0.25 }));
  const n3 = (x: number, y: number, z: number) => Math.sin(x * 2.1 + seed) * Math.cos(y * 2.3 - seed) * Math.sin(z * 1.9 + seed * 0.5) + 0.35 * Math.sin(x * 5.3 + y * 4.1 + seed) * Math.cos(z * 4.7);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    v.multiplyScalar(1 + 0.16 * n3(v.x, v.y, v.z));
    for (const pl of planes) { const d = v.dot(pl.n); if (d > pl.d) v.addScaledVector(pl.n, pl.d - d); }
    v.y *= 0.72; p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals(); return g;
};
const rockCache: THREE.BufferGeometry[] = [];
const Rocks: React.FC<{ pts: [number, number, number, number][]; m: THREE.Material }> = ({ pts, m }) => {
  const meshes = useMemo(() => [0, 1, 2, 3].map((v) => {
    const mine = pts.filter((_, k) => k % 4 === v), mesh = new THREE.InstancedMesh((rockCache[v] ??= rockGeo(v + 1)), m, Math.max(1, mine.length)), o = new THREE.Object3D();
    mine.forEach(([x, y, z, s], k) => { o.position.set(x, y, z); o.scale.set(s * (0.9 + 0.2 * Math.sin(k)), s, s * (0.9 + 0.2 * Math.cos(k))); o.rotation.set(Math.sin(k * 3.1) * 0.6, k * 1.7, Math.cos(k * 2.3) * 0.5); o.updateMatrix(); mesh.setMatrixAt(k, o.matrix); });
    mesh.count = mine.length; mesh.castShadow = mesh.receiveShadow = true; return mesh;
  }), [pts, m]);
  return <>{meshes.map((im, k) => <primitive key={k} object={im} />)}</>;
};
const Water: React.FC<{ x0: number; x1: number; z0: number; z1: number; y: number; m: THREE.Material; size?: number }> = ({ x0, x1, z0, z1, y, m, size = 30 }) => {
  const g = useMemo(() => { const p = new THREE.PlaneGeometry(x1 - x0, z1 - z0); p.rotateX(-Math.PI / 2); p.translate((x0 + x1) / 2, y, (z0 + z1) / 2); return worldUV(p, size); }, [x0, x1, z0, z1, y, size]);
  return <mesh geometry={g} material={m} receiveShadow />;
};
// the torrent through the cofferdam gap: a strip dropping from the flood level to the river below (built once)
let breachSheet: THREE.BufferGeometry | null = null;
const BREACH_SHEET = () => {
  if (breachSheet) return breachSheet;
  const pts: [number, number][] = [[-30, 7.2], [-10, 6.6], [0, 4.5], [10, 0.5], [30, -1.6], [70, -1.9]];
  const geo = new THREE.PlaneGeometry(1, 1, 10, pts.length - 1), p = geo.attributes.position, uv = geo.attributes.uv;
  for (let j = 0; j <= pts.length - 1; j++) for (let i = 0; i <= 10; i++) { const k = j * 11 + i; p.setXYZ(k, -14 + 2.8 * i, pts[j][1], pts[j][0]); uv.setXY(k, (-14 + 2.8 * i) / 30, pts[j][0] / 30); }
  geo.computeVertexNormals();
  return (breachSheet = geo);
};
// inside the trench, cut open like the reference: the cutter frame's two toothed wheels turn against each other and
// chew down through the sand while mud rides up the hose (first 55%), then a concrete pipe fills the trench from the
// bottom up and the mud is pushed out at the top. The scene slides up so the camera stays on the work.
const DEPTH = 34;
const TrenchSection: React.FC<{ m: ReturnType<typeof useCloseMats>; rock: TexSet; u: number }> = ({ m, rock, u }) => {
  const cut = Math.min(1, u / 0.55), pour = Math.max(0, (u - 0.6) / 0.4);
  const d = 4 + (DEPTH - 4) * cut;                       // cutter depth
  const conc = DEPTH * pour;                             // concrete height from the bottom
  const lift = (pour > 0 ? DEPTH - conc * 0.7 : d) - 6;  // follow the cutter, then the rising concrete
  const sandMats = useMemo(() => ["#C9B48D", "#B8A07A", "#A38A66"].map((c) => new THREE.MeshStandardMaterial({ ...(m.sand as THREE.MeshStandardMaterial), color: c })), [m]);
  const rockMat = useMemo(() => new THREE.MeshStandardMaterial({ ...rock, color: "#8E8578" }), [rock]);
  const wheel = useMemo(() => {
    const g = new THREE.Group();
    return g;
  }, []);
  void wheel;
  const spin = u * 40;
  return (
    <group position={[0, lift, 0]}>
      {/* ground in section: three sand bands down to rock, the trench slot 1.2 m wide between x = -3 and 3 */}
      {[[0, -12, 0], [-12, -24, 1], [-24, -DEPTH, 2]].map(([y0, y1, k]) => (
        <React.Fragment key={k}>
          <mesh geometry={box(17, y0 - y1, 14, -11.5, (y0 + y1) / 2, -6.4, 5)} material={sandMats[k]} receiveShadow castShadow />
          <mesh geometry={box(17, y0 - y1, 14, 11.5, (y0 + y1) / 2, -6.4, 5)} material={sandMats[k]} receiveShadow castShadow />
          <mesh geometry={box(6, y0 - y1, 6.4, 0, (y0 + y1) / 2, -9.8, 5)} material={sandMats[k]} receiveShadow />
        </React.Fragment>
      ))}
      <mesh geometry={box(40, 12, 14, 0, -DEPTH - 6, -6.4, 6)} material={rockMat} receiveShadow />
      {/* slurry fills the dug part, concrete rises in it later */}
      <mesh position={[0, -(d - 0.5) / 2, -3.3]} material={m.slurryGlass}><boxGeometry args={[6, d - 0.5, 6.6]} /></mesh>
      {conc > 0 ? <mesh position={[0, -DEPTH + conc / 2, -3.3]} material={m.concrete} castShadow receiveShadow><boxGeometry args={[5.98, conc, 6.5]} /></mesh> : null}
      {/* guide walls at the top */}
      {[-1, 1].map((s) => <mesh key={s} geometry={box(1.2, 1.4, 14, s * 3.6, 0.7, -6.4, 3)} material={m.concrete} castShadow />)}
      {/* the cutter frame on its cables, wheels at the bottom spinning in opposite directions, mud hose */}
      {pour === 0 ? (
        <group position={[0, -d, -3.3]}>
          <mesh position={[0, 4.2, 0]} material={vm().yellow} castShadow><boxGeometry args={[2.6, 7, 1.0]} /></mesh>
          <mesh position={[0, 8.6, 0]} material={vm().dark} castShadow><boxGeometry args={[1.6, 1.6, 0.9]} /></mesh>
          {[-0.75, 0.75].map((x, k) => (
            <group key={x} position={[x, 0.6, 0]} rotation={[0, 0, (k ? -1 : 1) * spin]}>
              <mesh material={vm().dark} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.7, 0.7, 1.1, 20]} /></mesh>
              {Array.from({ length: 10 }, (_, j) => { const a = (j / 10) * Math.PI * 2; return <mesh key={j} position={[Math.cos(a) * 0.8, Math.sin(a) * 0.8, 0]} rotation={[0, 0, a]} material={vm().steel}><boxGeometry args={[0.28, 0.12, 1.15]} /></mesh>; })}
            </group>
          ))}
          {[-0.3, 0.3].map((x) => <mesh key={x} position={[x, 8 + d / 2, 0]} material={vm().dark}><cylinderGeometry args={[0.07, 0.07, d + 8, 8]} /></mesh>)}
          {Array.from({ length: 10 }, (_, j) => { const y = ((j / 10 + u * 6) % 1) * (d + 6); return <mesh key={j} position={[0.3, 1.5 + y, 0.12]} material={m.mudDot}><sphereGeometry args={[0.13, 10, 8]} /></mesh>; })}
        </group>
      ) : (
        <mesh position={[0, -DEPTH / 2 + conc / 2 + 2, -3.3]} material={vm().steel} castShadow><cylinderGeometry args={[0.25, 0.25, DEPTH - conc + 4, 14]} /></mesh>
      )}
    </group>
  );
};
// both cofferdams, upstream and downstream, pushed out from the two banks until they meet: each arm grows, a truck at
// its tip tips load after load, the rocks tumble down the end slope into the river, and the current squeezes through
// the shrinking gap
const RIV = 110;
const Cofferdams: React.FC<{ m: ReturnType<typeof useCloseMats>; u: number }> = ({ m, u }) => {
  const reach = Math.min(1, 0.12 + u * 1.0) * RIV;             // how far each arm has come out from its bank
  const arms = [-62, 62].flatMap((z) => [-1, 1].map((sx) => ({ z, sx })));
  const rocks: [number, number, number, number][] = [];
  arms.forEach(({ z, sx }, a) => {
    const tipX = sx * (RIV - reach);
    for (let i = 0; i < 9; i++) {
      const p = (u * 3.2 + i / 9 + a * 0.13) % 1;              // each rock's way from the truck bed into the water
      rocks.push([tipX - sx * (1 + p * 7), 7.5 - p * p * 9.5, z + ((i * 37) % 9) - 4, 0.7 + ((i * 13) % 5) * 0.12]);
    }
  });
  return (
    <>
      <Water x0={-700} x1={700} z0={-900} z1={900} y={-1} m={m.river} size={40} />
      {[-1, 1].map((sx) => <mesh key={sx} geometry={box(400, 22, 1800, sx * (RIV + 200), -2, 0, 8)} material={m.sand} receiveShadow />)}
      {[-1, 1].map((sx) => <mesh key={`g${sx}`} geometry={box(390, 1, 1800, sx * (RIV + 205), 9.5, 0, 8)} material={m.grass} receiveShadow />)}
      {arms.map(({ z, sx }, a) => {
        const x0 = sx * RIV + sx * 4, x1 = sx * (RIV - reach);
        return (
          <group key={a}>
            <mesh geometry={extrudeZY([[z - 22, -12], [z + 22, -12], [z + 6, 8], [z - 6, 8]], Math.min(x0, x1), Math.max(x0, x1), 6)} material={m.rock} castShadow receiveShadow />
            <DumpTruck p={[x1 + sx * 9, 8, z]} ry={sx * Math.PI / 2} tip={0.55 + 0.45 * Math.sin(u * 18 + a)} load={false} />
          </group>
        );
      })}
      <Rocks pts={rocks} m={m.stone} />
      <FlowArrows y={-0.6} size={9} every={2.4} shift={u * 3} color="#47B4FF" pts={[[0, -300], [0, 300]]} />
    </>
  );
};
// the dam drawn as a see-through outline across the river: glassy body and bright edges, red when it fails
const GhostDam: React.FC<{ red: number }> = ({ red }) => {
  const { geo, edges } = useMemo(() => {
    const g = extrudeZY([[-55, -2], [55, -2], [8, 26], [-8, 26]], -100, 100, 10);
    return { geo: g, edges: new THREE.EdgesGeometry(g, 30) };
  }, []);
  const c = new THREE.Color("#7FD4FF").lerp(new THREE.Color("#FF4A3A"), red);
  return (
    <>
      <mesh geometry={geo}><meshStandardMaterial color={c} transparent opacity={0.16 + 0.1 * red} roughness={0.2} depthWrite={false} emissive={c} emissiveIntensity={0.25} /></mesh>
      <lineSegments geometry={edges}><lineBasicMaterial color={c} toneMapped={false} /></lineSegments>
    </>
  );
};
// a person: the Mixamo site worker (hard hat, hi-vis vest)
const Worker: React.FC<{ p: [number, number, number]; ry: number; anim?: string; t?: number }> = ({ p, ry, anim = "idle", t = 1.3 }) => <Character who="pete" anim={anim} t={t} p={p} ry={ry} />;

// u: 0..1 progress through the shot (the film animates the truck tipping with it)
export const Close: React.FC<{ kind: CloseKind; t: T; foam: THREE.Texture; u?: number }> = ({ kind, t, foam, u = 1 }) => {
  const m = useCloseMats(t, foam);
  // the water flows: normal maps and foam slide with the shot
  for (const w of [m.river, m.brown]) if (w.normalMap) w.normalMap.offset.set(u * 1.6, u * 0.4);
  if (m.foam.alphaMap) m.foam.alphaMap.offset.set(0, -u * 3);
  if (m.foamBrown.alphaMap) m.foamBrown.alphaMap.offset.set(0, -u * 5);
  if (m.brownFast.normalMap) m.brownFast.normalMap.offset.set(0, -u * 6);
  if (m.heavy.normalMap) m.heavy.normalMap.offset.set(u * 0.8, -u * 2);
  if (m.heavyFast.normalMap) m.heavyFast.normalMap.offset.set(0, -u * 7);
  switch (kind) {
    case "trench": return <TrenchSection m={m} rock={t.rock} u={u} />;
    case "coffer2": return <Cofferdams m={m} u={u} />;
    // the Godavari in full flow at the dam site, with the dam that has to stand here drawn as a see-through outline;
    // "ghostRed": the outline turns red as the current pours straight through it (you can't build in running water)
    case "ghost":
    case "ghostRed": {
      const red = kind === "ghostRed", k = red ? Math.min(1, u * 3) : 0;
      return (
        <>
          <Water x0={-600} x1={600} z0={-900} z1={900} y={0} m={m.river} size={30} />
          {[-1, 1].map((sx) => <mesh key={sx} geometry={box(400, 30, 1800, sx * 300, -6, 0, 8)} material={m.sand} receiveShadow />)}
          {[-1, 1].map((sx) => <mesh key={`g${sx}`} geometry={box(380, 1, 1800, sx * 310, 9.5, 0, 8)} material={m.grass} receiveShadow />)}
          {[-60, -20, 20, 60].map((x, i) => <mesh key={x} position={[x, 0.08, (i - 1.5) * 30]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.3, 6, 1]} material={m.foam}><circleGeometry args={[8, 24]} /></mesh>)}
          <GhostDam red={k} />
          <FlowArrows y={0.4} size={9} every={2.2} shift={u * 4} color={red ? "#FF6A4A" : "#47B4FF"} pts={[[-50, -320], [-50, 320]]} />
          <FlowArrows y={0.4} size={9} every={2.2} shift={u * 4} color={red ? "#FF6A4A" : "#47B4FF"} pts={[[0, -320], [0, 320]]} />
          <FlowArrows y={0.4} size={9} every={2.2} shift={u * 4} color={red ? "#FF6A4A" : "#47B4FF"} pts={[[50, -320], [50, 320]]} />
        </>
      );
    }
    // a kathavitu dump truck on the bank tips rocks into the Godavari; the current is already carrying them off
    case "dump": {
      const r = rng(3), rocks: [number, number, number, number][] = [];
      for (let i = 0; i < 34; i++) {
        const x0 = -5.5 + r() * 5, sz = 0.35 + r() * 0.45, start = 0.18 + (i / 34) * 0.55, p = Math.max(0, Math.min(1, (u - start) / 0.22));
        if (u < start) continue;
        const z = 10.5 - p * 9, y = p < 1 ? 3.6 + 1.2 * p - 7.0 * p * p : -1.2, drift = Math.max(0, u - start - 0.22) * 18;
        rocks.push([x0 - drift, y, z - r() * 1.5, sz]);
      }
      return (
        <>
          <mesh geometry={extrudeZY([[-60, -12], [60, -12], [60, 2.6], [12, 2.6], [8, -3], [-60, -3]], -16, 30, 5)} material={m.sand} receiveShadow castShadow />
          <Ground m={m.sand} at={[0, 70]} size={140} />
          <Water x0={-200} x1={200} z0={-200} z1={6} y={-1.2} m={m.river} />
          <Rocks pts={rocks} m={m.stone} />
          <DumpTruck p={[-3, 2.6, 22]} ry={0} tip={0.35 + 0.65 * Math.min(1, u * 1.6)} load={false} brand />
          <mesh position={[-3, -1.1, 3]} rotation={[-Math.PI / 2, 0, 0]} material={m.foam}><circleGeometry args={[5.5, 32]} /></mesh>
          <mesh position={[-11, -1.1, -3]} rotation={[-Math.PI / 2, 0, 0]} scale={[2.2, 0.7, 1]} material={m.foam}><circleGeometry args={[4, 32]} /></mesh>
          <FlowArrows y={-0.9} size={3.2} every={2.6} shift={u * 3} pts={[[18, 4], [2, 2], [-18, 0], [-40, -2]]} />
          <FlowArrows y={-0.9} size={3.2} every={2.6} shift={u * 3} pts={[[22, -6], [4, -7], [-16, -8], [-40, -9]]} />
          <Worker p={[6, 2.6, 22]} ry={-2.4} anim="idle" />
        </>
      );
    }
    // the current carrying the dumped rocks away downstream, each leaving a foam trail
    case "under": {
      const r = rng(9), rocks: [number, number, number, number][] = [], trails: [number, number, number][] = [];
      for (let i = 0; i < 14; i++) { const x = -26 + i * 4.2 + r() * 2 + u * 22, z = -6 + r() * 12; rocks.push([x, -0.9 + 0.15 * Math.sin(u * 20 + i), z, 0.7 + r() * 0.6]); trails.push([x - 3.5, z, 3 + r() * 3]); }
      return (
        <>
          <mesh geometry={extrudeZY([[-60, -12], [60, -12], [60, 2.6], [22, 2.6], [17, -3], [-60, -3]], -120, 120, 5)} material={m.sand} receiveShadow castShadow />
          <Water x0={-300} x1={300} z0={-300} z1={18} y={-1.2} m={m.river} size={30} />
          <Rocks pts={rocks} m={m.stone} />
          {trails.map(([x, z, l], k) => <mesh key={k} position={[x, -1.1, z]} rotation={[-Math.PI / 2, 0, 0]} scale={[l, 0.55, 1]} material={m.foam}><circleGeometry args={[1, 20]} /></mesh>)}
          <FlowArrows y={-1.0} size={3.4} every={2.0} shift={u * 4} pts={[[-30, -14], [40, -14]]} />
          <FlowArrows y={-1.0} size={3.4} every={2.0} shift={u * 4} pts={[[-30, 10], [40, 10]]} />
        </>
      );
    }
    // the dry spillway channel being dug: rock cut, an excavator loading a truck, haul road
    case "dig": {
      return (
        <>
          <Ground m={m.sand} size={300} />
          <mesh geometry={extrudeZY([[-40, 0], [-40, 18], [-16, 18], [-4, 0]], -80, 80, 6)} material={m.rock} receiveShadow castShadow />
          <Excavator p={[-6, 0, -2]} ry={Math.PI / 2 + 0.3} boom={0.7 + 0.18 * Math.sin(u * Math.PI * 3)} arm={-1.0 - 0.35 * Math.sin(u * Math.PI * 3 + 0.8)} slew={-0.6 + 0.55 * Math.sin(u * Math.PI * 1.5)} />
          <DumpTruck p={[3, 0, 4]} ry={0.2} />
          <DumpTruck p={[24 + u * 10, 0, 12 + u * 6]} ry={-0.4} load={false} />
          <Excavator p={[-30, 18, -40]} ry={0.4} boom={0.4} arm={-1.6} />
          <Worker p={[8, 0, 12]} ry={-2.6} anim="inspect" />
          <Barriers p={[12, 0, 18]} ry={0.2} n={9} />
          <LightMast p={[-20, 0, 26]} ry={0.6} />
        </>
      );
    }
    // spillway piers rising: poured concrete below, rebar cages above, formwork and scaffold, tower crane, mixer
    case "piers": {
      return (
        <>
          <Ground m={m.sand} size={300} />
          <mesh geometry={box(90, 3, 60, 0, -1.5, 0, 6)} material={m.concrete} receiveShadow />
          {[-20, 0, 20].map((x, k) => (
            <group key={x}>
              <mesh geometry={box(4.6, (12 - k * 3) * (0.55 + 0.45 * u), 26, x, ((12 - k * 3) * (0.55 + 0.45 * u)) / 2, 0, 4)} material={m.concrete} castShadow receiveShadow />
              <RebarCage p={[x, (12 - k * 3) * (0.55 + 0.45 * u), 0]} w={4.4} d={25} h={8} spacing={0.5} />
              {k === 1 ? <Formwork p={[x + 2.35, 9, 0]} ry={Math.PI / 2} w={25} h={7} /> : null}
              {k === 0 ? <Scaffold p={[x + 3.4, 0, -12]} ry={-Math.PI / 2} bays={10} lifts={6} /> : null}
            </group>
          ))}
          <TowerCrane p={[-10, 0, -22]} ry={0.5 + u * 0.25} h={42} jib={40} trolley={12 + u * 18} hook={18 - u * 6} />
          <MixerTruck p={[14, 0, 22]} ry={-1.2} />
          <Worker p={[2, 0, 16]} ry={-2.9} anim="inspect" />
          <Worker p={[-4, 0, 18]} ry={2.6} anim="idle" t={0.6} />
          <LightMast p={[30, 0, 10]} ry={-0.8} />
        </>
      );
    }
    // the cofferdam advancing across the river: rock fill pushed out from the bank, trucks tipping at its tip
    case "coffer": {
      const r = rng(21), rocks: [number, number, number, number][] = [];
      for (let i = 0; i < 70; i++) rocks.push([-4 + u * 12 + r() * 14, -1 + r() * 4, -8 + r() * 16, 0.5 + r() * 0.8]);
      return (
        <>
          <Water x0={-300} x1={300} z0={-300} z1={300} y={-1} m={m.river} size={40} />
          <mesh geometry={extrudeZY([[-24, -14], [24, -14], [8, 6], [-8, 6]], -120, 2 + u * 12, 6)} material={m.rock} receiveShadow castShadow />
          <mesh geometry={box(140, 0.4, 14, -53, 6.2, 0, 5)} material={m.sand} receiveShadow />
          <Rocks pts={rocks} m={m.stone} />
          <DumpTruck p={[-6 + u * 12, 6.4, 1.5]} ry={-Math.PI / 2} tip={Math.min(1, u * 2) * 0.9} load={u < 0.3} />
          <DumpTruck p={[-16, 6.4, -2]} ry={Math.PI / 2} />
          <DumpTruck p={[-34, 6.4, 2]} ry={-Math.PI / 2} />
          <Roller p={[-50, 6.4, 0]} ry={Math.PI / 2} />
          <mesh position={[18, -0.8, 6]} rotation={[-Math.PI / 2, 0, 0]} material={m.foam}><circleGeometry args={[9, 32]} /></mesh>
          <FlowArrows y={-0.7} size={4} every={2.2} shift={u * 3} pts={[[40, -60], [36, -20], [36, 20], [44, 60]]} />
        </>
      );
    }
    // the dry riverbed between the cofferdams: wet sand, puddles, people walking where the river used to be
    case "bed": {
      const r = rng(31);
      return (
        <>
          <Ground m={m.wetSand} size={600} />
          {Array.from({ length: 9 }, (_, k) => <mesh key={k} position={[-60 + r() * 120, 0.06, -40 + r() * 90]} rotation={[-Math.PI / 2, 0, r() * 3]} scale={[1, 0.5 + r(), 1]} material={m.puddle}><circleGeometry args={[3 + r() * 6, 24]} /></mesh>)}
          <mesh geometry={extrudeZY([[-160, -2], [-120, -2], [-132, 14], [-142, 14]], -300, 300, 6)} material={m.rock} castShadow receiveShadow />
          <Water x0={-400} x1={400} z0={-400} z1={-140} y={12} m={m.river} size={40} />
          {/* 1.3 m/s along each one's own heading, legs on the same clock (the shot is ~2.2 s) */}
          {[[-2, 6, -2.75, 0.4], [3, 2, -2.45, 0.9]].map(([x, z, ry, t0], k) => { const d = u * 2.2 * 1.3; return <Worker key={k} p={[x + Math.sin(ry) * d, 0, z + Math.cos(ry) * d]} ry={ry} anim="walk" t={t0 + u * 2.2} />; })}
          <Worker p={[7, 0, 9]} ry={2.9} anim="inspect" />
          <Excavator p={[-30, 0, -50]} ry={0.6} />
          <DumpTruck p={[-12, 0, -64]} ry={1.2} />
        </>
      );
    }
    // the trench cutter on the guide walls, slurry in the trench, hoses to the desanding tanks
    case "cutter": {
      return (
        <>
          <Ground m={m.sand} size={300} />
          <mesh geometry={box(40, 1.2, 0.6, 0, 0.6, -1.5, 3)} material={m.concrete} castShadow receiveShadow />
          <mesh geometry={box(40, 1.2, 0.6, 0, 0.6, 1.5, 3)} material={m.concrete} castShadow receiveShadow />
          <mesh position={[0, 0.5, 0]} material={m.slurry}><boxGeometry args={[40, 0.1, 2.4]} /></mesh>
          <TrenchCutter p={[2, 0, -3.2]} depth={1 + u * 9} brand />
          {[0, 1, 2].map((k) => <mesh key={k} geometry={box(3, 4, 6, -18 + k * 4, 2, -14, 3)} material={vm().white} castShadow receiveShadow />)}
          {[0, 1].map((k) => <mesh key={k} position={[-8 + k * 0.5, 0.25, -7]} rotation={[0, 0.4, Math.PI / 2]} material={vm().tyre}><cylinderGeometry args={[0.15, 0.15, 18, 8]} /></mesh>)}
          <Worker p={[8, 0, 4]} ry={-2.4} anim="inspect" />
          <LightMast p={[14, 0, -8]} ry={-0.6} />
          <Barriers p={[-14, 0, 6]} n={8} />
        </>
      );
    }
    // on the rising dam, seen from the side so its layers show on the slope (pora meedha pora): clay core in the middle,
    // sand filters and rockfill either side; on top, the new loose layer ahead of the roller, smooth striped compacted
    // ground behind it, a truck tipping the next load, marker stakes and people
    case "roller": {
      const r = rng(61), clods: [number, number, number, number][] = [];
      for (let i = 0; i < 90; i++) clods.push([4 + r() * 26, 0.15, -6 + r() * 12, 0.12 + r() * 0.22]);
      const rollX = -14 + u * 14;
      return (
        <>
          {Array.from({ length: 7 }, (_, k) => {
            // layer k: a 0.9 m slab; its outer faces sit on one smooth 1:2.4 slope, so each layer shows as a band
            const y1 = -k * 0.9, y0 = y1 - 0.9, zo = (y: number) => 12 + -y * 2.4, band = k % 2 ? m.stoneLight : m.stoneDark;
            return (
              <React.Fragment key={k}>
                {[-1, 1].map((sd) => (
                  <React.Fragment key={sd}>
                    <mesh geometry={extrudeZY(sd > 0 ? [[8, y0], [zo(y0), y0], [zo(y1), y1], [8, y1]] : [[-zo(y0), y0], [-8, y0], [-8, y1], [-zo(y1), y1]], -60, 60, 4)} material={band} receiveShadow castShadow />
                    <mesh geometry={extrudeZY(sd > 0 ? [[5.5, y0], [8, y0], [8, y1], [5.5, y1]] : [[-8, y0], [-5.5, y0], [-5.5, y1], [-8, y1]], -60, 60, 3)} material={m.sand} receiveShadow />
                  </React.Fragment>
                ))}
                <mesh geometry={extrudeZY([[-5.5, y0], [5.5, y0], [5.5, y1], [-5.5, y1]], -60, 60, 3)} material={k % 2 ? m.clay : m.clayDark} receiveShadow />
              </React.Fragment>
            );
          })}
          <group position={[0, -6.4, 0]}><Ground m={m.sand} size={600} /></group>
          {/* compacted stripes behind the roller, loose clods ahead of it */}
          {Array.from({ length: 6 }, (_, k) => <mesh key={k} position={[(rollX - 30) / 2 - 1, 0.012, -5 + k * 2]} material={m.clayDark}><boxGeometry args={[Math.max(0.1, rollX + 30), 0.02, 0.9]} /></mesh>)}
          <Rocks pts={clods.filter((c) => c[0] > rollX + 2)} m={m.clay} />
          <Roller p={[rollX, 0, 0]} ry={Math.PI / 2} />
          <DumpTruck p={[22, 0, 2]} ry={-Math.PI / 2} tip={Math.min(1, u * 1.8) * 0.85} load={u < 0.25} />
          <mesh position={[14, 0.6, 2]} scale={[3.2 * Math.min(1, 0.2 + u), 1.1 * Math.min(1, 0.2 + u), 2.6]} material={m.clay} castShadow receiveShadow><sphereGeometry args={[1, 18, 10]} /></mesh>
          {[-30, -18, -6, 6, 18].map((x) => <group key={x} position={[x, 0, 8.6]}><mesh position={[0, 0.6, 0]} material={m.stake}><boxGeometry args={[0.06, 1.2, 0.06]} /></mesh><mesh position={[0.15, 1.1, 0]} material={m.flag}><boxGeometry args={[0.3, 0.18, 0.01]} /></mesh></group>)}
          <Worker p={[2, 0, 6.5]} ry={-2.6} anim="inspect" />
          <Worker p={[-22, 0, 5]} ry={2.4} anim="idle" t={0.7} />
        </>
      );
    }
    // 2020, in section like the reference bridge video: brown floodwater up to the crest of the unfinished cofferdam on
    // one side, the low river on the other, the riverbed sand below
    case "flood": {
      const r = rng(41), rocks: [number, number, number, number][] = [];
      for (let i = 0; i < 30; i++) rocks.push([-30 + r() * 60, 7.6 + r() * 0.6, -9 + r() * 2, 0.4 + r() * 0.5]);
      return (
        <>
          <mesh geometry={box(60, 30, 200, 0, -29, 0, 6)} material={m.sand} receiveShadow />
          <mesh geometry={extrudeZY([[-26, -14], [26, -14], [8, 8], [-8, 8]], -30, 30, 6)} material={m.rock} receiveShadow castShadow />
          <mesh position={[0, -14 + (3.5 + 3.9 * u + 14) / 2, -63]} material={m.brownBox}><boxGeometry args={[60, 3.5 + 3.9 * u + 14, 74]} /></mesh>
          <mesh position={[0, -8, 62]} material={m.brownBox}><boxGeometry args={[60, 12, 76]} /></mesh>
          <Water x0={-30} x1={30} z0={-100} z1={-7} y={3.5 + 3.9 * u} m={m.brown} size={30} />
          <Water x0={-30} x1={30} z0={24} z1={100} y={-2} m={m.brown} size={30} />
          <Rocks pts={rocks} m={m.stone} />
          {[-20, 0, 20].map((x) => <FlowArrows key={x} y={3.9 + 3.9 * u} size={3.2} every={2} shift={u * 3} color="#FFC07A" pts={[[x, -70], [x, -14]]} />)}
        </>
      );
    }
    // the breach: the river tears the unfinished cofferdam open. The gap widens through the shot, chunks of the broken
    // ends tumble away downstream, and heavy river water pours through and churns white where it lands
    case "breach": {
      const gap = 8 + u * 10, r = rng(5), chunks: [number, number, number, number][] = [];
      for (let i = 0; i < 30; i++) { const side = i % 2 ? 1 : -1, p = (u * 1.6 + r()) % 1; chunks.push([side * (gap - 2 - r() * 3) * (1 - p * 0.5), 6.5 - p * 8 - r() * 2, -2 + p * 34 + r() * 4, 0.6 + r() * 1.1]); }
      const sheet = BREACH_SHEET();
      return (
        <>
          <mesh geometry={extrudeZY([[-26, -14], [26, -14], [8, 8], [-8, 8]], -160, -gap, 6)} material={m.rock} receiveShadow castShadow />
          <mesh geometry={extrudeZY([[-26, -14], [26, -14], [8, 8], [-8, 8]], gap, 160, 6)} material={m.rock} receiveShadow castShadow />
          <Water x0={-400} x1={400} z0={-400} z1={-8} y={7.2} m={m.heavy} size={30} />
          <Water x0={-400} x1={400} z0={20} z1={400} y={-1.9} m={m.heavy} size={30} />
          <group scale={[gap / 14, 1, 1]}>
            <mesh geometry={sheet} material={m.heavyFast} />
            <mesh geometry={sheet} material={m.streaks} position={[0, 0.1, 0]} />
          </group>
          <Rocks pts={chunks} m={m.stone} />
          {[0, 1, 2].map((k) => <mesh key={k} position={[(k - 1) * gap * 0.5, -1.75, 22 + k * 4]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.1, 0.45, 1]} material={m.streaks}><circleGeometry args={[gap * 0.5, 24]} /></mesh>)}
          <FlowArrows y={7.6} size={3.2} every={2} shift={u * 4} color="#47B4FF" pts={[[0, -50], [0, -12]]} />
          <FlowArrows y={-1.5} size={3.2} every={2} shift={u * 4} color="#47B4FF" pts={[[0, 24], [0, 70]]} />
        </>
      );
    }
  }
};
