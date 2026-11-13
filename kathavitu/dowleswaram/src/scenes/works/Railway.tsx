// Materials: the temporary timber railway from the sandstone hill to the works (Walch 1896, quoting Cotton/
// Orr): round logs 6-7 in thick and 20 ft long, a flat 2-in iron bar screwed along the top, 6.5 miles of single line,
// ~400 tons of stone a day. Small wooden wagons of rough and dressed stone pushed by labourers; the quarry hill with
// its cut faces and stacked blocks behind; lime burning in heaps on open ground (and a kiln) smoking in the low sun.
// Track gauge, wagon design, wheel type and the shear-legs are illustrative (not in the sources).
// v2 (Walch pp.30, 35): "two double lines of railway from the quarry to the river"; ~4-ton wagons; "the wagons run the
// whole way of themselves, the road having a good slope" - loaded wagons roll DOWN by gravity with a brakesman riding
// the rear step on the brake lever, and gangs push the empties back UP the other line of the pair. Quarry Hill lies
// within ~800 yards of the anicut. Lime: chunam sheds and heaps, a mud-plastered drum kiln. Palmyra palms around.
import React, { useMemo } from "react";
import * as THREE from "three";
import { Plume } from "../../../../steel/src/life";
import { Model } from "../../../../steel/src/models";
import { rnd } from "../../../../steel/src/kit";
import { KalLight, RealWater, groundMat, sunDir, useGround } from "../../../../kaleshwaram/src/env";
import { SceneProps, triMat } from "../../kit";
import { Labourer, labourerTravel } from "../../people";
import { Blocks, HeadBasket, P3, Palm, Pole, Rocks, RoundTree, WorkMats, pilePts, stackBlocks, triFrom, weaveTexture } from "./common";

const G = 1.0;                        // gauge between the two log rails (illustrative)
const LOG_R = 0.083;                  // 6.5 in diameter logs
const SEG = 6.1;                      // 20 ft lengths
const SL_R = 0.08, SL_Y = 0.03;       // sleepers: logs half sunk in the ground
const RAIL_Y = SL_Y + SL_R + LOG_R;   // centre of a rail log
const STRIP_T = 0.013, STRIP_W = 0.05;
const TOP = RAIL_Y + LOG_R + STRIP_T; // running surface (top of the iron)
const Z0 = 12, Z1 = -100;             // track extent
const WHEEL_R = 0.28;

export function useRailMats(p: SceneProps) {
  const { sa, dt } = p;
  const gr = useGround();
  return useMemo(() => {
    const rockSet = [sa.rock.map, sa.rock.normalMap, sa.rock.roughnessMap], rustSet = [sa.rust.map, sa.rust.normalMap, sa.rust.roughnessMap];
    const basket = new THREE.MeshStandardMaterial({ map: weaveTexture(), roughness: 0.92, side: THREE.DoubleSide, color: "#E8D4B0" });
    return {
      bark: triMat(dt, "bark", 0.8, "#BCA690", 1.1),
      sleeper: triMat(dt, "bark", 0.9, "#9C8670", 1.2),
      iron: triFrom(rustSet, "rust", 0.35, "#8A8580", 0.9, { metalness: 0.3, envMapIntensity: 0.45 }),
      screw: new THREE.MeshStandardMaterial({ color: "#2E2824", metalness: 0.5, roughness: 0.55 }),
      tyre: new THREE.MeshLambertMaterial({ color: "#2C2622" }),
      wheelWood: triMat(dt, "planks", 0.7, "#3E3024", 1.4, { roughness: 1 }),
      planks: triMat(dt, "planks", 1.1, "#B89C7E", 1.1),
      plankDark: triMat(dt, "planks", 1.1, "#8A7058", 1.1),
      rough: triFrom(rockSet, "rock", 1.1, "#D8B490", 1.2),
      dressed: triFrom(rockSet, "rock", 2.2, "#F4CFA4", 0.45),
      hill: triFrom(rockSet, "rock", 7, "#FFFFFF", 1.3, { vertexColors: true }),
      lime: triFrom(rockSet, "rock", 1.4, "#F0ECE4", 0.7),
      char: triFrom(rockSet, "rock", 1.4, "#4A403A", 0.9),
      ember: new THREE.MeshStandardMaterial({ color: "#3A1A0A", emissive: "#FF6A1A", emissiveIntensity: 2.2, roughness: 1 }),
      brick: triMat(dt, "brick", 1.6, "#D6B09A", 1),
      mud: triFrom(rockSet, "rock", 1.1, "#E2CDB2", 1.4),
      thatch: new THREE.MeshStandardMaterial({ map: weaveTexture(), color: "#B8955E", roughness: 1, side: THREE.DoubleSide }),
      chunam: triFrom(rockSet, "rock", 0.9, "#F6F2EA", 0.5),
      groundWarm: gr ? groundMat(gr, "sand", 400, 260, 3.0, "#FFE2B8") : new THREE.MeshStandardMaterial({ color: "#D9B98E", roughness: 1 }),
      scrub: new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 1, envMapIntensity: 0.25 }),
      ground: gr ? groundMat(gr, "sand", 700, 700, 3.2, "#E3CDB0") : new THREE.MeshStandardMaterial({ color: "#B59A78", roughness: 1 }),
      groundFar: gr ? groundMat(gr, "mud", 700, 700, 7, "#D8C0A0") : new THREE.MeshStandardMaterial({ color: "#A08A6A", roughness: 1 }),
      rope: new THREE.MeshStandardMaterial({ color: "#8E7650", roughness: 1 }),
      trunk: new THREE.MeshStandardMaterial({ color: "#4A3E32", roughness: 1 }),
      leaf: new THREE.MeshStandardMaterial({ color: "#4E5A2E", roughness: 0.9, side: THREE.DoubleSide }),
      leaf2: new THREE.MeshStandardMaterial({ color: "#5D6634", roughness: 0.9 }),
      w: { basket, rock: triFrom(rockSet, "rock", 0.8, "#D8B490", 1.1) } as WorkMats,
    };
  }, [sa, dt, gr]);
}
type M = ReturnType<typeof useRailMats>;

