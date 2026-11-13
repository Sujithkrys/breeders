// Rocketbox Male_Adult_17 (Microsoft Rocketbox, MIT): a realistic rigged man with a facial bone rig (jaw, lips, eyelids,
// brows, eyes, cheeks), converted FBX -> GLB with FBX2glTF (no Blender). Body motion comes from motion-capture clips on
// the same Bip01 skeleton, played frame-exact (mixer.setTime), so renders are deterministic. Face poses are added on top
// of the clip in code (blink, wince, open mouth, brows).
import { useEffect, useState } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { continueRender, delayRender, staticFile } from "remotion";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import * as SkeletonUtils from "three/examples/jsm/utils/SkeletonUtils.js";
import { retargetMixamo } from "./retarget";

const cache = new Map<string, Promise<{ scene: THREE.Group; clips: THREE.AnimationClip[] }>>();
const loadGlb = (f: string) => {
  if (!cache.has(f)) cache.set(f, new GLTFLoader().loadAsync(staticFile(f)).then((g) => ({ scene: g.scene, clips: g.animations })));
  return cache.get(f)!;
};
const tex = new Map<string, Promise<THREE.Texture>>();
const loadTex = (f: string, color: boolean) => {
  if (!tex.has(f)) tex.set(f, new THREE.TextureLoader().loadAsync(staticFile(f)).then((t) => { t.flipY = false; if (color) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }));
  return tex.get(f)!;
};

// the X-ray window shared by the man's materials (set each frame by the scene)
export const XRAY = { a: { value: new THREE.Vector3() }, b: { value: new THREE.Vector3() }, c: { value: new THREE.Vector3() }, r: { value: 0.07 }, k: { value: 0 } };
export const SWELL = { c: { value: new THREE.Vector3() }, r: { value: 0.07 }, k: { value: 0 } };
export type Face = { blink?: number; wince?: number; mouth?: number; brows?: number; dbg?: [string, number, number, number][]; dbgT?: [string, number, number, number][] };
// a Rocketbox person: its GLB and, per material (matched by name), the colour / normal maps; alpha = hair cards etc.
export type ManModel = { glb: string; xray?: boolean; mats: { re: RegExp; map: string; normal?: string; alpha?: boolean; rough?: number }[] };
export const PATIENT: ManModel = { glb: "fracture/m17.glb", xray: true, mats: [{ re: /head/i, map: "fracture/m022_head_color.jpg", normal: "fracture/m022_head_normal.jpg", rough: 0.55 }, { re: /./, map: "fracture/m022_body_color.jpg", normal: "fracture/m022_body_normal.jpg", rough: 0.8 }] };
export const DOCTOR: ManModel = { glb: "fracture/f153.glb", mats: [{ re: /head/i, map: "fracture/f153_head_color.jpg", normal: "fracture/f153_head_normal.jpg", rough: 0.55 }, { re: /opacity/i, map: "fracture/f153_opacity_color.png", alpha: true, rough: 0.7 }, { re: /stetoskop/i, map: "fracture/f153_stetoskop_color.jpg", rough: 0.4 }, { re: /./, map: "fracture/f153_body_color.jpg", normal: "fracture/f153_body_normal.jpg", rough: 0.75 }] };
export const SURGEON: ManModel = { glb: "fracture/m162.glb", mats: [{ re: /head/i, map: "fracture/m162_head_color.jpg", normal: "fracture/m162_head_normal.jpg", rough: 0.55 }, { re: /protection/i, map: "fracture/m162_protection_color.jpg", normal: "fracture/m162_protection_normal.jpg", rough: 0.8 }, { re: /./, map: "fracture/m162_body_color.jpg", normal: "fracture/m162_body_normal.jpg", rough: 0.8 }] };
type Rig = { root: THREE.Group; mixer: THREE.AnimationMixer; clips: Record<string, THREE.AnimationClip>; bones: Record<string, THREE.Bone>; rest: Record<string, THREE.Quaternion>; restP: Record<string, THREE.Vector3>; mats: THREE.MeshStandardMaterial[] };

