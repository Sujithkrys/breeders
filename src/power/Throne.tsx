// The President's throne, after the reference: bright carved gold all round her (no dark panel or niche behind her, which
// read as a memorial), a scalloped back with bead rows and C-scrolls, turned posts with dome finials, scroll arms, a
// crimson cushion, a gold lotus crest on top (not the State Emblem), all on an octagonal black pedestal with gold rims.
import React, { useMemo } from "react";
import * as THREE from "three";

const gold = () => new THREE.MeshStandardMaterial({ color: "#D6A23A", metalness: 1, roughness: 0.3 });
const goldDeep = () => new THREE.MeshStandardMaterial({ color: "#B07E22", metalness: 1, roughness: 0.42 });
const lacquer = () => new THREE.MeshPhysicalMaterial({ color: "#0A0A0C", roughness: 0.4, clearcoat: 0.25, clearcoatRoughness: 0.35 });

// the back's outline: straight sides, then five scalloped lobes over the top (tallest in the middle)
function backShape(w: number, h: number, inset = 0) {
  const s = new THREE.Shape(), hw = w / 2 - inset, top = h - inset, shoulder = h * 0.64;
  s.moveTo(-hw, inset); s.lineTo(-hw, shoulder);
  s.quadraticCurveTo(-hw * 0.98, shoulder + h * 0.14, -hw * 0.72, shoulder + h * 0.1);
  s.quadraticCurveTo(-hw * 0.62, top - h * 0.02, -hw * 0.34, top - h * 0.1);
  s.quadraticCurveTo(-hw * 0.16, top + h * 0.04, 0, top);
  s.quadraticCurveTo(hw * 0.16, top + h * 0.04, hw * 0.34, top - h * 0.1);
  s.quadraticCurveTo(hw * 0.62, top - h * 0.02, hw * 0.72, shoulder + h * 0.1);
  s.quadraticCurveTo(hw * 0.98, shoulder + h * 0.14, hw, shoulder);
  s.lineTo(hw, inset); s.lineTo(-hw, inset);
  return s;
}
function baluster(h: number, r: number) {
  const p = [[0, 0], [1, 0], [1, 0.05], [0.75, 0.09], [0.6, 0.16], [0.95, 0.3], [1.0, 0.42], [0.72, 0.56], [0.5, 0.66], [0.56, 0.8], [0.85, 0.86], [0.85, 0.9], [0.62, 0.94], [0, 0.96]];
  return new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x * r, y * h)), 24);
}

