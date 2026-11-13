// "How does a water motor work?" (kathavitu) - LOOK FRAMES (style test, 4 frames). Metres throughout.
// 1 home: sump at the gate, blue monoblock motor on its plinth, PVC pipe up the wall to the black rooftop tank.
// 2 x-ray motor: glass casing, copper stator coils, the rotor, the rotating magnetic field as glowing arcs.
// 3 pump cutaway: the volute opened, the brass impeller, water flung off the blades (streaks: speed; colour: pressure).
// 4 borewell: the ground cut open, the bore, the submersible with its stacked impellers pushing water up.
import React, { useMemo } from "react";
import * as THREE from "three";
import { rnd } from "../../steel/src/kit";
import { KalLight } from "../../kaleshwaram/src/env";
import { DowLook, SceneProps } from "../../dowleswaram/src/kit";
import { ShapeWater } from "../../dowleswaram/src/scenes/site/common";
import { HomeScene } from "./Home";

const std = (color: string, roughness = 0.6, metalness = 0, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
export const MotorMats = {
  paint: std("#2F5FA0", 0.42, 0.25), paintDark: std("#244C82", 0.5, 0.2), iron: std("#4A4E54", 0.55, 0.6), brass: std("#C8963E", 0.32, 0.85),
  copper: std("#C8743A", 0.3, 0.9), steel: std("#B9BEC4", 0.28, 0.85), lam: std("#3C4046", 0.5, 0.6), lamGlass: new THREE.MeshStandardMaterial({ color: "#58606A", roughness: 0.4, metalness: 0.5, transparent: true, opacity: 0.28, depthWrite: false }), pvc: std("#E4E2DC", 0.45), pvcDark: std("#9A9890", 0.5),
  concrete: std("#B9B2A6", 0.95), plaster: std("#D9C7A8", 0.95), floor: std("#A9A091", 0.92), tank: std("#1C1E21", 0.55), cable: std("#202224", 0.6),
  glass: new THREE.MeshPhysicalMaterial({ color: "#BFD4E6", roughness: 0.12, metalness: 0, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }),
  edge: new THREE.MeshBasicMaterial({ color: "#9FC4E8", transparent: true, opacity: 0.55 }),
  field: new THREE.MeshBasicMaterial({ color: "#7AD4FF", transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false }),
  water: new THREE.MeshStandardMaterial({ color: "#3E8FC8", roughness: 0.15, transparent: true, opacity: 0.45, depthWrite: false }),
};
// a dark studio backdrop (frames 2-4)
const Studio: React.FC<{ c?: string }> = ({ c = "#14171C" }) => <mesh><sphereGeometry args={[60, 32, 16]} /><meshBasicMaterial color={c} side={THREE.BackSide} /></mesh>;
// a pipe between points (straight runs)
export const Pipe: React.FC<{ a: [number, number, number]; b: [number, number, number]; r: number; m: THREE.Material }> = ({ a, b, r, m }) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  return <mesh material={m} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={q} castShadow receiveShadow><cylinderGeometry args={[r, r, L, 20]} /></mesh>;
};

