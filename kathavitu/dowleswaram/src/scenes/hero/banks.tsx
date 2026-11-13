// The far bank for the bank-to-bank views: the weir runs into a low sloping earth bank at x = xb (land toward -x),
// fringed with palmyras and broadleaf trees, a village of thatched huts and a temple gopuram standing above the trees.
// Silhouettes only (it stands in the haze), so simple masses. Pure function of t (nothing moves but the smoke).
import React, { useMemo } from "react";
import * as THREE from "three";
import { rnd } from "../../../../steel/src/kit";
import { Plume } from "../../../../steel/src/life";
import { Palmyras } from "./palms";

type P4 = [number, number, number, number];
export const FarBank: React.FC<{ xb: number; y: number; ground: THREE.Material; stone: THREE.Material; t: number; facing?: 1 | -1; w?: number }> = ({ xb, y, ground, stone, t, facing = -1, w = 3000 }) => {
  const s = facing;   // the land lies toward s*x from the edge
  const geo = useMemo(() => {
    // the bank's section in (x, y): from under the water up a 1:6 slope to the flat top, extruded along z
    const sh = new THREE.Shape(), d = 40;
    sh.moveTo(0, -2); sh.lineTo(0, 0.6); sh.lineTo(s * d, y); sh.lineTo(s * (w - d), y); sh.lineTo(s * w, 0.6); sh.lineTo(s * w, -2); sh.lineTo(0, -2);   // w < 3000: a lanka, the weir runs on beyond it
    const g = new THREE.ExtrudeGeometry(sh, { depth: 6000, bevelEnabled: false }); g.translate(0, 0, -3000);
    g.translate(xb, 0, 0); g.computeVertexNormals(); return g;
  }, [xb, y, s, w]);
  const palms = useMemo<P4[]>(() => Array.from({ length: 110 }, (_, i) => { const r = rnd(i * 3 + 5); return [xb + s * (34 + r() * Math.min(140, w - 70)), y, -900 + i * 16 + (r() - 0.5) * 40, 15 + r() * 9]; }), [xb, y, s]);
  const huts = useMemo(() => Array.from({ length: 16 }, (_, i) => { const r = rnd(i * 7 + 2); return [xb + s * (55 + r() * 70), y, -160 + i * 14 + (r() - 0.5) * 8, 4 + r() * 2.5, r() * 1.5] as number[]; }), [xb, y, s]);
  const m = useMemo(() => ({
    wall: new THREE.MeshStandardMaterial({ color: "#C9B9A0", roughness: 0.95 }),
    thatch: new THREE.MeshStandardMaterial({ color: "#8A7452", roughness: 1 }),
  }), []);
  // the gopuram: a tall stepped tower, tapering tiers, a barrel top with finials, on its walled base
  const gx = xb + s * 120, gz = -40;
  const tiers = Array.from({ length: 7 }, (_, i) => ({ w: 16 - i * 1.7, d: 10 - i * 1.0, h: 3.2, y: y + 8 + i * 3.2 }));
  return (
    <>
      <mesh geometry={geo} material={ground} receiveShadow castShadow />
      <Palmyras at={palms} />
      {huts.map(([x, yy, z, w, ry], i) => (
        <group key={i} position={[x, yy, z]} rotation={[0, ry, 0]}>
          <mesh position={[0, 1.1, 0]} material={m.wall} castShadow><boxGeometry args={[w, 2.2, w * 0.7]} /></mesh>
          <mesh position={[0, 2.2 + 1.3, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1, 1, 0.7]} material={m.thatch} castShadow><coneGeometry args={[w * 0.82, 2.6, 4]} /></mesh>
        </group>
      ))}
      <group>
        <mesh position={[gx, y + 4, gz]} material={stone} castShadow receiveShadow><boxGeometry args={[18, 8, 12]} /></mesh>
        {tiers.map((q, i) => <mesh key={i} position={[gx, q.y + q.h / 2, gz]} material={stone} castShadow><boxGeometry args={[q.w, q.h, q.d]} /></mesh>)}
        <mesh position={[gx, y + 8 + 7 * 3.2 + 1.2, gz]} rotation={[0, 0, Math.PI / 2]} material={stone}><cylinderGeometry args={[1.6, 1.6, 6, 16, 1, false, 0, Math.PI]} /></mesh>
        {[-2, 0, 2].map((dx) => <mesh key={dx} position={[gx + dx, y + 8 + 7 * 3.2 + 3.2, gz]} material={stone}><coneGeometry args={[0.35, 1.4, 8]} /></mesh>)}
      </group>
      {/* cooking smoke from the village */}
      <Plume p={[xb + s * 80, y + 4, -100]} t={t} n={30} rise={14} spread={4} size={5} life={6} wind={[s * 2, 0.5, 1]} color="#D8D0C4" opacity={0.08} seed={4} />
      <Plume p={[xb + s * 95, y + 4, 30]} t={t} n={30} rise={14} spread={4} size={5} life={6} wind={[s * 2, 0.5, 1]} color="#D8D0C4" opacity={0.08} seed={6} />
    </>
  );
};
