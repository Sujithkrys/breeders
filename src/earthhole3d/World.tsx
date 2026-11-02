// "Bhoomi lo rendhram" in our combination (Remotion + Three.js, toon paint + ink outlines + a painted sky): the sets.
// Hyderabad cut open around the shaft (a detailed Charminar, the street, the ground's layers as real extruded rock),
// a drilling rig with a turning bit, the Earth sliced in half (NASA map in toon light, animated layers), the tunnel
// from inside, the swirling liquid core with field lines and a compass, the crystal chamber at the centre, the globe
// with the exit point in the Pacific. Every value is a function of t.
import React, { useMemo } from "react";
import * as THREE from "three";
import { useTextures } from "../cyclone/kit";
import { Arrow3D } from "../cyclone2/lab";
import { Ball, Box, Cyl, Flats, Person, tm, Tree } from "../cyclone2/kit2";
import { L1, NOISE, SUN, V3 } from "../cyclone2/stage";
import { Character } from "../lift/people";

export const C = { cream: "#E9D3A8", stone: "#D8BC8A", pave: "#D9C6A2", soil: "#9A6440", clay: "#C9874A", rock: "#8C8579", bed: "#5D5A68", orange: "#FF5A1F", blue: "#2F5FF5", glow: "#FF9A3C", ink: "#16181D" };
// Ravi: Josh's skin (blue-shirt look in toon), any Mixamo motion
export const Ravi: React.FC<{ p: V3; t: number; anim?: string; from?: "josh" | "elizabeth" | "megan" | "lewis" | "pete"; ry?: number; rot?: V3; s?: number }> = ({ p, t, anim = "idle", from, ry = 0, rot, s = 1 }) =>
  <Character toon who="josh" anim={anim} animFrom={from} t={t} p={p} ry={ry} rot={rot} scale={s} />;
export const Lights: React.FC = () => (<><ambientLight intensity={1.15} /><directionalLight position={[SUN[0] * 20, SUN[1] * 20, SUN[2] * 20]} intensity={1.5} /></>);
const Glow: React.FC<{ p: V3; r: number; c: string; o?: number; rot?: V3 }> = ({ p, r, c, o = 0.35, rot = [0, 0, 0] }) => (
  <mesh ref={L1} position={p} rotation={rot}><circleGeometry args={[r, 48]} /><meshBasicMaterial color={c} transparent opacity={o} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} /></mesh>
);

