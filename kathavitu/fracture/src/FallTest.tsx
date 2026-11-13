// Fracture film - the 12-second test (Zack D. Films style, no Blender):
// he walks along a tiled walkway -> slips at a puddle -> slow motion as he lands on his outstretched hand -> time almost
// stops: the skin turns X-ray, the radius, ulna and hand bones show, the radius snaps near the wrist (jagged break,
// chips, labels) -> he lies on the floor wincing.
// Body: Rocketbox walk + Mixamo trip (retargeted); face: the facial bone rig; bones: built here, riding on the rig.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { createPortal, useFrame, useThree } from "@react-three/fiber";
import { KalLight } from "../../kaleshwaram/src/env";
import { DowLook, SceneProps } from "../../dowleswaram/src/kit";
import { DowScene } from "../../dowleswaram/src/Look";
import { XRAY, poseMan, useMan } from "./Character";

const CLIPS = { walk: "fracture/m_walk_neutral_01.glb" };
const MX = { trip: "fracture/xbot-trip_fall.glb" };
export const FALL_SECONDS = 12, FALL_FPS = 40;
// the trip clip's hip travel (x, z) in metres by clip time, read from the Mixamo file and scaled to our man (x 0.88)
const TRAVEL: [number, number, number][] = [[0, 0, 0.02], [0.25, -0.05, 0.42], [0.5, -0.11, 0.86], [0.75, -0.17, 1.28], [1.0, -0.26, 1.72], [1.13, -0.31, 2.17], [1.25, -0.34, 2.51], [1.5, -0.44, 2.77], [1.75, -0.59, 2.82], [2.08, -0.59, 2.81]];
const travel = (ct: number): [number, number] => {
  let i = 0; while (i < TRAVEL.length - 2 && TRAVEL[i + 1][0] < ct) i++;
  const [a, ax, az] = TRAVEL[i], [b, bx, bz] = TRAVEL[i + 1], k = Math.max(0, Math.min(1, (ct - a) / (b - a)));
  return [0.88 * (ax + (bx - ax) * k), 0.88 * (az + (bz - az) * k)];
};
const sm = (x: number) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };
const WALK_END = 2.4, WALK_SPEED = 1.35, Z0 = -6;
// scene time -> trip clip time: normal speed, slow motion into the impact, time almost stops for the X-ray, then the fall ends
const TT: [number, number][] = [[2.4, 0.3], [2.55, 0.36], [3.35, 0.52], [3.75, 1.0], [4.55, 1.2], [6.75, 1.27], [7.55, 2.07]];
const SLIP_T = 2.64, SLIP_CT = 0.378;               // the foot lands in the puddle (scene time, trip-clip time)
const tripTime = (T: number) => {
  if (T <= TT[0][0]) return TT[0][1];
  for (let i = 0; i < TT.length - 1; i++) if (T <= TT[i + 1][0]) return TT[i][1] + ((TT[i + 1][1] - TT[i][1]) * (T - TT[i][0])) / (TT[i + 1][0] - TT[i][0]);
  return 2.07;   // hold the last pose (never wrap back to the start)
};
const HIT = 1.2, CRACK_T = 4.6;                   // clip time the hand meets the floor; scene time the bone snaps
const xray = (T: number) => sm((T - 4.1) / 0.35) * (1 - sm((T - 6.85) / 0.6));
const crack = (T: number) => sm((T - CRACK_T) / 0.08);

