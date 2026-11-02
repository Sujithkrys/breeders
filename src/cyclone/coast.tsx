// Our own 3D coast for the cyclone film (no outside images): a wind-whipped sea with real wave displacement and foam,
// a storm sky, coconut palms that bend in the wind, RK Beach's blue railings and lamps, city blocks with lit windows,
// Kailasagiri hill, fishing trawlers, tiled-roof houses, electric poles, rain. All functions of time t.
import React, { useMemo } from "react";
import * as THREE from "three";

export type V3 = [number, number, number];
export const rnd = (s: number) => { let x = s; return () => ((x = (x * 16807) % 2147483647) / 2147483647); };
const NOISE = `float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 5; i++){ v += a*noise(p); p = p*2.03 + 1.7; a *= .5; } return v; }`;

// ---------- the sea: summed travelling waves toward the shore (−x), foam on crests ----------
const seaVS = `#include <fog_pars_vertex>
uniform float uTime; uniform float uAmp; varying vec3 vW; varying float vH; varying vec3 vN;
vec3 wave(vec2 p){
  float h = 0.0; vec2 g = vec2(0.0);
  vec4 W[5]; W[0] = vec4(-1.0, 0.15, 0.22, 1.6); W[1] = vec4(-0.9, -0.4, 0.45, 1.25); W[2] = vec4(-1.0, 0.5, 0.8, 1.0); W[3] = vec4(-0.6, 0.8, 1.6, 0.8); W[4] = vec4(-1.0, -0.1, 2.9, 0.6);
  for (int i = 0; i < 5; i++){ vec2 d = normalize(W[i].xy); float k = W[i].z, a = uAmp * W[i].w / (1.0 + k * 2.0), ph = dot(d, p) * k - uTime * sqrt(9.8 * k);
    h += a * sin(ph); g += a * k * cos(ph) * d; }
  return vec3(h, g);
}
void main(){
  vec4 w = modelMatrix * vec4(position, 1.0);
  vec3 wv = wave(w.xz); w.y += wv.x; vH = wv.x; vN = normalize(vec3(-wv.y, 1.0, -wv.z)); vW = w.xyz;
  vec4 mvPosition = viewMatrix * w;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`;
const seaFS = `#include <fog_pars_fragment>
uniform float uTime; uniform vec3 uSky; uniform vec3 uDeep; uniform float uAmp; uniform float uFoam; uniform vec3 uSun; varying vec3 vW; varying float vH; varying vec3 vN;
${NOISE}
void main(){
  vec3 n = normalize(vN + vec3(fbm(vW.xz * 1.3 + uTime * 0.6) - 0.5, 0.0, fbm(vW.zx * 1.3 - uTime * 0.5) - 0.5) * 0.35);
  vec3 v = normalize(cameraPosition - vW);
  float fr = pow(1.0 - max(dot(n, v), 0.0), 4.0);
  vec3 col = mix(uDeep, uSky, 0.15 + 0.85 * fr);
  col += vec3(0.06, 0.12, 0.1) * smoothstep(0.0, uAmp * 0.8, vH);                       // light through wave crests
  float spec = pow(max(dot(reflect(-normalize(uSun), n), v), 0.0), 80.0); col += spec * vec3(1.0, 0.95, 0.85) * 0.6;
  float f = smoothstep(uAmp * 0.35, uAmp * 0.85, vH + (fbm(vW.xz * 2.2 + uTime) - 0.5) * uAmp * 0.6);
  float streak = smoothstep(0.62, 0.8, fbm(vec2(vW.x * 0.6 - uTime * 0.9, vW.z * 3.0)));
  col = mix(col, vec3(0.92, 0.95, 0.96), clamp(f * uFoam + streak * 0.35 * uFoam, 0.0, 1.0));
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
  #include <fog_fragment>
}`;
export const Sea: React.FC<{ t: number; amp?: number; foam?: number; size?: number; pos?: V3; deep?: string; sky?: string; sun?: V3 }> = ({ t, amp = 1.2, foam = 1, size = 400, pos = [0, 0, 0], deep = "#0b2230", sky = "#7d8c99", sun = [-0.3, 0.4, -1] }) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({ vertexShader: seaVS, fragmentShader: seaFS, fog: true,
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uTime: { value: 0 }, uAmp: { value: 1 }, uFoam: { value: 1 }, uDeep: { value: new THREE.Color(deep) }, uSky: { value: new THREE.Color(sky) }, uSun: { value: new THREE.Vector3(...sun) } }]) }), [deep, sky, sun]);
  mat.uniforms.uTime.value = t; mat.uniforms.uAmp.value = amp; mat.uniforms.uFoam.value = foam;
  return <mesh rotation={[-Math.PI / 2, 0, 0]} position={pos} material={mat}><planeGeometry args={[size, size, 320, 320]} /></mesh>;
};