// ---------- the Charminar: square arcade, four minarets with balconies and domes, the upper storey and parapet ----------
const ArchFace: React.FC<{ w: number; h: number }> = ({ w, h }) => {
  const g = useMemo(() => {
    const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h * 0.62); s.quadraticCurveTo(-w / 2, h, 0, h); s.quadraticCurveTo(w / 2, h, w / 2, h * 0.62); s.lineTo(w / 2, 0); s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: false });
  }, [w, h]);
  return <mesh geometry={g} material={tm("#4A3A34")} />;
};
const Minaret: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Cyl p={[0, 2.3, 0]} r0={0.32} r1={0.26} h={4.6} c={C.cream} seg={16} />
    {[1.9, 3.0, 4.0].map((y) => (
      <group key={y}>
        <Cyl p={[0, y, 0]} r0={0.42} h={0.1} c={C.stone} seg={16} />
        {Array.from({ length: 8 }, (_, k) => <Box key={k} p={[Math.cos(k * 0.785) * 0.38, y + 0.14, Math.sin(k * 0.785) * 0.38]} s={[0.05, 0.2, 0.05]} c={C.cream} />)}
      </group>
    ))}
    <Cyl p={[0, 4.75, 0]} r0={0.24} h={0.3} c={C.cream} seg={12} />
    <Ball p={[0, 5.05, 0]} r={0.27} c={C.stone} s={[1, 1.15, 1]} />
    <Cyl p={[0, 5.42, 0]} r0={0.025} h={0.3} c="#C9A24A" />
  </group>
);
export const Charminar: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <Box p={[0, 0.12, 0]} s={[3.6, 0.24, 3.6]} c={C.stone} />
    <Box p={[0, 1.55, 0]} s={[3.0, 2.6, 3.0]} c={C.cream} />
    {[0, 1, 2, 3].map((k) => (
      <group key={k} rotation={[0, (k * Math.PI) / 2, 0]}>
        <group position={[0, 0.24, 1.47]}><ArchFace w={1.5} h={2.2} /></group>
        {[-1.1, 1.1].map((x) => <group key={x} position={[x, 1.7, 1.47]}><ArchFace w={0.35} h={0.6} /></group>)}
        {Array.from({ length: 7 }, (_, i) => <group key={i} position={[-1.2 + i * 0.4, 3.0, 1.47]}><ArchFace w={0.26} h={0.42} /></group>)}
        <Box p={[0, 2.9, 1.52]} s={[3.0, 0.06, 0.08]} c={C.stone} />
      </group>
    ))}
    <Box p={[0, 3.25, 0]} s={[3.2, 0.12, 3.2]} c={C.stone} />
    <Box p={[0, 3.55, 0]} s={[2.6, 0.5, 2.6]} c={C.cream} />
    {Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return <Box key={i} p={[Math.cos(a) * 1.25, 3.95, Math.sin(a) * 1.25]} s={[0.1, 0.24, 0.1]} c={C.stone} />; })}
    {[[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]].map(([x, z]) => <Minaret key={`${x}${z}`} p={[x, 0.24, z]} />)}
  </group>
);

