// "Chandrudu maayam aithe?" — a premium isometric 3D city kit in the spirit of the CityRT reference: dense low-poly
// blocks (houses with gable roofs, apartment blocks with rooftop water tanks and AC units, shop rows with awnings,
// glass offices), streets with lane lines and crosswalks, parked and moving cars, autos and buses, round trees and
// palms, street lamps; soft sun shadows, thin ink outlines (cyclone2's ink pass), warm muted colours.
// Landmarks of Telangana and Andhra: Hussain Sagar with the Buddha statue, Charminar (earthhole3d), Vizag's RK Beach
// with the Kursura submarine, Kakinada's fishing harbour, the Coringa mangroves. Day and night lighting.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useMemo } from "react";
import * as THREE from "three";
import { L1, Paper, Post, rnd, V3, VH, VW } from "../cyclone2/stage";
import { Earth as EarthToon } from "../earthhole3d/World";

// ---------- materials: flat Lambert, cached by colour; emissive for lit windows and lamps ----------
const MATS = new Map<string, THREE.Material>();
// winter: while FROST is set (the snow shot), every colour is mixed toward snow white, so roofs, trees and streets frost
let FROST = 0;
export const setFrost = (k: number) => { FROST = k; };
export const mat = (c: string, emit = 0) => {
  const col = FROST ? "#" + new THREE.Color(c).lerp(new THREE.Color("#F2F6FA"), FROST).getHexString() : c;
  const k = `${col}|${emit}`;
  if (!MATS.has(k)) MATS.set(k, new THREE.MeshLambertMaterial({ color: col, flatShading: true, emissive: emit ? new THREE.Color(col) : new THREE.Color(0), emissiveIntensity: emit }));
  return MATS.get(k)!;
};
type BP = { p: V3; s: V3; c: string; r?: V3; emit?: number; cast?: boolean };
export const B: React.FC<BP> = ({ p, s, c, r = [0, 0, 0], emit = 0, cast = true }) => (
  <mesh position={p} rotation={r} material={mat(c, emit)} castShadow={cast} receiveShadow><boxGeometry args={s} /></mesh>
);
export const Cy: React.FC<{ p: V3; r0: number; r1?: number; h: number; c: string; seg?: number; rot?: V3; emit?: number }> = ({ p, r0, r1, h, c, seg = 12, rot = [0, 0, 0], emit = 0 }) => (
  <mesh position={p} rotation={rot} material={mat(c, emit)} castShadow receiveShadow><cylinderGeometry args={[r1 ?? r0, r0, h, seg]} /></mesh>
);
const prismGeo = (() => { const s = new THREE.Shape(); s.moveTo(-0.5, 0); s.lineTo(0.5, 0); s.lineTo(0, 0.5); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); g.translate(0, 0, -0.5); return g; })();
const Roof: React.FC<{ p: V3; w: number; d: number; h: number; c: string; ry?: number }> = ({ p, w, d, h, c, ry = 0 }) => (
  <mesh geometry={prismGeo} position={p} rotation={[0, ry, 0]} scale={[w, h * 2, d]} material={mat(c)} castShadow receiveShadow />
);

// ---------- palette (CityRT-like: sage ground, slate and terracotta roofs, cream walls) ----------
export const PAL = {
  grass: "#86A85E", grass2: "#7A9C55", walk: "#D8CCB2", road: "#6F6A64", line: "#E9D27A", white: "#F2EEE4",
  walls: ["#E8DCC2", "#D9C6A6", "#C9B9A0", "#E6D3B8", "#BFC7C9", "#D7C7B0"],
  roofs: ["#5E636D", "#4E545E", "#B8613C", "#9C4F36", "#6B6F78", "#7A5A48"],
  accents: ["#2F6FD6", "#E5432B", "#2FA39A", "#E6A532", "#7C6CD6", "#3E9A4E"],
  water: "#6DB3D6", deep: "#3F7FAE", sand: "#E3CB94",
};
const pick = <T,>(a: T[], r: () => number) => a[Math.floor(r() * a.length) % a.length];

// ---------- buildings ----------
// far-away blocks are drawn "lite" (one strip per floor instead of every window) so whole cities stay fast
export const LiteCtx = React.createContext(false);
const Windows: React.FC<{ w: number; h: number; z: number; floors: number; cols: number; y0?: number; night: number; seed: number; frame?: string }> = ({ w, h, z, floors, cols, y0 = 0.35, night, seed, frame = "#3A4250" }) => {
  const lite = React.useContext(LiteCtx);
  if (lite) return <>{Array.from({ length: floors }, (_, f) => <B key={f} p={[0, y0 + f * ((h - y0 - 0.2) / floors), z]} s={[w * 0.86, 0.22, 0.03]} c={night ? "#E8C27A" : frame} emit={night ? 0.55 * night : 0} cast={false} />)}</>;
  const r = rnd(seed), out: React.ReactNode[] = [];
  for (let f = 0; f < floors; f++) for (let k = 0; k < cols; k++) {
    const lit = night > 0 && r() < 0.55;
    out.push(<B key={`${f}-${k}`} p={[-w / 2 + (k + 0.5) * (w / cols), y0 + f * ((h - y0 - 0.2) / floors), z]} s={[(w / cols) * 0.5, 0.26, 0.03]} c={lit ? "#FFD98A" : frame} emit={lit ? 0.9 * night : 0} cast={false} />);
  }
  return <>{out}</>;
};
export const House: React.FC<{ p: V3; ry?: number; seed: number; night?: number }> = ({ p, ry = 0, seed, night = 0 }) => {
  const r = rnd(seed), w = 1.6 + r() * 0.6, d = 1.4 + r() * 0.5, h = 1.0 + r() * 0.5, wall = pick(PAL.walls, r), roof = pick(PAL.roofs, r);
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <B p={[0, h / 2, 0]} s={[w, h, d]} c={wall} />
      <Roof p={[0, h, 0]} w={w + 0.2} d={d + 0.2} h={0.5 + r() * 0.2} c={roof} />
      <B p={[w * 0.25, h + 0.45, -d * 0.2]} s={[0.18, 0.5, 0.18]} c="#8A5A48" />
      <B p={[-w * 0.2, 0.38, d / 2 + 0.01]} s={[0.32, 0.6, 0.03]} c="#6B4A38" cast={false} />
      <Windows w={w} h={h} z={d / 2 + 0.01} floors={1} cols={2} y0={0.55} night={night} seed={seed + 1} />
    </group>
  );
};
export const Apartment: React.FC<{ p: V3; ry?: number; seed: number; night?: number; floors?: number }> = ({ p, ry = 0, seed, night = 0, floors }) => {
  const r = rnd(seed), w = 2.2 + r() * 1.2, d = 1.8 + r() * 0.8, fl = floors ?? 3 + Math.floor(r() * 5), h = fl * 0.55 + 0.3, wall = pick(PAL.walls, r);
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <B p={[0, h / 2, 0]} s={[w, h, d]} c={wall} />
      <B p={[0, h + 0.08, 0]} s={[w + 0.08, 0.16, d + 0.08]} c="#B8AD98" />
      {/* balconies along the front */}
      {Array.from({ length: fl - 1 }, (_, i) => <B key={i} p={[0, 0.85 + i * 0.55, d / 2 + 0.12]} s={[w * 0.9, 0.05, 0.24]} c="#CFC4AE" cast={false} />)}
      <Windows w={w} h={h} z={d / 2 + 0.01} floors={fl} cols={Math.max(2, Math.round(w / 0.55))} night={night} seed={seed + 2} />
      <Windows w={d} h={h} z={0} floors={fl} cols={2} night={night} seed={seed + 3} />
      {/* the roof: black water tanks, a stair room, AC units, a dish */}
      <Cy p={[-w * 0.25, h + 0.42, -d * 0.2]} r0={0.22} h={0.5} c="#24262B" seg={14} />
      {r() < 0.6 ? <Cy p={[w * 0.05, h + 0.42, -d * 0.25]} r0={0.2} h={0.45} c="#2B4E8A" seg={14} /> : null}
      <B p={[w * 0.28, h + 0.35, d * 0.15]} s={[0.6, 0.5, 0.5]} c={wall} />
      {[0, 1].map((k) => <B key={k} p={[-w * 0.3 + k * 0.4, h + 0.24, d * 0.25]} s={[0.26, 0.18, 0.2]} c="#D9DDE0" />)}
    </group>
  );
};
export const ShopRow: React.FC<{ p: V3; ry?: number; seed: number; night?: number; n?: number }> = ({ p, ry = 0, seed, night = 0, n = 3 }) => {
  const r = rnd(seed);
  return (
    <group position={p} rotation={[0, ry, 0]}>
      {Array.from({ length: n }, (_, i) => {
        const w = 1.1, x = (i - (n - 1) / 2) * w, h = 0.9 + r() * 0.5, col = pick(PAL.accents, r);
        return (
          <group key={i} position={[x, 0, 0]}>
            <B p={[0, h / 2, 0]} s={[w - 0.04, h, 1.3]} c={pick(PAL.walls, r)} />
            <B p={[0, 0.72, 0.78]} s={[w - 0.1, 0.06, 0.4]} r={[0.25, 0, 0]} c={col} />
            <B p={[0, 0.32, 0.66]} s={[w - 0.3, 0.5, 0.02]} c={night ? "#FFE3A8" : "#3A4250"} emit={night ? 0.8 * night : 0} cast={false} />
            <B p={[0, h + 0.18, 0.6]} s={[w * 0.8, 0.26, 0.05]} c={col} emit={night ? 0.5 * night : 0} />
          </group>
        );
      })}
    </group>
  );
};
export const Office: React.FC<{ p: V3; ry?: number; seed: number; night?: number; h?: number }> = ({ p, ry = 0, seed, night = 0, h: hh }) => {
  const r = rnd(seed), w = 2.4, d = 2.2, h = hh ?? 5 + r() * 4, fl = Math.round(h / 0.45);
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <B p={[0, h / 2, 0]} s={[w, h, d]} c="#9FB3C4" />
      {Array.from({ length: fl }, (_, i) => <B key={i} p={[0, 0.3 + i * 0.45, 0]} s={[w + 0.02, 0.08, d + 0.02]} c="#E8EEF2" cast={false} />)}
      <Windows w={w} h={h} z={d / 2 + 0.012} floors={fl} cols={5} night={night} seed={seed + 5} frame="#5D7890" />
      <B p={[0, h + 0.25, 0]} s={[w * 0.6, 0.5, d * 0.6]} c="#7D8C99" />
    </group>
  );
};

