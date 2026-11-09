// Meshy / library GLB models (public/steel/models), loaded once, normalised to stand on y = 0 with a given height,
// with a code-built fallback while a model is missing. HAVE lists the files that exist (edit after each download).
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { continueRender, delayRender, staticFile } from "remotion";
import { useThree } from "@react-three/fiber";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export const HAVE: Record<string, boolean> = {
  furnace: true, torpedo: true, converter: true, ladle: false, crane: true, wagon: false, loco: true, conveyor: true, stack: true, coil: true, rebar: false, loader: false, ship: true,
  worker1: true, worker2: true, worker3: true, sitter1: true, sitter2: true, man1: true, tree1: true, tree2: true, tree3: true, truck: true, forklift: true, man2: true, worker4: true,
};
const cache = new Map<string, Promise<THREE.Group>>();
// Kaleshwaram concrete models: one 2K Meshy texture spread over a 40-95 m structure is soft up close, so a photographic
// concrete detail (Poly Haven, CC0) is laid over it in world space every ~3 m (tri-planar), multiplying the colour a
// little and adding grit to the shading. Far away it averages out; close up the surface has real pores and stains.
const DETAIL = new Set(["pier", "bay", "pumphouse", "outfall", "controlroom", "portal", "gantry"].map((n) => `kaleshwaram/models/${n}`));
let detailTx: Promise<THREE.Texture> | null = null;
const loadDetail = () => (detailTx ??= new THREE.TextureLoader().loadAsync(staticFile("kaleshwaram/tex/ground/concrete_wall_006_diff_2k.jpg")).then((t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }));
export function addDetail(mat: THREE.MeshStandardMaterial, tex: THREE.Texture, scale = 1 / 3.0, amount = 0.7) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.detailMap = { value: tex }; sh.uniforms.detailScale = { value: scale }; sh.uniforms.detailAmount = { value: amount };
    sh.vertexShader = sh.vertexShader.replace("#include <common>", `#include <common>
varying vec3 vDPos; varying vec3 vDNrm;`)
      .replace("#include <worldpos_vertex>", `#include <worldpos_vertex>
        mat4 dM = modelMatrix;
        #ifdef USE_INSTANCING
          dM = modelMatrix * instanceMatrix;
        #endif
        vDPos = (dM * vec4(transformed, 1.0)).xyz; vDNrm = normalize(mat3(dM) * objectNormal);`);
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
uniform sampler2D detailMap; uniform float detailScale; uniform float detailAmount; varying vec3 vDPos; varying vec3 vDNrm;`)
      .replace("#include <map_fragment>", `#include <map_fragment>
        vec3 dw = pow(abs(normalize(vDNrm)), vec3(4.0)); dw /= (dw.x + dw.y + dw.z);
        vec3 dp = vDPos * detailScale;
        float dX = texture2D(detailMap, dp.zy).g, dY = texture2D(detailMap, dp.xz).g, dZ = texture2D(detailMap, dp.xy).g;
        float dv = dX * dw.x + dY * dw.y + dZ * dw.z;
        diffuseColor.rgb *= clamp(1.0 + detailAmount * 2.6 * (dv - 0.33), 0.55, 1.35);`);
  };
  mat.customProgramCacheKey = () => "kdetail";
  mat.needsUpdate = true;
}
function load(name: string) {
  if (!cache.has(name)) {
    cache.set(name, Promise.all([new GLTFLoader().loadAsync(staticFile(name.includes("/") ? `${name}.glb` : `steel/models/${name}.glb`)), DETAIL.has(name) ? loadDetail() : Promise.resolve(null)]).then(([gltf, dtex]) => {
      const root = gltf.scene; root.updateMatrixWorld(true);
      const bb = new THREE.Box3().setFromObject(root), size = bb.getSize(new THREE.Vector3()), c = bb.getCenter(new THREE.Vector3());
      const g = new THREE.Group();
      root.position.set(-c.x, -bb.min.y, -c.z); g.add(root);
      g.userData.size = size;
      root.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = m.receiveShadow = true; const mat = m.material as THREE.MeshStandardMaterial; if (mat && mat.map) mat.map.anisotropy = 8;
        // Kaleshwaram: Meshy models come out polished (chrome transformers, mirror pipes); real plant steel is painted
        // and dusty, so cap the metal and keep the surface matt-ish
        if (mat && name.startsWith("kaleshwaram/") && mat.isMeshStandardMaterial) { mat.metalness = Math.min(mat.metalness, 0.25); mat.roughness = Math.max(mat.roughness, 0.6); mat.metalnessMap = null; mat.envMapIntensity = 0.7; mat.needsUpdate = true; }
        if (dtex && mat && mat.isMeshStandardMaterial) addDetail(mat, dtex); } });
      return g;
    }));
  }
  return cache.get(name)!;
}
// a loaded model's normalised group (for instancing), or null while loading / when the file is not there
export function useModel(name: string) {
  const have = !!HAVE[name];
  const [handle] = useState(() => (have ? delayRender(`model ${name}`, { timeoutInMilliseconds: 180000 }) : null));
  const { advance } = useThree();
  const [g, setG] = useState<THREE.Group | null>(null);
  useEffect(() => { if (have) load(name).then((m) => setG(m)); }, [name, have]);
  useEffect(() => { if (g && handle !== null) { advance(performance.now()); requestAnimationFrame(() => continueRender(handle)); } }, [g, handle, advance]);
  return have ? g : null;
}
// `h`: target height in metres; `tint` multiplies the model's colour (dusk darkening)
export const Model: React.FC<{ name: string; h?: number; L?: number; p?: [number, number, number]; ry?: number; fallback?: React.ReactNode; tint?: string; plain?: string; along?: boolean; flip?: boolean; force?: boolean }> = ({ name, h, p = [0, 0, 0], ry = 0, fallback = null, tint, plain, along, flip, force, L }) => {
  const have = force || HAVE[name];
  const [handle] = useState(() => (have ? delayRender(`model ${name}`, { timeoutInMilliseconds: 180000 }) : null));
  const { advance } = useThree();
  const [g, setG] = useState<THREE.Group | null>(null);
  useEffect(() => { if (have) load(name).then((m) => setG(m)); }, [name, have]);
  const inst = useMemo(() => {
    if (!g) return null;
    const c = g.clone(true);
    if (plain) c.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { const mat = (m.material as THREE.MeshStandardMaterial).clone(); mat.map = null; mat.color.set(plain); mat.metalness = 0.75; mat.roughness = 0.45; m.material = mat; } });
    if (tint) c.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { const mat = (m.material as THREE.MeshStandardMaterial).clone(); mat.color.multiply(new THREE.Color(tint)); m.material = mat; } });
    return c;
  }, [g, tint, plain]);
  useEffect(() => { if (inst && handle !== null) { advance(performance.now()); requestAnimationFrame(() => continueRender(handle)); } }, [inst, handle, advance]);
  if (!have || !inst) return <>{fallback}</>;
  const size = g!.userData.size as THREE.Vector3, k = L ? L / Math.max(size.x, size.z) : (h ?? 1) / size.y;
  // `along`: turn the model so its long side runs along z (rail vehicles); `flip` turns it end for end
  const yaw = (along && size.x > size.z ? Math.PI / 2 : 0) + (flip ? Math.PI : 0);
  return <group position={p} rotation={[0, ry, 0]} scale={k}><group rotation={[0, yaw, 0]}><primitive object={inst} /></group></group>;
};

// library people (static, natural poses): plant workers in helmets and overalls, a man in a cap, men sitting
export const Person: React.FC<{ who: "worker1" | "worker2" | "worker3" | "worker4" | "man1" | "man2" | "sitter1" | "sitter2"; p: [number, number, number]; ry?: number; h?: number; tint?: string }> = ({ who, p, ry = 0, h, tint }) =>
  <Model name={who} h={h ?? (who.startsWith("sitter") ? 0.98 : who === "man1" ? 1.72 : 1.78)} p={p} ry={ry} tint={tint} />;