// ---------- the pump parts (shared) ----------
// impeller: back disc + n backward-curved vanes (each a thin extruded arc), brass
export const impellerParts = (R = 0.07, n = 6, h = 0.022) => impellerGeo(R, n, h);
function impellerGeo(R = 0.07, n = 6, h = 0.022) {
  const parts: THREE.BufferGeometry[] = [];
  const disc = new THREE.CylinderGeometry(R, R, 0.006, 48); disc.rotateX(Math.PI / 2); disc.translate(0, 0, -h / 2 - 0.003); parts.push(disc);
  const hub = new THREE.CylinderGeometry(R * 0.22, R * 0.26, h, 24); hub.rotateX(Math.PI / 2); parts.push(hub);
  for (let i = 0; i < n; i++) {
    const s = new THREE.Shape(), a0 = (i / n) * Math.PI * 2, pts: THREE.Vector2[] = [];
    for (let k = 0; k <= 12; k++) { const u = k / 12, r = R * (0.28 + 0.7 * u), a = a0 + 1.1 * u; pts.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r)); }
    const th = 0.0045; s.moveTo(pts[0].x, pts[0].y); pts.forEach((p) => s.lineTo(p.x, p.y));
    [...pts].reverse().forEach((p, k) => { const nx = -p.y / p.length(), ny = p.x / p.length(); s.lineTo(p.x + nx * th * (k ? 1 : 1), p.y + ny * th); });
    const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }); g.translate(0, 0, -h / 2); parts.push(g);
  }
  return parts;
}
// volute: spiral casing outline (r grows with angle) + tangential outlet, extruded; open (cut) = no front cover
export const voluteOutline = (r0 = 0.085, grow = 0.045) => voluteShape(r0, grow);
function voluteShape(r0 = 0.085, grow = 0.045) {
  const s = new THREE.Shape(), N = 64;
  for (let k = 0; k <= N; k++) { const a = (k / N) * Math.PI * 2, r = r0 + grow * (k / N); const p = new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r); k ? s.lineTo(p.x, p.y) : s.moveTo(p.x, p.y); }
  s.lineTo(r0 + grow + 0.03, 0.0); s.lineTo(r0 + grow + 0.03, 0.12); s.lineTo(r0 + 0.005, 0.12); s.lineTo(r0, 0);   // the outlet throat going up
  const hole = new THREE.Path(); for (let k = 0; k <= N; k++) { const a = (k / N) * Math.PI * 2, r = r0 - 0.008 + grow * 0.92 * (k / N); const p = new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r); k ? hole.lineTo(p.x, p.y) : hole.moveTo(p.x, p.y); }
  s.holes.push(hole); return s;
}
const Impeller: React.FC<{ t: number; rpm?: number; scale?: number }> = ({ t, rpm = 2880, scale = 1 }) => {
  const g = useMemo(() => impellerGeo(), []);
  return <group rotation={[0, 0, -(t * rpm / 60) * Math.PI * 2 * 0.004]} scale={scale}>{g.map((x, i) => <mesh key={i} geometry={x} material={MotorMats.brass} castShadow />)}</group>;   // shown slowed (x0.004) so the vanes read
};
// the monoblock: finned motor body + fan cover + the pump on the front end (closed), on a plinth
export const Monoblock: React.FC<{ p: [number, number, number]; ry?: number; open?: boolean }> = ({ p, ry = 0, open = false }) => {
  const vol = useMemo(() => { const g = new THREE.ExtrudeGeometry(voluteShape(), { depth: 0.06, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2 }); return g; }, []);
  return (
    <group position={p} rotation={[0, ry, 0]}>
      {/* motor body along -z, fins, fan cover */}
      <mesh material={MotorMats.paint} position={[0, 0, -0.2]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow><cylinderGeometry args={[0.105, 0.105, 0.3, 40]} /></mesh>
      {Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return <mesh key={i} material={MotorMats.paint} position={[Math.cos(a) * 0.112, Math.sin(a) * 0.112, -0.2]} rotation={[0, 0, a]} castShadow><boxGeometry args={[0.022, 0.006, 0.28]} /></mesh>; })}
      <mesh material={MotorMats.paintDark} position={[0, 0, -0.37]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.1, 0.1, 0.05, 32]} /></mesh>
      <mesh material={MotorMats.paintDark} position={[0, -0.075, -0.2]} castShadow><boxGeometry args={[0.2, 0.05, 0.26]} /></mesh>
      {/* terminal box + cable */}
      <mesh material={MotorMats.paintDark} position={[0, 0.13, -0.18]} castShadow><boxGeometry args={[0.08, 0.04, 0.1]} /></mesh>
      {/* pump end: volute casing (closed front unless open) */}
      <group position={[0, 0, -0.03]}><mesh geometry={vol} material={MotorMats.paint} castShadow receiveShadow /></group>
      {!open ? <mesh material={MotorMats.paint} position={[0, 0, 0.034]} castShadow><cylinderGeometry args={[0.135, 0.135, 0.012, 40]} /></mesh> : null}
      {/* suction inlet (front, axial) */}
      <mesh material={MotorMats.iron} position={[0, 0, 0.07]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.03, 0.034, 0.08, 24]} /></mesh>
    </group>
  );
};