// ---------- trees, palms, lamps, cars ----------
const TREE_G = ["#5E8F45", "#6E9E4E", "#4F7F3C", "#7FA858"];
export const Tree: React.FC<{ p: V3; s?: number; seed?: number; c?: string }> = ({ p, s = 1, seed = 1, c }) => {
  const r = rnd(seed * 7919 + 17); r(); r();
  return (
    <group position={p} scale={s}>
      <Cy p={[0, 0.3, 0]} r0={0.07} h={0.6} c="#6B4A32" seg={6} />
      <mesh position={[0, 0.85, 0]} material={mat(c ?? pick(TREE_G, r))} castShadow receiveShadow scale={[1, 0.9 + r() * 0.3, 1]}><icosahedronGeometry args={[0.45 + r() * 0.15, 1]} /></mesh>
    </group>
  );
};
export const Palm: React.FC<{ p: V3; s?: number; seed?: number }> = ({ p, s = 1, seed = 1 }) => (
  <group position={p} scale={s}>
    <Cy p={[0.05, 0.9, 0]} r0={0.07} r1={0.05} h={1.8} c="#8A6A4C" rot={[0, 0, -0.08]} seg={6} />
    {Array.from({ length: 7 }, (_, i) => (
      <group key={i} position={[0.12, 1.8, 0]} rotation={[0, (i / 7) * Math.PI * 2 + seed, 0]}>
        <mesh position={[0.4, -0.08, 0]} rotation={[0, 0, -0.45]} scale={[1, 0.12, 0.3]} material={mat(i % 2 ? "#3E8A4A" : "#4F9C55")} castShadow><coneGeometry args={[0.32, 1.0, 4]} /></mesh>
      </group>
    ))}
  </group>
);
export const Lamp: React.FC<{ p: V3; night?: number }> = ({ p, night = 0 }) => (
  <group position={p}>
    <Cy p={[0, 0.55, 0]} r0={0.03} h={1.1} c="#3A3F4A" seg={6} />
    <B p={[0.12, 1.1, 0]} s={[0.3, 0.05, 0.08]} c="#3A3F4A" />
    <B p={[0.24, 1.06, 0]} s={[0.12, 0.05, 0.1]} c={night ? "#FFE3A0" : "#D9DDE0"} emit={night ? 1.2 * night : 0} />
    {night > 0 ? <mesh ref={L1} position={[0.24, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.7, 24]} /><meshBasicMaterial color="#FFD98A" transparent opacity={0.35 * night} depthWrite={false} toneMapped={false} /></mesh> : null}
  </group>
);
const CAR_C = ["#E5432B", "#2F6FD6", "#F2EEE4", "#3A3F4A", "#E6A532", "#2FA39A", "#9AA6B8"];
export const Car: React.FC<{ p: V3; ry?: number; seed?: number; kind?: "car" | "auto" | "bus"; night?: number }> = ({ p, ry = 0, seed = 1, kind = "car", night = 0 }) => {
  const r = rnd(seed * 7919 + 104729); r(); r(); const c = kind === "auto" ? "#E8C230" : kind === "bus" ? "#C8382C" : pick(CAR_C, r);
  const L = kind === "bus" ? 1.9 : kind === "auto" ? 0.55 : 0.8, W = kind === "bus" ? 0.5 : kind === "auto" ? 0.4 : 0.4;
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <B p={[0, 0.17, 0]} s={[L, kind === "bus" ? 0.5 : 0.18, W]} c={c} />
      {kind === "car" ? <B p={[-0.04, 0.32, 0]} s={[L * 0.55, 0.14, W * 0.9]} c="#3E4A5C" /> : null}
      {kind === "auto" ? <B p={[-0.04, 0.36, 0]} s={[0.42, 0.06, 0.42]} c="#2B3A2B" /> : null}
      {kind === "bus" ? <B p={[0, 0.34, 0]} s={[L - 0.1, 0.12, W + 0.01]} c={night ? "#FFE3A8" : "#3E4A5C"} emit={night ? 0.6 * night : 0} cast={false} /> : null}
      {night > 0 ? <B p={[L / 2 + 0.01, 0.17, 0]} s={[0.02, 0.06, W * 0.7]} c="#FFF2C0" emit={1.5 * night} cast={false} /> : null}
    </group>
  );
};

