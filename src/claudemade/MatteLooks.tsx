// Direction test: the Spotify-style discipline — flat near-black, clean white type, ONE signature accent used
// sparingly, matte elements with soft light (no chrome, no glare, no bloom). Four key frames.
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export const MATTE_LOOKS = { frames: 4, fps: 30, width: 1920, height: 1080 };
const W = 1920, H = 1080;
export const K = { bg: "#0A0A0A", card: "#161616", line: "#262626", white: "#FFFFFF", grey: "#A7A7A7", accent: "#3D6BFF" };
const T = "'Inter Tight', Inter, sans-serif", F = "Figtree, Inter, sans-serif", M = "'Geist Mono', monospace";

const Env: React.FC = () => {
  const { gl, scene } = useThree();
  useMemo(() => { const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; }, [gl, scene]);
  return null;
};
const Rig: React.FC<{ children: React.ReactNode; cam?: [number, number, number] }> = ({ children, cam = [0, 0, 9] }) => (
  <ThreeCanvas width={W} height={H} camera={{ position: cam, fov: 38 }} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 0.9 }} style={{ position: "absolute", inset: 0 }}>
    <Env />
    <ambientLight intensity={0.25} />
    <directionalLight position={[3, 5, 6]} intensity={1.6} />
    <directionalLight position={[-6, -2, 2]} intensity={0.35} />
    {children}
  </ThreeCanvas>
);
// matte, soft-touch materials
const Acc: React.FC = () => <meshStandardMaterial color={K.accent} roughness={0.55} metalness={0} envMapIntensity={0.4} />;
const Dark: React.FC = () => <meshStandardMaterial color="#1C1C1C" roughness={0.6} metalness={0} envMapIntensity={0.5} />;
const Light: React.FC = () => <meshStandardMaterial color="#EDEDED" roughness={0.5} metalness={0} envMapIntensity={0.4} />;

const Page: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill style={{ background: K.bg, overflow: "hidden" }}>{children}</AbsoluteFill>;
const Head: React.FC<{ children: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({ children, size = 220, style }) => (
  <div style={{ fontFamily: T, fontWeight: 800, fontSize: size, letterSpacing: "-0.05em", lineHeight: 0.9, color: K.white, ...style }}>{children}</div>
);
const ClaudeMark: React.FC<{ size: number; color?: string }> = ({ size, color = K.accent }) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100">
    {Array.from({ length: 11 }, (_, i) => {
      const a = (i / 11) * Math.PI * 2 + 0.2, len = 44 + (i % 3) * 3, w = 10 - (i % 2) * 1.5, x = Math.cos(a), y = Math.sin(a), nx = -y, ny = x;
      return <path key={i} d={`M${nx * w * 0.5} ${ny * w * 0.5} L${x * len + nx * 1.6} ${y * len + ny * 1.6} L${x * len - nx * 1.6} ${y * len - ny * 1.6} L${-nx * w * 0.5} ${-ny * w * 0.5}Z`} fill={color} />;
    })}
    <circle r={11} fill={color} />
  </svg>
);

const shots: (() => React.ReactNode)[] = [
  // 1 · Stop scrolling — one big matte accent sphere, white type cut across it
  () => (
    <Page>
      <Rig>
        <mesh position={[2.4, 0, -1]}><sphereGeometry args={[2.6, 128, 128]} /><Acc /></mesh>
        <mesh position={[-3.6, -2.0, 0.5]}><sphereGeometry args={[0.45, 64, 64]} /><Light /></mesh>
        <mesh position={[4.9, 2.6, 0.5]} rotation={[0.6, 0.4, 0]}><torusGeometry args={[0.5, 0.16, 48, 128]} /><Dark /></mesh>
      </Rig>
      <div style={{ position: "absolute", left: 140, top: 300 }}><Head size={300}>Stop<br />scrolling.</Head></div>
    </Page>
  ),
  // 2 · Built by Claude — clean grid of matte pills, one in accent
  () => (
    <Page>
      <Rig cam={[0, 0, 10]}>
        {Array.from({ length: 30 }, (_, i) => { const c = i % 10, r = Math.floor(i / 10); return <mesh key={i} position={[-4.95 + c * 1.1, -0.8 - r * 1.1, 0]} rotation={[0, 0, Math.PI / 2 * (c % 2)]}><capsuleGeometry args={[0.28, 0.4, 12, 48]} />{i === 17 ? <Acc /> : i % 7 === 0 ? <Light /> : <Dark />}</mesh>; })}
      </Rig>
      <div style={{ position: "absolute", left: 140, top: 150 }}>
        <div style={{ fontFamily: F, fontWeight: 500, fontSize: 44, color: K.grey, marginBottom: 18 }}>Everything you're seeing right now</div>
        <Head size={190}>was built by <span style={{ color: K.accent }}>Claude.</span></Head>
      </div>
    </Page>
  ),
  // 3 · Cut to the beat — matte bars, smooth, one accent
  () => (
    <Page>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 32 }, (_, i) => { const h = 80 + Math.abs(Math.sin(i * 0.55) * Math.cos(i * 0.23)) * 460; return <rect key={i} x={140 + i * 51} y={940 - h} width={34} height={h} rx={17} fill={i === 14 ? K.accent : i % 5 === 0 ? "#3A3A3A" : "#242424"} />; })}
      </svg>
      <div style={{ position: "absolute", left: 140, top: 150 }}><Head size={190}>Cut to<br />the <span style={{ color: K.accent }}>beat.</span></Head></div>
      <div style={{ position: "absolute", right: 140, top: 170, fontFamily: M, fontSize: 24, color: K.grey }}>136 BPM · 4/4</div>
    </Page>
  ),
  // 4 · CTA
  () => (
    <Page>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <ClaudeMark size={140} />
        <div style={{ marginTop: 56, textAlign: "center", fontFamily: F, fontWeight: 500, fontSize: 96, lineHeight: 1.12, letterSpacing: "-0.015em", color: K.white }}>
          Comment <span style={{ fontWeight: 800, color: K.accent }}>"CLAUDE"</span> to get<br />the exact prompt
        </div>
      </AbsoluteFill>
    </Page>
  ),
];

export const MatteLooks: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: K.bg }}>{shots[Math.min(f, shots.length - 1)]()}</AbsoluteFill>;
};