// ---------- 1. the home ----------
export const HomeSceneOld: React.FC<SceneProps> = ({ ka, t }) => {
  return (
    <>
      <KalLight a={ka} at={[0, 0, 0, 0.5, 1.5, 0]} az={2.4} span={10} sun={3.6} exposure={0.66} minEl={0.4} env={0.5} />
      {/* ground: yard floor */}
      <mesh material={MotorMats.floor} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow><planeGeometry args={[40, 40]} /></mesh>
      {/* the house wall + roof slab with parapet */}
      <mesh material={MotorMats.plaster} position={[0.8, 1.6, -1.2]} castShadow receiveShadow><boxGeometry args={[6, 3.2, 0.25]} /></mesh>
      <mesh material={MotorMats.plaster} position={[0.8, 3.28, -2.6]} castShadow receiveShadow><boxGeometry args={[6.2, 0.18, 3.0]} /></mesh>
      <mesh material={MotorMats.plaster} position={[0.8, 3.55, -1.15]} castShadow><boxGeometry args={[6.2, 0.4, 0.15]} /></mesh>
      {/* window */}
      <mesh material={MotorMats.tank} position={[2.3, 1.7, -1.06]}><boxGeometry args={[0.9, 1.0, 0.04]} /></mesh>
      {/* the rooftop tank (black, ribbed) on its stand */}
      <mesh material={MotorMats.tank} position={[-0.6, 4.4, -1.9]} castShadow><cylinderGeometry args={[0.55, 0.6, 1.15, 40]} /></mesh>
      {Array.from({ length: 4 }, (_, i) => <mesh key={i} material={MotorMats.tank} position={[-0.6, 3.95 + i * 0.28, -1.9]}><torusGeometry args={[0.6, 0.018, 8, 40]} /></mesh>)}
      <mesh material={MotorMats.tank} position={[-0.6, 5.02, -1.9]}><cylinderGeometry args={[0.2, 0.2, 0.08, 24]} /></mesh>
      {/* the sump: concrete box in the ground, lid half open, water inside */}
      <mesh material={MotorMats.concrete} position={[-1.6, 0.06, 0.6]} castShadow receiveShadow><boxGeometry args={[1.3, 0.12, 1.1]} /></mesh>
      <mesh material={MotorMats.concrete} position={[-1.6, 0.14, 0.85]} rotation={[-0.9, 0, 0]} castShadow><boxGeometry args={[0.7, 0.04, 0.5]} /></mesh>
      <ShapeWater a={ka} y={0.04} outline={[[-2.05, 0.25], [-1.15, 0.25], [-1.15, 0.95], [-2.05, 0.95]]} t={t} color="#4E7C8A" distortion={0.4} size={0.4} speed={0.2} env={0.8} rough={0.2} />
      {/* the motor on its plinth, beside the sump */}
      <mesh material={MotorMats.concrete} position={[-0.3, 0.12, 0.7]} castShadow receiveShadow><boxGeometry args={[0.6, 0.24, 0.5]} /></mesh>
      <Monoblock p={[-0.3, 0.36, 0.76]} ry={-Math.PI / 2} />
      {/* suction pipe: from the pump's inlet, across and down into the sump */}
      <Pipe a={[-0.4, 0.36, 0.76]} b={[-1.45, 0.36, 0.76]} r={0.03} m={MotorMats.pvc} />
      <Pipe a={[-1.45, 0.36, 0.76]} b={[-1.45, -0.6, 0.76]} r={0.03} m={MotorMats.pvc} />
      {/* delivery pipe: up from the volute outlet, to the wall, up the wall to the tank */}
      <Pipe a={[-0.3, 0.5, 0.79]} b={[-0.3, 0.9, 0.79]} r={0.022} m={MotorMats.pvc} />
      <Pipe a={[-0.3, 0.9, 0.79]} b={[-0.3, 0.9, -1.0]} r={0.022} m={MotorMats.pvc} />
      <Pipe a={[-0.3, 0.9, -1.0]} b={[-0.3, 3.7, -1.0]} r={0.022} m={MotorMats.pvc} />
      <Pipe a={[-0.3, 3.7, -1.0]} b={[-0.3, 3.7, -1.9]} r={0.022} m={MotorMats.pvc} />
      <Pipe a={[-0.3, 3.7, -1.9]} b={[-0.45, 4.98, -1.9]} r={0.022} m={MotorMats.pvc} />
      {/* the switch on the wall + cable to the motor */}
      <mesh material={MotorMats.pvc} position={[0.7, 1.3, -1.06]}><boxGeometry args={[0.18, 0.24, 0.04]} /></mesh>
      <Pipe a={[0.7, 1.18, -1.05]} b={[-0.2, 0.5, 0.6]} r={0.007} m={MotorMats.cable} />
    </>
  );
};