// ---------- a city district: blocks between streets, filled from a seed ----------
export const City: React.FC<{ nx: number; nz: number; seed: number; night?: number; t?: number; skipCells?: (i: number, j: number) => boolean; tall?: number; x0?: number; z0?: number; focus?: [number, number]; near?: number; traffic?: boolean; ground?: string }> = ({ nx, nz, seed, night = 0, t = 0, skipCells, tall = 0.2, x0 = 0, z0 = 0, focus = [0, 0], near = 1e9, traffic = true, ground }) => {
  const BS = 7, RW = 1.6, STEP = BS + RW;
  const items = useMemo(() => {
    const r = rnd(seed), out: React.ReactNode[] = [];
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const cx = x0 + i * STEP, cz = z0 + j * STEP, key = `${i}-${j}`;
      if (skipCells?.(i, j)) continue;
      const lite = Math.hypot(cx - focus[0], cz - focus[1]) > near;
      const blk: React.ReactNode[] = [];
      const push = (n: React.ReactNode) => blk.push(n);
      push(<B key={`w${key}`} p={[cx, 0.04, cz]} s={[BS + 0.3, 0.08, BS + 0.3]} c={PAL.walk} cast={false} />);
      push(<B key={`g${key}`} p={[cx, 0.09, cz]} s={[BS - 0.3, 0.04, BS - 0.3]} c={(r() < 0.5 ? ground ?? PAL.grass : ground ?? PAL.grass2)} cast={false} />);
      const kind = r();
      if (kind < 0.07) {   // a park block with trees and a pond
        for (let k = 0; k < 9; k++) push(<Tree key={`pt${key}${k}`} p={[cx - 2.8 + r() * 5.6, 0.1, cz - 2.8 + r() * 5.6]} s={0.9 + r() * 0.5} seed={i * 31 + j * 7 + k} />);
        push(<Cy key={`pd${key}`} p={[cx, 0.1, cz]} r0={1.2} h={0.04} c={PAL.water} seg={24} />);
      } else if (kind < 0.11) {   // a parking lot with cars
        push(<B key={`pl${key}`} p={[cx, 0.12, cz]} s={[BS - 1, 0.03, BS - 1.5]} c="#8C8780" cast={false} />);
        for (let k = 0; k < 10; k++) push(<Car key={`pc${key}${k}`} p={[cx - 2.6 + (k % 5) * 1.3, 0.12, cz + (k < 5 ? -1.2 : 1.2)]} ry={Math.PI / 2} seed={k + i * 9 + j} night={night * 0} />);
      } else {
        // six lots per block: denser streets, like a real old city
        const lots: [number, number][] = [[-2.3, -1.75], [0, -1.75], [2.3, -1.75], [-2.3, 1.75], [0, 1.75], [2.3, 1.75]];
        lots.forEach(([dx, dz], k) => {
          const s2 = r(), sd = Math.floor(r() * 9999), ry = dz > 0 ? 0 : Math.PI;
          const p: V3 = [cx + dx, 0.1, cz + dz];
          const sc = 0.78;   // smaller footprints so six fit a block
          const el = s2 < tall ? <Office p={[0, 0, 0]} ry={ry} seed={sd} night={night} /> : s2 < 0.5 ? <Apartment p={[0, 0, 0]} ry={ry} seed={sd} night={night} /> : s2 < 0.68 ? <ShopRow p={[0, 0, 0]} ry={ry} seed={sd} night={night} n={2} /> : <House p={[0, 0, 0]} ry={ry} seed={sd} night={night} />;
          push(<group key={`b${key}${k}`} position={p} scale={sc}>{el}</group>);
        });
        if (!lite) for (let k = 0; k < 3; k++) push(<Tree key={`t${key}${k}`} p={[cx - 3.2 + r() * 6.4, 0.1, cz + (r() < 0.5 ? -3.25 : 3.25)]} s={0.7} seed={k + i * 5 + j * 3} />);
      }
      out.push(<LiteCtx.Provider key={`blk${key}`} value={lite}>{blk}</LiteCtx.Provider>);
    }
    // streets: asphalt, centre lines, crosswalks, lamps
    for (let i = 0; i <= nx; i++) {
      const x = x0 + i * STEP - STEP / 2;
      out.push(<B key={`rx${i}`} p={[x, 0.02, z0 + (nz - 1) * STEP / 2]} s={[RW, 0.04, nz * STEP + RW]} c={PAL.road} cast={false} />);
      for (let j = 0; j < nz * 3; j++) out.push(<B key={`lx${i}-${j}`} p={[x, 0.045, z0 - STEP / 2 + j * (STEP / 3) + 1]} s={[0.06, 0.01, 1.1]} c={PAL.line} cast={false} />);
    }
    for (let j = 0; j <= nz; j++) {
      const z = z0 + j * STEP - STEP / 2;
      out.push(<B key={`rz${j}`} p={[x0 + (nx - 1) * STEP / 2, 0.021, z]} s={[nx * STEP + RW, 0.04, RW]} c={PAL.road} cast={false} />);
      for (let i = 0; i <= nx; i++) for (let k = 0; k < 5; k++) out.push(<B key={`cw${i}-${j}-${k}`} p={[x0 + i * STEP - STEP / 2 + 1.05, 0.05, z - 0.6 + k * 0.3]} s={[0.4, 0.01, 0.16]} c={PAL.white} cast={false} />);
    }
    for (let i = 0; i < nx; i++) for (let j = 0; j <= nz; j++) out.push(<Lamp key={`lp${i}-${j}`} p={[x0 + i * STEP, 0.08, z0 + j * STEP - STEP / 2 + 0.95]} night={night} />);
    return out;
  }, [nx, nz, seed, night, skipCells, tall, x0, z0, focus[0], focus[1], near, ground]);
  // traffic moving along the streets
  const cars = !traffic ? [] : Array.from({ length: nx * 3 }, (_, k) => {
    const i = k % (nx + 1), along = ((t * (0.9 + (k % 3) * 0.3) + k * 3.7) % (nz * STEP)) - STEP / 2, x = x0 + i * STEP - STEP / 2 + (k % 2 ? 0.4 : -0.4);
    return <Car key={`mv${k}`} p={[x, 0.04, z0 + (k % 2 ? along : nz * STEP - STEP - along)]} ry={k % 2 ? -Math.PI / 2 : Math.PI / 2} seed={k + 40} kind={k % 5 === 0 ? "auto" : k % 7 === 0 ? "bus" : "car"} night={night} />;
  });
  return <group>{items}{cars}</group>;
};

