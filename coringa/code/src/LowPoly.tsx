// Coringa short — LOW-POLY look test (the 10M Srisailam reel's style: faceted shapes, soft light, flat colours).
// Three hook frames: the port before (1787 morning), the sea rushing in, the drowned town ("only 20 survived").
// Everything is code-built geometry with flatShading; no assets needed.
import React, { useMemo } from "react";
import * as THREE from "three";
import type { DowLook, SceneProps } from "../../dowleswaram/src/kit";

type V3 = [number, number, number];
const rnd = (seed: number) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const mats = new Map<string, THREE.MeshStandardMaterial>();
const M = (c: string, rough = 0.9) => { const k = c + rough; if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color: c, roughness: rough, flatShading: true })); return mats.get(k)!; };
const ss = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

// ---------- town layout (shared by all three frames) ----------
// river (Coringa river) runs along x at z ~ -40..-60; sea beyond; town between z = -36 and z = 20
type Hut = { p: V3; w: number; d: number; ry: number; kind: "hut" | "house" | "terrace" };
const TOWN: Hut[] = (() => {
  const r = rnd(7), out: Hut[] = [];
  for (let i = 0; i < 70; i++) {
    const x = -70 + r() * 140, z = -34 + r() * 60;
    if (Math.abs(x) < 4.5) continue;                       // the main lane
    if (out.some((h) => Math.hypot(h.p[0] - x, h.p[2] - z) < 7)) continue;
    out.push({ p: [x, 0, z], w: 4 + r() * 2, d: 3.5 + r() * 1.5, ry: (r() - 0.5) * 0.5, kind: "hut" });
  }
  // a few brick, tile-roofed buildings: Master Attendant's house, godowns
  out.push({ p: [12, 0, -22], w: 14, d: 9, ry: 0.05, kind: "terrace" }, { p: [-16, 0, -26], w: 11, d: 7, ry: -0.04, kind: "house" }, { p: [26, 0, 4], w: 9, d: 7, ry: 0.1, kind: "house" });
  return out;
})();
const PALMS: V3[] = (() => { const r = rnd(21), o: V3[] = []; for (let i = 0; i < 46; i++) { const x = -80 + r() * 160, z = -38 + r() * 70; if (Math.abs(x) < 4) continue; if (TOWN.some((h) => Math.hypot(h.p[0] - x, h.p[2] - z) < 4.5)) continue; o.push([x, 0, z]); } return o; })();