// ---------- the track ----------
const Track: React.FC<{ m: M; x?: number; bed?: boolean; zA?: number; zB?: number }> = ({ m, x: tx = 0, bed = true, zA = Z0, zB = Z1 }) => {
  const meshes = useMemo(() => {
    const Z0 = zA, Z1 = zB;
    const R = rnd(11), o = new THREE.Object3D();
    const nSeg = Math.ceil((Z0 - Z1) / SEG), logs = new THREE.InstancedMesh(new THREE.CylinderGeometry(LOG_R, LOG_R * 1.04, SEG - 0.04, 16, 1).rotateX(Math.PI / 2), m.bark, nSeg * 2);
    const strips = new THREE.InstancedMesh(new THREE.BoxGeometry(STRIP_W, STRIP_T, SEG - 0.05), m.iron, nSeg * 2);
    for (let s = 0; s < nSeg; s++) for (let k = 0; k < 2; k++) {
      const zc = Z0 - (s + 0.5) * SEG + (k ? SEG * 0.5 : 0), x = (k ? 1 : -1) * G / 2;   // joints staggered between the two rails
      const i = s * 2 + k, half = s === 0 && k === 1, zz = half ? Z0 - SEG / 4 : Math.max(Z1 + SEG / 2, zc), sz = half ? 0.5 : 1;
      o.position.set(x, RAIL_Y, zz); o.rotation.set((R() - 0.5) * 0.004, (R() - 0.5) * 0.003, R() * 6); o.scale.set(1, 1, sz); o.updateMatrix(); logs.setMatrixAt(i, o.matrix);
      o.position.set(x, RAIL_Y + LOG_R + STRIP_T / 2 - 0.002, zz); o.rotation.set(0, 0, 0); o.scale.set(1, 1, sz); o.updateMatrix(); strips.setMatrixAt(i, o.matrix); o.scale.set(1, 1, 1);
    }
    // sleepers every 0.9 m, each a little askew; wooden wedges either side of each rail; screw heads along the strip
    const nSl = Math.floor((Z0 - Z1) / 0.9), sl = new THREE.InstancedMesh(new THREE.CylinderGeometry(SL_R, SL_R * 1.1, 1.75, 12).rotateZ(Math.PI / 2), m.sleeper, nSl);
    const wedges = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.09, 0.14), m.plankDark, nSl * 4);
    for (let i = 0; i < nSl; i++) {
      const z = Z0 - 0.1 - i * 0.9 + (i ? (R() - 0.5) * 0.12 : 0);
      o.position.set((R() - 0.5) * 0.12, SL_Y, z); o.rotation.set(R() * 6, (R() - 0.5) * 0.08, 0); o.updateMatrix(); sl.setMatrixAt(i, o.matrix);
      for (let k = 0; k < 4; k++) { const x = (k < 2 ? -1 : 1) * G / 2 + (k % 2 ? 1 : -1) * (LOG_R + 0.03); o.position.set(x, SL_Y + SL_R + 0.03, z); o.rotation.set(0, (R() - 0.5) * 0.3, (k % 2 ? -1 : 1) * 0.25); o.updateMatrix(); wedges.setMatrixAt(i * 4 + k, o.matrix); }
    }
    const nSc = Math.floor((Z0 - Z1) / 0.5), sc = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.012, 0.013, 0.007, 10), m.screw, nSc * 2);
    for (let i = 0; i < nSc; i++) for (let k = 0; k < 2; k++) { o.position.set((k ? 1 : -1) * G / 2 + (i % 2 ? 0.011 : -0.011), TOP + 0.002, Z0 - 0.2 - i * 0.5); o.rotation.set(0, R() * 3, 0); o.updateMatrix(); sc.setMatrixAt(i * 2 + k, o.matrix); }
    for (const im of [logs, strips, sl, wedges, sc]) { im.castShadow = im.receiveShadow = true; im.computeBoundingSphere(); }
    return [logs, strips, sl, wedges, sc];
  }, [m, zA, zB]);
  // stone chips and spilled lumps along the line (the bed of the track)
  const chips = useMemo(() => { const R = rnd(5), out: number[][] = []; for (let i = 0; i < 2600; i++) { const z = Z0 - Math.pow(R(), 1.6) * 60, x = (R() - 0.5) * 3.4; out.push([x, 0.0, z, 0.018 + R() * R() * 0.07]); } return out; }, []);
  const lumps = useMemo(() => { const R = rnd(9), out: number[][] = []; for (let i = 0; i < 70; i++) { const z = Z0 - R() * 40, x = (R() < 0.5 ? -1 : 1) * (1.0 + R() * 1.6); out.push([x, 0.04, z, 0.08 + R() * 0.16]); } return out; }, []);
  return <group position={[tx, 0, 0]}>{meshes.map((im, i) => <primitive key={i} object={im} />)}{bed ? <><Rocks pts={chips} m={m.rough} seed={21} flat={0.55} /><Rocks pts={lumps} m={m.rough} seed={22} /></> : null}</group>;
};