// ---------- water with a shoreline ----------
export const Water: React.FC<{ p: V3; s: [number, number]; level?: number; c?: string }> = ({ p, s, level = 0, c = PAL.water }) => (
  <group>
    <mesh position={[p[0], p[1] - 1.5, p[2]]} material={mat("#3F6E8E")} receiveShadow><boxGeometry args={[s[0], 3, s[1]]} /></mesh>
    <mesh position={[p[0], p[1] + level, p[2]]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={s} /><meshLambertMaterial color={c} /></mesh>
    {/* a band of foam where the water meets the shore (its near edge) */}
    <mesh ref={L1} position={[p[0], p[1] + level + 0.01, p[2] - s[1] / 2 + 0.35]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[s[0], 0.5]} /><meshBasicMaterial color="#F4FAFF" transparent opacity={0.8} toneMapped={false} /></mesh>
  </group>
);

// ---------- Hussain Sagar's Buddha: the standing monolith in white granite on the Rock of Gibraltar in the lake ----------
// A standing figure in flowing robes (a lathe-turned silhouette: feet, the robe's hem, waist, chest, shoulders), the robe
// draped over the left shoulder in diagonal folds, the left hand holding the robe's edge, the right hand raised palm
// forward (abhaya mudra); a calm face with long earlobes, curled hair and the ushnisha; a lotus pedestal on tiers.
const robeGeo = (() => {
  const pts = [[0.001, 0], [0.34, 0], [0.4, 0.08], [0.43, 0.3], [0.4, 0.9], [0.34, 1.5], [0.3, 1.9], [0.33, 2.2], [0.36, 2.45], [0.34, 2.62], [0.22, 2.74], [0.11, 2.8], [0.001, 2.82]];
  const g = new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 40);
  g.scale(1, 1, 0.72);   // a little flatter front to back, like a carved figure
  return g;
})();
const STONE = "#EDE8DE", STONE2 = "#DCD5C8";
export const Buddha: React.FC<{ glow?: number }> = ({ glow = 0 }) => (
  <group>
    {/* the robe: the body under it, then folds sweeping from the left shoulder down across the front */}
    <mesh geometry={robeGeo} material={mat(STONE, glow * 0.25)} castShadow receiveShadow />
    {Array.from({ length: 7 }, (_, i) => (
      <mesh key={i} position={[0.02, 0.75 + i * 0.26, 0.02]} rotation={[0.12, 0, 0.55 - i * 0.03]} scale={[1, 1, 0.72]} material={mat(STONE2)}>
        <torusGeometry args={[0.36 - Math.abs(i - 3) * 0.012, 0.012, 6, 32, Math.PI * 0.9]} />
      </mesh>
    ))}
    {/* the robe's hem, a wavy band at the ankles, and the feet */}
    <mesh position={[0, 0.12, 0]} scale={[1, 1, 0.72]} material={mat(STONE2)}><torusGeometry args={[0.41, 0.03, 6, 40]} /></mesh>
    {[-0.12, 0.12].map((x) => <mesh key={x} position={[x, 0.04, 0.3]} scale={[1, 0.5, 1.6]} material={mat(STONE)}><sphereGeometry args={[0.08, 10, 8]} /></mesh>)}
    {/* left arm down along the body, the hand gathering the robe's edge */}
    <group position={[-0.34, 2.5, 0]} rotation={[0, 0, 0.12]}>
      <mesh position={[0, -0.45, 0]} material={mat(STONE)} castShadow><capsuleGeometry args={[0.085, 0.7, 6, 12]} /></mesh>
      <mesh position={[0.02, -0.95, 0.05]} material={mat(STONE)}><capsuleGeometry args={[0.07, 0.42, 6, 10]} /></mesh>
      <mesh position={[0.03, -1.28, 0.08]} scale={[0.9, 1.2, 0.7]} material={mat(STONE)}><sphereGeometry args={[0.08, 10, 8]} /></mesh>
      <mesh position={[0.05, -1.5, 0.06]} scale={[0.5, 1.4, 0.4]} material={mat(STONE2)}><boxGeometry args={[0.16, 0.36, 0.1]} /></mesh>
    </group>
    {/* right arm: the upper arm down, the forearm raised, the palm facing forward — the abhaya mudra */}
    <group position={[0.34, 2.5, 0]}>
      <mesh position={[0.06, -0.3, 0.02]} rotation={[0, 0, -0.18]} material={mat(STONE)} castShadow><capsuleGeometry args={[0.085, 0.45, 6, 12]} /></mesh>
      <mesh position={[0.12, -0.25, 0.22]} rotation={[-0.25, 0, 0]} material={mat(STONE)}><capsuleGeometry args={[0.07, 0.4, 6, 10]} /></mesh>
      <mesh position={[0.12, 0.05, 0.3]} material={mat(STONE)}><boxGeometry args={[0.15, 0.2, 0.05]} /></mesh>
      {[-0.045, -0.015, 0.015, 0.045].map((x) => <mesh key={x} position={[0.12 + x, 0.19, 0.3]} material={mat(STONE)}><capsuleGeometry args={[0.014, 0.08, 4, 6]} /></mesh>)}
      <mesh position={[0.045, 0.07, 0.31]} rotation={[0, 0, 0.7]} material={mat(STONE)}><capsuleGeometry args={[0.016, 0.06, 4, 6]} /></mesh>
    </group>
    {/* the head: neck with folds, a calm face, long earlobes, curled hair and the ushnisha */}
    <mesh position={[0, 2.86, 0]} material={mat(STONE)}><cylinderGeometry args={[0.09, 0.1, 0.12, 16]} /></mesh>
    <group position={[0, 3.06, 0]}>
      <mesh scale={[0.88, 1.08, 0.92]} material={mat(STONE, glow * 0.3)} castShadow><sphereGeometry args={[0.2, 24, 18]} /></mesh>
      {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.175, -0.07, -0.01]} scale={[0.35, 1.3, 0.55]} material={mat(STONE)}><capsuleGeometry args={[0.04, 0.14, 4, 8]} /></mesh>)}
      {[-1, 1].map((sd) => <mesh key={`e${sd}`} position={[sd * 0.065, 0.02, 0.17]} rotation={[0, 0, sd * 0.1]} material={mat("#B9B0A2")}><boxGeometry args={[0.07, 0.008, 0.01]} /></mesh>)}
      <mesh position={[0, -0.03, 0.18]} material={mat(STONE)}><boxGeometry args={[0.03, 0.08, 0.03]} /></mesh>
      <mesh position={[0, 0.06, -0.01]} scale={[0.92, 0.72, 0.95]} material={mat(STONE2)}><sphereGeometry args={[0.2, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} /></mesh>
      {Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * 0.15, 0.13 + (i % 2) * 0.03, Math.sin(a) * 0.15]} material={mat(STONE2)}><sphereGeometry args={[0.025, 6, 5]} /></mesh>; })}
      <mesh position={[0, 0.22, -0.01]} material={mat(STONE2)}><sphereGeometry args={[0.085, 14, 10]} /></mesh>
    </group>
  </group>
);
export const BuddhaIsle: React.FC<{ p: V3; night?: number }> = ({ p, night = 0 }) => (
  <group position={p}>
    {/* the rock island and the tiered platform */}
    <mesh position={[0, 0.2, 0]} material={mat("#8C8579")} castShadow receiveShadow scale={[1.9, 0.45, 1.6]}><icosahedronGeometry args={[1, 1]} /></mesh>
    <Cy p={[0, 0.62, 0]} r0={1.0} h={0.3} c="#D8D0C2" seg={8} />
    <Cy p={[0, 0.88, 0]} r0={0.78} h={0.24} c="#E9E2D6" seg={8} />
    {/* the lotus pedestal: a ring of petals under the feet */}
    <Cy p={[0, 1.08, 0]} r0={0.6} r1={0.52} h={0.18} c={STONE} seg={24} />
    {Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * 0.55, 1.22, Math.sin(a) * 0.55]} rotation={[Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5]} scale={[0.5, 1, 0.3]} material={mat(STONE2)}><sphereGeometry args={[0.14, 8, 6]} /></mesh>; })}
    <group position={[0, 1.24, 0]} scale={1.15}><Buddha glow={night} /></group>
  </group>
);