// ---------- 2. the x-ray motor ----------
export const XrayScene: React.FC<SceneProps> = ({ ka, t }) => {
  const coils = 12, rpmAngle = (t * 2880 / 60) * Math.PI * 2 * 0.004;
  const fieldArcs = useMemo(() => Array.from({ length: 4 }, (_, k) => {
    const pts: THREE.Vector3[] = []; for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 0.9 - 0.45 * Math.PI, r = 0.072 + 0.02 * Math.sin((i / 40) * Math.PI); pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, (k - 1.5) * 0.06)); }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.0035, 6, false);
  }), []);
  const fieldRot = t * 1.6;
  return (
    <>
      <KalLight a={ka} at={[0, 0, 0, 0, 0, -2]} az={2.0} span={8} sun={2.6} exposure={0.62} minEl={0.5} env={0.7} sky={0} />
      <Studio />
      <directionalLight position={[-6, 3, -8]} intensity={2.2} color="#7FB8FF" />
      <group scale={10} rotation={[0, -0.55, 0]}>
        {/* the glass casing (motor body) + its edge rings */}
        <mesh material={MotorMats.paint} position={[0, 0, -0.2]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.118, 0.118, 0.3, 48, 1, true, -Math.PI * 0.5, Math.PI]} /></mesh>
        <mesh material={MotorMats.glass} position={[0, 0, -0.2]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.118, 0.118, 0.3, 48, 1, true, Math.PI * 0.5, Math.PI]} /></mesh>
        {[-0.05, -0.35].map((z) => <mesh key={z} material={MotorMats.edge} position={[0, 0, z]}><torusGeometry args={[0.115, 0.0016, 6, 64]} /></mesh>)}
        {/* stator core (laminations) */}
        {Array.from({ length: 18 }, (_, i) => <mesh key={i} material={MotorMats.lamGlass} position={[0, 0, -0.08 - i * 0.012]}><torusGeometry args={[0.094, 0.01, 6, 48]} /></mesh>)}
        {/* copper coils (end turns) at both ends of the stator */}
        {Array.from({ length: coils }, (_, i) => { const a = (i / coils) * Math.PI * 2; return [-0.07, -0.3].map((z) => <mesh key={`${i}${z}`} material={MotorMats.copper} position={[Math.cos(a) * 0.082, Math.sin(a) * 0.082, z]} rotation={[0, 0, a]} castShadow><torusGeometry args={[0.018, 0.006, 8, 20]} /></mesh>); })}
        {/* rotor + shaft, spinning */}
        <group rotation={[0, 0, rpmAngle]}>
          <mesh material={MotorMats.steel} position={[0, 0, -0.19]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.062, 0.062, 0.2, 40]} /></mesh>
          {Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * Math.PI * 2; return <mesh key={i} material={MotorMats.lam} position={[Math.cos(a) * 0.063, Math.sin(a) * 0.063, -0.19]} rotation={[0.18, 0, a]}><boxGeometry args={[0.004, 0.006, 0.2]} /></mesh>; })}
          <mesh material={MotorMats.steel} position={[0, 0, -0.16]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.012, 0.012, 0.46, 20]} /></mesh>
        </group>
        {/* the rotating magnetic field: glowing arcs turning around the rotor */}
        <group position={[0, 0, -0.19]} rotation={[0, 0, fieldRot]}>{fieldArcs.map((g, i) => <mesh key={i} geometry={g} material={MotorMats.field} />)}<group rotation={[0, 0, Math.PI]}>{fieldArcs.map((g, i) => <mesh key={i} geometry={g} material={MotorMats.field} />)}</group></group>
      </group>
    </>
  );
};

