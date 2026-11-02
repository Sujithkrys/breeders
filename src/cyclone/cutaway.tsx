// A cyclone in cutaway: the warm sea, evaporation rising, low-level inflow spiralling in, the eyewall towers where air
// rushes up, the clear eye, the anvil outflow at the top. The near half is clipped away and the cut face is drawn as a
// solid section so the inside reads like a diagram. Units: 1 = ~100 km across (heights exaggerated).
import React, { useMemo } from "react";
import * as THREE from "three";

const EYE = 0.62;                         // eye radius
export const cloudTop = (r: number) => 0.35 + 3.0 * Math.exp(-Math.pow((r - 1.05) / 0.55, 2)) + 1.15 * Math.exp(-r / 3.2);
const rnd = (s: number) => { let x = s; return () => ((x = (x * 16807) % 2147483647) / 2147483647); };

// sea: warm near the storm, waves and sun glint
const seaVS = `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const seaFS = `uniform float uTime; uniform float uWarm; varying vec3 vW;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 5; i++){ v += a*noise(p); p *= 2.1; a *= .5; } return v; }
void main(){
  vec2 p = vW.xz; float r = length(p);
  float a = atan(p.y, p.x) + 1.5 * log(r + 0.2) + uTime * 0.25;
  float h = fbm(vec2(a * 3.0, r * 2.0) + uTime * 0.2) * 0.6 + fbm(p * 4.0 - uTime * 0.4) * 0.4;
  vec3 deep = vec3(0.02, 0.12, 0.2), shallow = vec3(0.05, 0.28, 0.38);
  vec3 col = mix(deep, shallow, h);
  vec3 warm = mix(vec3(0.95, 0.35, 0.08), vec3(1.0, 0.72, 0.2), h);
  col = mix(col, warm, uWarm * smoothstep(7.0, 0.5, r) * 0.22);
  float foam = smoothstep(0.62, 0.8, h) * smoothstep(5.0, 1.0, r);
  col += foam * 0.35;
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;
export const Sea: React.FC<{ t: number; warm?: number }> = ({ t, warm = 0 }) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({ vertexShader: seaVS, fragmentShader: seaFS, uniforms: { uTime: { value: 0 }, uWarm: { value: 0 } } }), []);
  mat.uniforms.uTime.value = t; mat.uniforms.uWarm.value = warm;
  return <mesh rotation={[-Math.PI / 2, 0, 0]} material={mat}><planeGeometry args={[60, 60]} /></mesh>;
};

