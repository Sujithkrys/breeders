// 3D layer for the IAS film: a transparent three.js canvas over the 2D stage, extruded 3D text from Inter outlines,
// and simple modelled props (diorama town, shield, ballot box, stairs, funnel, coins, steel frame …).
// Everything is driven by the film time `s`, so stills and video match frame for frame.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, delayRender, useVideoConfig } from "remotion";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { Key, Ready, Rig } from "../kit/three";
import { clamp01, easeOut, lerp } from "../kit/motion";
import { GLYPHS } from "./glyphs";

export type V3 = [number, number, number];
export type Cam = { pos: V3; look: V3; fov: number };

/** Transparent studio: ACES, soft room reflections, no background (the 2D stage shows through). */
const ClearStudio: React.FC<{ env?: number; exposure?: number }> = ({ env = 0.8, exposure = 1.1 }) => {
  const { gl, scene } = useThree();
  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = exposure;
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    gl.setClearColor(0x000000, 0);
    const pm = new THREE.PMREMGenerator(gl);
    const tex = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = tex;
    scene.environmentIntensity = env;
    scene.background = null;
    return () => { tex.dispose(); pm.dispose(); };
  }, [gl, scene, env, exposure]);
  return null;
};

/** Full-frame 3D layer. `ground` adds an invisible shadow catcher at y = 0. */
export const Scene3D: React.FC<{ cam: Cam; children: React.ReactNode; ground?: number; light?: V3; env?: number; exposure?: number; shadowSize?: number }> = ({ cam, children, ground = 0.35, light = [6, 12, 8], env, exposure, shadowSize = 10 }) => {
  const { width, height } = useVideoConfig();
  const [h] = useState(() => delayRender("ias-3d"));
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }} style={{ position: "absolute", inset: 0 }}>
        <ClearStudio env={env} exposure={exposure} />
        <Rig {...cam} />
        <Key pos={light} target={[0, 0, 0]} intensity={2.4} size={shadowSize} map={2048} />
        <hemisphereLight args={["#CFE3FF", "#20160E", 0.55]} />
        {ground > 0 ? <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]} receiveShadow><planeGeometry args={[60, 60]} /><shadowMaterial opacity={ground} /></mesh> : null}
        {children}
        <Ready handle={h} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

// ---------- materials ----------
const matCache = new Map<string, THREE.Material>();
export const metal = (color: string, rough = 0.28, emissive = 0.06) => {
  const k = `m${color}${rough}${emissive}`;
  if (!matCache.has(k)) matCache.set(k, new THREE.MeshPhysicalMaterial({ color, metalness: 0.85, roughness: rough, clearcoat: 0.6, clearcoatRoughness: 0.2, emissive: color, emissiveIntensity: emissive }));
  return matCache.get(k)!;
};
export const matte = (color: string, rough = 0.75, emissive = 0) => {
  const k = `p${color}${rough}${emissive}`;
  if (!matCache.has(k)) matCache.set(k, new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0.05, emissive: color, emissiveIntensity: emissive }));
  return matCache.get(k)!;
};
export const glassMat = (color: string) => {
  const k = `g${color}`;
  if (!matCache.has(k)) matCache.set(k, new THREE.MeshPhysicalMaterial({ color, metalness: 0, roughness: 0.08, transmission: 0.6, transparent: true, opacity: 0.45, thickness: 0.5, clearcoat: 1 }));
  return matCache.get(k)!;
};
export const glow = (color: string, intensity = 1.6) => {
  const k = `e${color}${intensity}`;
  if (!matCache.has(k)) matCache.set(k, new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity, roughness: 0.4 }));
  return matCache.get(k)!;
};

