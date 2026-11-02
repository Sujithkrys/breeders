// The formation cloud: one ray-marched volume that tells the whole story by its uniforms.
// cover  — scattered fair-weather cumulus appear over the warm sea
// conv   — they are drawn in toward the low
// org    — the scattered field becomes one storm: a ring of towers around the centre and spiral rain bands
// rot    — how far the storm has turned (anticlockwise seen from above; inner clouds turn faster)
// grow   — how tall the towers are (the anvil spreads at the top)
// eye    — the centre clears into a calm eye
// heat   — the heat released inside the towers glows warm (the storm's fuel)
// rain   — rain shafts fall under the eyewall and the bands
// cut    — everything nearer than z = cut is removed, so the inside reads like a section
// Sea level is y = 0; the storm sits in |x|,|z| < 7.6, y < 5. Painted light: warm sun, blue-violet shade, teal bounce.
import React, { useMemo } from "react";
import * as THREE from "three";

const vs = `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const fs = `uniform float uTime; uniform vec3 uSun; uniform float uCover; uniform float uConv; uniform float uOrg; uniform float uRot; uniform float uGrow;
uniform float uEye; uniform float uHeat; uniform float uRain; uniform float uFlash; uniform float uCut; uniform float uSteps; varying vec3 vW;
float hash1(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash1(i), hash1(i + vec3(1,0,0)), f.x), mix(hash1(i + vec3(0,1,0)), hash1(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash1(i + vec3(0,0,1)), hash1(i + vec3(1,0,1)), f.x), mix(hash1(i + vec3(0,1,1)), hash1(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec3 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ v += a * noise(p); p = p * 2.07 + vec3(1.7, 9.2, 3.1); a *= 0.5; } return v; }
// scattered cumulus: one puffy dome per cell of a jittered grid, more of them as cover rises
float cumulus(vec3 q){
  vec2 g = q.xz / 1.45, id = floor(g); float best = 9.0, ht = 0.0;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++){
    vec2 c = id + vec2(float(i), float(j)); float hs = h2(c);
    if (hs > uCover) continue;
    vec2 o = c + 0.25 + 0.5 * vec2(h2(c + 3.1), h2(c + 7.7));
    float d = length(g - o) / (0.42 + 0.3 * h2(c + 1.3));
    if (d < best){ best = d; ht = h2(c + 5.5); }
  }
  float top = 0.62 + (0.3 + 0.9 * ht) * (0.55 + 0.45 * uConv);
  float k = clamp((q.y - 0.6) / max(top - 0.6, 0.05), 0.0, 1.0);
  float dome = sqrt(max(1.0 - k * k, 0.0));                    // round tops, flat bases
  return smoothstep(dome * 1.05, dome * 0.45, best) * smoothstep(0.55, 0.68, q.y) * step(q.y, top + 0.05);
}
float topH(float r){ return 0.5 + 3.3 * exp(-pow((r - 1.25) / 0.7, 2.0)) + 1.4 * exp(-r / 3.0); }
float storm(vec3 q, float r, float thq){
  float tp = mix(1.2, topH(r), uGrow) ;
  float column = smoothstep(0.45, 0.7, q.y) * smoothstep(tp + 0.1, tp - 0.6, q.y);
  float tw = thq + 2.4 * log(r + 0.05);
  float arms = 0.5 + 0.5 * sin(2.0 * tw);
  float band = mix(smoothstep(0.3, 0.85, arms) * smoothstep(7.4, 4.5, r), 1.0, smoothstep(2.4, 1.3, r));
  float eye = mix(1.0, smoothstep(0.55, 1.0, r), uEye);
  float ya = q.y / max(uGrow, 0.35);
  float anvil = smoothstep(3.3, 3.5, ya) * smoothstep(3.95 - r * 0.07, 3.6 - r * 0.07, ya) * smoothstep(5.6, 2.6, r) * smoothstep(0.75, 1.15, r) * uGrow;
  return max(column * band * eye, anvil * 0.75);
}
float density(vec3 p){
  if (p.z > uCut) return 0.0;
  float r = length(p.xz); if (r > 7.6) return 0.0;
  float th = atan(-p.z, p.x);
  float rot = uRot * 1.5 / (0.6 + r * 0.45);                // inner clouds turn faster
  float thq = th - rot;
  float rs = r * (1.0 + uConv * 0.55);                       // sample farther out: the field is drawn inward
  vec3 q = vec3(cos(thq) * rs, p.y, -sin(thq) * rs);
  float shape = mix(cumulus(q) * smoothstep(7.6, 5.8, r), storm(q, r, thq), uOrg);
  float rain = 0.0;
  if (uRain > 0.0 && p.y < 0.75){
    float ring = exp(-pow((r - 1.35) / 0.55, 2.0)) + 0.55 * smoothstep(0.35, 0.9, 0.5 + 0.5 * sin(2.0 * (thq + 2.4 * log(r + 0.05)))) * smoothstep(6.5, 2.5, r);
    float streak = noise(vec3(q.x * 7.0, p.y * 1.2 + uTime * 2.5, q.z * 7.0));
    rain = uRain * ring * smoothstep(0.45, 0.8, streak) * 0.55 * smoothstep(0.0, 0.25, p.y) * mix(1.0, smoothstep(0.55, 1.0, r), uEye);
  }
  if (shape < 0.02) return rain;
  float n = fbm(q * 1.5 + vec3(0.0, -uTime * 0.05, 0.0));
  float n2 = fbm(q * 4.6 + vec3(3.0, uTime * 0.08, 1.0));
  float d = shape * 1.2 - (1.0 - n) * 1.15 - (1.0 - n2) * 0.3 + 0.32;
  return max(clamp(d * 3.0, 0.0, 1.0), rain);
}
void main(){
  vec3 ro = cameraPosition, rd = normalize(vW - cameraPosition);
  vec3 bmin = vec3(-7.6, 0.0, -7.6), bmax = vec3(7.6, 5.0, min(7.6, uCut + 0.01));
  vec3 t0 = (bmin - ro) / rd, t1 = (bmax - ro) / rd, tmn = min(t0, t1), tmx = max(t0, t1);
  float tn = max(max(tmn.x, tmn.y), tmn.z), tf = min(min(tmx.x, tmx.y), tmx.z);
  if (tf < max(tn, 0.0)) discard;
  tn = max(tn, 0.0);
  float dt = (tf - tn) / uSteps;
  float T = 1.0; vec3 C = vec3(0.0);
  float jit = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * dt;
  vec3 sun = normalize(uSun);
  for (int i = 0; i < 140; i++){
    if (float(i) >= uSteps) break;
    vec3 p = ro + rd * (tn + jit + dt * float(i));
    float d = density(p);
    if (d > 0.01){
      float ld = 0.0; vec3 lp = p; for (int j = 0; j < 4; j++){ lp += sun * 0.3; ld += density(lp); }
      float light = exp(-ld * 2.4);
      float amb = smoothstep(0.3, 4.2, p.y);
      vec3 shade = mix(vec3(0.20, 0.34, 0.46), vec3(0.40, 0.38, 0.62), amb);          // teal bounce low, violet high
      vec3 c = shade + vec3(1.22, 1.06, 0.88) * light * (0.62 + 0.38 * amb);
      float core = exp(-pow((length(p.xz) - 1.3) / 1.4, 2.0)) * smoothstep(0.6, 1.4, p.y) * smoothstep(4.0, 2.0, p.y);
      float pulse = 0.75 + 0.25 * sin(uTime * 3.0 - p.y * 2.0);
      c += vec3(1.0, 0.42, 0.12) * uHeat * core * (1.0 - light * 0.6) * pulse * 1.3;   // latent heat, warm inside the towers
      c += vec3(0.8, 0.85, 1.0) * uFlash * exp(-pow(length(p.xz) - 1.3, 2.0) * 3.0) * smoothstep(3.0, 0.8, p.y) * 1.8;
      if (p.z > uCut - 0.1) c *= 0.9;
      float al = 1.0 - exp(-d * dt * 6.5);
      C += T * al * c; T *= 1.0 - al;
      if (T < 0.02) break;
    }
  }
  gl_FragColor = vec4(C, 1.0 - T);
  #include <colorspace_fragment>
}`;

export type CloudState = { t: number; cover?: number; conv?: number; org?: number; rot?: number; grow?: number; eye?: number; heat?: number; rain?: number; flash?: number; cut?: number; steps?: number };
export const FormationCloud: React.FC<CloudState> = ({ t, cover = 0, conv = 0, org = 0, rot = 0, grow = 0, eye = 0, heat = 0, rain = 0, flash = 0, cut = 8, steps = 96 }) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false, premultipliedAlpha: true, side: THREE.FrontSide,
    uniforms: { uTime: { value: 0 }, uSun: { value: new THREE.Vector3(-0.55, 0.75, 0.42) }, uCover: { value: 0 }, uConv: { value: 0 }, uOrg: { value: 0 }, uRot: { value: 0 }, uGrow: { value: 0 },
      uEye: { value: 0 }, uHeat: { value: 0 }, uRain: { value: 0 }, uFlash: { value: 0 }, uCut: { value: 8 }, uSteps: { value: 96 } } }), []);
  const u = mat.uniforms;
  u.uTime.value = t; u.uCover.value = cover; u.uConv.value = conv; u.uOrg.value = org; u.uRot.value = rot; u.uGrow.value = grow;
  u.uEye.value = eye; u.uHeat.value = heat; u.uRain.value = rain; u.uFlash.value = flash; u.uCut.value = cut; u.uSteps.value = steps;
  if (cover <= 0 && org <= 0) return null;
  const zc = Math.min(7.6, cut), depth = zc + 7.6;
  return <mesh position={[0, 2.5, -7.6 + depth / 2]} material={mat} renderOrder={5}><boxGeometry args={[15.2, 5, Math.max(depth, 0.01)]} /></mesh>;
};
