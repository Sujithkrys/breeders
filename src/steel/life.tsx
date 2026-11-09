// Things that move, so no shot is a still picture: smoke and steam plumes, walking workers (rigged library people
// playing their walk clip), flags in the wind. Everything is a function of the shot clock `t`, so frames are exact.
import { useThree } from "@react-three/fiber";
import React, { useEffect, useMemo, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import * as SkeletonUtils from "three/examples/jsm/utils/SkeletonUtils.js";
import { rnd } from "./kit";

type P3 = [number, number, number];

// ---------- a plume: soft puffs that rise from `p`, spread, lean with the wind, grow and fade ----------
const PLUME_VS = `
  attribute vec4 seed; uniform float uT, uRise, uSpread, uSize, uLife, uH; uniform vec3 uWind; varying float vA;
  void main() {
    float age = fract(uT / uLife + seed.x);
    vec3 p = position + vec3((seed.y - 0.5) * uSpread * (0.2 + age), uRise * age * (0.7 + 0.6 * seed.w), (seed.z - 0.5) * uSpread * (0.2 + age)) + uWind * age * age;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (0.35 + 1.5 * age) * projectionMatrix[1][1] * uH * 0.5 / max(0.1, -mv.z);
    vA = smoothstep(0.0, 0.12, age) * (1.0 - age);
  }`;
const PLUME_FS = `
  uniform vec3 uColor; uniform float uOpacity; varying float vA;
  void main() { float d = length(gl_PointCoord - 0.5) * 2.0; float a = smoothstep(1.0, 0.15, d) * vA * uOpacity; if (a < 0.004) discard; gl_FragColor = vec4(uColor, a); }`;
export const Plume: React.FC<{ p: P3; t: number; n?: number; rise?: number; spread?: number; size?: number; life?: number; wind?: P3; color?: string; opacity?: number; seed?: number; lum?: number }> = ({ p, t, n = 40, rise = 30, spread = 8, size = 12, life = 7, wind = [10, 0, -3], color = "#C9C5BF", opacity = 0.5, seed = 1, lum = 1 }) => {
  const { size: view } = useThree();
  const { geo, mat } = useMemo(() => {
    const R = rnd(seed * 31 + 7), geo = new THREE.BufferGeometry(), s = new Float32Array(n * 4);
    for (let i = 0; i < n * 4; i++) s[i] = R();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); geo.setAttribute("seed", new THREE.BufferAttribute(s, 4));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: PLUME_VS, fragmentShader: PLUME_FS,
      uniforms: { uT: { value: 0 }, uRise: { value: 1 }, uSpread: { value: 1 }, uSize: { value: 1 }, uLife: { value: 1 }, uH: { value: 1920 }, uWind: { value: new THREE.Vector3() }, uColor: { value: new THREE.Color() }, uOpacity: { value: 1 } } });
    return { geo, mat };
  }, [n, seed]);
  const u = mat.uniforms;
  u.uT.value = t + 50; u.uRise.value = rise; u.uSpread.value = spread; u.uSize.value = size; u.uLife.value = life; u.uH.value = view.height;
  (u.uWind.value as THREE.Vector3).set(wind[0], wind[1], wind[2]); (u.uColor.value as THREE.Color).set(color).multiplyScalar(lum); u.uOpacity.value = opacity;
  return <points geometry={geo} material={mat} position={p} frustumCulled={false} renderOrder={5} />;
};