// ---------- a wagon: a plank deck on two timber beams, four iron-tyred wooden wheels, stakes and iron straps ----------
const wheelGeo = new THREE.CylinderGeometry(WHEEL_R, WHEEL_R, 0.075, 28).rotateZ(Math.PI / 2);
const flangeGeo = new THREE.CylinderGeometry(WHEEL_R + 0.03, WHEEL_R + 0.03, 0.018, 28).rotateZ(Math.PI / 2);
const discGeo = new THREE.CylinderGeometry(WHEEL_R - 0.035, WHEEL_R - 0.035, 0.055, 24).rotateZ(Math.PI / 2);
const boltGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.03, 6).rotateZ(Math.PI / 2);
const cleatGeo = new THREE.BoxGeometry(0.03, 0.05, (WHEEL_R - 0.05) * 2);
const hubGeo = new THREE.CylinderGeometry(0.06, 0.07, 0.16, 12).rotateZ(Math.PI / 2);
const Wagon: React.FC<{ z: number; m: M; load: "blocks" | "rough" | "empty"; seed: number; dist: number; x?: number; brake?: number }> = ({ z, m, load, seed, dist, x: wx = 0, brake }) => {
  const L = 2.3, W = 1.22, deckY = TOP + WHEEL_R + 0.2, spin = -dist / WHEEL_R;
  const blocks = useMemo(() => [
    [-0.32, 0, -0.5, 0.58, 0.42, 0.9, 0.02], [0.33, 0, -0.55, 0.56, 0.4, 0.82, -0.03], [-0.05, 0, 0.5, 1.0, 0.45, 0.62, 0.04], [0.0, 0.41, -0.45, 0.62, 0.38, 0.7, 0.12],
  ], []);
  const rough = useMemo(() => pilePts([0, 0.05, 0], 0.62, 0.5, 34, seed, 0.12, 0.22, 1.6), [seed]);
  return (
    <group position={[wx, 0, z]}>
      {/* the brake: a long timber lever pivoted on the frame, its shoe on the rear wheel; a step at the back to ride on */}
      {brake !== undefined ? <>
        <Pole a={[-(G / 2 + 0.2), TOP + WHEEL_R + 0.05, -0.55]} b={[-(G / 2 + 0.24), TOP + WHEEL_R + 0.95 - brake * 0.25, -1.75]} r={0.035} m={m.plankDark} />
        <mesh position={[-(G / 2 + 0.16), TOP + WHEEL_R + 0.02, -0.72 + WHEEL_R * 0.8]} material={m.plankDark} castShadow><boxGeometry args={[0.08, 0.1, 0.3]} /></mesh>
        <mesh position={[0, TOP + WHEEL_R + 0.02, -L / 2 - 0.28]} material={m.planks} castShadow receiveShadow><boxGeometry args={[W, 0.05, 0.42]} /></mesh>
        {[-1, 1].map((sx) => <mesh key={sx} position={[sx * (G / 2 + 0.1), TOP + WHEEL_R + 0.02, -L / 2 - 0.15]} material={m.plankDark} castShadow><boxGeometry args={[0.1, 0.1, 0.5]} /></mesh>)}
      </> : null}
      {[-0.72, 0.72].map((wz) => [-1, 1].map((sx) => (
        <group key={`${wz}${sx}`} position={[sx * G / 2, TOP + WHEEL_R, wz]} rotation={[spin, 0, 0]}>
          {/* dark iron tyre and flange, a solid wheel of weathered planks held by two cleats, an iron hub with bolts */}
          <mesh geometry={wheelGeo} material={m.tyre} castShadow receiveShadow />
          <mesh geometry={flangeGeo} material={m.tyre} position={[-sx * 0.045, 0, 0]} castShadow />
          <mesh geometry={discGeo} material={m.wheelWood} castShadow />
          {[-0.09, 0.09].map((cy) => <mesh key={cy} geometry={cleatGeo} material={m.wheelWood} position={[sx * 0.04, cy, 0]} castShadow />)}
          <mesh geometry={hubGeo} material={m.tyre} position={[sx * 0.05, 0, 0]} castShadow />
          {Array.from({ length: 6 }, (_, b) => <mesh key={b} geometry={boltGeo} material={m.screw} position={[sx * 0.065, Math.cos(b * 1.047) * 0.1, Math.sin(b * 1.047) * 0.1]} />)}
        </group>
      )))}
      {[-0.72, 0.72].map((wz) => <mesh key={wz} position={[0, TOP + WHEEL_R, wz]} rotation={[0, 0, Math.PI / 2]} material={m.screw} castShadow><cylinderGeometry args={[0.032, 0.032, G + 0.22, 10]} /></mesh>)}
      {/* bearing blocks, beams, cross-beams, deck */}
      {[-0.72, 0.72].map((wz) => [-1, 1].map((sx) => <mesh key={`b${wz}${sx}`} position={[sx * (G / 2 + 0.1), TOP + WHEEL_R + 0.04, wz]} material={m.plankDark} castShadow><boxGeometry args={[0.1, 0.16, 0.22]} /></mesh>))}
      {[-1, 1].map((sx) => <mesh key={sx} position={[sx * (G / 2 + 0.03), deckY - 0.1, 0]} material={m.planks} castShadow receiveShadow><boxGeometry args={[0.12, 0.15, L + 0.25]} /></mesh>)}
      {[-1.15, 0, 1.15].map((cz) => <mesh key={cz} position={[0, deckY - 0.07, cz]} material={m.plankDark} castShadow><boxGeometry args={[W, 0.1, 0.12]} /></mesh>)}
      {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[0, deckY, -L / 2 + (i + 0.5) * (L / 6)]} material={m.planks} castShadow receiveShadow><boxGeometry args={[W, 0.05, L / 6 - 0.012]} /></mesh>)}
      {/* low side boards held by stakes, iron straps at the corners */}
      {[-1, 1].map((sx) => <mesh key={`s${sx}`} position={[sx * (W / 2 - 0.025), deckY + 0.13, 0]} material={m.planks} castShadow receiveShadow><boxGeometry args={[0.045, 0.22, L]} /></mesh>)}
      {[-1, 1].map((sz) => <mesh key={`e${sz}`} position={[0, deckY + 0.13, sz * (L / 2 - 0.025)]} material={m.planks} castShadow receiveShadow><boxGeometry args={[W, 0.22, 0.045]} /></mesh>)}
      {[-1, 1].map((sx) => [-1, -0.33, 0.33, 1].map((k) => <mesh key={`k${sx}${k}`} position={[sx * (W / 2 + 0.01), deckY + 0.12, k * (L / 2 - 0.06)]} material={m.plankDark} castShadow><boxGeometry args={[0.06, 0.42, 0.07]} /></mesh>))}
      {[-1, 1].map((sx) => [-1, 1].map((sz) => <mesh key={`i${sx}${sz}`} position={[sx * (W / 2 + 0.001), deckY + 0.13, sz * (L / 2 - 0.12)]} material={m.iron} castShadow><boxGeometry args={[0.052, 0.23, 0.05]} /></mesh>))}
      {/* the load */}
      <group position={[0, deckY + 0.025, 0]}>
        {load === "blocks" ? <Blocks b={blocks} m={m.dressed} /> : load === "rough" ? <Rocks pts={rough} m={m.rough} seed={seed} /> : null}
      </group>
    </group>
  );
};

// the brakesman walks beside his wagon on the lever side, keeping pace with it (+z, downhill)
const Brakesman: React.FC<{ x: number; z: number; t: number; seed: number }> = ({ x, z, t, seed }) => (
  <Labourer action="walk" p={[x - (G / 2 + 0.85), 0, z - 1.1 - labourerTravel("walk", t, seed * 0.13, 0.75, seed)]} ry={0} t={t} seed={seed} phase={seed * 0.13} speed={0.75} />
);

