// Battu and Chandu, rebuilt with real proportions and sculpted heads (in metres; origin at the feet, facing +z).
// Battu: 1.60 m, stocky, round belly, round face with full cheeks and jowls, broad nose, big ears, receding hair combed
// back, a wide toothy grin, arched brows, the namam; white half-sleeve shirt, white dhoti with an orange-gold and red
// border, a shawl over the left shoulder, two long red-and-pearl bead strings, brown sandals.
// Chandu: 1.65 m, slim, oval face with a narrow chin, large lined eyes, defined brows, small nose, full lips, hair
// centre-parted into a low bun ringed with orange kanakambaram, jhumkas; green saree with a thin gold border, green
// puff-sleeve blouse, green and gold bangles, a thin gold chain.
// Heads are spheres sculpted vertex by vertex (jaw, cheeks, chin); bodies are lathe profiles. Same toon material and
// outline pass as the rest of the film. Scenes scale them by the world's metres-per-unit (see places.tsx).
import React, { useMemo } from "react";
import * as THREE from "three";
import { tm } from "./kit2";
import { V3 } from "./stage";
import { almond, brow, Decal, grin, headGeometry, HeadSpec, lipLower, lipUpper, oval, teeth } from "./heads";
import { BATTU_FACE, CHANDU_FACE, ProjectedHead } from "./likeness";

const sm = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ---------- shared pieces ----------
const M: React.FC<{ g: THREE.BufferGeometry; c: string; p?: V3; r?: V3; s?: V3 | number; emit?: number }> = ({ g, c, p = [0, 0, 0], r = [0, 0, 0], s = 1, emit = 0 }) =>
  <mesh geometry={g} material={tm(c, emit)} position={p} rotation={r} scale={s as never} />;
const SPH = new THREE.SphereGeometry(1, 32, 24), SPH_LO = new THREE.SphereGeometry(1, 16, 12), CYL = new THREE.CylinderGeometry(1, 1, 1, 24), BOX = new THREE.BoxGeometry(1, 1, 1);
const lathe = (pts: [number, number][], seg = 48) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
// a tube along points (brows, lids, smile lines, bead strings)
const tube = (pts: V3[], r: number, n = 24) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), n, r, 6, false);

// a head: a sphere pushed into shape by a sculpt function (x, y, z on the unit sphere → scale factors)
function sculpt(f: (x: number, y: number, z: number) => [number, number, number]) {
  const g = new THREE.SphereGeometry(1, 64, 48), a = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i); const [sx, sy, sz] = f(x, y, z); a.setXYZ(i, x * sx, y * sy, z * sz); }
  g.computeVertexNormals(); return g;
}

// an arm from the shoulder: upper arm, forearm, a mitten hand with a thumb; angles in radians
type ArmPose = { raise: number; swing: number; bend: number; twist?: number };
const Arm: React.FC<{ at: V3; side: number; pose: ArmPose; sleeve: string; sleeveLen: number; skin: string; upper: number; fore: number; w: number; bangles?: boolean; children?: React.ReactNode }> = ({ at, side, pose, sleeve, sleeveLen, skin, upper, fore, w, bangles, children }) => (
  <group position={at} rotation={[pose.swing, pose.twist ?? 0, side * pose.raise]}>
    <M g={SPH} c={sleeve} s={[w * 1.25, w * 1.2, w * 1.25]} />
    <M g={CYL} c={sleeve} p={[0, -sleeveLen / 2, 0]} s={[w * 1.2, sleeveLen, w * 1.2]} />
    <M g={CYL} c={skin} p={[0, -upper / 2, 0]} s={[w * 0.9, upper, w * 0.9]} />
    <group position={[0, -upper, 0]} rotation={[pose.bend, 0, 0]}>
      <M g={SPH} c={skin} s={w * 0.88} />
      <M g={CYL} c={skin} p={[0, -fore / 2, 0]} s={[w * 0.78, fore, w * 0.78]} />
      {bangles ? [0, 1, 2, 3].map((i) => <mesh key={i} position={[0, -fore + 0.03 + i * 0.012, 0]} rotation={[Math.PI / 2, 0, 0]} material={tm(i % 2 ? "#1E9E4A" : "#E2AE3A")}><torusGeometry args={[w * 0.85, 0.005, 6, 18]} /></mesh>) : null}
      <group position={[0, -fore - w * 0.7, 0]}>
        <M g={SPH} c={skin} s={[w * 0.95, w * 1.45, w * 0.55]} />
        <M g={SPH} c={skin} p={[side * w * 0.75, w * 0.35, w * 0.25]} s={[w * 0.32, w * 0.7, w * 0.32]} r={[0, 0, side * 0.5]} />
        {children}
      </group>
    </group>
  </group>
);

