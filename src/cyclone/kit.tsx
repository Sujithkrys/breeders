// Cyclone Arnab 3D kit: a real NASA Earth (day, night lights, clouds, atmosphere), a procedural cyclone spiral that turns
// anticlockwise, the Bay of Bengal map (NASA 500 m imagery) with real coastline and borders, and a cutaway of a cyclone.
// Everything is a pure function of time t (seconds) so Remotion can render any frame.
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React, { useEffect, useMemo, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import * as THREE from "three";
import { MAP_BOUNDS } from "./data";
import { WatercolourPost } from "./paint";

export const VW = 1080, VH = 1920;
export type V3 = [number, number, number];

// ---------- textures, loaded once per scene; the render waits for them ----------
export function useTextures(urls: string[]) {
  const [handle] = useState(() => delayRender(`tex ${urls.join(" ")}`, { timeoutInMilliseconds: 180000 }));
  const { advance } = useThree();
  const [tex, setTex] = useState<THREE.Texture[] | null>(null);
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    Promise.all(urls.map((u) => loader.loadAsync(staticFile(u)))).then((ts) => {
      ts.forEach((t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; });
      setTex(ts);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!tex) return;
    advance(performance.now());
    requestAnimationFrame(() => continueRender(handle));
  }, [tex, advance, handle]);
  return tex;
}

// ---------- camera + canvas ----------
export const Cam: React.FC<{ pos: V3; target: V3; fov?: number; up?: V3 }> = ({ pos, target, fov = 35, up = [0, 1, 0] }) => {
  const { camera } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  cam.fov = fov; cam.near = 0.002; cam.far = 1500; cam.up.set(...up);
  cam.position.set(...pos); cam.lookAt(...target); cam.updateProjectionMatrix();
  return null;
};
// every 3D scene is repainted in watercolour (paint.tsx); `paint` sets how strongly (the map and Earth stay lighter)
// v2 of the film renders these scenes crisp: it wraps them in <PaintScale.Provider value={0}>
export const PaintScale = React.createContext(1);
export const Stage: React.FC<{ children: React.ReactNode; bg?: string; paint?: number }> = ({ children, bg = "#03060c", paint = 1 }) => {
  const k = paint * React.useContext(PaintScale);
  return (
    <ThreeCanvas width={VW} height={VH} gl={{ antialias: true, preserveDrawingBuffer: true }} style={{ position: "absolute", inset: 0, background: bg }}>
      <ToneMap />
      {children}
      {k > 0 ? <WatercolourPost strength={k} /> : null}
    </ThreeCanvas>
  );
};
const ToneMap: React.FC = () => {
  const { gl } = useThree();
  useMemo(() => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.0; gl.localClippingEnabled = true; }, [gl]);
  return null;
};
// project a world point to screen pixels for DOM labels, with the same camera the scene uses
export function project(cam: { pos: V3; target: V3; fov: number; up?: V3 }, p: V3): [number, number, boolean] {
  const c = new THREE.PerspectiveCamera(cam.fov, VW / VH, 0.002, 400);
  c.up.set(...(cam.up ?? [0, 1, 0])); c.position.set(...cam.pos); c.lookAt(...cam.target); c.updateMatrixWorld(); c.updateProjectionMatrix();
  const v = new THREE.Vector3(...p).project(c);
  return [(v.x + 1) / 2 * VW, (1 - v.y) / 2 * VH, v.z < 1];
}

