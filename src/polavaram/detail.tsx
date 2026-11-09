// Close-up construction detail for the Polavaram frames: the things the reference videos fill a close shot with.
// Rebar cages (instanced bars), plywood formwork with tie rods, tube scaffolding with boards, a tower crane, a
// transit mixer, floodlight masts and water-filled barriers. Metres, standing on y = 0.
import React, { useMemo } from "react";
import * as THREE from "three";
import { vm } from "./vehicles";

let mats: ReturnType<typeof makeMats> | null = null;
const makeMats = () => ({
  rebar: new THREE.MeshStandardMaterial({ color: "#6B4A34", roughness: 0.7, metalness: 0.6 }),
  ply: new THREE.MeshStandardMaterial({ color: "#C49A62", roughness: 0.8 }),
  plyEdge: new THREE.MeshStandardMaterial({ color: "#3F6F9C", roughness: 0.6 }),
  tube: new THREE.MeshStandardMaterial({ color: "#A7AEB4", roughness: 0.35, metalness: 0.8 }),
  board: new THREE.MeshStandardMaterial({ color: "#B88A4E", roughness: 0.85 }),
  crane: new THREE.MeshStandardMaterial({ color: "#F0B21C", roughness: 0.45, metalness: 0.3 }),
  drum: new THREE.MeshStandardMaterial({ color: "#E4E2DC", roughness: 0.4, metalness: 0.4 }),
  barrierR: new THREE.MeshStandardMaterial({ color: "#D7392B", roughness: 0.5 }),
  barrierW: new THREE.MeshStandardMaterial({ color: "#F1F0EA", roughness: 0.5 }),
  lamp: new THREE.MeshStandardMaterial({ color: "#FFF6DC", emissive: "#FFE9B0", emissiveIntensity: 2, roughness: 0.3 }),
});
export const dm = () => (mats ??= makeMats());