// ---------- bone shapes ----------
const UP = new THREE.Vector3(0, 1, 0);
// a bone turned from a profile [y, radius]; open ends can be jagged (a break); a gentle bow along its length
const boneG = (pts: [number, number][], o: { jagTop?: number; jagBot?: number; bow?: number; L?: number; flat?: number } = {}) => {
  const g = new THREE.LatheGeometry(pts.map(([y, rr]) => new THREE.Vector2(Math.max(rr, 1e-5), y)), 20);
  const p = g.attributes.position as THREE.BufferAttribute, y0 = pts[0][0], y1 = pts[pts.length - 1][0];
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const a = Math.atan2(z, x), jag = Math.sin(a * 3 + 0.7) + 0.6 * Math.sin(a * 7 + 2.1);
    if (o.jagTop && Math.abs(y - y1) < 1e-6) y += o.jagTop * jag;
    if (o.jagBot && Math.abs(y - y0) < 1e-6) y += o.jagBot * jag;
    if (o.flat) z *= o.flat;
    if (o.bow && o.L) x += o.bow * Math.sin((Math.PI * Math.max(0, Math.min(o.L, y))) / o.L);
    p.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals(); return g;
};
// a finger bone of length 1 and radius 1 (scaled per bone): flared at both ends
const PHAL = boneG([[0, 0], [0.02, 1.25], [0.1, 0.95], [0.25, 0.75], [0.8, 0.72], [0.93, 1.1], [0.985, 1.0], [1, 0]]);
const BLOB = new THREE.SphereGeometry(1, 14, 10);
const CHIP = new THREE.TetrahedronGeometry(1, 0);
const Stick: React.FC<{ a: THREE.Vector3; b: THREE.Vector3; r: number; mat: THREE.Material; reg: (m: THREE.Mesh | null) => void }> = ({ a, b, r, mat, reg }) => {
  const d = b.clone().sub(a), L = Math.max(1e-4, d.length()), q = new THREE.Quaternion().setFromUnitVectors(UP, d.normalize());
  return <mesh ref={reg} geometry={PHAL} material={mat} position={a} quaternion={q} scale={[r, L, r]} />;
};

// radius + ulna, built in the forearm bone's own space (elbow at the origin, the wrist at `len`)
const CUT = 0.8;                                    // the radius breaks near the wrist (the classic fall-on-the-hand break)
const ForearmBones: React.FC<{ len: THREE.Vector3; crackK: number; T: number; mat: THREE.Material; glow: THREE.Material; reg: (m: THREE.Mesh | null) => void }> = ({ len, crackK, T, mat, glow, reg }) => {
  const L = len.length(), q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(UP, len.clone().normalize()), [len]);
  const G = useMemo(() => ({
    ulna: boneG([[-0.07, 0], [-0.062, 0.010], [-0.03, 0.013], [0.0, 0.0135], [0.05, 0.0105], [0.2, 0.0078], [0.7, 0.006], [0.94, 0.0054], [0.975, 0.0078], [0.995, 0.006], [1.0, 0]].map(([y, rr]) => [y * L, rr] as [number, number]), { bow: -0.004, L }),
    radA: boneG([[0, 0], [0.006, 0.0105], [0.03, 0.0115], [0.06, 0.0078], [0.13, 0.0082], [0.5, 0.0074], [0.72, 0.0088], [CUT, 0.0102]].map(([y, rr]) => [y * L, rr] as [number, number]), { jagTop: 0.0035, bow: 0.005, L }),
    radB: boneG([[0, 0.0102], [0.08, 0.0135], [0.16, 0.0168], [0.19, 0.015], [0.2, 0]].map(([y, rr]) => [y * L, rr] as [number, number]), { jagBot: 0.0035, flat: 0.72 }),
  }), [L]);
  const pulse = 0.55 + 0.3 * Math.sin(T * 9);
  return <group quaternion={q}>
    <mesh ref={reg} geometry={G.ulna} material={mat} position={[0.014, 0, 0]} />
    <mesh ref={reg} geometry={G.radA} material={mat} position={[-0.014, 0, 0]} />
    {/* the wrist end: when it snaps it is pushed back and tilts (as a real Colles' fracture does) */}
    <group position={[-0.014 + 0.006 * crackK, L * CUT - 0.005 * crackK, 0.012 * crackK]} rotation={[0.42 * crackK, 0, -0.14 * crackK]}>
      <mesh ref={reg} geometry={G.radB} material={mat} />
    </group>
    {/* the break glowing */}
    {crackK > 0.01 ? <mesh ref={reg} geometry={BLOB} material={glow} position={[-0.014, L * CUT, 0.002]} scale={[0.016 * (0.8 + pulse * 0.5) * crackK, 0.006 * crackK, 0.014 * crackK]} /> : null}
  </group>;
};