// ---------- the sandstone hill with its quarry cut ----------
const QX0 = -34, QX1 = -9;
const hillH = (x: number, z: number) => {
  const n = 1.6 * Math.sin(x * 0.21 + Math.sin(z * 0.17) * 2) * Math.cos(z * 0.19) + 0.8 * Math.sin(x * 0.53 + z * 0.41) + 0.35 * Math.sin(x * 1.3) * Math.cos(z * 1.1);
  const nat = 24 * Math.exp(-Math.pow((x + 18) / 46, 2) - Math.pow((z + 122) / 22, 2)) + 9 * Math.exp(-Math.pow((x - 30) / 30, 2) - Math.pow((z + 135) / 18, 2)) + n * (0.4 + 0.6 * Math.min(1, Math.max(0, (-z - 92) / 10))) - 0.6;
  if (x > QX0 && x < QX1) {
    const lv = z > -101 ? 0.3 : z > -107 ? 5.5 : z > -113 ? 10.5 : z > -119 ? 15.5 : 99;
    if (nat > lv) return { h: lv + 0.15 * Math.sin(x * 2.1) * Math.sin(z * 1.7), cut: true };
  }
  return { h: nat, cut: false };
};
const Hill: React.FC<{ m: M; t: number }> = ({ m, t }) => {
  const geo = useMemo(() => {
    const x0 = -95, x1 = 75, z0 = -170, z1 = -82, dx = 0.5, NX = Math.round((x1 - x0) / dx), NZ = Math.round((z1 - z0) / dx);
    const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, NX, NZ); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
    const p = g.attributes.position, cut = new Uint8Array(p.count);
    for (let i = 0; i < p.count; i++) { const r = hillH(p.getX(i), p.getZ(i)); p.setY(i, r.h); cut[i] = r.cut ? 1 : 0; }
    g.computeVertexNormals();
    const nr = g.attributes.normal, col = new Float32Array(p.count * 3), c = new THREE.Color(), fresh = new THREE.Color("#F2C493"), floor = new THREE.Color("#D9B48A"), old = new THREE.Color("#A08A72"), scrub = new THREE.Color("#7C7A52");
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), steep = 1 - nr.getY(i), inQ = x > QX0 - 0.6 && x < QX1 + 0.6;
      if (inQ && (cut[i] || steep > 0.5)) c.copy(steep > 0.45 ? fresh : floor);
      else { c.copy(old).lerp(scrub, Math.max(0, 0.5 + 0.5 * Math.sin(x * 0.31) * Math.cos(z * 0.27) - steep * 1.4) * 0.8); }
      col.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    return g;
  }, []);
  // dressed blocks stacked on the quarry floor, spoil heaps, men on the benches, a timber shear-legs
  const stacks = useMemo(() => [...stackBlocks([-28, 0.3, -95], 2, 4, 3, 0.9, 0.5, 0.6, 3), ...stackBlocks([-19, 0.3, -93], 2, 3, 2, 0.9, 0.5, 0.6, 4, 0.2), ...stackBlocks([-12.5, 0.3, -96.5], 3, 2, 3, 0.9, 0.5, 0.6, 5)], []);
  const benchBlocks = useMemo(() => [...stackBlocks([-24, 5.5, -104], 1, 3, 1, 1.0, 0.55, 0.7, 6), ...stackBlocks([-15, 10.5, -110], 1, 2, 1, 1.0, 0.55, 0.7, 7)], []);
  const spoil = useMemo(() => [...pilePts([-6, 0, -97], 4, 2.2, 240, 31, 0.15, 0.4), ...pilePts([-36, 0, -96], 3.5, 1.8, 200, 32, 0.15, 0.4)], []);
  return (
    <>
      <mesh geometry={geo} material={m.hill} castShadow receiveShadow />
      <Blocks b={stacks} m={m.dressed} /><Blocks b={benchBlocks} m={m.dressed} />
      <Rocks pts={spoil} m={m.rough} seed={33} />
      {/* shear-legs over a block (illustrative): three poles, a rope, a block hanging */}
      <group position={[-21, 0.3, -98]}>
        {[0, 2.1, 4.2].map((a, i) => <Pole key={i} a={[Math.cos(a) * 1.8, 0, Math.sin(a) * 1.8]} b={[0, 5.3, 0]} r={0.09} r2={0.06} m={m.sleeper} />)}
        <Pole a={[0, 5.3, 0]} b={[0, 1.9, 0]} r={0.018} m={m.rope} />
        <Blocks b={[[0, 1.4, 0, 0.9, 0.5, 0.6, 0.3]]} m={m.dressed} />
      </group>
      {([[-26, 0.3, -92, 0.4], [-23.5, 0.3, -96.8, 2.6], [-17, 0.3, -97.5, -0.5], [-14.5, 0.3, -92.5, 1.2], [-25, 5.5, -103.2, 0.2], [-20, 5.5, -102.6, -0.8], [-13, 10.5, -109, 0.5], [-28, 10.5, -108.4, 2.2], [-9.5, 0.3, -94, -1.4]] as number[][]).map(([x, y, z, r], i) => <Labourer key={i} action={i % 3 === 0 ? "hammer" : i % 3 === 1 ? "dig" : "carry"} p={[x, y, z]} ry={r} t={t} seed={30 + i} phase={i * 0.17} />)}
    </>
  );
};