// ---------- 3. the pump cutaway ----------
export const PumpScene: React.FC<SceneProps> = ({ ka, t }) => {
  const vol = useMemo(() => new THREE.ExtrudeGeometry(voluteShape(), { depth: 0.05, bevelEnabled: false }), []);
  // water streaks: from the eye out along the vanes (speeding up), then round the volute and up the outlet
  const streaks = useMemo(() => {
    const R = rnd(5), out: { g: THREE.TubeGeometry; c: THREE.Color }[] = [];
    for (let k = 0; k < 26; k++) {
      const a0 = R() * Math.PI * 2, pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 30; i++) { const u = i / 30, r = 0.02 + 0.075 * u + 0.02 * Math.max(0, u - 0.8) * 5, a = a0 + 1.6 * u + 2.2 * Math.max(0, u - 0.7); pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0.012 + (R() - 0.5) * 0.012)); }
      out.push({ g: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.0018, 5, false), c: new THREE.Color().setHSL(0.56 - 0.04 * R(), 0.75, 0.62 - 0.22 * R()) });
    }
    return out;
  }, []);
  const ph = (t * 0.6) % 1;
  return (
    <>
      <KalLight a={ka} at={[0, 0, 0, 0, 0, 0]} az={2.2} span={6} sun={2.4} exposure={0.6} minEl={0.5} env={0.7} sky={0} />
      <Studio />
      <directionalLight position={[-5, 2, 4]} intensity={1.6} color="#7FB8FF" />
      <group scale={10} rotation={[-0.25, 0.35, 0]}>
        {/* the casing, opened (back half only, painted blue outside, raw iron inside) */}
        <mesh geometry={vol} material={MotorMats.paint} position={[0, 0, -0.04]} castShadow receiveShadow />
        <mesh material={MotorMats.iron} position={[0, 0, -0.042]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.13, 0.13, 0.004, 48]} /></mesh>
        {/* the brass impeller spinning */}
        <Impeller t={t} />
        {/* the water: streaks (speed) brightening outward; a dashed glow travels along them */}
        {streaks.map(({ g, c }, i) => <mesh key={i} geometry={g}><meshBasicMaterial color={c} transparent opacity={0.35 + 0.35 * Math.sin((ph + i * 0.07) * Math.PI * 2) ** 2} depthWrite={false} /></mesh>)}
        {/* the eye: water arriving from the suction pipe (axial) */}
        <mesh material={MotorMats.edge} position={[0, 0, 0.03]}><torusGeometry args={[0.032, 0.0015, 6, 40]} /></mesh>
        {/* the outlet: water leaving upward */}
        <mesh material={MotorMats.water} position={[0.115, 0.07, -0.015]}><boxGeometry args={[0.035, 0.12, 0.045]} /></mesh>
      </group>
    </>
  );
};

// ---------- 4. the borewell ----------
export const BoreScene: React.FC<SceneProps> = ({ ka, t }) => {
  const layers: [number, number, string][] = [[0, -2.2, "#8A6A48"], [-2.2, -7, "#B08A5E"], [-7, -14, "#A89878"], [-14, -26, "#7E7A72"], [-26, -60, "#5C5A58"]];
  const flow = (t * 0.8) % 1;
  return (
    <>
      <KalLight a={ka} at={[0, -48, 0, 0, -50, 0]} az={2.3} span={12} sun={2.8} exposure={0.7} minEl={0.45} env={0.6} sky={0} />
      <Studio c="#101318" />
      <pointLight position={[3, -20, 6]} intensity={40} color="#9FC8FF" distance={40} />
      {/* the ground cut open: a block of strata behind the bore (the cut face), the bore in front of it */}
      {layers.map(([a, b, c], i) => <mesh key={i} position={[0, (a + b) / 2, -1.2]} receiveShadow><boxGeometry args={[8, a - b, 2]} /><meshStandardMaterial color={c} roughness={1} /></mesh>)}
      {layers.map(([a, b], i) => <mesh key={`l${i}`} position={[0, b, -0.19]}><boxGeometry args={[8, 0.03, 0.02]} /><meshBasicMaterial color="#2A2420" /></mesh>)}
      <mesh position={[0, -27, -0.15]}><cylinderGeometry args={[0.16, 0.16, 56, 24, 1, true, Math.PI * 0.5, Math.PI]} /><meshStandardMaterial color="#2A2622" roughness={1} side={THREE.BackSide} /></mesh>
      {/* water in the rock below the water table */}
      <mesh material={MotorMats.water} position={[0, -40, -0.1]}><boxGeometry args={[0.3, 40, 0.12]} /></mesh>
      {/* the casing pipe + riser pipe down the bore, the submersible at the bottom */}
      <Pipe a={[0, 0.3, 0]} b={[0, -48, 0]} r={0.032} m={MotorMats.pvc} />
      <group position={[0, -52, 0]}>
        <mesh material={MotorMats.steel} position={[0, -0.6, 0]} castShadow><cylinderGeometry args={[0.05, 0.05, 1.2, 32]} /></mesh>
        <mesh material={MotorMats.steel} position={[0, 0.02, 0]}><cylinderGeometry args={[0.035, 0.05, 0.05, 32]} /></mesh>
        <mesh material={MotorMats.glass} position={[0, 0.55, 0]}><cylinderGeometry args={[0.05, 0.05, 1.0, 32, 1, true]} /></mesh>
        <mesh material={MotorMats.steel} position={[0, 0.55, 0]}><cylinderGeometry args={[0.006, 0.006, 1.0, 12]} /></mesh>
        {Array.from({ length: 9 }, (_, i) => <group key={i} position={[0, 0.12 + i * 0.105, 0]} rotation={[0, t * 3 + i * 0.7, 0]}>
          <mesh material={MotorMats.brass} castShadow><cylinderGeometry args={[0.042, 0.042, 0.012, 32]} /></mesh>
          {Array.from({ length: 6 }, (_, k) => <mesh key={k} material={MotorMats.brass} position={[Math.cos(k) * 0.025, 0.014, Math.sin(k) * 0.025]} rotation={[0, -k + 0.6, 0]}><boxGeometry args={[0.03, 0.016, 0.003]} /></mesh>)}
        </group>)}
      </group>
      {/* water rising in the riser: bright dashes moving up */}
      {Array.from({ length: 30 }, (_, i) => { const y = -50 + ((i / 30 + flow) % 1) * 50; return <mesh key={i} material={MotorMats.field} position={[0, y, 0.035]}><boxGeometry args={[0.012, 0.7, 0.012]} /></mesh>; })}
    </>
  );
};