// ---------- extruded 3D text ----------
const textCache = new Map<string, THREE.ExtrudeGeometry>();
const loader = new SVGLoader();
const textGeo = (text: string, depth: number, bevel: number) => {
  const key = `${text}|${depth}|${bevel}`;
  if (textCache.has(key)) return textCache.get(key)!;
  let x = 0, svg = "";
  for (const ch of text) {
    const g = GLYPHS.glyphs[ch] ?? GLYPHS.glyphs[" "];
    if (g.d) svg += `<path d="${g.d}" transform="translate(${x} 0)"/>`;
    x += g.adv;
  }
  const data = loader.parse(`<svg xmlns="http://www.w3.org/2000/svg">${svg}</svg>`);
  const shapes = data.paths.flatMap((p) => SVGLoader.createShapes(p));
  const geo = new THREE.ExtrudeGeometry(shapes, { depth: depth * 1000, bevelEnabled: bevel > 0, bevelThickness: bevel * 1000, bevelSize: bevel * 700, bevelSegments: 3, curveSegments: 8 });
  geo.scale(0.001, 0.001, 0.001);
  geo.computeBoundingBox();
  const bb = geo.boundingBox!;
  geo.translate(-(bb.min.x + bb.max.x) / 2, -(bb.min.y + bb.max.y) / 2, -(bb.min.z + bb.max.z) / 2);
  geo.computeVertexNormals();
  textCache.set(key, geo);
  return geo;
};
/** 3D text, centred on `position`; size = cap height-ish in world units. */
export const Text3D: React.FC<{ text: string; size?: number; depth?: number; bevel?: number; color?: string; position?: V3; rotation?: V3; scale?: number; mat?: THREE.Material; shadow?: boolean }> = ({ text, size = 1, depth = 0.25, bevel = 0.02, color = "#5CC8FF", position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, mat, shadow = true }) => {
  const geo = useMemo(() => textGeo(text, depth / size, bevel / size), [text, depth, bevel, size]);
  return <mesh geometry={geo} material={mat ?? metal(color)} position={position} rotation={rotation} scale={size * scale} castShadow={shadow} receiveShadow />;
};

// ---------- props ----------
/** Rounded slab / plinth. */
export const Slab: React.FC<{ w: number; d: number; h?: number; color?: string; position?: V3; edge?: string }> = ({ w, d, h = 0.3, color = "#132235", position = [0, 0, 0], edge }) => (
  <group position={position}>
    <mesh position={[0, -h / 2, 0]} material={matte(color, 0.6)} receiveShadow castShadow><boxGeometry args={[w, h, d]} /></mesh>
    {edge ? <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]} material={glow(edge, 1.2)}><ringGeometry args={[Math.min(w, d) / 2 - 0.05, Math.min(w, d) / 2, 64]} /></mesh> : null}
  </group>
);

/** Box building with lit window strips and a flat roof rim. */
export const Building: React.FC<{ w: number; d: number; h: number; color?: string; position?: V3; windows?: string; grow?: number }> = ({ w, d, h, color = "#D9DFE7", position = [0, 0, 0], windows = "#FFD27A", grow = 1 }) => {
  const H = Math.max(0.02, h * grow);
  const floors = Math.max(1, Math.floor(H / 0.35));
  return (
    <group position={position}>
      <mesh position={[0, H / 2, 0]} material={matte(color, 0.55)} castShadow receiveShadow><boxGeometry args={[w, H, d]} /></mesh>
      <mesh position={[0, H + 0.03, 0]} material={matte("#8B97A6", 0.5)} castShadow><boxGeometry args={[w + 0.06, 0.06, d + 0.06]} /></mesh>
      {Array.from({ length: floors }, (_, i) => (
        <mesh key={i} position={[0, 0.2 + i * 0.35, d / 2 + 0.005]} material={glow(windows, 0.9)}><planeGeometry args={[w * 0.78, 0.1]} /></mesh>
      ))}
    </group>
  );
};
export const House: React.FC<{ position?: V3; color?: string; roof?: string; s?: number; ry?: number }> = ({ position = [0, 0, 0], color = "#F2E8D5", roof = "#C2553D", s = 1, ry = 0 }) => (
  <group position={position} scale={s} rotation={[0, ry, 0]}>
    <mesh position={[0, 0.25, 0]} material={matte(color)} castShadow receiveShadow><boxGeometry args={[0.6, 0.5, 0.5]} /></mesh>
    <mesh position={[0, 0.62, 0]} rotation={[0, Math.PI / 4, 0]} material={matte(roof, 0.6)} castShadow><coneGeometry args={[0.5, 0.3, 4]} /></mesh>
  </group>
);
export const Tree: React.FC<{ position?: V3; s?: number }> = ({ position = [0, 0, 0], s = 1 }) => (
  <group position={position} scale={s}>
    <mesh position={[0, 0.15, 0]} material={matte("#6B4A2B")} castShadow><cylinderGeometry args={[0.04, 0.05, 0.3, 8]} /></mesh>
    <mesh position={[0, 0.45, 0]} material={matte("#3F8F4E", 0.8)} castShadow><sphereGeometry args={[0.22, 16, 12]} /></mesh>
  </group>
);

