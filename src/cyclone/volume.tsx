// A ray-marched volumetric cyclone: the cloud is a 3D density field (towering eyewall around a clear eye, spiral rain
// bands, an anvil spreading at the top, all broken up by turbulent noise that swirls anticlockwise), lit by marching
// toward the sun. Everything with z > 0 is cut away, so the near face shows the storm's inside like a section.
import React, { useMemo } from "react";
import * as THREE from "three";

const vs = `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const fs = `uniform float uTime; uniform vec3 uSun; uniform float uGrow; uniform float uFlash; uniform float uCut; varying vec3 vW;
float hash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec3 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ v += a * noise(p); p = p * 2.03 + vec3(1.7, 9.2, 3.1); a *= 0.5; } return v; }
float top(float r){ return 0.35 + 3.0 * exp(-pow((r - 1.05) / 0.55, 2.0)) + 1.15 * exp(-r / 3.2); }
float density(vec3 p){
  if (p.z > uCut) return 0.0;
  float r = length(p.xz); if (r > 6.9) return 0.0;
  float th = atan(p.z, p.x);
  float a = uTime * 0.3 / (0.5 + r * 0.6);                       // inner clouds turn faster, anticlockwise from above
  vec3 q = vec3(cos(a) * p.x - sin(a) * p.z, p.y, sin(a) * p.x + cos(a) * p.z);
  float tp = top(r) * uGrow;
  float column = smoothstep(0.42, 0.66, p.y) * smoothstep(tp + 0.1, tp - 0.55, p.y);
  float arms = 0.5 + 0.5 * sin(2.0 * (th - 2.6 * log(r + 0.01)) + uTime * 0.3);
  float band = mix(smoothstep(0.25, 0.85, arms), 1.0, smoothstep(2.1, 1.15, r));
  float eye = smoothstep(0.5, 0.92, r);
  float ya = p.y / max(uGrow, 0.3);                              // the anvil rises with the storm
  float anvil = smoothstep(3.15, 3.3, ya) * smoothstep(3.62 - r * 0.08, 3.42 - r * 0.08, ya) * smoothstep(4.8, 2.6, r) * smoothstep(0.65, 1.0, r);
  float shape = max(column * band * eye, anvil * 0.7 * uGrow);
  if (shape < 0.02) return 0.0;
  float n = fbm(q * 1.6 + vec3(0.0, -uTime * 0.06, 0.0));
  float n2 = fbm(q * 5.2 + vec3(3.0, uTime * 0.1, 1.0));       // fine cauliflower detail
  float d = shape * 1.15 - (1.0 - n) * 1.25 - (1.0 - n2) * 0.32 + 0.3;   // noise only erodes the storm's shape
  return clamp(d * 2.8, 0.0, 1.0);
}
void main(){
  vec3 ro = cameraPosition, rd = normalize(vW - cameraPosition);
  vec3 bmin = vec3(-7.0, 0.0, -7.0), bmax = vec3(7.0, 4.6, uCut + 0.01);
  vec3 t0 = (bmin - ro) / rd, t1 = (bmax - ro) / rd, tmn = min(t0, t1), tmx = max(t0, t1);
  float tn = max(max(tmn.x, tmn.y), tmn.z), tf = min(min(tmx.x, tmx.y), tmx.z);
  if (tf < max(tn, 0.0)) discard;
  tn = max(tn, 0.0);
  const int STEPS = 110; float dt = (tf - tn) / float(STEPS);
  float T = 1.0; vec3 C = vec3(0.0);
  float jit = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * dt;   // interleaved-gradient jitter: breaks step banding without repeating along rows
  vec3 sun = normalize(uSun);
  for (int i = 0; i < STEPS; i++){
    vec3 p = ro + rd * (tn + jit + dt * float(i));
    float d = density(p);
    if (d > 0.01){
      float ld = 0.0; vec3 lp = p + sun * 0.26 * fract(jit * 91.7 / dt); for (int j = 0; j < 5; j++){ lp += sun * 0.26; ld += density(lp); }
      float light = exp(-ld * 1.7);
      float amb = smoothstep(0.3, 3.9, p.y);
      vec3 c = vec3(0.2, 0.25, 0.33) * (0.5 + 0.5 * amb) + vec3(1.12, 1.04, 0.95) * light * (0.75 + 0.25 * amb);
      c += vec3(0.75, 0.85, 1.0) * uFlash * exp(-pow(length(p.xz) - 1.05, 2.0) * 5.0) * smoothstep(2.6, 0.6, p.y) * 1.6;   // lightning in the eyewall
      if (p.z > uCut - 0.08) c *= 0.92;                                           // the cut face, a touch darker
      float al = 1.0 - exp(-d * dt * 7.0);
      C += T * al * c; T *= 1.0 - al;
      if (T < 0.015) break;
    }
  }
  gl_FragColor = vec4(C, 1.0 - T);
  #include <colorspace_fragment>
}`;
export const VolumeCyclone: React.FC<{ t: number; grow?: number; flash?: number; cut?: number; sun?: [number, number, number] }> = ({ t, grow = 1, flash = 0, cut = 0, sun = [-0.55, 0.75, 0.35] }) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false, premultipliedAlpha: true, side: THREE.FrontSide,   // front faces: the box's floor would otherwise fight the sea plane it sits on
    uniforms: { uTime: { value: 0 }, uSun: { value: new THREE.Vector3(...sun) }, uGrow: { value: 1 }, uFlash: { value: 0 }, uCut: { value: 0 } } }), [sun]);
  mat.uniforms.uTime.value = t; mat.uniforms.uGrow.value = grow; mat.uniforms.uFlash.value = flash; mat.uniforms.uCut.value = cut;
  return <mesh position={[0, 2.3, -3.4 + cut / 2]} material={mat} renderOrder={5}><boxGeometry args={[14, 4.6, 7.2 + cut]} /></mesh>;
};
