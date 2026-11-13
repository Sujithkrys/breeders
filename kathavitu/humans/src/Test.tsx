// "Manushulu okkasaariga maayam aithe?" — the 3D look test: the Charminar + Laad Bazaar diorama from one locked aerial
// camera at four ages (now at dusk, 1 year, 100 years, 1,000 years), then the street at eye level now and at 100 years.
// Frame index = shot. Lighting and sky per age follow the film's colour arc: warm dusk → cool → green → golden.
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { SANS } from "../../../src/cyclone2/overlay";
import { L1, Post, VH, VW } from "../../../src/cyclone2/stage";
import { Builder, V3 } from "./build";
import { world } from "./city";

type Look = { sky: [string, string, string]; fog: [string, number, number]; hemi: [string, string, number]; sun: [string, number, V3]; lit: number };
const LOOKS: Record<string, Look> = {
  now: { sky: ["#1B3A8F", "#F39A63", "#3A2E48"], fog: ["#E8A88A", 230, 760], hemi: ["#8496DC", "#4A3A44", 0.85], sun: ["#FFB27A", 1.0, [-130, 60, -110]], lit: 1 },
  y1: { sky: ["#2F74D0", "#9CC4EC", "#4A5A6A"], fog: ["#B4D0EC", 240, 780], hemi: ["#DCE8FF", "#8A8A6A", 1.0], sun: ["#FFFFFF", 1.7, [70, 120, -90]], lit: 0 },
  y100: { sky: ["#3E86C0", "#C4E0BC", "#3E5A3A"], fog: ["#C2DCBE", 240, 780], hemi: ["#D8F0D8", "#4E6A3A", 1.0], sun: ["#FFF2D6", 1.6, [-70, 110, -90]], lit: 0 },
  y1000: { sky: ["#4A86D0", "#FFB25A", "#3E5A2A"], fog: ["#F2C088", 240, 760], hemi: ["#FFE0B0", "#4A5A2A", 0.85], sun: ["#FFC070", 2.0, [-110, 50, -90]], lit: 0 },
};
type Cam = { pos: V3; target: V3; fov: number };
const WIDE: Cam = { pos: [4, 46, -165], target: [0, 16, 0], fov: 50 };
const STREET: Cam = { pos: [-70, 2.6, -1.2], target: [0, 24, 0.6], fov: 52 };
const SHOTS: { Y: number; look: string; cam: Cam; label: string }[] = [
  { Y: 0, look: "now", cam: WIDE, label: "0 SEC" },
  { Y: 1, look: "y1", cam: WIDE, label: "1 YEAR" },
  { Y: 100, look: "y100", cam: WIDE, label: "100 YEARS" },
  { Y: 1000, look: "y1000", cam: WIDE, label: "1,000 YEARS" },
  { Y: 0, look: "now", cam: STREET, label: "0 SEC" },
  { Y: 100, look: "y100", cam: STREET, label: "100 YEARS" },
];
export const HUMANS_TEST = { fps: 30, width: VW, height: VH, frames: SHOTS.length };

const GL: React.FC<{ fog: Look["fog"] }> = ({ fog }) => {
  const { gl, scene } = useThree();
  gl.toneMapping = THREE.NoToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
  scene.fog = new THREE.Fog(fog[0], fog[1], fog[2]);
  return null;
};
const CamSet: React.FC<Cam> = ({ pos, target, fov }) => {
  const { camera } = useThree(); const c = camera as THREE.PerspectiveCamera;
  c.fov = fov; c.near = pos[1] < 5 ? 0.3 : 1; c.far = 3000; c.layers.enableAll();
  c.position.set(...pos); c.lookAt(...target); c.updateProjectionMatrix();
  return null;
};
// a clean sky: horizon glow up to the zenith colour, a big dome round the camera (no painted noise, which showed as
// faint blocks once the camera looked up at it)
const SKY = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, toneMapped: false, fog: false,
  uniforms: { uA: { value: new THREE.Color() }, uB: { value: new THREE.Color() } },
  vertexShader: `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `uniform vec3 uA; uniform vec3 uB; varying vec3 vP; void main(){ float y = normalize(vP).y; gl_FragColor = vec4(mix(uB, uA, pow(smoothstep(-0.02, 0.75, y), 0.8)), 1.0);
  #include <colorspace_fragment>
  }` });
const Sky: React.FC<{ a: string; b: string }> = ({ a, b }) => {
  const { camera } = useThree();
  SKY.uniforms.uA.value.set(a); SKY.uniforms.uB.value.set(b);
  return <mesh ref={L1} material={SKY} position={camera.position.clone()} renderOrder={-10} frustumCulled={false}><sphereGeometry args={[2500, 64, 32]} /></mesh>;
};
const SOLID = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
const GLOW = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: false });

const Scene: React.FC<{ Y: number; look: Look }> = ({ Y, look }) => {
  const geos = useMemo(() => { const b = new Builder(); world(b, Y, look.lit); const g = b.finish(); console.log("verts", b.verts); return g; }, [Y, look.lit]);
  const [sc, si, sp] = look.sun;
  return (
    <>
      <Sky a={look.sky[0]} b={look.sky[1]} />
      <hemisphereLight args={[look.hemi[0], look.hemi[1], look.hemi[2]]} />
      <directionalLight position={sp} intensity={si} color={sc} castShadow shadow-mapSize={[4096, 4096]} shadow-camera-left={-210} shadow-camera-right={210}
        shadow-camera-top={210} shadow-camera-bottom={-210} shadow-camera-near={1} shadow-camera-far={700} shadow-bias={-0.0005} shadow-normalBias={0.05} />
      {look.lit ? [[-17, -17], [17, -17], [-17, 17], [17, 17]].map(([x, z]) => <pointLight key={`${x}${z}`} position={[x, 5, z]} color="#FFB060" intensity={900} decay={2} />) : null}
      {look.lit ? <pointLight position={[-12, 40, 0]} color="#FFC890" intensity={1400} decay={2} /> : null}
      {geos.solid ? <mesh geometry={geos.solid} material={SOLID} castShadow receiveShadow /> : null}
      {geos.glow ? <mesh ref={L1} geometry={geos.glow} material={GLOW} /> : null}
    </>
  );
};

export const HumansTest: React.FC = () => {
  const f = useCurrentFrame(), s = SHOTS[Math.min(f, SHOTS.length - 1)], look = LOOKS[s.look];
  return (
    <AbsoluteFill style={{ background: look.sky[0] }}>
      <ThreeCanvas width={VW} height={VH} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} style={{ position: "absolute", inset: 0 }}>
        <GL fog={look.fog} />
        <CamSet {...s.cam} />
        <Scene Y={s.Y} look={look} />
        <Post strength={1} ink={0.55} fade={[200, 420]} />
      </ThreeCanvas>
      <div style={{ position: "absolute", left: 64, top: 120, fontFamily: SANS, fontWeight: 800, fontSize: 72, letterSpacing: -1, color: "#FF5A1F", textShadow: "0 4px 24px rgba(0,0,0,0.35)" }}>{s.label}</div>
    </AbsoluteFill>
  );
};
