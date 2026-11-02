// "Bhoomi lo rendhram" (a hole through the Earth from Hyderabad), premium look frames: the real NASA Earth cut in half
// along Hyderabad's meridian so the straight tunnel to the far side shows, the layers as glowing animated shaders
// (crust, mantle convection, the liquid outer core, the white-hot inner core), bloom + a neutral tone curve + grain.
import { EffectComposer, Bloom, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, getInputProps, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { TeluguFont } from "../cyclone/ui";
import { llv, project, Stars, useTextures, V3 } from "../cyclone/kit";
import { Callout, Chip, LTitle, ORANGE, SANS } from "../cyclone2/overlay";
import { FilmFinish } from "../mustang/look";

export const EH_LOOKS = { fps: 30, width: 1080, height: 1920, frames: 3 };
const HYD = llv(17.385, 78.486).normalize();                       // Hyderabad; its antipode is -HYD (Pacific, off South America)
const Y = new THREE.Vector3(0, 1, 0);
const N = new THREE.Vector3().crossVectors(Y, HYD).normalize();    // normal of the cut: the meridian plane through Hyderabad
const SUN = N.clone().multiplyScalar(0.55).add(HYD.clone().multiplyScalar(0.6)).add(Y.clone().multiplyScalar(0.55)).normalize();
const CLIP = [new THREE.Plane(N.clone().negate(), 0)];              // keep the half behind the cut, away from the camera
const v3 = (v: THREE.Vector3): V3 => [v.x, v.y, v.z];

const NOISE = `float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 6; i++){ v += a * n2(p); p = p * 2.03 + 1.7; a *= .5; } return v; }`;

// ---------- the Earth, clipped: day map lit by the sun, city lights on the night side, a sun glint, fresnel haze ----------
const eVS = `varying vec2 vUv; varying vec3 vN; varying vec3 vW;
#include <clipping_planes_pars_vertex>
void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz;
  vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
  #include <clipping_planes_vertex>
}`;
const eFS = `uniform sampler2D dayMap; uniform sampler2D nightMap; uniform sampler2D cloudMap; uniform vec3 sunDir; uniform float uCloud;
varying vec2 vUv; varying vec3 vN; varying vec3 vW;
#include <clipping_planes_pars_fragment>
void main(){
  #include <clipping_planes_fragment>
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), l = normalize(sunDir);
  float d = dot(n, l);
  vec3 day = texture2D(dayMap, vUv).rgb, night = texture2D(nightMap, vUv).rgb;
  float cl = texture2D(cloudMap, vUv).r * uCloud;
  float ocean = smoothstep(0.08, 0.0, day.r - day.b * 0.55) * step(day.r, 0.2);
  vec3 lit = mix(day, vec3(1.0), smoothstep(0.15, 0.8, cl) * 0.85) * (0.08 + 1.15 * max(d, 0.0));
  vec3 hh = normalize(l + v); lit += ocean * (1.0 - cl) * pow(max(dot(n, hh), 0.0), 80.0) * vec3(1.0, 0.85, 0.6) * 2.2;
  vec3 dark = pow(night, vec3(1.3)) * vec3(2.2, 1.6, 0.9) * (1.0 - cl * 0.7);
  vec3 col = mix(dark, lit, smoothstep(-0.15, 0.2, d));
  float f = pow(1.0 - max(dot(n, v), 0.0), 2.4);
  col += vec3(0.3, 0.55, 1.0) * f * (0.1 + 1.1 * smoothstep(-0.25, 0.4, d));
  gl_FragColor = vec4(col, 1.0);
}`;
// the cut face: radius → layer; the mantle churns in slow convection, the outer core swirls, the inner core is white-hot.
// Values above 1 feed the bloom.
const fVS = `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
const fFS = `uniform float uT; varying vec2 vP;
${NOISE}
void main(){
  float r = length(vP), a = atan(vP.y, vP.x);
  vec3 col;
  if (r > 0.962) {                                    // the crust (drawn ~6x thicker than life so it reads): rock strata
    float s = fbm(vec2(a * 40.0, r * 300.0));
    col = mix(vec3(0.32, 0.25, 0.2), vec3(0.55, 0.45, 0.36), s) * 0.9;
  } else if (r > 0.88) {                              // upper mantle: dark hot rock
    float s = fbm(vP * 9.0 + vec2(uT * 0.02, 0.0));
    col = mix(vec3(0.28, 0.06, 0.03), vec3(0.7, 0.18, 0.04), s);
  } else if (r > 0.546) {                             // lower mantle: convection cells rising and sinking
    vec2 q = vec2(a * 3.0, r * 6.0);
    float c = fbm(q + vec2(0.0, -uT * 0.06) + fbm(q * 1.7 + uT * 0.03) * 1.6);
    col = mix(vec3(0.42, 0.05, 0.02), vec3(1.15, 0.36, 0.06), smoothstep(0.35, 0.8, c)) * (0.9 + 0.3 * (1.0 - r));
  } else if (r > 0.19) {                              // outer core: liquid iron swirling
    float sw = a + 2.5 * r - uT * 0.25;
    float c = fbm(vec2(cos(sw), sin(sw)) * r * 7.0 + uT * 0.05);
    col = mix(vec3(1.0, 0.42, 0.06), vec3(1.35, 0.8, 0.18), c);
  } else {                                            // inner core: solid, white-hot
    col = mix(vec3(1.9, 1.6, 1.1), vec3(1.5, 1.05, 0.4), smoothstep(0.0, 0.19, r));
  }
  // thin dark seams at each boundary
  float seam = min(min(abs(r - 0.962), abs(r - 0.88)), min(abs(r - 0.546), abs(r - 0.19)));
  col *= mix(0.45, 1.0, smoothstep(0.0, 0.006, seam));
  col *= smoothstep(1.0, 0.996, r);
  gl_FragColor = vec4(col, 1.0);
}`;
const atVS = `varying vec3 vN; varying vec3 vW; void main(){ vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const atFS = `uniform vec3 sunDir; varying vec3 vN; varying vec3 vW;
void main(){ vec3 v = normalize(cameraPosition - vW); float f = pow(1.0 - abs(dot(normalize(vN), v)), 4.0);
  float day = smoothstep(-0.4, 0.5, dot(normalize(vN), normalize(sunDir)));
  gl_FragColor = vec4(vec3(0.3, 0.6, 1.2) * f * (0.2 + day), f * (0.2 + day)); }`;

// hold the frame until the composer has drawn twice (scenes with no textures to wait for would otherwise capture black)
const Settle: React.FC = () => {
  const [h] = useState(() => delayRender("settle"));
  const { advance } = useThree();
  useEffect(() => { requestAnimationFrame(() => { advance(performance.now()); requestAnimationFrame(() => { advance(performance.now()); continueRender(h); }); }); }, [advance, h]);
  return null;
};
const GL: React.FC = () => { const { gl } = useThree(); gl.toneMapping = THREE.NoToneMapping; gl.localClippingEnabled = true; return null; };
const CamSet: React.FC<{ pos: V3; target: V3; fov: number }> = ({ pos, target, fov }) => {
  const { camera } = useThree(); const c = camera as THREE.PerspectiveCamera;
  c.fov = fov; c.near = 0.002; c.far = 400; c.position.set(...pos); c.lookAt(...target); c.updateProjectionMatrix();
  return null;
};
const HalfEarth: React.FC<{ t: number; fall?: number }> = ({ t, fall = -1 }) => {
  const tex = useTextures(["cyclone/tex/world.topo.bathy.200412.3x5400x2700.jpg", "cyclone/tex/dnb_land_ocean_ice.2012.3600x1800.jpg", "cyclone/tex/cloud_combined_2048.jpg"]);
  const m = useMemo(() => {
    if (!tex) return null;
    tex[2].colorSpace = THREE.NoColorSpace;
    const earth = new THREE.ShaderMaterial({ vertexShader: eVS, fragmentShader: eFS, clipping: true, clippingPlanes: CLIP, side: THREE.FrontSide,
      uniforms: { dayMap: { value: tex[0] }, nightMap: { value: tex[1] }, cloudMap: { value: tex[2] }, sunDir: { value: SUN }, uCloud: { value: 0.9 } } });
    const face = new THREE.ShaderMaterial({ vertexShader: fVS, fragmentShader: fFS, toneMapped: false, uniforms: { uT: { value: 0 } } });
    const atmo = new THREE.ShaderMaterial({ vertexShader: atVS, fragmentShader: atFS, transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending, uniforms: { sunDir: { value: SUN } } });
    return { earth, face, atmo };
  }, [tex]);
  // orient the cut-face disc in the clipping plane, its x axis along Hyderabad
  const q = useMemo(() => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(HYD, new THREE.Vector3().crossVectors(N, HYD), N)), []);
  if (!m) return null;
  m.face.uniforms.uT.value = t;
  const tunnelLen = 2.0, mid = new THREE.Vector3().addScaledVector(N, 0.003);
  const tq = new THREE.Quaternion().setFromUnitVectors(Y, HYD);
  const fp = HYD.clone().multiplyScalar(Math.cos(Math.PI * fall)).addScaledVector(N, 0.006);   // simple-harmonic fall: surface → centre → far side
  return (
    <group>
      <mesh material={m.earth}><sphereGeometry args={[1, 256, 160]} /></mesh>
      <mesh material={m.face} quaternion={q}><circleGeometry args={[0.999, 256]} /></mesh>
      <mesh material={m.atmo}><sphereGeometry args={[1.05, 128, 80]} /></mesh>
      {/* the tunnel: a bright line along the diameter, from Hyderabad to the far side */}
      <mesh position={v3(mid)} quaternion={tq}><cylinderGeometry args={[0.0055, 0.0055, tunnelLen, 12]} /><meshBasicMaterial color={new THREE.Color(0.6, 2.2, 3.0)} toneMapped={false} /></mesh>
      {/* the opening at Hyderabad, glowing */}
      <mesh position={v3(HYD.clone().multiplyScalar(1.001))} quaternion={tq}><ringGeometry args={[0.008, 0.02, 40]} /><meshBasicMaterial color={new THREE.Color(0.8, 2.4, 3.2)} toneMapped={false} side={THREE.DoubleSide} /></mesh>
      {fall >= 0 ? (
        <>
          <mesh position={v3(fp)}><sphereGeometry args={[0.012, 20, 20]} /><meshBasicMaterial color={new THREE.Color(3, 3, 3)} toneMapped={false} /></mesh>
          <mesh position={v3(fp.clone().addScaledVector(HYD, 0.06))} quaternion={tq}><cylinderGeometry args={[0.004, 0.0005, 0.12, 8]} /><meshBasicMaterial color={new THREE.Color(1.5, 2.2, 3)} transparent opacity={0.6} toneMapped={false} /></mesh>
        </>
      ) : null}
    </group>
  );
};

// ---------- inside the tunnel: rock walls rushing past, getting hotter, the core's glow at the vanishing point ----------
const tVS = `varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const tFS = `uniform float uT; varying vec2 vUv; varying vec3 vW;
${NOISE}
void main(){
  float depth = -vW.z;                                   // metres of tunnel ahead of the camera, in scene units
  vec2 q = vec2(vUv.x * 18.0, vW.z * 0.9 + uT * 14.0);   // the wall slides up past us as we fall
  float rock = fbm(q * vec2(1.0, 0.35));
  float streak = fbm(vec2(vUv.x * 60.0, vW.z * 0.15 + uT * 30.0));
  vec3 cool = mix(vec3(0.16, 0.12, 0.1), vec3(0.42, 0.33, 0.26), rock);
  vec3 hot = mix(vec3(0.6, 0.12, 0.03), vec3(2.2, 0.8, 0.2), rock);
  float heat = smoothstep(4.0, 60.0, depth);
  vec3 col = mix(cool, hot, heat) * (0.75 + 0.5 * streak);
  col *= 0.35 + 0.65 * smoothstep(0.0, 8.0, depth);     // dark close by, lit by the glow ahead
  gl_FragColor = vec4(col, 1.0);
}`;
const Tunnel: React.FC<{ t: number }> = ({ t }) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({ vertexShader: tVS, fragmentShader: tFS, side: THREE.BackSide, toneMapped: false, uniforms: { uT: { value: 0 } } }), []);
  mat.uniforms.uT.value = t;
  return (
    <group>
      <mesh material={mat} position={[0, 0, -45]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[1.6, 1.6, 100, 96, 1, true]} /></mesh>
      {/* the core's light at the end of the shaft */}
      <mesh position={[0, 0, -92]}><circleGeometry args={[3, 64]} /><meshBasicMaterial color={new THREE.Color(5, 3.6, 1.8)} toneMapped={false} /></mesh>
      {/* sparks and grit streaming up past the camera */}
      {Array.from({ length: 60 }, (_, i) => {
        const a = i * 2.39996, rr = 0.4 + ((i * 37) % 10) / 9, z = -((i * 7.3 + t * 26) % 60);
        return <mesh key={i} position={[Math.cos(a) * rr, Math.sin(a) * rr, z]}><boxGeometry args={[0.015, 0.015, 0.5 + (i % 4) * 0.3]} /><meshBasicMaterial color={new THREE.Color(2.5, 1.2, 0.4)} toneMapped={false} /></mesh>;
      })}
    </group>
  );
};

const Lens: React.FC<{ bloom?: number }> = ({ bloom = 0.6 }) => (
  <EffectComposer multisampling={4}>
    <Bloom intensity={bloom} luminanceThreshold={0.9} luminanceSmoothing={0.25} mipmapBlur />
    <ToneMapping mode={ToneMappingMode.NEUTRAL} />
    <Vignette offset={0.32} darkness={0.55} />
  </EffectComposer>
);

type P = (p: V3) => [number, number, boolean];
const xy = ([x, y]: [number, number, boolean]) => ({ x, y });
const K = new THREE.Vector3().crossVectors(N, HYD);
// three-quarter view: the cut face and the lit surface of the kept half together
const camA = { pos: v3(N.clone().multiplyScalar(3.0).addScaledVector(K, 3.4).addScaledVector(Y, 1.6).addScaledVector(HYD, 0.6)), target: [0, -0.15, 0] as V3, fov: 34 };
const camB = { pos: v3(N.clone().multiplyScalar(1.9).addScaledVector(HYD, 0.55).addScaledVector(Y, 0.25)), target: v3(HYD.clone().multiplyScalar(0.18)), fov: 40 };
const camC = { pos: [0, 0, 0] as V3, target: [0, 0, -10] as V3, fov: 70 };

export const EarthHoleLooks: React.FC = () => {
  const f = useCurrentFrame(), t = 2.0;
  const which = Math.min(f, 2);
  const cam = [camA, camB, camC][which];
  const P: P = (p) => project(cam, p);
  return (
    <AbsoluteFill style={{ background: "#03050C" }}>
      <TeluguFont />
      <ThreeCanvas width={1080} height={1920} gl={{ antialias: true, preserveDrawingBuffer: true }} style={{ position: "absolute", inset: 0 }}>
        <GL />
        <CamSet {...cam} />
        {which < 2 ? <><Stars /><HalfEarth t={t} fall={which === 1 ? 0.42 : -1} /></> : <Tunnel t={t} />}
        <Lens bloom={which === 2 ? 0.9 : 0.6} />
        <Settle />
      </ThreeCanvas>
      <FilmFinish frame={f} grain={0.06} vignette={0.2} />
      {(getInputProps() as { clean?: boolean }).clean ? null : which === 0 ? (
        <>
          <LTitle te="భూమిలో రంధ్రం తవ్వి దూకితే?" en="WHAT IF YOU JUMPED THROUGH THE EARTH" k={1} dark />
          <Callout {...xy(P(v3(HYD.clone().multiplyScalar(1.01))))} dx={-230} dy={-150} te="హైదరాబాద్" en="START · 17.4° N" color={ORANGE} k={1} dark />
          <Callout {...xy(P(v3(HYD.clone().multiplyScalar(-1.0))))} dx={200} dy={170} te="ఎక్కడ బయటకి?" en="THE OTHER SIDE" color="#4FC3F7" k={1} dark />
        </>
      ) : which === 1 ? (
        <>
          <LTitle te="భూమి లోపల పొరలు" en="THROUGH THE LAYERS" k={1} dark />
          <Callout {...xy(P(v3(HYD.clone().multiplyScalar(0.72).addScaledVector(N, 0.004).add(new THREE.Vector3().crossVectors(N, HYD).multiplyScalar(0.2)))))} dx={-180} dy={-260} te="మాంటిల్" en="MANTLE · 2,900 KM DEEP" color="#FF7A3A" k={1} dark />
          <Callout {...xy(P(v3(new THREE.Vector3().crossVectors(N, HYD).multiplyScalar(-0.36).addScaledVector(N, 0.004))))} dx={150} dy={260} te="ద్రవ కోర్" en="LIQUID IRON CORE" color="#FFC24A" k={1} dark />
          <div style={{ position: "absolute", left: 0, right: 0, top: 1300, display: "flex", justifyContent: "center" }}>
            <Chip bg="rgba(8,12,24,0.78)" style={{ fontSize: 34, fontFamily: SANS }}>⚡ 28,000 km/h · కేంద్రం దగ్గర</Chip>
          </div>
        </>
      ) : (
        <>
          <LTitle te="21 నిమిషాల్లో భూమి మధ్యకి" en="FALLING TO THE CENTRE" k={1} dark />
          <div style={{ position: "absolute", left: 0, right: 0, top: 1240, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 120, color: "#fff", letterSpacing: "-0.03em", textShadow: "0 6px 30px rgba(0,0,0,0.6)", fontVariantNumeric: "tabular-nums" }}>3,100 km</div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 1390, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 32, letterSpacing: "0.14em", color: "rgba(255,255,255,0.75)" }}>DEPTH · 00:14:32</div>
        </>
      )}
    </AbsoluteFill>
  );
};