// ---------- a walking person: a rigged library model playing its walk clip in place while it is moved along ----------
type Rig = { scene: THREE.Object3D; clip: THREE.AnimationClip | null; height: number };
const rigs = new Map<string, Promise<Rig>>();
function loadRig(name: string, clipName: string) {
  const key = `${name}/${clipName}`;
  if (!rigs.has(key)) rigs.set(key, new GLTFLoader().loadAsync(staticFile(`steel/models/${name}.glb`)).then((gltf) => {
    const src = gltf.animations.find((c) => c.name === clipName) ?? gltf.animations.find((c) => /walk/i.test(c.name)) ?? null;
    let clip: THREE.AnimationClip | null = null;
    if (src) {
      clip = src.clone();
      // walk in place: keep each bone's bob but hold the root's travel at its first key, so the loop never snaps back
      for (const tr of clip.tracks) if (/hips|root|pelvis/i.test(tr.name) && tr.name.endsWith(".position")) { const v = tr.values; for (let i = 3; i < v.length; i += 3) { v[i] = v[0]; v[i + 2] = v[2]; } }
    }
    gltf.scene.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(gltf.scene);
    return { scene: gltf.scene, clip, height: Math.max(0.01, bb.max.y - bb.min.y) };
  }));
  return rigs.get(key)!;
}
export const Walker: React.FC<{ who: "worker3" | "man1" | "man4"; from: P3; to: P3; t: number; speed?: number; clip?: string; h?: number; delay?: number }> = ({ who, from, to, t, speed = 1.35, clip = "Walking", h = 1.74, delay = 0 }) => {
  const [handle] = useState(() => delayRender(`walker ${who}`, { timeoutInMilliseconds: 180000 }));
  const { advance } = useThree();
  const [rig, setRig] = useState<Rig | null>(null);
  useEffect(() => { loadRig(who, clip).then(setRig); }, [who, clip]);
  const inst = useMemo(() => {
    if (!rig) return null;
    const obj = SkeletonUtils.clone(rig.scene);
    obj.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; } });
    const mixer = new THREE.AnimationMixer(obj);
    if (rig.clip) mixer.clipAction(rig.clip).play();
    return { obj, mixer };
  }, [rig]);
  useEffect(() => { if (inst) { advance(performance.now()); requestAnimationFrame(() => continueRender(handle)); } }, [inst, handle, advance]);
  if (!inst || !rig) return null;
  const dx = to[0] - from[0], dy = to[1] - from[1], dz = to[2] - from[2], dist = Math.hypot(dx, dz) || 1, s = Math.min(1, Math.max(0, ((t - delay) * speed) / dist));
  inst.mixer.setTime(Math.min(Math.max(0, t - delay), dist / speed) * (speed / 1.35) + 0.3);
  return <group position={[from[0] + dx * s, from[1] + dy * s, from[2] + dz * s]} rotation={[0, Math.atan2(dx, dz), 0]} scale={h / rig.height}><primitive object={inst.obj} /></group>;
};

// ---------- a flag on a pole, rippling in the wind ----------
export const WavingFlag: React.FC<{ p: P3; t: number; ry?: number; h?: number; mat: THREE.Material; pole: THREE.Material; w?: number; phase?: number }> = ({ p, t, ry = 0, h = 4.2, mat, pole, w = 1.3, phase = 0 }) => {
  const geo = useMemo(() => { const g = new THREE.PlaneGeometry(w, w * 0.66, 10, 4); g.translate(w / 2, 0, 0); g.userData.base = (g.attributes.position.array as Float32Array).slice(); return g; }, [w]);
  const pos = geo.attributes.position as THREE.BufferAttribute, base = geo.userData.base as Float32Array;
  for (let i = 0; i < pos.count; i++) {
    const x = base[i * 3], y = base[i * 3 + 1], k = x / w;
    pos.setXYZ(i, x - 0.1 * k * k, y - 0.12 * k + 0.06 * k * Math.sin(x * 5 - t * 6 + phase), 0.3 * k * Math.sin(x * 4.6 - t * 7.5 + phase + y * 2.4) + 0.08 * k * Math.sin(x * 9 - t * 11 + phase));
  }
  pos.needsUpdate = true; geo.computeVertexNormals();
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <mesh position={[0, h / 2, 0]} material={pole} castShadow><cylinderGeometry args={[0.035, 0.035, h, 8]} /></mesh>
      <mesh geometry={geo} position={[0.04, h - 0.5, 0]} material={mat} castShadow />
    </group>
  );
};