const HutM: React.FC<{ h: Hut; sunk?: number }> = ({ h }) => {
  if (h.kind === "terrace") {
    return (
      <group position={h.p} rotation={[0, h.ry, 0]}>
        <mesh material={M("#E9DFCB")} position={[0, 2.6, 0]} castShadow receiveShadow><boxGeometry args={[h.w, 5.2, h.d]} /></mesh>
        <mesh material={M("#D9CDB4")} position={[0, 5.3, 0]} castShadow receiveShadow><boxGeometry args={[h.w + 0.3, 0.25, h.d + 0.3]} /></mesh>
        {[h.d / 2, -h.d / 2].map((z, i) => <mesh key={i} material={M("#F1E9D8")} position={[0, 5.75, z]} castShadow><boxGeometry args={[h.w + 0.3, 0.7, 0.3]} /></mesh>)}
        {[h.w / 2, -h.w / 2].map((x, i) => <mesh key={i} material={M("#F1E9D8")} position={[x, 5.75, 0]} castShadow><boxGeometry args={[0.3, 0.7, h.d + 0.3]} /></mesh>)}
        {Array.from({ length: 5 }, (_, i) => <mesh key={i} material={M("#3B2A22")} position={[-h.w / 2 + 1.8 + i * (h.w - 3.6) / 4, 2.2, h.d / 2 + 0.02]}><boxGeometry args={[1, 2, 0.05]} /></mesh>)}
      </group>
    );
  }
  if (h.kind === "house") {
    return (
      <group position={h.p} rotation={[0, h.ry, 0]}>
        <mesh material={M("#E9DFCB")} position={[0, 2.2, 0]} castShadow receiveShadow><boxGeometry args={[h.w, 4.4, h.d]} /></mesh>
        <mesh material={M("#B8553A")} position={[0, 5.6, 0]} rotation={[0, Math.PI / 4, 0]} scale={[h.w * 0.74, 1, h.d * 0.74]} castShadow><coneGeometry args={[1, 2.6, 4]} /></mesh>
        {/* verandah posts + dark doors/windows */}
        {Array.from({ length: 5 }, (_, i) => <mesh key={i} material={M("#F4EEE2")} position={[-h.w / 2 + 1 + i * (h.w - 2) / 4, 1.6, h.d / 2 + 1.2]} castShadow><boxGeometry args={[0.35, 3.2, 0.35]} /></mesh>)}
        <mesh material={M("#B8553A")} position={[0, 3.3, h.d / 2 + 1.1]} rotation={[0.25, 0, 0]} castShadow><boxGeometry args={[h.w + 0.4, 0.2, 2.6]} /></mesh>
        {Array.from({ length: 4 }, (_, i) => <mesh key={i} material={M("#3B2A22")} position={[-h.w / 2 + 1.8 + i * (h.w - 3.6) / 3, 1.7, h.d / 2 + 0.02]}><boxGeometry args={[1, 1.8, 0.05]} /></mesh>)}
      </group>
    );
  }
  return (
    <group position={h.p} rotation={[0, h.ry, 0]}>
      <mesh material={M("#B98A5E")} position={[0, 1.1, 0]} castShadow receiveShadow><boxGeometry args={[h.w, 2.2, h.d]} /></mesh>
      {/* gabled thatch: a 3-sided prism */}
      <mesh material={M("#C9A25A")} position={[0, 3.0, 0]} rotation={[0, 0, 0]} scale={[h.w * 0.62, 1.7, h.d * 0.82]} castShadow><cylinderGeometry args={[0, 1, 1.6, 4, 1]} /></mesh>
      <mesh material={M("#4A3426")} position={[h.w * 0.15, 0.85, h.d / 2 + 0.02]}><boxGeometry args={[0.9, 1.6, 0.05]} /></mesh>
    </group>
  );
};

