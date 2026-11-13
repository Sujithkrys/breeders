// The President's summit, Durbar-Hall style: a broad gold throne (rounded crest, gold-tufted crimson velvet, a 25-ray
// gold sunburst, turned balusters, plush cushion), a round crimson-carpeted dais, a curved colonnade of white marble
// columns with crimson drapes behind, and the Tricolour on gold poles either side. No arch niche and no spikes (the
// user read those as a memorial); no State Emblem (its use is restricted).
import React, { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { V3 } from "../../../src/cyclone2/stage";

const gold = () => new THREE.MeshStandardMaterial({ color: "#C9952F", metalness: 1, roughness: 0.3 });
const marble = () => new THREE.MeshPhysicalMaterial({ color: "#EFE9DE", roughness: 0.3, clearcoat: 0.4 });

// crimson velvet tufted in a gold diamond lattice, with a gold stud at every crossing
function tufted() {
  const c = document.createElement("canvas"); c.width = c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = "#8C1526"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
    const cx = 128 + x * 256, cy = 128 + y * 256, r = g.createRadialGradient(cx, cy, 10, cx, cy, 180);
    r.addColorStop(0, "rgba(255,120,130,0.18)"); r.addColorStop(1, "rgba(40,0,8,0.35)"); g.fillStyle = r; g.fillRect(cx - 128, cy - 128, 256, 256);
  }
  g.strokeStyle = "#D8A84A"; g.lineWidth = 5;
  g.beginPath(); g.moveTo(0, 0); g.lineTo(512, 512); g.moveTo(512, 0); g.lineTo(0, 512); g.moveTo(256, 0); g.lineTo(512, 256); g.lineTo(256, 512); g.lineTo(0, 256); g.closePath(); g.stroke();
  g.fillStyle = "#F2CC6E";
  [[0, 0], [256, 0], [512, 0], [0, 256], [256, 256], [512, 256], [0, 512], [256, 512], [512, 512], [128, 128], [384, 128], [128, 384], [384, 384]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 10, 0, Math.PI * 2); g.fill(); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); return t;
}
// a broad rounded throne back (no point at the top)
function backShape(w: number, h: number) {
  const s = new THREE.Shape(), hw = w / 2;
  s.moveTo(-hw, 0); s.lineTo(-hw, h * 0.58);
  s.bezierCurveTo(-hw, h * 0.92, -hw * 0.55, h, 0, h);
  s.bezierCurveTo(hw * 0.55, h, hw, h * 0.92, hw, h * 0.58);
  s.lineTo(hw, 0); s.lineTo(-hw, 0);
  return s;
}
// a turned baluster, from a lathe profile
function baluster(h: number, r: number) {
  const p = [[0.0, 0], [1.0, 0], [1.0, 0.05], [0.8, 0.08], [0.65, 0.14], [0.9, 0.3], [0.95, 0.42], [0.7, 0.55], [0.5, 0.64], [0.55, 0.8], [0.8, 0.86], [0.8, 0.9], [0.6, 0.94], [0.0, 0.96]];
  return new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x * r, y * h)), 24);
}

