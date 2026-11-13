// High-detail parts for the water motor anatomy (decimetres). Real construction, modelled properly:
// cast end shields (lathe profile, ribs, hex bolts), a slotted lamination stack with copper in the slots and bundled
// end windings, a finned frame with a quarter cut away, nameplate + terminal box, a closed impeller (back plate,
// curved vanes, front shroud with eye) cut in half, cast-iron paint with a sand-cast surface.
import React, { useMemo } from "react";
import * as THREE from "three";
import { rnd } from "../../steel/src/kit";

// ---------- materials ----------
let castBump: THREE.CanvasTexture | null = null;
function castTexture() {
  if (castBump) return castBump;
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!, R = rnd(5), img = g.createImageData(256, 256);
  for (let i = 0; i < 256 * 256; i++) { const v = 128 + (R() - 0.5) * 70; img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255; }
  g.putImageData(img, 0, 0); castBump = new THREE.CanvasTexture(c); castBump.wrapS = castBump.wrapT = THREE.RepeatWrapping; castBump.repeat.set(3, 3); return castBump;
}
export const useParts = () => useMemo(() => {
  const cast = castTexture();
  const paint = new THREE.MeshPhysicalMaterial({ color: "#2D62B8", roughness: 0.42, metalness: 0.15, clearcoat: 0.6, clearcoatRoughness: 0.35, bumpMap: cast, bumpScale: 0.6 });
  const paintCut = paint.clone(); paintCut.side = THREE.DoubleSide;
  return {
    paint, paintCut, iron: new THREE.MeshStandardMaterial({ color: "#5A6068", roughness: 0.55, metalness: 0.75, bumpMap: cast, bumpScale: 0.4 }),
    lam: new THREE.MeshStandardMaterial({ color: "#6B737C", roughness: 0.32, metalness: 0.85 }), groove: new THREE.MeshBasicMaterial({ color: "#2A2F35" }),
    copper: new THREE.MeshPhysicalMaterial({ color: "#D27A3A", roughness: 0.25, metalness: 0.95, clearcoat: 0.8, clearcoatRoughness: 0.15 }),
    brass: new THREE.MeshStandardMaterial({ color: "#D4A24C", roughness: 0.26, metalness: 0.92 }), steel: new THREE.MeshStandardMaterial({ color: "#B9BEC5", roughness: 0.34, metalness: 0.9 }),
    zinc: new THREE.MeshStandardMaterial({ color: "#A9AFB6", roughness: 0.32, metalness: 0.9 }), rubber: new THREE.MeshStandardMaterial({ color: "#1A1B1D", roughness: 0.7 }),
    plate: new THREE.MeshStandardMaterial({ map: plateTexture(), roughness: 0.35, metalness: 0.7 }),
  };
}, []);
function plateTexture() {
  const c = document.createElement("canvas"); c.width = 512; c.height = 256; const g = c.getContext("2d")!;
  g.fillStyle = "#C9CDD2"; g.fillRect(0, 0, 512, 256); g.strokeStyle = "#5E646B"; g.lineWidth = 6; g.strokeRect(10, 10, 492, 236);
  g.fillStyle = "#23272C"; g.font = "bold 40px Arial"; g.fillText("MONOBLOCK PUMP", 40, 70);
  g.font = "30px Arial"; ["1 HP   0.75 kW", "2880 rpm   230 V", "50 Hz   1 PHASE"].forEach((l, i) => g.fillText(l, 40, 130 + i * 44));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
type Mats = ReturnType<typeof useParts>;

// ---------- small hardware ----------
export const HexBolt: React.FC<{ p: [number, number, number]; m: Mats; s?: number; ry?: number }> = ({ p, m, s = 0.075, ry = 0 }) => <group position={p} rotation={[0, ry, 0]}>
  <mesh material={m.zinc}><cylinderGeometry args={[s * 1.55, s * 1.55, s * 0.25, 20]} /></mesh>
  <mesh material={m.zinc} position={[0, s * 0.45, 0]} castShadow><cylinderGeometry args={[s, s, s * 0.7, 6]} /></mesh>
</group>;

// ---------- end shield: a cast cover (lathe profile), radial ribs, hub boss, hex bolts, bearing seat ----------
export const EndShield: React.FC<{ m: Mats; flip?: boolean }> = ({ m, flip = false }) => {
  const g = useMemo(() => {
    const prof = [[0.32, 0], [1.1, 0], [1.12, 0.06], [1.08, 0.16], [0.92, 0.24], [0.62, 0.3], [0.45, 0.42], [0.36, 0.44], [0.32, 0.42]].map(([r, y]) => new THREE.Vector2(r, y));
    return new THREE.LatheGeometry(prof, 72);
  }, []);
  return <group scale={[1, flip ? -1 : 1, 1]}>
    <mesh geometry={g} material={m.paint} castShadow receiveShadow />
    {Array.from({ length: 8 }, (_, k) => { const a = (k / 8) * Math.PI * 2; return <mesh key={k} material={m.paint} position={[Math.cos(a) * 0.72, 0.27, Math.sin(a) * 0.72]} rotation={[0, -a, -0.28]} castShadow><boxGeometry args={[0.62, 0.05, 0.06]} /></mesh>; })}
    {Array.from({ length: 4 }, (_, k) => { const a = (k / 4) * Math.PI * 2 + Math.PI / 4; return <HexBolt key={k} m={m} p={[Math.cos(a) * 1.0, 0.1, Math.sin(a) * 1.0]} />; })}
    <mesh material={m.steel} position={[0, 0.43, 0]}><cylinderGeometry args={[0.31, 0.31, 0.04, 40]} /></mesh>
  </group>;
};

// ---------- bearing: outer + inner race, cage, balls ----------
export const Bearing: React.FC<{ m: Mats }> = ({ m }) => <group>
  <mesh material={m.steel} castShadow><cylinderGeometry args={[0.32, 0.32, 0.16, 48, 1, true]} /></mesh>
  <mesh material={m.steel} rotation={[Math.PI / 2, 0, 0]}><ringGeometry args={[0.27, 0.32, 48]} /></mesh>
  <mesh material={m.steel}><cylinderGeometry args={[0.18, 0.18, 0.16, 48, 1, true]} /></mesh>
  <mesh material={m.brass} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.235, 0.012, 6, 48]} /></mesh>
  {Array.from({ length: 9 }, (_, k) => { const a = (k / 9) * Math.PI * 2; return <mesh key={k} material={m.steel} position={[Math.cos(a) * 0.235, 0, Math.sin(a) * 0.235]}><sphereGeometry args={[0.048, 16, 12]} /></mesh>; })}