// ---------- the walkway: tiled floor, a low parapet with columns, a puddle and a wet-floor sign ----------
const tileTex = () => {
  const c = document.createElement("canvas"); c.width = c.height = 512; const x = c.getContext("2d")!;
  x.fillStyle = "#8F8A82"; x.fillRect(0, 0, 512, 512);
  const tones = ["#D9D4CB", "#D2CCC2", "#DDD8D0", "#CFC9BF"];
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    x.fillStyle = tones[i * 2 + j]; x.fillRect(i * 256 + 3, j * 256 + 3, 250, 250);
    for (let k = 0; k < 260; k++) { x.fillStyle = `rgba(${k % 2 ? 255 : 90},${k % 2 ? 255 : 85},${k % 2 ? 250 : 80},0.05)`; x.fillRect(i * 256 + 3 + ((k * 97) % 250), j * 256 + 3 + ((k * 61) % 250), 2 + (k % 5), 1 + (k % 3)); }
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(50, 50); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
const wetTex = (seed: number, soft: number) => {
  const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d")!;
  x.fillStyle = "#000"; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 26; i++) {   // overlapping soft blobs make an irregular puddle edge
    const a = i * 2.39 + seed, rr = 34 + ((i * 47 + seed * 13) % 40), cx = 128 + Math.cos(a) * (i % 3) * 22, cy = 128 + Math.sin(a) * (i % 4) * 14;
    const g = x.createRadialGradient(cx, cy, rr * (1 - soft), cx, cy, rr); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g; x.beginPath(); x.ellipse(cx, cy, rr * 1.5, rr, 0.4, 0, Math.PI * 2); x.fill();
  }
  return new THREE.CanvasTexture(c);
};
export const Walkway: React.FC<{ k: number; at: THREE.Vector3; ripple: number }> = ({ k, at, ripple }) => {
  const M = useMemo(() => ({
    floor: new THREE.MeshStandardMaterial({ map: tileTex(), roughness: 0.42, metalness: 0 }),
    wall: new THREE.MeshStandardMaterial({ color: "#E6E1D8", roughness: 0.9 }), trim: new THREE.MeshStandardMaterial({ color: "#6F6A63", roughness: 0.7 }),
    puddle: new THREE.MeshPhysicalMaterial({ color: "#8A8E8E", roughness: 0.05, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 0.9, transparent: true, alphaMap: wetTex(1, 0.35), depthWrite: false }),
    damp: new THREE.MeshStandardMaterial({ color: "#6E6A64", roughness: 0.3, transparent: true, opacity: 0.32, alphaMap: wetTex(4, 0.8), depthWrite: false }),
    ring: new THREE.MeshBasicMaterial({ color: "#EAF4F7", transparent: true, depthWrite: false }),
    sign: new THREE.MeshStandardMaterial({ color: "#F2C21A", roughness: 0.55 }), signInk: new THREE.MeshStandardMaterial({ color: "#1B1B1B", roughness: 0.6 }),
  }), []);
  // the world dims and cools while the X-ray is on
  const dim = (m: THREE.MeshStandardMaterial, base: string) => m.color.set(base).lerp(new THREE.Color("#27303D"), k * 0.62);
  dim(M.floor, "#D4CFC7"); dim(M.wall, "#E6E1D8"); dim(M.trim, "#6F6A63"); dim(M.sign, "#F2C21A");
  return <>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={M.floor}><planeGeometry args={[60, 60]} /></mesh>
    {/* the parapet on the far side, its coping, the skirting, and columns */}
    <mesh position={[-2.75, 0.5, 0]} material={M.wall} castShadow receiveShadow><boxGeometry args={[0.22, 1.0, 60]} /></mesh>
    <mesh position={[-2.75, 1.03, 0]} material={M.trim} castShadow><boxGeometry args={[0.32, 0.06, 60]} /></mesh>
    <mesh position={[-2.62, 0.05, 0]} material={M.trim}><boxGeometry args={[0.04, 0.1, 60]} /></mesh>
    {[-13, -7, -1, 5].map((z) => <mesh key={z} position={[-2.75, 1.7, z]} material={M.wall} castShadow receiveShadow><boxGeometry args={[0.42, 3.4, 0.42]} /></mesh>)}
    {/* the puddle he steps in, and the sign he did not see */}
    <mesh material={M.damp} rotation={[-Math.PI / 2, 0, 0.4]} position={[at.x - 0.05, 0.003, at.z - 0.1]}><planeGeometry args={[2.3, 1.9]} /></mesh>
    <mesh material={M.puddle} rotation={[-Math.PI / 2, 0, 0.4]} position={[at.x, 0.005, at.z - 0.05]}><planeGeometry args={[1.5, 1.2]} /></mesh>
    {/* ripples spreading over the puddle after the foot hits it */}
    {ripple > 0 && ripple < 1.4 ? [0, 0.22, 0.45].map((d) => { const u = ripple - d; if (u <= 0 || u > 0.9) return null; M.ring.opacity = 0.3 * (1 - u / 0.9); return <mesh key={d} material={M.ring.clone()} rotation={[-Math.PI / 2, 0, 0]} position={[at.x, 0.007, at.z]} scale={0.06 + 0.75 * u}><ringGeometry args={[0.94, 1, 56]} /></mesh>; }) : null}
    <group position={[-1.45, 0, -2.2]} rotation={[0, 0.5, 0]}>
      {[-1, 1].map((s) => <mesh key={s} material={M.sign} position={[0, 0.33, s * 0.11]} rotation={[s * 0.32, 0, 0]} castShadow><boxGeometry args={[0.3, 0.7, 0.012]} /></mesh>)}
      <mesh material={M.signInk} position={[0, 0.4, 0.125]} rotation={[0.32, 0, 0]}><boxGeometry args={[0.03, 0.2, 0.004]} /></mesh>
      <mesh material={M.signInk} position={[0, 0.25, 0.172]} rotation={[0.32, 0, 0]}><boxGeometry args={[0.035, 0.035, 0.004]} /></mesh>
    </group>
  </>;
};