export const Throne2: React.FC = () => {
  const m = useMemo(() => {
    const vel = new THREE.MeshStandardMaterial({ map: tufted(), roughness: 0.75 });
    return { gold: gold(), vel, plush: new THREE.MeshStandardMaterial({ color: "#7E1022", roughness: 0.8 }) };
  }, []);
  const g = useMemo(() => {
    const W = 2.7, H = 2.5;
    const outer = new THREE.ExtrudeGeometry(backShape(W, H), { depth: 0.18, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3, curveSegments: 40 });
    const inner = new THREE.ShapeGeometry(backShape(W - 0.42, H - 0.36), 40);
    // UVs for the tufting
    const pos = inner.attributes.position as THREE.BufferAttribute, uv = new Float32Array(pos.count * 2);
    for (let k = 0; k < pos.count; k++) { uv[k * 2] = pos.getX(k) / (W - 0.42) + 0.5; uv[k * 2 + 1] = pos.getY(k) / (H - 0.36); }
    inner.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    const beads = backShape(W - 0.16, H - 0.1).getSpacedPoints(70);
    return { W, H, outer, inner, beads, post: baluster(2.0, 0.17), leg: baluster(0.55, 0.13), cushion: new RoundedBoxGeometry(2.1, 0.22, 1.05, 3, 0.08) };
  }, []);
  const { W, H } = g;
  return (
    <group>
      {/* the back: gold frame, tufted velvet panel, a bead line, scrolls at the shoulders */}
      <group position={[0, 0.95, -0.45]}>
        <mesh geometry={g.outer} material={m.gold} position={[0, 0, -0.14]} />
        <mesh geometry={g.inner} material={m.vel} position={[0, 0.18, 0.1]} />
        {g.beads.map((p, k) => <mesh key={k} position={[p.x, p.y + 0.05, 0.12]} material={m.gold}><sphereGeometry args={[0.032, 10, 8]} /></mesh>)}
        {[-1, 1].map((sx) => (
          <group key={sx} position={[sx * (W / 2 - 0.05), H * 0.6, 0.06]}>
            <mesh rotation={[0, 0, sx > 0 ? 0 : Math.PI]} material={m.gold}><torusGeometry args={[0.16, 0.05, 10, 24, Math.PI * 1.5]} /></mesh>
            <mesh position={[sx * 0.1, -0.32, 0]} rotation={[0, 0, sx > 0 ? Math.PI : 0]} material={m.gold}><torusGeometry args={[0.11, 0.04, 10, 24, Math.PI * 1.5]} /></mesh>
          </group>
        ))}
        {/* sunburst crest: 25 gold rays fanning above the back, a medallion with a lotus at the centre */}
        <group position={[0, H + 0.02, -0.06]}>
          {Array.from({ length: 25 }, (_, k) => {
            const a = (k / 24 - 0.5) * Math.PI * 0.92, len = k % 2 ? 0.62 : 0.9;
            return (
              <group key={k} rotation={[0, 0, -a]}>
                <mesh position={[0, 0.2 + len / 2, 0]} scale={[1, 1, 0.3]} material={m.gold}><coneGeometry args={[0.05, len, 8]} /></mesh>
              </group>
            );
          })}
          <mesh position={[0, 0.12, 0.05]} rotation={[Math.PI / 2, 0, 0]} material={m.gold}><cylinderGeometry args={[0.3, 0.3, 0.08, 40]} /></mesh>
          <mesh position={[0, 0.12, 0.1]} material={m.gold}><torusGeometry args={[0.3, 0.035, 10, 40]} /></mesh>
          {Array.from({ length: 8 }, (_, k) => (
            <group key={k} position={[0, 0.12, 0.12]} rotation={[0, 0, (k / 8) * Math.PI * 2]}>
              <mesh position={[0, 0.11, 0]} scale={[0.06, 0.13, 0.03]} material={m.gold}><sphereGeometry args={[1, 12, 8]} /></mesh>
            </group>
          ))}
        </group>
      </group>
      {/* turned gold posts with round finials (no spikes) */}
      {[-1, 1].map((sx) => (
        <group key={sx} position={[sx * (W / 2 + 0.12), 0.35, -0.45]}>
          <mesh geometry={g.post} material={m.gold} />
          <mesh position={[0, 2.12, 0]} material={m.gold}><sphereGeometry args={[0.16, 20, 14]} /></mesh>
          <mesh position={[0, 2.33, 0]} material={m.gold}><sphereGeometry args={[0.07, 14, 10]} /></mesh>
        </group>
      ))}
      {/* arms: velvet pads on gold rails, turned front posts with ball tops */}
      {[-1, 1].map((sx) => (
        <group key={sx} position={[sx * 1.18, 0, 0.2]}>
          <mesh position={[0, 1.18, 0]} material={m.gold}><boxGeometry args={[0.2, 0.1, 1.15]} /></mesh>
          <mesh position={[0, 1.27, 0]} material={m.plush}><boxGeometry args={[0.18, 0.08, 1.0]} /></mesh>
          <group position={[0, 0.35, 0.5]}><mesh geometry={g.leg} material={m.gold} scale={[1, 1.5, 1]} /></group>
          <mesh position={[0, 1.22, 0.58]} material={m.gold}><sphereGeometry args={[0.12, 18, 12]} /></mesh>
        </group>
      ))}
      {/* seat: gold base, plush cushion with gold piping and corner tassels */}
      <mesh position={[0, 0.55, 0.12]} material={m.gold}><boxGeometry args={[2.25, 0.4, 1.15]} /></mesh>
      <mesh position={[0, 0.84, 0.14]} material={m.plush} geometry={g.cushion} />
      <mesh position={[0, 0.84, 0.67]} material={m.gold}><boxGeometry args={[2.12, 0.03, 0.03]} /></mesh>
      {[-1.02, 1.02].map((x) => <mesh key={x} position={[x, 0.66, 0.68]} material={m.gold}><coneGeometry args={[0.05, 0.22, 10]} /></mesh>)}
      {/* ball feet */}
      {[[-1.05, 0.62], [1.05, 0.62], [-1.05, -0.4], [1.05, -0.4]].map(([x, z], k) => <mesh key={k} position={[x, 0.42, z]} material={m.gold}><sphereGeometry args={[0.1, 14, 10]} /></mesh>)}
    </group>
  );
};

