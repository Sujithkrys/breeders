// The shared 3D stage of the Charminar film: looks (sky, fog, light per age and mood), the clean sky dome, renderer
// setup, the camera, and the three merged-mesh materials — "solid" (flat-shaded diorama), "soft" (smooth toon for
// animals), "glow" (lamps, fire, lit windows). Board, Film and the sheets all draw through these.
import { useThree } from "@react-three/fiber";
import React from "react";
import * as THREE from "three";
import { L1 } from "../../../src/cyclone2/stage";
import { V3 } from "./build";

export type Look = { sky: [string, string]; fog: [string, number, number]; hemi: [string, string, number]; sun: [string, number, V3]; lit: number; points?: [V3, string, number][] };
export const LOOKS: Record<string, Look> = {
  dusk: { sky: ["#1B3A8F", "#F39A63"], fog: ["#E8A88A", 230, 760], hemi: ["#8496DC", "#4A3A44", 0.85], sun: ["#FFB27A", 1.0, [-130, 60, -110]], lit: 1 },
  night: { sky: ["#070D22", "#1C2A52"], fog: ["#141C36", 240, 900], hemi: ["#3A4A80", "#101420", 0.5], sun: ["#9FB4FF", 0.5, [-80, 120, -60]], lit: 0 },
  day: { sky: ["#2F74D0", "#9CC4EC"], fog: ["#B4D0EC", 240, 780], hemi: ["#DCE8FF", "#8A8A6A", 1.0], sun: ["#FFFFFF", 1.7, [70, 120, -90]], lit: 0 },
  storm: { sky: ["#23262F", "#8A5A44"], fog: ["#5A4E4A", 200, 700], hemi: ["#8A8EA0", "#3A3530", 0.7], sun: ["#FFC890", 0.7, [-100, 80, -60]], lit: 0 },
  monsoon: { sky: ["#3E4E5E", "#8A9AA4"], fog: ["#8A98A2", 140, 520], hemi: ["#B8C4CC", "#5A6050", 0.95], sun: ["#E8EEF2", 0.7, [-60, 120, -80]], lit: 0 },
  y25: { sky: ["#3A7CC8", "#C4DCE6"], fog: ["#BCD4DC", 240, 780], hemi: ["#E0ECE8", "#6A7A5A", 1.0], sun: ["#FFF6E6", 1.6, [-70, 110, -90]], lit: 0 },
  y100: { sky: ["#3E86C0", "#C4E0BC"], fog: ["#C2DCBE", 240, 780], hemi: ["#D8F0D8", "#4E6A3A", 1.0], sun: ["#FFF2D6", 1.6, [-70, 110, -90]], lit: 0 },
  y500: { sky: ["#2E7EC4", "#BFE6C8"], fog: ["#B4D8B4", 220, 760], hemi: ["#D8F4D0", "#3E5A2A", 1.0], sun: ["#FFF0C8", 1.7, [-80, 100, -90]], lit: 0 },
  night500: { sky: ["#060C1E", "#1A2A4A"], fog: ["#101830", 120, 600], hemi: ["#6A80BC", "#141A24", 1.0], sun: ["#C8D8FF", 1.3, [-40, 90, -100]], lit: 0 },
  golden: { sky: ["#4A86D0", "#FFB25A"], fog: ["#F2C088", 240, 760], hemi: ["#FFE0B0", "#4A5A2A", 0.85], sun: ["#FFC070", 2.0, [-110, 50, -90]], lit: 0 },
  shop: { sky: ["#2A2220", "#2A2220"], fog: ["#2A2220", 50, 100], hemi: ["#FFE6C0", "#5A4030", 0.55], sun: ["#FFD8A0", 0.5, [2, 5, 6]], lit: 1, points: [[[1.3, 3.2, 0.9], "#FFC880", 6]] },
  shopOld: { sky: ["#2A2826", "#2A2826"], fog: ["#2A2826", 50, 100], hemi: ["#A8B0B8", "#2A2826", 0.5], sun: ["#FFF0D8", 1.3, [-6, 3, 5]], lit: 0 },
  lab: { sky: ["#2F5FF5", "#9CC2FF"], fog: ["#9CC2FF", 500, 1000], hemi: ["#FFFFFF", "#8A8A9A", 1.0], sun: ["#FFF6E8", 1.4, [4, 8, 6]], lit: 0 },
  soil: { sky: ["#3E8A5A", "#C8E6B0"], fog: ["#C8E6B0", 500, 1000], hemi: ["#F0F4E8", "#4A3A2A", 1.0], sun: ["#FFF6E0", 1.3, [3, 8, 6]], lit: 0 },
  soilGold: { sky: ["#C86A2A", "#FFD08A"], fog: ["#FFD08A", 500, 1000], hemi: ["#FFE6C0", "#4A3020", 0.9], sun: ["#FFC070", 1.8, [-3, 6, 6]], lit: 0 },
};
export type Cam = { pos: V3; target: V3; fov: number };