// ---------- lime burning: heaps on open ground, smouldering, and one round kiln ----------
const LimeHeap: React.FC<{ p: P3; r: number; m: M; t: number; seed: number }> = ({ p, r, m, t, seed }) => {
  const lumps = useMemo(() => pilePts([0, 0, 0], r, r * 0.55, Math.round(r * r * 60), seed, 0.08, 0.2), [r, seed]);
  const chars = useMemo(() => pilePts([0, r * 0.12, 0], r * 0.7, r * 0.45, Math.round(r * r * 18), seed + 9, 0.06, 0.14), [r, seed]);
  return (
    <group position={p}>
      <mesh position={[0, 0, 0]} scale={[r, r * 0.5, r]} material={m.lime} castShadow receiveShadow><sphereGeometry args={[1, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      <Rocks pts={lumps} m={m.lime} seed={seed} />
      <Rocks pts={chars} m={m.char} seed={seed + 1} />
      {[0, 1.3, 2.6, 4.1, 5.2].map((a, i) => <mesh key={i} position={[Math.cos(a) * r * 0.82, 0.08 + (i % 2) * 0.05, Math.sin(a) * r * 0.82]} material={m.ember}><sphereGeometry args={[0.05 + (i % 3) * 0.02, 8, 6]} /></mesh>)}
      <Plume p={[0, r * 0.45, 0]} t={t + seed} n={70} rise={26} spread={r * 1.6} size={r * 2.0} life={11} wind={[3.5, 0, -2]} color="#9A8E80" opacity={0.5} seed={seed} />
      <Plume p={[0, r * 0.3, 0]} t={t + seed * 2} n={30} rise={5} spread={r * 1.8} size={r * 1.3} life={5} wind={[1.5, 0, -0.8]} color="#A49C94" opacity={0.3} seed={seed + 3} />
    </group>
  );
};
const shedHeaps = [...pilePts([-1.6, 0, 0], 1.2, 0.7, 160, 81, 0.05, 0.12), ...pilePts([1.4, 0, 0.3], 1.0, 0.6, 130, 82, 0.05, 0.12)];
const ChunamShed: React.FC<{ p: P3; ry?: number; m: M }> = ({ p, ry = 0, m }) => (
  <group position={p} rotation={[0, ry, 0]}>
    {[-3, 0, 3].map((x) => [-1.8, 1.8].map((z) => <Pole key={`${x}${z}`} a={[x, 0, z]} b={[x, 2.4, z]} r={0.07} m={m.sleeper} />))}
    {[-1, 1].map((k) => <mesh key={k} position={[0, 2.85, k * 1.05]} rotation={[k * 0.62, 0, 0]} material={m.thatch} castShadow receiveShadow><boxGeometry args={[7.4, 0.12, 2.6]} /></mesh>)}
    <Pole a={[-3.6, 3.48, 0]} b={[3.6, 3.48, 0]} r={0.06} m={m.sleeper} />
    <Rocks pts={shedHeaps} m={m.chunam} seed={83} flat={0.6} />
  </group>
);
const kilnPile = pilePts([3.2, 0, 1.2], 1.4, 0.8, 120, 61, 0.1, 0.22);
const Kiln: React.FC<{ p: P3; m: M; t: number }> = ({ p, m, t }) => (
  <group position={p}>
    <mesh position={[0, 1.6, 0]} material={m.mud} castShadow receiveShadow><cylinderGeometry args={[1.7, 2.1, 3.2, 28, 3, true]} /></mesh>
    <mesh position={[0, 3.18, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.char}><circleGeometry args={[1.7, 28]} /></mesh>
    {/* the draw-hole at the foot, glowing */}
    <mesh position={[0, 0.35, 2.05]} material={m.ember}><boxGeometry args={[0.5, 0.55, 0.2]} /></mesh>
    <Plume p={[0, 3.4, 0]} t={t} n={80} rise={34} spread={4} size={4.5} life={12} wind={[4, 0, -2.5]} color="#8C8276" opacity={0.55} seed={77} />
    <Rocks pts={kilnPile} m={m.lime} seed={61} />
  </group>
);

const P = { siding: pilePts([3.6, 0, -52], 2.2, 1.2, 160, 71, 0.14, 0.3), stack: stackBlocks([2.75, 0, -4.2], 2, 2, 3, 0.85, 0.46, 0.6, 9, 0.12), heap: pilePts([-2.9, 0, -2.5], 1.3, 0.75, 110, 12, 0.1, 0.24) };
const ML = -2.4;   // the up line of the near double line (empties pushed back to the quarry)
export const RailwayScene: React.FC<SceneProps> = (props) => {
  const { ka, cam, t } = props, m = useRailMats(props);
  // loaded wagons rolling DOWN to the works (+z) by gravity, a brakesman riding each rear step
  const v = 0.9, w1 = -1.6 + v * (t - 3), w2 = -12 + v * (t - 3), w3 = -24 + v * (t - 3);
  // empties pushed back UP the other line (-z) by a gang behind each
  const e1 = -6.5 - labourerTravel("push", t, 0.1, 1, 6) + labourerTravel("push", 3, 0.1, 1, 6), e2 = -30 - labourerTravel("push", t, 0.5, 1, 7) + labourerTravel("push", 3, 0.5, 1, 7);
  const carriers = useMemo(() => { const R = rnd(3); return Array.from({ length: 6 }, (_, i) => ({ x: -4.3 - (i % 2) * 0.8 - R() * 0.4, z: -5 - i * 5 - R() * 1.5, back: i % 3 === 1 })); }, []);
  return (
    <>
      <KalLight a={ka} at={cam} az={-1.25} span={22} sun={3.9} exposure={0.78} minEl={0.2} env={0.6} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, 0]} material={m.ground} receiveShadow><planeGeometry args={[700, 700]} /></mesh>
      {/* the near double line (down line on the right, up line on the left) and the second double line beyond */}
      <Track m={m} />
      <Track m={m} x={ML} bed={false} />
      <Track m={m} x={-13} bed={false} />
      <Track m={m} x={-15.4} bed={false} />
      <Wagon z={w1} m={m} load="blocks" seed={1} dist={v * t} brake={0.4} />
      <Wagon z={w2} m={m} load="rough" seed={2} dist={v * t} brake={0.6} />
      <Wagon z={w3} m={m} load="blocks" seed={3} dist={v * t} brake={0.3} />
      <Brakesman x={0} z={w1} t={t} seed={11} />
      <Brakesman x={0} z={w2} t={t} seed={12} />
      <Brakesman x={0} z={w3} t={t} seed={13} />
      <Wagon x={ML} z={e1} m={m} load="empty" seed={5} dist={-e1} />
      <Labourer action="push" p={[ML - 0.3, 0, -6.5 + labourerTravel("push", 3, 0.1, 1, 6) + 1.8]} ry={Math.PI} t={t} seed={6} phase={0.1} />
      <Labourer action="push" p={[ML + 0.3, 0, -6.5 + labourerTravel("push", 3, 0.1, 1, 6) + 1.8]} ry={Math.PI} t={t} seed={8} phase={0.55} />
      <Wagon x={ML} z={e2} m={m} load="empty" seed={6} dist={-e2} />
      <Labourer action="push" p={[ML, 0, -30 + labourerTravel("push", 3, 0.5, 1, 7) + 1.8]} ry={Math.PI} t={t} seed={7} phase={0.5} />
      {/* the far double line: a loaded wagon coming down, an empty going up */}
      <Wagon x={-13} z={-34 + v * (t - 3)} m={m} load="rough" seed={7} dist={v * t} brake={0.5} />
      <Brakesman x={-13} z={-34 + v * (t - 3)} t={t} seed={14} />
      <Wagon x={-15.4} z={-20} m={m} load="empty" seed={8} dist={0} />
      {/* head-load carriers on the footpath; a man filling baskets at the heap; a stone-dresser at the waiting blocks */}
      {carriers.map((c, i) => <Labourer key={i} action="carry" p={[c.x, 0, c.z]} ry={c.back ? Math.PI : 0} t={t} seed={20 + i} phase={i * 0.23} />)}
      <Labourer action="dig" p={[-3.2, 0, -1.2]} ry={-2.4} t={t} seed={1} />
      <Labourer action="hammer" p={[2.0, 0, -6.2]} ry={-0.9} t={t} seed={4} />
      <Labourer action="lift" p={[3.3, 0, -9.5]} ry={-1.8} t={t} seed={9} phase={0.3} />
      {/* loading at the foot of the quarry */}
      <Labourer action="throw" p={[2.4, 0, -51]} ry={-1.4} t={t} seed={15} /><Labourer action="lift" p={[3.6, 0, -53.5]} ry={-2} t={t} seed={16} phase={0.4} />
      <Wagon z={-52} m={m} load="rough" seed={4} dist={0} />
      <Rocks pts={P.siding} m={m.rough} seed={71} />
      {/* beside the line near the camera: a stack of dressed blocks waiting, a heap of rough stone, baskets */}
      <Blocks b={P.stack} m={m.dressed} />
      <Rocks pts={P.heap} m={m.rough} seed={12} />
      <HeadBasket p={[-2.2, 0.0, 0.9]} m={m.w} />
      <HeadBasket p={[1.9, 0.0, -1.4]} m={m.w} stone={false} tilt={[0.4, 0.3]} />
      {/* chunam: an open thatched shed with heaps of slaked lime */}
      <ChunamShed p={[5.6, 0, -33]} ry={-0.25} m={m} />
      <Labourer action="dig" p={[3.6, 0, -31]} ry={1.2} t={t} seed={17} />
      {/* lime burning on the open ground, a kiln */}
      <LimeHeap p={[-10, 0, -30]} r={2.3} m={m} t={t} seed={5} />
      <LimeHeap p={[-17, 0, -42]} r={2.8} m={m} t={t} seed={6} />
      <LimeHeap p={[-6.5, 0, -58]} r={2.2} m={m} t={t} seed={7} />
      <Kiln p={[9, 0, -46]} m={m} t={t} />
      <Labourer action="dig" p={[-7.4, 0, -29]} ry={-1.4} t={t} seed={18} /><Labourer action="throw" p={[-13.4, 0, -40]} ry={1.8} t={t} seed={19} />
      {/* a bullock cart bringing lime along the track-side road (oxen lead at the model's -X) */}
      <Model name="dowleswaram/models/bullock_cart" force L={5.2} p={[-6.2, 0, -14]} ry={Math.PI / 2} />
      {/* dust kicked up along the line, motes in the low sun */}
      <Plume p={[0, 0.2, w1 - 1]} t={t} n={60} rise={1.6} spread={3.5} size={1.6} life={6} wind={[0.8, 0, -0.6]} color="#E3C9A0" opacity={0.13} seed={81} />
      <Plume p={[0, 0.2, -18]} t={t + 2} n={60} rise={2.5} spread={8} size={2.5} life={8} wind={[2, 0, -1]} color="#E8CFA6" opacity={0.06} seed={82} />
      <Plume p={[0, 0.6, -2]} t={t} n={120} rise={1.8} spread={7} size={0.025} life={10} wind={[0.4, 0.2, 0.3]} color="#FFE7B8" opacity={0.85} seed={83} />
      {/* the hill, trees on the skyline */}
      <Hill m={m} t={t} />
      <Palm p={[13, 0, -62]} h={12} trunk={m.trunk} leaf={m.leaf} seed={1} />
      {[[14, -34, 13], [19, -45, 12], [-34, -40, 13], [24, -58, 15], [10, -40, 12]].map(([x, z, h], i) => <Palm key={i} p={[x, 0, z]} h={h} trunk={m.trunk} leaf={m.leaf} seed={10 + i} lean={((i % 3) - 1) * 0.04} />)}
      <Palm p={[17, 0, -70]} h={14} trunk={m.trunk} leaf={m.leaf} seed={2} lean={-0.05} />
      <Palm p={[-40, 0, -70]} h={13} trunk={m.trunk} leaf={m.leaf} seed={3} />
      <Palm p={[-47, 0, -76]} h={11} trunk={m.trunk} leaf={m.leaf} seed={4} lean={0.07} />
      <RoundTree p={[24, 0, -80]} h={9} trunk={m.trunk} leaf={m.leaf2} seed={5} />
      <RoundTree p={[-30, 0, -64]} h={7} trunk={m.trunk} leaf={m.leaf2} seed={6} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -400]} material={m.groundFar}><planeGeometry args={[1400, 500]} /></mesh>
    </>
  );
};