// palm: a curved trunk of 6 segments + 9 drooping fronds; bend = wind strength along +x
const Palm: React.FC<{ p: V3; s?: number; bend?: number; seed?: number }> = ({ p, s = 1, bend = 0.08, seed = 1 }) => {
  const r = rnd(seed), segs = 6, h = (9 + r() * 4) * s;
  const pts: V3[] = []; let x = 0, y = 0, a = (r() - 0.5) * 0.2;
  for (let i = 0; i <= segs; i++) { pts.push([x, y, 0]); a += bend * (0.5 + i / segs); x += Math.sin(a) * h / segs; y += Math.cos(a) * h / segs; }
  const top = pts[segs];
  return (
    <group position={p} rotation={[0, r() * 0.6 - 0.3, 0]}>
      {pts.slice(0, -1).map((q, i) => {
        const n = pts[i + 1], dx = n[0] - q[0], dy = n[1] - q[1], L = Math.hypot(dx, dy);
        return <mesh key={i} material={M("#7A6045")} position={[(q[0] + n[0]) / 2, (q[1] + n[1]) / 2, 0]} rotation={[0, 0, -Math.atan2(dx, dy)]} castShadow><cylinderGeometry args={[0.22 * s, 0.28 * s, L, 5]} /></mesh>;
      })}
      {Array.from({ length: 9 }, (_, i) => {
        const az = (i / 9) * Math.PI * 2, droop = 0.55 + r() * 0.3 + Math.cos(az) * bend * 3;
        return (
          <group key={i} position={top} rotation={[0, az, 0]}>
            <mesh material={M(i % 2 ? "#4F7A3A" : "#5E8C43")} position={[2.2 * s, -0.7 * s * droop, 0]} rotation={[0, 0, -droop]} castShadow><boxGeometry args={[4.6 * s, 0.08, 1.0 * s]} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

// a two-masted brig of the 1780s: dark hull, cream stripe, masts with furled or set sails
const Ship: React.FC<{ p: V3; ry?: number; roll?: number; pitch?: number; s?: number; sails?: boolean; broken?: boolean }> = ({ p, ry = 0, roll = 0, pitch = 0, s = 1, sails = true, broken = false }) => (
  <group position={p} rotation={[pitch, ry, roll]} scale={s}>
    <mesh material={M("#4E3423")} position={[0, 1.4, 0]} castShadow><boxGeometry args={[18, 3.2, 5.6]} /></mesh>
    <mesh material={M("#4E3423")} position={[10.2, 1.8, 0]} rotation={[0, 0, -Math.PI / 2]} scale={[1, 1, 1.4]} castShadow><coneGeometry args={[2.8, 4.6, 4]} /></mesh>
    <mesh material={M("#E8DDC4")} position={[0, 2.5, 0]}><boxGeometry args={[18.05, 0.45, 5.65]} /></mesh>
    <mesh material={M("#6B4A32")} position={[-8.2, 3.6, 0]} castShadow><boxGeometry args={[3, 1.4, 5.4]} /></mesh>
    {[[-3, 15], [4.5, 17]].map(([x, h], i) => (
      <group key={i} position={[x, 3, 0]} rotation={[0, 0, broken && i === 1 ? 0.9 : 0]}>
        <mesh material={M("#3A2A1E")} position={[0, h / 2, 0]} castShadow><cylinderGeometry args={[0.16, 0.24, h, 5]} /></mesh>
        {[0.45, 0.75].map((k) => (
          <group key={k} position={[0, h * k, 0]}>
            <mesh material={M("#3A2A1E")} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.08, 0.08, 7, 4]} /></mesh>
            {sails ? <mesh material={M("#EFE6D2")} position={[0.35, -h * 0.13, 0]} rotation={[0, Math.PI / 2, 0]} castShadow><cylinderGeometry args={[6, 6, h * 0.26, 6, 1, true, -0.55, 1.1]} /></mesh> : <mesh material={M("#EFE6D2")} position={[0, -0.25, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.28, 0.28, 6.2, 5]} /></mesh>}
          </group>
        ))}
      </group>
    ))}
    <mesh material={M("#3A2A1E")} position={[13, 4.3, 0]} rotation={[0, 0, -1.2]}><cylinderGeometry args={[0.1, 0.14, 7, 4]} /></mesh>
  </group>
);

// a small low-poly person; pose: stand | run | arms (arms raised, on a roof)
const SKIN = "#A86F4C";
const Person: React.FC<{ p: V3; ry?: number; pose?: "stand" | "run" | "arms"; cloth?: string; ph?: number; s?: number }> = ({ p, ry = 0, pose = "stand", cloth = "#F2EEE6", ph = 0, s = 1 }) => {
  const sw = pose === "run" ? 0.9 * Math.sin(ph) : 0.08, lean = pose === "run" ? 0.35 : 0;
  return (
    <group position={p} rotation={[0, ry, 0]} scale={s}>
      <group rotation={[lean, 0, 0]}>
        <mesh material={M(cloth)} position={[0, 1.15, 0]} castShadow><cylinderGeometry args={[0.2, 0.28, 0.75, 5]} /></mesh>
        <mesh material={M(SKIN)} position={[0, 1.68, 0]} castShadow><icosahedronGeometry args={[0.17, 0]} /></mesh>
        <mesh material={M("#1F1A17")} position={[0, 1.74, -0.07]}><icosahedronGeometry args={[0.15, 0]} /></mesh>
        {[-1, 1].map((k) => (
          <mesh key={k} material={M(SKIN)} position={[0.27 * k, pose === "arms" ? 1.85 : 1.2, pose === "arms" ? 0 : -sw * k * 0.2]} rotation={[pose === "arms" ? 0 : sw * k, 0, pose === "arms" ? -0.35 * k : 0.12 * k]} castShadow><boxGeometry args={[0.1, 0.62, 0.1]} /></mesh>
        ))}
      </group>
      {[-1, 1].map((k) => <mesh key={k} material={M(k > 0 ? SKIN : cloth)} position={[0.1 * k, 0.4, sw * k * 0.25]} rotation={[-sw * k, 0, 0]} castShadow><boxGeometry args={[0.13, 0.8, 0.13]} /></mesh>)}
    </group>
  );
};

// sky dome: vertex-coloured gradient + faceted cloud clumps
const Sky: React.FC<{ top: string; mid: string; low: string; clouds: string; n?: number; cy?: number }> = ({ top, mid, low, clouds, n = 26, cy = 70 }) => {
  const geo = useMemo(() => {
    const g = new THREE.SphereGeometry(900, 24, 16), c = g.attributes.position, col: number[] = [];
    const T = new THREE.Color(top), Mi = new THREE.Color(mid), L = new THREE.Color(low);
    for (let i = 0; i < c.count; i++) { const y = c.getY(i) / 900, k = Math.max(0, y); const cc = k < 0.18 ? L.clone().lerp(Mi, k / 0.18) : Mi.clone().lerp(T, Math.min(1, (k - 0.18) / 0.6)); col.push(cc.r, cc.g, cc.b); }
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); return g;
  }, [top, mid, low]);
  const r = rnd(3);
  return <>
    <mesh geometry={geo}><meshBasicMaterial vertexColors side={THREE.BackSide} fog={false} /></mesh>
    {Array.from({ length: n }, (_, i) => {
      const a = r() * Math.PI * 2, d = 160 + r() * 260, x = Math.cos(a) * d, z = -Math.abs(Math.sin(a) * d) - 60;
      return <group key={i} position={[x, cy + r() * 40, z]}>{Array.from({ length: 4 }, (_, j) => <mesh key={j} material={M(clouds)} position={[(j - 1.5) * 14 + r() * 6, r() * 5, r() * 8]} scale={[1.3, 0.7, 1]}><icosahedronGeometry args={[10 + r() * 8, 0]} /></mesh>)}</group>;
    })}
  </>;
};

// faceted water surface: level(x,z) gives height, foam(x,z) 0..1 whitens it
const WaterLP: React.FC<{ x0: number; x1: number; z0: number; z1: number; n: number; level: (x: number, z: number) => number; foam: (x: number, z: number, y: number) => number; base: string; foamC?: string; high?: string; yLo?: number; yHi?: number; jit?: number }> = ({ x0, x1, z0, z1, n, level, foam, base, foamC = "#EEF2EE", high, yLo = 0, yHi = 1, jit = 0.07 }) => {
  const geo = useMemo(() => {
    const nx = n, nz = Math.round(n * (z1 - z0) / (x1 - x0)), pos: number[] = [], col: number[] = [];
    const B0 = new THREE.Color(base), H = new THREE.Color(high ?? base), F = new THREE.Color(foamC), rr = rnd(99);
    const P = (i: number, j: number) => { const x = x0 + (x1 - x0) * i / nx, z = z0 + (z1 - z0) * j / nz; return [x, level(x, z), z]; };
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const a = P(i, j), b = P(i + 1, j), c = P(i, j + 1), d = P(i + 1, j + 1);
      for (const tri of [[a, c, b], [b, c, d]]) {
        const cy = (tri[0][1] + tri[1][1] + tri[2][1]) / 3, cx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3, cz = (tri[0][2] + tri[1][2] + tri[2][2]) / 3;
        const k = Math.min(1, Math.max(0, foam(cx, cz, cy))), B = B0.clone().lerp(H, ss(yLo, yHi, cy)).multiplyScalar(1 + (rr() - 0.5) * 2 * jit), cc = B.lerp(F, k);
        for (const v of tri) { pos.push(...v); col.push(cc.r, cc.g, cc.b); }
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
  }, [x0, x1, z0, z1, n, level, foam, base, foamC]);
  return <mesh geometry={geo} receiveShadow><meshStandardMaterial vertexColors flatShading roughness={0.35} metalness={0.05} /></mesh>;
};

const Ground: React.FC<{ c?: string }> = ({ c = "#A98E62" }) => <>
  <mesh material={M(c)} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 130]} receiveShadow><planeGeometry args={[600, 342]} /></mesh>
  <mesh material={M("#8FA06A")} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -260]} receiveShadow><planeGeometry args={[600, 370]} /></mesh>
  <mesh material={M("#8E7650")} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, 0]} receiveShadow><planeGeometry args={[7, 200]} /></mesh>
