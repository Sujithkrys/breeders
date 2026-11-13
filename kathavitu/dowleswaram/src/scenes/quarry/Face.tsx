// Quarry Hill (the sandstone hill ~800 yd from the works): a stepped quarry face cut in benches. Men squat on the
// benches dressing blocks with hammer and chisel; iron wedges sit in a line of slots along a split; a man levers the
// split block off the face with an iron crowbar; chips fly and dust drifts in the low sun. A second frame looks low
// across the quarry floor: squared blocks stacked, head-basket carriers, two men carrying a block slung from a shoulder pole.
// Bench heights/widths and the lifting rig are illustrative.
import React, { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Plume } from "../../../../steel/src/life";
import { rnd } from "../../../../steel/src/kit";
import { KalLight } from "../../../../kaleshwaram/src/env";
import { SceneProps } from "../../kit";
import { Labourer, labourerTravel } from "../../people";
import { Labourer as Labourer2 } from "./people2";
import { Blocks, Pole, Rocks, RoundTree, pilePts, rockGeoSmooth, stackBlocks } from "../works/common";
import { Chips, P3, QM, cycT, cycU, phaseFor, toWorld, toolMarks, useQMats } from "./common";

const hash = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
// one bench of the quarry: a block of rock from y = -0.6 up to yTop, its worked face at z = zF, running back to zB.
// Vertices are pushed by a field of their world position (so coincident vertices of different faces move together):
// vertical joints (each joint block stands proud or set back), bedding grooves every ~0.45 m, a rounded top arris.
function benchGeo(x0: number, x1: number, zF: number, zB: number, yTop: number, seed: number) {
  const W = x1 - x0, H = yTop + 0.6, D = zF - zB;
  const g = new THREE.BoxGeometry(W, H, D, Math.round(W * 7), Math.max(4, Math.round(H * 9)), 6);
  g.translate((x0 + x1) / 2, yTop - H / 2, (zF + zB) / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const front = Math.max(0, 1 - (zF - z) / 1.2);                      // 1 on the face, 0 a metre behind it
    const jw = 1.25 + 0.5 * hash(seed, 1), xi = Math.floor((x + seed * 3.1) / jw), jf = (x + seed * 3.1) / jw - xi;
    const jamb = (hash(xi, seed) - 0.5) * 0.3 * Math.min(1, Math.min(jf, 1 - jf) * 18);
    const bed = (y + seed * 0.37) / 0.46, bf = bed - Math.floor(bed), groove = -0.05 * Math.exp(-Math.pow((bf - 0.5) / 0.06, 2));
    const n = 0.035 * Math.sin(x * 5.3 + y * 2.1 + seed) * Math.cos(y * 4.7 - x * 1.3) + 0.02 * Math.sin(x * 13.1 + y * 11.3);
    const arris = -0.09 * Math.exp(-Math.pow((y - yTop) / 0.12, 2)) * front;
    p.setXYZ(i, x + n * 0.5, y + (y > yTop - 0.01 ? 0.03 * Math.sin(x * 2.3 + z * 1.7 + seed) : 0) + arris, z + (jamb + groove + n) * front + arris * 0.6);
  }
  g.computeVertexNormals();
  return g;
}
type Bench = { zF: number; zB: number; y: number };
export const BENCHES: Bench[] = [{ zF: 0, zB: -40, y: 1.5 }, { zF: -2.2, zB: -40, y: 3.0 }, { zF: -4.0, zB: -40, y: 4.5 }, { zF: -5.6, zB: -40, y: 6.1 }, { zF: -7.4, zB: -40, y: 7.6 }];

