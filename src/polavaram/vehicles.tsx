// Construction machines for the Polavaram film, built like the reference videos build theirs: plain boxes and
// cylinders, made believable by real proportions, painted-steel / rubber / glass materials and small parts where the
// camera looks (cab glass, tyres with hubs, hydraulic rams, lattice booms). All in metres, standing on y = 0, facing +z.
import React, { useMemo } from "react";
import * as THREE from "three";

let cache: ReturnType<typeof make> | null = null;
const make = () => ({
  yellow: new THREE.MeshStandardMaterial({ color: "#E8A51C", roughness: 0.45, metalness: 0.2 }),
  orange: new THREE.MeshStandardMaterial({ color: "#E0661E", roughness: 0.5, metalness: 0.15 }),
  red: new THREE.MeshStandardMaterial({ color: "#B8352B", roughness: 0.5, metalness: 0.15 }),
  white: new THREE.MeshStandardMaterial({ color: "#E9E8E2", roughness: 0.5, metalness: 0.1 }),
  dark: new THREE.MeshStandardMaterial({ color: "#2D3034", roughness: 0.6, metalness: 0.4 }),
  steel: new THREE.MeshStandardMaterial({ color: "#8E959C", roughness: 0.35, metalness: 0.8 }),
  chrome: new THREE.MeshStandardMaterial({ color: "#E2E6EA", roughness: 0.12, metalness: 1 }),
  tyre: new THREE.MeshStandardMaterial({ color: "#161616", roughness: 0.92 }),
  glass: new THREE.MeshStandardMaterial({ color: "#1E2B36", roughness: 0.08, metalness: 0.5 }),
  hull: new THREE.MeshStandardMaterial({ color: "#3A4A57", roughness: 0.55, metalness: 0.35 }),
  deck: new THREE.MeshStandardMaterial({ color: "#7D7A72", roughness: 0.8, metalness: 0.2 }),
  mud: new THREE.MeshStandardMaterial({ color: "#7A6247", roughness: 1 }),
});
export const vm = () => (cache ??= make());

// "kathavitu" painted on a machine, like a contractor's name: dark letters on the yellow paint
let brandTex: THREE.CanvasTexture | null = null;
const brand = () => {
  if (brandTex) return brandTex;
  const c = document.createElement("canvas"); c.width = 1024; c.height = 256;
  const g = c.getContext("2d")!; g.clearRect(0, 0, 1024, 256);
  g.font = "800 150px Inter, Geist, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#1B1D20"; g.fillText("kathavitu", 512, 132);
  brandTex = new THREE.CanvasTexture(c); brandTex.colorSpace = THREE.SRGBColorSpace; brandTex.anisotropy = 8;
  return brandTex;
};
export const Brand: React.FC<{ p: [number, number, number]; ry: number; w: number }> = ({ p, ry, w }) => (
  <mesh position={p} rotation={[0, ry, 0]}><planeGeometry args={[w, w / 4]} /><meshStandardMaterial map={brand()} transparent roughness={0.5} polygonOffset polygonOffsetFactor={-2} /></mesh>
);

type P = [number, number, number];
const Box: React.FC<{ s: P; p: P; m: THREE.Material; r?: P }> = ({ s, p, m, r }) => (
  <mesh position={p} rotation={r} material={m} castShadow receiveShadow><boxGeometry args={s} /></mesh>
);
const Wheel: React.FC<{ p: P; r: number; w: number }> = ({ p, r, w }) => {
  const m = vm();
  return (
    <group position={p} rotation={[0, 0, Math.PI / 2]}>
      <mesh material={m.tyre} castShadow><cylinderGeometry args={[r, r, w, 28]} /></mesh>
      <mesh material={m.steel} position={[0, w / 2 + 0.005, 0]}><cylinderGeometry args={[r * 0.5, r * 0.5, 0.02, 20]} /></mesh>
      <mesh material={m.steel} position={[0, -w / 2 - 0.005, 0]}><cylinderGeometry args={[r * 0.5, r * 0.5, 0.02, 20]} /></mesh>
    </group>
  );
};
// a beam between two points (lattice members, rams, arms)
const Beam: React.FC<{ a: P; b: P; w: number; m: THREE.Material; round?: boolean }> = ({ a, b, w, m, round }) => {
  const { pos, q, len } = useMemo(() => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
    return { pos: A.clone().add(B).multiplyScalar(0.5).toArray() as P, q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()), len: d.length() };
  }, [a, b]);
  return (
    <mesh position={pos} quaternion={q} material={m} castShadow>
      {round ? <cylinderGeometry args={[w / 2, w / 2, len, 12]} /> : <boxGeometry args={[w, len, w]} />}
    </mesh>
  );
};
const Tracks: React.FC<{ len: number; gauge: number; w: number; h: number }> = ({ len, gauge, w, h }) => {
  const m = vm();
  return (
    <>
      {[-1, 1].map((sx) => (
        <group key={sx} position={[sx * gauge / 2, h / 2, 0]}>
          <mesh material={m.tyre} castShadow receiveShadow><boxGeometry args={[w, h * 0.7, len - h]} /></mesh>
          {[-1, 1].map((sz) => <mesh key={sz} position={[0, 0, sz * (len - h) / 2]} rotation={[0, 0, Math.PI / 2]} material={m.tyre} castShadow><cylinderGeometry args={[h / 2, h / 2, w, 20]} /></mesh>)}
          <mesh position={[sx * 0.01, 0, 0]} material={m.dark}><boxGeometry args={[w + 0.04, h * 0.3, len - h * 1.2]} /></mesh>
        </group>
      ))}
    </>
  );
};