// ---------- Hyderabad, cut open: the plaza on a block of ground whose front is sliced through the shaft ----------
// the ground's layers are real extrusions of a plan (a slab with a half-round notch where the shaft is), so the shaft
// wall shows each layer exactly where it cuts through
const SHAFT_R = 1.25, FRONT = 2;
const LAYERS: [string, number, number][] = [["#C9B596", 0, -0.25], [C.soil, -0.25, -1.4], [C.clay, -1.4, -3.2], [C.rock, -3.2, -6.4], [C.bed, -6.4, -11]];
const layerGeo = (y0: number, y1: number) => {
  const s = new THREE.Shape(); s.moveTo(-9, FRONT); s.lineTo(-SHAFT_R, FRONT); s.absarc(0, FRONT, SHAFT_R, Math.PI, 0, false); s.lineTo(9, FRONT); s.lineTo(9, -9); s.lineTo(-9, -9); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: y0 - y1, bevelEnabled: false, curveSegments: 48 });
  g.rotateX(Math.PI / 2); g.translate(0, y0, 0);   // plan y → world z (front edge at z = FRONT), extruded downward from y0
  return g;
};
const Ground: React.FC = () => {
  const geos = useMemo(() => LAYERS.map(([, a, b]) => layerGeo(a, b)), []);
  return (
    <group>
      {LAYERS.map(([c], i) => <mesh key={i} geometry={geos[i]} material={tm(c)} />)}
      {/* boulders sitting in the cut face */}
      {Array.from({ length: 26 }, (_, i) => { const x = -8 + ((i * 3.71) % 16), y = -1.6 - ((i * 2.17) % 9); if (Math.abs(x) < SHAFT_R + 0.4) return null; return <Ball key={i} p={[x, y, FRONT + 0.05]} r={0.12 + ((i * 7) % 5) * 0.06} c={i % 2 ? "#A69E92" : "#7E776E"} s={[1, 0.7, 0.4]} />; })}
      {/* the lining rings down the shaft and the glow at the bottom */}
      {Array.from({ length: 10 }, (_, i) => <mesh key={i} position={[0, -0.8 - i * 1.0, FRONT]} rotation={[-Math.PI / 2, 0, 0]} material={tm("#3A3F4A")}><torusGeometry args={[SHAFT_R - 0.02, 0.035, 6, 48, Math.PI]} /></mesh>)}
      <Glow p={[0, -10.6, FRONT - 0.3]} r={2.6} c="#FF8A2A" o={0.6} />
      <Glow p={[0, -10.6, FRONT - 0.2]} r={1.2} c="#FFE2A0" o={0.85} />
      {/* the rim: a steel collar with a blue light ring */}
      <mesh position={[0, 0.02, FRONT]} rotation={[-Math.PI / 2, 0, 0]} material={tm("#3A3F4A")}><ringGeometry args={[SHAFT_R, SHAFT_R + 0.18, 48, 1, 0, Math.PI]} /></mesh>
      <mesh ref={L1} position={[0, 0.05, FRONT]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[SHAFT_R + 0.04, SHAFT_R + 0.1, 48, 1, 0, Math.PI]} /><meshBasicMaterial color="#7CD3FF" toneMapped={false} side={THREE.DoubleSide} /></mesh>
    </group>
  );
};
const Barrier: React.FC<{ p: V3; ry: number }> = ({ p, ry }) => (
  <group position={p} rotation={[0, ry, 0]}>
    {[-0.4, 0.4].map((x) => <Box key={x} p={[x, 0.3, 0]} s={[0.06, 0.6, 0.06]} c="#2A2D36" />)}
    {Array.from({ length: 5 }, (_, i) => <Box key={i} p={[-0.4 + i * 0.2, 0.5, 0]} s={[0.2, 0.14, 0.04]} c={i % 2 ? "#1F1F22" : "#F2C230"} />)}
  </group>
);
const Auto: React.FC<{ p: V3; ry?: number }> = ({ p, ry = 0 }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Box p={[0, 0.42, 0]} s={[1.1, 0.5, 0.75]} c="#F2C230" />
    <Box p={[-0.05, 0.85, 0]} s={[0.9, 0.08, 0.78]} c="#1F2A1F" />
    {[-0.35, 0.35].map((x) => <Box key={x} p={[x, 0.66, 0.36]} s={[0.04, 0.4, 0.04]} c="#1F2A1F" />)}
    <Box p={[0.5, 0.55, 0]} s={[0.12, 0.3, 0.7]} c="#2F8648" />
    {[[-0.35, 0.36], [-0.35, -0.36], [0.45, 0]].map(([x, z]) => <mesh key={`${x}${z}`} position={[x, 0.17, z]} rotation={[Math.PI / 2, 0, 0]} material={tm("#1E1E22")}><cylinderGeometry args={[0.17, 0.17, 0.1, 16]} /></mesh>)}
  </group>
);
const Stall: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Box p={[0, 0.45, 0]} s={[1.4, 0.9, 0.7]} c="#8A5A3A" />
    {[-0.65, 0.65].map((x) => <Box key={x} p={[x, 1.2, 0.3]} s={[0.05, 1.5, 0.05]} c="#5A3A22" />)}
    <Box p={[0, 1.95, 0.1]} s={[1.7, 0.08, 1.1]} r={[0.15, 0, 0]} c="#2F5FF5" />
    <Cyl p={[-0.3, 1.0, 0]} r0={0.14} h={0.22} c="#B9C0C6" /><Cyl p={[0.25, 0.98, 0]} r0={0.1} h={0.16} c="#C9A24A" />
  </group>
);
export const Hyderabad: React.FC<{ t: number; ravi?: React.ReactNode }> = ({ t, ravi }) => (
  <group>
    <Ground />
    <Charminar p={[0, 0, -6]} s={0.95} />
    {/* the road around the plaza, its markings, and the city behind */}
    {[-7.6, 7.6].map((x) => <Box key={x} p={[x, 0.01, -3.5]} s={[1.6, 0.02, 11]} c="#5A5F6E" />)}
    {Array.from({ length: 5 }, (_, i) => <Box key={i} p={[-7.6, 0.025, -8 + i * 2.2]} s={[0.08, 0.01, 0.8]} c="#F2EEE4" />)}
    <Flats p={[-6.5, 0, -11]} w={3} d={2} h={4.2} c="#E8B4A0" seed={2} /><Flats p={[-2.5, 0, -12]} w={3.4} d={2} h={5.4} c="#C9D6E8" seed={3} />
    <Flats p={[2.4, 0, -12]} w={3} d={2} h={4.6} c="#EFD9A8" seed={4} /><Flats p={[6.4, 0, -11]} w={3.2} d={2} h={3.8} c="#D7C2E0" seed={5} />
    <Tree p={[-4.6, 0, -7.6]} t={t} s={0.9} wind={0.2} seed={1} /><Tree p={[4.6, 0, -7.4]} t={t} s={0.95} wind={0.2} seed={2} />
    <Tree p={[-7.8, 0, 0.6]} t={t} s={0.8} wind={0.2} seed={3} /><Tree p={[7.8, 0, 0.4]} t={t} s={0.8} wind={0.2} seed={4} />
    <Auto p={[-7.6, 0, -1.5 + ((t * 1.6) % 6)]} ry={-Math.PI / 2} /><Auto p={[7.6, 0, -5 + ((t * 1.3 + 3) % 6)]} ry={Math.PI / 2} />
    <Stall p={[-4.4, 0, -2.2]} /><Stall p={[4.6, 0, -2.8]} />
    {[[-3.2, -3.6, "#E5432B"], [3.4, -4.4, "#2FA39A"], [-5.6, -4.8, "#7C6CD6"], [5.6, -1.6, "#E6A532"], [-2.4, -0.4, "#3E9A4E"]].map(([x, z, c], i) => <Person key={i} p={[x as number, 0, z as number]} c={c as string} ry={i} s={1.4} />)}
    {/* barriers around the shaft */}
    {Array.from({ length: 5 }, (_, i) => { const a = Math.PI + 0.35 + i * 0.6; return <Barrier key={i} p={[Math.cos(a) * (SHAFT_R + 0.6), 0, FRONT + Math.sin(a) * (SHAFT_R + 0.6)]} ry={-a + Math.PI / 2} />; })}
    {ravi}
  </group>
);