// the face + floor + spoil, shared by both quarry frames
export const QuarryFace: React.FC<{ m: QM; x0?: number; x1?: number }> = ({ m, x0 = -14, x1 = 14 }) => {
  const geos = useMemo(() => BENCHES.map((b, i) => benchGeo(x0, x1, b.zF, b.zB, b.y, i + 1)), [x0, x1]);
  // the worked faces carry chisel/pick marks (multiplied over the photo texture through the box's own uv)
  const faceM = useMemo(() => {
    const tm = toolMarks().clone(); tm.repeat.set((x1 - x0) / 2.4, 1); tm.needsUpdate = true;
    const mm = m.face.clone(); mm.map = tm; mm.onBeforeCompile = m.face.onBeforeCompile; mm.customProgramCacheKey = () => "tri-rock-marks"; return mm;
  }, [m, x0, x1]);
  // the hill above the top bench: weathered, rounded, scrub
  const crown = useMemo(() => {
    const g = new THREE.PlaneGeometry(60, 40, 120, 80); g.rotateX(-Math.PI / 2); g.translate(0, 0, -29);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, 7.4 + Math.min(9, (-9 - z) * 0.45) * (z < -9 ? 1 : 0) + 0.4 * Math.sin(x * 0.4) * Math.cos(z * 0.3) + 0.15 * Math.sin(x * 1.7 + z)); }
    g.computeVertexNormals(); return g;
  }, []);
  const bushes = useMemo(() => { const R = rnd(44), o: number[][] = []; for (let i = 0; i < 26; i++) o.push([-16 + R() * 32, 0, -10 - R() * 14, 0.5 + R() * 0.9]); return o; }, []);
  return (
    <>
      {geos.map((g, i) => <mesh key={i} geometry={g} material={i === 0 || i === 1 ? faceM : i < 3 ? m.face : m.faceOld} castShadow receiveShadow />)}
      <mesh geometry={crown} material={m.faceOld} receiveShadow castShadow />
      {void bushes}
      <RoundTree p={[6, 9.5, -16]} h={5} trunk={m.trunk} leaf={m.leaf2} seed={8} />
    </>
  );
};

// chips and spalls lying on a surface: [x, y, z, size]
function scatter(seed: number, n: number, x0: number, x1: number, z0: number, z1: number, y: number, s0: number, s1: number) {
  const R = rnd(seed), o: number[][] = [];
  for (let i = 0; i < n; i++) { const s = s0 + Math.pow(R(), 3) * (s1 - s0); o.push([x0 + R() * (x1 - x0), y + s * 0.2, z0 + R() * (z1 - z0), s]); }
  return o;
}
const spallGeo = rockGeoSmooth(4, 1);
const blockGeoR = new RoundedBoxGeometry(1, 1, 1, 3, 0.04);

// a crowbar: a long iron bar from tip to top
const Bar: React.FC<{ a: P3; b: P3; r: number; m: THREE.Material }> = ({ a, b, r, m }) => <Pole a={a} b={b} r={r} m={m} />;