// ---------- railway-wide: Quarry Hill as a real rocky sandstone hill with a quarry bitten into its near flank ----------
// (value-noise fbm massif, ridged rock, an irregular quarry bite with two rough benches, scrub and trees; illustrative)
const h2 = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const vn = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy); const a = h2(i, j), b = h2(i + 1, j), c = h2(i, j + 1), d = h2(i + 1, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
const fbm = (x: number, y: number, o = 5) => { let s = 0, a = 0.5, f = 1; for (let k = 0; k < o; k++) { s += a * vn(x * f, y * f); f *= 2.03; a *= 0.5; } return s; };
const BITE = { x: -14, z: -111, rx: 17, rz: 12 };
const wideHillH = (x: number, z: number) => {
  const mass = 30 * Math.exp(-Math.pow((x + 14) / 34, 2) - Math.pow((z + 128) / 22, 2)) + 16 * Math.exp(-Math.pow((x - 22) / 24, 2) - Math.pow((z + 138) / 18, 2)) + 9 * Math.exp(-Math.pow((x + 52) / 20, 2) - Math.pow((z + 132) / 16, 2));
  const rough = fbm(x * 0.06, z * 0.06), ridge = 1 - Math.abs(2 * fbm(x * 0.11 + 7, z * 0.11 - 3, 4) - 1);
  const base = Math.max(0, mass * (0.7 + 0.6 * rough) + mass * 0.25 * ridge - 1.2) - 0.25;
  // the quarry bite: an irregular scoop cut into the near flank, the floor at ground level, two rough benches behind
  const dx = (x - BITE.x) / BITE.rx, dz = (z - BITE.z) / BITE.rz, wob = 0.18 * (fbm(x * 0.15, z * 0.15, 3) - 0.5);
  const d = Math.sqrt(dx * dx + dz * dz) + wob;
  if (d < 1 && z < BITE.z + BITE.rz * 0.6) {
    const back = Math.max(0, -dz);
    const lv = back < 0.35 ? 0.25 : back < 0.68 ? 4.5 + 1.2 * fbm(x * 0.3, z * 0.3, 2) : 9.5 + 1.6 * fbm(x * 0.25 + 3, z * 0.25, 2);
    if (base > lv) return { h: lv + 0.2 * (vn(x * 1.3, z * 1.3) - 0.5), cut: true };
  }
  return { h: base, cut: false };
};
const WideHill: React.FC<{ m: M; t: number }> = ({ m, t }) => {
  const { geo, scrub } = useMemo(() => {
    const x0 = -110, x1 = 80, z0 = -185, z1 = -86, dx = 0.55, NX = Math.round((x1 - x0) / dx), NZ = Math.round((z1 - z0) / dx);
    const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, NX, NZ); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
    const p = g.attributes.position, cut = new Uint8Array(p.count);
    for (let i = 0; i < p.count; i++) { const r = wideHillH(p.getX(i), p.getZ(i)); p.setY(i, r.h); cut[i] = r.cut ? 1 : 0; }
    g.computeVertexNormals();
    const nr = g.attributes.normal, col = new Float32Array(p.count * 3), c = new THREE.Color();
    const fresh = new THREE.Color("#F0BF8A"), floor = new THREE.Color("#E2C29A"), rock = new THREE.Color("#A8805E"), dark = new THREE.Color("#7E6450"), soil = new THREE.Color("#C29C72"), scrubC = new THREE.Color("#7F7A4C");
    const pts: number[][] = [];
    const R = rnd(77);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), y = p.getY(i), steep = 1 - nr.getY(i), n = fbm(x * 0.2, z * 0.2, 3);
      if (cut[i]) c.copy(steep > 0.35 ? fresh : floor).multiplyScalar(0.9 + 0.2 * n);
      else if (steep > 0.4) c.copy(rock).lerp(dark, n);
      else {
        c.copy(soil).lerp(scrubC, Math.min(1, Math.max(0, (n - 0.35) * 2.2)) * (1 - steep * 1.5));
        if (y > 0.6 && steep < 0.32 && R() < 0.09) pts.push([x + (R() - 0.5) * 0.4, y, z + (R() - 0.5) * 0.4, 0.35 + R() * R() * 1.1]);
      }
      col.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    // scrub bushes: lumpy olive clumps
    const bg = new THREE.IcosahedronGeometry(1, 1), im = new THREE.InstancedMesh(bg, m.scrub, pts.length), o = new THREE.Object3D(), cc = new THREE.Color();
    pts.forEach(([x, y, z, s], k) => { o.position.set(x, y + s * 0.3, z); o.rotation.set(R(), R() * 6, R()); o.scale.set(s, s * (0.4 + R() * 0.25), s * (0.8 + R() * 0.4)); o.updateMatrix(); im.setMatrixAt(k, o.matrix); const v = 0.7 + R() * 0.4; im.setColorAt(k, cc.setRGB(0.2 * v, 0.21 * v, 0.1 * v)); });
    im.castShadow = im.receiveShadow = true;
    return { geo: g, scrub: im };
  }, [m]);
  const trees = useMemo(() => { const R = rnd(81), out: number[][] = []; for (let i = 0; i < 26; i++) { const x = -70 + R() * 130, z = -150 + R() * 55, r = wideHillH(x, z); if (!r.cut && r.h < 22) out.push([x, r.h - 0.2, z, 5 + R() * 4, i]); } return out; }, []);
  const benchBlocks = useMemo(() => [...stackBlocks([-22, 0.25, -101], 2, 3, 2, 0.9, 0.5, 0.6, 3), ...stackBlocks([-7, 0.25, -101.5], 2, 2, 2, 0.9, 0.5, 0.6, 4, 0.3), ...stackBlocks([-15, 4.5, -117], 1, 3, 1, 1.0, 0.55, 0.7, 6)], []);
  const spoil = useMemo(() => [...pilePts([-4, 0, -95], 3.5, 2.0, 220, 31, 0.15, 0.4), ...pilePts([-31, 0, -95], 3.2, 1.7, 180, 32, 0.15, 0.4)], []);
  return (
    <>
      <mesh geometry={geo} material={m.hill} castShadow receiveShadow />
      <primitive object={scrub} />
      <Blocks b={benchBlocks} m={m.dressed} /><Rocks pts={spoil} m={m.rough} seed={33} />
      <group position={[-13, 0.25, -104]}>
        {[0, 2.1, 4.2].map((a, i) => <Pole key={i} a={[Math.cos(a) * 1.8, 0, Math.sin(a) * 1.8]} b={[0, 5.3, 0]} r={0.09} r2={0.06} m={m.sleeper} />)}
        <Pole a={[0, 5.3, 0]} b={[0, 1.9, 0]} r={0.018} m={m.rope} />
        <Blocks b={[[0, 1.4, 0, 0.9, 0.5, 0.6, 0.3]]} m={m.dressed} />
      </group>
      {([[-24, 0.25, -100, 0.4], [-19, 0.25, -103, 2.6], [-9, 0.25, -101, -0.5], [-6, 0.25, -104, 1.2], [-19, 4.5, -116, 0.2], [-11, 4.5, -116.5, -0.8], [-15, 9.5, -121, 0.5]] as number[][]).map(([x, y, z, r], i) => <Labourer key={i} action={i % 3 === 0 ? "hammer" : i % 3 === 1 ? "dig" : "carry"} p={[x, y, z]} ry={r} t={t} seed={30 + i} phase={i * 0.17} />)}
      {trees.filter((q) => q[4] % 2 === 0).map(([x, y, z, h, i]) => <Palm key={i} p={[x, y, z]} h={h + 5} trunk={m.trunk} leaf={m.leaf} seed={60 + i} />)}
    </>
  );
};