// ---------- a drilling rig: derrick, crown block, kelly, a turning tri-cone bit at the bottom of the hole ----------
export const Rig: React.FC<{ t: number; bitY?: number }> = ({ t, bitY = -6 }) => {
  const spin = t * 3;
  return (
    <group>
      {/* the derrick: four legs and cross-bracing */}
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => <Box key={`${x}${z}`} p={[x * 0.7, 3.2, z * 0.7]} s={[0.08, 6.4, 0.08]} r={[z * 0.1, 0, -x * 0.1]} c="#E5432B" />)}
      {Array.from({ length: 6 }, (_, i) => <group key={i}>
        {[0, 1, 2, 3].map((k) => <Box key={k} p={[0, 0.6 + i * 1.0, 0]} s={[1.5 - i * 0.12, 0.05, 0.05]} r={[0, (k * Math.PI) / 2, 0]} c="#C2391E" />)}
      </group>)}
      <Box p={[0, 6.5, 0]} s={[0.7, 0.3, 0.7]} c="#2A2D36" />
      <Box p={[0, 0.3, 0]} s={[2.4, 0.6, 2.4]} c="#5A5F6E" />
      {/* the drill string down the hole, the kelly turning, the bit cutting */}
      <group rotation={[0, spin, 0]}>
        <Box p={[0, 3.0, 0]} s={[0.14, 5, 0.14]} c="#9AA6B8" />
        <Cyl p={[0, (bitY + 0.3) / 2, 0]} r0={0.06} h={-bitY + 0.3} c="#9AA6B8" seg={10} />
      </group>
      <group position={[0, bitY, 0]} rotation={[0, spin * 1.5, 0]}>
        <Cyl p={[0, 0.25, 0]} r0={0.22} r1={0.16} h={0.3} c="#5A5F6E" />
        {[0, 1, 2].map((k) => (
          <group key={k} rotation={[0, (k * Math.PI * 2) / 3, 0]}>
            <mesh position={[0.14, 0, 0]} rotation={[0, 0, 0.9]} material={tm("#C9A24A")}><coneGeometry args={[0.14, 0.3, 12]} /></mesh>
            {Array.from({ length: 6 }, (_, i) => <Box key={i} p={[0.14 + Math.cos(i) * 0.06, -0.06 + (i % 3) * 0.04, Math.sin(i) * 0.08]} s={[0.04, 0.04, 0.04]} c="#E9E2D6" />)}
          </group>
        ))}
      </group>
      {/* the mud pump and hoses */}
      <Box p={[2.3, 0.5, 0.6]} s={[1.4, 1.0, 0.9]} c="#2F5FF5" />
      <Cyl p={[1.6, 1.0, 0.6]} r0={0.06} h={1.2} rot={[0, 0, 1.2]} c="#2A2D36" />
    </group>
  );
};