// cloud puffs: soft camera-facing sprites (instanced), towering in the eyewall, spiral bands outside, an anvil on top.
// Only the far half is built (z < 0), so the near side reads as cut away. Sorted back to front once for clean blending.
const cloudSprite = (() => {
  let tex: THREE.CanvasTexture | null = null;
  return () => {
    if (tex) return tex;
    const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!; const r = rnd(3);
    for (let i = 0; i < 26; i++) {
      const x = 128 + (r() - 0.5) * 120, y = 128 + (r() - 0.5) * 110, rr = 40 + r() * 70;
      const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, "rgba(255,255,255,0.55)"); gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    }
    tex = new THREE.CanvasTexture(c); return tex;
  };
})();
const spriteVS = `attribute float aShade; varying vec2 vUv; varying float vShade; varying float vY;
void main(){
  vUv = uv; vShade = aShade;
  vec4 c = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  float s = length(instanceMatrix[0].xyz), sy = length(instanceMatrix[1].xyz);
  vY = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).y;
  c.xy += position.xy * vec2(s, sy) * 2.0;
  gl_Position = projectionMatrix * c;
}`;
const spriteFS = `uniform sampler2D map; uniform float uFlash; varying vec2 vUv; varying float vShade; varying float vY;
void main(){
  float a = texture2D(map, vUv).a;
  float top = smoothstep(0.2, 3.6, vY);
  vec3 col = mix(vec3(0.42, 0.47, 0.55), vec3(1.0, 0.98, 0.95), clamp(top * 0.75 + vShade * 0.5, 0.0, 1.0));
  col += vec3(0.75, 0.8, 1.0) * uFlash * (1.0 - top) * 0.6;
  gl_FragColor = vec4(col, a * 0.92);
  #include <colorspace_fragment>
}`;
export const CycloneClouds: React.FC<{ t: number; camPos: [number, number, number]; grow?: number; flash?: number }> = ({ t, camPos, grow = 1, flash = 0 }) => {
  const { geo, mat, items } = useMemo(() => {
    const r = rnd(11), list: { p: THREE.Vector3; s: number; sy: number; sh: number }[] = [];
    const add = (x: number, y: number, z: number, s: number, sy = s, sh = 0.5) => { if (z < 0.05) list.push({ p: new THREE.Vector3(x, y, z), s, sy, sh }); };
    for (let i = 0; i < 3200; i++) {
      const R = EYE + Math.pow(r(), 1.5) * 6.6, arm = r() < 0.5 ? 0 : Math.PI;
      const th = arm + 2.6 * Math.log(R) + (r() - 0.5) * (R < 1.7 ? 6.3 : 1.25);
      const top = cloudTop(R), y = 0.5 + Math.pow(r(), 0.8) * (top - 0.5);
      add(Math.cos(th) * R, y, Math.sin(th) * R, 0.28 + r() * 0.3 + (R < 1.7 ? 0.14 : 0), undefined, r());
    }
    for (let i = 0; i < 900; i++) {                                  // the anvil spreading out at the top
      const R = 0.9 + Math.pow(r(), 0.8) * 5.6, th = r() * Math.PI * 2;
      add(Math.cos(th) * R, 3.3 + r() * 0.3 - R * 0.07, Math.sin(th) * R, 0.45 + r() * 0.35, 0.16 + r() * 0.1, 0.9);
    }
    for (let i = 0; i < 260; i++) {                                  // the cut face: dense puffs right on the section plane
      const R = EYE + 0.05 + r() * 6.2, sgn = r() < 0.5 ? -1 : 1, top = cloudTop(R);
      add(sgn * R, 0.5 + r() * (top - 0.5), -r() * 0.12, 0.26 + r() * 0.22, undefined, r() * 0.6);
    }
    const cam = new THREE.Vector3(...camPos);
    list.sort((a, b) => b.p.distanceTo(cam) - a.p.distanceTo(cam));
    const g = new THREE.PlaneGeometry(1, 1);
    g.setAttribute("aShade", new THREE.InstancedBufferAttribute(new Float32Array(list.map((x) => x.sh)), 1));
    const m = new THREE.ShaderMaterial({ vertexShader: spriteVS, fragmentShader: spriteFS, transparent: true, depthWrite: false, uniforms: { map: { value: cloudSprite() }, uFlash: { value: 0 } } });
    return { geo: g, mat: m, items: list };
  }, [camPos]);
  mat.uniforms.uFlash.value = flash;
  const ref = React.useRef<THREE.InstancedMesh>(null);
  React.useLayoutEffect(() => {
    if (!ref.current) return;
    const m = new THREE.Matrix4(), q = new THREE.Quaternion();
    items.forEach((it, i) => {
      const a = -t * 0.12 * (1.2 / Math.max(0.8, Math.hypot(it.p.x, it.p.z)));   // inner clouds turn faster
      const x = it.p.x * Math.cos(a) - it.p.z * Math.sin(a), z = it.p.x * Math.sin(a) + it.p.z * Math.cos(a);
      m.compose(new THREE.Vector3(x, it.p.y * grow, Math.min(z, 0.05)), q, new THREE.Vector3(it.s, it.sy * grow, it.s));
      ref.current!.setMatrixAt(i, m);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  }, [t, grow, items]);
  return <instancedMesh ref={ref} args={[geo, mat, items.length]} frustumCulled={false} />;
};

// the cut face: a solid section through the storm (eye clear, eyewall towers, anvil, rain shafts)
const cutFS = `uniform float uTime; varying vec2 vUv;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 5; i++){ v += a*noise(p); p *= 2.1; a *= .5; } return v; }
float top(float r){ return 0.35 + 3.0 * exp(-pow((r - 1.05) / 0.55, 2.0)) + 1.15 * exp(-r / 3.2); }
void main(){
  float x = (vUv.x - 0.5) * 14.0, y = vUv.y * 4.4, r = abs(x);
  float n = fbm(vec2(x * 1.6, y * 1.6) + uTime * 0.05);
  float edge = top(r) + (n - 0.5) * 0.35;
  float inside = step(0.62 + (n - 0.5) * 0.12, r) * step(0.45 - n * 0.15, y) * step(y, edge);
  float anvil = step(0.75, r) * step(r, 6.0) * smoothstep(3.0, 3.15, y) * smoothstep(3.75 - r * 0.06, 3.55 - r * 0.06, y) * step(0.35, n);
  float rain = step(y, 0.5) * step(0.6, r) * step(r, 1.7) * step(0.5, fbm(vec2(x * 7.0, y * 1.0 - uTime * 3.0)));
  float a = max(max(inside, anvil), rain * 0.6);
  vec3 c = mix(vec3(0.58, 0.62, 0.68), vec3(0.97), smoothstep(0.3, 1.0, y / max(edge, 0.5)) * 0.8 + n * 0.2);
  c = mix(c, vec3(0.42, 0.46, 0.52), rain * (1.0 - inside));
  gl_FragColor = vec4(c, a * 0.97);
  #include <colorspace_fragment>
}`;
export const CutFace: React.FC<{ t: number }> = ({ t }) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({ vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`, fragmentShader: cutFS, transparent: true, side: THREE.DoubleSide, uniforms: { uTime: { value: 0 } } }), []);
  mat.uniforms.uTime.value = t;
  return <mesh position={[0, 2.2, 0.005]} material={mat}><planeGeometry args={[14, 4.4]} /></mesh>;
};

// flow arrows: tubes with a moving bright pulse and a cone head
export const Flow: React.FC<{ curve: THREE.Curve<THREE.Vector3>; color: string; t: number; r?: number; speed?: number }> = ({ curve, color, t, r = 0.045, speed = 0.35 }) => {
  const tube = useMemo(() => new THREE.TubeGeometry(curve, 120, r, 10, false), [curve, r]);
  const end = curve.getPointAt(1), dir = curve.getTangentAt(1);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  const pulses = [0, 1, 2].map((k) => ((t * speed + k / 3) % 1));
  return (
    <group>
      <mesh geometry={tube} renderOrder={10}><meshBasicMaterial color={color} transparent opacity={0.9} toneMapped={false} depthTest={false} /></mesh>
      <mesh position={end} quaternion={q} renderOrder={10}><coneGeometry args={[r * 3, r * 7, 16]} /><meshBasicMaterial color={color} toneMapped={false} depthTest={false} transparent /></mesh>
      {pulses.map((u, i) => <mesh key={i} position={curve.getPointAt(u)} renderOrder={11}><sphereGeometry args={[r * 1.9, 12, 10]} /><meshBasicMaterial color="#fff" toneMapped={false} depthTest={false} transparent /></mesh>)}
    </group>
  );
};
export const Flows: React.FC<{ t: number; show?: { in?: number; up?: number; out?: number } }> = ({ t, show = { in: 1, up: 1, out: 1 } }) => {
  const curves = useMemo(() => {
    const spiral = (r0: number, r1: number, y: number, th0: number, turns: number, outward = false) => new THREE.CatmullRomCurve3(Array.from({ length: 40 }, (_, i) => {
      const u = i / 39, R = r0 + (r1 - r0) * u, th = th0 + (outward ? -1 : 1) * turns * Math.PI * 2 * u;
      return new THREE.Vector3(Math.cos(th) * R, y, -Math.abs(Math.sin(th) * R) - 0.05);
    }));
    return {
      inflow: [spiral(6.0, 1.2, 0.22, 0.3, 0.35), spiral(6.0, 1.2, 0.22, Math.PI - 0.3, -0.35)],
      updraft: [new THREE.CatmullRomCurve3([new THREE.Vector3(1.15, 0.3, 0.02), new THREE.Vector3(1.05, 1.6, 0.02), new THREE.Vector3(0.98, 3.0, 0.02)]),
                new THREE.CatmullRomCurve3([new THREE.Vector3(-1.15, 0.3, 0.02), new THREE.Vector3(-1.05, 1.6, 0.02), new THREE.Vector3(-0.98, 3.0, 0.02)])],
      outflow: [new THREE.CatmullRomCurve3([new THREE.Vector3(1.0, 3.35, 0.02), new THREE.Vector3(2.8, 3.55, 0.02), new THREE.Vector3(5.2, 3.3, 0.02)]),
                new THREE.CatmullRomCurve3([new THREE.Vector3(-1.0, 3.35, 0.02), new THREE.Vector3(-2.8, 3.55, 0.02), new THREE.Vector3(-5.2, 3.3, 0.02)])],
    };
  }, []);
  return (
    <group>
      {(show.in ?? 0) > 0 && curves.inflow.map((c, i) => <Flow key={`i${i}`} curve={c} color="#FF8A2A" t={t} />)}
      {(show.up ?? 0) > 0 && curves.updraft.map((c, i) => <Flow key={`u${i}`} curve={c} color="#FF4D2E" t={t} speed={0.5} />)}
      {(show.out ?? 0) > 0 && curves.outflow.map((c, i) => <Flow key={`o${i}`} curve={c} color="#5FC8FF" t={t} />)}
    </group>
  );
};
// water vapour rising off the warm sea
export const Vapour: React.FC<{ t: number; amount?: number }> = ({ t, amount = 1 }) => {
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const n = Math.floor(500 * amount), r = rnd(5), p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const R = 0.7 + Math.pow(r(), 0.7) * 5.5, th = r() * Math.PI * 2, sp = 0.25 + r() * 0.35, ph = r();
    const y = ((t * sp + ph) % 1) * 2.2;
    p.set([Math.cos(th) * R * (1 - y * 0.06), y, -Math.abs(Math.sin(th) * R)], i * 3);
  }
  geo.setAttribute("position", new THREE.BufferAttribute(p, 3));
  return <points geometry={geo}><pointsMaterial color="#e8f6ff" size={0.035} transparent opacity={0.75} sizeAttenuation /></points>;
};
export const CutawayLights: React.FC = () => (
  <>
    <hemisphereLight args={["#dfe9ff", "#1a2a33", 0.9]} />
    <directionalLight position={[-6, 9, 7]} intensity={2.4} color="#fff3e2" />
    <directionalLight position={[6, 3, -4]} intensity={0.6} color="#9fc4ff" />
    <fog attach="fog" args={["#0b1622", 14, 34]} />
  </>
);