const SKY = () => new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, toneMapped: false, fog: false,
  uniforms: { uA: { value: new THREE.Color() }, uB: { value: new THREE.Color() } },
  vertexShader: `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `uniform vec3 uA; uniform vec3 uB; varying vec3 vP; void main(){ float y = normalize(vP).y; gl_FragColor = vec4(mix(uB, uA, pow(smoothstep(-0.02, 0.75, y), 0.8)), 1.0);
  #include <colorspace_fragment>
  }` });
export const Sky: React.FC<{ a: string; b: string }> = ({ a, b }) => {
  const { camera } = useThree();
  const m = React.useMemo(SKY, []);
  m.uniforms.uA.value.set(a); m.uniforms.uB.value.set(b);
  return <mesh ref={L1} material={m} position={camera.position.clone()} renderOrder={-10} frustumCulled={false}><sphereGeometry args={[2500, 64, 32]} /></mesh>;
};
export const GL: React.FC<{ fog: Look["fog"] }> = ({ fog }) => {
  const { gl, scene } = useThree();
  gl.toneMapping = THREE.NoToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
  scene.fog = new THREE.Fog(fog[0], fog[1], fog[2]);
  return null;
};
export const CamSet: React.FC<Cam> = ({ pos, target, fov }) => {
  const { camera } = useThree(); const c = camera as THREE.PerspectiveCamera;
  const dist = Math.hypot(pos[0] - target[0], pos[1] - target[1], pos[2] - target[2]);
  c.fov = fov; c.near = dist < 8 ? 0.05 : pos[1] < 5 ? 0.3 : 1; c.far = 3000; c.layers.enableAll();
  c.position.set(...pos); c.lookAt(...target); c.updateProjectionMatrix();
  return null;
};
export const WIND = { value: 0 };
const SWAY = `
  float leaf = step(color.r, 0.33) * step(color.r * 1.15, color.g) * step(color.b * 1.15, color.g) * step(0.06, color.g);
  float hgt = clamp(position.y / 9.0, 0.0, 1.0);
  float ph = uWind * 1.6 + position.x * 0.11 + position.z * 0.07;
  transformed.x += leaf * hgt * (sin(ph) * 0.14 + sin(ph * 2.3 + 1.7) * 0.05);
  transformed.z += leaf * hgt * cos(ph * 0.8 + 0.6) * 0.09;
`;
const windy = <M extends THREE.Material>(m: M) => {
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uWind = WIND;
    sh.vertexShader = "uniform float uWind;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>" + SWAY);
  };
  return m;
};
export const SOLID = windy(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
export const NORMALS = windy(new THREE.MeshNormalMaterial({ side: THREE.DoubleSide }));
(NORMALS as THREE.Material & { defines?: Record<string, string> }).defines = { USE_COLOR: "" };
export const GLOW = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: false });
// three soft bands of light for the animals: shade, mid, lit
const ramp = (() => { const d = new Uint8Array([90, 90, 90, 255, 175, 175, 175, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
export const SOFT = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp });
// dust and smoke: soft, see-through, never hiding the ink lines behind them
export const HAZE = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.55, depthWrite: false });

export const Meshes: React.FC<{ g: Partial<Record<"solid" | "glow" | "soft" | "haze", THREE.BufferGeometry>>; shadows?: boolean }> = ({ g, shadows = true }) => (
  <>
    {g.solid ? <mesh geometry={g.solid} material={SOLID} castShadow={shadows} receiveShadow /> : null}
    {g.soft ? <mesh geometry={g.soft} material={SOFT} castShadow={shadows} receiveShadow /> : null}
    {g.glow ? <mesh ref={L1} geometry={g.glow} material={GLOW} /> : null}
    {g.haze ? <mesh ref={L1} geometry={g.haze} material={HAZE} renderOrder={5} /> : null}
  </>
);
export const Lights: React.FC<{ look: Look; extra?: React.ReactNode }> = ({ look, extra }) => {
  const [sc, si, sp] = look.sun;
  return (
    <>
      <Sky a={look.sky[0]} b={look.sky[1]} />
      <hemisphereLight args={[look.hemi[0], look.hemi[1], look.hemi[2]]} />
      <directionalLight position={sp} intensity={si} color={sc} castShadow shadow-mapSize={[4096, 4096]} shadow-camera-left={-210} shadow-camera-right={210}
        shadow-camera-top={210} shadow-camera-bottom={-210} shadow-camera-near={1} shadow-camera-far={700} shadow-bias={-0.0005} shadow-normalBias={0.05} />
      {(look.points ?? []).map(([p, c, i], k) => <pointLight key={k} position={p} color={c} intensity={i} decay={2} />)}
      {extra}
    </>
  );
};