// ---------- the Kursura submarine on RK Beach ----------
export const Submarine: React.FC<{ p: V3; ry?: number }> = ({ p, ry = 0 }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <mesh position={[0, 0.7, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 1]} material={mat("#2E3238")} castShadow receiveShadow><capsuleGeometry args={[0.55, 6, 6, 16]} /></mesh>
    <B p={[0.8, 1.55, 0]} s={[1.2, 0.9, 0.5]} c="#2E3238" />
    <B p={[0.8, 2.05, 0]} s={[0.4, 0.3, 0.08]} c="#3A3F48" />
    {[-2, -1, 0, 1, 2].map((x) => <B key={x} p={[x, 0.15, 0]} s={[0.2, 0.3, 1.2]} c="#8C8579" />)}
  </group>
);
// ---------- fishing trawlers, painted like the boats at Kakinada ----------
export const Trawler: React.FC<{ p: V3; ry?: number; seed?: number; tilt?: number }> = ({ p, ry = 0, seed = 1, tilt = 0 }) => {
  const r = rnd(seed * 3 + 2), hull = pick(["#2F6FD6", "#E5432B", "#2FA39A", "#E6A532", "#F2EEE4"], r);
  return (
    <group position={p} rotation={[tilt, ry, tilt * 0.5]}>
      <mesh position={[0, 0.3, 0]} scale={[2.2, 0.6, 0.8]} material={mat(hull)} castShadow receiveShadow><boxGeometry args={[1, 1, 1]} /></mesh>
      <mesh position={[1.25, 0.38, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.6, 0.4, 0.8]} material={mat(hull)} castShadow><coneGeometry args={[0.5, 0.6, 4]} /></mesh>
      <B p={[0, 0.62, 0]} s={[2.2, 0.06, 0.82]} c="#F2EEE4" />
      <B p={[-0.5, 0.95, 0]} s={[0.7, 0.6, 0.6]} c="#F2EEE4" />
      <Cy p={[0.4, 1.3, 0]} r0={0.03} h={1.3} c="#5A3A22" seg={6} />
      <B p={[0.4, 1.95, 0]} s={[0.04, 0.2, 0.3]} c={pick(PAL.accents, r)} />
    </group>
  );
};
// ---------- a mangrove tree on stilt roots ----------
export const Mangrove: React.FC<{ p: V3; s?: number; seed?: number; dead?: number }> = ({ p, s = 1, seed = 1, dead = 0 }) => (
  <group position={p} scale={s}>
    {Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * Math.PI * 2 + seed; return <Cy key={i} p={[Math.cos(a) * 0.25, 0.25, Math.sin(a) * 0.25]} r0={0.025} h={0.6} rot={[Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5]} c="#6B5A42" seg={5} />; })}
    <Cy p={[0, 0.7, 0]} r0={0.06} h={0.6} c="#6B5A42" seg={6} />
    <mesh position={[0, 1.15, 0]} scale={[1.2, 0.7, 1.2]} material={mat(dead > (seed % 10) / 10 ? (seed % 2 ? "#8A6A3A" : "#A07A44") : seed % 2 ? "#3F7A3C" : "#4E8A44")} castShadow><icosahedronGeometry args={[0.55, 1]} /></mesh>
  </group>
);

// ---------- the stage: sky colour, sun or moonlight with soft shadows, ink outlines, a near-isometric lens ----------
const GL: React.FC<{ bg: string; fog?: [number, number] }> = ({ bg, fog }) => { const { gl, scene } = useThree(); gl.toneMapping = THREE.NoToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; scene.background = new THREE.Color(bg); scene.fog = fog ? new THREE.Fog(bg, fog[0], fog[1]) : null; return null; };
export const IsoCam: React.FC<{ target: V3; dist?: number; az?: number; el?: number; fov?: number }> = ({ target, dist = 120, az = 0.785, el = 0.62, fov = 14 }) => {
  const { camera } = useThree(); const c = camera as THREE.PerspectiveCamera;
  c.fov = fov; c.near = 1; c.far = 2000; c.layers.enableAll();   // layer 1 (sky, glows, stars) must be drawn too
  c.position.set(target[0] + Math.sin(az) * Math.cos(el) * dist, target[1] + Math.sin(el) * dist, target[2] + Math.cos(az) * Math.cos(el) * dist);
  c.lookAt(...target); c.updateProjectionMatrix();
  return null;
};
export const isoCamCfg = (target: V3, dist = 120, az = 0.785, el = 0.62, fov = 14) => ({ pos: [target[0] + Math.sin(az) * Math.cos(el) * dist, target[1] + Math.sin(el) * dist, target[2] + Math.cos(az) * Math.cos(el) * dist] as V3, target, fov });
export const IsoStage: React.FC<{ children: React.ReactNode; bg: string; night?: number; sun?: V3; span?: number; fog?: [number, number]; sky?: [string, string, string] }> = ({ children, bg, night = 0, sun = [-30, 50, 25], span = 40, fog, sky }) => (
  <ThreeCanvas width={VW} height={VH} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} style={{ position: "absolute", inset: 0 }}>
    <GL bg={bg} fog={fog} />
    {sky ? <Paper a={sky[0]} b={sky[1]} c={sky[2]} /> : null}
    <hemisphereLight args={[night ? "#8C9CD8" : "#FFF6E6", night ? "#2A3050" : "#8A9A6A", night ? 0.75 : 1.1]} />
    <directionalLight position={sun} intensity={night ? 0.55 : 1.9} color={night ? "#AFC4FF" : "#FFF0D8"} castShadow
      shadow-mapSize={[4096, 4096]} shadow-camera-left={-span} shadow-camera-right={span} shadow-camera-top={span} shadow-camera-bottom={-span} shadow-camera-near={1} shadow-camera-far={300} shadow-bias={-0.0004} shadow-radius={3} />
    {children}
    <Post strength={1} ink={0.55} />
  </ThreeCanvas>
);