// ---------- Battu ----------
const B_SKIN = "#B5754C", B_SKIN_D = "#9C6240", B_HAIR = "#1C1718", WHITE = "#F8F6F0", CREAM = "#EFEADF", ORANGE_G = "#E59A2E", BORDER_R = "#D2372E";
const battuHead = () => sculpt((x, y, z) => {
  const low = sm(0.1, -0.85, y);                                 // full jowls below the cheekbones
  const sx = 1.0 + 0.1 * low - 0.06 * sm(0.4, 0.95, y);          // round, wide at the jaw
  const sz = (z > 0 ? 0.94 : 1.0) + 0.05 * low;
  return [sx, 1.06, sz];
});
const BSPEC: HeadSpec = {
  scale: [0.112, 0.122, 0.112],
  taper: (y) => 1 + 0.07 * sm(0.1, -0.8, y) - 0.06 * sm(0.5, 1, y),
  bumps: [[0, -0.12, 1, 0.2, 0.2], [0, -0.2, 1, 0.1, 0.12], [-0.17, -0.2, 0.97, 0.07, 0.1], [0.17, -0.2, 0.97, 0.07, 0.1],
    [-0.45, -0.25, 0.85, 0.1, 0.3], [0.45, -0.25, 0.85, 0.1, 0.3], [-0.6, -0.6, 0.5, 0.09, 0.35], [0.6, -0.6, 0.5, 0.09, 0.35],
    [0, -0.45, 0.9, 0.06, 0.22], [0, -0.8, 0.6, 0.07, 0.25], [-0.33, 0.22, 0.92, 0.04, 0.2], [0.33, 0.22, 0.92, 0.04, 0.2],
    [-0.33, 0.08, 0.94, -0.05, 0.13], [0.33, 0.08, 0.94, -0.05, 0.13]],
};
const BH = { skin: headGeometry(BSPEC), hair: headGeometry(BSPEC, (d) => (d.y > 0.32 && d.z < 0.22) || (d.z < -0.12 && d.y > -0.35) || (Math.abs(d.x) > 0.78 && d.y > -0.05 && d.z < 0.25), 0.035) };
const RECT = (() => { const s = new THREE.Shape(); s.moveTo(-0.5, -0.5); s.lineTo(0.5, -0.5); s.lineTo(0.5, 0.5); s.lineTo(-0.5, 0.5); return new THREE.ShapeGeometry(s); })();
const EYE_B = almond(0.03, 0.017, 0.001), IRIS_B = oval(0.014, 0.014), LASH_B = brow(0.034, 0.0035, 0.004), BROW_B = brow(0.046, 0.009, 0.01), FOLD_B = brow(0.04, 0.0025, 0.004);
const GRIN_B = grin(0.08, 0.024, 0.013), TEETH_B = teeth(0.064, 0.008, 0.013), OH_B = oval(0.032, 0.042);
export type BattuPose = { t: number; smile?: number; shock?: number; lids?: number; armR?: ArmPose; armL?: ArmPose; lean?: number; headTurn?: number; headTilt?: number; wind?: number; hold?: React.ReactNode };
export const BATTU_REST: { armR: ArmPose; armL: ArmPose } = { armR: { raise: 0.18, swing: 0.05, bend: -0.25 }, armL: { raise: 0.32, swing: 0.25, bend: -1.5 } };
export const Battu: React.FC<BattuPose & { p?: V3; ry?: number; s?: number }> = ({ p = [0, 0, 0], ry = 0, s = 1, t, smile = 1, shock = 0, lids = 0, armR = BATTU_REST.armR, armL = BATTU_REST.armL, lean = 0, headTurn = 0, headTilt = 0, wind = 0, hold }) => {
  const g = useMemo(() => ({
    head: battuHead(),
    dhoti: lathe([[0.001, 0.06], [0.2, 0.06], [0.215, 0.12], [0.205, 0.5], [0.2, 0.86], [0.17, 0.93], [0.001, 0.93]]),
    shirt: lathe([[0.001, 0.82], [0.2, 0.82], [0.235, 0.98], [0.235, 1.1], [0.215, 1.25], [0.205, 1.35], [0.15, 1.41], [0.07, 1.43], [0.001, 1.43]]),
    belly: SPH,
    beads1: tube(Array.from({ length: 15 }, (_, i) => { const a = (i / 14 - 0.5) * Math.PI; return [Math.sin(a) * 0.1, 1.43 - 0.3 * Math.cos(a), 0.05 + 0.17 * Math.cos(a)] as V3; }), 0.0095, 40),
    beads2: tube(Array.from({ length: 15 }, (_, i) => { const a = (i / 14 - 0.5) * Math.PI; return [Math.sin(a) * 0.115, 1.43 - 0.43 * Math.cos(a), 0.05 + 0.215 * Math.cos(a)] as V3; }), 0.0085, 40),
  }), []);
  const flap = Math.sin(t * 8) * 0.15 * wind, open = shock;
  return (
    <group position={p} rotation={[0, ry, 0]} scale={s}>
      <group rotation={[lean * 0.3, 0, 0]}>
        <group scale={[1.06, 0.88, 1.06]}>
        {/* sandals and feet */}
        {[-0.085, 0.085].map((x, i) => <group key={i} position={[x, 0, 0.03]} rotation={[0, x * 1.5, 0]}><M g={BOX} c="#6E4429" p={[0, 0.012, 0.03]} s={[0.1, 0.024, 0.26]} /><M g={SPH} c={B_SKIN} p={[0, 0.045, 0.05]} s={[0.05, 0.035, 0.11]} /><M g={BOX} c="#5A361F" p={[0, 0.05, 0.06]} s={[0.1, 0.012, 0.03]} /></group>)}
        {/* dhoti with its border and the front pleat */}
        <M g={g.dhoti} c={WHITE} s={[1.08, 1, 0.92]} />
        <M g={CYL} c={ORANGE_G} p={[0, 0.095, 0]} s={[0.218 * 1.08, 0.045, 0.218 * 0.92]} />
        <M g={CYL} c={BORDER_R} p={[0, 0.125, 0]} s={[0.219 * 1.08, 0.014, 0.219 * 0.92]} />
        <M g={BOX} c={ORANGE_G} p={[0.025, 0.5, 0.196]} s={[0.03, 0.78, 0.01]} r={[-0.02, 0, 0]} />
        <M g={BOX} c={BORDER_R} p={[0.045, 0.5, 0.195]} s={[0.01, 0.78, 0.01]} r={[-0.02, 0, 0]} />
        {/* shirt and belly */}
        <M g={g.shirt} c={WHITE} s={[1.12, 1, 0.9]} />
        <M g={g.belly} c={WHITE} p={[0, 0.98, 0.07]} s={[0.215, 0.2, 0.17]} />
        <M g={BOX} c="#DCD6CA" p={[0, 1.3, 0.19]} s={[0.012, 0.14, 0.01]} r={[-0.25, 0, 0]} />
        {/* shawl: over the left shoulder, across the chest to the right hip; its end hangs at the front left */}
        <M g={BOX} c={CREAM} p={[0.02, 1.08, 0.2]} s={[0.14, 0.62, 0.025]} r={[0.12, 0, -0.62]} />
        <M g={BOX} c={ORANGE_G} p={[0.09, 1.08, 0.207]} s={[0.03, 0.62, 0.012]} r={[0.12, 0, -0.62]} />
        <group position={[0.17, 1.38, 0.08]} rotation={[0.12 + flap, 0, 0.05 + flap * 0.5]}>
          <M g={BOX} c={CREAM} p={[0, -0.32, 0.05]} s={[0.15, 0.64, 0.025]} />
          <M g={BOX} c={ORANGE_G} p={[0, -0.6, 0.051]} s={[0.15, 0.07, 0.026]} />
          <M g={BOX} c={BORDER_R} p={[0, -0.645, 0.051]} s={[0.15, 0.018, 0.026]} />
          <M g={BOX} c={ORANGE_G} p={[-0.065, -0.32, 0.052]} s={[0.018, 0.64, 0.026]} />
        </group>
        {/* two long strings of red and pearl beads */}
        <M g={g.beads1} c="#9A2E24" />
        <M g={g.beads2} c="#EBDDBF" />
        {/* arms: right = his right (−x) */}
        <Arm at={[-0.24, 1.33, 0]} side={-1} pose={armR} sleeve={WHITE} sleeveLen={0.15} skin={B_SKIN} upper={0.28} fore={0.25} w={0.052}>{hold}</Arm>
        <Arm at={[0.24, 1.33, 0]} side={1} pose={armL} sleeve={WHITE} sleeveLen={0.15} skin={B_SKIN} upper={0.28} fore={0.25} w={0.052} />
        <M g={CYL} c={B_SKIN} p={[0, 1.44, 0.01]} s={[0.07, 0.08, 0.07]} />
        </group>
        {/* the head: our model wearing the real face */}
        <group position={[0, 1.4, 0.02]} rotation={[headTilt, headTurn, 0]}>
          <ProjectedHead f={BATTU_FACE} ears={[{ off: [-0.148, -0.07, -0.01], scl: [0.02, 0.042, 0.03] }, { off: [0.148, -0.07, -0.01], scl: [0.02, 0.042, 0.03] }]} />
        </group>
      </group>
    </group>
  );
};

