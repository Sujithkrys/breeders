// The Kaleshwaram film's world: a photographic golden-hour sky (Poly Haven, CC0) that lights everything and is turned
// so its sun sits where the shot wants it, a directional sun matched to it, real reflecting water (three's planar-
// reflection Water: the piers, gates and sky mirror in it, the sun glitters), and the final image pass with a soft
// glow on the brightest highlights.
import { useFrame, useThree } from "@react-three/fiber";
import React, { useEffect, useMemo, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import * as THREE from "three";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import { Water } from "three/examples/jsm/objects/Water.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js";
import { BokehPass } from "three/examples/jsm/postprocessing/BokehPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";

// keeps the picture finite: a mirror-bright sun glint on polished metal can overflow, and one bad pixel would be
// smeared over the whole frame by the glow pass
const ClampShader = {
  uniforms: { tDiffuse: { value: null } },
  vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: "uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ vec4 c = texture2D(tDiffuse, vUv); if (!(c.r == c.r) || !(c.g == c.g) || !(c.b == c.b)) c.rgb = vec3(0.0); gl_FragColor = vec4(clamp(c.rgb, 0.0, 24.0), 1.0); }",
};

export type KalA = { sky: THREE.Texture; sunAz: number; sunEl: number; normals: THREE.Texture; day?: KalA; clear?: KalA; cloud?: KalA; warm: boolean };
// the sky's own sun: the brightest texel of the panorama (azimuth as atan2(z, x), elevation above the horizon)
function findSun(tex: THREE.Texture) {
  const img = tex.image as { data: Uint16Array | Float32Array; width: number; height: number }, { data, width: w, height: h } = img, half = data instanceof Uint16Array;
  let best = -1, bx = 0, by = 0;
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) {
    const i = (y * w + x) * 4, r = half ? THREE.DataUtils.fromHalfFloat(data[i]) : data[i], g = half ? THREE.DataUtils.fromHalfFloat(data[i + 1]) : data[i + 1], b = half ? THREE.DataUtils.fromHalfFloat(data[i + 2]) : data[i + 2];
    const l = r + g + b; if (l > best) { best = l; bx = x; by = y; }
  }
  const u = (bx + 0.5) / w, v = 1 - (by + 0.5) / h;
  return { az: (u - 0.5) * Math.PI * 2, el: (v - 0.5) * Math.PI };
}
export function useKalAssets(skyName = "belfast_sunset_puresky") {
  const [a, setA] = useState<KalA | null>(null);
  const [h] = useState(() => delayRender("kaleshwaram sky", { timeoutInMilliseconds: 180000 }));
  useEffect(() => {
    Promise.all([new HDRLoader().loadAsync(staticFile(`kaleshwaram/tex/${skyName}_2k.hdr`)), new THREE.TextureLoader().loadAsync(staticFile("polavaram/tex/waternormals.jpg")), new HDRLoader().loadAsync(staticFile("kaleshwaram/tex/kloofendal_48d_partly_cloudy_puresky_2k.hdr")),
      new HDRLoader().loadAsync(staticFile("kaleshwaram/tex/qwantani_afternoon_puresky_2k.hdr")), new HDRLoader().loadAsync(staticFile("kaleshwaram/tex/kloppenheim_06_puresky_2k.hdr"))]).then(([sky, normals, daySky, clearSky, cloudSky]) => {
      for (const x of [sky, daySky, clearSky, cloudSky]) x.mapping = THREE.EquirectangularReflectionMapping;
      normals.wrapS = normals.wrapT = THREE.RepeatWrapping;
      const s = findSun(sky), d = findSun(daySky), c = findSun(clearSky), k = findSun(cloudSky);
      setA({ sky, sunAz: s.az, sunEl: s.el, normals, warm: true, day: { sky: daySky, sunAz: d.az, sunEl: d.el, normals, warm: false },
        clear: { sky: clearSky, sunAz: c.az, sunEl: c.el, normals, warm: false }, cloud: { sky: cloudSky, sunAz: k.az, sunEl: k.el, normals, warm: true } });
    });
  }, [skyName]);
  return { a, h };
}
// the direction to the sun for a shot: azimuth `az` (radians, atan2(z, x)) and at least `minEl` above the horizon
export const sunDir = (a: KalA, az: number, minEl = 0.2) => { const el = Math.max(a.sunEl, minEl); return new THREE.Vector3(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az)); };