/** District diorama: ground slab, river, roads, offices, houses, trees. */
export const Diorama: React.FC<{ s: number; grow?: number }> = ({ s, grow = 1 }) => {
  const hs: [number, number, number][] = [[-1.6, 0.9, 0.2], [-1.0, 1.4, 1.0], [1.5, -1.3, 2.0], [1.8, 1.4, 0.6], [-1.8, -1.2, 1.3], [0.9, 1.7, 0.4]];
  const trees: [number, number][] = [[-0.6, 1.9], [0.2, 1.9], [2.1, 0.2], [-2.1, 0.1], [1.0, -1.9], [-0.9, -1.8], [2.2, -0.6]];
  return (
    <group>
      <Slab w={5.4} d={5.4} h={0.4} color="#2E5A3A" />
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0.5]} material={glassMat("#5CC8FF")}><planeGeometry args={[0.6, 7.4]} /></mesh>
      <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, -0.9]} material={matte("#3A3F47", 0.9)} receiveShadow><planeGeometry args={[0.35, 7]} /></mesh>
      <Building w={0.9} d={0.7} h={1.5} color="#EAD9B8" position={[0.2, 0, -0.2]} grow={grow} windows="#FFE29A" />
      <mesh position={[0.2, 1.5 * grow + 0.35, -0.2]} material={metal("#E9C46A", 0.3, 0.2)} castShadow><sphereGeometry args={[0.28, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      <Building w={0.6} d={0.6} h={1.0} color="#C9D3DE" position={[-0.9, 0, -0.9]} grow={grow} />
      <Building w={0.5} d={0.8} h={0.8} color="#C9D3DE" position={[1.1, 0, 0.4]} grow={grow} />
      {hs.map(([x, z, ry], i) => <House key={i} position={[x, 0, z]} ry={ry} s={0.9} roof={i % 2 ? "#C2553D" : "#3E6FA8"} />)}
      {trees.map(([x, z], i) => <Tree key={i} position={[x, 0, z]} s={1 + 0.1 * Math.sin(s + i)} />)}
    </group>
  );
};

/** Heraldic shield (extruded), with optional 3D text on its face. */
const shieldGeo = (() => {
  const sh = new THREE.Shape();
  sh.moveTo(0, 1.2); sh.lineTo(1.0, 0.9); sh.lineTo(1.0, 0.1);
  sh.bezierCurveTo(1.0, -0.6, 0.5, -1.0, 0, -1.25); sh.bezierCurveTo(-0.5, -1.0, -1.0, -0.6, -1.0, 0.1);
  sh.lineTo(-1.0, 0.9); sh.lineTo(0, 1.2);
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 4, curveSegments: 24 });
  g.translate(0, 0, -0.11); g.computeVertexNormals();
  return g;
})();
export const Shield: React.FC<{ color: string; label?: string; labelSize?: number; position?: V3; rotation?: V3; scale?: number }> = ({ color, label, labelSize = 0.7, position = [0, 0, 0], rotation = [0, 0, 0], scale = 1 }) => (
  <group position={position} rotation={rotation} scale={scale}>
    <mesh geometry={shieldGeo} material={metal(color, 0.3, 0.12)} castShadow receiveShadow />
    {label ? <Text3D text={label} size={labelSize} depth={0.12} bevel={0.015} position={[0, 0.02, 0.24]} mat={metal("#FFFFFF", 0.2, 0.15)} /> : null}
  </group>
);