// ---------- the globe ----------
// latitude/longitude → a point on a sphere of radius r, matching three's SphereGeometry UVs on an equirectangular map
export const llv = (lat: number, lon: number, r = 1): THREE.Vector3 => {
  const phi = ((lon + 180) * Math.PI) / 180, th = (lat * Math.PI) / 180;
  return new THREE.Vector3(-Math.cos(phi) * Math.cos(th) * r, Math.sin(th) * r, Math.sin(phi) * Math.cos(th) * r);
};
export const SUN = llv(-12, 62).normalize(); // late-October sun, afternoon over India
const earthVS = `varying vec2 vUv; varying vec3 vN; varying vec3 vW;
void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const earthFS = `uniform sampler2D dayMap; uniform sampler2D nightMap; uniform vec3 sunDir;
varying vec2 vUv; varying vec3 vN; varying vec3 vW;
void main(){
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW), l = normalize(sunDir);
  float d = dot(n, l);
  vec3 day = texture2D(dayMap, vUv).rgb, night = texture2D(nightMap, vUv).rgb;
  float ocean = smoothstep(0.08, 0.0, day.r - day.b * 0.55) * step(day.r, 0.2);
  float k = smoothstep(-0.12, 0.22, d);
  vec3 lit = day * (0.18 + 1.05 * max(d, 0.0));
  vec3 h = normalize(l + v); lit += ocean * pow(max(dot(n, h), 0.0), 60.0) * vec3(1.0, 0.9, 0.75) * 0.9;   // sun glint on the sea
  vec3 dark = pow(night, vec3(1.4)) * vec3(1.6, 1.25, 0.8);
  vec3 col = mix(dark, lit, k);
  float f = pow(1.0 - max(dot(n, v), 0.0), 2.6);
  col += vec3(0.35, 0.6, 1.0) * f * (0.15 + 0.85 * smoothstep(-0.2, 0.4, d));
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;
const cloudFS = `uniform sampler2D cloudMap; uniform vec3 sunDir; uniform vec2 hole; uniform float holeR;
varying vec2 vUv; varying vec3 vN; varying vec3 vW;
void main(){
  float a = texture2D(cloudMap, vUv).r;
  vec2 dd = (vUv - hole) * vec2(2.0, 1.0); a *= smoothstep(holeR * 0.6, holeR * 1.3, length(dd));   // clear the real clouds where our cyclone sits
  float d = max(dot(normalize(vN), normalize(sunDir)), 0.0);
  gl_FragColor = vec4(vec3(1.0) * (0.12 + 1.0 * d), smoothstep(0.12, 0.7, a) * 0.92);
}`;
const atmoFS = `uniform vec3 sunDir; varying vec3 vN; varying vec3 vW;
void main(){
  vec3 v = normalize(cameraPosition - vW); float f = pow(1.0 - abs(dot(normalize(vN), v)), 3.5);
  float day = smoothstep(-0.4, 0.5, dot(normalize(vN), normalize(sunDir)));
  gl_FragColor = vec4(vec3(0.35, 0.62, 1.0) * f * (0.25 + day), f * (0.25 + day));
}`;
export const Earth: React.FC<{ t: number; cycLat?: number; cycLon?: number }> = ({ t, cycLat = 15, cycLon = 85 }) => {
  const tex = useTextures(["cyclone/tex/world.topo.bathy.200412.3x5400x2700.jpg", "cyclone/tex/dnb_land_ocean_ice.2012.3600x1800.jpg", "cyclone/tex/cloud_combined_2048.jpg"]);
  const mats = useMemo(() => {
    if (!tex) return null;
    tex[2].colorSpace = THREE.NoColorSpace;
    const earth = new THREE.ShaderMaterial({ vertexShader: earthVS, fragmentShader: earthFS, uniforms: { dayMap: { value: tex[0] }, nightMap: { value: tex[1] }, sunDir: { value: SUN } } });
    const clouds = new THREE.ShaderMaterial({ vertexShader: earthVS, fragmentShader: cloudFS, transparent: true, depthWrite: false, uniforms: { cloudMap: { value: tex[2] }, sunDir: { value: SUN }, hole: { value: new THREE.Vector2((cycLon + 180) / 360, (cycLat + 90) / 180) }, holeR: { value: 0.02 } } });
    const atmo = new THREE.ShaderMaterial({ vertexShader: earthVS, fragmentShader: atmoFS, transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending, uniforms: { sunDir: { value: SUN } } });
    return { earth, clouds, atmo };
  }, [tex, cycLat, cycLon]);
  if (!mats) return null;
  return (
    <group>
      <mesh material={mats.earth}><sphereGeometry args={[1, 192, 128]} /></mesh>
      <mesh material={mats.clouds} rotation={[0, t * 0.004, 0]}><sphereGeometry args={[1.006, 160, 96]} /></mesh>
      <mesh material={mats.atmo}><sphereGeometry args={[1.045, 96, 64]} /></mesh>
    </group>
  );
};
export const Stars: React.FC = () => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry(), n = 2600, p = new Float32Array(n * 3);
    let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < n; i++) { const u = r() * 2 - 1, a = r() * Math.PI * 2, q = Math.sqrt(1 - u * u); p.set([q * Math.cos(a) * 60, u * 60, q * Math.sin(a) * 60], i * 3); }
    g.setAttribute("position", new THREE.BufferAttribute(p, 3)); return g;
  }, []);
  return <points geometry={geo}><pointsMaterial color="#cfd8ff" size={0.09} sizeAttenuation /></points>;
};