// loads the man once per mount, with the named clips; returns null while loading (the render waits)
export function useMan(clipFiles: Record<string, string>, mixamo: Record<string, string> = {}, model: ManModel = PATIENT): Rig | null {
  const [handle] = useState(() => delayRender("rocketbox man", { timeoutInMilliseconds: 180000 }));
  const { advance } = useThree();
  const [rig, setRig] = useState<Rig | null>(null);
  useEffect(() => {
    const names = Object.keys(clipFiles), mx = Object.keys(mixamo);
    const texFiles = model.mats.flatMap((q) => [q.map, q.normal ?? q.map]);
    Promise.all([loadGlb(model.glb), ...names.map((n) => loadGlb(clipFiles[n])), ...mx.map((n) => loadGlb(mixamo[n])), ...texFiles.map((f, i) => loadTex(f, i % 2 === 0))])
      .then((r) => {
        const man = r[0] as { scene: THREE.Group }, clipsIn = r.slice(1, 1 + names.length) as { clips: THREE.AnimationClip[] }[];
        const mxIn = r.slice(1 + names.length, 1 + names.length + mx.length) as { scene: THREE.Group; clips: THREE.AnimationClip[] }[];
        const tx = r.slice(1 + names.length + mx.length) as THREE.Texture[];
        const root = SkeletonUtils.clone(man.scene) as THREE.Group;
        const mats: THREE.MeshStandardMaterial[] = [], bones: Record<string, THREE.Bone> = {}, rest: Record<string, THREE.Quaternion> = {}, restP: Record<string, THREE.Vector3> = {};
        root.traverse((o) => {
          const m = o as THREE.SkinnedMesh;
          if (m.isMesh) {
            m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
            const olds = (Array.isArray(m.material) ? m.material : [m.material]) as THREE.MeshStandardMaterial[];
            const mk = (old: THREE.MeshStandardMaterial) => {
            const qi = model.mats.findIndex((q) => q.re.test(old.name)), q = model.mats[qi];
            const mat = new THREE.MeshStandardMaterial({ map: tx[qi * 2], normalMap: q.normal ? tx[qi * 2 + 1] : null, roughness: q.rough ?? 0.8, metalness: 0, transparent: !!q.alpha || !!model.xray, opacity: 1, alphaTest: q.alpha ? 0.35 : 0, side: q.alpha ? THREE.DoubleSide : THREE.FrontSide });
            if (model.xray) mat.onBeforeCompile = (sh) => {
              sh.uniforms.uSC = SWELL.c; sh.uniforms.uSR = SWELL.r; sh.uniforms.uSK = SWELL.k; sh.uniforms.uXA = XRAY.a; sh.uniforms.uXB = XRAY.b; sh.uniforms.uXC = XRAY.c; sh.uniforms.uXR = XRAY.r; sh.uniforms.uXK = XRAY.k;
              sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vXW; uniform vec3 uSC; uniform float uSR; uniform float uSK;").replace("#include <skinning_vertex>", "#include <skinning_vertex>\nvXW = (modelMatrix * vec4(transformed, 1.0)).xyz;\n{ float sw = uSK * (1.0 - smoothstep(0.0, uSR, length(vXW - uSC))); transformed += objectNormal * sw * 0.012; vXW = (modelMatrix * vec4(transformed, 1.0)).xyz; }");
              sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vXW; uniform vec3 uSC; uniform float uSR; uniform float uSK; uniform vec3 uXA; uniform vec3 uXB; uniform vec3 uXC; uniform float uXR; uniform float uXK;")
                .replace("#include <dithering_fragment>", `#include <dithering_fragment>
                  vec3 ab = uXB - uXA; float h = clamp(dot(vXW - uXA, ab) / max(dot(ab, ab), 1e-6), 0.0, 1.0);
                  float dd = length(vXW - uXA - ab * h); vec3 bc = uXC - uXB; float h2 = clamp(dot(vXW - uXB, bc) / max(dot(bc, bc), 1e-6), 0.0, 1.0);
                  dd = min(dd, length(vXW - uXB - bc * h2)); float win = uXK * (1.0 - smoothstep(uXR, uXR + 0.035, dd));
                  float swl = uSK * (1.0 - smoothstep(0.0, uSR, length(vXW - uSC)));
                  gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * vec3(1.25, 0.62, 0.58), swl * 0.75);
                  gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.35, 0.62, 1.0), win * 0.55);
                  gl_FragColor.a *= 1.0 - 0.86 * win;`);
            };
            if (model.xray) mat.customProgramCacheKey = () => "man-xray3";
            mats.push(mat); return mat; };
            const made = olds.map(mk); m.material = Array.isArray(m.material) ? made : made[0];
          }
          if ((o as THREE.Bone).isBone) { bones[o.name] = o as THREE.Bone; rest[o.name] = o.quaternion.clone(); restP[o.name] = o.position.clone(); }
        });
        const clips: Record<string, THREE.AnimationClip> = {};
        names.forEach((n, i) => { const c = clipsIn[i].clips[0]; if (c) clips[n] = c; });
        mx.forEach((n, i) => { const c = mxIn[i].clips[0]; if (c) clips[n] = retargetMixamo(root, SkeletonUtils.clone(mxIn[i].scene), c); });
        setRig({ root, mixer: new THREE.AnimationMixer(root), clips, bones, rest, restP, mats });
      });
  }, []);
  useEffect(() => { if (rig) { advance(performance.now()); requestAnimationFrame(() => continueRender(handle)); } }, [rig, handle, advance]);
  return rig;
}