// ---------- Chandu ----------
const C_SKIN = "#C99272", C_SKIN_D = "#B27B5C", C_HAIR = "#2A1A14", GREEN = "#16934A", GREEN_D = "#0E7A3A", GOLD = "#E2AE3A";
const chanduHead = () => sculpt((x, y, z) => {
  const chin = sm(-0.05, -0.95, y);                               // tapering jaw to a narrow chin
  return [1.0 - 0.3 * chin, 1.16, (z > 0 ? 0.95 : 1.0) - 0.12 * chin];
});
const CSPEC: HeadSpec = {
  scale: [0.083, 0.106, 0.094],
  taper: (y) => 1 - 0.3 * sm(0, -0.95, y),
  bumps: [[0, 0.0, 1, 0.06, 0.1], [0, -0.16, 1, 0.12, 0.11], [-0.1, -0.22, 0.98, 0.03, 0.07], [0.1, -0.22, 0.98, 0.03, 0.07],
    [-0.5, -0.08, 0.85, 0.06, 0.25], [0.5, -0.08, 0.85, 0.06, 0.25], [0, -0.47, 0.88, 0.06, 0.16], [0, -0.82, 0.55, 0.07, 0.2],
    [-0.34, 0.08, 0.94, -0.04, 0.13], [0.34, 0.08, 0.94, -0.04, 0.13], [-0.34, 0.24, 0.92, 0.02, 0.18], [0.34, 0.24, 0.92, 0.02, 0.18]],
};
const CH = { skin: headGeometry(CSPEC), hair: headGeometry(CSPEC, (d) => (d.z < 0.15 && d.y > -0.55) || d.y > 0.56 || (d.y > 0.3 && Math.abs(d.x) > 0.42), 0.03) };
const EYE_C = almond(0.028, 0.015, 0.002), LINER_C = almond(0.033, 0.019, 0.003), IRIS_C = oval(0.014, 0.014), DOT_C = oval(0.008, 0.008), BROW_C = brow(0.036, 0.0055, 0.008);
const LIPU_C = lipUpper(0.03, 0.008), LIPL_C = lipLower(0.028, 0.008);
export type ChanduPose = { t: number; smile?: number; huff?: number; lids?: number; armR?: ArmPose; armL?: ArmPose; headTurn?: number; headTilt?: number; hold?: React.ReactNode };
export const CHANDU_REST: { armR: ArmPose; armL: ArmPose } = { armR: { raise: 0.12, swing: 0.0, bend: -0.2 }, armL: { raise: 0.12, swing: 0.0, bend: -0.2 } };
export const CHANDU_CROSS: { armR: ArmPose; armL: ArmPose } = { armR: { raise: 0.2, swing: -0.45, bend: -1.75, twist: 0.5 }, armL: { raise: 0.2, swing: -0.35, bend: -1.75, twist: -0.5 } };
export const Chandu: React.FC<ChanduPose & { p?: V3; ry?: number; s?: number }> = ({ p = [0, 0, 0], ry = 0, s = 1, t, smile = 0.4, huff = 0, lids = 0, armR = CHANDU_REST.armR, armL = CHANDU_REST.armL, headTurn = 0, headTilt = 0, hold }) => {
  const g = useMemo(() => ({
    head: chanduHead(),
    saree: lathe([[0.001, 0.01], [0.185, 0.01], [0.175, 0.3], [0.17, 0.62], [0.18, 0.82], [0.155, 0.95], [0.12, 1.02], [0.001, 1.02]]),
    blouse: lathe([[0.001, 1.04], [0.12, 1.04], [0.135, 1.12], [0.15, 1.22], [0.15, 1.3], [0.13, 1.36], [0.06, 1.4], [0.001, 1.4]]),
    chain: tube(Array.from({ length: 11 }, (_, i) => { const a = (i / 10) * Math.PI - Math.PI / 2; return [Math.sin(a) * 0.07, 1.37 - Math.cos(a) * 0.08, 0.06 + Math.cos(a) * 0.065] as V3; }), 0.003, 30),
  }), []);
  return (
    <group position={p} rotation={[0, ry, 0]} scale={s}>
      <group scale={[1, 0.92, 1]}>
      {/* saree skirt: pleats and a gold border */}
      <M g={g.saree} c={GREEN} s={[1.05, 1, 0.9]} />
      <M g={CYL} c={GOLD} p={[0, 0.03, 0]} s={[0.188 * 1.05, 0.03, 0.188 * 0.9]} />
      {[-0.05, -0.02, 0.01, 0.04].map((x, i) => <M key={i} g={BOX} c={GREEN_D} p={[x, 0.45, 0.158]} s={[0.008, 0.82, 0.008]} r={[-0.02, 0, 0]} />)}
      <M g={CYL} c={C_SKIN} p={[0, 1.03, 0]} s={[0.118, 0.04, 0.1]} />
      {/* blouse with puff sleeves */}
      <M g={g.blouse} c="#178F45" s={[1.05, 1, 0.88]} />
      {/* pallu: from the left shoulder across the body, falling behind */}
      <M g={BOX} c="#1BA052" p={[0.01, 1.08, 0.15]} s={[0.15, 0.62, 0.02]} r={[0.1, 0, 0.5]} />
      <M g={BOX} c={GOLD} p={[-0.055, 1.08, 0.158]} s={[0.012, 0.62, 0.01]} r={[0.1, 0, 0.5]} />
      <M g={BOX} c="#1BA052" p={[0.13, 0.85, -0.12]} s={[0.16, 1.0, 0.02]} r={[0.12, 0, 0.04]} />
      <M g={g.chain} c={GOLD} />
      <M g={SPH_LO} c={GOLD} p={[0, 1.29, 0.125]} s={0.012} />
      <Arm at={[-0.165, 1.31, 0]} side={-1} pose={armR} sleeve="#1E9E4A" sleeveLen={0.1} skin={C_SKIN} upper={0.29} fore={0.25} w={0.038} bangles>{hold}</Arm>
      <Arm at={[0.165, 1.31, 0]} side={1} pose={armL} sleeve="#1E9E4A" sleeveLen={0.1} skin={C_SKIN} upper={0.29} fore={0.25} w={0.038} bangles />
      {[-1, 1].map((x) => <M key={x} g={SPH} c="#1E9E4A" p={[0.17 * x, 1.32, 0]} s={[0.06, 0.055, 0.06]} />)}
      <M g={CYL} c={C_SKIN} p={[0, 1.445, 0]} s={[0.036, 0.09, 0.036]} />
      </group>
      <group position={[0, 1.48, 0.005]} rotation={[headTilt - 0.15 * huff, headTurn, 0.05 * huff]}>
        <ProjectedHead f={CHANDU_FACE} />
        <M g={SPH} c={C_HAIR} p={[0, -0.03, -0.095]} s={[0.052, 0.046, 0.042]} />
        {Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2; return <M key={i} g={SPH_LO} c={i % 2 ? "#FF7A2E" : "#FF9A4A"} p={[Math.cos(a) * 0.052, -0.03 + Math.sin(a) * 0.046, -0.113]} s={0.013} />; })}
      </group>
    </group>
  );
};