</>;
const Lights: React.FC<{ sun: V3; i: number; hemi: [string, string, number] }> = ({ sun, i, hemi }) => <>
  <hemisphereLight args={hemi} />
  <directionalLight position={sun} intensity={i} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-90} shadow-camera-right={90} shadow-camera-top={90} shadow-camera-bottom={-90} shadow-camera-far={600} shadow-bias={-0.0004} />
</>;

const wave = (x: number, z: number, t: number, a = 0.25) => a * (Math.sin(x * 0.31 + t * 1.3) + Math.sin(z * 0.43 - t * 1.1) + 0.6 * Math.sin((x + z) * 0.7 + t * 2));

// ---------- 1. the port, morning of 20 May 1787 (before) ----------
const BeforeScene: React.FC<SceneProps> = ({ t }) => {
  const lvl = useMemo(() => (x: number, z: number) => -0.3 + wave(x, z, t, 0.08), [t]);
  const fo = useMemo(() => () => 0, []);
  const r = rnd(11);
  return <>
    <Sky top="#7FA7D6" mid="#B9D1E8" low="#E9E2D2" clouds="#F4F4F2" />
    <Lights sun={[60, 90, 70]} i={2.4} hemi={["#CFE0F2", "#8A7A5A", 1.1]} />
    <Ground />
    {/* the river: a strip of water at z -40..-70 */}
    <mesh material={M("#7E9F8F")} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.6, -58]}><planeGeometry args={[600, 34]} /></mesh>
    <WaterLP x0={-120} x1={120} z0={-75} z1={-41} n={70} level={lvl} foam={fo} base="#6F9A8C" />
    {TOWN.map((h, i) => <HutM key={i} h={h} />)}
    {PALMS.map((p, i) => <Palm key={i} p={p} seed={i + 1} bend={0.05} />)}
    <Ship p={[-8, -0.4, -55]} ry={0.1} sails={false} /><Ship p={[30, -0.4, -60]} ry={-0.2} s={0.85} sails={false} /><Ship p={[60, -0.4, -52]} ry={3.0} s={0.7} />
    {Array.from({ length: 22 }, (_, i) => <Person key={i} p={[-3 + r() * 6, 0, -30 + r() * 52]} ry={r() * 6} cloth={["#F2EEE6", "#D9643A", "#E3C35A", "#5B7FB0"][i % 4]} />)}
    {/* a bullock-less handcart and sacks at the godown */}
    {Array.from({ length: 6 }, (_, i) => <mesh key={i} material={M("#D8C9A4")} position={[7 + (i % 3) * 0.9, 0.35 + Math.floor(i / 3) * 0.6, -15.5]} castShadow><icosahedronGeometry args={[0.45, 0]} /></mesh>)}
  </>;
};