</group>;

// ---------- stator: slotted lamination stack + copper in the slots + bundled end windings + finned frame (quarter cut) ----------
const SLOTS = 24;
export const Stator: React.FC<{ m: Mats; cut?: boolean }> = ({ m, cut = true }) => {
  const g = useMemo(() => {
    const s = new THREE.Shape(); s.absarc(0, 0, 0.96, 0, Math.PI * 2, false);
    const bore = new THREE.Path(); bore.absarc(0, 0, 0.64, 0, Math.PI * 2, true); s.holes.push(bore);
    for (let k = 0; k < SLOTS; k++) { const a = (k / SLOTS) * Math.PI * 2, h = new THREE.Path(), r0 = 0.67, r1 = 0.84, w = 0.035;
      const c = Math.cos(a), si = Math.sin(a), px = -si, py = c;
      h.moveTo(c * r0 + px * w, si * r0 + py * w); h.lineTo(c * r1 + px * w * 1.6, si * r1 + py * w * 1.6); h.lineTo(c * r1 - px * w * 1.6, si * r1 - py * w * 1.6); h.lineTo(c * r0 - px * w, si * r0 - py * w); h.closePath(); s.holes.push(h); }
    const core = new THREE.ExtrudeGeometry(s, { depth: 2.1, bevelEnabled: false, curveSegments: 48 }); core.rotateX(-Math.PI / 2); core.translate(0, -1.05, 0);
    // finned frame: a ring with 28 fins, extruded, a quarter cut away
    const f = new THREE.Shape(), N = 28 * 8;
    for (let i = 0; i <= N; i++) { const a = (i / N) * Math.PI * 1.5 + 0.0, fin = Math.max(0, Math.cos(((i % 8) / 8) * Math.PI * 2)) ** 6, r = 1.02 + 0.14 * fin; const x = Math.cos(a) * r, y = Math.sin(a) * r; i ? f.lineTo(x, y) : f.moveTo(x, y); }
    for (let i = N; i >= 0; i--) { const a = (i / N) * Math.PI * 1.5; f.lineTo(Math.cos(a) * 0.965, Math.sin(a) * 0.965); }
    const frame = new THREE.ExtrudeGeometry(f, { depth: 2.4, bevelEnabled: false, curveSegments: 6 }); frame.rotateX(-Math.PI / 2); frame.translate(0, -1.2, 0);
    // end windings: copper bundle loops spanning 5 slots, at both ends
    const loops: THREE.BufferGeometry[] = [];
    for (let k = 0; k < SLOTS; k += 2) for (const sgn of [-1, 1]) {
      const a0 = (k / SLOTS) * Math.PI * 2, a1 = ((k + 5) / SLOTS) * Math.PI * 2, pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 16; i++) { const u = i / 16, a = a0 + (a1 - a0) * u, r = 0.76 - 0.06 * Math.sin(u * Math.PI); pts.push(new THREE.Vector3(Math.cos(a) * r, sgn * (1.05 + 0.32 * Math.sin(u * Math.PI)), Math.sin(a) * r)); }
      loops.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, 0.05, 10, false));
    }
    return { core, frame, loops };
  }, []);
  return <group>
    <mesh geometry={g.core} material={m.lam} castShadow receiveShadow />
    {Array.from({ length: 21 }, (_, k) => <mesh key={k} material={m.groove} position={[0, -1.0 + k * 0.1, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.961, 0.0035, 4, 96]} /></mesh>)}
    {Array.from({ length: SLOTS }, (_, k) => { const a = (k / SLOTS) * Math.PI * 2; return <mesh key={k} material={m.copper} position={[Math.cos(a) * 0.755, 0, Math.sin(a) * 0.755]} rotation={[0, -a, 0]}><boxGeometry args={[0.15, 2.12, 0.06]} /></mesh>; })}
    {g.loops.map((l, k) => <mesh key={k} geometry={l} material={m.copper} castShadow />)}
    <mesh geometry={g.frame} material={m.paintCut} rotation={[0, cut ? -0.15 : 0, 0]} castShadow receiveShadow />
    {/* nameplate + terminal box (screws, cable gland) on the frame */}
    <mesh material={m.plate} position={[-0.52, 0.1, -1.0]} rotation={[0, Math.PI + 0.48, 0]}><boxGeometry args={[0.7, 0.36, 0.02]} /></mesh>
    <group position={[0.0, 0.55, -1.22]}>
      <mesh material={m.paint} castShadow><boxGeometry args={[0.62, 0.5, 0.26]} /></mesh>
      {[[-0.24, 0.19], [0.24, 0.19], [-0.24, -0.19], [0.24, -0.19]].map(([x, y]) => <mesh key={`${x}${y}`} material={m.zinc} position={[x, y, -0.135]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.035, 0.035, 0.03, 12]} /></mesh>)}
      <mesh material={m.rubber} position={[0.0, -0.3, 0]}><cylinderGeometry args={[0.07, 0.08, 0.14, 16]} /></mesh>
    </group>
  </group>;
};

