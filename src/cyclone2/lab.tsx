// How a cyclone forms, as one continuous watercolour 3D world (narration lines 7–13, s = 30.3 … 65.8 s).
// A round slab of the Bay of Bengal floats on paper: its side wall shows the warm top layer of water. The camera
// moves through one unbroken take while the story plays on it: the sea warms → vapour and warm air rise → a low
// forms and air rushes in → Earth's spin turns it anticlockwise → towers grow and release heat → the eye clears →
// the storm is cut open to show the eye, the eyewall and the bands. All values are functions of s (film seconds).
import React, { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import * as THREE from "three";
import { PuffCloud, RainShafts } from "./puffs";
import { Callout, LTitle, Marker } from "./overlay";
import { Cam, CamCfg, keyed, L1, mixHex, NOISE, paintMat, Paper, project, ramp, rampOut, rnd, Stage, V3 } from "./stage";
import { useTextures } from "../cyclone/kit";

const R = 8, DEPTH = 2.2;
const TEAL = "#1E9FB4", ORANGE = "#FF5A1F", BLUE = "#2F5FF5", VIOLET = "#6C63FF";

// ---------- the sea slab ----------
const topVS = `uniform float uTime; varying vec3 vW; varying float vH;
float wv(vec2 p, float t){ return sin(p.x * 1.7 + t * 1.3) * 0.5 + sin(p.y * 2.3 - t * 1.1 + p.x * 0.6) * 0.35 + sin((p.x + p.y) * 4.1 + t * 2.2) * 0.15; }
void main(){ vec4 w = modelMatrix * vec4(position, 1.0); float r = length(w.xz);
  float h = wv(w.xz, uTime) * 0.045 * smoothstep(7.95, 7.3, r); w.y += h; vH = h; vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w; }`;
const topFS = `uniform float uTime; uniform float uWarm; uniform float uLow; uniform float uSpin; uniform vec3 uSun; uniform float uCut; varying vec3 vW; varying float vH;
${NOISE}
void main(){
  float r = length(vW.xz); if (r > 8.0 || vW.z > uCut) discard;
  vec2 p = vW.xz; float th = atan(-p.y, p.x);
  // wind on the water follows the storm once it spins
  float a = th + uSpin * 2.2 * log(r + 0.5) - uTime * 0.3 * uSpin;
  vec2 sp = mix(p, vec2(a * 2.6, r * 1.4), uSpin);
  float n = fbm(p * 0.35 + 2.0);
  vec3 c1 = vec3(0.09, 0.55, 0.72), c2 = vec3(0.06, 0.44, 0.64);
  vec3 col = mix(c1, c2, step(0.52, n));                                       // two flat tones of water
  // warm water: the surface tints toward coral as it heats
  col = mix(col, mix(vec3(0.98, 0.52, 0.34), vec3(0.95, 0.42, 0.30), step(0.52, n)), uWarm * 0.3);
  // illustrated wave strokes: short white dashes drifting with the wind
  float w = fbm(sp * vec2(0.6, 1.2) + vec2(0.0, uTime * 0.08));
  float lane = abs(fract(sp.y * 1.3 + w * 2.2 - uTime * 0.12) - 0.5);
  float dash = step(0.56, noise(vec2(sp.x * 1.6, floor(sp.y * 1.3 + w * 2.2 - uTime * 0.12) * 3.7)));
  col = mix(col, vec3(0.92, 0.97, 1.0), smoothstep(0.035, 0.015, lane) * dash * 0.85);
  // isobars round the low, and its warm-red centre
  float rings = smoothstep(0.05, 0.02, abs(fract(r / 1.55 - 0.15) - 0.5) - 0.45) * smoothstep(0.9, 1.6, r) * smoothstep(7.8, 6.6, r);
  col = mix(col, vec3(1.0), rings * uLow * 0.8);
  col = mix(col, vec3(0.93, 0.30, 0.22), uLow * smoothstep(1.25, 1.15, r) * 0.45);
  col *= 0.94 + 0.06 * smoothstep(7.95, 7.7, r);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;
// the wall and the cut face share one painting of the water column: a warm top layer over cool deep water
const columnFS = `uniform float uWarm; uniform float uTime; varying vec3 vW;
void main(){
  float d = -vW.y / ${DEPTH.toFixed(1)};                         // 0 at the surface, 1 at the bottom
  float layer = 0.27 + 0.015 * sin(vW.x * 1.7 + vW.z * 1.3 + uTime * 0.8);
  vec3 top = mix(vec3(0.16, 0.66, 0.78), vec3(1.0, 0.45, 0.20), uWarm);
  vec3 midc = vec3(0.07, 0.42, 0.62), deep = vec3(0.07, 0.20, 0.42);
  vec3 col = d < layer ? top : (d < 0.62 ? midc : deep);                       // flat bands: warm top, cool deep
  col = mix(col, col * 1.12 + 0.05, smoothstep(0.03, 0.0, d));
  float line = smoothstep(0.012, 0.004, abs(d - layer)) * uWarm;
  col = mix(col, vec3(1.0, 0.96, 0.9), line);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;
const wVS = `varying vec3 vW;
#include <clipping_planes_pars_vertex>
void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
#include <clipping_planes_vertex>
}`;
const withClip = (fs: string) => fs.replace("void main(){", "#include <clipping_planes_pars_fragment>\nvoid main(){\n#include <clipping_planes_fragment>");
export const SeaSlab: React.FC<{ t: number; warm: number; low: number; spin: number; cut: number }> = ({ t, warm, low, spin, cut }) => {
  const clip = useMemo(() => [new THREE.Plane(new THREE.Vector3(0, 0, -1), 8.5)], []);
  clip[0].constant = cut;
  const mats = useMemo(() => {
    const top = new THREE.ShaderMaterial({ vertexShader: topVS, fragmentShader: topFS,
      uniforms: { uTime: { value: 0 }, uWarm: { value: 0 }, uLow: { value: 0 }, uSpin: { value: 0 }, uSun: { value: new THREE.Vector3(-0.55, 0.75, 0.42) }, uCut: { value: 8.5 } } });
    const wall = new THREE.ShaderMaterial({ vertexShader: wVS, fragmentShader: withClip(columnFS), side: THREE.DoubleSide, clipping: true, uniforms: { uWarm: { value: 0 }, uTime: { value: 0 } } });
    wall.clippingPlanes = clip;
    const cap = new THREE.ShaderMaterial({ vertexShader: wVS, fragmentShader: columnFS, side: THREE.DoubleSide, uniforms: { uWarm: { value: 0 }, uTime: { value: 0 } } });
    const bottom = paintMat("#14284d", { clip });
    return { top, wall, cap, bottom };
  }, [clip]);
  mats.top.uniforms.uTime.value = t; mats.top.uniforms.uWarm.value = warm; mats.top.uniforms.uLow.value = low; mats.top.uniforms.uSpin.value = spin; mats.top.uniforms.uCut.value = cut;
  mats.wall.uniforms.uWarm.value = warm; mats.wall.uniforms.uTime.value = t; mats.cap.uniforms.uWarm.value = warm; mats.cap.uniforms.uTime.value = t;
  const capW = cut < R ? 2 * Math.sqrt(R * R - cut * cut) : 0;
  return (
    <group>
      <mesh material={mats.top} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.001, R, 256, 90]} /></mesh>
      <mesh material={mats.wall} position={[0, -DEPTH / 2, 0]}><cylinderGeometry args={[R, R, DEPTH, 160, 8, true]} /></mesh>
      <mesh material={mats.bottom} position={[0, -DEPTH, 0]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[R, 96]} /></mesh>
      {capW > 0 ? <mesh material={mats.cap} position={[0, -DEPTH / 2, cut]}><planeGeometry args={[capW, DEPTH, 64, 8]} /></mesh> : null}
      {/* a soft painted shadow on the paper below */}
      <mesh ref={L1} position={[0.8, -DEPTH - 1.6, -0.6]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={-1}><planeGeometry args={[26, 26]} /><shaderMaterial transparent depthWrite={false}
        vertexShader={`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`}
        fragmentShader={`varying vec2 vUv; void main(){ float d = length((vUv - 0.5) * vec2(1.0, 1.15)) * 2.0; gl_FragColor = vec4(0.18, 0.2, 0.33, smoothstep(0.85, 0.25, d) * 0.28); }`} /></mesh>
    </group>
  );
};

// ---------- vapour: soft specks lifting off the warm water, drawn in toward the low ----------
const vapVS = `uniform float uTime; uniform float uAmt; uniform float uConv; uniform float uSpin; attribute vec4 aSeed; varying float vA;
void main(){
  float life = fract(uTime * (0.16 + aSeed.z * 0.12) + aSeed.w);
  float r0 = sqrt(aSeed.x) * 7.4, th = aSeed.y * 6.2832;
  float r = r0 * (1.0 - uConv * 0.45 * life);
  th += uSpin * life * 1.4 + sin(uTime * 0.7 + aSeed.w * 20.0) * 0.04;
  vec3 p = vec3(cos(th) * r, life * 2.6, -sin(th) * r);
  p.x += sin(life * 9.0 + aSeed.w * 30.0) * 0.08;
  vA = uAmt * smoothstep(0.0, 0.12, life) * smoothstep(1.0, 0.55, life) * step(aSeed.z, uAmt * 1.2);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = (0.18 + 0.4 * life) * 1000.0 / -mv.z;
  gl_Position = projectionMatrix * mv;
}`;
const vapFS = `varying float vA; void main(){ vec2 q = gl_PointCoord - 0.5; float d = length(q) * 2.0; float a = smoothstep(1.0, 0.1, d) * vA; if (a < 0.01) discard; gl_FragColor = vec4(vec3(0.97, 0.99, 1.0), a * 0.2); }`;
const Vapour: React.FC<{ t: number; amt: number; conv: number; spin: number }> = ({ t, amt, conv, spin }) => {
  const { geo, mat } = useMemo(() => {
    const n = 1400, r = rnd(17), seed = new Float32Array(n * 4), pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) seed.set([r(), r(), r(), r()], i * 4);
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 4));
    const m = new THREE.ShaderMaterial({ vertexShader: vapVS, fragmentShader: vapFS, transparent: true, depthWrite: false, uniforms: { uTime: { value: 0 }, uAmt: { value: 0 }, uConv: { value: 0 }, uSpin: { value: 0 } } });
    return { geo: g, mat: m };
  }, []);
  mat.uniforms.uTime.value = t; mat.uniforms.uAmt.value = amt; mat.uniforms.uConv.value = conv; mat.uniforms.uSpin.value = spin;
  if (amt <= 0) return null;
  return <points ref={L1} geometry={geo} material={mat} frustumCulled={false} renderOrder={8} />;
};