// ---------- the Earth, toon: the NASA map under three flat light bands; optionally sliced in half along z = 0 ----------
const eVS = `varying vec2 vUv; varying vec3 vN; varying vec3 vW;
#include <clipping_planes_pars_vertex>
void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz;
  vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
  #include <clipping_planes_vertex>
}`;
const eFS = `uniform sampler2D uMap; uniform vec3 uSun; varying vec2 vUv; varying vec3 vN; varying vec3 vW;
#include <clipping_planes_pars_fragment>
void main(){
  #include <clipping_planes_fragment>
  vec3 base = texture2D(uMap, vUv).rgb;
  base = mix(vec3(dot(base, vec3(.3,.59,.11))), base, 1.35);           // a little richer, like paint
  float d = dot(normalize(vN), normalize(uSun));
  float t1 = smoothstep(-0.12, -0.06, d), t2 = smoothstep(0.42, 0.48, d);
  vec3 col = mix(mix(base * vec3(0.55, 0.62, 0.9) * 0.7, base, t1), min(base * 1.12 + 0.05, vec3(1.)), t2);
  vec3 v = normalize(cameraPosition - vW); float f = pow(1.0 - max(dot(normalize(vN), v), 0.0), 2.6);
  col += vec3(0.35, 0.6, 1.0) * f * 0.6;
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;
// the cut face: flat toon bands with painted granulation; the mantle churns and the outer core swirls (time uT)
const fVS = `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
const fFS = `uniform float uT; uniform float uR; varying vec2 vP;
${NOISE}
void main(){
  vec2 p = vP / uR; float r = length(p), a = atan(p.y, p.x);
  float g = fbm(p * 6.0) * 0.12 - 0.06;                         // granulation
  vec3 col;
  if (r > 0.955) col = vec3(0.48, 0.34, 0.24);                                                    // crust
  else if (r > 0.88) col = vec3(0.62, 0.16, 0.08);                                                 // upper mantle
  else if (r > 0.546) { float c = fbm(vec2(a * 2.0, r * 5.0 - uT * 0.15) + uT * 0.05); col = mix(vec3(0.78, 0.22, 0.07), vec3(0.98, 0.45, 0.12), smoothstep(0.4, 0.7, c)); }
  else if (r > 0.19) { float sw = a + 3.0 * r - uT * 0.5; float c = fbm(vec2(cos(sw), sin(sw)) * r * 6.0 + uT * 0.1); col = mix(vec3(0.98, 0.62, 0.12), vec3(1.0, 0.80, 0.30), smoothstep(0.35, 0.7, c)); }
  else col = vec3(1.0, 0.95, 0.72);
  col += g;
  float seam = min(min(abs(r - 0.955), abs(r - 0.88)), min(abs(r - 0.546), abs(r - 0.19)));
  col = mix(vec3(0.09, 0.09, 0.11), col, smoothstep(0.003, 0.007, seam));     // inked boundaries
  col = mix(vec3(0.09, 0.09, 0.11), col, smoothstep(1.0, 0.993, r));
  gl_FragColor = vec4(col, 1.0);                                        // already display colours: no colour-space step
}`;
const HYD = (() => { const lat = 17.385 * Math.PI / 180, lon = 78.486 * Math.PI / 180, phi = lon + Math.PI; return new THREE.Vector3(-Math.cos(phi) * Math.cos(lat), Math.sin(lat), Math.sin(phi) * Math.cos(lat)).normalize(); })();
export const Earth: React.FC<{ t: number; r?: number; cut?: boolean; spin?: number; india?: "top" | "front" | "back"; tunnel?: number; children?: React.ReactNode }> = ({ t, r = 3, cut, spin = 0, india = "top", tunnel = 0, children }) => {
  const tex = useTextures(["cyclone/tex/world.topo.bathy.200412.3x5400x2700.jpg"]);
  // a quarter wedge removed (x > 0 and z > 0): the globe keeps its painted surface and opens on two faces
  const clip = useMemo(() => [new THREE.Plane(new THREE.Vector3(0, 0, -1), 0), new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0)], []);
  const m = useMemo(() => {
    if (!tex) return null;
    const earth = new THREE.ShaderMaterial({ vertexShader: eVS, fragmentShader: eFS, clipping: !!cut, uniforms: { uMap: { value: tex[0] }, uSun: { value: new THREE.Vector3(...SUN).normalize() } } });
    if (cut) { earth.clippingPlanes = clip; earth.clipIntersection = true; }
    const face = new THREE.ShaderMaterial({ vertexShader: fVS, fragmentShader: fFS, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uR: { value: r } } });
    return { earth, face };
  }, [tex, cut, clip, r]);
  // turn the globe so Hyderabad points up (the tunnel runs top to bottom in the cut face) or at the camera
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(HYD, india === "top" ? new THREE.Vector3(0, 1, 0) : india === "front" ? new THREE.Vector3(0.35, 0.45, 0.82).normalize() : new THREE.Vector3(0.15, 0.3, -0.94).normalize()), [india]);   // "back": the far side (Pacific) faces the camera
  if (!m) return null;
  m.face.uniforms.uT.value = t;
  return (
    <group>
      <group quaternion={q}><group rotation={[0, spin, 0]}><mesh material={m.earth}><sphereGeometry args={[r, 160, 110]} /></mesh></group></group>
      {cut ? <>
        <mesh material={m.face}><circleGeometry args={[r * 0.999, 160, -Math.PI / 2, Math.PI]} /></mesh>
        <mesh material={m.face} rotation={[0, -Math.PI / 2, 0]}><circleGeometry args={[r * 0.999, 160, -Math.PI / 2, Math.PI]} /></mesh>
      </> : null}
      <mesh ref={L1}><sphereGeometry args={[r * 1.05, 64, 40]} /><meshBasicMaterial color="#8CC8FF" transparent opacity={0.12} side={THREE.BackSide} depthWrite={false} toneMapped={false} /></mesh>
      {cut && tunnel > 0 ? (
        <group>
          <mesh position={[0, r - r * tunnel, 0]}><cylinderGeometry args={[r * 0.03, r * 0.03, r * 2 * tunnel, 20]} /><meshBasicMaterial color="#1B1C24" toneMapped={false} /></mesh>
          <mesh ref={L1} position={[0, r - r * tunnel, 0]}><cylinderGeometry args={[r * 0.036, r * 0.036, r * 2 * tunnel, 20, 1, true]} /><meshBasicMaterial color="#7CD3FF" transparent opacity={0.45} toneMapped={false} /></mesh>
        </group>
      ) : null}
      {children}
    </group>
  );
};
export const earthTunnelY = (r: number, k: number) => r * Math.cos(Math.PI * k);   // where the faller is (k = 0 top … 1 bottom)