/** Ballot box with a paper sliding into the slot (k: 0 → 1). */
export const BallotBox: React.FC<{ k: number; position?: V3; scale?: number; color?: string }> = ({ k, position = [0, 0, 0], scale = 1, color = "#5EE6A8" }) => (
  <group position={position} scale={scale}>
    <mesh position={[0, 0.7, 0]} material={glassMat("#BFE9FF")} castShadow><boxGeometry args={[1.8, 1.4, 1.4]} /></mesh>
    <mesh position={[0, 1.43, 0]} material={metal(color, 0.35, 0.15)} castShadow><boxGeometry args={[1.9, 0.08, 1.5]} /></mesh>
    <mesh position={[0, 1.48, 0]} material={matte("#05080F")}><boxGeometry args={[0.9, 0.03, 0.08]} /></mesh>
    <mesh position={[0, lerp(2.4, 1.2, easeOut(k)), 0]} rotation={[0, 0, 0]} material={matte("#FFFFFF", 0.6)} castShadow><boxGeometry args={[0.7, 0.9, 0.02]} /></mesh>
    {[[-0.4, 0.3], [0.3, 0.5], [0.0, 0.2]].map(([x, z], i) => <mesh key={i} position={[x, 0.08 + i * 0.03, z - 0.3]} rotation={[-Math.PI / 2, 0, i]} material={matte("#F4F4F4")}><planeGeometry args={[0.5, 0.65]} /></mesh>)}
  </group>
);

/** Staircase of glowing steps with 3D labels; ks[i] grows step i. */
export const Stairs: React.FC<{ labels: string[]; ks: number[]; color: string; top?: string; position?: V3; stepH?: number; stepW?: number; labelSize?: number }> = ({ labels, ks, color, top = "#E9C46A", position = [0, 0, 0], stepH = 0.45, stepW = 1.1, labelSize = 0.2 }) => (
  <group position={position}>
    {labels.map((l, i) => {
      const k = clamp01(ks[i]), H = (i + 1) * stepH * k, last = i === labels.length - 1;
      const x = (i - (labels.length - 1) / 2) * stepW;
      return (
        <group key={l} position={[x, 0, 0]}>
          {k > 0 ? <mesh position={[0, H / 2, 0]} material={last ? metal(top, 0.3, 0.2) : metal(color, 0.35, 0.1)} castShadow receiveShadow><boxGeometry args={[stepW * 0.96, Math.max(0.01, H), 1.2]} /></mesh> : null}
          {k > 0.6 ? <Text3D text={l} size={labelSize} depth={0.05} bevel={0.006} position={[0, H + 0.35, 0.1]} rotation={[0, 0, 0]} mat={metal("#FFFFFF", 0.25, 0.25)} /> : null}
        </group>
      );
    })}
  </group>
);