// ---------- the cyclone spiral (a shader on a disc; anticlockwise in the northern hemisphere) ----------
const swirlFS = `uniform float uTime; uniform float uEye; uniform float uGrow; uniform vec3 uLight; varying vec2 vUv;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 6; i++){ v += a*noise(p); p = p*2.03 + 1.7; a *= .5; } return v; }
float dens(vec2 p){
  float r = length(p), a = atan(p.y, p.x);
  float tw = a + 3.4 * log(r + 0.03) - uTime * 0.55;
  vec2 q = vec2(cos(tw), sin(tw)) * r;
  float arms = 0.5 + 0.5 * sin(tw * 2.0 + fbm(q * 2.5) * 5.0);
  float n = fbm(q * 5.0 + vec2(uTime * 0.03, 0.0));
  float body = smoothstep(1.0 * uGrow, 0.15, r);
  float d = body * (0.45 * arms + 0.8 * n) + exp(-pow((r - uEye * 1.9) / (uEye * 1.1), 2.0)) * 0.7 * uGrow;
  d *= smoothstep(uEye * 0.55, uEye * 1.5, r);
  return clamp(d, 0.0, 1.2);
}
void main(){
  vec2 p = vUv * 2.0 - 1.0; float r = length(p);
  float d = dens(p);
  float e = 0.012; vec2 g = vec2(dens(p + vec2(e, 0.)) - dens(p - vec2(e, 0.)), dens(p + vec2(0., e)) - dens(p - vec2(0., e)));
  vec3 nrm = normalize(vec3(-g * 6.0, 1.0));
  float lit = clamp(dot(nrm, normalize(uLight)), 0.0, 1.0);
  vec3 col = mix(vec3(0.55, 0.6, 0.68), vec3(1.0, 0.99, 0.97), smoothstep(0.2, 0.95, d)) * (0.55 + 0.6 * lit);
  float alpha = smoothstep(0.18, 0.62, d) * smoothstep(1.0, 0.82, r);
  gl_FragColor = vec4(col, alpha);
  #include <colorspace_fragment>
}`;
const swirlVS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
export const swirlMaterial = () => new THREE.ShaderMaterial({ vertexShader: swirlVS, fragmentShader: swirlFS, transparent: true, depthWrite: false,
  uniforms: { uTime: { value: 0 }, uEye: { value: 0.07 }, uGrow: { value: 1 }, uLight: { value: new THREE.Vector3(-0.5, 0.6, 0.8) } } });
// a disc lying on the globe at lat/lon, north up, `size` = diameter in globe units
export const GlobeSwirl: React.FC<{ t: number; lat: number; lon: number; size: number; grow?: number }> = ({ t, lat, lon, size, grow = 1 }) => {
  const mat = useMemo(swirlMaterial, []);
  mat.uniforms.uTime.value = t; mat.uniforms.uGrow.value = grow;
  const { pos, quat } = useMemo(() => {
    const n = llv(lat, lon).normalize(), north = new THREE.Vector3(0, 1, 0).sub(n.clone().multiplyScalar(n.y)).normalize();
    const x = new THREE.Vector3().crossVectors(north, n), m = new THREE.Matrix4().makeBasis(x, north, n);
    return { pos: n.clone().multiplyScalar(1.012), quat: new THREE.Quaternion().setFromRotationMatrix(m) };
  }, [lat, lon]);
  return (
    <group position={pos} quaternion={quat}>
      <mesh position={[0.004, -0.004, -0.008]} renderOrder={1}><planeGeometry args={[size, size]} /><meshBasicMaterial color="#000" transparent opacity={0.0} /></mesh>
      <mesh material={mat} renderOrder={2}><planeGeometry args={[size, size]} /></mesh>
    </group>
  );
};