// ---------- the splash ----------
const CROWN = (() => {   // an open cylinder (radius 1, height 1) with a ragged, spiky rim
  const g = new THREE.CylinderGeometry(1, 0.85, 1, 64, 4, true); g.translate(0, 0.5, 0);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)); if (y > 0.99) p.setY(i, 1 + 0.35 * Math.max(0, Math.sin(a * 13) * Math.sin(a * 5 + 1.3)) + 0.12 * Math.sin(a * 23)); p.setX(i, p.getX(i) * (1 + 0.15 * y)); p.setZ(i, p.getZ(i) * (1 + 0.15 * y)); }
  g.computeVertexNormals(); return g;
})();
const DROP = new THREE.SphereGeometry(1, 10, 8);
const Splash: React.FC<{ T: number; at: THREE.Vector3 }> = ({ T, at }) => {
  const M = useMemo(() => ({
    water: new THREE.MeshStandardMaterial({ color: "#D6E6EC", roughness: 0.03, metalness: 0.4, envMapIntensity: 2.4, transparent: true, opacity: 0.62 }),
    sheet: new THREE.MeshStandardMaterial({ color: "#DDEEF3", roughness: 0.05, metalness: 0.2, envMapIntensity: 2, transparent: true, side: THREE.DoubleSide, depthWrite: false }),
  }), []);
  const s = T < SLIP_T ? -1 : Math.max(0, tripTime(T) - SLIP_CT);   // physics seconds (slowed with the body)
  if (s < 0 || s > 0.75) return null;
  const v = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const drops = Array.from({ length: 54 }, (_, i) => {
    const a = i * 2.399 + 0.3, vh = 0.5 + 1.1 * (((i * 37) % 17) / 17), vy = 0.6 + 1.3 * (((i * 53) % 19) / 19), fw = 0.6;
    const vx = Math.cos(a) * vh, vz = Math.sin(a) * vh + fw, t0 = 0.012 * (i % 5);   // a little stagger; thrown forward with the slide
    const u = s - t0; if (u <= 0) return null;
    const y = 0.02 + vy * u - 4.9 * u * u; if (y < 0) return null;
    v.set(vx, vy - 9.8 * u, vz); const sp = v.length(), r0 = 0.0025 + 0.0045 * (((i * 29) % 11) / 11);
    const q = new THREE.Quaternion().setFromUnitVectors(up, v.normalize());
    return <mesh key={i} geometry={DROP} material={M.water} position={[at.x + vx * u + Math.cos(a) * 0.07, y, at.z + vz * u + Math.sin(a) * 0.07]} quaternion={q} scale={[r0, r0 * (1 + 1.6 * sp), r0]} />;
  });
  const cr = Math.min(1, s / 0.12), fall = Math.max(0, (s - 0.12) / 0.2);
  M.sheet.opacity = 0.3 * (1 - Math.min(1, fall));
  return <>
    {fall < 1 ? <mesh geometry={CROWN} material={M.sheet} position={[at.x, 0, at.z + 0.05]} scale={[0.06 + 0.26 * Math.sqrt(s), 0.075 * Math.sin(Math.PI * Math.min(1, cr * 0.5 + fall * 0.5)) + 0.005, 0.06 + 0.26 * Math.sqrt(s)]} /> : null}
    {drops}
  </>;
};