// ---------- people on the street ----------
const SKIN = ["#C98A62", "#B07850", "#D9A07A", "#8E5A3A"];
// people in the lift-v2 look, built in 3D: a big round head with hair, eyes, eyebrows, cheeks and a smile; a rounded
// shirt with a collar; trousers, shoes, sleeved arms. Poses: "idle", "up" (arms raised in fear), "point", "sit".
const SHIRTS = ["#3F8F8A", "#E0A63A", "#C85A6A", "#5A6FB0", "#7A9A4A", "#2F6FD6", "#E5432B"];
const PANTS = ["#34405A", "#5A4A6A", "#3A4A5A", "#2E2E36", "#4A3A2A"];
const HAIR = ["#2A2420", "#3A2418", "#1C1A18", "#7A3A1C"];
export const Walker: React.FC<{ p: V3; seed: number; ry?: number; s?: number; pose?: "idle" | "up" | "point" | "sit" }> = ({ p, seed, ry = 0, s = 1, pose = "idle" }) => {
  const r = rnd(seed * 31 + 7); r(); r();
  const shirt = pick(SHIRTS, r), pants = pick(PANTS, r), skin = pick(SKIN, r), hair = pick(HAIR, r), long = r() < 0.4;
  const armZ = pose === "up" ? 2.6 : pose === "point" ? 1.4 : 0.12, sit = pose === "sit";
  return (
    <group position={p} rotation={[0, ry, 0]} scale={s * 0.5}>
      {/* legs and shoes */}
      {[-0.11, 0.11].map((x) => (
        <group key={x}>
          <mesh position={[x, sit ? 0.35 : 0.42, sit ? 0.25 : 0]} rotation={[sit ? -1.5 : 0, 0, 0]} material={mat(pants)} castShadow><capsuleGeometry args={[0.085, 0.55, 4, 10]} /></mesh>
          <mesh position={[x, 0.06, sit ? 0.55 : 0.05]} scale={[1, 0.6, 1.5]} material={mat("#2B2729")} castShadow><sphereGeometry args={[0.1, 10, 8]} /></mesh>
        </group>
      ))}
      {/* body: a rounded shirt with a collar and a belt */}
      <mesh position={[0, 0.98, 0]} scale={[1, 1.1, 0.75]} material={mat(shirt)} castShadow><capsuleGeometry args={[0.24, 0.32, 6, 14]} /></mesh>
      <B p={[0, 0.7, 0]} s={[0.46, 0.06, 0.34]} c="#2A2426" cast={false} />
      <mesh position={[0, 1.27, 0.12]} rotation={[0.4, 0, Math.PI / 4]} material={mat("#F2EEE4")}><boxGeometry args={[0.14, 0.14, 0.04]} /></mesh>
      {/* arms: sleeves with hands */}
      {[-1, 1].map((sd) => (
        <group key={sd} position={[sd * 0.27, 1.22, 0]} rotation={[pose === "point" && sd > 0 ? -1.2 : 0, 0, sd * armZ]}>
          <mesh position={[0, -0.22, 0]} material={mat(shirt)} castShadow><capsuleGeometry args={[0.07, 0.3, 4, 8]} /></mesh>
          <mesh position={[0, -0.48, 0]} material={mat(skin)} castShadow><sphereGeometry args={[0.075, 10, 8]} /></mesh>
        </group>
      ))}
      {/* the big round head */}
      <group position={[0, 1.66, 0]}>
        <mesh material={mat(skin)} castShadow><sphereGeometry args={[0.3, 20, 16]} /></mesh>
        {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.29, 0, 0]} material={mat(skin)}><sphereGeometry args={[0.07, 8, 6]} /></mesh>)}
        <mesh position={[0, 0.1, -0.03]} scale={[1.04, 0.75, 1.05]} material={mat(hair)}><sphereGeometry args={[0.3, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.55]} /></mesh>
        {long ? <mesh position={[0, -0.12, -0.12]} scale={[1.05, 1.2, 0.6]} material={mat(hair)}><sphereGeometry args={[0.3, 14, 10]} /></mesh> : null}
        {[-1, 1].map((sd) => (
          <group key={sd} position={[sd * 0.1, 0.02, 0.27]}>
            <mesh material={mat("#FFFFFF")}><sphereGeometry args={[0.055, 10, 8]} /></mesh>
            <mesh position={[0, -0.005, 0.04]} material={mat("#2A1E18")}><sphereGeometry args={[0.03, 8, 6]} /></mesh>
            <B p={[0, 0.09, 0.01]} s={[0.09, 0.02, 0.02]} r={[0, 0, pose === "up" ? sd * 0.4 : 0]} c={hair} cast={false} />
            <mesh position={[sd * 0.06, -0.09, -0.01]} material={mat("#F08A80")}><sphereGeometry args={[0.04, 8, 6]} /></mesh>
          </group>
        ))}
        {pose === "up"
          ? <mesh position={[0, -0.13, 0.27]} scale={[1, 1.3, 0.5]} material={mat("#5A1E22")}><sphereGeometry args={[0.05, 8, 6]} /></mesh>
          : <mesh position={[0, -0.12, 0.27]} rotation={[0, 0, Math.PI]} material={mat("#5A1E22")}><torusGeometry args={[0.05, 0.012, 6, 12, Math.PI]} /></mesh>}
      </group>
    </group>
  );
};

// ---------- Hitech City: the Cyber Towers (a curved glass block on a podium) ----------
export const CyberTowers: React.FC<{ p: V3; night?: number }> = ({ p, night = 0 }) => (
  <group position={p}>
    <B p={[0, 0.6, 0]} s={[9, 1.2, 6]} c="#C9C2B4" />
    <mesh position={[0, 7.2, 0]} material={mat("#7FA6C4", night ? 0.25 : 0)} castShadow receiveShadow><cylinderGeometry args={[4, 4, 12, 40, 1, false, -Math.PI / 2, Math.PI]} /></mesh>
    {Array.from({ length: 14 }, (_, i) => <mesh key={i} position={[0, 1.6 + i * 0.85, 0]} material={mat(night && i % 3 ? "#FFE3A8" : "#E8EEF2", night && i % 3 ? 0.7 * night : 0)}><cylinderGeometry args={[4.03, 4.03, 0.12, 40, 1, true, -Math.PI / 2, Math.PI]} /></mesh>)}
    <B p={[0, 7.2, -0.15]} s={[8, 12, 0.3]} c="#9FB3C4" />
    <B p={[0, 13.4, 0]} s={[5, 0.6, 3]} c="#7D8C99" />
  </group>
);
// ---------- the Birla Planetarium dome ----------
export const Planetarium: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Cy p={[0, 1.2, 0]} r0={4} h={2.4} c="#E9E2D6" seg={40} />
    <mesh position={[0, 2.4, 0]} material={mat("#F4F1EA")} castShadow receiveShadow><sphereGeometry args={[3.8, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
    <B p={[0, 1.0, 4.4]} s={[3, 2, 2]} c="#D9C6A6" />
    {Array.from({ length: 5 }, (_, i) => <Cy key={i} p={[-1.2 + i * 0.6, 1.0, 5.5]} r0={0.12} h={2} c="#F2EEE4" seg={8} />)}
  </group>
);
// ---------- Araku: tents and a campfire ----------
const tentGeo = (() => { const sh = new THREE.Shape(); sh.moveTo(-0.5, 0); sh.lineTo(0.5, 0); sh.lineTo(0, 0.5); sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, { depth: 1, bevelEnabled: false }); g.translate(0, 0, -0.5); return g; })();
export const Tent: React.FC<{ p: V3; c: string; ry?: number }> = ({ p, c, ry = 0 }) => (
  <mesh position={p} rotation={[0, ry, 0]} material={mat(c)} castShadow receiveShadow scale={[1.6, 2.4, 2]} geometry={tentGeo} />
);
export const Fire: React.FC<{ p: V3; t: number }> = ({ p, t }) => (
  <group position={p}>
    {[0, 1, 2, 3].map((k) => <Cy key={k} p={[0, 0.1, 0]} r0={0.05} h={0.9} rot={[0, (k * Math.PI) / 4, 1.3]} c="#6B4A32" seg={5} />)}
    <mesh position={[0, 0.35 + 0.03 * Math.sin(t * 9), 0]} material={mat("#FFB347", 1.4)} scale={[1, 1.5, 1]}><coneGeometry args={[0.25, 0.6, 8]} /></mesh>
    <mesh ref={L1} position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[2.4, 32]} /><meshBasicMaterial color="#FFB347" transparent opacity={0.3} depthWrite={false} toneMapped={false} /></mesh>
  </group>
);
// ---------- a tide gauge: a striped pole with metre bands ----------
export const TideGauge: React.FC<{ p: V3; h?: number }> = ({ p, h = 3 }) => (
  <group position={p}>
    {Array.from({ length: Math.round(h / 0.25) }, (_, i) => <B key={i} p={[0, i * 0.25 + 0.125, 0]} s={[0.22, 0.25, 0.08]} c={i % 4 === 3 ? "#E5432B" : i % 2 ? "#F2EEE4" : "#2A2D36"} />)}
  </group>
);
// ---------- an olive ridley hatchling ----------
export const Hatchling: React.FC<{ p: V3; ry?: number }> = ({ p, ry = 0 }) => (
  <group position={p} rotation={[0, ry, 0]} scale={0.5}>
    <mesh position={[0, 0.1, 0]} scale={[0.5, 0.18, 0.62]} material={mat("#556B3E")} castShadow><sphereGeometry args={[1, 12, 8]} /></mesh>
    <mesh position={[0, 0.12, 0.62]} scale={[0.18, 0.14, 0.2]} material={mat("#6E7F4E")}><sphereGeometry args={[1, 8, 6]} /></mesh>
    {[[-0.45, 0.3], [0.45, 0.3], [-0.35, -0.4], [0.35, -0.4]].map(([x, z], i) => <B key={i} p={[x, 0.06, z]} s={[0.3, 0.04, 0.14]} r={[0, x * 0.8, 0]} c="#4A5A36" />)}
  </group>
);