export const KalLight: React.FC<{ a: KalA; at: number[]; az: number; span?: number; sun?: number; env?: number; exposure?: number; minEl?: number; flip?: boolean; sky?: number }> = ({ a, at, az, span = 200, sun = 3.4, env = 1, exposure = 0.78, minEl = 0.24, flip, sky = 0.75 }) => {
  const { scene, gl } = useThree();
  useMemo(() => { gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.toneMapping = THREE.ACESFilmicToneMapping; }, [gl]);
  gl.toneMappingExposure = exposure;
  const rot = (flip ? -1 : 1) * (a.sunAz - az);
  scene.environment = a.sky; scene.background = a.sky; scene.environmentIntensity = env; scene.backgroundIntensity = sky;
  scene.environmentRotation.set(0, rot, 0); scene.backgroundRotation.set(0, rot, 0);
  const light = useMemo(() => {
    const d = new THREE.DirectionalLight(a.warm ? "#FFC890" : "#FFF1DC", sun), sc = d.shadow.camera;
    d.castShadow = true; d.shadow.mapSize.set(4096, 4096); sc.left = -span; sc.right = span; sc.top = span; sc.bottom = -span; sc.near = 1; sc.far = span * 8;
    d.shadow.bias = -0.0004; d.shadow.normalBias = span / 700;
    return d;
  }, [span, sun, a.warm]);
  const v = sunDir(a, az, minEl).multiplyScalar(span * 3);
  light.position.set(at[3] + v.x, at[4] + v.y, at[5] + v.z); light.target.position.set(at[3], at[4], at[5]); light.target.updateMatrixWorld();
  return <><primitive object={light} /><primitive object={light.target} /><hemisphereLight args={["#C9D6EA", "#8A7458", a.warm ? 0.35 : 0.5]} /></>;
};

