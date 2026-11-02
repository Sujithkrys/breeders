// Watercolour-in-3D: every 3D frame is rendered, tone-mapped, then repainted by a shader — a slow wobble that boils at
// 8 fps like hand-drawn line, soft pigment spread, tones flattened into washes, broken ink lines on edges, darker
// pigment pooled at edges, wash variation, paper grain and granulation, darks lifted to blue-grey, warm paper.
import { useFrame, useThree } from "@react-three/fiber";
import React, { useEffect, useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import * as THREE from "three";

const WATERCOLOUR = {
  uniforms: { tDiffuse: { value: null }, uRes: { value: new THREE.Vector2(1080, 1920) }, uTime: { value: 0 }, uK: { value: 1 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 uRes; uniform float uTime; uniform float uK; varying vec2 vUv;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 5; i++){ v += a*n(p); p *= 2.03; a *= .5; } return v; }
vec3 tx(vec2 uv){ return texture2D(tDiffuse, uv).rgb; }
float lum(vec3 c){ return dot(c, vec3(.299, .587, .114)); }
void main(){
  vec2 px = 1.0 / uRes;
  float tt = floor(uTime * 8.0) / 8.0;
  vec2 w = vec2(fbm(vUv * 6.0 + tt * 0.3), fbm(vUv * 6.0 + 7.1 + tt * 0.3)) - 0.5;
  vec2 uv = vUv + w * 0.005 * uK;
  vec3 c = tx(uv) * 0.32 + (tx(uv + px * vec2(3, 1)) + tx(uv + px * vec2(-3, -1)) + tx(uv + px * vec2(-1, 3)) + tx(uv + px * vec2(1, -3))) * 0.12 + (tx(uv + px * vec2(5, -4)) + tx(uv + px * vec2(-4, 5))) * 0.1;
  vec3 q = floor(c * 6.0 + 0.5) / 6.0; c = mix(c, q, 0.45 * uK);
  float sp = 2.2;
  float tl = lum(tx(uv + px * vec2(-sp, -sp))), tm = lum(tx(uv + px * vec2(0, -sp))), tr = lum(tx(uv + px * vec2(sp, -sp)));
  float ml = lum(tx(uv + px * vec2(-sp, 0))), mr = lum(tx(uv + px * vec2(sp, 0)));
  float bl = lum(tx(uv + px * vec2(-sp, sp))), bm = lum(tx(uv + px * vec2(0, sp))), br = lum(tx(uv + px * vec2(sp, sp)));
  float gx = -tl - 2.0 * ml - bl + tr + 2.0 * mr + br, gy = -tl - 2.0 * tm - tr + bl + 2.0 * bm + br;
  float e = sqrt(gx * gx + gy * gy);
  float ink = smoothstep(0.11, 0.38, e) * (0.7 + 0.3 * n(vUv * uRes * 0.08 + tt));
  c *= 1.0 - smoothstep(0.04, 0.24, e) * 0.3 * uK;
  float wash = fbm(vUv * vec2(3.0, 5.0) + tt * 0.05);
  c *= mix(1.0, 0.9 + 0.2 * wash, uK);
  float paper = fbm(vUv * uRes * 0.015) * 0.6 + n(vUv * uRes * 0.5) * 0.4, gran = n(vUv * uRes * 0.35);
  c = mix(c, c * (0.86 + 0.18 * paper) - gran * 0.05 * (1.0 - lum(c)), uK);
  c = mix(c, c * 0.82 + vec3(0.13, 0.14, 0.18), 0.85 * uK);   // painted darks are never black
  c = mix(c, c * vec3(1.03, 1.0, 0.93) + vec3(0.03, 0.025, 0.01), 0.6 * uK);
  c *= 1.0 - 0.62 * ink * uK;
  gl_FragColor = vec4(c, 1.0);
}`,
};

export const WatercolourPost: React.FC<{ strength?: number }> = ({ strength = 1 }) => {
  const { gl, scene, camera, size } = useThree();
  const frame = useCurrentFrame(), { fps } = useVideoConfig();
  const { composer, pass } = useMemo(() => {
    const c = new EffectComposer(gl);
    c.addPass(new RenderPass(scene, camera));
    c.addPass(new OutputPass());
    const p = new ShaderPass(WATERCOLOUR);
    c.addPass(p);
    return { composer: c, pass: p };
  }, [gl, scene, camera]);
  useEffect(() => { composer.setPixelRatio(gl.getPixelRatio()); composer.setSize(size.width, size.height); }, [composer, gl, size]);
  useFrame(() => {
    pass.uniforms.uTime.value = frame / fps;
    pass.uniforms.uK.value = strength;
    pass.uniforms.uRes.value.set(size.width * gl.getPixelRatio(), size.height * gl.getPixelRatio());
    composer.render();
  }, 1);
  return null;
};