// ---------- a low-poly Bengal tiger (Amrabad), eyes glowing in the dark ----------
export const Tiger: React.FC<{ p: V3; ry?: number; s?: number; eyes?: number; t?: number }> = ({ p, ry = 0, s = 1, eyes = 0, t = 0 }) => (
  <group position={p} rotation={[0, ry, 0]} scale={s}>
    <B p={[0, 0.75, 0]} s={[1.8, 0.62, 0.62]} c="#D9782A" />
    {Array.from({ length: 6 }, (_, i) => <B key={i} p={[-0.7 + i * 0.28, 0.8, 0]} s={[0.07, 0.66, 0.66]} c="#1E1A18" cast={false} />)}
    <B p={[0, 0.5, 0]} s={[1.5, 0.12, 0.5]} c="#F2E6D2" />
    {[[-0.65, 0.22], [-0.65, -0.22], [0.6, 0.22], [0.6, -0.22]].map(([x, z], i) => <B key={i} p={[x, 0.25, z]} s={[0.2, 0.55, 0.2]} c="#D9782A" />)}
    <group position={[1.05, 0.95, 0]} rotation={[0, 0, -0.1]}>
      <B p={[0, 0, 0]} s={[0.55, 0.5, 0.55]} c="#D9782A" />
      <B p={[0.3, -0.08, 0]} s={[0.2, 0.25, 0.32]} c="#F2E6D2" />
      {[-0.2, 0.2].map((z) => <B key={z} p={[-0.05, 0.3, z]} s={[0.12, 0.14, 0.1]} c="#1E1A18" />)}
      {[-0.13, 0.13].map((z) => <B key={`e${z}`} p={[0.28, 0.08, z]} s={[0.02, 0.07, 0.08]} c={eyes ? "#E8FF7A" : "#2A2A20"} emit={eyes ? 2 : 0} cast={false} />)}
    </group>
    <group position={[-0.95, 0.85, 0]} rotation={[0, 0, 0.6 + 0.15 * Math.sin(t * 2)]}><B p={[-0.4, 0, 0]} s={[0.8, 0.1, 0.1]} c="#D9782A" /></group>
  </group>
);
// ---------- a spotted deer ----------
export const Deer: React.FC<{ p: V3; ry?: number }> = ({ p, ry = 0 }) => (
  <group position={p} rotation={[0, ry, 0]} scale={0.8}>
    <B p={[0, 0.8, 0]} s={[1.0, 0.42, 0.36]} c="#B8763A" />
    {[[-0.38, 0.12], [-0.38, -0.12], [0.36, 0.12], [0.36, -0.12]].map(([x, z], i) => <B key={i} p={[x, 0.35, z]} s={[0.08, 0.7, 0.08]} c="#9A5F2E" />)}
    <B p={[0.55, 1.1, 0]} s={[0.14, 0.5, 0.14]} r={[0, 0, -0.4]} c="#B8763A" />
    <B p={[0.72, 1.35, 0]} s={[0.3, 0.2, 0.18]} c="#B8763A" />
    {[-0.08, 0.08].map((z) => <B key={z} p={[0.66, 1.6, z]} s={[0.03, 0.35, 0.03]} r={[z * 3, 0, 0.3]} c="#5A3A22" />)}
  </group>
);
// ---------- paddy fields: flooded green plots, or cracked dry earth ----------
export const Paddy: React.FC<{ x0: number; z0: number; nx: number; nz: number; dry?: number }> = ({ x0, z0, nx, nz, dry = 0 }) => (
  <group>
    {Array.from({ length: nx * nz }, (_, k) => {
      const i = k % nx, j = Math.floor(k / nx), x = x0 + i * 5.2, z = z0 + j * 4.2, d = dry > ((i * 7 + j * 3) % 10) / 10;
      return (
        <group key={k}>
          <B p={[x, 0.05, z]} s={[5, 0.1, 4]} c={d ? "#B89A6A" : "#5E8F45"} cast={false} />
          {!d ? Array.from({ length: 6 }, (_, r) => <B key={r} p={[x - 2 + r * 0.8, 0.16, z]} s={[0.12, 0.14, 3.6]} c="#7FB04E" cast={false} />) : Array.from({ length: 5 }, (_, r) => <B key={r} p={[x - 1.8 + r * 0.9, 0.11, z - 1.2 + ((r * 7) % 3) * 0.9]} s={[0.9, 0.01, 0.05]} r={[0, r, 0]} c="#7A5E3E" cast={false} />)}
          <B p={[x + 2.55, 0.12, z]} s={[0.12, 0.14, 4.2]} c="#8A7A5A" cast={false} />
        </group>
      );
    })}
  </group>
);
// ---------- a fishing net spread out, empty ----------
export const Net: React.FC<{ p: V3; w?: number; d?: number }> = ({ p, w = 3, d = 2 }) => (
  <group position={p}>
    {Array.from({ length: 9 }, (_, i) => <B key={`a${i}`} p={[-w / 2 + (i * w) / 8, 0.03, 0]} s={[0.02, 0.02, d]} c="#2F6FD6" cast={false} />)}
    {Array.from({ length: 7 }, (_, i) => <B key={`b${i}`} p={[0, 0.03, -d / 2 + (i * d) / 6]} s={[w, 0.02, 0.02]} c="#2F6FD6" cast={false} />)}
    {Array.from({ length: 6 }, (_, i) => <B key={`f${i}`} p={[-w / 2 + i * (w / 5), 0.06, d / 2]} s={[0.12, 0.08, 0.12]} c="#E6A532" />)}
  </group>
);

