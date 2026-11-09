// Steel-plant machines in code (the Meshy models replace the shells where available; the mechanisms stay here):
// torpedo ladle car, steel ladle, LD converter with its lance, continuous caster, rolling stand, coke-oven battery
// with the pusher car, ore wagons and locomotive, bulk ship, wire-rod coils and rebar bundles, overhead crane.
// Metres, y = 0 on the ground, facing +z unless noted.
import React, { useMemo } from "react";
import * as THREE from "three";
import { SM, hotMaterial, rnd, setT, sm, worldUV } from "./kit";
import { B, Cyl, P3, Track, RAIL_Y } from "./world";
const RAIL = RAIL_Y;
import { Model } from "./models";
import { Sparks, Stream } from "./fx";
import { Plume } from "./life";

const Bogie: React.FC<{ p: P3; m: SM; axles?: number; gauge?: number }> = ({ p, m, axles = 2, gauge = 1.7 }) => (
  <group position={p}>
    <B s={[gauge + 0.6, 0.5, axles * 1.8 + 0.6]} p={[0, 0.95, 0]} m={m.darkSteel} />
    {Array.from({ length: axles }, (_, i) => (i - (axles - 1) / 2) * 1.8).map((z) => <group key={z}>{[-gauge / 2, gauge / 2].map((x) => <Cyl key={x} r={0.48} h={0.14} p={[x, 0.48, z]} m={m.steel} axis="x" seg={28} />)}<Cyl r={0.08} h={gauge} p={[0, 0.48, z]} m={m.steel} axis="x" seg={8} /></group>)}
  </group>
);
// ---------- torpedo ladle car (after the Scunthorpe / Duisburg cars): two 6-axle bogie groups, a boxy end housing
// on each (drive and bearing), the rusty cigar vessel slung between them, the crusted mouth on top ----------
export const TorpedoCar: React.FC<{ m: SM; p?: P3; ry?: number; tilt?: number; glow?: number }> = ({ m, p = [0, 0, 0], ry = 0, tilt = 0, glow = 0 }) => {
  const L = 19, R0 = 2.35;
  const vessel = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let k = 0; k <= 28; k++) { const u = k / 28, x = (u - 0.5) * L; const r = R0 * Math.pow(Math.max(0.0, 1 - Math.pow(Math.abs(u - 0.5) * 2, 3.4)), 0.5) * 0.92 + 0.2; pts.push(new THREE.Vector2(r, x)); }
    const g = new THREE.LatheGeometry(pts, 48); g.rotateX(Math.PI / 2); return worldUV(g, 3);
  }, []);
  return (
    <group position={[p[0], p[1] + RAIL, p[2]]} rotation={[0, ry, 0]}>
      <Model name="torpedo" h={6.6} along fallback={<>
        {[-12.5, 12.5].map((z) => <group key={z}>
          {[-2.7, 2.7].map((dz) => <Bogie key={dz} p={[0, 0, z + dz]} m={m} axles={3} />)}
          <B s={[3.1, 0.7, 11.5]} p={[0, 1.75, z]} m={m.rustDark} uv={2} />
          <B s={[3.0, 3.3, 4.6]} p={[0, 3.75, z + Math.sign(z) * 1.6]} m={m.rust} uv={2} />
          <B s={[3.1, 0.25, 4.8]} p={[0, 5.5, z + Math.sign(z) * 1.6]} m={m.rustDark} />
          <B s={[1.2, 1.6, 0.1]} p={[0.6, 4.0, z + Math.sign(z) * 3.95]} m={m.darkSteel} />
          {[-1, 1].map((s) => <B key={s} s={[0.08, 1.1, 2.2]} p={[s * 1.6, 2.6, z + Math.sign(z) * 4.6]} m={m.yellow} shadow={false} />)}
          <Cyl r={1.25} h={1.4} p={[0, 4.3, z - Math.sign(z) * 1.4]} m={m.darkSteel} axis="z" seg={24} />
        </group>)}
        <group position={[0, 4.3, 0]} rotation={[0, 0, tilt]}>
          <mesh geometry={vessel} material={m.rust} castShadow receiveShadow />
          {[-6.5, -2.2, 2.2, 6.5].map((z) => <mesh key={z} position={[0, 0, z]} material={m.rustDark} castShadow><torusGeometry args={[R0 * Math.pow(1 - Math.pow(Math.abs(z) / (L / 2), 3.4), 0.5) * 0.92 + 0.3, 0.12, 8, 48]} /></mesh>)}
          <Cyl r={1.35} r2={1.6} h={0.9} p={[0, R0 + 0.3, 0]} m={m.graphite} seg={28} />
          <mesh position={[0, R0 + 0.76, 0]} rotation={[-Math.PI / 2, 0, 0]} material={glow > 0 ? hotMaterial(0.9) : m.graphite}><circleGeometry args={[1.15, 28]} /></mesh>
          {glow > 0 ? <pointLight position={[0, R0 + 2.2, 0]} color="#FF8A2A" intensity={260 * glow} distance={22} decay={2} /> : null}
        </group>
      </>} />
    </group>
  );
};
// ---------- steel ladle: tapered bucket with trunnions and a slide gate; `fill` shows the molten surface ----------
export const Ladle: React.FC<{ m: SM; p?: P3; ry?: number; fill?: number; t?: number; h?: number }> = ({ m, p = [0, 0, 0], ry = 0, fill = 0, t = 0, h = 5 }) => {
  const r = h * 0.42;
  setT(m.moltenSlow, t);
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <Model name="ladle" h={h} fallback={<>
        <Cyl r={r} r2={r * 0.82} h={h} p={[0, h / 2, 0]} m={m.sheet} seg={40} uv={3} />
        {[0.2, 0.55, 0.9].map((k) => <mesh key={k} position={[0, h * k, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.darkSteel} castShadow><torusGeometry args={[r * (0.82 + 0.18 * k) + 0.06, 0.12, 8, 48]} /></mesh>)}
        {[-1, 1].map((s) => <Cyl key={s} r={0.32} h={1.2} p={[s * (r + 0.5), h * 0.62, 0]} m={m.steel} axis="x" seg={16} />)}
        <B s={[1.2, 0.5, 1.2]} p={[0, 0.25, 0]} m={m.darkSteel} />
        <mesh position={[0, h - 0.3, 0]} material={m.refractory}><cylinderGeometry args={[r - 0.25, r - 0.25, 0.5, 40, 1, true]} /></mesh>
        {fill > 0 ? <mesh position={[0, h * (0.3 + 0.62 * fill), 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.moltenSlow}><circleGeometry args={[r - 0.28, 40]} /></mesh> : null}
        {fill > 0 ? <pointLight position={[0, h + 1, 0]} color="#FF8A2A" intensity={250} distance={25} decay={2} /> : null}
      </>} />
    </group>
  );
};
// ---------- LD converter: the pear-shaped vessel in its trunnion ring on two stands (Meshy model, or the code
// version), the hood and the oxygen lance from above, the glowing mouth and the spark fountain of the blow ----------
export const CONV_MOUTH = 9.7;
export const Converter: React.FC<{ m: SM; p?: P3; ry?: number; tilt?: number; lance?: number; t?: number; blow?: number }> = ({ m, p = [0, 0, 0], ry = 0, tilt = 0, lance = 0, t = 0, blow = 0 }) => {
  const vessel = useMemo(() => {
    const pts: THREE.Vector2[] = [[0, 0], [3.2, 0], [3.8, 1.2], [4.0, 3.5], [3.9, 5.5], [3.3, 7.0], [2.2, 8.0], [1.6, 8.6], [1.6, 9.0]].map(([r, y]) => new THREE.Vector2(r, y));
    return worldUV(new THREE.LatheGeometry(pts, 56), 4);
  }, []);
  const H = CONV_MOUTH, ring = 5.2;
  setT(m.molten, t);
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <Model name="converter" h={10.2} fallback={<>
        {[-1, 1].map((s) => <group key={s} position={[s * 6.2, 0, 0]}><B s={[2.6, ring, 3.2]} p={[0, ring / 2, 0]} m={m.concrete} uv={3} /><Cyl r={0.9} h={2.2} p={[0, ring, 0]} m={m.darkSteel} axis="x" seg={20} /></group>)}
        <group position={[0, ring, 0]} rotation={[0, 0, tilt]}>
          <mesh position={[0, -4.4, 0]} geometry={vessel} material={m.sheet} castShadow receiveShadow />
          <mesh position={[0, 0.2, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.darkSteel} castShadow><torusGeometry args={[4.6, 0.55, 12, 56]} /></mesh>
          {[-1, 1].map((s) => <Cyl key={s} r={0.7} h={2.4} p={[s * 5.2, 0.2, 0]} m={m.steel} axis="x" seg={20} />)}
        </group>
      </>} />
      {/* the mouth: glowing steel bath seen from above, its light on the hood */}
      <mesh position={[0, H - 0.25, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.molten}><circleGeometry args={[2.0, 40]} /></mesh>
      <pointLight position={[0, H + 1.2, 0]} color="#FFA040" intensity={900} distance={40} decay={2} />
      {/* hood and lance: a water-cooled pipe lowered into the mouth by `lance` */}
      <B s={[9, 2.5, 7]} p={[0, H + 12, 0]} m={m.rustDark} uv={3} />
      <Cyl r={2.3} h={4} p={[0, H + 10, 0]} m={m.darkSteel} seg={32} />
      <Cyl r={0.26} h={14} p={[0, H + 13 - lance * 9, 0]} m={m.chrome} seg={12} />
      {blow > 0 ? <Sparks p={[0, H, 0]} dir={[0, 1, 0]} t={t} n={700} speed={9} spread={0.9} life={1.3} size={0.16} on={blow} /> : null}
      {blow > 0 ? <Sparks p={[0, H + 0.4, 0]} dir={[0, 1, 0]} t={t + 0.4} n={300} speed={14} spread={0.35} life={1.6} size={0.22} seed={5} color="#FFF0C0" on={blow} /> : null}
    </group>
  );
};
// ---------- continuous caster: ladle on the turret, tundish, water-cooled mould, the strand bending through the
// roller apron into the horizontal, torch cut-off; `t` animates the strand ----------
export const Caster: React.FC<{ m: SM; p?: P3; ry?: number; t?: number }> = ({ m, p = [0, 0, 0], ry = 0, t = 0 }) => {
  const R = 10, top = 14;
  // the strand: vertical in the mould at (0, top..top-3), then an arc of radius R to the horizontal at y = 1.2
  const curve = useMemo(() => {
    const pts: THREE.Vector3[] = [new THREE.Vector3(0, top + 0.6, 0), new THREE.Vector3(0, top - 2.5, 0)];
    for (let k = 1; k <= 12; k++) { const a = (k / 12) * (Math.PI / 2); pts.push(new THREE.Vector3(0, top - 2.5 - R * Math.sin(a), R * (1 - Math.cos(a)))); }
    pts.push(new THREE.Vector3(0, top - 2.5 - R, R + 12));
    return new THREE.CatmullRomCurve3(pts);
  }, []);
  const strand = useMemo(() => { const g = new THREE.TubeGeometry(curve, 80, 0.5, 4, false); g.rotateY(0); return g; }, [curve]);
  const rollers = useMemo(() => { const out: { p: THREE.Vector3; q: THREE.Quaternion }[] = []; for (let u = 0.14; u < 0.98; u += 0.045) { const p = curve.getPointAt(u), tg = curve.getTangentAt(u); out.push({ p, q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0, 0)) }); void tg; } return out; }, [curve]);
  const hot = useMemo(() => { const mat = hotMaterial(0.5, 0.6); return mat; }, []);
  const cutZ = R + 4 + ((t * 0.5) % 6);
  const band = useMemo(() => hotMaterial(0.2), []);
  setT(m.moltenSlow, t);
  return (
    <group position={p} rotation={[0, ry, 0]}>
      {/* turret with the ladle and the tundish car */}
      <B s={[2, top + 6, 2]} p={[-7, (top + 6) / 2, 0]} m={m.darkSteel} />
      <B s={[12, 0.6, 2.4]} p={[-2, top + 6, 0]} m={m.darkSteel} />
      <Ladle m={m} p={[0, top + 6.3, 0]} fill={0.8} t={t} h={5} />
      <Stream pts={[[0, top + 6.3, 0], [0, top + 4.5, 0], [0, top + 3.2, 0]]} r={0.14} m={m.molten} t={t} />
      {/* tundish: an open refractory-lined trough, the steel bath glowing inside */}
      <B s={[6, 1.9, 3]} p={[0, top + 2.05, 0]} m={m.rustDark} uv={2} />
      {[-1, 1].map((k) => <B key={k} s={[6.3, 0.5, 0.35]} p={[0, top + 3.2, k * 1.5]} m={m.refractory} uv={2} />)}
      {[-1, 1].map((k) => <B key={k} s={[0.35, 0.5, 3.35]} p={[k * 3.0, top + 3.2, 0]} m={m.refractory} uv={2} />)}
      <mesh position={[0, top + 3.22, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.moltenSlow}><planeGeometry args={[5.7, 2.7]} /></mesh>
      <pointLight position={[0, top + 4.6, 0]} color="#FF9A3A" intensity={500} distance={22} decay={2} />
      <Stream pts={[[0, top + 1.1, 0], [0, top + 0.5, 0], [0, top - 0.2, 0]]} r={0.1} m={m.molten} t={t} />
      {/* copper mould */}
      {/* the copper mould in its steel water jacket, cooling-water pipes on both sides */}
      <B s={[2.3, 2.6, 2.3]} p={[0, top - 1.5, 0]} m={m.darkSteel} uv={2} />
      <B s={[1.9, 0.9, 1.9]} p={[0, top + 0.05, 0]} m={m.copper} />
      <B s={[1.3, 0.3, 1.3]} p={[0, top + 0.5, 0]} m={hotMaterial(0.9)} shadow={false} />
      {[-1, 1].map((k) => <group key={k}><Cyl r={0.16} h={3.4} p={[k * 2.6, top - 1.6, 0.4]} m={m.blue} seg={12} /><Cyl r={0.16} h={1.5} p={[k * 1.85, top - 0.4, 0.4]} m={m.blue} axis="x" seg={12} /><Cyl r={0.16} h={1.5} p={[k * 1.85, top - 2.4, 0.4]} m={m.blue} axis="x" seg={12} /></group>)}
      {/* platform */}
      <B s={[16, 0.5, 10]} p={[0, top - 3.4, -1]} m={m.plate} uv={3} />
      {[-7.5, 7.5].map((x) => <B key={x} s={[0.5, top - 3.4, 0.5]} p={[x, (top - 3.4) / 2, -4]} m={m.darkSteel} />)}
      {/* strand and the roller apron */}
      <mesh geometry={strand} material={hot} castShadow />
      {/* cooler bands on the strand, travelling down with it: the strand is always moving */}
      {Array.from({ length: 18 }, (_, i) => { const uu = (i / 18 + t * 0.024) % 1; if (uu < 0.1 || uu > 0.985) return null; const pt = curve.getPointAt(uu), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), curve.getTangentAt(uu)); return <mesh key={i} position={pt} quaternion={q} material={band}><cylinderGeometry args={[0.53, 0.53, 0.1, 18]} /></mesh>; })}
      <Plume p={[0, top - 8, 4]} t={t} n={22} rise={4.5} spread={2.4} size={2.2} life={2.6} wind={[0.8, 0, 1]} color="#F2F2F2" opacity={0.17} seed={3} />
      {rollers.map((r, i) => [-1.1, 1.1].map((s) => <mesh key={`${i}${s}`} position={[r.p.x, r.p.y, r.p.z]} rotation={[0, 0, Math.PI / 2]} material={m.steel} castShadow><cylinderGeometry args={[0.5, 0.5, 1.6, 18]} /></mesh>))}
      {rollers.map((r, i) => <group key={i} position={[0, r.p.y, r.p.z]}>{[-1, 1].map((s) => <B key={s} s={[0.3, 1.4, 1.2]} p={[s * 1.6, 0, 0]} m={m.darkSteel} />)}</group>)}
      {/* water spray mist */}
      <Sparks p={[0, top - 6, 2.5]} dir={[0, -1, 0.6]} t={t} n={250} speed={2} spread={1.2} life={0.9} size={0.1} color="#BFD8E8" seed={9} />
      {/* torch cut: a bright point travelling across the strand and the cut bloom beyond */}
      <mesh position={[0, 1.3, cutZ]} material={hotMaterial(1)}><sphereGeometry args={[0.28, 10, 10]} /></mesh>
      <Sparks p={[0, 1.3, cutZ]} dir={[0, -0.4, 1]} t={t} n={220} speed={5} spread={0.8} life={0.6} size={0.1} seed={11} />
      <pointLight position={[0, 2, cutZ]} color="#FFD080" intensity={200} distance={15} decay={2} />
      {/* cut blooms rolling away on the run-out table */}
      <B s={[0.74, 0.74, 12.6]} p={[0, top - 2.5 - R, R + 6.1]} m={hot} shadow={false} />
      <group position={[0, 0, cutZ]}>{[-1, 1].map((k) => <B key={k} s={[0.25, 3.4, 0.25]} p={[k * 1.5, 1.7, 0]} m={m.yellow} />)}<B s={[3.3, 0.3, 0.4]} p={[0, 3.3, 0]} m={m.yellow} /><Cyl r={0.07} h={1.2} p={[0, 2.6, 0]} m={m.darkSteel} seg={8} /></group>
      {[0, 1].map((k) => <B key={k} s={[0.74, 0.74, 8]} p={[0, top - 2.5 - R, R + 17.5 + Math.max(0, t - 6) * 1.3 + k * 9.5]} m={hotMaterial(0.32 - k * 0.1)} />)}
      {Array.from({ length: 22 }, (_, i) => <Cyl key={i} r={0.2} h={2.0} p={[0, top - 2.5 - R - 0.58, R + 2 + i * 1.6]} m={m.steel} axis="x" seg={10} />)}
      {[-1, 1].map((k) => <B key={k} s={[0.2, 0.5, 36]} p={[k * 1.1, top - 2.5 - R - 0.7, R + 19]} m={m.darkSteel} />)}
      {[4, 12, 20, 28, 36].map((z) => [-1, 1].map((k) => <B key={`${z}${k}`} s={[0.2, top - 2.5 - R - 0.9, 0.2]} p={[k * 1.1, (top - 2.5 - R - 0.9) / 2, R + z]} m={m.darkSteel} />))}
    </group>
  );
};
// ---------- a rolling stand: two housings with the screw-down on top, two rolls, spindles to the gearbox ----------
export const Stand: React.FC<{ m: SM; p?: P3; gap: number; heat: number; w?: number }> = ({ m, p = [0, 0, 0], gap, heat, w = 1.5 }) => (
  <group position={p}>
    {[-1, 1].map((s) => <group key={s}>
      <B s={[0.7, 3.6, 1.5]} p={[s * (w / 2 + 0.55), 1.9, 0]} m={m.green} uv={2} />
      <B s={[0.75, 1.1, 0.7]} p={[s * (w / 2 + 0.55), 1.55, 0]} m={m.darkSteel} />
      <Cyl r={0.16} h={0.9} p={[s * (w / 2 + 0.55), 4.1, 0]} m={m.chrome} seg={12} />
    </group>)}
    <B s={[w + 1.9, 0.45, 1.6]} p={[0, 3.9, 0]} m={m.green} />
    {[1.6 - gap / 2 - 0.42, 1.6 + gap / 2 + 0.42].map((y, i) => <Cyl key={i} r={0.42} h={w + 0.3} p={[0, y, 0]} m={m.steel} axis="x" seg={28} />)}
    {[1.6 - gap / 2 - 0.42, 1.6 + gap / 2 + 0.42].map((y, i) => <Cyl key={i} r={0.14} h={3.4} p={[-w / 2 - 2.6, y, 0]} m={m.chrome} axis="x" seg={12} />)}
    <B s={[1.6, 2.4, 1.8]} p={[-w / 2 - 5, 1.4, 0]} m={m.blue} uv={2} />
    <Cyl r={0.8} h={2.2} p={[-w / 2 - 7, 1.3, 0]} m={m.darkSteel} axis="x" seg={20} />
    <B s={[w + 2.2, 0.3, 2.0]} p={[0, 0.15, 0]} m={m.darkSteel} />
    <pointLight position={[0, 2.2, 1.4]} color="#FF8A2A" intensity={70 * heat} distance={9} decay={2} />
  </group>
);
export const RollingLine: React.FC<{ m: SM; p?: P3; t?: number; n?: number }> = ({ m, p = [0, 0, 0], t = 0, n = 5 }) => {
  const heights = Array.from({ length: n }, (_, i) => 0.5 * Math.pow(0.74, i));
  const zf = -4 + t * 4.4;       // the head of the bar, running down the line
  return (
    <group position={p}>
      <B s={[3.6, 0.3, n * 6 + 14]} p={[0, 0.15, (n * 6) / 2]} m={m.plate} uv={3} />
      {heights.map((h, i) => <Stand key={i} m={m} p={[0, 0, i * 6]} gap={h} heat={1 - i / n} />)}
      {/* the bar: thinner after each stand, hotter at the start; shifts with t */}
      <B s={[0.74, 0.66, 9]} p={[0, 1.6, -4.5]} m={hotMaterial(0.5)} shadow={false} />
      {heights.map((h, i) => { const z0 = i * 6, L = Math.min(i === n - 1 ? 18 : 6, zf - z0); return L > 0.05 ? <B key={i} s={[h * 1.1, h, L]} p={[0, 1.6, z0 + L / 2]} m={hotMaterial(0.46 - i * 0.045)} shadow={false} /> : null; })}
      {heights.map((_, i) => zf > i * 6 ? <Plume key={i} p={[0, 2.6, i * 6 + 0.8]} t={t + i} n={12} rise={3.2} spread={1.2} size={1.4} life={2} wind={[0.4, 0, 0.6]} color="#F0F0F0" opacity={0.2} seed={i + 1} /> : null)}
      <Sparks p={[0, 1.6, Math.max(0, Math.min(n - 1, Math.floor(zf / 6))) * 6 + 0.3]} dir={[0, 0.5, 1]} t={t} n={200} speed={5} spread={0.7} life={0.5} size={0.09} seed={23} />
      {/* roller table */}
      {Array.from({ length: Math.floor((n * 6 + 14) / 1.2) }, (_, i) => <Cyl key={i} r={0.18} h={2.2} p={[0, 1.15, i * 1.2 - 2]} m={m.steel} axis="x" seg={10} />)}
      <Sparks p={[0, 1.6, 0.6]} dir={[0, 0.3, -1]} t={t} n={160} speed={4} spread={0.5} life={0.5} size={0.08} seed={21} />
    </group>
  );
};
// ---------- coke-oven battery: the long brick block of tall narrow ovens with their doors and standpipes, the
// pusher machine on the far side ramming one oven; on the coke side (+z) the glowing cake comes out through the
// guide and breaks into the quench car standing on the track along the battery; `push` 0..1 ----------
export const CokeBattery: React.FC<{ m: SM; p?: P3; push?: number; t?: number; ovens?: number }> = ({ m, p = [0, 0, 0], push = 0, t = 0, ovens = 22 }) => {
  const pitch = 1.4, L = ovens * pitch, H = 7.5, D = 16, hot = Math.floor(ovens / 2), hx = -L / 2 + pitch / 2 + hot * pitch, out = push * 5;
  const chunks = useMemo(() => {
    const R = rnd(8), n = 260, mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), hotMaterial(0.55), n), o = new THREE.Object3D();
    for (let i = 0; i < n; i++) { o.position.set((R() * 2 - 1) * 5.5, 2.3 + R() * 0.9, (R() * 2 - 1) * 1.3); o.rotation.set(R() * 3, R() * 3, R() * 3); o.scale.setScalar(0.18 + R() * 0.22); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); }
    return mesh;
  }, []);
  return (
    <group position={p}>
      <B s={[L + 3, H, D]} p={[0, H / 2 + 1, 0]} m={m.brick} uv={2} />
      <B s={[L + 5, 1, D + 6]} p={[0, 0.5, 0]} m={m.concrete} uv={4} />
      <B s={[L + 4, 0.8, D + 1.2]} p={[0, H + 1.4, 0]} m={m.concrete} uv={3} />
      {Array.from({ length: ovens }, (_, i) => -L / 2 + pitch / 2 + i * pitch).map((x, i) => <group key={i}>
        {i === hot && push > 0 ? null : <B s={[0.62, H - 0.9, 0.35]} p={[x, H / 2 + 1, D / 2 + 0.18]} m={m.darkSteel} />}
        <B s={[0.9, H - 0.4, 0.18]} p={[x + pitch / 2, H / 2 + 1, D / 2 + 0.1]} m={m.rustDark} />
        <B s={[0.62, H - 0.9, 0.35]} p={[x, H / 2 + 1, -D / 2 - 0.18]} m={m.darkSteel} />
        <Cyl r={0.28} h={3.2} p={[x, H + 3.2, -D / 2 + 2]} m={m.rustDark} seg={10} />
      </group>)}
      <Cyl r={0.8} h={L} p={[0, H + 5, -D / 2 + 2]} m={m.rust} axis="x" seg={16} />
      {push > 0 ? <B s={[0.5, H - 1.2, 0.2]} p={[hx, H / 2 + 1, D / 2 - 0.2]} m={hotMaterial(0.9)} shadow={false} /> : null}
      {/* pusher machine: a tall orange portal on rails behind the battery, the ram through the oven */}
      <group position={[hx, 1, -D / 2 - 9]}>
        <B s={[9, 1.2, 10]} p={[0, 0.9, 0]} m={m.rustDark} uv={2} />
        {[-4, 4].map((x) => [-4, 4].map((z) => <B key={`${x}${z}`} s={[0.6, 10, 0.6]} p={[x, 6, z]} m={m.orange} />))}
        <B s={[9, 3, 10]} p={[0, 11.5, 0]} m={m.orange} uv={2} />
        <B s={[4, 2.6, 4]} p={[-2, 4, 2]} m={m.white} />
        <B s={[0.5, 0.7, 24]} p={[0, H / 2 + 0.6, 4 + push * 10]} m={m.steel} />
      </group>
      {/* coke side: the guide frame at the door, the cake emerging, the quench car and its loco on the track */}
      <group position={[hx, 1, D / 2]}>
        {[-0.75, 0.75].map((x) => <B key={x} s={[0.25, H, 3.2]} p={[x, H / 2, 1.8]} m={m.rustDark} />)}
        <B s={[2.2, 0.3, 3.2]} p={[0, H + 0.1, 1.8]} m={m.rustDark} />
        {push > 0 ? <>
          <B s={[0.5, H - 1.4, 0.6 + out]} p={[0, H / 2, (0.6 + out) / 2]} m={hotMaterial(0.8)} shadow={false} />
          <Sparks p={[0, H * 0.6, 3.2 + out * 0.3]} dir={[0, 0.2, 1]} t={t} n={420} speed={3.2} spread={1.0} life={1.1} size={0.26} seed={31} color="#FF9A3A" on={push} />
          <Sparks p={[0, H, 2.5]} dir={[0, 1, 0.2]} t={t + 0.3} n={260} speed={5} spread={0.6} life={1.2} size={0.12} seed={32} color="#FFD27A" on={push} />
          <pointLight position={[0, 5, 5]} color="#FF8A2A" intensity={1400 * push} distance={50} decay={2} />
        </> : null}
      </group>
      <group position={[hx, 0, D / 2 + 6.2]}>
        <group rotation={[0, Math.PI / 2, 0]}><Track x={0} z0={-60} z1={60} m={m} /></group>
        {[-4.5, 4.5].map((x) => <group key={x} position={[x, RAIL, 0]} rotation={[0, Math.PI / 2, 0]}><Bogie p={[0, 0, 0]} m={m} /></group>)}
        <B s={[13, 0.5, 3.2]} p={[0, 1.7 + RAIL, 0]} m={m.rustDark} uv={2} />
        {[-1, 1].map((s) => <B key={s} s={[13, 2.2, 0.25]} p={[0, 3.0 + RAIL, s * 1.6]} m={m.rust} uv={2} />)}
        {[-1, 1].map((s) => <B key={s} s={[0.25, 2.2, 3.2]} p={[s * 6.5, 3.0 + RAIL, 0]} m={m.rust} uv={2} />)}
        {push > 0 ? <><primitive object={chunks} /><pointLight position={[0, 4.5, 0]} color="#FF7A1A" intensity={600 * push} distance={30} decay={2} /></> : null}
        <group position={[-16, RAIL, 0]} rotation={[0, -Math.PI / 2, 0]}><B s={[3, 3.4, 9]} p={[0, 3.2, 0]} m={m.yellow} uv={2} /><B s={[3.1, 1.2, 3]} p={[0, 4.4, 2.6]} m={m.glass} />{[-2.6, 2.6].map((z) => <Bogie key={z} p={[0, 0, z]} m={m} />)}</group>
      </group>
    </group>
  );
};
// ---------- ore wagon (open hopper) and a diesel loco; a train along z ----------
export const Wagon: React.FC<{ m: SM; p?: P3; load?: THREE.Material; ry?: number }> = ({ m, p = [0, 0, 0], load, ry = 0 }) => (
  <group position={[p[0], p[1] + RAIL, p[2]]} rotation={[0, ry, 0]}>
    <Model name="wagon" h={3.6} along fallback={<>
      {[-3.6, 3.6].map((z) => <Bogie key={z} p={[0, 0, z]} m={m} />)}
      <B s={[2.9, 0.4, 11.6]} p={[0, 1.4, 0]} m={m.darkSteel} />
      <B s={[3.0, 2.2, 11.4]} p={[0, 2.7, 0]} m={m.corrRed} uv={2} />
      {[-4.8, -2.4, 0, 2.4, 4.8].map((z) => <B key={z} s={[3.1, 2.3, 0.12]} p={[0, 2.7, z]} m={m.rustDark} />)}
      {load ? <mesh position={[0, 3.6, 0]} material={load} castShadow receiveShadow><boxGeometry args={[2.6, 0.9, 11]} /></mesh> : null}
      {load ? <mesh position={[0, 4.1, 0]} rotation={[0, Math.PI / 4, 0]} material={load} castShadow><cylinderGeometry args={[0.001, 1.25, 0.7, 4, 1]} /></mesh> : null}
    </>} />
  </group>
);
export const Loco: React.FC<{ m: SM; p?: P3; ry?: number; lights?: boolean }> = ({ m, p = [0, 0, 0], ry = 0, lights = true }) => (
  <group position={[p[0], p[1] + RAIL, p[2]]} rotation={[0, ry, 0]}>
    <Model name="loco" h={4.4} along fallback={<>
      {[-5, 5].map((z) => <Bogie key={z} p={[0, 0, z]} m={m} axles={3} />)}
      <B s={[3.0, 0.5, 18]} p={[0, 1.5, 0]} m={m.darkSteel} />
      <B s={[2.8, 2.6, 13]} p={[0, 3.1, -1.5]} m={m.blue} uv={2} />
      <B s={[3.0, 2.9, 3.6]} p={[0, 3.2, 6.5]} m={m.blue} uv={2} />
      <B s={[2.6, 1.0, 3.2]} p={[0, 4.1, 6.5]} m={m.glass} />
      <B s={[3.0, 0.4, 17]} p={[0, 4.6, -0.5]} m={m.darkSteel} />
      {lights ? <><B s={[0.5, 0.5, 0.2]} p={[0, 2.4, 8.4]} m={m.lampWhite} shadow={false} /><pointLight position={[0, 2.4, 9.5]} color="#FFF0D0" intensity={120} distance={40} decay={2} /></> : null}
    </>} />
  </group>
);
// a train: loco + n wagons along +z, moving by `s` metres
export const Train: React.FC<{ m: SM; p?: P3; ry?: number; n?: number; s?: number; load?: THREE.Material }> = ({ m, p = [0, 0, 0], ry = 0, n = 8, s = 0, load }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <group position={[0, 0, s]}>
      <Loco m={m} p={[0, 0, 0]} />
      {Array.from({ length: n }, (_, i) => <Wagon key={i} m={m} p={[0, 0, -16 - i * 12.6]} load={load} />)}
    </group>
  </group>
);
// ---------- a bulk carrier at the berth: red below the waterline, navy topsides, hatch coamings and covers, the
// white accommodation block aft with the funnel, a foremast; bow towards +x ----------
export const Ship: React.FC<{ m: SM; p?: P3; ry?: number }> = ({ m, p = [0, 0, 0], ry = 0 }) => {
  const hull = useMemo(() => {
    const mk = (depth: number) => { const s = new THREE.Shape(); s.moveTo(-92, -14); s.lineTo(62, -14); s.quadraticCurveTo(92, -13, 106, 0); s.quadraticCurveTo(92, 13, 62, 14); s.lineTo(-92, 14); s.quadraticCurveTo(-98, 14, -98, 0); s.quadraticCurveTo(-98, -14, -92, -14);
      const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 24 }); g.rotateX(-Math.PI / 2); return worldUV(g, 8); };
    return { low: mk(7), top: mk(9) };
  }, []);
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <Model name="ship" L={190} p={[0, -5, 0]} fallback={<group position={[0, 5, 0]}>
        <mesh geometry={hull.low} position={[0, -6, 0]} material={m.red} castShadow receiveShadow />
        <mesh geometry={hull.top} position={[0, 1, 0]} material={m.navy} castShadow receiveShadow />
        <B s={[196, 0.4, 27.4]} p={[2, 10.2, 0]} m={m.corrRed} uv={4} />
        {[-56, -30, -4, 22, 48].map((x) => <group key={x}><B s={[21, 2.2, 19]} p={[x, 11.4, 0]} m={m.navy} uv={3} /><B s={[21.6, 0.5, 19.6]} p={[x, 12.7, 0]} m={m.rust} uv={3} /></group>)}
        <B s={[20, 4, 26]} p={[-84, 12.3, 0]} m={m.white} uv={3} />
        <B s={[16, 12, 22]} p={[-85, 20, 0]} m={m.white} uv={3} />
        {[16.5, 20, 23.5].map((y) => <B key={y} s={[16.2, 1.1, 22.2]} p={[-85, y, 0]} m={m.glass} shadow={false} />)}
        <B s={[12, 3, 30]} p={[-83, 27.4, 0]} m={m.white} uv={3} />
        <B s={[12.2, 1.2, 30.2]} p={[-83, 27.6, 0]} m={m.glass} shadow={false} />
        <Cyl r={2.6} h={9} p={[-91, 30.5, 0]} m={m.navy} seg={20} />
        <Cyl r={2.7} h={1.6} p={[-91, 32, 0]} m={m.red} seg={20} />
        <Cyl r={0.35} h={16} p={[88, 18.5, 0]} m={m.white} seg={10} />
        <B s={[0.3, 0.3, 10]} p={[88, 23, 0]} m={m.white} />
      </group>} />
    </group>
  );
};
// ---------- finished products ----------
export const Coil: React.FC<{ m: SM; p?: P3; r?: number }> = ({ m, p = [0, 0, 0], r = 0.9 }) => (
  <group position={p}>
    {Array.from({ length: 15 }, (_, i) => <mesh key={i} position={[0.02 * Math.sin(i * 2.1), r * (0.98 + 0.03 * Math.sin(i * 1.3)), (i - 7) * r * 0.085]} rotation={[0.05 * Math.sin(i * 3.7), 0.06 * Math.sin(i * 2.9), i * 0.7]} material={i % 4 === 1 ? m.rustDark : m.graphite} castShadow receiveShadow><torusGeometry args={[r * (0.66 + 0.03 * Math.sin(i * 1.9)), r * 0.05, 8, 40]} /></mesh>)}
    {[0, 1, 2, 3].map((k) => <group key={k} position={[0, r, 0]} rotation={[0, 0, k * Math.PI / 2 + 0.4]}><mesh position={[r * 0.66, 0, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.steel}><torusGeometry args={[r * 0.66, r * 0.012, 6, 20]} /></mesh></group>)}
    
  </group>
);
export const RebarBundle: React.FC<{ m: SM; p?: P3; len?: number; n?: number }> = ({ m, p = [0, 0, 0], len = 12, n = 20 }) => {
  const g = useMemo(() => new THREE.CylinderGeometry(0.016, 0.016, len, 8), [len]);
  const inst = useMemo(() => { const mesh = new THREE.InstancedMesh(g, m.steel, n), o = new THREE.Object3D(); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, rr = 0.12 + 0.11 * ((i * 7) % 3); o.position.set(Math.cos(a) * rr, 0.16 + Math.sin(a) * rr * 0.9, 0); o.rotation.set(Math.PI / 2, 0, 0); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); } mesh.castShadow = true; return mesh; }, [g, m, n]);
  return <group position={p}><primitive object={inst} />{[-4, 0, 4].map((z) => <mesh key={z} position={[0, 0.16, z]} rotation={[0, 0, Math.PI / 2]} material={m.rustDark}><torusGeometry args={[0.36, 0.02, 6, 24]} /></mesh>)}</group>;
};
// ---------- overhead (EOT) crane across a bay: two girders on rails at height h, trolley at x, hook down `drop` ----------
export const EOTCrane: React.FC<{ m: SM; p?: P3; span: number; h: number; x?: number; drop?: number }> = ({ m, p = [0, 0, 0], span, h, x = 0, drop = 4 }) => (
  <group position={p}>
    {[-1.4, 1.4].map((z) => <B key={z} s={[span, 1.6, 0.8]} p={[0, h, z]} m={m.yellow} uv={2} />)}
    {[-span / 2, span / 2].map((xx) => <B key={xx} s={[1.5, 1.2, 4]} p={[xx, h, 0]} m={m.darkSteel} />)}
    <B s={[3.2, 1.4, 3.6]} p={[x, h + 1.4, 0]} m={m.yellow} />
    {[-0.5, 0.5].map((dx) => <Cyl key={dx} r={0.03} h={drop} p={[x + dx, h - drop / 2 + 0.8, 0]} m={m.steel} seg={6} />)}
    <B s={[1.6, 0.6, 0.5]} p={[x, h - drop + 0.5, 0]} m={m.darkSteel} />
    <mesh position={[x, h - drop - 0.2, 0]} material={m.darkSteel}><torusGeometry args={[0.5, 0.14, 8, 16, Math.PI]} /></mesh>
  </group>
);
export const ease = sm;