// instanced bars: a list of [from, to] in local space, one cylinder each
const Bars: React.FC<{ segs: [THREE.Vector3, THREE.Vector3][]; r: number; m: THREE.Material }> = ({ segs, r, m }) => {
  const im = useMemo(() => {
    const geo = new THREE.CylinderGeometry(r, r, 1, 6), mesh = new THREE.InstancedMesh(geo, m, segs.length), o = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0);
    segs.forEach(([a, b], k) => {
      const d = b.clone().sub(a); o.position.copy(a).add(b).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(up, d.clone().normalize()); o.scale.set(1, d.length(), 1); o.updateMatrix(); mesh.setMatrixAt(k, o.matrix);
    });
    mesh.castShadow = true; mesh.receiveShadow = true; return mesh;
  }, [segs, r, m]);
  return <primitive object={im} />;
};
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// a rebar cage: vertical bars around a w x d footprint, rings (stirrups) every `pitch` metres
export const RebarCage: React.FC<{ p?: [number, number, number]; w: number; d: number; h: number; pitch?: number; spacing?: number }> = ({ p = [0, 0, 0], w, d, h, pitch = 0.6, spacing = 0.45 }) => {
  const segs = useMemo(() => {
    const s: [THREE.Vector3, THREE.Vector3][] = [];
    const ring = (y: number) => { const a = V(-w / 2, y, -d / 2), b = V(w / 2, y, -d / 2), c = V(w / 2, y, d / 2), e = V(-w / 2, y, d / 2); s.push([a, b], [b, c], [c, e], [e, a]); };
    for (let x = -w / 2; x <= w / 2 + 1e-3; x += spacing) { s.push([V(x, 0, -d / 2), V(x, h + 0.8, -d / 2)], [V(x, 0, d / 2), V(x, h + 0.8, d / 2)]); }
    for (let z = -d / 2 + spacing; z < d / 2 - 1e-3; z += spacing) { s.push([V(-w / 2, 0, z), V(-w / 2, h + 0.8, z)], [V(w / 2, 0, z), V(w / 2, h + 0.8, z)]); }
    for (let y = 0.3; y <= h; y += pitch) ring(y);
    return s;
  }, [w, d, h, pitch, spacing]);
  return <group position={p}><Bars segs={segs} r={0.028} m={dm().rebar} /></group>;
};
// formwork: plywood panels on one face with blue steel frame edges and tie-rod bolts
export const Formwork: React.FC<{ p?: [number, number, number]; ry?: number; w: number; h: number }> = ({ p = [0, 0, 0], ry = 0, w, h }) => {
  const m = dm(), nx = Math.max(1, Math.round(w / 2.4)), ny = Math.max(1, Math.round(h / 1.2));
  return (
    <group position={p} rotation={[0, ry, 0]}>
      {Array.from({ length: nx * ny }, (_, k) => {
        const i = k % nx, j = Math.floor(k / nx), pw = w / nx, ph = h / ny;
        return (
          <group key={k} position={[-w / 2 + pw * (i + 0.5), ph * (j + 0.5), 0]}>
            <mesh material={m.ply} castShadow receiveShadow><boxGeometry args={[pw - 0.05, ph - 0.05, 0.06]} /></mesh>
            <mesh material={m.plyEdge} position={[0, 0, 0.06]} castShadow><boxGeometry args={[pw, 0.08, 0.08]} /></mesh>
            {[-1, 1].map((sx) => <mesh key={sx} material={vm().dark} position={[sx * pw * 0.3, 0, 0.08]}><cylinderGeometry args={[0.04, 0.04, 0.12, 8]} /></mesh>)}
          </group>
        );
      })}
      {Array.from({ length: nx + 1 }, (_, i) => <mesh key={`v${i}`} material={m.plyEdge} position={[-w / 2 + (w / nx) * i, h / 2, 0.1]} castShadow><boxGeometry args={[0.1, h, 0.1]} /></mesh>)}
    </group>
  );
};
// tube-and-coupler scaffolding along x, `bays` bays of 2.4 m, `lifts` lifts of 2 m, with boards on every lift
export const Scaffold: React.FC<{ p?: [number, number, number]; ry?: number; bays: number; lifts: number; depth?: number }> = ({ p = [0, 0, 0], ry = 0, bays, lifts, depth = 1.2 }) => {
  const segs = useMemo(() => {
    const s: [THREE.Vector3, THREE.Vector3][] = [], W = bays * 2.4, H = lifts * 2;
    for (let i = 0; i <= bays; i++) for (const z of [0, depth]) s.push([V(i * 2.4, 0, z), V(i * 2.4, H + 1, z)]);
    for (let j = 1; j <= lifts; j++) for (const z of [0, depth]) s.push([V(0, j * 2, z), V(W, j * 2, z)]);
    for (let i = 0; i <= bays; i++) for (let j = 1; j <= lifts; j++) s.push([V(i * 2.4, j * 2, 0), V(i * 2.4, j * 2, depth)]);
    for (let i = 0; i < bays; i += 2) s.push([V(i * 2.4, 0, depth), V((i + 1) * 2.4, Math.min(H, 4), depth)]);
    return s;
  }, [bays, lifts, depth]);
  const m = dm();
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <Bars segs={segs} r={0.03} m={m.tube} />
      {Array.from({ length: lifts }, (_, j) => <mesh key={j} material={m.board} position={[bays * 1.2, (j + 1) * 2 + 0.03, depth / 2]} castShadow receiveShadow><boxGeometry args={[bays * 2.4, 0.05, depth - 0.1]} /></mesh>)}
    </group>
  );
};
// a hammerhead tower crane: lattice mast, slewing unit, jib and counter-jib, trolley and hook
export const TowerCrane: React.FC<{ p?: [number, number, number]; ry?: number; h?: number; jib?: number; trolley?: number; hook?: number }> = ({ p = [0, 0, 0], ry = 0, h = 50, jib = 45, trolley = 25, hook = 20 }) => {
  const segs = useMemo(() => {
    const s: [THREE.Vector3, THREE.Vector3][] = [], a = 1.0;
    const c = [V(-a, 0, -a), V(a, 0, -a), V(a, 0, a), V(-a, 0, a)];
    for (let y = 0; y < h; y += 2) for (let k = 0; k < 4; k++) {
      const p0 = c[k].clone().setY(y), p1 = c[(k + 1) % 4].clone().setY(y + 2);
      s.push([p0, c[k].clone().setY(y + 2)], [p0, p1]);
    }
    for (let x = -12; x < jib; x += 2) { s.push([V(x, h + 1, -0.7), V(x + 2, h + 1, -0.7)], [V(x, h + 1, 0.7), V(x + 2, h + 1, 0.7)], [V(x, h + 1, -0.7), V(x + 1, h + 2.6, 0)], [V(x + 1, h + 2.6, 0), V(x + 2, h + 1, 0.7)], [V(x, h + 2.6, 0), V(x + 2, h + 2.6, 0)]); }
    s.push([V(0, h + 1, 0), V(0, h + 8, 0)], [V(0, h + 8, 0), V(jib * 0.7, h + 2.6, 0)], [V(0, h + 8, 0), V(-11, h + 2.6, 0)]);
    return s;
  }, [h, jib]);
  const m = dm(), v = vm();
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <mesh material={v.dark} position={[0, 0.5, 0]} castShadow receiveShadow><boxGeometry args={[5, 1, 5]} /></mesh>
      <Bars segs={segs} r={0.08} m={m.crane} />
      <mesh material={m.crane} position={[0, h + 0.5, 0]} castShadow><boxGeometry args={[2.6, 1.2, 2.6]} /></mesh>
      <mesh material={v.glass} position={[1.6, h - 0.4, 1.2]} castShadow><boxGeometry args={[1.6, 1.8, 1.6]} /></mesh>
      <mesh material={v.dark} position={[-10, h + 1.6, 0]} castShadow><boxGeometry args={[3, 2.2, 2.2]} /></mesh>
      <mesh material={v.dark} position={[trolley, h + 0.6, 0]}><boxGeometry args={[1.2, 0.5, 1.6]} /></mesh>
      {[-0.3, 0.3].map((z) => <mesh key={z} material={v.dark} position={[trolley, h + 0.4 - hook / 2, z]}><cylinderGeometry args={[0.03, 0.03, hook, 6]} /></mesh>)}
      <mesh material={v.yellow} position={[trolley, h - hook, 0]} castShadow><boxGeometry args={[0.8, 1.0, 0.6]} /></mesh>
    </group>
  );
};
// transit mixer: truck chassis with a tilted rotating drum
export const MixerTruck: React.FC<{ p?: [number, number, number]; ry?: number }> = ({ p = [0, 0, 0], ry = 0 }) => {
  const v = vm(), m = dm();
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <mesh material={v.dark} position={[0, 1.1, 0]} castShadow><boxGeometry args={[2.5, 0.5, 8.6]} /></mesh>
      <mesh material={v.white} position={[0, 2.35, 3.3]} castShadow><boxGeometry args={[2.5, 2.2, 2.0]} /></mesh>
      <mesh material={v.glass} position={[0, 2.8, 4.31]}><boxGeometry args={[2.3, 0.9, 0.04]} /></mesh>
      <group position={[0, 2.9, -1.0]} rotation={[0.18, 0, 0]}>
        <mesh material={m.drum} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[1.25, 0.9, 5.2, 24]} /></mesh>
        <mesh material={m.drum} position={[0, 0, -2.9]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.9, 0.45, 0.8, 20]} /></mesh>
        {[-1.8, -0.4, 1.0].map((z) => <mesh key={z} material={v.orange} position={[0, 0, z]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[1.12 - (z + 1.8) * 0.06, 0.05, 6, 24]} /></mesh>)}
      </group>
      {[3.0, -1.4, -3.0].map((z) => [-1, 1].map((sx) => (
        <group key={`${z}${sx}`} position={[sx * 1.05, 0.55, z]} rotation={[0, 0, Math.PI / 2]}><mesh material={v.tyre} castShadow><cylinderGeometry args={[0.55, 0.55, 0.5, 24]} /></mesh></group>
      )))}
    </group>
  );
};
// floodlight mast and water-filled barriers (red/white)
export const LightMast: React.FC<{ p?: [number, number, number]; ry?: number; h?: number }> = ({ p = [0, 0, 0], ry = 0, h = 9 }) => {
  const v = vm(), m = dm();
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <mesh material={v.yellow} position={[0, 0.5, 0]} castShadow><boxGeometry args={[1.6, 1, 2.6]} /></mesh>
      <mesh material={m.tube} position={[0, h / 2 + 1, 0]} castShadow><cylinderGeometry args={[0.09, 0.12, h, 10]} /></mesh>
      {[-0.7, 0, 0.7].map((x) => <mesh key={x} material={m.lamp} position={[x, h + 1.2, 0.15]} rotation={[0.4, 0, 0]}><boxGeometry args={[0.55, 0.4, 0.15]} /></mesh>)}
    </group>
  );
};
export const Barriers: React.FC<{ p?: [number, number, number]; ry?: number; n: number }> = ({ p = [0, 0, 0], ry = 0, n }) => {
  const m = dm();
  return (
    <group position={p} rotation={[0, ry, 0]}>
      {Array.from({ length: n }, (_, k) => <mesh key={k} material={k % 2 ? m.barrierW : m.barrierR} position={[k * 1.25, 0.45, 0]} castShadow receiveShadow><boxGeometry args={[1.2, 0.9, 0.5]} /></mesh>)}
    </group>
  );
};