// ---------- stars as part of the 3D sky: drawn far away on the dome, so buildings and hills always cover them ----------
export const StarDome: React.FC<{ amount?: number; t?: number }> = ({ amount = 1, t = 0 }) => {
  const geo = useMemo(() => {
    const n = Math.round(9000 * amount), p = new Float32Array(n * 3), r = rnd(91);
    // most stars low in the sky, where a near-horizontal camera actually sees them
    for (let i = 0; i < n; i++) { const u = r(), a = r() * Math.PI * 2, y = 0.02 + 0.6 * u * u, q = Math.sqrt(1 - y * y); p.set([Math.cos(a) * q * 360, y * 360, Math.sin(a) * q * 360], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); return g;
  }, [amount]);
  const { camera } = useThree();
  return <points ref={L1} geometry={geo} position={camera.position.clone()}><pointsMaterial color="#FFFFFF" size={2.6} sizeAttenuation={false} fog={false} transparent opacity={0.75 + 0.15 * Math.sin(t * 1.3)} depthWrite={false} /></points>;
};
// ---------- eyes shining in a dark forest (a pair of small glowing points that blink) ----------
export const Eyes: React.FC<{ p: V3; t: number; seed: number; c?: string }> = ({ p, t, seed, c = "#E8FF7A" }) => {
  const blink = ((t + seed * 1.37) % 3.2) < 0.12 ? 0.1 : 1;
  return (
    <group position={p}>
      {[-0.07, 0.07].map((x) => <mesh key={x} ref={L1} position={[x, 0, 0]} scale={[1, blink, 1]}><sphereGeometry args={[0.032, 8, 6]} /><meshBasicMaterial color={c} toneMapped={false} fog={false} /></mesh>)}
      <mesh ref={L1} position={[0, 0, -0.02]}><circleGeometry args={[0.2, 16]} /><meshBasicMaterial color={c} transparent opacity={0.08 * blink} toneMapped={false} depthWrite={false} fog={false} /></mesh>
    </group>
  );
};
// ---------- the tide mechanism: the ocean as a shell that bulges toward the Moon (and on the far side) ----------
export const TideModel: React.FC<{ moon: number; t: number }> = ({ moon, t }) => {
  const k = 0.06 + 0.32 * moon;   // the bulge: big with the Moon, small (the Sun's share) without
  return (
    <group>
      <EarthToon t={t} r={3} india="front" spin={t * 0.3} />
      <mesh ref={L1} scale={[1 + k, 1 - k * 0.45, 1 - k * 0.45]}><sphereGeometry args={[3.08, 48, 32]} /><meshBasicMaterial color="#4FA8F0" transparent opacity={0.38} depthWrite={false} toneMapped={false} /></mesh>
      {moon > 0.02 ? <group position={[11, 0, 0]} scale={moon}><mesh castShadow><sphereGeometry args={[0.85, 32, 24]} /><meshLambertMaterial color="#E8E2D2" flatShading /></mesh></group> : null}
      {moon > 0.02 ? [-1, 1].map((sd) => <mesh key={sd} position={[sd > 0 ? 6.2 : -4.6, 0, 0]} rotation={[0, 0, sd > 0 ? -Math.PI / 2 : Math.PI / 2]} material={mat("#FF5A1F")}><coneGeometry args={[0.28, 0.8, 12]} /></mesh>) : null}
    </group>
  );
};
// ---------- the spinning-top mechanism: Earth's axis, the cone it sweeps, and the Moon steadying it ----------
export const SpinTop: React.FC<{ t: number; moon: number; wobble: number }> = ({ t, moon, wobble }) => {
  const tilt = 0.41 + wobble * 0.5 * Math.sin(t * 0.9), az = t * (0.4 + wobble * 0.8);
  return (
    <group>
      <group rotation={[0, az, 0]}><group rotation={[0, 0, tilt]}>
        <EarthToon t={t} r={2.6} india="top" spin={t * 2} />
        <mesh material={mat("#FF5A1F")}><cylinderGeometry args={[0.06, 0.06, 7.2, 10]} /></mesh>
      </group></group>
      {/* the cone the axis sweeps — narrow and steady with the Moon, wide without */}
      <mesh ref={L1} position={[0, 3.6, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[Math.tan(0.41 + wobble * 0.5) * 3.6, 3.6, 48, 1, true]} /><meshBasicMaterial color={wobble > 0.3 ? "#FF6A4A" : "#FFE27A"} transparent opacity={0.1} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} /></mesh>
      <mesh ref={L1} position={[0, 3.6, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[Math.tan(0.41 + wobble * 0.5) * 3.6, 0.04, 6, 64]} /><meshBasicMaterial color={wobble > 0.3 ? "#FF6A4A" : "#FFE27A"} toneMapped={false} /></mesh>
      {moon > 0.02 ? <group rotation={[0, t * 0.5, 0]}><mesh position={[8, 0, 0]} scale={moon} castShadow><sphereGeometry args={[0.7, 24, 18]} /><meshLambertMaterial color="#E8E2D2" flatShading /></mesh></group> : null}
    </group>
  );
};
// ---------- a coastal village: houses, boats, palms; storm (flooded, rain) or abandoned (roofless, boats wrecked) ----------
export const Village: React.FC<{ t: number; flood?: number; abandoned?: boolean }> = ({ t, flood = 0, abandoned }) => (
  <group>
    {Array.from({ length: 28 }, (_, i) => {
      const x = -24 + (i % 7) * 7 + ((i * 3) % 2), z = -4 - Math.floor(i / 7) * 6, r = rnd(i * 13 + 3); r();
      const wall = pick(PAL.walls, r), roof = pick(["#B8613C", "#9C4F36", "#6B6F78"], r);
      return (
        <group key={i} position={[x, 0, z]} rotation={[0, (r() - 0.5) * 0.6, abandoned ? (r() - 0.5) * 0.15 : 0]}>
          <B p={[0, 0.6, 0]} s={[2.2, 1.2, 1.8]} c={abandoned ? "#B8AD98" : wall} />
          {abandoned && r() < 0.6 ? <B p={[0.3, 1.25, 0.2]} s={[1.0, 0.1, 1.2]} r={[0.4, 0.2, 0.3]} c={roof} /> : <Roof p={[0, 1.2, 0]} w={2.4} d={2} h={0.55} c={roof} />}
          <B p={[-0.5, 0.45, 0.91]} s={[0.4, 0.7, 0.03]} c="#5A3A22" cast={false} />
        </group>
      );
    })}
    {Array.from({ length: 16 }, (_, i) => <group key={i} rotation={[0, 0, flood ? -0.35 - 0.1 * Math.sin(t * 3 + i) : 0]} position={[-26 + i * 3.5, 0, 1.5 + (i % 2)]}><Palm p={[0, 0, 0]} s={1.1} seed={i} /></group>)}
    {Array.from({ length: 8 }, (_, i) => <Trawler key={i} p={[-18 + i * 5, abandoned ? 0.05 : -0.2 + flood * 1.2, 5 + (i % 2) * 2]} ry={0.4 + i} seed={i + 3} tilt={abandoned ? 0.35 * (i % 2 ? 1 : -1) : flood ? 0.25 * Math.sin(t * 2 + i) : 0} />)}
  </group>
);
// ---------- rain streaks for a storm ----------
export const Rain: React.FC<{ t: number; n?: number }> = ({ t, n = 700 }) => (
  <group>
    {Array.from({ length: n }, (_, i) => { const x = ((i * 7.31) % 60) - 30, z = ((i * 5.17) % 40) - 25, y = 12 - ((t * 18 + i * 0.37) % 14); return <mesh key={i} ref={L1} position={[x + y * 0.3, y, z]} rotation={[0, 0, 0.3]}><boxGeometry args={[0.03, 0.9, 0.03]} /><meshBasicMaterial color="#C9D8F0" transparent opacity={0.55} toneMapped={false} /></mesh>; })}
  </group>
);