// iron versus steel: a three-point bend rig. `press` 0..1 runs the test: the ram comes down onto the bar (contact at
// 0.6); a cast-iron bar snaps in two, a steel bar bends under the ram and holds. Without `press` it shows the result.
export const BendRig: React.FC<{ m: SM; p?: P3; kind: "iron" | "steel"; t?: number; press?: number }> = ({ m, p = [0, 0, 0], kind, t = 0, press }) => {
  const P = press ?? 1, steel = kind === "steel";
  const down = sm(P / 0.6), push = sm((P - 0.6) / 0.4), broken = !steel && P >= 0.6;
  const sag = steel ? 0.36 * push : 0, sk = Math.round(sag * 200);
  const headY = 3.0 - 1.15 * down - (steel ? sag : broken ? 0.16 * push : 0);
  const bar = useMemo(() => { const g = sk / 200, c = new THREE.CatmullRomCurve3([new THREE.Vector3(-1.5, 1.54 + g * 0.5, 0), new THREE.Vector3(-0.8, 1.54 + g * 0.1, 0), new THREE.Vector3(0, 1.54 - g, 0), new THREE.Vector3(0.8, 1.54 + g * 0.1, 0), new THREE.Vector3(1.5, 1.54 + g * 0.5, 0)]); return new THREE.TubeGeometry(c, 40, 0.11, 12, false); }, [sk]);
  const fall = Math.min(1, push * 1.6);
  return (
    <group position={p}>
      <B s={[4, 1.0, 1.6]} p={[0, 0.5, 0]} m={m.concrete} uv={2} />
      {[-1.1, 1.1].map((x) => <Cyl key={x} r={0.18} h={1.2} p={[x, 1.25, 0]} m={m.steel} axis="z" seg={16} />)}
      {/* the press frame: two heavy columns and a crosshead in dark painted steel, the hydraulic cylinder on top */}
      {[-1.9, 1.9].map((x) => <group key={x}><B s={[0.42, 3.9, 0.9]} p={[x, 2.95, 0]} m={m.darkSteel} uv={2} /><B s={[0.8, 0.14, 1.3]} p={[x, 1.07, 0]} m={m.steel} /></group>)}
      <B s={[4.5, 0.7, 1.0]} p={[0, 4.75, 0]} m={m.darkSteel} uv={2} />
      <B s={[4.5, 0.12, 1.02]} p={[0, 4.36, 0]} m={m.yellow} shadow={false} />
      <Cyl r={0.42} h={1.1} p={[0, 5.6, 0]} m={m.sheet} seg={24} />
      <Cyl r={0.5} h={0.14} p={[0, 5.1, 0]} m={m.steel} seg={24} />
      <Cyl r={0.2} h={4.4 - headY} p={[0, (4.4 + headY) / 2, 0]} m={m.chrome} seg={14} />
      <B s={[0.5, 0.4, 0.9]} p={[0, headY, 0]} m={m.yellow} />
      {!broken ? <mesh geometry={bar} material={steel ? m.steel : m.graphite} castShadow /> : <>
        <group position={[-0.85, 1.54 - 0.12 * fall, 0]} rotation={[0, 0, Math.PI / 2 - 0.22 * fall]}><mesh material={m.graphite} castShadow><cylinderGeometry args={[0.11, 0.11, 1.5, 12]} /></mesh></group>
        <group position={[0.9, 1.54 - 0.18 * fall, 0.1 * fall]} rotation={[0.1 * fall, 0, Math.PI / 2 + 0.3 * fall]}><mesh material={m.graphite} castShadow><cylinderGeometry args={[0.11, 0.11, 1.4, 12]} /></mesh></group>
        {push < 0.75 || press === undefined ? <Sparks p={[0, 1.5, 0]} dir={[0, 0.5, 1]} t={press === undefined ? t : push * 0.9} n={90} speed={2.2} spread={1.3} life={0.7} size={0.05} seed={61} color="#9A9A9A" /> : null}
      </>}
    </group>
  );
};
