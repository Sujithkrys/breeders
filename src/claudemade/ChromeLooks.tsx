// "Built by Claude" — Chrome & Ultramarine. Big kinetic headlines (heavy Inter Tight, chrome or white with
// ultramarine) layered over real 3D elements (Three.js physical materials + a procedural studio environment):
// chrome knots, glass spheres, light tubes, shattering cubes, equalizer bars, a 3D "30". One still per shot (esheet).
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export const CHROME_LOOKS = { frames: 16, fps: 30, width: 1920, height: 1080 };
const W = 1920, H = 1080;
export const C = { bg0: "#0B0D14", bg1: "#020203", blue: "#2B3BFF", blue2: "#5C6BFF", chrome: "#C9CED8", white: "#F2F3F6", sub: "#8B90A0" };
const T = "'Inter Tight', Inter, sans-serif", F = "Figtree, Inter, sans-serif", M = "'Geist Mono', monospace";
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------- 3D ----------
const Env: React.FC = () => {
  const { gl, scene } = useThree();
  useMemo(() => { const pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; }, [gl, scene]);
  return null;
};
const Rig: React.FC<{ children: React.ReactNode; cam?: [number, number, number]; fov?: number }> = ({ children, cam = [0, 0, 8.5], fov = 40 }) => (
  <ThreeCanvas width={W} height={H} camera={{ position: cam, fov }} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping }} style={{ position: "absolute", inset: 0 }}>
    <Env />
    <ambientLight intensity={0.12} />
    <directionalLight position={[4, 6, 5]} intensity={2} />
    <pointLight position={[-5, -2, 3]} intensity={40} color={C.blue} distance={22} />
    <pointLight position={[5, 3, -2]} intensity={25} color={C.blue2} distance={18} />
    {children}
  </ThreeCanvas>
);
const Chrome: React.FC<{ rough?: number }> = ({ rough = 0.12 }) => <meshPhysicalMaterial color={C.chrome} metalness={1} roughness={rough} clearcoat={1} clearcoatRoughness={0.05} />;
const Blue: React.FC = () => <meshPhysicalMaterial color={C.blue} metalness={0.2} roughness={0.15} clearcoat={1} />;
const Glass: React.FC<{ tint?: string }> = ({ tint = "#DCE2FF" }) => <meshPhysicalMaterial color={tint} metalness={0} roughness={0.02} transmission={1} thickness={1.4} ior={1.5} clearcoat={1} attenuationColor={C.blue} attenuationDistance={3} />;
const Glow: React.FC<{ c?: string; k?: number }> = ({ c = C.blue2, k = 2.5 }) => <meshStandardMaterial color={c} emissive={c} emissiveIntensity={k} toneMapped={false} />;