// ---------- labels: flat chips over the picture (the bridge film's style); the scene places them every frame ----------
const TAGS = [{ t: "Radius", bg: "#14181E" }, { t: "Ulna", bg: "#14181E" }, { t: "Fracture", bg: "#E23A18" }];
const TagLayer: React.FC = () => <AbsoluteFill style={{ pointerEvents: "none" }}>
  <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
    {TAGS.map((_, i) => <g key={i} id={`fx-ln-${i}`} opacity={0}><line stroke="#fff" strokeWidth={3} /><circle r={7} fill="#fff" /></g>)}
  </svg>
  {TAGS.map((g, i) => <div key={i} id={`fx-tag-${i}`} style={{ position: "absolute", left: 0, top: 0, opacity: 0, transform: "translate(-50%, -50%)", whiteSpace: "nowrap", padding: "10px 24px", borderRadius: 14, background: g.bg, color: "#fff", fontFamily: "Inter, Geist, sans-serif", fontWeight: 700, fontSize: 38, boxShadow: "0 6px 20px rgba(0,0,0,0.35)" }}>{g.t}</div>)}
</AbsoluteFill>;
const placeTags = (cam: THREE.Camera, tags: { to: THREE.Vector3; dx: number; dy: number; o: number }[]) => {
  const v = new THREE.Vector3();
  tags.forEach((g, i) => {
    const el = document.getElementById(`fx-tag-${i}`), ln = document.getElementById(`fx-ln-${i}`); if (!el || !ln) return;
    v.copy(g.to).project(cam); const x0 = (v.x * 0.5 + 0.5) * 1080, y0 = (0.5 - v.y * 0.5) * 1920, x = Math.min(960, Math.max(120, x0 + g.dx)), y = y0 + g.dy;
    el.style.left = `${x}px`; el.style.top = `${y}px`; el.style.opacity = String(g.o); ln.setAttribute("opacity", String(g.o));
    const line = ln.firstElementChild!, dot = ln.lastElementChild!;
    line.setAttribute("x1", String(x0)); line.setAttribute("y1", String(y0)); line.setAttribute("x2", String(x)); line.setAttribute("y2", String(y));
    dot.setAttribute("cx", String(x0)); dot.setAttribute("cy", String(y0));
  });
};