// the convection loops in the mantle and the swirl of the outer core, as painted arrows on the cut face
export const FaceArrows: React.FC<{ t: number; r: number; show?: number }> = ({ t, r, show = 1 }) => {
  const loop = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number): V3[] => Array.from({ length: 9 }, (_, i) => { const a = a0 + (a1 - a0) * (i / 8); return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, 0.05]; });
  const R = r * 0.72;
  return (
    <group>
      {[0.75, -0.75].map((a, i) => <Arrow3D key={i} t={t} color="#FFE2B0" r={r * 0.012} draw={show} pts={loop(Math.cos(a) * R, Math.sin(a) * R, r * 0.12, r * 0.12, a + 0.5, a + 0.5 + Math.PI * 1.4)} />)}
      <Arrow3D t={t} color="#FFFFFF" r={r * 0.01} draw={show} pts={loop(0, 0, r * 0.38, r * 0.38, 1.2, -1.2)} />
    </group>
  );
};

// ---------- the tunnel from inside: rings of rock getting hotter with depth, glowing core light ahead ----------
const RINGS = ["#8C6A4C", "#9A6440", "#A85532", "#B8361C", "#D04A1A", "#E8661E", "#F2902A", "#F2B23A", "#FFD27A"];
export const TunnelInside: React.FC<{ t: number; depth?: number }> = ({ t, depth = 0.4 }) => {
  const sp = (t * 9) % 2;
  return (
    <group>
      {Array.from({ length: 30 }, (_, i) => {
        const y = -i * 2 + sp, k = Math.min(RINGS.length - 1, Math.floor(depth * 4 + i / 5));
        return (
          <group key={i} position={[0, y, 0]}>
            <mesh material={tm(RINGS[k], i > 18 ? 0.5 : 0)} rotation={[0, i * 0.3, 0]}><cylinderGeometry args={[2.2, 2.2, 1.96, 24, 1, true]} /></mesh>
            <mesh position={[0, 0.98, 0]} rotation={[Math.PI / 2, 0, 0]} material={tm("#2A2328")}><torusGeometry args={[2.18, 0.06, 6, 32]} /></mesh>
          </group>
        );
      })}
      <Glow p={[0, -58, 0]} r={6} c="#FFE2A0" o={1} rot={[-Math.PI / 2, 0, 0]} />
      {Array.from({ length: 50 }, (_, i) => {
        const a = i * 2.39996, rr = 0.6 + ((i * 37) % 10) / 7, y = -((i * 3.7 + t * 30) % 40);
        return <mesh key={i} ref={L1} position={[Math.cos(a) * rr, y, Math.sin(a) * rr]}><boxGeometry args={[0.03, 0.9, 0.03]} /><meshBasicMaterial color="#FFC27A" toneMapped={false} /></mesh>;
      })}
    </group>
  );
};