/** Glass funnel with balls dropping through (many in, few out). */
export const Funnel: React.FC<{ s: number; k: number }> = ({ s, k }) => {
  const balls = Array.from({ length: 70 }, (_, i) => {
    const ph = ((s * 0.6 + i * 0.137) % 1);
    const a = i * 2.39996, r = 1.5 * (1 - ph) + 0.12 * ph;
    const through = i % 14 === 0;
    const y = through ? 3.2 - ph * 4.2 : 3.2 - Math.min(ph, 0.55) * 2.6;
    return { x: Math.cos(a) * r * (through ? 1 : 0.9), y, z: Math.sin(a) * r * (through ? 1 : 0.9), through };
  });
  return (
    <group>
      <mesh position={[0, 1.9, 0]} material={glassMat("#B49CFF")}><cylinderGeometry args={[1.8, 0.18, 2.4, 48, 1, true]} /></mesh>
      <mesh position={[0, 0.45, 0]} material={glassMat("#B49CFF")}><cylinderGeometry args={[0.18, 0.18, 0.6, 24, 1, true]} /></mesh>
      <mesh position={[0, 3.1, 0]} rotation={[Math.PI / 2, 0, 0]} material={glow("#B49CFF", 1.4)}><torusGeometry args={[1.8, 0.03, 8, 64]} /></mesh>
      {balls.map((b, i) => (k > i / 70 ? <mesh key={i} position={[b.x, b.y, b.z]} material={b.through ? glow("#E9C46A", 1.8) : metal("#9FB3C8", 0.3)} castShadow><sphereGeometry args={[b.through ? 0.11 : 0.08, 12, 10]} /></mesh> : null))}
    </group>
  );
};

/** Gold coin stack (n coins). */
export const Coins: React.FC<{ n: number; position?: V3; color?: string }> = ({ n, position = [0, 0, 0], color = "#E9C46A" }) => (
  <group position={position}>
    {Array.from({ length: Math.max(0, Math.round(n)) }, (_, i) => (
      <mesh key={i} position={[Math.sin(i * 1.7) * 0.02, 0.06 + i * 0.11, Math.cos(i * 1.3) * 0.02]} material={metal(color, 0.25, 0.08)} castShadow receiveShadow><cylinderGeometry args={[0.42, 0.42, 0.1, 40]} /></mesh>
    ))}
  </group>
);

/** Steel lattice frame: a box of beams with cross-bracing. */
export const SteelFrame: React.FC<{ k: number; size?: number }> = ({ k, size = 2.4 }) => {
  const H = size / 2, t = 0.09;
  const beams: { p: V3; s: V3; r?: V3 }[] = [];
  for (const y of [-H, 0, H]) for (const z of [-H, H]) beams.push({ p: [0, y, z], s: [size, t, t] });
  for (const y of [-H, 0, H]) for (const x of [-H, H]) beams.push({ p: [x, y, 0], s: [t, t, size] });
  for (const x of [-H, H]) for (const z of [-H, H]) beams.push({ p: [x, 0, z], s: [t, size, t] });
  for (const z of [-H, H]) for (const sgn of [1, -1]) beams.push({ p: [0, H / 2 * sgn, z], s: [Math.hypot(size, H), t * 0.7, t * 0.7], r: [0, 0, Math.atan2(H, size) * sgn] });
  return (
    <group position={[0, H + 0.2, 0]}>
      {beams.map((b, i) => (k > i / beams.length ? <mesh key={i} position={b.p} rotation={b.r ?? [0, 0, 0]} material={metal("#C9D3DE", 0.22, 0.02)} castShadow receiveShadow><boxGeometry args={b.s} /></mesh> : null))}
    </group>
  );
};