// a timber rail wagon on a short length of log track, heaped with rough stone (about 4 tons)
const wagonLoad = pilePts([0, 0.0, 0], 0.62, 0.5, 46, 77, 0.1, 0.2, 1.7);
const QuarryWagon: React.FC<{ m: QM; p: P3 }> = ({ m, p }) => {
  const wr = 0.28, top = 0.2, deck = top + wr + 0.2;
  return (
    <group position={p} rotation={[0, Math.PI / 2, 0]}>
      {[-0.5, 0.5].map((x) => <mesh key={x} position={[x, 0.15, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.bark} castShadow receiveShadow><cylinderGeometry args={[0.083, 0.086, 6, 14]} /></mesh>)}
      {[-0.5, 0.5].map((x) => <mesh key={`s${x}`} position={[x, 0.237, 0]} material={m.ironWorn} castShadow><boxGeometry args={[0.05, 0.013, 6]} /></mesh>)}
      {[-1.8, -0.9, 0, 0.9, 1.8].map((z) => <mesh key={z} position={[0, 0.03, z]} rotation={[0, 0, Math.PI / 2]} material={m.sleeper} castShadow receiveShadow><cylinderGeometry args={[0.08, 0.088, 1.7, 12]} /></mesh>)}
      {[-0.72, 0.72].map((z) => [-0.5, 0.5].map((x) => <mesh key={`${z}${x}`} position={[x, top + wr + 0.04, z]} rotation={[0, 0, Math.PI / 2]} material={m.ironDark} castShadow><cylinderGeometry args={[wr, wr, 0.08, 28]} /></mesh>))}
      <mesh position={[0, deck, 0]} material={m.planks} castShadow receiveShadow><boxGeometry args={[0.85, 0.06, 2.3]} /></mesh>
      {[-1, 1].map((x) => <mesh key={`b${x}`} position={[x * 0.42, deck + 0.14, 0]} material={m.planks} castShadow receiveShadow><boxGeometry args={[0.05, 0.24, 2.3]} /></mesh>)}
      {[-1, 1].map((z) => <mesh key={`e${z}`} position={[0, deck + 0.14, z * 1.13]} material={m.planks} castShadow receiveShadow><boxGeometry args={[0.85, 0.24, 0.05]} /></mesh>)}
      <group position={[0, deck + 0.03, 0]}><Rocks pts={wagonLoad} m={m.fresh} seed={78} geo={spallGeo} /></group>
    </group>
  );
};

// ---------- shot 1: the face ----------
export const QuarryFaceScene: React.FC<SceneProps> = (props) => {
  const { ka, cam, t } = props, m = useQMats(props);
  const b1 = BENCHES[0], b2 = BENCHES[1];
  // the split block at the foot of the bench-2 face, standing on bench 1, levered forward (tips about its front-bottom edge)
  const tip = 0.11 + 0.04 * Math.sin(t * 2.4);
  const SB = { x: -0.2, w: 1.5, h: 0.5, d: 0.62 };
  // hammer men: one dressing a loose block on bench 1, one on bench 2, one on the floor (foreground)
  const hm = [
    { p: [1.75, b1.y, -0.35] as P3, ry: Math.PI / 2 + 0.35, seed: 3, ph: 0.0 },
    { p: [-1.6, b2.y, b2.zF - 0.55] as P3, ry: Math.PI - 0.5, seed: 5, ph: 0.4 },
  ];
  const tints = [{ dhoti: "#EDE3D3", turban: "#F2ECE0" }, { dhoti: "#E0D2BE", turban: "#B5452C" }, { dhoti: "#F4EDE2", turban: "#EDE6D8" }];
  const loose = hm.map((h) => toWorld(h.p, h.ry, [0.02, 0, 0.37 + 0.35]));
  const floorChips = useMemo(() => [...scatter(1, 900, -4, 5, 0.1, 5, 0, 0.015, 0.09), ...scatter(2, 160, -4, 5, 0.3, 4, 0, 0.06, 0.2)], []);
  const benchChips = useMemo(() => [...scatter(3, 420, -4, 4, b2.zF + 0.1, -0.15, b1.y, 0.012, 0.07), ...scatter(4, 220, -4, 3, b2.zF - 1.7, b2.zF - 0.1, b2.y, 0.012, 0.06)], [b1.y, b2.zF, b2.y]);
  const spoil = useMemo(() => pilePts([-2.6, 0, 1.2], 1.1, 0.55, 60, 9, 0.08, 0.2), []);
  const gravel = useMemo(() => pilePts([-0.55, 0, 0.75], 0.75, 0.5, 700, 19, 0.025, 0.06), []);
  // wedge slots + iron wedges (feathers) along the split, on the top of the block
  const wedges = Array.from({ length: 6 }, (_, i) => SB.x - SB.w / 2 + 0.14 + i * 0.245);
  return (
    <>
      <KalLight a={ka} at={cam} az={0.9} span={9} sun={4.1} exposure={0.8} minEl={0.32} env={0.55} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} material={m.dust} receiveShadow><planeGeometry args={[200, 200]} /></mesh>
      <QuarryFace m={m} />
      <Rocks pts={floorChips} m={m.chip} seed={11} flat={0.5} />
      <Rocks pts={benchChips} m={m.chip} seed={12} flat={0.5} />
      <Rocks pts={spoil} m={m.fresh} seed={13} geo={spallGeo} />
      {/* broken stone and gravel, and a 4-ton wagon filled with rough stone at the foot of the ledge */}
      <mesh position={[-0.55, 0, 0.75]} scale={[0.72, 0.45, 0.72]} material={m.chip} castShadow receiveShadow><sphereGeometry args={[1, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      <Rocks pts={gravel} m={m.chip} seed={18} flat={0.6} />
      <QuarryWagon m={m} p={[-2.2, 0, 0.8]} />
      {/* the split block: fresh-faced on the split side, tilting forward as the bar bites */}
      <group position={[SB.x, b1.y, b2.zF + SB.d]} rotation={[tip, 0, 0]}>
        <mesh geometry={blockGeoR} material={m.fresh} position={[0, SB.h / 2, -SB.d / 2]} scale={[SB.w, SB.h, SB.d]} castShadow receiveShadow />
        {wedges.map((x, i) => (
          <group key={i} position={[x - SB.x, SB.h, -SB.d + 0.02]}>
            <mesh material={m.ironDark} position={[0, 0.05, 0]} rotation={[0.12, 0, 0]} castShadow><boxGeometry args={[0.035, 0.13, 0.075]} /></mesh>
            <mesh material={m.ironWorn} position={[0, 0.12, 0]} castShadow><boxGeometry args={[0.05, 0.02, 0.09]} /></mesh>
          </group>
        ))}
      </group>
      {/* the dark gap opening behind it */}
      <mesh position={[SB.x, b1.y + 0.24, b2.zF + 0.015]} material={m.char}><boxGeometry args={[SB.w - 0.06, 0.48, 0.02]} /></mesh>
      {/* two crowbars: tips in the gap, tops in the men's hands */}
      {[{ x: -0.25, seed: 9, dx: -0.3, tint: { dhoti: "#E6DAC6", turban: "#F0E9DC" } }, { x: 0.75, seed: 10, dx: 0.25, tint: { dhoti: "#D8C6AE", turban: "#9E3A26" } }].map((l) => {
        const lp: P3 = [l.x, b1.y, b2.zF + 1.35];
        return (
          <group key={l.seed}>
            <Bar a={[SB.x + l.dx, b1.y + 0.22, b2.zF + 0.035]} b={toWorld(lp, Math.PI, [0.0, 1.05, 0.34])} r={0.02} m={m.ironWorn} />
            <Labourer action="pull" p={lp} ry={Math.PI + (l.seed === 9 ? 0.12 : -0.15)} t={t} seed={l.seed} speed={0.45} amp={0.5} phase={l.seed * 0.3} prop={false} tint={l.tint} />
          </group>
        );
      })}
      {/* loose blocks being dressed, each with a squatting man, chips flying from the chisel */}
      {hm.map((h, i) => {
        const u = cycU("hammer", t, h.ph, 1, h.seed), T = cycT("hammer", 1, h.seed), at = toWorld(h.p, h.ry, [0.02, 0.55, 0.5]);
        return (
          <group key={i}>
            <Labourer action="hammer" p={h.p} ry={h.ry} t={t} seed={h.seed} phase={h.ph} tint={tints[i]} />
            <mesh geometry={blockGeoR} material={m.dressed} position={[loose[i][0], h.p[1] + 0.27, loose[i][2]]} rotation={[0, h.ry + 0.05, 0]} scale={[0.95, 0.55, 0.7]} castShadow receiveShadow />
            <Chips at={at} ry={h.ry} u={u} T={T} m={m.chip} seed={20 + i} n={16} size={0.014} floorY={h.p[1]} />
            <Plume p={at} t={t + i * 1.7} n={26} rise={0.5} spread={0.35} size={0.22} life={1.6} wind={[0.35, 0.05, 0.1]} color="#E9CFA8" opacity={0.32} seed={30 + i} />
          </group>
        );
      })}
      {/* a carrier crossing the floor below, and a man at the spoil */}
      <Labourer action="carry" p={toWorld([-1.6, 0, 3.4], Math.PI / 2 + 1.2, [0, 0, -labourerTravel("carry", t, 0.2, 1, 12)])} ry={Math.PI / 2 + 1.2} t={t} seed={12} phase={0.2} />
      {/* dust hanging in the sun along the face */}
      <Plume p={[0, b1.y + 0.3, b2.zF + 0.6]} t={t} n={40} rise={1.4} spread={2.6} size={0.9} life={5} wind={[0.8, 0.1, 0.4]} color="#E6CDA6" opacity={0.12} seed={41} />
      <Plume p={[0, 1.5, 0.5]} t={t} n={140} rise={1.6} spread={6} size={0.018} life={9} wind={[0.4, 0.2, 0.3]} color="#FFE7B8" opacity={0.9} seed={42} />
    </>
  );
};

// ---------- shot 2: blocks on the quarry floor ----------
export const QuarryBlocksScene: React.FC<SceneProps> = (props) => {
  const { ka, cam, t } = props, m = useQMats(props);
  const stacks = useMemo(() => [
    [-0.95, 0, 5.3, 0.85, 0.36, 0.58, 0.25],
    ...stackBlocks([2.6, 0, -0.8], 2, 3, 3, 0.9, 0.5, 0.62, 5, 0.3),
    ...stackBlocks([-3.4, 0, -1.4], 2, 2, 4, 0.9, 0.5, 0.62, 6, 0.1),
  ], []);
  const floorChips = useMemo(() => [...scatter(5, 1400, -6, 6, -1.5, 6, 0, 0.012, 0.08), ...scatter(6, 200, -6, 6, -1.5, 6, 0, 0.05, 0.18)], []);
  // two men carrying a block slung from a shoulder pole, one behind the other (side-on to the camera)
  const T0 = props.L.t ?? 3, LRY = Math.PI / 2 - 0.45, ctr: P3 = [-0.25, 0, 0.7], HALF = 0.95;
  const phA = 0.15, phB = phaseFor("pole", cycU("pole", T0, phA, 1, 21), T0, 1, 22);
  const carriers = [{ x: 2.7, z: -0.8, ry: Math.PI + 0.25, seed: 31, ph: 0.1 }, { x: -2.4, z: -0.2, ry: 0.2, seed: 32, ph: 0.55 }, { x: 0.7, z: -2.2, ry: Math.PI - 0.15, seed: 33, ph: 0.3 }];
  return (
    <>
      <KalLight a={ka} at={cam} az={0.75} span={10} sun={4.0} exposure={0.8} minEl={0.3} env={0.55} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={m.dust} receiveShadow><planeGeometry args={[200, 200]} /></mesh>
      <group position={[0, 0, -4.6]}><QuarryFace m={m} /></group>
      <Blocks b={stacks} m={m.dressed} />
      <Rocks pts={floorChips} m={m.chip} seed={14} flat={0.5} />
      {/* the slung block, pole and ropes (drawn by the men from their own shoulders) */}
      <Labourer2 action="pole" p={toWorld(ctr, LRY, [0, 0, HALF])} ry={LRY} t={t} seed={21} phase={phA} tint={{ dhoti: "#EFE6D8", turban: "#F1EADE" }} poleZ={[-HALF, 0.5]} sling={{ z: -HALF, y0: 0.45, size: [0.3, 0.3, 0.42], m: m.fresh }} />
      <Labourer2 action="pole" p={toWorld(ctr, LRY, [0, 0, -HALF])} ry={LRY} t={t} seed={22} phase={phB} tint={{ dhoti: "#DCCCB6", turban: "#A9432B" }} poleZ={[-0.35, HALF]} />
      {carriers.map((c, i) => <Labourer key={i} action="carry" p={toWorld([c.x, 0, c.z], c.ry, [0, 0, -labourerTravel("carry", t, c.ph, 1, c.seed)])} ry={c.ry} t={t} seed={c.seed} phase={c.ph} />)}
      <Labourer action="hammer" p={[3.1, 0, 1.0]} ry={-2.2} t={t} seed={34} tint={{ turban: "#F0E8DA" }} />
      <mesh geometry={blockGeoR} material={m.dressed} position={toWorld([3.1, 0, 1.0], -2.2, [0.02, 0.27, 0.72])} rotation={[0, -2.2, 0]} scale={[0.95, 0.55, 0.7]} castShadow receiveShadow />
      <Plume p={[0, 0.2, 1]} t={t} n={50} rise={1.2} spread={5} size={1.2} life={6} wind={[0.8, 0, -0.4]} color="#E6CDA6" opacity={0.09} seed={51} />
      <Plume p={[0, 1.2, 1]} t={t} n={160} rise={1.6} spread={7} size={0.02} life={9} wind={[0.4, 0.2, 0.3]} color="#FFE7B8" opacity={0.9} seed={52} />
    </>
  );
};