const FallScene: React.FC<SceneProps> = ({ ka, t, L: look }) => {
  const debugWide = !!look?.id?.startsWith("fx-w");
  const rig = useMan(CLIPS, MX);
  // which arm takes the fall (the hand lowest at the impact) - worked out BEFORE this frame's pose
  const side = useMemo(() => {
    if (!rig) return "R";
    poseMan(rig, "trip", HIT); rig.root.updateMatrixWorld(true);
    const l = new THREE.Vector3(), r = new THREE.Vector3(); rig.bones["Bip01_L_Hand"].getWorldPosition(l); rig.bones["Bip01_R_Hand"].getWorldPosition(r);
    return l.y < r.y ? "L" : "R";
  }, [rig]);
  const slip = useMemo(() => {
    if (!rig) return new THREE.Vector3(0.05, 0, -2.75);
    poseMan(rig, "trip", tripTime(SLIP_T), {}, "walk", WALK_END, 1 - sm((SLIP_T - WALK_END) / 0.3));
    const s0 = travel(0.3); rig.root.position.set(-s0[0], 0, Z0 + WALK_SPEED * WALK_END - s0[1]); rig.root.updateMatrixWorld(true);
    const l = rig.bones["Bip01_L_Toe0"].getWorldPosition(new THREE.Vector3()), rr = rig.bones["Bip01_R_Toe0"].getWorldPosition(new THREE.Vector3());
    const f = l.y < rr.y ? l : rr;   // the foot on the ground
    return new THREE.Vector3(f.x, 0, f.z - 0.06);
  }, [rig]);
  const T = t, k = xray(T), c = crack(T), cT = T - CRACK_T;
  const M = useMemo(() => ({
    bone: new THREE.MeshStandardMaterial({ color: "#F3EDDF", emissive: "#BFD8FF", emissiveIntensity: 0.24, roughness: 0.55, transparent: true, depthTest: false, side: THREE.DoubleSide }),
    glow: new THREE.MeshBasicMaterial({ color: "#FF4A1F", transparent: true, depthTest: false }),
    ring: new THREE.MeshBasicMaterial({ color: "#FF8A3D", transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide }),
  }), []);
  M.bone.opacity = k; M.glow.opacity = k * c * 0.9;
  // every bone mesh registers here; each frame they are ordered far-to-near (they draw over the X-ray skin)
  const meshes = useRef(new Set<THREE.Mesh>());
  const reg = (m: THREE.Mesh | null) => { if (m) meshes.current.add(m); };

  let cam: number[] | null = null;
  const A = XRAY.a.value, B = XRAY.b.value;
  if (rig) {
    const walking = T < WALK_END, blend = walking ? 0 : sm((T - WALK_END) / 0.3), ct = Math.min(tripTime(T), rig.clips.trip.duration - 0.03);   // never past the clip's end (it would wrap to the start)
    const pain = 0.8 + 0.2 * Math.sin(T * 4.3) * Math.sin(T * 1.7 + 0.6);   // the wince pulses like real pain, never a held mask
    const shock = sm((T - 2.45) / 0.3) * (1 - sm((T - CRACK_T) / 0.2));
    const face = { wince: sm((T - CRACK_T) / 0.35) * (T > 7.25 ? pain : 1), mouth: Math.max(0.45 * shock, 0.5 * sm((T - CRACK_T) / 0.3) * (T > 7.25 ? pain : 1)), brows: shock };
    poseMan(rig, walking ? "walk" : "trip", walking ? T : ct, walking ? {} : face, walking ? undefined : "walk", WALK_END, walking ? 0 : 1 - blend);
    // on the floor: the hurt arm is drawn in, the other arm reaches for it, the legs curl, hard breathing, the head rocks
    const w = sm((T - 7.55) / 1.2);
    if (w > 0) {
      const add = (n: string, x: number, y: number, z: number) => { const bn = rig.bones[n]; if (bn) bn.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(x * w, y * w, z * w))); };
      const br = Math.sin(T * 5.2), slow = Math.sin(T * 1.1), o = side === "R" ? "L" : "R";
      add("Bip01_Spine1", 0, 0, 0.035 * br + 0.05); add("Bip01_Spine2", 0, 0, 0.03 * br + 0.05);
      add("Bip01_Head", 0.06 * slow, 0.1 * Math.sin(T * 0.8 + 1), -0.3 + 0.06 * Math.sin(T * 1.9)); add("Bip01_Neck", 0, 0, -0.2);
      add(`Bip01_${side}_Forearm`, 0, 0, 0.45 + 0.05 * Math.sin(T * 2.3)); add(`Bip01_${side}_UpperArm`, 0, 0.18, 0.12);
      add(`Bip01_${o}_UpperArm`, 0, 0.2 + 0.04 * slow, 0.25); add(`Bip01_${o}_Forearm`, 0, 0, 0.5);
      add("Bip01_L_Calf", 0, 0, -0.35 - 0.05 * slow); add("Bip01_R_Calf", 0, 0, -0.22 + 0.05 * slow);
      for (let f = 0; f < 5; f++) add(`Bip01_${side}_Finger${f}1`, 0, 0, 0.25 + 0.1 * Math.sin(T * 6 + f));
    }
    rig.root.position.set(0, 0, 0); rig.root.updateMatrixWorld(true);
    let g: [number, number, number];
    if (walking) { const p = new THREE.Vector3(); rig.bones["Bip01_Pelvis"].getWorldPosition(p); rig.root.worldToLocal(p); g = [-p.x, 0, Z0 + WALK_SPEED * T - p.z]; }
    else { const s0 = travel(0.3); g = [-s0[0], 0, Z0 + WALK_SPEED * WALK_END - s0[1]]; }
    rig.root.position.set(...g); rig.root.updateMatrixWorld(true);
    // the X-ray window: elbow -> wrist -> middle fingertip; the camera aims at his REAL body this frame
    rig.bones[`Bip01_${side}_Forearm`].getWorldPosition(A); rig.bones[`Bip01_${side}_Hand`].getWorldPosition(B);
    rig.bones[`Bip01_${side}_Finger22`].getWorldPosition(XRAY.c.value); XRAY.k.value = k;
    cam = bodyCam(T, rig.bones["Bip01_Pelvis"].getWorldPosition(new THREE.Vector3()), A.clone().lerp(B, 0.72), rig.bones["Bip01_Head"].getWorldPosition(new THREE.Vector3()), slip);
  }
  const lab0 = k * sm((T - 4.25) / 0.25) * (1 - sm((T - 6.6) / 0.3));
  const { camera } = useThree();
  const apply = () => {
    if (!cam) return; const pc = camera as THREE.PerspectiveCamera;
    if (!debugWide) pc.fov = cam[6]; if (debugWide) return;
 pc.position.set(cam[0], cam[1], cam[2]); pc.lookAt(cam[3], cam[4], cam[5]); pc.updateProjectionMatrix();
    const v = new THREE.Vector3(), list = [...meshes.current].filter((m) => m.parent);
    list.map((m) => { m.updateWorldMatrix(true, false); return { m, d: v.setFromMatrixPosition(m.matrixWorld).distanceTo(pc.position) }; }).sort((p, q) => q.d - p.d).forEach((e, i) => { e.m.renderOrder = 20 + i; });
    const rt = new THREE.Vector3().subVectors(A.clone().lerp(B, CUT), pc.position).normalize().cross(UP).normalize();
    pc.updateMatrixWorld(true);
    placeTags(pc, [
      { to: A.clone().lerp(B, 0.5).addScaledVector(rt, 0.014), dx: 250, dy: -150, o: lab0 },
      { to: A.clone().lerp(B, 0.42).addScaledVector(rt, -0.014), dx: -250, dy: -90, o: lab0 },
      { to: A.clone().lerp(B, CUT).addScaledVector(rt, 0.016), dx: -290, dy: 120, o: lab0 * sm((T - CRACK_T - 0.25) / 0.25) },
    ]);
  };
  useLayoutEffect(apply);   // after the scene's default camera is set, so this one wins
  useFrame(apply);

  // hand bones: the finger bones ride on the rig's own finger joints; palm bones and wrist bones sit in the hand's space
  const hand = useMemo(() => {
    if (!rig) return null;
    const F = (f: number, j: number) => rig.bones[`Bip01_${side}_Finger${f}${j ? j : ""}`];
    const out: React.ReactNode[] = [];
    for (let f = 0; f < 5; f++) for (let j = 0; j < 3; j++) {
      const b = F(f, j), ch = j < 2 ? F(f, j + 1) : null; if (!b) continue;
      const end = ch ? ch.position.clone() : b.position.clone().normalize().multiplyScalar(b.position.length() * 0.72);
      out.push(<React.Fragment key={`f${f}${j}`}>{createPortal(<Stick a={new THREE.Vector3()} b={end} r={f === 0 ? 0.0056 : j === 0 ? 0.005 : 0.0044} mat={M.bone} reg={reg} />, b)}</React.Fragment>);
    }
    const palm: React.ReactNode[] = [];
    for (let f = 1; f < 5; f++) {
      const p = F(f, 0).position;
      palm.push(<Stick key={`m${f}`} a={p.clone().multiplyScalar(0.3)} b={p.clone()} r={0.0052} mat={M.bone} reg={reg} />);
      for (const [q, s] of [[0.09, 0.0085], [0.22, 0.0078]]) palm.push(<mesh key={`c${f}${q}`} ref={reg} geometry={BLOB} material={M.bone} position={p.clone().multiplyScalar(q)} scale={[s, s * 0.8, s * 0.9]} />);
    }
    out.push(<React.Fragment key="palm">{createPortal(<group>{palm}</group>, rig.bones[`Bip01_${side}_Hand`])}</React.Fragment>);
    return out;
  }, [rig, side, M]);

  const len = useMemo(() => (rig ? rig.bones[`Bip01_${side}_Hand`].position.clone() : new THREE.Vector3(0, 0.25, 0)), [rig, side]);
  // world points for the labels, the shock ring and the chips
  const camP = cam ? new THREE.Vector3(cam[0], cam[1], cam[2]) : new THREE.Vector3(), brk = A.clone().lerp(B, CUT), fwd = brk.clone().sub(camP).normalize();
  void 0;
  const chips = cT > 0 && cT < 2.4 ? Array.from({ length: 7 }, (_, i) => {
    const a = i * 2.4 + 0.5, d = new THREE.Vector3(Math.cos(a), 0.25 + 0.5 * Math.sin(i * 1.7), Math.sin(a)).normalize(), s = 0.012 + 0.075 * (1 - Math.exp(-2.4 * cT)) * (0.6 + 0.4 * ((i * 37) % 10) / 10);
    return <mesh key={i} geometry={CHIP} material={M.bone} position={brk.clone().addScaledVector(d, s)} rotation={[cT * 3 + i, cT * 2 + i * 2, i]} scale={0.002 + 0.0012 * (i % 3)} renderOrder={60} />;
  }) : null;
  M.ring.opacity = cT > 0 ? k * (1 - sm(cT / 0.55)) : 0;
  return <>
    <KalLight a={ka} at={[0, 1, 0, 0, 0.6, -2]} az={2.2} span={8} sun={3.0} exposure={0.85 - 0.22 * k} minEl={0.7} env={0.8} />
    <Walkway k={k} at={slip} ripple={Math.max(0, tripTime(T) - SLIP_CT) * 2.2} />
    <Splash T={T} at={slip} />
    {rig ? <group>
      <primitive object={rig.root} />
      {k > 0.01 ? <>
        {createPortal(<ForearmBones len={len} crackK={c} T={T} mat={M.bone} glow={M.glow} reg={reg} />, rig.bones[`Bip01_${side}_Forearm`])}
        {hand}
        {chips}
        {cT > 0 && cT < 0.6 ? <mesh position={brk} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), fwd.clone().negate())} scale={0.015 + 0.08 * sm(cT / 0.5)} material={M.ring} renderOrder={65}><ringGeometry args={[0.9, 1, 48]} /></mesh> : null}
      </> : null}
    </group> : null}
  </>;
};