// ---------- the centre: a round chamber lined with glowing iron crystals ----------
export const CoreChamber: React.FC<{ t: number }> = ({ t }) => (
  <group>
    <mesh material={tm("#F2A03A", 0.35)}><sphereGeometry args={[7, 40, 28]} /><meshBasicMaterial attach="material" color="#F7B24A" side={THREE.BackSide} toneMapped={false} /></mesh>
    {Array.from({ length: 140 }, (_, i) => {
      const u = (i * 0.618034) % 1, v = (i + 0.5) / 140, th = u * Math.PI * 2, ph = Math.acos(1 - 2 * v), R = 4.6 + (i % 4) * 0.4;
      const p: V3 = [R * Math.sin(ph) * Math.cos(th), R * Math.cos(ph), R * Math.sin(ph) * Math.sin(th)];
      return <mesh key={i} position={p} rotation={[i, i * 1.7, i * 0.5]} scale={[0.8, 2.0 + (i % 3) * 0.7, 0.8]} material={tm(i % 3 ? "#FFD27A" : "#FFF1C4", 0.6)}><octahedronGeometry args={[0.6, 0]} /></mesh>;
    })}
    {Array.from({ length: 24 }, (_, i) => { const a = i * 2.4 + t * 0.4; return <Ball key={i} p={[Math.cos(a) * (1.5 + (i % 5) * 0.5), Math.sin(i * 1.3 + t) * 2, Math.sin(a) * (1.5 + (i % 5) * 0.5)]} r={0.05} c="#FFFFFF" emit={1} />; })}
    {/* the tunnel through the chamber, top and bottom */}
    {[1, -1].map((sd) => <mesh key={sd} position={[0, sd * 6.5, 0]} material={tm("#2A2328")}><cylinderGeometry args={[1.1, 1.1, 3, 24, 1, true]} /></mesh>)}
  </group>
);