// pose the rig at time t: clip `name` at clip time ct (blend to clip `b` with weight w), then the face on top
export function poseMan(rig: Rig, name: string, ct: number, face: Face = {}, b?: string, bt = 0, w = 0) {
  const { mixer, clips, bones } = rig;
  mixer.stopAllAction();
  const a1 = mixer.clipAction(clips[name]); a1.reset(); a1.play(); a1.setEffectiveWeight(1 - w);
  if (b && clips[b] && w > 0) { const a2 = mixer.clipAction(clips[b]); a2.reset(); a2.play(); a2.setEffectiveWeight(w); a2.time = bt % clips[b].duration; }
  a1.time = ct % clips[name].duration;
  for (const k in rig.restP) if (/Eye|brow|Lip|Mouth|Cheek|Jaw|Caninus|Masseter|Nose|Tongue/i.test(k)) { bones[k].position.copy(rig.restP[k]); bones[k].quaternion.copy(rig.rest[k]); }   // face bones aren't in most clips: reset them, or the face poses pile up frame after frame
  mixer.update(0);
  // face: small rotations of the face bones on top of the clip (axes found by test; amounts in radians)
  const rot = (n: string, x: number, y: number, z: number) => { const bn = bones[n]; if (bn) bn.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z))); };
  const blink = Math.max(face.blink ?? 0, (face.wince ?? 0) * 0.85), wince = face.wince ?? 0, mouth = Math.max(face.mouth ?? 0, wince * 0.35), brows = face.brows ?? 0;
  // face controls slide their bones (the rig is translation-driven); x along the face's up direction
  const slide = (n: string, x: number) => { const bn = bones[n]; if (bn && x) bn.position.x += x; };
  for (const s of ["R", "L"]) {
    slide(`Bip01_${s}EyeBlinkTop`, -0.0105 * blink + 0.004 * Math.max(0, brows - wince));
    slide(`Bip01_${s}EyeBlinkBottom`, 0.0025 * blink);
    slide(`Bip01_${s}InnerEyebrow`, 0.006 * brows - 0.005 * wince);
    slide(`Bip01_${s}OuterEyebrow`, 0.004 * brows - 0.002 * wince);
    slide(`Bip01_${s}Cheek`, 0.003 * wince);
  }
  slide("Bip01_MMiddleEyebrow", 0.005 * brows - 0.006 * wince);
  rot("Bip01_MJaw", 0, 0, 0.35 * mouth);
  for (const [n, x, y, z] of face.dbg ?? []) for (const sd of ["R", "L"]) rot(n.replace("*", sd), x, y, z);
  for (const [n, x, y, z] of face.dbgT ?? []) for (const sd of ["R", "L"]) { const bn = bones[n.replace("*", sd)]; if (bn) bn.position.add(new THREE.Vector3(x, y, z)); }
}

// two-bone reach: turn the upper arm and forearm of `side` so the hand lands on `target`, the elbow bending toward `pole`
// (all world space). Works on the posed rig (call after poseMan and root placement, then updateMatrixWorld).
export function reach(rig: Rig, side: "L" | "R", target: THREE.Vector3, pole: THREE.Vector3) {
  const ua = rig.bones[`Bip01_${side}_UpperArm`], fa = rig.bones[`Bip01_${side}_Forearm`], hd = rig.bones[`Bip01_${side}_Hand`];
  if (!ua || !fa || !hd) return;
  rig.root.updateMatrixWorld(true);
  const S = ua.getWorldPosition(new THREE.Vector3()), E = fa.getWorldPosition(new THREE.Vector3()), H = hd.getWorldPosition(new THREE.Vector3());
  const a = S.distanceTo(E), b = E.distanceTo(H), d = Math.min(a + b - 1e-4, Math.max(Math.abs(a - b) + 1e-4, S.distanceTo(target)));
  const dir = target.clone().sub(S).normalize(), T = S.clone().addScaledVector(dir, d);
  // the elbow: on the circle round the shoulder-target line, toward the pole
  const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x));
  const pv = pole.clone().sub(S); pv.sub(dir.clone().multiplyScalar(pv.dot(dir))).normalize();
  const Eo = S.clone().addScaledVector(dir, x).addScaledVector(pv, h);
  const aim = (bone: THREE.Bone, from: THREE.Vector3, curTip: THREE.Vector3, want: THREE.Vector3) => {
    const q = new THREE.Quaternion().setFromUnitVectors(curTip.clone().sub(from).normalize(), want.clone().sub(from).normalize());
    const wq = bone.getWorldQuaternion(new THREE.Quaternion()), pq = bone.parent!.getWorldQuaternion(new THREE.Quaternion());
    bone.quaternion.copy(pq.invert().multiply(q.multiply(wq))); bone.updateMatrixWorld(true);
  };
  aim(ua, S, E, Eo);
  const E2 = fa.getWorldPosition(new THREE.Vector3()), H2 = hd.getWorldPosition(new THREE.Vector3());
  aim(fa, E2, H2, T);
}