// ---------- 2. the sea comes in: a surge front rolling up the lane, a ship riding over the huts ----------
const ZF = 6;   // surge front position (z); sea side is -z
const surgeLevel = (t: number) => (x: number, z: number) => {
  const front = ZF + 2.2 * Math.sin(x * 0.05) + 1.4 * Math.sin(x * 0.13 + 1);
  const d = z - front;
  if (d > 1.5) return -0.5;                                                   // dry ground ahead of the front
  const crest = 2.6 * Math.exp(-((d + 1.6) ** 2) / 3.0);
  return 2.6 + crest + wave(x, z, t, 0.3) - ss(-0.6, 1.2, d) * 4.6;
};
const SurgeScene: React.FC<SceneProps> = ({ t }) => {
  const lvl = useMemo(() => surgeLevel(t), [t]);
  const fo = useMemo(() => (x: number, z: number, y: number) => {
    const front = ZF + 2.2 * Math.sin(x * 0.05) + 1.4 * Math.sin(x * 0.13 + 1), d = z - front;
    const lip = ss(4.6, 5.1, y) * ss(-4, -1.8, d), boil = ss(-0.2, 0.9, d) * (1 - ss(0.6, 1.6, y)) * 0.9;
    const streak = (Math.sin(x * 0.9 + z * 0.35) * Math.sin(z * 0.6 - x * 0.2) > 0.6 ? 0.4 : 0) * ss(-70, -8, d);
    return Math.max(lip, boil, streak);
  }, []);
  const r = rnd(5);
  return <>
    <Sky top="#2F3740" mid="#56616B" low="#8C8F8A" clouds="#454D55" n={34} cy={55} />
    <Lights sun={[-40, 70, 30]} i={1.2} hemi={["#9AA6B0", "#5A5244", 1.25]} />
    <directionalLight position={[10, 12, 80]} intensity={1.4} color="#E8E4DA" />
    <Ground c="#8B7656" />
    {/* huts ahead of the front stand; behind it they are drowned to the eaves, some roofs torn */}
    {TOWN.map((h, i) => <HutM key={i} h={h} />)}
    {PALMS.map((p, i) => <Palm key={i} p={p} seed={i + 1} bend={0.16} />)}
    <WaterLP x0={-70} x1={70} z0={-90} z1={12} n={200} level={lvl} foam={fo} base="#2C4743" high="#7FA696" yLo={1.5} yHi={5.2} jit={0.09} />
    {/* spray thrown up along the lip: small flat white shards */}
    {Array.from({ length: 220 }, (_, i) => { const x = -50 + r() * 100, front = ZF + 2.2 * Math.sin(x * 0.05) + 1.4 * Math.sin(x * 0.13 + 1); return <mesh key={i} material={M("#F4F7F6", 0.5)} position={[x, 5.0 + r() * 2.2, front - 1.0 - r() * 1.6]} rotation={[r() * 3, r() * 3, r() * 3]} scale={[1, 0.35, 1]}><tetrahedronGeometry args={[0.12 + r() * 0.3, 0]} /></mesh>; })}
    {/* a brig carried in by the sea, heeled over, its bow on a hut roof; loose roof sheets + timbers in the water */}
    <Ship p={[-20, 4.4, -18]} ry={-Math.PI / 2 + 0.7} roll={-0.2} pitch={0.15} s={0.8} broken />
    {Array.from({ length: 26 }, (_, i) => <mesh key={i} material={M(i % 3 ? "#C9A25A" : "#6B4A32")} position={[-50 + r() * 100, 2.6 + r() * 0.5, -40 + r() * 42]} rotation={[r() * 0.6, r() * 6, r() * 0.6]} castShadow><boxGeometry args={[1.5 + r() * 2.5, 0.15, 0.8 + r() * 1.2]} /></mesh>)}
    {/* people running away from the front, toward the camera */}
    {Array.from({ length: 12 }, (_, i) => <Person key={i} p={[-5 + r() * 10, 0, 11 + r() * 12]} ry={(r() - 0.5) * 0.6} pose="run" ph={i * 1.7} cloth={["#F2EEE6", "#D9643A", "#E3C35A", "#5B7FB0"][i % 4]} />)}
    {/* rain streaks */}
    {Array.from({ length: 260 }, (_, i) => <mesh key={i} material={M("#C9D2D8", 0.5)} position={[-40 + r() * 80, r() * 30, -30 + r() * 55]} rotation={[0, 0, 0.35]}><boxGeometry args={[0.03, 1.6, 0.03]} /></mesh>)}
  </>;
};