// ---------- railway-wide: the two double lines running down from Quarry Hill to the river ----------
// The whole works ground is tilted a little (about 1 in 22, "the road having a good slope") about the river end, so the
// lines visibly fall from the quarry to the bank. Loaded wagons roll down by themselves with a brakesman on each; gangs
// push the empties back up the other line of each pair. At the river end: heaps of rough stone and stacks of dressed
// blocks, men unloading a wagon at the buffer logs, country boats. Slope and spacing are illustrative.
const RIVER_Z = 30, SLOPE = 0.085;
const WIDE = {
  heapA: pilePts([4.2, 0, 21], 3.2, 1.7, 520, 91, 0.16, 0.34), heapB: pilePts([-7.4, 0, 23], 3.6, 1.9, 600, 92, 0.16, 0.34),
  heapC: pilePts([-19.5, 0, 20], 3.0, 1.5, 420, 93, 0.16, 0.34), heapD: pilePts([7.8, 0, 13], 2.2, 1.1, 260, 94, 0.15, 0.3),
  stackA: stackBlocks([3.6, 0, 9.5], 3, 3, 3, 0.85, 0.46, 0.6, 95, 0.05), stackB: stackBlocks([-5.6, 0, 14], 2, 4, 3, 0.85, 0.46, 0.6, 96, -0.1),
  stackC: stackBlocks([-10.4, 0, 6], 3, 2, 2, 0.85, 0.46, 0.6, 97, 0.2),
};
export const RailwayWideScene: React.FC<SceneProps> = (props) => {
  const { ka, cam, t } = props, m = useRailMats(props);
  const v = 0.9;
  // loaded wagons coming down the down line of each pair, spaced along it; a brakesman on each rear step
  const down = (x: number, z0: number, i: number) => ({ x, z: z0 + v * (t - 3), i });
  const loaded = [down(0, 4, 0), down(0, -16, 1), down(0, -38, 2), down(0, -62, 3), down(-13, -8, 4), down(-13, -30, 5), down(-13, -55, 6)];
  // empties pushed up the up line by a gang of two
  const lt = (ph: number, sd: number) => labourerTravel("push", t, ph, 1, sd) - labourerTravel("push", 3, ph, 1, sd);
  const empties = [{ x: ML, z: -4, ph: 0.1, sd: 6 }, { x: ML, z: -27, ph: 0.4, sd: 7 }, { x: ML, z: -50, ph: 0.7, sd: 8 }, { x: -15.4, z: -18, ph: 0.25, sd: 9 }, { x: -15.4, z: -44, ph: 0.6, sd: 10 }];
  return (
    <>
      <KalLight a={ka} at={cam} az={-1.1} span={70} sun={4.2} exposure={0.9} minEl={0.3} env={0.8} />
      <group position={[0, 0, RIVER_Z]} rotation={[SLOPE, 0, 0]}>
        <group position={[0, 0, -RIVER_Z]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, -60]} material={m.groundWarm} receiveShadow><planeGeometry args={[400, 260]} /></mesh>
          <Track m={m} zA={27} zB={-100} bed={false} />
          <Track m={m} x={ML} zA={27} zB={-100} bed={false} />
          <Track m={m} x={-13} zA={25} zB={-100} bed={false} />
          <Track m={m} x={-15.4} zA={25} zB={-100} bed={false} />
          {/* buffer logs at the line ends */}
          {[0, ML, -13, -15.4].map((x, i) => <mesh key={i} position={[x, 0.25, (i < 2 ? 27 : 25) + 0.2]} rotation={[0, 0, Math.PI / 2]} material={m.sleeper} castShadow receiveShadow><cylinderGeometry args={[0.16, 0.16, 1.9, 12]} /></mesh>)}
          {loaded.map((w) => <React.Fragment key={w.i}>
            <Wagon x={w.x} z={w.z} m={m} load={w.i % 2 ? "rough" : "blocks"} seed={w.i + 1} dist={v * t} brake={0.3 + 0.1 * (w.i % 3)} />
            <Brakesman x={w.x} z={w.z} t={t} seed={11 + w.i} />
          </React.Fragment>)}
          {empties.map((e, i) => { const z = e.z - lt(e.ph, e.sd); return <React.Fragment key={i}>
            <Wagon x={e.x} z={z} m={m} load="empty" seed={20 + i} dist={-z} />
            <Labourer action="push" p={[e.x - 0.32, 0, e.z + labourerTravel("push", 3, e.ph, 1, e.sd) + 1.8]} ry={Math.PI} t={t} seed={e.sd} phase={e.ph} />
            <Labourer action="push" p={[e.x + 0.32, 0, e.z + labourerTravel("push", 3, e.ph + 0.45, 1, e.sd + 20) + 1.8]} ry={Math.PI} t={t} seed={e.sd + 20} phase={e.ph + 0.45} />
          </React.Fragment>; })}
          {/* the river end: a wagon at the buffers being unloaded onto the heaps */}
          <Wagon x={-13} z={23.6} m={m} load="rough" seed={31} dist={0} />
          <Labourer action="throw" p={[-11.6, 0, 23.2]} ry={-1.6} t={t} seed={32} />
          <Labourer action="lift" p={[-14.6, 0, 22.4]} ry={1.4} t={t} seed={33} phase={0.4} />
          <Wagon z={25.2} m={m} load="blocks" seed={34} dist={0} />
          <Labourer action="lift" p={[1.4, 0, 25.6]} ry={-1.7} t={t} seed={35} phase={0.2} />
          <Rocks pts={WIDE.heapA} m={m.rough} seed={91} /><Rocks pts={WIDE.heapB} m={m.rough} seed={92} />
          <Rocks pts={WIDE.heapC} m={m.rough} seed={93} /><Rocks pts={WIDE.heapD} m={m.rough} seed={94} />
          <Blocks b={WIDE.stackA} m={m.dressed} /><Blocks b={WIDE.stackB} m={m.dressed} /><Blocks b={WIDE.stackC} m={m.dressed} />
          {/* head-load carriers taking stone from the heaps down to the bank; men on the heaps */}
          {[[6.5, 18, 0.2], [5.4, 15, 0.3], [-4.2, 19, 0.1], [-9.6, 17, -0.2], [-21, 16, 0.25], [-17.5, 13, 3.1], [8.8, 22, 2.9]].map(([x, z, r], i) => <Labourer key={i} action="carry" p={[x, 0, z]} ry={r} t={t} seed={40 + i} phase={i * 0.21} />)}
          <Labourer action="dig" p={[2.6, 0.2, 19.4]} ry={2.2} t={t} seed={48} /><Labourer action="hammer" p={[2.2, 0, 9.0]} ry={1.2} t={t} seed={49} />
          <Labourer action="hammer" p={[-4.2, 0, 13.4]} ry={-1.4} t={t} seed={50} phase={0.3} /><Labourer action="dig" p={[-8.4, 0.3, 21]} ry={0.7} t={t} seed={51} phase={0.5} />
          {/* lime burning beside the line, a kiln smoking */}
          <LimeHeap p={[9, 0, -26]} r={2.4} m={m} t={t} seed={5} />
          <LimeHeap p={[-26, 0, -40]} r={2.6} m={m} t={t} seed={6} />
          <Kiln p={[11, 0, -52]} m={m} t={t} />
          <ChunamShed p={[8.5, 0, -6]} ry={-0.2} m={m} />
          <Plume p={[0, 0.3, -10]} t={t} n={50} rise={2} spread={6} size={2.6} life={7} wind={[1.4, 0, -1]} color="#E3C9A0" opacity={0.08} seed={84} />
          <WideHill m={m} t={t} />
          {[[14, -34, 13], [19, -45, 12], [-34, -40, 13], [24, -58, 15], [16, 12, 12], [-30, 8, 13], [21, 24, 14], [-27, 22, 11]].map(([x, z, h], i) => <Palm key={i} p={[x, 0, z]} h={h} trunk={m.trunk} leaf={m.leaf} seed={10 + i} lean={((i % 3) - 1) * 0.04} />)}
                              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -400]} material={m.groundFar}><planeGeometry args={[1400, 500]} /></mesh>
        </group>
      </group>
      {/* the Godavari at the foot of the lines (murky, rippled), boats waiting for stone */}
      <RealWater a={ka} y={-0.7} z0={RIVER_Z + 8} z1={700} x0={-500} x1={500} t={t} sun={sunDir(ka, -1.1, 0.26)} color="#2E4436" distortion={3} size={0.9} speed={0.8} />
      <Model name="dowleswaram/models/country_boat" force L={9} p={[-6, -0.65, 47]} ry={0.3} />
      <Model name="dowleswaram/models/country_boat" force L={8} p={[9, -0.65, 52]} ry={-0.5} />
    </>
  );
};