export const MOTOR_LOOKS: DowLook[] = [
  { id: "m-home", Scene: HomeScene, cam: [2.2, 1.2, 5.1, -1.05, 2.0, -0.8, 50, 0.01], t: 3, sky: "cloud", haze: [12, 60], hazeColor: "#E6CBA4", glow: 0.12, label: "Water motor",
    tags: [{ t: "Sump", at: [-1.6, 0.1, 0.6], dy: 160 }, { t: "Motor", at: [-0.3, 0.45, 0.76], dy: 200, dx: 120 }, { t: "Tank", at: [-0.6, 4.6, -1.9], dy: -150 }],
    cap: <>Motor ki mundhu <span style={{ color: "#FF7A1A" }}>neellu enduku</span> posthaam?</> },
  { id: "m-xray", Scene: XrayScene, cam: [3.0, 1.2, 1.2, 0, 0, -1.9, 40, 0.015], t: 3, glow: 0.6, label: "Inside the motor",
    tags: [{ t: "Copper coils", at: [0.5, 0.6, -0.7], dy: -180 }, { t: "Rotor spins", at: [0, -0.3, -1.9], dy: 190 }, { t: "Rotating magnetic field", at: [0, 0.8, -1.9], k: "note", dy: -110 }],
    cap: <>Thirige <span style={{ color: "#FF7A1A" }}>ayaskaantha kshethram</span></> },
  { id: "m-pump", Scene: PumpScene, cam: [0.9, 0.8, 3.4, 0.1, 0.15, 0, 40, 0.015], t: 3, glow: 0.55, label: "The impeller",
    tags: [{ t: "Water flung outward", at: [0.7, 0.5, 0.1], dy: -200 }, { t: "Impeller", at: [0, -0.3, 0.1], dy: 200 }, { t: "Volute: speed to pressure", at: [1.1, 0.8, -0.2], k: "note", dy: -130 }],
    cap: <>Neellani <span style={{ color: "#FF7A1A" }}>bayatiki visirestundhi</span></> },
  { id: "m-bore", Scene: BoreScene, cam: [0.55, -50.9, 0.95, 0, -51.25, -0.05, 42, 0.0], t: 3, glow: 0.5, label: "Borewell - 300 ft deep",
    tags: [{ t: "Motor (below)", at: [0, -52.3, 0.05], dy: 170 }, { t: "Stacked impellers", at: [0.04, -51.2, 0.05], dx: 80, dy: -170 }, { t: "each one adds pressure", at: [0.04, -51.2, 0.05], k: "note", dx: 80, dy: -105 }],
    cap: <>Motore <span style={{ color: "#FF7A1A" }}>neellaloki digudhundhi</span></> },
];