// ---------- 3. after: everything under water, roofs and palm crowns poking out, survivors on one brick roof ----------
const AfterScene: React.FC<SceneProps> = ({ t }) => {
  const lvl = useMemo(() => (x: number, z: number) => 3.2 + wave(x, z, t, 0.12), [t]);
  const fo = useMemo(() => (x: number, z: number) => (Math.sin(x * 0.25 + z * 0.1) * Math.sin(z * 0.3 - x * 0.05) > 0.8 ? 0.25 : 0), []);
  const r = rnd(9);
  const house = TOWN.find((h) => h.kind === "terrace")!;
  return <>
    <Sky top="#7C8B99" mid="#A9B3BA" low="#D2CFC4" clouds="#9AA3AB" n={30} />
    <Lights sun={[50, 80, 40]} i={2.0} hemi={["#C4CDD4", "#6A6050", 1.3]} />
    <Ground c="#7C6A4E" />
    {TOWN.map((h, i) => <HutM key={i} h={h} />)}
    {PALMS.map((p, i) => <Palm key={i} p={p} seed={i + 1} bend={0.1} />)}
    <WaterLP x0={-160} x1={160} z0={-160} z1={90} n={110} level={lvl} foam={fo} base="#5F6E66" high="#8A9890" yLo={3.0} yHi={3.45} foamC="#C8CEC6" jit={0.1} />
    {/* drowned huts around the house: only their thatch peaks above the water, some torn half away */}
    {Array.from({ length: 14 }, (_, i) => { const a = i * 2.39, d = 12 + (i % 5) * 6; return <mesh key={i} material={M("#B99452")} position={[house.p[0] + Math.cos(a) * d, 3.0, house.p[2] + Math.sin(a) * d * 0.8]} rotation={[0, a, i % 3 === 0 ? 0.4 : 0]} scale={[2.6, 1.5, 2.2]} castShadow><cylinderGeometry args={[0, 1, 1.6, 4, 1]} /></mesh>; })}
    {/* an upturned country boat drifting by */}
    <mesh material={M("#5A3B27")} position={[house.p[0] + 9, 3.35, house.p[2] + 10]} rotation={[0, 0.6, Math.PI]} scale={[1, 0.5, 0.35]} castShadow><cylinderGeometry args={[0.1, 1.4, 6, 6, 1, false, 0, Math.PI]} /></mesh>
    <Ship p={[-30, 2.4, -6]} ry={1.1} roll={1.05} sails={false} broken />
    <Ship p={[38, 2.8, -30]} ry={-0.4} roll={-0.3} s={0.8} sails={false} broken />
    {Array.from({ length: 18 }, (_, i) => <mesh key={i} material={M(i % 3 ? "#C9A25A" : "#6B4A32")} position={[-40 + r() * 80, 3.25, -50 + r() * 70]} rotation={[0, r() * 6, 0]}><boxGeometry args={[1.2 + r() * 2, 0.12, 0.5 + r() * 0.8]} /></mesh>)}
    {/* the survivors: a handful of people on the Master Attendant's tiled roof */}
    {Array.from({ length: 7 }, (_, i) => <Person key={i} p={[house.p[0] - 4 + i * 1.3, 5.42, house.p[2] + 1.6 - (i % 3) * 1.4]} ry={0.4 + r()} pose={i % 3 === 0 ? "arms" : "stand"} cloth={["#F2EEE6", "#D9643A", "#E3C35A", "#5B7FB0"][i % 4]} />)}
  </>;
};