// 3-axle dump truck, bed tipped by `tip` (0..1)
export const DumpTruck: React.FC<{ p?: P; ry?: number; tip?: number; load?: boolean; scale?: number; brand?: boolean }> = ({ p = [0, 0, 0], ry = 0, tip = 0, load = true, scale = 1, brand: branded }) => {
  const m = vm();
  return (
    <group position={p} rotation={[0, ry, 0]} scale={scale}>
      <Box s={[2.5, 0.5, 9]} p={[0, 1.1, 0]} m={m.dark} />
      <Box s={[2.5, 2.2, 2.2]} p={[0, 2.35, 3.4]} m={m.yellow} />
      <Box s={[2.3, 0.9, 0.06]} p={[0, 2.85, 4.51]} m={m.glass} />
      {[-1, 1].map((sx) => <Box key={sx} s={[0.06, 0.8, 1.4]} p={[sx * 1.26, 2.85, 3.5]} m={m.glass} />)}
      <Box s={[2.6, 0.35, 0.4]} p={[0, 1.15, 4.5]} m={m.dark} />
      <group position={[0, 1.4, -3.9]} rotation={[-0.75 * tip, 0, 0]}>
        <group position={[0, 0, 3.6]}>
          <Box s={[2.6, 0.18, 6.6]} p={[0, 0, 0]} m={m.yellow} />
          {[-1, 1].map((sx) => <Box key={sx} s={[0.14, 1.6, 6.6]} p={[sx * 1.23, 0.8, 0]} m={m.yellow} />)}
          {branded ? [-1, 1].map((sx) => <Brand key={sx} p={[sx * 1.31, 0.85, 0]} ry={sx * Math.PI / 2} w={4.2} />) : null}
          <Box s={[2.6, 2.0, 0.16]} p={[0, 1.0, 3.25]} m={m.yellow} />
          {load ? <mesh position={[0, 1.3, -0.2]} scale={[1.15, 0.55, 2.9]} material={m.mud} castShadow><sphereGeometry args={[1, 16, 10]} /></mesh> : null}
        </group>
      </group>
      {[3.2, -1.6, -3.3].map((z) => [-1, 1].map((sx) => <Wheel key={`${z}${sx}`} p={[sx * 1.05, 0.55, z]} r={0.55} w={0.5} />))}
    </group>
  );
};
// vibratory soil compactor: steel drum in front, cab, two rear tyres
export const Roller: React.FC<{ p?: P; ry?: number; scale?: number }> = ({ p = [0, 0, 0], ry = 0, scale = 1 }) => {
  const m = vm();
  return (
    <group position={p} rotation={[0, ry, 0]} scale={scale}>
      <group position={[0, 0.8, 2.2]} rotation={[0, 0, Math.PI / 2]}>
        <mesh material={m.steel} castShadow receiveShadow><cylinderGeometry args={[0.8, 0.8, 2.1, 32]} /></mesh>
      </group>
      <Box s={[2.3, 0.5, 0.9]} p={[0, 1.35, 2.2]} m={m.yellow} />
      <Box s={[1.8, 1.2, 3.0]} p={[0, 1.4, -0.6]} m={m.yellow} />
      <Box s={[1.5, 1.3, 1.4]} p={[0, 2.6, -0.4]} m={m.dark} />
      <Box s={[1.4, 0.9, 1.3]} p={[0, 2.65, -0.4]} m={m.glass} />
      <Box s={[1.7, 0.1, 1.7]} p={[0, 3.3, -0.4]} m={m.yellow} />
      {[-1, 1].map((sx) => <Wheel key={sx} p={[sx * 0.85, 0.7, -1.4]} r={0.7} w={0.55} />)}
    </group>
  );
};
// tracked excavator, boom/arm angles in radians
export const Excavator: React.FC<{ p?: P; ry?: number; boom?: number; arm?: number; slew?: number; scale?: number }> = ({ p = [0, 0, 0], ry = 0, boom = 0.6, arm = -1.4, slew = 0, scale = 1 }) => {
  const m = vm();
  return (
    <group position={p} rotation={[0, ry, 0]} scale={scale}>
      <Tracks len={4.6} gauge={2.6} w={0.6} h={0.9} />
      <Box s={[2.2, 0.3, 2.2]} p={[0, 1.05, 0]} m={m.dark} />
      <group position={[0, 1.2, 0]} rotation={[0, slew, 0]}>
        <Box s={[2.6, 1.1, 3.4]} p={[0, 0.65, -0.4]} m={m.yellow} />
        <Box s={[1.0, 1.5, 1.4]} p={[-0.75, 1.85, 0.7]} m={m.yellow} />
        <Box s={[0.9, 1.1, 1.3]} p={[-0.75, 1.95, 0.75]} m={m.glass} />
        <Box s={[2.6, 0.9, 0.9]} p={[0, 0.7, -2.2]} m={m.dark} />
        <group position={[0.45, 1.1, 1.0]} rotation={[-boom, 0, 0]}>
          <Box s={[0.5, 0.6, 5.2]} p={[0, 0, 2.6]} m={m.yellow} />
          <group position={[0, 0, 5.2]} rotation={[-arm, 0, 0]}>
            <Box s={[0.4, 0.45, 3.0]} p={[0, 0, 1.5]} m={m.yellow} />
            <group position={[0, 0, 3.0]} rotation={[0.9, 0, 0]}>
              <Box s={[1.1, 0.8, 0.9]} p={[0, -0.3, 0.3]} m={m.dark} />
            </group>
          </group>
          <Beam a={[0.3, -0.3, 0.6]} b={[0.3, -0.1, 3.6]} w={0.16} m={m.chrome} round />
        </group>
      </group>
    </group>
  );
};
// crawler crane with a lattice boom; `hook` = hanging distance of the hook below the boom tip
export const Crane: React.FC<{ p?: P; ry?: number; boomLen?: number; boomAng?: number; hook?: number; children?: React.ReactNode; scale?: number }> = ({ p = [0, 0, 0], ry = 0, boomLen = 45, boomAng = 1.1, hook = 20, children, scale = 1 }) => {
  const m = vm();
  const tip: P = [0, 2.5 + Math.sin(boomAng) * boomLen, 1.5 + Math.cos(boomAng) * boomLen];
  const lattice = useMemo(() => {
    const segs: { a: P; b: P }[] = [], n = Math.round(boomLen / 2.4), w = 0.9;
    const at = (t: number, sx: number, sy: number): P => [sx * w, 2.5 + Math.sin(boomAng) * boomLen * t + sy * w * Math.cos(boomAng), 1.5 + Math.cos(boomAng) * boomLen * t - sy * w * Math.sin(boomAng)];
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) segs.push({ a: at(0, sx * (1 - 0) * 1, sy), b: at(1, sx * 0.4, sy * 0.4) });
    for (let k = 0; k < n; k++) {
      const t0 = k / n, t1 = (k + 1) / n, s0 = 1 - 0.6 * t0, s1 = 1 - 0.6 * t1;
      segs.push({ a: at(t0, -s0, -s0), b: at(t1, s1, -s1) }, { a: at(t0, -s0, s0), b: at(t1, s1, s1) }, { a: at(t0, -s0, -s0), b: at(t1, -s1, s1) }, { a: at(t0, s0, -s0), b: at(t1, s1, s1) });
    }
    return segs;
  }, [boomLen, boomAng]);
  return (
    <group position={p} rotation={[0, ry, 0]} scale={scale}>
      <Tracks len={7.5} gauge={4.6} w={1.0} h={1.2} />
      <Box s={[4.0, 2.0, 6.0]} p={[0, 2.4, -1.0]} m={m.red} />
      <Box s={[1.4, 1.8, 1.8]} p={[-1.6, 3.5, 1.5]} m={m.red} />
      <Box s={[1.3, 1.2, 1.7]} p={[-1.6, 3.7, 1.55]} m={m.glass} />
      <Box s={[4.0, 2.2, 1.6]} p={[0, 2.6, -4.6]} m={m.dark} />
      {lattice.map((l, k) => <Beam key={k} a={l.a} b={l.b} w={k < 4 ? 0.22 : 0.09} m={m.red} />)}
      <Beam a={[0, 3.6, -3.5]} b={tip} w={0.05} m={m.dark} round />
      <Beam a={tip} b={[tip[0], tip[1] - hook, tip[2]]} w={0.06} m={m.dark} round />
      <group position={[tip[0], tip[1] - hook, tip[2]]}>
        <Box s={[0.7, 1.0, 0.4]} p={[0, 0, 0]} m={m.yellow} />
        {children}
      </group>
    </group>
  );
};
// hydraulic trench cutter (the diaphragm-wall machine): crawler base, tall mast, cutter frame with two wheels
export const TrenchCutter: React.FC<{ p?: P; ry?: number; depth?: number; scale?: number; brand?: boolean }> = ({ p = [0, 0, 0], ry = 0, depth = 6, scale = 1, brand: branded }) => {
  const m = vm();
  return (
    <group position={p} rotation={[0, ry, 0]} scale={scale}>
      <Tracks len={7} gauge={4.2} w={0.9} h={1.1} />
      <Box s={[3.6, 2.2, 5.6]} p={[0, 2.3, -1.2]} m={m.yellow} />
      {branded ? [-1, 1].map((sx) => <Brand key={sx} p={[sx * 1.81, 2.35, -1.4]} ry={sx * Math.PI / 2} w={4.4} />) : null}
      <Box s={[1.4, 1.8, 1.7]} p={[1.4, 3.6, 0.9]} m={m.yellow} />
      <Box s={[1.3, 1.2, 1.6]} p={[1.4, 3.8, 0.95]} m={m.glass} />
      <Box s={[3.6, 2.0, 1.4]} p={[0, 2.3, -4.6]} m={m.dark} />
      <Box s={[0.9, 26, 0.9]} p={[0, 13.5, 2.6]} m={m.yellow} />
      <Beam a={[0, 3.4, -2.6]} b={[0, 24, 2.4]} w={0.35} m={m.yellow} />
      <Box s={[1.4, 0.8, 1.6]} p={[0, 26.6, 2.6]} m={m.dark} />
      {/* hoses and the cutter frame on its cable, `depth` metres below ground */}
      {[-0.25, 0.25].map((x) => <Beam key={x} a={[x, 26.2, 3.2]} b={[x, -depth + 3, 3.2]} w={0.09} m={m.dark} round />)}
      <group position={[0, -depth, 3.2]}>
        <Box s={[2.8, 6.5, 1.1]} p={[0, 3.3, 0]} m={m.yellow} />
        {[-0.75, 0.75].map((x) => (
          <group key={x} position={[x, 0.2, 0]} rotation={[0, 0, Math.PI / 2]}>
            <mesh material={m.dark} castShadow><cylinderGeometry args={[0.7, 0.7, 1.1, 14]} /></mesh>
          </group>
        ))}
      </group>
    </group>
  );
};
// flat-top work barge with a small crane, for the "river current" shot
export const Barge: React.FC<{ p?: P; ry?: number; rz?: number }> = ({ p = [0, 0, 0], ry = 0, rz = 0 }) => {
  const m = vm();
  return (
    <group position={p} rotation={[0, ry, rz]}>
      <Box s={[14, 2.4, 34]} p={[0, -0.4, 0]} m={m.hull} />
      <Box s={[14.2, 0.2, 34.2]} p={[0, 0.85, 0]} m={m.deck} />
      <Box s={[14.3, 0.35, 34.3]} p={[0, -1.2, 0]} m={m.orange} />
      {Array.from({ length: 6 }, (_, k) => <Box key={k} s={[0.3, 0.3, 0.3]} p={[6.6, 1.1, -14 + k * 5.6]} m={m.dark} />)}
      <Crane p={[0, 0.95, -6]} boomLen={28} boomAng={0.95} hook={9} scale={0.7} />
      <Box s={[5, 3, 4]} p={[-3.5, 2.5, 11]} m={m.white} />
      <Box s={[4.6, 1, 0.05]} p={[-3.5, 3.0, 13.03]} m={m.glass} />
    </group>
  );
};