// ---------- closed impeller: back plate, 6 curved vanes, front shroud with the eye; half the shroud cut away ----------
export const ClosedImpeller: React.FC<{ m: Mats }> = ({ m }) => {
  const g = useMemo(() => {
    const vanes: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 6; i++) {
      const a0 = (i / 6) * Math.PI * 2, s = new THREE.Shape(), pts: THREE.Vector2[] = [];
      for (let k = 0; k <= 16; k++) { const u = k / 16, r = 0.26 + 0.48 * u, a = a0 + 1.15 * u; pts.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r)); }
      s.moveTo(pts[0].x, pts[0].y); pts.forEach((p) => s.lineTo(p.x, p.y));
      [...pts].reverse().forEach((p, k) => { const th = 0.035 * (0.6 + 0.4 * Math.sin((1 - k / 16) * Math.PI)), n = new THREE.Vector2(-p.y, p.x).normalize(); s.lineTo(p.x + n.x * th, p.y + n.y * th); });
      const v = new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 1 }); v.rotateX(-Math.PI / 2); vanes.push(v);
    }
    const back = new THREE.CylinderGeometry(0.76, 0.78, 0.045, 72); back.translate(0, -0.02, 0);
    const shroud = new THREE.RingGeometry(0.3, 0.76, 72, 1, 0, Math.PI); shroud.rotateX(-Math.PI / 2); shroud.translate(0, 0.21, 0);
    const eye = new THREE.CylinderGeometry(0.3, 0.32, 0.12, 48, 1, true, 0, Math.PI); eye.translate(0, 0.27, 0);
    const hub = new THREE.CylinderGeometry(0.16, 0.2, 0.26, 32); hub.translate(0, 0.1, 0);
    return { vanes, back, shroud, eye, hub };
  }, []);
  return <group>
    <mesh geometry={g.back} material={m.brass} castShadow receiveShadow />
    {g.vanes.map((v, k) => <mesh key={k} geometry={v} material={m.brass} castShadow />)}
    <mesh geometry={g.shroud} material={m.brass} castShadow><meshStandardMaterial color="#D4A24C" roughness={0.26} metalness={0.92} side={THREE.DoubleSide} /></mesh>
    <mesh geometry={g.eye} material={m.brass}><meshStandardMaterial color="#D4A24C" roughness={0.26} metalness={0.92} side={THREE.DoubleSide} /></mesh>
    <mesh geometry={g.hub} material={m.brass} />
    <mesh material={m.zinc} position={[0, 0.27, 0]}><cylinderGeometry args={[0.1, 0.1, 0.07, 6]} /></mesh>
  </group>;
};