// ---------- storm sky: a dome of dark, moving cloud with lightning ----------
const skyFS = `uniform float uTime; uniform float uFlash; uniform vec3 uTop; uniform vec3 uHorizon; varying vec3 vP;
${NOISE}
void main(){
  vec3 d = normalize(vP); float h = clamp(d.y, -0.1, 1.0);
  vec2 uv = d.xz / (d.y + 0.15) * 1.4;
  float c = fbm(uv * 1.2 + vec2(uTime * 0.05, uTime * 0.02)), c2 = fbm(uv * 3.0 - vec2(uTime * 0.09, 0.0));
  vec3 base = mix(uHorizon, uTop, smoothstep(0.0, 0.5, h));
  vec3 col = mix(base, base * 0.45, smoothstep(0.35, 0.75, c) * smoothstep(0.02, 0.2, h));
  col += vec3(0.08, 0.09, 0.1) * smoothstep(0.55, 0.85, c2) * smoothstep(0.02, 0.3, h);
  col += vec3(0.75, 0.8, 1.0) * uFlash * smoothstep(0.4, 0.8, c) * smoothstep(0.0, 0.4, h);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;
export const StormSky: React.FC<{ t: number; flash?: number; top?: string; horizon?: string }> = ({ t, flash = 0, top = "#1b222b", horizon = "#5d6873" }) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({ vertexShader: `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`, fragmentShader: skyFS, side: THREE.BackSide, depthWrite: false,
    uniforms: { uTime: { value: 0 }, uFlash: { value: 0 }, uTop: { value: new THREE.Color(top) }, uHorizon: { value: new THREE.Color(horizon) } } }), [top, horizon]);
  mat.uniforms.uTime.value = t; mat.uniforms.uFlash.value = flash;
  return <mesh material={mat} renderOrder={-1}><sphereGeometry args={[480, 48, 32]} /></mesh>;
};

// ---------- a coconut palm: curved trunk with rings, a crown of fronds that thrash in the wind ----------
const frondTex = (() => {
  let tex: THREE.CanvasTexture | null = null;
  return () => {
    if (tex) return tex;
    const c = document.createElement("canvas"); c.width = 128; c.height = 512; const g = c.getContext("2d")!;
    g.strokeStyle = "#fff"; g.lineCap = "round";
    g.lineWidth = 5; g.beginPath(); g.moveTo(64, 0); g.lineTo(64, 512); g.stroke();
    for (let y = 20; y < 500; y += 9) { const w = 58 * Math.sin((y / 512) * Math.PI) + 6; g.lineWidth = 3; g.beginPath(); g.moveTo(64, y); g.lineTo(64 - w, y + 26); g.moveTo(64, y); g.lineTo(64 + w, y + 26); g.stroke(); }
    tex = new THREE.CanvasTexture(c); return tex;
  };
})();
export const Palm: React.FC<{ p: V3; h?: number; lean?: number; dir?: number; t: number; wind?: number; seed?: number }> = ({ p, h = 9, lean = 1.2, dir = 0, t, wind = 1, seed = 1 }) => {
  const r = rnd(seed * 97 + 3);
  const curve = useMemo(() => new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(lean * 0.2, h * 0.55, 0), new THREE.Vector3(lean, h, 0)), [h, lean]);
  const trunk = useMemo(() => new THREE.TubeGeometry(curve, 24, 0.17, 10, false), [curve]);
  const fronds = useMemo(() => {
    const out: { a: number; tilt: number; len: number }[] = []; const rr = rnd(seed * 31 + 7);
    for (let i = 0; i < 13; i++) out.push({ a: (i / 13) * Math.PI * 2 + rr() * 0.3, tilt: 0.35 + rr() * 0.7, len: 3.2 + rr() * 1.4 });
    return out;
  }, [seed]);
  const fmat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3f6b34", alphaMap: frondTex(), alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.8 }), []);
  const gust = Math.sin(t * 2.3 + r() * 6) * 0.5 + Math.sin(t * 5.1 + r() * 3) * 0.25;
  return (
    <group position={p} rotation={[0, dir, 0]}>
      <mesh geometry={trunk}><meshStandardMaterial color="#6b5a46" roughness={0.95} /></mesh>
      <group position={[lean, h, 0]}>
        {fronds.map((f, i) => {
          const blow = wind * (0.6 + 0.4 * gust);            // fronds stream downwind (+x)
          const ay = f.a + blow * 0.8 * Math.sin(f.a) * -0.6;
          return (
            <group key={i} rotation={[0, ay, 0]}>
              <group rotation={[0, 0, -(f.tilt + blow * 0.5 * (0.5 + 0.5 * Math.cos(f.a)))]}>
                <mesh position={[f.len / 2, 0, 0]} rotation={[Math.PI / 2, 0, -Math.PI / 2]} material={fmat}><planeGeometry args={[1.1, f.len, 1, 6]} /></mesh>
              </group>
            </group>
          );
        })}
        {[0, 1, 2, 3].map((k) => <mesh key={k} position={[Math.cos(k * 1.6) * 0.25, -0.25, Math.sin(k * 1.6) * 0.25]}><sphereGeometry args={[0.2, 10, 8]} /><meshStandardMaterial color="#5a4a22" roughness={0.7} /></mesh>)}
      </group>
    </group>
  );
};

// ---------- RK Beach pieces: blue railing pillars with steel rails, street lamps ----------
export const Railing: React.FC<{ from: V3; to: V3; n?: number }> = ({ from, to, n = 40 }) => {
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), len = a.distanceTo(b), mid = a.clone().add(b).multiplyScalar(0.5);
  const ang = Math.atan2(b.x - a.x, b.z - a.z);
  return (
    <group>
      {Array.from({ length: n + 1 }, (_, i) => { const p = a.clone().lerp(b, i / n); return <mesh key={i} position={[p.x, p.y + 0.55, p.z]}><boxGeometry args={[0.28, 1.1, 0.28]} /><meshStandardMaterial color="#2c6fb0" roughness={0.6} /></mesh>; })}
      {[0.75, 1.05].map((y) => <mesh key={y} position={[mid.x, mid.y + y, mid.z]} rotation={[0, ang, 0]}><boxGeometry args={[0.07, 0.07, len]} /><meshStandardMaterial color="#c9d0d6" metalness={0.8} roughness={0.3} /></mesh>)}
    </group>
  );
};
export const Lamp: React.FC<{ p: V3; on?: number; side?: number }> = ({ p, on = 1, side = -1 }) => (
  <group position={p}>
    <mesh position={[0, 3.2, 0]}><cylinderGeometry args={[0.07, 0.11, 6.4, 10]} /><meshStandardMaterial color="#2b2f35" metalness={0.6} roughness={0.4} /></mesh>
    <mesh position={[side * 0.6, 6.35, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.05, 0.05, 1.2, 8]} /><meshStandardMaterial color="#2b2f35" /></mesh>
    <mesh position={[side * 1.15, 6.25, 0]}><boxGeometry args={[0.5, 0.14, 0.26]} /><meshStandardMaterial color="#ffd9a0" emissive="#ffb35a" emissiveIntensity={3 * on} /></mesh>
    <pointLight position={[side * 1.15, 5.9, 0]} intensity={18 * on} distance={14} color="#ffbb6e" />
  </group>
);
// city blocks with lit windows (a canvas texture shared by all)
const windowTex = (() => {
  let tex: THREE.CanvasTexture | null = null;
  return () => {
    if (tex) return tex;
    const c = document.createElement("canvas"); c.width = 256; c.height = 512; const g = c.getContext("2d")!; const r = rnd(5);
    g.fillStyle = "#8d949b"; g.fillRect(0, 0, 256, 512);
    for (let y = 8; y < 512; y += 22) for (let x = 10; x < 250; x += 26) { const lit = r() < 0.38; g.fillStyle = lit ? (r() < 0.5 ? "#ffcf86" : "#fff1d0") : "#2c3138"; g.fillRect(x, y, 16, 13); }
    tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; return tex;
  };
})();
export const Block: React.FC<{ p: V3; s: V3; color?: string }> = ({ p, s, color = "#c9c4bb" }) => {
  const mat = useMemo(() => { const t = windowTex().clone(); t.needsUpdate = true; t.repeat.set(s[0] / 8, s[1] / 12); return new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: new THREE.Color("#ffcf86"), emissiveIntensity: 0.55, color, roughness: 0.85 }); }, [s, color]);
  return <mesh position={[p[0], p[1] + s[1] / 2, p[2]]} material={mat}><boxGeometry args={s} /></mesh>;
};
// Kailasagiri: a green hill rising from the bay with a white shrine and lights on top
export const Hill: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => {
  const geo = useMemo(() => {
    const g = new THREE.SphereGeometry(40, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2); const pos = g.attributes.position as THREE.BufferAttribute; const r = rnd(9);
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i); const k = 0.5 + 0.35 * Math.sin(x * 0.12) * Math.cos(z * 0.1) + r() * 0.06; pos.setY(i, y * k); }
    g.computeVertexNormals(); return g;
  }, []);
  return (
    <group position={p} scale={[s * 1.6, s, s]}>
      <mesh geometry={geo}><meshStandardMaterial color="#2e4a2c" roughness={1} /></mesh>
      <group position={[2, 24, 0]}>
        <mesh position={[0, 2, 0]}><boxGeometry args={[6, 4, 4]} /><meshStandardMaterial color="#efe9de" emissive="#ffe2b0" emissiveIntensity={0.25} /></mesh>
        <mesh position={[0, 5.2, 0]}><coneGeometry args={[2, 3, 8]} /><meshStandardMaterial color="#f4efe6" emissive="#ffe2b0" emissiveIntensity={0.3} /></mesh>
        {[-6, -3, 3, 6].map((x) => <mesh key={x} position={[x, 0.5, 2.5]}><sphereGeometry args={[0.35, 8, 6]} /><meshBasicMaterial color="#ffd18a" /></mesh>)}
        <pointLight position={[0, 6, 4]} intensity={60} distance={30} color="#ffcf8a" />
      </group>
    </group>
  );
};
// rain: streaks falling with the wind, as line segments in a box around the camera
export const Rain3D: React.FC<{ t: number; center: V3; size?: V3; n?: number; wind?: number }> = ({ t, center, size = [40, 24, 60], n = 3500, wind = 0.45 }) => {
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const r = rnd(17), pts = new Float32Array(n * 6);
  for (let i = 0; i < n; i++) {
    const x0 = (r() - 0.5) * size[0], z = (r() - 0.5) * size[2], sp = 14 + r() * 8, ph = r();
    const y = size[1] - (((t * sp) / size[1] + ph) % 1) * size[1];
    const x = x0 + ((size[1] - y) * wind) % size[0];
    const L = 0.7 + r() * 0.5;
    pts.set([center[0] + x, center[1] + y, center[2] + z, center[0] + x - wind * L, center[1] + y - L, center[2] + z], i * 6);
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pts, 3));
  return <lineSegments geometry={geo}><lineBasicMaterial color="#c8d4de" transparent opacity={0.45} /></lineSegments>;
};
// a soft round droplet for spray particles
const dotTex = (() => { let tex: THREE.CanvasTexture | null = null; return () => { if (tex) return tex; const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d")!; const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.5, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); tex = new THREE.CanvasTexture(c); return tex; }; })();
// spray bursting off the sea wall when a wave hits
export const Spray: React.FC<{ t: number; at: V3; along?: number; period?: number; n?: number }> = ({ t, at, along = 60, period = 3.2, n = 1600 }) => {
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const r = rnd(23), pts = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const z = (r() - 0.5) * along, delay = ((z / along + 0.5) * 1.1 + r() * 0.2), u = ((t - delay) / period) % 1, k = u < 0 ? u + 1 : u;
    const vy = 5 + r() * 9, vx = -(1 + r() * 4), age = k * 1.8;
    pts.set([at[0] + vx * age, at[1] + Math.max(0, vy * age - 4.9 * age * age), at[2] + z], i * 3);
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pts, 3));
  return <points geometry={geo}><pointsMaterial color="#eef4f7" map={dotTex()} size={0.16} transparent opacity={0.8} depthWrite={false} sizeAttenuation /></points>;
};

// ---------- Kakinada pieces: a fishing trawler (hull, wheelhouse, masts, tarpaulin) ----------
const HULLS = ["#2f6fb3", "#c43c2c", "#e2a72b", "#2f8a6a", "#e8e2d6"];
export const Trawler: React.FC<{ p: V3; ry?: number; t: number; seed?: number; s?: number }> = ({ p, ry = 0, t, seed = 1, s = 1 }) => {
  const r = rnd(seed * 13 + 5), col = HULLS[Math.floor(r() * HULLS.length)], stripe = HULLS[Math.floor(r() * HULLS.length)];
  const hull = useMemo(() => {
    const sh = new THREE.Shape(); sh.moveTo(-5, 0.6); sh.quadraticCurveTo(-4.6, -1.2, -2.5, -1.4); sh.lineTo(3.4, -1.4); sh.quadraticCurveTo(5.6, -0.6, 6.2, 1.2); sh.lineTo(-5, 1.2); sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: 3, bevelEnabled: true, bevelThickness: 0.35, bevelSize: 0.3, bevelSegments: 3 }); g.translate(0, 0, -1.5); return g;
  }, []);
  const roll = Math.sin(t * 1.4 + seed) * 0.06, pitch = Math.sin(t * 1.1 + seed * 2) * 0.04, bob = Math.sin(t * 1.3 + seed) * 0.15;
  return (
    <group position={[p[0], p[1] + bob, p[2]]} rotation={[roll, ry, pitch]} scale={s}>
      <mesh geometry={hull}><meshStandardMaterial color={col} roughness={0.7} /></mesh>
      <mesh position={[0.5, 0.9, 0]}><boxGeometry args={[11.4, 0.25, 3.7]} /><meshStandardMaterial color={stripe} roughness={0.7} /></mesh>
      <mesh position={[-2.6, 2.2, 0]}><boxGeometry args={[2.6, 2.2, 2.6]} /><meshStandardMaterial color="#f1ece2" roughness={0.6} /></mesh>
      <mesh position={[-1.3, 2.4, 0]}><boxGeometry args={[0.05, 0.7, 2.0]} /><meshStandardMaterial color="#1c2733" emissive="#ffb35a" emissiveIntensity={0.4} /></mesh>
      <mesh position={[-2.6, 3.4, 0]}><boxGeometry args={[3.0, 0.15, 3.0]} /><meshStandardMaterial color={stripe} /></mesh>
      <mesh position={[1.8, 4.2, 0]}><cylinderGeometry args={[0.08, 0.1, 7, 8]} /><meshStandardMaterial color="#d8c27a" /></mesh>
      <mesh position={[1.8, 6.4, 0]} rotation={[0, 0, 0.5]}><cylinderGeometry args={[0.05, 0.05, 4, 6]} /><meshStandardMaterial color="#d8c27a" /></mesh>
      <mesh position={[3.4, 1.7, 0]} rotation={[0, 0, 0.12]}><boxGeometry args={[2.6, 0.9, 2.8]} /><meshStandardMaterial color="#1f5fb8" roughness={0.9} /></mesh>
      <mesh position={[-2.6, 4.0, 0.9]}><sphereGeometry args={[0.12, 8, 6]} /><meshBasicMaterial color="#ffd18a" /></mesh>
    </group>
  );
};
// a tiled-roof village house
export const House: React.FC<{ p: V3; ry?: number; s?: number; lit?: number }> = ({ p, ry = 0, s = 1, lit = 1 }) => {
  const roof = useMemo(() => { const sh = new THREE.Shape(); sh.moveTo(-3.6, 0); sh.lineTo(0, 2.4); sh.lineTo(3.6, 0); sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, { depth: 6.4, bevelEnabled: false }); g.translate(0, 0, -3.2); return g; }, []);
  return (
    <group position={p} rotation={[0, ry, 0]} scale={s}>
      <mesh position={[0, 1.5, 0]}><boxGeometry args={[6.4, 3, 5.6]} /><meshStandardMaterial color="#efe6d6" roughness={0.9} /></mesh>
      <mesh position={[0, 3, 0]} geometry={roof}><meshStandardMaterial color="#a8432c" roughness={0.85} /></mesh>
      <mesh position={[0, 1.1, 2.81]}><boxGeometry args={[1.1, 2.1, 0.05]} /><meshStandardMaterial color="#5a3a24" /></mesh>
      {[-2, 2].map((x) => <mesh key={x} position={[x, 1.7, 2.81]}><boxGeometry args={[1, 0.9, 0.05]} /><meshStandardMaterial color="#2a2a2a" emissive="#ffb04a" emissiveIntensity={1.2 * lit} /></mesh>)}
      <pointLight position={[0, 2, 4]} intensity={6 * lit} distance={8} color="#ffb04a" />
    </group>
  );
};
// an electric pole with sagging wires
export const Pole: React.FC<{ p: V3; t: number; sway?: number }> = ({ p, t, sway = 0 }) => (
  <group position={p} rotation={[0, 0, Math.sin(t * 2.2) * 0.02 * sway]}>
    <mesh position={[0, 4.5, 0]}><cylinderGeometry args={[0.13, 0.18, 9, 8]} /><meshStandardMaterial color="#8f8b84" roughness={0.9} /></mesh>
    <mesh position={[0, 8.6, 0]}><boxGeometry args={[2.6, 0.14, 0.14]} /><meshStandardMaterial color="#5c5a56" /></mesh>
    {[-1.1, 0, 1.1].map((x) => <mesh key={x} position={[x, 8.75, 0]}><cylinderGeometry args={[0.06, 0.06, 0.2, 6]} /><meshStandardMaterial color="#e9e4da" /></mesh>)}
  </group>
);
export const Wire: React.FC<{ a: V3; b: V3; sag?: number; t: number; swing?: number }> = ({ a, b, sag = 0.8, t, swing = 0 }) => {
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const pts: number[] = [];
  for (let i = 0; i <= 24; i++) { const u = i / 24, s = Math.sin(Math.PI * u); pts.push(a[0] + (b[0] - a[0]) * u + s * swing * Math.sin(t * 3), a[1] + (b[1] - a[1]) * u - s * sag, a[2] + (b[2] - a[2]) * u); }
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  const line = useMemo(() => new THREE.Line(geo, new THREE.LineBasicMaterial({ color: "#1a1c20" })), [geo]);
  return <primitive object={line} />;
};