// ---------- the Bay of Bengal map: 1 unit = 1 degree; x = lon − 83, z = 16 − lat ----------
export const mx = (lon: number) => lon - 83;
export const mz = (lat: number) => 16 - lat;
export const MapPlane: React.FC<{ dim?: number }> = ({ dim = 1 }) => {
  const tex = useTextures(["cyclone/tex/andhra-bay.jpg"]);
  if (!tex) return null;
  const w = MAP_BOUNDS.lonMax - MAP_BOUNDS.lonMin, h = MAP_BOUNDS.latMax - MAP_BOUNDS.latMin;
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[mx((MAP_BOUNDS.lonMin + MAP_BOUNDS.lonMax) / 2), 0, mz((MAP_BOUNDS.latMin + MAP_BOUNDS.latMax) / 2)]}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={tex[0]} color={new THREE.Color(dim, dim, dim)} toneMapped={false} />
    </mesh>
  );
};
// the wider world under the detailed crop, so the map never shows an edge (Blue Marble, 1/4 the detail)
export const MapUnderlay: React.FC = () => {
  const tex = useTextures(["cyclone/tex/world.topo.bathy.200412.3x5400x2700.jpg"]);
  const t = useMemo(() => { if (!tex) return null; const c = tex[0].clone(); c.repeat.set(60 / 360, 40 / 180); c.offset.set((50 + 180) / 360, (-5 + 90) / 180); c.needsUpdate = true; return c; }, [tex]);
  if (!t) return null;
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[mx(80), -0.01, mz(15)]}>
      <planeGeometry args={[60, 40]} />
      <meshBasicMaterial map={t} color={new THREE.Color(0.8, 0.8, 0.8)} toneMapped={false} />
    </mesh>
  );
};
// polylines (coastline, borders) from public/cyclone/geo/region.json, loaded once
let REGION: Record<string, [number, number][][]> | null = null;
export function useRegion() {
  const [r, setR] = useState(REGION);
  const [handle] = useState(() => (REGION ? null : delayRender("region geo")));
  useEffect(() => {
    if (REGION) return;
    fetch(staticFile("cyclone/geo/region.json")).then((x) => x.json()).then((j) => { REGION = j; setR(j); if (handle !== null) continueRender(handle); });
  }, [handle]);
  return r;
}
export const GeoLines: React.FC<{ lines: [number, number][][]; color: string; y?: number; opacity?: number; width?: number }> = ({ lines, color, y = 0.01, opacity = 1 }) => {
  const geo = useMemo(() => {
    const pts: number[] = [];
    for (const l of lines) for (let i = 0; i < l.length - 1; i++) pts.push(mx(l[i][0]), y, mz(l[i][1]), mx(l[i + 1][0]), y, mz(l[i + 1][1]));
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3)); return g;
  }, [lines, y]);
  return <lineSegments geometry={geo}><lineBasicMaterial color={color} transparent opacity={opacity} toneMapped={false} /></lineSegments>;
};
// a glowing ribbon along a polyline (track, red-alert coast); `w` in map units, `draw` 0..1 reveals it from the start
export const Ribbon: React.FC<{ pts: [number, number][]; w: number; color: string; y?: number; opacity?: number; draw?: number }> = ({ pts, w, color, y = 0.02, opacity = 1, draw = 1 }) => {
  const geo = useMemo(() => {
    const P = pts.map(([lon, lat]) => new THREE.Vector3(mx(lon), y, mz(lat)));
    const curve = new THREE.CatmullRomCurve3(P, false, "centripetal");
    const n = Math.max(2, Math.floor(160 * draw)), pos: number[] = [], idx: number[] = [];
    for (let i = 0; i <= n; i++) {
      const u = (i / n) * draw, p = curve.getPointAt(u), tg = curve.getTangentAt(u), s = new THREE.Vector3(-tg.z, 0, tg.x).normalize().multiplyScalar(w / 2);
      pos.push(p.x + s.x, y, p.z + s.z, p.x - s.x, y, p.z - s.z);
      if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g;
  }, [pts, w, y, draw]);
  return <mesh geometry={geo}><meshBasicMaterial color={color} transparent opacity={opacity} toneMapped={false} side={THREE.DoubleSide} depthWrite={false} /></mesh>;
};
// the cyclone on the map: same spiral, lying flat
export const MapSwirl: React.FC<{ t: number; lat: number; lon: number; size: number; grow?: number; y?: number }> = ({ t, lat, lon, size, grow = 1, y = 0.25 }) => {
  const mat = useMemo(swirlMaterial, []);
  mat.uniforms.uTime.value = t; mat.uniforms.uGrow.value = grow; mat.uniforms.uLight.value.set(-0.6, 0.5, 0.7);
  return (
    <group position={[mx(lon), y, mz(lat)]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh material={mat}><planeGeometry args={[size, size]} /></mesh>
    </group>
  );
};