// ---------- type ----------
const chromeText: React.CSSProperties = { backgroundImage: "linear-gradient(180deg, #FFFFFF 0%, #C9CED8 38%, #5A6070 52%, #E6E9F0 66%, #9AA1B2 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: "drop-shadow(0 10px 30px rgba(43,59,255,0.35))" };
const Head: React.FC<{ children: React.ReactNode; size?: number; chrome?: boolean; color?: string; style?: React.CSSProperties }> = ({ children, size = 260, chrome, color = C.white, style }) => (
  <div style={{ fontFamily: T, fontWeight: 800, fontSize: size, letterSpacing: "-0.05em", lineHeight: 0.88, textAlign: "center", ...(chrome ? chromeText : { color, textShadow: `0 0 40px ${color === C.blue ? "rgba(43,59,255,0.6)" : "rgba(255,255,255,0.15)"}` }), ...style }}>{children}</div>
);
const Lead: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => <div style={{ fontFamily: F, fontWeight: 600, fontSize: 48, color: C.sub, letterSpacing: "-0.01em", textAlign: "center", ...style }}>{children}</div>;
const Mid: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", ...style }}>{children}</AbsoluteFill>;
const Stage: React.FC<{ children: React.ReactNode; glow?: [number, number] }> = ({ children, glow = [960, 540] }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 75% at 50% 45%, ${C.bg0} 0%, ${C.bg1} 80%)`, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: glow[0] - 380, top: glow[1] - 380, width: 760, height: 760, borderRadius: "50%", background: C.blue, opacity: 0.16, filter: "blur(130px)" }} />
    {children}
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.06, mixBlendMode: "screen", pointerEvents: "none" }}><filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter><rect width="100%" height="100%" filter="url(#g)" /></svg>
  </AbsoluteFill>
);
const ClaudeMark: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={{ overflow: "visible", filter: "drop-shadow(0 0 24px rgba(43,59,255,0.7))" }}>
    <defs><linearGradient id="cmc" x1="0" y1="-50" x2="0" y2="50" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.45" stopColor="#C9CED8" /><stop offset="0.55" stopColor="#5A6070" /><stop offset="1" stopColor="#E6E9F0" /></linearGradient></defs>
    {Array.from({ length: 11 }, (_, i) => {
      const a = (i / 11) * Math.PI * 2 + 0.2, len = 44 + (i % 3) * 3, w = 10 - (i % 2) * 1.5, x = Math.cos(a), y = Math.sin(a), nx = -y, ny = x;
      return <path key={i} d={`M${nx * w * 0.5} ${ny * w * 0.5} L${x * len + nx * 1.6} ${y * len + ny * 1.6} L${x * len - nx * 1.6} ${y * len - ny * 1.6} L${-nx * w * 0.5} ${-ny * w * 0.5}Z`} fill="url(#cmc)" />;
    })}
    <circle r={11} fill={C.blue} />
  </svg>
);

const shots: (() => React.ReactNode)[] = [
  // 1 · STOP — chrome knot behind huge chrome type
  () => (
    <Stage>
      <Rig><mesh rotation={[0.5, 0.6, 0.2]} scale={1.35}><torusKnotGeometry args={[1.25, 0.42, 320, 48, 2, 3]} /><Chrome /></mesh></Rig>
      <Mid><Head size={420} chrome>STOP</Head></Mid>
    </Stage>
  ),
  // 2 · SCROLLING. — capsules streaking past
  () => (
    <Stage>
      <Rig>
        {Array.from({ length: 9 }, (_, i) => <mesh key={i} position={[-6 + i * 1.6, (hash(i) - 0.5) * 5, -1 - hash(i + 3) * 3]} rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.18 + hash(i) * 0.2, 1.4 + hash(i + 1) * 1.6, 12, 48]} />{i % 3 ? <Chrome /> : <Blue />}</mesh>)}
      </Rig>
      <div style={{ position: "absolute", left: 0, right: 0, top: 380, height: 300, background: "linear-gradient(90deg, transparent, rgba(92,107,255,0.15), transparent)", filter: "blur(20px)" }} />
      <Mid><Head size={250} style={{ transform: "skewX(-8deg)" }}>SCROLLING.</Head></Mid>
    </Stage>
  ),
  // 3 · everything you're seeing… BUILT BY CLAUDE. — a field of chrome spheres
  () => (
    <Stage>
      <Rig cam={[0, 2.5, 9]}>
        {Array.from({ length: 63 }, (_, i) => { const x = (i % 9) - 4, z = Math.floor(i / 9) - 3; return <mesh key={i} position={[x * 1.1, -2 + Math.sin(x * 0.8 + z) * 0.4, z * 1.1 - 2]}><sphereGeometry args={[0.32, 48, 48]} />{(x + z) % 5 === 0 ? <Blue /> : <Chrome rough={0.18} />}</mesh>; })}
      </Rig>
      <Mid style={{ top: -120 }}><Lead>everything you're seeing right now</Lead><Head size={200} style={{ marginTop: 20 }}>BUILT BY <span style={{ color: C.blue2 }}>CLAUDE.</span></Head></Mid>
    </Stage>
  ),
  // 4 · the Claude mark, assembled from chrome shards
  () => (
    <Stage>
      <Rig>
        {Array.from({ length: 40 }, (_, i) => { const a = hash(i) * Math.PI * 2, r = 2.6 + hash(i + 1) * 2.5; return <mesh key={i} position={[Math.cos(a) * r, Math.sin(a) * r * 0.6, -1 - hash(i + 2) * 3]} rotation={[hash(i) * 3, hash(i + 4) * 3, 0]}><tetrahedronGeometry args={[0.12 + hash(i + 5) * 0.18]} />{i % 4 ? <Chrome /> : <Blue />}</mesh>; })}
      </Rig>
      <Mid><ClaudeMark size={420} /></Mid>
    </Stage>
  ),
  // 5 · NO EDITING APP. — a chrome cube shattering into cubes
  () => (
    <Stage>
      <Rig>
        {Array.from({ length: 64 }, (_, i) => { const x = (i % 4) - 1.5, y = (Math.floor(i / 4) % 4) - 1.5, z = Math.floor(i / 16) - 1.5, d = Math.hypot(x, y, z), k = 0.55; return <mesh key={i} position={[x * 0.5 * (1 + k * d * 0.9) + 2.6, y * 0.5 * (1 + k * d * 0.9), z * 0.5 * (1 + k * d * 0.9)]} rotation={[k * hash(i) * 2, k * hash(i + 1) * 2, 0]}><boxGeometry args={[0.44, 0.44, 0.44]} />{i % 7 ? <Chrome rough={0.15} /> : <Blue />}</mesh>; })}
      </Rig>
      <div style={{ position: "absolute", left: 120, top: 360 }}><Head size={170} style={{ textAlign: "left" }}>NO<br />EDITING<br /><span style={{ color: C.blue2 }}>APP.</span></Head></div>
    </Stage>
  ),
  // 6 · NO 3D SOFTWARE. — chrome torus with a glowing wireframe twin
  () => (
    <Stage>
      <Rig>
        <mesh position={[-2.4, 0, 0]} rotation={[1.1, 0.3, 0]}><torusGeometry args={[1.5, 0.55, 64, 160]} /><Chrome /></mesh>
        <mesh position={[-2.4, 0, 0]} rotation={[1.1, 0.3, 0]} scale={1.18}><torusGeometry args={[1.5, 0.55, 18, 40]} /><meshBasicMaterial color={C.blue2} wireframe transparent opacity={0.6} /></mesh>
      </Rig>
      <div style={{ position: "absolute", right: 120, top: 360 }}><Head size={170} style={{ textAlign: "right" }}>NO<br />3D<br /><span style={{ color: C.blue2 }}>SOFTWARE.</span></Head></div>
    </Stage>
  ),
  // 7 · JUST CODE. — a glass slab with code, chrome rings around it
  () => (
    <Stage>
      <Rig>
        <mesh rotation={[0.2, -0.5, 0.1]} position={[0, 0, -1]}><boxGeometry args={[5.4, 3.2, 0.25]} /><Glass /></mesh>
        <mesh position={[-3.6, 1.6, 0]} rotation={[1.2, 0.2, 0]}><torusGeometry args={[0.5, 0.12, 32, 96]} /><Chrome /></mesh>
        <mesh position={[3.7, -1.5, 0.5]} rotation={[0.4, 1.0, 0]}><torusGeometry args={[0.7, 0.16, 32, 96]} /><Chrome /></mesh>
      </Rig>
      <div style={{ position: "absolute", left: 600, top: 330, fontFamily: M, fontSize: 30, lineHeight: 1.7, color: "rgba(242,243,246,0.8)", whiteSpace: "pre", transform: "perspective(1400px) rotateY(-24deg)" }}>
        <span style={{ color: C.blue2 }}>const</span> knot = chrome(torusKnot(2, 3));{"\n"}knot.bend(<span style={{ color: "#9DA8FF" }}>t</span> * 0.6).float(<span style={{ color: "#9DA8FF" }}>0.4</span>);{"\n"}glass.spheres(<span style={{ color: "#9DA8FF" }}>12</span>).orbit(knot);{"\n"}light.tubes(<span style={{ color: "#9DA8FF" }}>5</span>).sweep();{"\n"}cut.toBeat(<span style={{ color: "#9DA8FF" }}>136</span>);
      </div>
      <Mid style={{ top: 330 }}><Head size={190} chrome>JUST CODE.</Head></Mid>
    </Stage>
  ),
  // 8 · CHROME THAT BENDS. — a knot twisting
  () => (
    <Stage>
      <Rig><mesh rotation={[0.2, 0.9, 0.4]} scale={1.5} position={[0, 0.2, 0]}><torusKnotGeometry args={[1.0, 0.36, 400, 48, 3, 5]} /><Chrome /></mesh></Rig>
      <Mid style={{ top: 330 }}><Head size={170}>CHROME THAT <span style={{ ...chromeText }}>BENDS.</span></Head></Mid>
    </Stage>
  ),
  // 9 · GLASS THAT FLOATS. — glass spheres in ultramarine light
  () => (
    <Stage glow={[960, 520]}>
      <Rig>
        {[[-2.6, 0.8, 0, 1.1], [0.4, -0.3, 1, 1.5], [2.9, 1.0, -1, 0.9], [-0.9, 1.9, -2, 0.6], [1.9, -1.8, 0, 0.55], [-3.4, -1.6, -1, 0.5]].map(([x, y, z, r], i) => <mesh key={i} position={[x, y, z]}><sphereGeometry args={[r, 96, 96]} /><Glass /></mesh>)}
        <mesh position={[0, 0, -4]}><planeGeometry args={[30, 20]} /><meshBasicMaterial color="#0B0F3A" /></mesh>
      </Rig>
      <Mid style={{ top: 360 }}><Head size={170}>GLASS THAT <span style={{ color: C.blue2 }}>FLOATS.</span></Head></Mid>
    </Stage>
  ),
  // 10 · LIGHT THAT MOVES. — glowing tubes sweeping through
  () => {
    const curves = [0, 1, 2, 3, 4].map((i) => new THREE.CatmullRomCurve3(Array.from({ length: 7 }, (_, j) => new THREE.Vector3(-7 + j * 2.3, Math.sin(j * 0.9 + i) * (1.2 + i * 0.3) - 0.3 + i * 0.15, -1 - i * 0.7))));
    return (
      <Stage>
        <Rig>{curves.map((cv, i) => <mesh key={i}><tubeGeometry args={[cv, 200, 0.04 + (i === 2 ? 0.05 : 0), 16, false]} /><Glow c={i === 2 ? "#FFFFFF" : i % 2 ? C.blue : C.blue2} k={i === 2 ? 3 : 2.2} /></mesh>)}</Rig>
        <Mid style={{ top: 360 }}><Head size={170}>LIGHT THAT <span style={{ color: C.blue2 }}>MOVES.</span></Head></Mid>
      </Stage>
    );
  },
  // 11 · EVERY ONE OF THEM. — the whole cast lined up
  () => (
    <Stage>
      <Rig cam={[0, 0.6, 9]}>
        <mesh position={[-4.2, 0.4, 0]} rotation={[0.4, 0.5, 0]} scale={0.45}><torusKnotGeometry args={[1.25, 0.42, 240, 40, 2, 3]} /><Chrome /></mesh>
        <mesh position={[-2.1, 0.4, 0]}><sphereGeometry args={[0.6, 64, 64]} /><Glass /></mesh>
        <mesh position={[0, 0.4, 0]} rotation={[0.5, 0.7, 0]}><boxGeometry args={[0.9, 0.9, 0.9]} /><Blue /></mesh>
        <mesh position={[2.1, 0.4, 0]} rotation={[1.2, 0.3, 0]}><torusGeometry args={[0.55, 0.18, 48, 128]} /><Chrome /></mesh>
        <mesh position={[4.2, 0.4, 0]} rotation={[0, 0, 0.6]}><capsuleGeometry args={[0.3, 0.9, 16, 48]} /><Chrome /></mesh>
        <mesh position={[0, -0.6, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[14, 0.02]} /><Glow c={C.blue2} k={1.5} /></mesh>
      </Rig>
      {["KNOT", "GLASS", "CUBE", "RING", "PILL"].map((n, i) => <div key={n} style={{ position: "absolute", left: 960 + (i - 2) * 352 - 80, top: 700, width: 160, textAlign: "center", fontFamily: M, fontSize: 22, color: C.sub }}>0{i + 1} {n}</div>)}
      <div style={{ position: "absolute", left: 0, right: 0, top: 160 }}><Head size={150}>CLAUDE BUILT <span style={{ color: C.blue2 }}>EVERY ONE.</span></Head></div>
    </Stage>
  ),
  // 12 · FRAME BY FRAME. — the knot's rotation as a contact strip of frames
  () => (
    <Stage>
      <Rig cam={[0, 0, 10]}>
        {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[-5 + i * 2, 0, 0]} rotation={[0.3, i * 0.5, 0.2]} scale={0.55}><torusKnotGeometry args={[1.25, 0.42, 200, 32, 2, 3]} />{i === 3 ? <Blue /> : <Chrome />}</mesh>)}
      </Rig>
      {Array.from({ length: 6 }, (_, i) => <div key={i} style={{ position: "absolute", left: 960 + (i - 2.5) * 302 - 130, top: 410, width: 260, height: 260, border: `2px solid ${i === 3 ? C.blue2 : "rgba(242,243,246,0.18)"}`, borderRadius: 14 }}><div style={{ position: "absolute", left: 10, top: 8, fontFamily: M, fontSize: 18, color: C.sub }}>{String(i * 6).padStart(4, "0")}</div></div>)}
      <div style={{ position: "absolute", left: 0, right: 0, top: 150 }}><Head size={170}>FRAME BY <span style={{ color: C.blue2 }}>FRAME.</span></Head></div>
    </Stage>
  ),
  // 13 · CUT TO THE BEAT. — chrome equalizer bars
  () => (
    <Stage>
      <Rig cam={[0, 3, 10]}>
        {Array.from({ length: 24 }, (_, i) => { const h = 0.4 + Math.abs(Math.sin(i * 0.7) * Math.cos(i * 0.31)) * 3.4; return <mesh key={i} position={[-5.75 + i * 0.5, -2 + h / 2, 0]}><boxGeometry args={[0.32, h, 0.32]} />{h > 2.6 ? <Blue /> : <Chrome rough={0.18} />}</mesh>; })}
      </Rig>
      <div style={{ position: "absolute", left: 0, right: 0, top: 140 }}><Head size={190}>CUT TO THE <span style={{ color: C.blue2 }}>BEAT.</span></Head></div>
    </Stage>
  ),
  // 14 · 30 SECONDS. — a big chrome numeral with orbiting spheres
  () => (
    <Stage>
      <Rig>{Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * 4.2, Math.sin(a) * 1.2, Math.sin(a) * 2 - 1]}><sphereGeometry args={[0.16 + (i % 3) * 0.08, 32, 32]} />{i % 3 ? <Chrome /> : <Glow c={C.blue2} />}</mesh>; })}</Rig>
      <Mid><Head size={560} chrome>30</Head><Head size={110} style={{ marginTop: 10 }}>SECONDS.</Head></Mid>
    </Stage>
  ),
  // 15 · ONE CONVERSATION. — glass message bubbles around a chrome sphere
  () => (
    <Stage>
      <Rig><mesh><sphereGeometry args={[1.2, 96, 96]} /><Chrome /></mesh>{Array.from({ length: 5 }, (_, i) => { const a = (i / 5) * Math.PI * 2 + 0.3; return <mesh key={i} position={[Math.cos(a) * 3.4, Math.sin(a) * 1.6, Math.sin(a * 2) - 0.5]} rotation={[0, -a * 0.3, 0]}><boxGeometry args={[1.6, 0.6, 0.1]} /><Glass /></mesh>; })}</Rig>
      {[["make the chrome bend", 330, 300], ["add glass that floats", 1300, 330], ["cut it to the beat", 360, 760], ["render it in 4K", 1290, 760]].map(([t, x, y]) => <div key={t as string} style={{ position: "absolute", left: x as number, top: y as number, fontFamily: F, fontWeight: 600, fontSize: 28, color: C.white, opacity: 0.85 }}>{t as string}</div>)}
      <Mid style={{ top: 360 }}><Head size={160}>ONE <span style={{ color: C.blue2 }}>CONVERSATION.</span></Head></Mid>
    </Stage>
  ),
  // 16 · CTA
  () => (
    <Stage>
      <Rig><mesh position={[0, 1.3, -1]} rotation={[1.3, 0.1, 0]}><torusGeometry args={[1.5, 0.05, 32, 200]} /><Glow c={C.blue2} k={2} /></mesh></Rig>
      <Mid>
        <ClaudeMark size={170} />
        <div style={{ marginTop: 56, textAlign: "center", fontFamily: F, fontWeight: 500, fontSize: 96, lineHeight: 1.12, letterSpacing: "-0.015em", color: C.white }}>
          Comment <span style={{ fontWeight: 800, color: C.blue2 }}>"CLAUDE"</span> to get<br />the exact prompt
        </div>
      </Mid>
    </Stage>
  ),
];

export const ChromeLooks: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: C.bg1 }}>{shots[Math.min(f, shots.length - 1)]()}</AbsoluteFill>;
};