// churned white water: soft overlapping patches (tiles both ways)
// (the pattern is drawn once - 4,700 blurred ellipses is slow - and every call gets its own texture of it, so each
// user can set its own repeat and offset)
let churnCanvas: HTMLCanvasElement | null = null;
export function churnTexture() {
  if (!churnCanvas) churnCanvas = drawChurn();
  const t = new THREE.CanvasTexture(churnCanvas); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function drawChurn() {
  const c = document.createElement("canvas"); c.width = c.height = 512;
  const g = c.getContext("2d")!; g.fillStyle = "#000"; g.fillRect(0, 0, 512, 512);
  let s = 11; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  g.filter = "blur(5px)";
  for (let i = 0; i < 520; i++) {
    const x = r() * 512, y = r() * 512, rad = 5 + r() * r() * 46; g.fillStyle = `rgba(255,255,255,${0.1 + r() * 0.42})`;
    for (const dx of [-512, 0, 512]) for (const dy of [-512, 0, 512]) { g.beginPath(); g.ellipse(x + dx, y + dy, rad, rad * (0.6 + r() * 1.2), r() * 3, 0, Math.PI * 2); g.fill(); }
  }
  return c;
}

// a flat body of murky river water at height y, from z0 to z1. It does NOT mirror the scene (a planar mirror turned
// the piers into long wobbly streaks): it reflects only the sky, softly, with sun glints, through two layers of
// ripples that drift downstream with `t` at different scales. `size` sets the ripple scale (bigger = finer),
// `distortion` how choppy it is, `speed` how fast it runs. (The old three.js `Water` mirror is kept as MirrorWater.)
export const RealWater: React.FC<{ a: KalA; y: number; z0: number; z1: number; x0?: number; x1?: number; t: number; sun: THREE.Vector3; color?: string; distortion?: number; size?: number; speed?: number }> = ({ a, y, z0, z1, x0 = -3500, x1 = 3500, t, color = "#2F4A3E", distortion = 2.2, size = 0.35, speed = 1 }) => {
  const W = x1 - x0, D = Math.abs(z1 - z0), period = 14 / size;
  const { mat, n1, n2 } = useMemo(() => {
    const mk = (rep: number) => { const n = a.normals.clone(); n.wrapS = n.wrapT = THREE.RepeatWrapping; n.repeat.set(W / rep, D / rep); n.needsUpdate = true; return n; };
    const n1 = mk(period), n2 = mk(period * 0.37);
    const k = Math.min(0.85, 0.2 + distortion * 0.13);
    const mat = new THREE.MeshPhysicalMaterial({
      color, roughness: 0.42, metalness: 0, normalMap: n1, normalScale: new THREE.Vector2(0.9 * k, 0.9 * k),
      clearcoat: 0.35, clearcoatRoughness: 0.2, clearcoatNormalMap: n2, clearcoatNormalScale: new THREE.Vector2(0.7 * k, 0.7 * k),
      envMapIntensity: 0.4, specularIntensity: 0.4,
    });
    return { mat, n1, n2 };
  }, [a, W, D, period, color, distortion]);
  n1.offset.set(t * speed * 0.004, t * speed * 0.03); n2.offset.set(-t * speed * 0.006, t * speed * 0.055);
  return <mesh position={[(x0 + x1) / 2, y, (z0 + z1) / 2]} rotation={[-Math.PI / 2, 0, 0]} material={mat} receiveShadow><planeGeometry args={[W, D]} /></mesh>;
};
export const MirrorWater: React.FC<{ a: KalA; y: number; z0: number; z1: number; x0?: number; x1?: number; t: number; sun: THREE.Vector3; color?: string; distortion?: number; size?: number; speed?: number }> = ({ a, y, z0, z1, x0 = -3500, x1 = 3500, t, sun, color = "#2F4A3E", distortion = 2.2, size = 0.35, speed = 1 }) => {
  const water = useMemo(() => {
    const w = new Water(new THREE.PlaneGeometry(x1 - x0, Math.abs(z1 - z0)), { textureWidth: 1024, textureHeight: 1024, waterNormals: a.normals, sunDirection: new THREE.Vector3(0, 1, 0), sunColor: 0xfff0d8, waterColor: color, distortionScale: distortion, fog: false });
    w.rotation.x = -Math.PI / 2; w.position.set((x0 + x1) / 2, y, (z0 + z1) / 2);
    return w;
  }, [a, y, z0, z1, x0, x1, color, distortion]);
  const u = (water.material as THREE.ShaderMaterial).uniforms;
  u.time.value = t * speed; u.size.value = size; (u.sunDirection.value as THREE.Vector3).copy(sun).normalize();
  return <primitive object={water} />;
};

// the image pass: ambient occlusion, depth of field, a soft glow on what is brighter than white, tone mapping
export const KOutput: React.FC<{ focus: number; blur: number; ao?: boolean; glow?: number }> = ({ focus, blur, ao: useAo = true, glow = 0.1 }) => {
  const { gl, scene, camera, size } = useThree();
  const { composer, bokeh } = useMemo(() => {
    const c = new EffectComposer(gl, new THREE.WebGLRenderTarget(size.width, size.height, { samples: 4, type: THREE.HalfFloatType }));
    c.addPass(new RenderPass(scene, camera));
    c.addPass(new ShaderPass(ClampShader));
    const ao = new GTAOPass(scene, camera, size.width, size.height);
    ao.updateGtaoMaterial({ radius: 1.6, distanceExponent: 1.5, thickness: 2, scale: 1 }); ao.blendIntensity = 0.8;
    if (useAo) c.addPass(ao);
    const b = new BokehPass(scene, camera, { focus: 10, aperture: 0, maxblur: 0.01 });
    c.addPass(b);
    if (glow > 0) c.addPass(new UnrealBloomPass(new THREE.Vector2(size.width, size.height), glow, 0.4, 3.0));
    c.addPass(new OutputPass());
    return { composer: c, bokeh: b };
  }, [gl, scene, camera]);
  useFrame(() => {
    if (composer.renderTarget1.width !== size.width || composer.renderTarget1.height !== size.height) { composer.setPixelRatio(1); composer.setSize(size.width, size.height); }
    const cam = camera as THREE.PerspectiveCamera, u = bokeh.uniforms as Record<string, { value: number }>;
    u.nearClip.value = cam.near; u.farClip.value = cam.far; u.focus.value = focus; u.aperture.value = 0.00055 * blur; u.maxblur.value = 0.009 * blur;
    composer.render();
  }, 1);
  return null;
};

// ---------- real ground (Poly Haven photo-scanned textures, CC0): grass with rock, mud, river sand, gravel ----------
// Each comes as colour + normal + roughness at 2K; `rep` is metres per tile. Loaded once for the whole film.
export type GroundKind = "grass" | "mud" | "sand" | "gravel";
const GROUND_FILE: Record<GroundKind, string> = { grass: "aerial_grass_rock", mud: "brown_mud_leaves_01", sand: "coast_sand_rocks_02", gravel: "gravel_concrete_03" };
let groundP: Promise<Record<GroundKind, THREE.Texture[]>> | null = null;
function loadGround() {
  if (!groundP) {
    const L = new THREE.TextureLoader();
    const one = (k: GroundKind) => Promise.all(["diff", "nor_gl", "rough"].map((m) => L.loadAsync(staticFile(`kaleshwaram/tex/ground/${GROUND_FILE[k]}_${m}_2k.jpg`)))).then((ts) => { ts.forEach((t, i) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (i === 0) t.colorSpace = THREE.SRGBColorSpace; }); return ts; });
    const ks: GroundKind[] = ["grass", "mud", "sand", "gravel"];
    groundP = Promise.all(ks.map(one)).then((all) => Object.fromEntries(ks.map((k, i) => [k, all[i]])) as Record<GroundKind, THREE.Texture[]>);
  }
  return groundP;
}
export function useGround() {
  const [g, setG] = useState<Record<GroundKind, THREE.Texture[]> | null>(null);
  const [h] = useState(() => delayRender("kaleshwaram ground", { timeoutInMilliseconds: 180000 }));
  useEffect(() => { loadGround().then((x) => { setG(x); requestAnimationFrame(() => continueRender(h)); }); }, [h]);
  return g;
}
// the same terrain material with the real ground's colour, normal and roughness maps put on it (its own uv sets the scale)
export function groundOn(mat: THREE.MeshStandardMaterial, g: Record<GroundKind, THREE.Texture[]> | null, kind: GroundKind = "grass") {
  if (!g) return mat;
  const m = mat.clone(); [m.map, m.normalMap, m.roughnessMap] = g[kind]; m.roughness = 1; m.normalScale = new THREE.Vector2(1.2, 1.2); m.needsUpdate = true; return m;
}
// a ground material of one kind for a surface `w` x `d` metres, a tile every `rep` metres, tinted by `tint`
export function groundMat(g: Record<GroundKind, THREE.Texture[]>, kind: GroundKind, w: number, d: number, rep = 6, tint = "#FFFFFF") {
  const [c, n, r] = g[kind].map((t) => { const x = t.clone(); x.repeat.set(w / rep, d / rep); x.needsUpdate = true; return x; });
  return new THREE.MeshStandardMaterial({ map: c, normalMap: n, roughnessMap: r, roughness: 1, color: tint, envMapIntensity: 0.5 });
}