export const PEDESTAL_H = 0.9, SEAT_TOP = 0.68;
export const GoldThrone: React.FC = () => {
  const m = useMemo(() => ({ gold: gold(), deep: goldDeep(), base: lacquer(), plush: new THREE.MeshStandardMaterial({ color: "#8A1426", roughness: 0.8 }) }), []);
  const g = useMemo(() => {
    const W = 2.7, H = 3.5;
    const ex = (sh: THREE.Shape, depth: number, bevel: number) => new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 36 });
    return {
      W, H, back: ex(backShape(W, H), 0.2, 0.05), panel: ex(backShape(W, H, 0.22), 0.05, 0.03), ridge: ex(backShape(W, H, 0.12), 0.02, 0.02),
      beads: backShape(W, H, 0.11).getSpacedPoints(90), inner: backShape(W, H, 0.34).getSpacedPoints(70),
      post: baluster(3.0, 0.2), leg: baluster(0.62, 0.14),
    };
  }, []);
  const { W, H } = g;
  return (
    <group>
      {/* octagonal pedestal, black with gold rims */}
      <mesh position={[0, PEDESTAL_H / 2, 0]} material={m.base}><cylinderGeometry args={[1.85, 1.95, PEDESTAL_H, 8]} /></mesh>
      {[0.03, PEDESTAL_H - 0.02].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[0, Math.PI / 8, 0]} material={m.gold}><cylinderGeometry args={[y > 0.1 ? 1.87 : 1.97, y > 0.1 ? 1.87 : 1.97, 0.05, 8]} /></mesh>)}
      <group position={[0, PEDESTAL_H, 0]}>
        {/* the back: gold, a raised carved panel, a ridge and two bead rows */}
        <group position={[0, 0.5, -0.62]}>
          <mesh geometry={g.back} material={m.gold} />
          <mesh geometry={g.panel} material={m.deep} position={[0, 0, 0.22]} />
          <mesh geometry={g.ridge} material={m.gold} position={[0, 0, 0.2]} />
          {g.beads.map((p, k) => <mesh key={k} position={[p.x, p.y, 0.3]} material={m.gold}><sphereGeometry args={[0.04, 10, 8]} /></mesh>)}
          {g.inner.map((p, k) => (k % 2 ? null : <mesh key={k} position={[p.x, p.y, 0.29]} material={m.gold}><sphereGeometry args={[0.028, 8, 6]} /></mesh>))}
          {/* crest: a gold lotus on a small plinth above the middle lobe */}
          <group position={[0, H + 0.05, 0.1]}>
            <mesh position={[0, 0.08, 0]} material={m.gold}><cylinderGeometry args={[0.2, 0.28, 0.16, 24]} /></mesh>
            {[0, 1].map((ring) => Array.from({ length: 9 }, (_, k) => (
              <group key={`${ring}-${k}`} position={[0, 0.16, 0]} rotation={[0, ((k + ring * 0.5) / 9) * Math.PI * 2, 0]}>
                <mesh position={[0, 0.26, ring ? 0.1 : 0.2]} rotation={[ring ? 0.3 : 0.75, 0, 0]} scale={[0.13, 0.3, 0.05]} material={m.gold}><sphereGeometry args={[1, 14, 10]} /></mesh>
              </group>
            )))}
            <mesh position={[0, 0.5, 0]} material={m.gold}><sphereGeometry args={[0.1, 16, 12]} /></mesh>
          </group>
        </group>
        {/* turned posts with dome finials */}
        {[-1, 1].map((sx) => (
          <group key={sx} position={[sx * (W / 2 + 0.16), 0.0, -0.5]}>
            <mesh geometry={g.post} material={m.gold} />
            <mesh position={[0, 3.0, 0]} material={m.gold}><sphereGeometry args={[0.2, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
            <mesh position={[0, 3.24, 0]} material={m.gold}><sphereGeometry args={[0.08, 14, 10]} /></mesh>
          </group>
        ))}
        {/* scroll arms on turned legs, plush pads */}
        {[-1, 1].map((sx) => (
          <group key={sx} position={[sx * 1.24, 0, 0]}>
            <mesh position={[0, 1.28, -0.02]} material={m.gold}><boxGeometry args={[0.22, 0.12, 1.25]} /></mesh>
            <mesh position={[0, 1.37, -0.02]} material={m.plush}><boxGeometry args={[0.18, 0.07, 1.1]} /></mesh>
            <mesh position={[0, 1.18, 0.62]} rotation={[0, Math.PI / 2, 0]} material={m.gold}><torusGeometry args={[0.15, 0.06, 10, 22, Math.PI * 1.5]} /></mesh>
            <group position={[0, 0.5, 0.52]}><mesh geometry={g.leg} material={m.gold} scale={[1, 1.2, 1]} /></group>
          </group>
        ))}
        {/* seat: gold apron with a bead edge, crimson cushion */}
        <mesh position={[0, 0.25, 0]} material={m.gold}><boxGeometry args={[2.5, 0.5, 1.3]} /></mesh>
        <mesh position={[0, 0.25, 0.655]} material={m.deep}><boxGeometry args={[2.3, 0.34, 0.02]} /></mesh>
        <mesh position={[0, 0.59, 0.02]} material={m.plush}><boxGeometry args={[2.3, 0.18, 1.2]} /></mesh>
      </group>
    </group>
  );
};