// the camera on his real body: beside him on the walk, close on the forearm for the X-ray (a slow arc), then his face
const bodyCam = (T: number, P: THREE.Vector3, W: THREE.Vector3, H: THREE.Vector3, F: THREE.Vector3): number[] => {
  const slipC = [F.x + 1.15, 0.42, F.z + 1.3, F.x - 0.05, 0.14, F.z + 0.12, 32], sl = sm((T - 2.28) / 0.3) * (1 - sm((T - 3.3) / 0.45));
  const walk = [P.x + 2.6, P.y + 0.45, P.z + 3.1, P.x, P.y, P.z - 0.3, 40];
  const th = 0.62 + 0.11 * (T - 4.45), dist = 0.86 - 0.03 * Math.max(0, T - 4.45);
  const xr = [W.x + Math.cos(th) * dist, W.y + 0.36, W.z + Math.sin(th) * dist, W.x, W.y + 0.03, W.z, 33];
  const d = Math.max(0, T - 8.25) * 0.045;   // a slow push that never stops (no frozen frames)
  const dir = new THREE.Vector3(H.x - P.x, 0, H.z - P.z).normalize(), perp = new THREE.Vector3(-dir.z, 0, dir.x); if (perp.x + perp.z < 0) perp.negate();
  const C = H.clone().lerp(W, 0.35), face = [H.x + dir.x * (1.5 - d) + perp.x * 1.15, 0.45, H.z + dir.z * (1.5 - d) + perp.z * 1.15, C.x, C.y + 0.02, C.z, 36];
  const a = sm((T - 3.4) / 1.05), b = sm((T - 6.9) / 2.0);
  const sh = T > CRACK_T ? 0.014 * Math.exp(-(T - CRACK_T) * 7) : 0;   // the hit shakes the camera
  const hh = [0.01 * Math.sin(T * 1.3) + sh * Math.sin(T * 70), 0.007 * Math.sin(T * 1.7 + 1) + sh * Math.sin(T * 83), 0.01 * Math.sin(T * 1.1 + 2), 0.003 * Math.sin(T * 0.9 + 3), 0.003 * Math.sin(T * 1.5), 0.003 * Math.sin(T * 1.2 + 1), 0];
  return walk.map((v, i) => v + (slipC[i] - v) * sl).map((v, i) => v + (xr[i] - v) * a).map((v, i) => v + (face[i] - v) * b + hh[i]);
};
export const FALL_SCENE = FallScene;
const CAM0 = [2.6, 1.4, Z0 + 3.4, 0, 0.95, Z0 - 0.3, 40, 0];
const LOOK: DowLook = { id: "fx-fall", Scene: FallScene, cam: CAM0, t: 0, sky: "day", haze: [500, 5000], hazeColor: "#D8D3CB", glow: 0.02 };

export const FallTest: React.FC = () => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), T = f / fps;
  return <AbsoluteFill style={{ background: "#111" }}><DowScene L={LOOK} cam={CAM0} t={T} /><TagLayer /></AbsoluteFill>;
};