const pedCache = new Map<number, THREE.ExtrudeGeometry>();
const pediment = (w: number) => {
  if (!pedCache.has(w)) {
    const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(w / 2, 0); sh.lineTo(0, 0.6); sh.lineTo(-w / 2, 0);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: false }); g.translate(0, 0, -0.15); pedCache.set(w, g);
  }
  return pedCache.get(w)!;
};
/** Classical building (Secretariat / LBSNAA / court): steps, columns, pediment, optional dome. */
export const Classical: React.FC<{ color?: string; accent?: string; dome?: boolean; cols?: number; position?: V3; scale?: number; k?: number }> = ({ color = "#E8E1D3", accent = "#E9C46A", dome, cols = 6, position = [0, 0, 0], scale = 1, k = 1 }) => {
  const W = 3.4, kk = clamp01(k);
  return (
    <group position={position} scale={scale}>
      {[0, 1, 2].map((i) => <mesh key={i} position={[0, 0.08 + i * 0.16, 0.2 - i * 0.12]} material={matte("#CFC6B4")} castShadow receiveShadow><boxGeometry args={[W + 0.6 - i * 0.2, 0.16, 2.0 - i * 0.2]} /></mesh>)}
      {Array.from({ length: cols }, (_, i) => <mesh key={i} position={[-W / 2 + 0.25 + (i * (W - 0.5)) / (cols - 1), 0.48 + 0.75 * kk, 0.55]} material={matte(color, 0.5)} castShadow><cylinderGeometry args={[0.12, 0.14, 1.5 * kk, 16]} /></mesh>)}
      <mesh position={[0, 0.48 + 0.75, -0.25]} material={matte(color, 0.5)} castShadow receiveShadow><boxGeometry args={[W - 0.2, 1.5, 1.0]} /></mesh>
      <mesh position={[0, 0.48 + 1.5 + 0.08, 0.15]} material={matte(color, 0.5)} castShadow><boxGeometry args={[W + 0.1, 0.16, 1.7]} /></mesh>
      <mesh geometry={pediment(W + 0.1)} position={[0, 2.14, 0.55]} material={metal(accent, 0.35, 0.1)} castShadow />
      {dome ? <mesh position={[0, 2.3, -0.25]} material={metal(accent, 0.3, 0.15)} castShadow><sphereGeometry args={[0.75, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh> : null}
    </group>
  );
};

/** Balance scale; tilt in radians. */
export const Balance: React.FC<{ tilt: number; color?: string }> = ({ tilt, color = "#E9C46A" }) => {
  const L = 1.6;
  const pan = (x: number) => {
    const y = 2.6 + Math.sin(tilt) * x;
    return (
      <group position={[Math.cos(tilt) * x, y, 0]}>
        {[-0.4, 0.4].map((dx) => <mesh key={dx} position={[dx / 2, -0.45, 0]} rotation={[0, 0, -dx * 0.9]} material={metal(color)}><cylinderGeometry args={[0.015, 0.015, 0.95, 6]} /></mesh>)}
        <mesh position={[0, -0.92, 0]} material={metal(color, 0.3, 0.1)} castShadow><cylinderGeometry args={[0.55, 0.4, 0.12, 40]} /></mesh>
      </group>
    );
  };
  return (
    <group>
      <mesh position={[0, 0.08, 0]} material={metal(color)} castShadow receiveShadow><cylinderGeometry args={[0.7, 0.8, 0.16, 40]} /></mesh>
      <mesh position={[0, 1.35, 0]} material={metal(color)} castShadow><cylinderGeometry args={[0.07, 0.09, 2.5, 16]} /></mesh>
      <mesh position={[0, 2.6, 0]} rotation={[0, 0, tilt]} material={metal(color)} castShadow><boxGeometry args={[L * 2, 0.08, 0.08]} /></mesh>
      <mesh position={[0, 2.66, 0]} material={metal(color, 0.25, 0.2)}><sphereGeometry args={[0.12, 20, 16]} /></mesh>
      {pan(-L)}{pan(L)}
    </group>
  );
};

/** Water plane with moving swell, houses half under water. */
export const Flood: React.FC<{ s: number; level: number }> = ({ s, level }) => {
  const geo = useMemo(() => new THREE.PlaneGeometry(8, 8, 64, 64), []);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    pos.setZ(i, 0.06 * Math.sin(x * 2.2 + s * 2.4) + 0.04 * Math.cos(y * 2.8 + s * 1.7));
  }
  pos.needsUpdate = true; geo.computeVertexNormals();
  return (
    <group>
      <Slab w={6} d={6} h={0.3} color="#3B4A3A" />
      {[[-1.2, -0.6], [0.6, -1.4], [1.4, 0.6], [-0.4, 1.2], [-1.8, 1.4]].map(([x, z], i) => <House key={i} position={[x, 0, z]} s={1.3} ry={i} roof={i % 2 ? "#C2553D" : "#3E6FA8"} />)}
      <mesh geometry={geo} rotation={[-Math.PI / 2, 0, 0]} position={[0, level, 0]} material={new THREE.MeshPhysicalMaterial({ color: "#2D7FB8", roughness: 0.1, metalness: 0.1, transmission: 0.2, transparent: true, opacity: 0.85, clearcoat: 1 })} receiveShadow />
      <group position={[0.2, level + 0.12, 0.2]} rotation={[0, s * 0.4, 0]}>
        <mesh material={matte("#FF6B35", 0.5)} castShadow><boxGeometry args={[0.9, 0.18, 0.4]} /></mesh>
        <mesh position={[0, 0.2, 0]} material={matte("#FFFFFF")} castShadow><boxGeometry args={[0.35, 0.22, 0.3]} /></mesh>
      </group>
    </group>
  );
};

/** Farm fields with one plot lifting (k). */
export const Fields: React.FC<{ s: number; k: number }> = ({ k }) => {
  const N = 6, cell = 0.78;
  const greens = ["#4E8A3E", "#6FA04A", "#8DA84A", "#3F7A45", "#B8A24A"];
  return (
    <group>
      <Slab w={N * cell + 0.3} d={N * cell + 0.3} h={0.35} color="#4A3B2A" />
      {Array.from({ length: N * N }, (_, i) => {
        const r = Math.floor(i / N), c = i % N, hi = r === 2 && c === 3;
        const lift = hi ? 0.5 * easeOut(k) : 0.02 + ((r * 7 + c * 3) % 3) * 0.02;
        return <mesh key={i} position={[(c - (N - 1) / 2) * cell, lift / 2 + 0.01, (r - (N - 1) / 2) * cell]} material={hi ? metal("#E9C46A", 0.35, 0.25) : matte(greens[(r * 3 + c * 2) % greens.length], 0.9)} castShadow receiveShadow><boxGeometry args={[cell * 0.94, Math.max(0.02, lift), cell * 0.94]} /></mesh>;
      })}
    </group>
  );
};

/** Pawn-like people tokens, lit (0..1) one by one. */
export const Crowd: React.FC<{ n: number; lit: number; cols?: number; gap?: number }> = ({ n, lit, cols = 10, gap = 0.5 }) => (
  <group>
    {Array.from({ length: n }, (_, i) => {
      const r = Math.floor(i / cols), c = i % cols, on = i / n < lit;
      const m = on ? metal("#5EE6A8", 0.3, 0.35) : matte("#4A5668", 0.6);
      return (
        <group key={i} position={[(c - (cols - 1) / 2) * gap, 0, (r - (Math.ceil(n / cols) - 1) / 2) * gap]}>
          <mesh position={[0, 0.18, 0]} material={m} castShadow><cylinderGeometry args={[0.09, 0.15, 0.36, 16]} /></mesh>
          <mesh position={[0, 0.44, 0]} material={m} castShadow><sphereGeometry args={[0.1, 16, 12]} /></mesh>
        </group>
      );
    })}
  </group>
);

/** Mortarboard (graduation cap). */
export const Cap: React.FC<{ s: number }> = ({ s }) => (
  <group rotation={[0.25, s * 0.5, 0]}>
    <mesh position={[0, 0, 0]} material={matte("#1B2A40", 0.5)} castShadow><cylinderGeometry args={[0.7, 0.75, 0.5, 32]} /></mesh>
    <mesh position={[0, 0.3, 0]} rotation={[0, Math.PI / 4, 0]} material={matte("#22344F", 0.45)} castShadow><boxGeometry args={[2.0, 0.08, 2.0]} /></mesh>
    <mesh position={[0, 0.36, 0]} material={metal("#E9C46A", 0.3, 0.3)}><sphereGeometry args={[0.07, 12, 10]} /></mesh>
    <mesh position={[0.6, 0.0, 0.6]} material={metal("#E9C46A", 0.3, 0.3)}><cylinderGeometry args={[0.02, 0.02, 0.7, 6]} /></mesh>
    <mesh position={[0.6, -0.38, 0.6]} material={metal("#E9C46A", 0.3, 0.3)}><coneGeometry args={[0.07, 0.2, 10]} /></mesh>
  </group>
);

/** Mountains with snow caps. */
export const Mountains: React.FC = () => (
  <group>
    {[[-2.4, -1.6, 2.2, 1.6], [0, -2.2, 3.0, 2.0], [2.5, -1.5, 2.4, 1.7], [-1.2, -2.8, 2.0, 1.4], [1.5, -2.9, 2.2, 1.5]].map(([x, z, h, r], i) => (
      <group key={i} position={[x, 0, z]}>
        <mesh position={[0, h / 2, 0]} material={matte("#3E5468", 0.9)} castShadow receiveShadow><coneGeometry args={[r, h, 7]} /></mesh>
        <mesh position={[0, h * 0.82, 0]} material={matte("#F2F6FA", 0.6)} castShadow><coneGeometry args={[r * 0.36, h * 0.36, 7]} /></mesh>
      </group>
    ))}
  </group>
);

/** Gavel striking (k 0 → 1 = strike). */
export const Gavel: React.FC<{ k: number; color?: string }> = ({ k, color = "#8B5A2B" }) => {
  const a = lerp(-0.9, 0.05, easeOut(k));
  return (
    <group>
      <mesh position={[0, 0.12, 0]} material={matte("#5A3A1E", 0.5)} castShadow receiveShadow><cylinderGeometry args={[0.7, 0.75, 0.24, 40]} /></mesh>
      <group position={[1.4, 0.75, 0]} rotation={[0, 0, a]}>
        <mesh position={[-0.9, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={matte(color, 0.45)} castShadow><cylinderGeometry args={[0.06, 0.07, 1.8, 16]} /></mesh>
        <mesh position={[-1.75, 0, 0]} material={matte(color, 0.4)} castShadow><cylinderGeometry args={[0.24, 0.24, 0.8, 24]} /></mesh>
        <mesh position={[-1.75, 0.41, 0]} material={metal("#E9C46A", 0.3, 0.1)}><cylinderGeometry args={[0.25, 0.25, 0.06, 24]} /></mesh>
        <mesh position={[-1.75, -0.41, 0]} material={metal("#E9C46A", 0.3, 0.1)}><cylinderGeometry args={[0.25, 0.25, 0.06, 24]} /></mesh>
      </group>
    </group>
  );
};

/** Staircase that climbs away from the camera; each riser carries its 3D label. ks[i] grows step i. */
export const StepsDepth: React.FC<{ labels: string[]; ks: number[]; color: string; top?: string; position?: V3; w?: number; rise?: number; run?: number; labelSize?: number }> = ({ labels, ks, color, top = "#E9C46A", position = [0, 0, 0], w = 4.6, rise = 0.5, run = 0.9, labelSize = 0.27 }) => (
  <group position={position}>
    {labels.map((l, i) => {
      const k = clamp01(ks[i]), last = i === labels.length - 1;
      const H = (i + 1) * rise * k, z = -i * run;
      return k <= 0 ? null : (
        <group key={l}>
          <mesh position={[0, H / 2, z]} material={last ? metal(top, 0.3, 0.25) : metal(color, 0.35, 0.12)} castShadow receiveShadow><boxGeometry args={[w, Math.max(0.01, H), run]} /></mesh>
          {k > 0.7 ? <Text3D text={l} size={labelSize} depth={0.04} bevel={0.004} position={[0, H - rise / 2, z + run / 2 + 0.03]} mat={metal("#FFFFFF", 0.25, 0.35)} shadow={false} /> : null}
        </group>
      );
    })}
  </group>
);
