// Palette test for the element-based motion piece: the same scene of real 3D elements (Three.js, physical materials,
// a procedural studio environment) in four premium dark palettes, one per frame, so the user can pick before we build.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export const PALETTE_TEST = { frames: 4, fps: 30, width: 1920, height: 1080 };
type Pal = { name: string; bg: [string, string]; hero: string; heroMetal: number; heroRough: number; a: string; b: string; text: string; sub: string; glow: string };
export const PALS: Pal[] = [
  { name: "Chrome & Ultramarine", bg: ["#0B0D14", "#020203"], hero: "#C9CED8", heroMetal: 1, heroRough: 0.12, a: "#2B3BFF", b: "#E9ECF2", text: "#F2F3F6", sub: "#8B90A0", glow: "#2B3BFF" },
  { name: "Midnight & Ice", bg: ["#0B1630", "#03060F"], hero: "#BFEFFF", heroMetal: 0, heroRough: 0.05, a: "#5ED2FF", b: "#FFFFFF", text: "#EAF7FF", sub: "#7F93B0", glow: "#5ED2FF" },
  { name: "Obsidian & Champagne", bg: ["#16120D", "#050403"], hero: "#D9B97A", heroMetal: 1, heroRough: 0.2, a: "#1A1712", b: "#F3E6CC", text: "#F6EEDD", sub: "#9C8F78", glow: "#E8C98A" },
  { name: "Graphite & Coral Red", bg: ["#141416", "#050506"], hero: "#F04E3E", heroMetal: 0.1, heroRough: 0.28, a: "#EDEDED", b: "#2A2A2E", text: "#F4F4F5", sub: "#8E8E95", glow: "#F04E3E" },
];

const Env: React.FC = () => {
  const { gl, scene } = useThree();
  useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  }, [gl, scene]);
  return null;
};
const Scene: React.FC<{ p: Pal; t: number }> = ({ p, t }) => (
  <>
    <Env />
    <ambientLight intensity={0.15} />
    <directionalLight position={[4, 6, 5]} intensity={2.2} color="#FFFFFF" />
    <pointLight position={[-5, -2, 3]} intensity={30} color={p.glow} distance={20} />
    {/* hero: torus knot */}
    <mesh position={[0, 0.1, 0]} rotation={[0.4 + t * 0.2, t * 0.5, 0.2]}>
      <torusKnotGeometry args={[1.25, 0.42, 320, 48, 2, 3]} />
      <meshPhysicalMaterial color={p.hero} metalness={p.heroMetal} roughness={p.heroRough} clearcoat={1} clearcoatRoughness={0.05} transmission={p.heroMetal ? 0 : 0.6} thickness={1.2} ior={1.45} />
    </mesh>
    {/* satellites */}
    <mesh position={[-3.6, 1.4, -0.6]}><sphereGeometry args={[0.7, 96, 96]} /><meshPhysicalMaterial color={p.a} metalness={0.2} roughness={0.15} clearcoat={1} /></mesh>
    <mesh position={[3.5, -1.2, -0.2]} rotation={[0.6, 0.4, 0.9]}><capsuleGeometry args={[0.38, 1.2, 16, 48]} /><meshPhysicalMaterial color={p.b} metalness={0.6} roughness={0.25} clearcoat={1} /></mesh>
    <mesh position={[3.2, 1.7, -1]} rotation={[1.2, 0.3, 0]}><torusGeometry args={[0.6, 0.14, 48, 128]} /><meshPhysicalMaterial color={p.hero} metalness={p.heroMetal} roughness={0.15} clearcoat={1} /></mesh>
    <mesh position={[-3.1, -1.6, 0.2]} rotation={[0.5, 0.7, 0.2]}><boxGeometry args={[0.8, 0.8, 0.8]} /><meshPhysicalMaterial color={p.a} metalness={0.3} roughness={0.3} clearcoat={1} /></mesh>
    {Array.from({ length: 14 }, (_, i) => { const a = i * 2.4, r = 2.4 + (i % 4) * 0.5; return <mesh key={i} position={[Math.cos(a) * r, Math.sin(a * 1.3) * 1.6, Math.sin(a) * 1.5 - 1.5]}><sphereGeometry args={[0.06 + (i % 3) * 0.03, 24, 24]} /><meshStandardMaterial color={i % 2 ? p.glow : p.b} emissive={i % 2 ? p.glow : "#000"} emissiveIntensity={0.8} /></mesh>; })}
  </>
);

export const PaletteTest: React.FC = () => {
  const f = Math.min(useCurrentFrame(), PALS.length - 1);
  const p = PALS[f];
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 70% at 50% 45%, ${p.bg[0]} 0%, ${p.bg[1]} 80%)` }}>
      <div style={{ position: "absolute", left: 660, top: 250, width: 600, height: 600, borderRadius: "50%", background: p.glow, opacity: 0.18, filter: "blur(120px)" }} />
      <ThreeCanvas width={1920} height={1080} camera={{ position: [0, 0, 8.5], fov: 40 }} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping }} style={{ position: "absolute", inset: 0 }}>
        <Scene p={p} t={0.6} />
      </ThreeCanvas>
      <div style={{ position: "absolute", left: 90, top: 80, fontFamily: "'Geist Mono', monospace", fontSize: 24, color: p.sub }}>0{f + 1} / {p.name}</div>
      <div style={{ position: "absolute", left: 90, bottom: 90, fontFamily: "'Inter Tight', Inter, sans-serif", fontWeight: 600, fontSize: 84, letterSpacing: "-0.04em", color: p.text }}>Made by Claude.</div>
      <div style={{ position: "absolute", right: 90, bottom: 100, display: "flex", gap: 14 }}>{[p.bg[0], p.hero, p.a, p.b, p.glow].map((c, i) => <span key={i} style={{ width: 54, height: 54, borderRadius: 14, background: c, border: "1px solid rgba(255,255,255,0.15)" }} />)}</div>
    </AbsoluteFill>
  );
};
