// A generated GLB character (Hunyuan3D etc.) dropped into the illustrated stage. The model is normalised on load:
// feet on y = 0, centred on x/z, 1.65 units tall (Battu's height in people.tsx) before `s`. With `toon` (default) every
// mesh is repainted in our look: a textured mesh keeps its texture under three flat light bands from the sun (same
// banding as paintMat in stage.tsx); an untextured one gets paintMat('#E9E2D6'). toon={false} keeps the GLB materials.
import { useThree } from "@react-three/fiber";
import React, { useEffect, useMemo, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { paintMat, SUN, V3 } from "./stage";

export const GLB_HEIGHT = 1.65;

const tVS = `varying vec3 vN; varying vec2 vUv;
void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); }`;
const tFS = `uniform sampler2D uMap; uniform vec3 uSun; varying vec3 vN; varying vec2 vUv;
void main(){
  vec3 n = normalize(vN);
  if (!gl_FrontFacing) n = -n;
  float d = dot(n, normalize(uSun));
  vec3 base = texture2D(uMap, vUv).rgb;
  // three flat tones (as pmFS): cool shade, the texture itself, a warm lift
  float t1 = smoothstep(-0.12, -0.06, d), t2 = smoothstep(0.42, 0.48, d);
  vec3 shade = base * vec3(0.62, 0.66, 0.9) * 0.78, lite = min(base * vec3(1.12, 1.08, 1.0) + 0.06, vec3(1.0));
  gl_FragColor = vec4(mix(mix(shade, base, t1), lite, t2), 1.0);
  #include <colorspace_fragment>
}`;
export function toonTexMat(map: THREE.Texture, sun: V3 = SUN) {
  return new THREE.ShaderMaterial({ vertexShader: tVS, fragmentShader: tFS, side: THREE.DoubleSide,
    uniforms: { uMap: { value: map }, uSun: { value: new THREE.Vector3(...sun).normalize() } } });
}

// load + normalise once per src (cached across components and frames)
const cache = new Map<string, Promise<THREE.Group>>();
function loadGlb(src: string) {
  if (!cache.has(src)) {
    cache.set(src, new GLTFLoader().loadAsync(staticFile(src)).then((gltf) => {
      const root = gltf.scene;
      root.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(root), size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
      const k = GLB_HEIGHT / size.y;
      const g = new THREE.Group();
      root.position.set(-c.x * k, -box.min.y * k, -c.z * k);
      root.scale.setScalar(k);
      g.add(root);
      root.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && !m.geometry.attributes.normal) m.geometry.computeVertexNormals(); });
      return g;
    }));
  }
  return cache.get(src)!;
}

export const GlbCharacter: React.FC<{ src: string; p?: V3; ry?: number; s?: number; toon?: boolean; color?: string }> = ({ src, p = [0, 0, 0], ry = 0, s = 1, toon = true, color = "#E9E2D6" }) => {
  const [handle] = useState(() => delayRender(`glb ${src}`, { timeoutInMilliseconds: 180000 }));
  const { advance } = useThree();
  const [model, setModel] = useState<THREE.Group | null>(null);
  useEffect(() => {
    loadGlb(src).then((g) => setModel(g.clone(true)));
  }, [src]);
  useEffect(() => {
    if (!model) return;
    advance(performance.now());
    requestAnimationFrame(() => continueRender(handle));
  }, [model, advance, handle]);
  useMemo(() => {
    if (!model) return;
    if (!toon) {   // generated GLBs carry no metallic factor, which glTF reads as fully metallic: make them cloth/skin
      model.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { const sm = m.material as THREE.MeshStandardMaterial; sm.metalness = 0; sm.roughness = 0.85; sm.needsUpdate = true; } });
      return;
    }
    const plain = paintMat(color, { side: THREE.DoubleSide });
    model.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const src0 = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.MeshStandardMaterial;
      m.material = src0?.map ? toonTexMat(src0.map) : plain;
    });
  }, [model, toon, color]);
  if (!model) return null;
  return <group position={p} rotation={[0, ry, 0]} scale={s}><primitive object={model} /></group>;
};