// ---------- captions: the reel's two-line style (small white context line + big orange caps punch line) ----------
export const Cap2: React.FC<{ small: string; big: string }> = ({ small, big }) => (
  <div style={{ position: "absolute", left: 40, right: 40, top: 300, textAlign: "center", fontFamily: "Inter, Geist, sans-serif", textShadow: "0 4px 18px rgba(0,0,0,0.55), 0 2px 3px rgba(0,0,0,0.6)" }}>
    <div style={{ fontSize: 40, fontWeight: 800, color: "#FFFFFF", letterSpacing: 1 }}>{small}</div>
    <div style={{ fontSize: Math.min(80, Math.floor(1560 / Math.max(1, big.length))), fontWeight: 900, color: "#FF5A1F", lineHeight: 1.0, marginTop: 6, letterSpacing: -1, whiteSpace: "nowrap" }}>{big}</div>
  </div>
);

export const CORINGA_LP_LOOKS: DowLook[] = [
  { id: "lp-before", Scene: BeforeScene, cam: [14, 12, 30, -4, 1, -48, 52, 0], t: 2, haze: [90, 420], hazeColor: "#DCE3E6", glow: 0.02, overlay: <Cap2 small="CORINGA PORT, 1787" big="4,000 PEOPLE" /> },
  { id: "lp-surge", Scene: SurgeScene, cam: [2.5, 2.6, 33, -4, 4.0, -14, 60, 0], t: 1, haze: [40, 260], hazeColor: "#7E868A", glow: 0.02, overlay: <Cap2 small="ONE MORNING..." big="THE SEA CAME IN!" /> },
  { id: "lp-after", Scene: AfterScene, cam: [36, 19, 12, 11, 3.6, -24, 50, 0], t: 1, haze: [80, 420], hazeColor: "#9EA3A2", glow: 0.02, overlay: <Cap2 small="OUT OF 4,000..." big="ONLY 20 SURVIVED" /> },
];
