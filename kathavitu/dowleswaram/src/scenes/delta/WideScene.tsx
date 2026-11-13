// 2026, the last image: the Sir Arthur Cotton Barrage from the air in late-afternoon light, looking west and downstream
// from above the pond. Near: the end of the Dowleswaram arm, bay after bay of piers and gates; then Pichika lanka, the
// Ralli, Maddur and Vijeswaram arms; beyond, the delta: canals leaving the pond, paddy to the horizon, villages, palms.
// Full pond upstream (level POOL), lower river downstream (TAIL) with sand bars and white water below the open gates.
import React, { useMemo } from "react";
import * as THREE from "three";
import { rnd } from "../../../../steel/src/kit";
import { KalLight } from "../../../../kaleshwaram/src/env";
import { SceneProps } from "../../kit";
import { Palmyras } from "../hero/palms";
import { P4, Veil, Water } from "./common";
import { Barrage, inst } from "./Barrage";
import { ARMS, BARS, CANALS, LAND, LANDS, POOL, TAIL, VILLAGES, XZ, armEnd, curve, inPoly, onLand, patchTex, ribbon } from "./wide";

// drone 95 m up, just upstream of the gate line and looking almost along it: the near bays enter big at the bottom
// (raised gates, hoists, pier noses), the line of piers runs up the frame to the horizon; white water on the left
// (downstream), the full pond on the right
export const WIDE_CAM = [-1020, 95, -47, -1961.8, -214, 85.4, 62, 0];
const std = (color: string, roughness = 0.9, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });
const BOATS = [[-1560, -125, 0.4], [-1760, -70, -0.2], [-1990, -135, 0.9], [-2320, -95, 0.1], [-2720, -150, -0.5], [-3400, -110, 0.3]];
const GREENS = ["#2F5A24", "#3A6A2A", "#28501F", "#44742E", "#35622A", "#4E7A30"];