// a round three-step dais in crimson carpet with gold edges
export const Dais: React.FC = () => {
  const m = useMemo(() => ({ carpet: new THREE.MeshStandardMaterial({ color: "#7A0F1E", roughness: 0.85 }), gold: gold() }), []);
  return (
    <group>
      {[[2.15, 0], [1.85, 0.12], [1.55, 0.24]].map(([r, y], k) => (
        <group key={k}>
          <mesh position={[0, y + 0.06, 0]} material={m.carpet}><cylinderGeometry args={[r, r, 0.12, 64]} /></mesh>
          <mesh position={[0, y + 0.12, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.gold}><torusGeometry args={[r - 0.01, 0.018, 6, 96]} /></mesh>
        </group>
      ))}
    </group>
  );
};

// a curved colonnade behind the throne: white marble columns, gold bases and capitals, a gold-trimmed cornice ring,
// crimson drapes with gold fringe between the columns
export const Colonnade: React.FC<{ r: number }> = ({ r }) => {
  const m = useMemo(() => ({ marble: marble(), gold: gold(), drape: new THREE.MeshStandardMaterial({ color: "#6E0C1C", roughness: 0.8, side: THREE.DoubleSide }) }), []);
  const angs = [-76, -38, 0, 38, 76].map((d) => (d * Math.PI) / 180), H = 4.6;
  const shaft = useMemo(() => new THREE.CylinderGeometry(0.17, 0.2, H - 0.7, 24), []);
  const drape = useMemo(() => {
    const g = new THREE.PlaneGeometry(1.0, H - 0.9, 30, 1), p = g.attributes.position as THREE.BufferAttribute;
    for (let k = 0; k < p.count; k++) { const x = p.getX(k); p.setZ(k, 0.06 * Math.sin(x * 22) + 0.04 * Math.cos(x * 9)); }
    g.computeVertexNormals(); return g;
  }, []);
  return (
    <group>
      {angs.map((a, k) => (
        <group key={k} position={[r * Math.sin(a), 0, -r * Math.cos(a)]}>
          <mesh position={[0, 0.15, 0]} material={m.gold}><boxGeometry args={[0.52, 0.3, 0.52]} /></mesh>
          <mesh position={[0, 0.15 + (H - 0.7) / 2 + 0.15, 0]} geometry={shaft} material={m.marble} />
          <mesh position={[0, H - 0.4, 0]} material={m.gold}><cylinderGeometry args={[0.3, 0.2, 0.3, 24]} /></mesh>
          <mesh position={[0, H - 0.2, 0]} material={m.gold}><boxGeometry args={[0.56, 0.12, 0.56]} /></mesh>
        </group>
      ))}
      {/* cornice: a marble arc band with a gold edge, resting on the capitals */}
      <mesh position={[0, H - 0.05, 0]} rotation={[Math.PI / 2, 0, Math.PI / 2 - 1.33 + Math.PI]} material={m.marble}><torusGeometry args={[r, 0.16, 8, 64, 2.66]} /></mesh>
      <mesh position={[0, H - 0.22, 0]} rotation={[Math.PI / 2, 0, Math.PI / 2 - 1.33 + Math.PI]} material={m.gold}><torusGeometry args={[r, 0.04, 6, 64, 2.66]} /></mesh>
      {angs.slice(0, -1).map((a, k) => {
        const b = (a + angs[k + 1]) / 2;
        return (
          <group key={k} position={[r * 1.02 * Math.sin(b), 0.32, -r * 1.02 * Math.cos(b)]} rotation={[0, -b, 0]}>
            <mesh position={[0, (H - 0.9) / 2, 0]} geometry={drape} material={m.drape} />
            <mesh position={[0, 0.05, 0.02]} material={m.gold}><boxGeometry args={[1.0, 0.06, 0.04]} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

// the Tricolour on a gold pole with a ball finial, rippling as a function of time
export const StandFlag: React.FC<{ t: number; tex: THREE.Texture; at: V3; flip?: boolean; h?: number }> = ({ t, tex, at, flip, h = 3.2 }) => {
  const geo = useMemo(() => new THREE.PlaneGeometry(1.5, 1.0, 30, 16), []);
  const base = useMemo(() => Float32Array.from(geo.attributes.position.array), [geo]);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let k = 0; k < pos.count; k++) {
    const x = base[k * 3], y = base[k * 3 + 1], u = (x + 0.75) / 1.5;
    pos.setXYZ(k, x, y - 0.1 * u * u, 0.1 * u * Math.sin(x * 4 - t * 4.2) + 0.03 * u * Math.sin(y * 5 + t * 3));
  }
  pos.needsUpdate = true; geo.computeVertexNormals();
  const m = useMemo(() => gold(), []);
  return (
    <group position={at} scale={[flip ? -1 : 1, 1, 1]}>
      <mesh position={[0, 0.1, 0]} material={m}><cylinderGeometry args={[0.2, 0.26, 0.2, 20]} /></mesh>
      <mesh position={[0, 0.1 + h / 2, 0]} material={m}><cylinderGeometry args={[0.03, 0.04, h, 12]} /></mesh>
      <mesh position={[0, h + 0.16, 0]} material={m}><sphereGeometry args={[0.08, 14, 10]} /></mesh>
      <mesh position={[0.78, h - 0.5, 0]} geometry={geo}><meshStandardMaterial map={tex} side={THREE.DoubleSide} roughness={0.8} /></mesh>
    </group>
  );
};

export function chakraFlag() {
  const c = document.createElement("canvas"); c.width = 900; c.height = 600;
  const g = c.getContext("2d")!;
  // official shades (saffron on top), chakra 24 spokes in navy, centred in the white band
  [["#FF671F", 0], ["#FFFFFF", 200], ["#046A38", 400]].forEach(([col, y]) => { g.fillStyle = col as string; g.fillRect(0, y as number, 900, 200); });
  g.strokeStyle = "#06038D"; g.fillStyle = "#06038D"; g.lineWidth = 7;
  g.beginPath(); g.arc(450, 300, 86, 0, Math.PI * 2); g.stroke();
  for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2; g.beginPath(); g.moveTo(450, 300); g.lineTo(450 + Math.cos(a) * 86, 300 + Math.sin(a) * 86); g.lineWidth = 3; g.stroke(); }
  g.beginPath(); g.arc(450, 300, 16, 0, Math.PI * 2); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// everything on the summit, centred on the throne at `at`
export const SummitSet: React.FC<{ at: V3; t: number; flag: THREE.Texture }> = ({ at, t, flag }) => (
  <group position={at}>
    <Dais />
    <group position={[0, 0.36, 0]}><Throne2 /></group>
    <Colonnade r={3.1} />
    {/* Flag Code: one national flag, on the President's right (the viewer's left), flying higher than the throne's crest */}
    <StandFlag t={t} tex={flag} at={[-2.3, 0, 0.0]} flip h={5.0} />
    {/* warm key light on the throne and a soft rim from behind */}
    <pointLight position={[0, 4.2, 3.2]} intensity={34} color="#FFE7C2" distance={10} decay={2} />
    <pointLight position={[0, 3.2, -2.2]} intensity={14} color="#FFC889" distance={6} decay={2} />
  </group>
);
