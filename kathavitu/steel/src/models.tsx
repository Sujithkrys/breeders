// Meshy / library GLB models (kathavitu/steel/public/models), loaded once, normalised to stand on y = 0 with a given height,
// with a code-built fallback while a model is missing. HAVE lists the files that exist (edit after each download).
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { continueRender, delayRender, staticFile } from "remotion";
import { useThree } from "@react-three/fiber";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export const HAVE: Record<string, boolean> = {
  furnace: true, torpedo: true, converter: true, ladle: false, crane: true, wagon: false, loco: true, conveyor: true, stack: true, coil: true, rebar: false, loader: false, ship: true,
  worker1: true, worker2: true, worker3: true, sitter1: true, sitter2: true, man1: true, tree1: true, tree2: true, tree3: true, truck: true, forklift: true, man2: true, worker4: true,
  b_crawler: true, b_rig: true, b_tug: true, b_barge: true, b_buoy: true, b_fcrane: true, b_fcrane2: true, b_welder: true, b_paver: true, b_roller: true,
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
// the heavy-lift crane vessel: only the boom (jib) is crane-yellow; the hull, deck, house and rigging stay steel grey.
// The model is one textured mesh, so a per-vertex paint mask is baked from where each vertex sits (model units: the
// boom rises from x < 0.2 above the deck line y = -0.2; the hook block hangs near the jib tip), and the shader
// recolours the texture's light/dark detail into those two paints.
function paintCrane(root: THREE.Object3D) {
  const v = new THREE.Vector3();
  root.traverse((o) => {
    const m = o as THREE.Mesh; if (!m.isMesh) return;
    const pos = m.geometry.attributes.position, mask = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld);
      const hook = v.x < -0.72 && v.y < 0.33;
      // 1 crane (yellow), 2 deck the crane stands on (brown), 3 hull (red), 4 hook block (dark steel)
      mask[i] = hook ? 4 : v.y < -0.66 ? 3 : v.y < -0.44 ? 2 : 1;   // the whole crane (boom + house) yellow, as on real floating cranes; hook block dark
    }
    m.geometry.setAttribute("aPaint", new THREE.BufferAttribute(mask, 1));
    const mat = (m.material as THREE.MeshStandardMaterial).clone();
    mat.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nattribute float aPaint; varying float vPaint;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvPaint = aPaint;");
      sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vPaint;").replace("#include <map_fragment>", `#include <map_fragment>
        float lum = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)), d = clamp(lum * 1.25, 0.0, 1.0);
        vec3 paint = vPaint > 3.5 ? vec3(0.12, 0.12, 0.13) : vPaint > 2.5 ? vec3(0.42, 0.09, 0.06) : vPaint > 1.5 ? vec3(0.36, 0.22, 0.12) : vec3(0.90, 0.58, 0.05);
        if (vPaint > 0.5) diffuseColor.rgb = paint * (0.35 + 0.75 * d);`);
    };
    mat.customProgramCacheKey = () => "crane-paint";
    m.material = mat;
  });
}
// the generated crane vessel has a solid dark "sail" filling the triangle between its boom and the pendant ropes (a
// generation artefact, not a real part): drop the big, vertical, side-facing triangles above the deck in front of the
// crane house. The lattice members are thin (tiny triangles) and stay.
function cutSail(root: THREE.Object3D) {
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
  root.traverse((o) => {
    const m = o as THREE.Mesh; if (!m.isMesh) return;
    const g = m.geometry, pos = g.attributes.position, idx = g.index, tri = idx ? idx.count : pos.count, keep: number[] = [];
    const at = (k: number) => (idx ? idx.getX(k) : k);
    for (let i = 0; i < tri; i += 3) {
      const i0 = at(i), i1 = at(i + 1), i2 = at(i + 2);
      a.fromBufferAttribute(pos, i0).applyMatrix4(m.matrixWorld); b.fromBufferAttribute(pos, i1).applyMatrix4(m.matrixWorld); c.fromBufferAttribute(pos, i2).applyMatrix4(m.matrixWorld);
      e1.subVectors(b, a); e2.subVectors(c, a); n.crossVectors(e1, e2); const area = n.length() / 2; n.normalize();
      const cy = (a.y + b.y + c.y) / 3, cx = (a.x + b.x + c.x) / 3, cz = (a.z + b.z + c.z) / 3;
      const sail = Math.abs(n.z) > 0.75 && area > 0.00012 && cy > -0.06 && cx < 0.17 && cx > -0.33 && Math.abs(cz) < 0.03;
      if (!sail) keep.push(i0, i1, i2);
    }
    g.setIndex(keep);
  });
}
// slew the generated crane: turn its house + boom about the crane's vertical axis (model x = 0.27) by `ang`, so the
// hook swings out over the side like a real revolving crane (as modelled, it hangs over the vessel's own deck).
// Positions/normals are rewritten as plain floats (the file's quantised ones can't hold the new extents).
function slewCrane(root: THREE.Object3D, ang: number) {
  const v = new THREE.Vector3(), nrm = new THREE.Vector3(), inv = new THREE.Matrix4(), nm = new THREE.Matrix3(), nInv = new THREE.Matrix3();
  const ca = Math.cos(ang), sa = Math.sin(ang), PX0 = 0.27;
  root.traverse((o) => {
    const m = o as THREE.Mesh; if (!m.isMesh) return;
    const g = m.geometry, pos = g.attributes.position, nor = g.attributes.normal;
    const P = new Float32Array(pos.count * 3), N = nor ? new Float32Array(nor.count * 3) : null;
    inv.copy(m.matrixWorld).invert(); nm.getNormalMatrix(m.matrixWorld); nInv.copy(nm).invert();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld);
      const crane = craneMask(v.x, v.y, v.z);
      if (nor) nrm.fromBufferAttribute(nor, i).applyMatrix3(nm).normalize();
      if (crane) {
        const dx = v.x - PX0, dz = v.z; v.x = PX0 + dx * ca + dz * sa; v.z = -dx * sa + dz * ca;
        if (nor) { const nx = nrm.x, nz = nrm.z; nrm.x = nx * ca + nz * sa; nrm.z = -nx * sa + nz * ca; }
      }
      v.applyMatrix4(inv); P[i * 3] = v.x; P[i * 3 + 1] = v.y; P[i * 3 + 2] = v.z;
      if (N && nor) { nrm.applyMatrix3(nInv).normalize(); N[i * 3] = nrm.x; N[i * 3 + 1] = nrm.y; N[i * 3 + 2] = nrm.z; }
    }
    g.setAttribute("position", new THREE.BufferAttribute(P, 3)); if (N) g.setAttribute("normal", new THREE.BufferAttribute(N, 3));
    g.computeBoundingBox(); g.computeBoundingSphere();
  });
}
// the generated vessel's barge is a different surface from the film's own platforms: keep only the crane (house,
// boom, ropes, hook) so it can stand on our steel trestle; triangles with any vertex outside the crane mask go
const craneMask = (x: number, y: number, z: number) => (x > 0.17 && y > -0.15 && Math.abs(z) < 0.1) || (x <= 0.17 && y > -0.03 && Math.abs(z) < 0.06) || (x > 0.04 && y > -0.15 && Math.abs(z) < 0.045);
function keepCraneOnly(root: THREE.Object3D) {
  const v = new THREE.Vector3();
  root.traverse((o) => {
    const m = o as THREE.Mesh; if (!m.isMesh) return;
    const g = m.geometry, pos = g.attributes.position, idx = g.index, tri = idx ? idx.count : pos.count, keep: number[] = [];
    const ok = (i: number) => { v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld); return craneMask(v.x, v.y, v.z); };
    for (let i = 0; i < tri; i += 3) { const a = idx ? idx.getX(i) : i, b = idx ? idx.getX(i + 1) : i + 1, c = idx ? idx.getX(i + 2) : i + 2; if (ok(a) && ok(b) && ok(c)) keep.push(a, b, c); }
    g.setIndex(keep);
  });
}
function load(name: string) {
  if (!cache.has(name)) {
    cache.set(name, Promise.all([new GLTFLoader().loadAsync(staticFile(name.includes("/") ? `${name}.glb` : `steel/models/${name}.glb`)), DETAIL.has(name) ? loadDetail() : Promise.resolve(null)]).then(([gltf, dtex]) => {
      const root = gltf.scene; root.updateMatrixWorld(true);
      const bb = new THREE.Box3().setFromObject(root), size = bb.getSize(new THREE.Vector3()), c = bb.getCenter(new THREE.Vector3());
      if (name === "b_fcrane") paintCrane(root);
      if (name === "b_fcrane2") { cutSail(root); keepCraneOnly(root); slewCrane(root, Math.PI / 2); }
      const g = new THREE.Group();
      root.position.set(-c.x, -bb.min.y, -c.z); g.add(root);
      g.userData.size = size;
      root.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.castShadow = m.receiveShadow = true; const mat = m.material as THREE.MeshStandardMaterial; if (mat && mat.map) mat.map.anisotropy = 8;
        // Kaleshwaram: Meshy models come out polished (chrome transformers, mirror pipes); real plant steel is painted
        // and dusty, so cap the metal and keep the surface matt-ish
        if (mat && (name.startsWith("kaleshwaram/") || name.startsWith("b_")) && mat.isMeshStandardMaterial) { mat.metalness = Math.min(mat.metalness, name.startsWith("b_") ? 0.05 : 0.25); mat.roughness = Math.max(mat.roughness, name.startsWith("b_") ? 0.75 : 0.6); mat.metalnessMap = null; mat.envMapIntensity = 0.7; mat.needsUpdate = true; }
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
    if (plain) c.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { const mat = (m.material as THREE.MeshStandardMaterial).clone(); mat.map = null; mat.color.set(plain); mat.metalness = name.startsWith("b_") ? 0.1 : 0.75; mat.roughness = name.startsWith("b_") ? 0.55 : 0.45; m.material = mat; } });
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