// ---------- painted 3D arrows: a tube that draws on, with flowing bands and a cone head ----------
const arrFS = `uniform vec3 uCol; uniform float uTime; uniform float uLen; uniform float uOp; varying vec2 vUv; varying vec3 vN; varying vec3 vW;
void main(){
  vec3 n = normalize(vN);
  float d = dot(n, normalize(vec3(-0.55, 0.75, 0.42)));
  vec3 c = mix(uCol * vec3(0.7, 0.72, 0.9), uCol, smoothstep(-0.1, -0.04, d));
  c = mix(c, min(uCol * 1.15 + 0.12, vec3(1.0)), smoothstep(0.55, 0.6, d));
  float f = fract(vUv.x * uLen * 0.55 - uTime * 0.9);
  c = mix(c, min(c * 1.25 + 0.1, vec3(1.0)), step(0.82, f) * 0.6);          // a light chevron flowing along
  gl_FragColor = vec4(c, uOp);
  #include <colorspace_fragment>
}`;
const arrVS = `varying vec2 vUv; varying vec3 vN; varying vec3 vW; void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
export const Arrow3D: React.FC<{ pts: V3[]; color: string; r?: number; draw?: number; t: number; op?: number }> = ({ pts, color, r = 0.09, draw = 1, t, op = 1 }) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({ vertexShader: arrVS, fragmentShader: arrFS, transparent: true, depthWrite: false, uniforms: { uCol: { value: new THREE.Color(color) }, uTime: { value: 0 }, uLen: { value: 1 }, uOp: { value: 1 } } }), [color]);
  const key = pts.map((p) => p.map((v) => v.toFixed(3)).join(",")).join(";");
  const curve = useMemo(() => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "centripetal"), [key]);
  const d = Math.max(0.02, Math.min(1, draw));
  const dq = Math.round(d * 120) / 120;
  const sub = useMemo(() => { const n = 48, a: THREE.Vector3[] = []; for (let i = 0; i <= n; i++) a.push(curve.getPointAt((i / n) * dq * 0.97)); return new THREE.CatmullRomCurve3(a); }, [curve, dq]);
  const tube = useMemo(() => new THREE.TubeGeometry(sub, 64, r, 10, false), [sub, r]);
  if (draw <= 0 || op <= 0) return null;
  const len = curve.getLength() * dq;
  mat.uniforms.uTime.value = t; mat.uniforms.uLen.value = len; mat.uniforms.uOp.value = op;
  const end = curve.getPointAt(dq), dir = curve.getTangentAt(Math.min(dq, 0.999));
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return (
    <group renderOrder={10}>
      <mesh geometry={tube} material={mat} renderOrder={10} />
      <mesh position={end} quaternion={q} material={mat} renderOrder={10}><coneGeometry args={[r * 2.6, r * 6, 18]} /></mesh>
    </group>
  );
};

// ---------- a thermometer standing in the water ----------
const Thermo: React.FC<{ p: V3; fill: number; k: number }> = ({ p, fill, k }) => {
  const m = useMemo(() => ({ glass: paintMat("#F4F1EA"), red: paintMat("#E8432B", { emit: 0.25 }), cap: paintMat("#2A2F3A") }), []);
  if (k <= 0) return null;
  const H = 2.4;
  return (
    <group position={p} scale={[k, k, k]}>
      <mesh material={m.glass} position={[0, H / 2 + 0.1, 0]}><capsuleGeometry args={[0.16, H, 6, 20]} /></mesh>
      <mesh material={m.red} position={[0, -0.05, 0]}><sphereGeometry args={[0.24, 24, 18]} /></mesh>
      <mesh material={m.red} position={[0, 0.1 + (H * fill) / 2, 0.02]}><cylinderGeometry args={[0.075, 0.075, H * fill, 14]} /></mesh>
      {Array.from({ length: 9 }, (_, i) => <mesh key={i} material={m.cap} position={[0.12, 0.35 + i * 0.25, 0.1]}><boxGeometry args={[0.1, 0.018, 0.02]} /></mesh>)}
      <mesh material={m.cap} position={[0, H + 0.42, 0]}><cylinderGeometry args={[0.12, 0.16, 0.18, 16]} /></mesh>
    </group>
  );
};

// ---------- a small painted Earth, lit from our sun, India facing us ----------
const globeFS = `uniform sampler2D map; uniform vec3 uSun; varying vec2 vUv; varying vec3 vN; varying vec3 vW;
void main(){
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW);
  vec3 c = texture2D(map, vUv).rgb;
  float d = dot(n, normalize(uSun));
  c *= mix(vec3(0.42, 0.45, 0.72), vec3(1.12, 1.05, 0.95), smoothstep(-0.4, 0.5, d));
  c = pow(c, vec3(0.85)) * 1.05;
  c += vec3(0.35, 0.6, 1.0) * pow(1.0 - max(dot(n, v), 0.0), 2.5) * 0.7;
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`;
const PaintGlobe: React.FC = () => {
  const tex = useTextures(["cyclone/tex/world.topo.bathy.200412.3x5400x2700.jpg"]);
  const mat = useMemo(() => tex ? new THREE.ShaderMaterial({ vertexShader: arrVS, fragmentShader: globeFS, uniforms: { map: { value: tex[0] }, uSun: { value: new THREE.Vector3(-0.55, 0.75, 0.9) } } }) : null, [tex]);
  if (!mat) return null;
  return <mesh material={mat}><sphereGeometry args={[1, 96, 64]} /></mesh>;
};

// ---------- the story ----------
export const LAB_FROM = 30.16, LAB_TO = 65.84;
// the paper darkens to an indigo storm wash once the towers grow, so the white clouds stand out
export const labDark = (s: number) => ramp(s, 51.0, 53.0);
// camera path: [s, pos xyz, target xyz, fov]
const CAM: number[][] = [
  [30.2, 2.2, 1.7, 16.5, 0.8, 0.3, 5.6, 42],
  [33.4, 2.8, 2.6, 19.0, 0.2, 0.0, 3.4, 44],
  [36.3, 3.4, 3.4, 21.0, 0.0, 0.8, 1.2, 46],
  [39.8, 3.8, 6.5, 22.5, 0.0, 1.0, 0.0, 48],
  [43.5, 3.2, 14.5, 20.5, 0.0, 0.2, 0.2, 50],
  [47.0, 1.2, 23.0, 12.5, 0.0, 0.0, 0.0, 52],
  [50.8, 1.5, 22.0, 13.5, 0.0, 0.5, 0.0, 52],
  [53.6, 10.0, 7.0, 19.0, 0.0, 2.0, 0.0, 50],
  [57.4, 13.0, 8.5, 17.0, 0.0, 2.0, 0.0, 50],
  [59.6, 0.6, 27.5, 4.5, 0.0, 0.5, 0.0, 50],
  [61.4, 0.4, 25.5, 4.0, 0.0, 0.5, 0.0, 50],
  [63.0, 3.6, 6.2, 17.5, 3.4, 2.0, 0.0, 44],
  [65.9, 3.1, 5.4, 15.5, 3.0, 2.0, 0.0, 44],
];
export const labCam = (s: number): CamCfg => {
  const [px, py, pz, tx, ty, tz, fov] = keyed(CAM, s);
  return { pos: [px, py, pz], target: [tx, ty, tz], fov };
};
// how far the storm has turned: the integral of its spin rate
const spinRate = (s: number) => ramp(s, 46.9, 49.5) * (1 + 1.2 * ramp(s, 51.5, 58));
const turned = (s: number) => { let a = 0; const st = 0.1; for (let x = 46.9; x < s; x += st) a += spinRate(x) * st; return a * 0.55; };

export const labState = (s: number, t: number) => {
  const warm = ramp(s, 30.9, 33.2);
  const low = ramp(s, 40.3, 42.0) * (1 - ramp(s, 57.4, 59.0));
  const spin = ramp(s, 46.9, 49.6);
  const conv = ramp(s, 41.0, 46.0);
  const cut = 8 - 8.0 * ramp(s, 61.7, 63.4);
  const flashes = [62.9, 64.1, 65.0].reduce((m, f) => Math.max(m, Math.exp(-Math.pow((s - f) / 0.05, 2)) + 0.6 * Math.exp(-Math.pow((s - f - 0.16) / 0.04, 2))), 0);
  return {
    warm, low, spin, conv, cut,
    vapour: ramp(s, 35.9, 37.0) * (1 - 0.8 * ramp(s, 40.5, 43.0)),
    cloud: { t, cover: 0.7 * ramp(s, 36.4, 41.0), conv, org: ramp(s, 47.5, 56.0), rot: turned(s), grow: 0.05 + 0.95 * ramp(s, 51.6, 57.2),
      eye: ramp(s, 58.2, 60.6), heat: ramp(s, 52.6, 54.0) * (1 - 0.7 * ramp(s, 57.5, 59)), rain: ramp(s, 57.6, 59.5), flash: flashes, cut },
  };
};

const ring = (n: number, f: (i: number) => V3[]) => Array.from({ length: n }, (_, i) => f(i));
const polar = (R0: number, a: number, y: number): V3 => [Math.cos(a) * R0, y, -Math.sin(a) * R0];

export const LabWorld: React.FC<{ s: number }> = ({ s }) => {
  const t = s;
  const cam = labCam(s), st = labState(s, t), dk = labDark(s);
  const k7 = rampOut(s, 36.4, 37.6) * (1 - ramp(s, 40.6, 41.6));
  const k8 = rampOut(s, 40.6, 42.4) * (1 - ramp(s, 53.5, 55.0));
  const kUp = rampOut(s, 42.6, 44.2) * (1 - ramp(s, 53.5, 55.0));
  const kOut = rampOut(s, 54.0, 55.6) * (1 - ramp(s, 58.0, 59.0));
  const kG = rampOut(s, 47.0, 47.9) * (1 - ramp(s, 50.9, 51.6));
  const kCut = rampOut(s, 63.0, 64.0);
  const ups = ring(6, (i) => { const a = i * 1.07 + 0.4, R0 = 2.2 + (i % 3) * 1.6; return [polar(R0, a, 0.15), polar(R0 + 0.15, a + 0.12, 1.1), polar(R0 - 0.1, a + 0.05, 2.0), polar(R0 + 0.1, a + 0.15, 2.8)]; });
  const inflow = ring(8, (i) => { const a0 = (i / 8) * Math.PI * 2 + 0.2; return Array.from({ length: 14 }, (_, k) => { const u = k / 13; return polar(7.3 - 5.7 * u, a0 + st.spin * 1.9 * Math.pow(u, 1.3), 0.32); }); });
  const outflow = ring(6, (i) => { const a0 = (i / 6) * Math.PI * 2 + 0.5; return Array.from({ length: 10 }, (_, k) => { const u = k / 9; return polar(1.7 + 5.2 * u, a0 - 0.9 * u, 4.35 - 0.5 * u * u); }); });
  return (
    <>
      <Cam {...cam} />
      <Paper a={mixHex("#2A66B8", "#1C2350", dk)} b={mixHex("#F6AE7C", "#6A4F92", dk)} c={mixHex("#163F6E", "#121733", dk)} />
      <SeaSlab t={t} warm={st.warm} low={st.low} spin={st.spin * (1 - st.cloud.eye * 0)} cut={st.cut} />
      <Thermo p={[2.3, -0.1, 6.9]} fill={0.25 + 0.6 * ramp(s, 31.0, 33.6)} k={rampOut(s, 30.6, 31.4) * (1 - ramp(s, 39.6, 40.4))} />
      <Vapour t={t} amt={st.vapour} conv={st.conv} spin={st.spin} />
      <PuffCloud {...st.cloud} />
      <RainShafts t={t} amt={st.cloud.rain} rot={st.cloud.rot} cut={st.cut} />
      {k7 > 0 && ups.map((p, i) => <Arrow3D key={`u${i}`} pts={p} color={ORANGE} r={0.07} t={t} draw={rampOut(s, 36.5 + i * 0.12, 37.9 + i * 0.12)} op={k7} />)}
      {k8 > 0 && inflow.map((p, i) => <Arrow3D key={`i${i}`} pts={p} color={BLUE} r={0.12} t={t} draw={rampOut(s, 40.8 + i * 0.1, 42.6 + i * 0.1)} op={k8} />)}
      {kUp > 0 ? <Arrow3D pts={[[0, 0.3, 0], [0.05, 1.6, 0], [0, 3.0, 0], [0, 4.4, 0]]} color={ORANGE} r={0.2} t={t} draw={rampOut(s, 42.6, 44.2)} op={kUp} /> : null}
      {kOut > 0 && outflow.map((p, i) => <Arrow3D key={`o${i}`} pts={p} color={VIOLET} r={0.1} t={t} draw={rampOut(s, 54.0 + i * 0.1, 55.8 + i * 0.1)} op={kOut} />)}
      {kG > 0 ? (
        <group position={[0, 7.4, -1.5]} scale={2.1 * kG}>
          <group rotation={[0.41, 0, 0]}><group rotation={[0, 3.4 + (s - 47) * 0.9, 0]}><PaintGlobe /></group>
            <Arrow3D pts={Array.from({ length: 16 }, (_, k) => polar(1.28, -0.4 + (k / 15) * 3.6, 0))} color={ORANGE} r={0.045} t={t} draw={rampOut(s, 47.4, 48.6)} op={kG} />
          </group>
        </group>
      ) : null}
      {kCut > 0 ? (
        <group position={[0, 0, Math.min(st.cut, 7.6) + 0.04]}>
          <Arrow3D pts={[[7.2, 0.3, 0], [4.5, 0.28, 0], [2.0, 0.3, 0], [1.55, 0.6, 0]]} color={BLUE} r={0.1} t={t} draw={rampOut(s, 63.1, 64.0)} op={kCut} />
          <Arrow3D pts={[[1.45, 0.75, 0], [1.38, 2.0, 0], [1.42, 3.4, 0], [1.75, 4.15, 0]]} color={ORANGE} r={0.12} t={t} draw={rampOut(s, 63.5, 64.4)} op={kCut} />
          <Arrow3D pts={[[2.0, 4.35, 0], [4.0, 4.3, 0], [6.4, 3.9, 0]]} color={VIOLET} r={0.1} t={t} draw={rampOut(s, 63.9, 64.8)} op={kCut} />
          <Arrow3D pts={[[0.35, 3.6, 0], [0.3, 2.3, 0], [0.32, 0.9, 0]]} color="#7FB4FF" r={0.06} t={t} draw={rampOut(s, 64.2, 65.0)} op={kCut} />
        </group>
      ) : null}
    </>
  );
};

// what the narrator is pointing at, line by line
export const LabOverlay: React.FC<{ s: number }> = ({ s }) => {
  const cam = labCam(s), P = (p: V3) => project(cam, p);
  const win = (a: number, b: number, fi = 0.5, fo = 0.4) => rampOut(s, a, a + fi) * (1 - ramp(s, b - fo, b));
  const temp = Math.round(20 + 7 * ramp(s, 31.0, 33.6));
  const items: React.ReactNode[] = [];
  const T = (a: number, b: number, te: string, en: string) => { const k = win(a, b, 0.6, 0.35); if (k > 0) items.push(<LTitle key={`t${a}`} k={k} te={te} en={en} dark />); };
  T(30.3, 35.95, "వెచ్చని సముద్రం", "IT STARTS WITH A WARM SEA");
  T(36.35, 39.6, "ఆవిరై పైకి లేస్తుంది", "WARM, WET AIR RISES");
  T(39.92, 46.6, "అల్పపీడనం", "LOW PRESSURE · AIR RUSHES IN");
  T(46.9, 51.0, "భూమి తిరగడం వల్ల", "EARTH'S SPIN TURNS THE WIND");
  T(51.45, 57.5, "వేడే తుఫాను ఇంధనం", "CLOUDS RELEASE HEAT · THE FUEL");
  T(57.92, 61.3, "ప్రశాంతమైన కన్ను", "THE CALM EYE FORMS");
  T(61.6, 65.84, "తుఫాను లోపల", "INSIDE THE STORM");
  const C = (a: number, b: number, p: V3, dx: number, dy: number, te: string, en: string, color: string, big?: string) => {
    const k = win(a, b); if (k <= 0) return; const [x, y, ok] = P(p); if (!ok) return;
    items.push(<Callout key={`c${a}${te}`} x={x} y={y} dx={dx} dy={dy} te={te} en={en} color={color} k={k} big={big} dark={a > 51} />);
  };
  C(31.2, 35.95, [2.3, 2.6, 6.9], -250, -120, "సముద్ర ఉష్ణోగ్రత", "SEA SURFACE", ORANGE, `${temp}°C`);
  C(32.6, 35.95, [-1.2, -0.55, 7.9], -40, 190, "26°C కంటే వేడి", "WARM TOP LAYER", ORANGE);
  C(36.8, 39.6, [-2.4, 1.6, 1.5], -120, -260, "నీటి ఆవిరి", "WATER VAPOUR", TEAL);
  C(37.3, 39.6, polar(2.2, 0.4 + 0.12, 2.6), 160, -220, "వేడి గాలి", "WARM AIR", ORANGE);
  C(43.0, 46.6, [0, 4.4, 0], 150, -150, "గాలి పైకి", "AIR RISES AT THE CENTRE", ORANGE);
  C(41.6, 46.6, polar(6.0, 0.2, 0.32), 40, 230, "చుట్టూ ఉన్న గాలి", "AIR FLOWS IN TO FILL THE GAP", BLUE);
  C(47.6, 51.0, [0, 9.6, -1.5], 170, -110, "భూమి తిరుగుతుంది", "EARTH SPINS", ORANGE);
  C(48.6, 51.0, polar(4.0, 2.0 + 1.0, 0.32), 0, 250, "అపసవ్య దిశలో", "WIND TURNS ANTICLOCKWISE", BLUE);
  C(52.8, 57.5, [1.2, 2.4, 1.2], -260, -330, "విడుదలైన వేడి", "HEAT RELEASED IN THE CLOUDS", ORANGE);
  C(55.2, 57.5, polar(6.4, 0.5 - 0.8, 4.1), 60, -220, "పైన బయటకు", "AIR SPREADS OUT AT THE TOP", VIOLET);
  C(58.8, 61.3, [0, 0.4, 0], 190, 300, "కన్ను · ప్రశాంతం", "THE EYE · CALM, CLEAR SKY", BLUE);
  C(63.4, 65.84, [0.3, 2.4, 0.1], -180, -330, "కన్ను", "EYE · CALM, SINKING AIR", BLUE);
  C(63.8, 65.84, [1.42, 3.0, 0.1], 230, -380, "కంటి గోడ", "EYEWALL · STRONGEST WINDS", ORANGE);
  C(64.3, 65.84, [4.6, 0.6, 0.1], 60, 330, "వర్షపు పట్టీలు", "RAIN BANDS · HEAVY RAIN", TEAL);
  if (rampOut(s, 40.6, 41.2) * (1 - ramp(s, 47.0, 47.6)) > 0) { const [x, y] = P([0, 0.05, 0]); items.push(<Marker key="L" x={x} y={y} k={rampOut(s, 40.6, 41.2) * (1 - ramp(s, 47.0, 47.6))} />); }
  return <AbsoluteFill style={{ pointerEvents: "none" }}>{items}</AbsoluteFill>;
};

export const LabShot: React.FC<{ s: number }> = ({ s }) => (
  <AbsoluteFill style={{ background: "#1C2350" }}>
    <Stage exposure={1.0}><LabWorld s={s} /></Stage>
    <LabOverlay s={s} />
  </AbsoluteFill>
);