// ---------- a 3D speed gauge ----------
export const Gauge: React.FC<{ v: number }> = ({ v }) => (
  <group>
    <mesh rotation={[Math.PI / 2, 0, 0]} material={tm("#1F2740")}><cylinderGeometry args={[2, 2, 0.3, 64]} /></mesh>
    <mesh position={[0, 0, 0.16]} material={tm("#F6F0E4")}><circleGeometry args={[1.8, 64]} /></mesh>
    {Array.from({ length: 29 }, (_, i) => { const a = Math.PI * 1.25 - (i / 28) * Math.PI * 1.5, big = i % 4 === 0; return <Box key={i} p={[Math.cos(a) * 1.55, Math.sin(a) * 1.55, 0.18]} s={[big ? 0.28 : 0.14, 0.05, 0.02]} r={[0, 0, a]} c={i > 22 ? "#E5432B" : "#16181D"} />; })}
    <group position={[0, 0, 0.22]} rotation={[0, 0, Math.PI * 1.25 - v * Math.PI * 1.5 - Math.PI / 2]}><Box p={[0, 0.7, 0]} s={[0.08, 1.4, 0.04]} c="#FF5A1F" /></group>
    <Cyl p={[0, 0, 0.24]} r0={0.16} h={0.06} rot={[Math.PI / 2, 0, 0]} c="#16181D" />
  </group>
);

// ---------- the magnetic field: loops from pole to pole round the globe, and a compass ----------
export const FieldLines: React.FC<{ t: number; r: number }> = ({ t, r }) => (
  <group>
    {[1.5, 2.1, 2.8].map((k, i) => [0, 1].map((side) => {
      const pts: V3[] = Array.from({ length: 13 }, (_, j) => { const a = -Math.PI / 2 + (j / 12) * Math.PI; return [(side ? 1 : -1) * Math.cos(a) * r * k * 0.9, Math.sin(a) * r * 1.02, 0]; });
      return <Arrow3D key={`${i}${side}`} t={t + i} color="#7CD3FF" r={r * 0.012} pts={pts} />;
    }))}
  </group>
);
export const Compass: React.FC<{ p: V3; a: number; s?: number }> = ({ p, a, s = 1 }) => (
  <group position={p} scale={s} rotation={[Math.PI / 2.4, 0, 0]}>
    <mesh rotation={[Math.PI / 2, 0, 0]} material={tm("#C9A24A")}><cylinderGeometry args={[1, 1, 0.2, 48]} /></mesh>
    <mesh position={[0, 0.11, 0]} rotation={[-Math.PI / 2, 0, 0]} material={tm("#F6F0E4")}><circleGeometry args={[0.88, 48]} /></mesh>
    <group position={[0, 0.16, 0]} rotation={[0, a, 0]}>
      <mesh position={[0, 0, -0.38]} rotation={[-Math.PI / 2, 0, 0]} material={tm("#E5432B")}><coneGeometry args={[0.12, 0.76, 4]} /></mesh>
      <mesh position={[0, 0, 0.38]} rotation={[Math.PI / 2, 0, 0]} material={tm("#2F5FF5")}><coneGeometry args={[0.12, 0.76, 4]} /></mesh>
    </group>
  </group>
);