function build() {
  const R = rnd(17), trees: number[][] = [], houses: number[][] = [], palms: P4[] = [];
  const tree = (x: number, z: number, s: number) => { if (Math.abs(z - 6) < 16 && x > -5400 && x < 200) return; trees.push([x, LAND + s * 0.5, z, s * (0.9 + R() * 0.5), s * (0.75 + R() * 0.3), s * (0.9 + R() * 0.5)]); };
  // along the banks of the river and the islands
  LANDS.forEach((p, pi) => p.forEach((a, i) => {
    const b = p[(i + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); let nx = -dz / l, nz = dx / l;
    if (!inPoly((a[0] + b[0]) / 2 + nx * 15, (a[1] + b[1]) / 2 + nz * 15, p)) { nx = -nx; nz = -nz; }
    for (let d = 0; d < l; d += 20) {
      const x = a[0] + (dx / l) * d, z = a[1] + (dz / l) * d; if (x < -9500 || x > 300 || z < -2600 || z > 8000) continue;
      for (const off of [12, 34, 60]) { if (R() < (off > 40 ? 0.6 : 0.22)) continue; const k = off + R() * 14; if (inPoly(x + nx * k, z + nz * k, p)) tree(x + nx * k + (R() - 0.5) * 12, z + nz * k + (R() - 0.5) * 12, 6 + R() * 6); }
      if ((pi === 1 || pi === 3 || pi === 2) && z > -1300 && z < 900 && R() < 0.3) { const k = 20 + R() * 60; if (inPoly(x + nx * k, z + nz * k, p)) palms.push([x + nx * k, LAND, z + nz * k, 13.5 + R() * 3.5]); }
    }
  }));
  // scrub and groves on the two lankas
  for (const pi of [1, 3]) for (let i = 0; i < 520; i++) { const x = -1900 + R() * 480 + (pi === 3 ? -2250 : 0), z = -1400 + R() * 3400; if (inPoly(x, z, LANDS[pi])) tree(x, z, 5 + R() * 7); }
  // villages: houses in a loose cluster, shaded by trees
  VILLAGES.forEach(([vx, vz, r]) => {
    for (let i = 0; i < 80; i++) { const a = R() * 6.283, d = Math.sqrt(R()) * r, x = vx + Math.cos(a) * d, z = vz + Math.sin(a) * d * 0.7; if (onLand(x, z)) houses.push([x, LAND + 2, z, 8 + R() * 8, 3.5 + R() * 3.5, 6 + R() * 5, R() * 3.14]); }
    for (let i = 0; i < 60; i++) { const a = R() * 6.283, d = Math.sqrt(R()) * r * 1.25, x = vx + Math.cos(a) * d, z = vz + Math.sin(a) * d * 0.75; if (onLand(x, z)) tree(x, z, 6 + R() * 7); }
  });
  // clumps out in the fields (on the bunds and by wells)
  for (let i = 0; i < 520; i++) { const x = -5000 - Math.pow(R(), 1.5) * 13000, z = -600 + R() * (300 + (-5000 - x) * 0.75), n = 2 + Math.floor(R() * 7); if (!onLand(x, z)) continue; for (let k = 0; k < n; k++) tree(x + (R() - 0.5) * 70, z + (R() - 0.5) * 40, 6 + R() * 7); }
  // canals: bank strip, water, trees both sides
  const canals = CANALS.map((c) => {
    const pts = curve(c.p, 45);
    pts.forEach(([x, z], i) => { if (i === 0 || x < -15000) return; const a = pts[i - 1], dx = x - a[0], dz = z - a[1], l = Math.hypot(dx, dz) || 1; for (const sd of [-1, 1]) if (R() < 0.8) tree(x + (-dz / l) * sd * (c.w / 2 + 11) + (R() - 0.5) * 8, z + (dx / l) * sd * (c.w / 2 + 11) + (R() - 0.5) * 8, 6 + R() * 5); });
    return { bank: ribbon(pts, c.w + 30, LAND + 0.1), water: ribbon(pts, c.w, LAND + 0.25) };
  });
  return { trees, houses, palms, canals };
}

export const WideScene: React.FC<SceneProps> = ({ ka, t }) => {
  const o = useMemo(() => {
    const b = build(), tx = patchTex().clone(); tx.repeat.set(1 / 850, 1 / 850); tx.needsUpdate = true;
    const top = std("#FFFFFF", 1, { map: tx }), top2 = std("#DDD3A2", 1, { map: tx }), side = std("#8F8262", 1);
    const lands = LANDS.map((p) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(p.map(([x, z]) => new THREE.Vector2(x, -z))), { depth: LAND + 4, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, -4, 0); return g; });
    const disc = new THREE.CircleGeometry(1, 40); disc.rotateX(-Math.PI / 2);
    const roads: XZ[][] = [[[armEnd(ARMS[0]) + 4, 6], [ARMS[1].x0 - 4, 6]], [[armEnd(ARMS[1]) + 4, 6], [ARMS[2].x0 - 4, 6]], [[armEnd(ARMS[2]) + 4, 6], [ARMS[3].x0 - 4, 6]], [[armEnd(ARMS[3]) + 4, 6], [-5150, 6], [-5330, 60], [-5600, 260], [-6000, 430]], [[4, 6], [400, 6]]];
    return {
      top, top2, side, lands, canals: b.canals, palms: b.palms,
      trees: inst(new THREE.IcosahedronGeometry(1, 1), std("#FFFFFF", 1, { flatShading: true }), b.trees, GREENS),
      houses: inst(new THREE.BoxGeometry(1, 1, 1), std("#FFFFFF", 0.85), b.houses, ["#EDE3CF", "#F3EEE4", "#C2714E", "#D9CDB4", "#B9C9D2", "#E2C9A2", "#A85F44"]),
      bars: inst(disc, std("#DDCBA2", 1), BARS.map(([x, z, rx, rz]) => [x, TAIL + 0.4, z, rx, 1, rz]), undefined, false),
      rims: inst(disc, std("#9A8C6C", 1), BARS.map(([x, z, rx, rz]) => [x, TAIL + 0.15, z, rx * 1.14, 1, rz * 1.08]), undefined, false),
      boats: inst(new THREE.BoxGeometry(1, 1, 1), std("#4A3626", 0.9), BOATS.map(([x, z, ry]) => [x, POOL + 0.4, z, 10, 0.9, 2.1, ry])),
      awn: inst(new THREE.BoxGeometry(1, 1, 1), std("#E6DCC4", 0.9), BOATS.map(([x, z, ry]) => [x, POOL + 1.5, z, 3.4, 0.9, 1.9, ry])),
      roads: roads.map((r) => ribbon(r.length > 2 ? curve(r, 30) : r, 10.6, LAND + 0.14)),
      bank: std("#46662F", 1), canal: std("#A9C8CC", 0.22, { envMapIntensity: 1.3 }), road: std("#4A4843", 0.9), conc: std("#DDD7CB", 0.9),
      pond: [[-21000, -7500], [5000, -7500], [5000, -6.8], [-21000, -6.8]] as XZ[], tail: [[-21000, -6.8], [5000, -6.8], [5000, 12500], [-21000, 12500]] as XZ[],
    };
  }, []);
  return (
    <>
      <KalLight a={ka} at={[0, 0, 0, -1450, 0, 20]} az={4.07} span={560} sun={4.6} exposure={0.96} minEl={0.3} env={0.8} />
      <Veil c={[-700, -150, -325]} r={16500} h={2800} color="#F3D4A6" opacity={0.8} />
      <Water a={ka} y={POOL} outline={o.pond} t={t} color="#4A5E55" k={0.5} size={0.25} speed={3} dir={[0.3, 1]} rough={0.3} env={0.85} />
      <Water a={ka} y={TAIL} outline={o.tail} t={t} color="#55655A" k={0.5} size={0.2} speed={6} rough={0.36} env={0.8} />
      {o.lands.map((g, i) => <mesh key={i} geometry={g} material={[i === 1 || i === 3 ? o.top2 : o.top, o.side]} receiveShadow castShadow />)}
      <primitive object={o.rims} /><primitive object={o.bars} />
      {o.canals.map((c, i) => <React.Fragment key={i}><mesh geometry={c.bank} material={o.bank} receiveShadow /><mesh geometry={c.water} material={o.canal} /></React.Fragment>)}
      {o.roads.map((g, i) => <mesh key={i} geometry={g} material={o.road} receiveShadow />)}
      <mesh position={[-4975, LAND + 2, -262]} scale={[64, 7, 12]} material={o.conc} castShadow><boxGeometry /></mesh>
      <mesh position={[-3010, LAND + 2, -345]} scale={[12, 7, 58]} material={o.conc} castShadow><boxGeometry /></mesh>
      <primitive object={o.trees} /><primitive object={o.houses} /><primitive object={o.boats} /><primitive object={o.awn} />
      <Palmyras at={o.palms} shadow />
      <Barrage />
    </>
  );
};
