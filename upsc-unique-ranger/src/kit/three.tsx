// Shared 3D plumbing for UPSC Unique Ranger films: renderer setup, studio environment light,
// the post chain (GTAO + depth of field, as in the Polavaram film) and texture loading.
import { useFrame, useThree } from "@react-three/fiber";
import React, { useEffect, useMemo } from "react";
import { continueRender, staticFile } from "remotion";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { BokehPass } from "three/examples/jsm/postprocessing/BokehPass.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";

/** Neutral studio: ACES tone mapping, a soft room environment for reflections, a flat background colour. */
export const Studio: React.FC<{ bg: string; env?: number; exposure?: number }> = ({ bg, env = 0.4, exposure = 1 }) => {
  const { gl, scene } = useThree();
  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = exposure;
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const pm = new THREE.PMREMGenerator(gl);
    const tex = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = tex;
    scene.environmentIntensity = env;
    scene.background = new THREE.Color(bg);
    return () => { tex.dispose(); pm.dispose(); };
  }, [gl, scene, bg, env, exposure]);
  return null;
};

/** One shadow-casting key light. `size` is the half-width of the shadow frustum. */
export const Key: React.FC<{ pos: [number, number, number]; target?: [number, number, number]; color?: string; intensity?: number; size?: number; far?: number; map?: number }> = ({
  pos, target = [0, 0, 0], color = "#FFF4E6", intensity = 3, size = 30, far = 400, map = 4096,
}) => {
  const light = useMemo(() => {
    const l = new THREE.DirectionalLight(color, intensity);
    l.position.set(...pos);
    l.target.position.set(...target);
    l.castShadow = true;
    l.shadow.mapSize.set(map, map);
    const c = l.shadow.camera;
    c.left = -size; c.right = size; c.top = size; c.bottom = -size; c.near = 1; c.far = far;
    l.shadow.bias = -0.0002; l.shadow.normalBias = 0.02; l.shadow.radius = 4;
    return l;
  }, [pos.join(), target.join(), color, intensity, size, far, map]);
  return <><primitive object={light} /><primitive object={light.target} /></>;
};

/** Render through GTAO + depth of field. blur 0 = sharp; focus = distance from camera to the sharp plane. */
export const Output: React.FC<{ focus: number; blur: number; ao?: boolean; aoRadius?: number; skipDof?: boolean }> = ({ focus, blur, ao = true, aoRadius = 1.2, skipDof = false }) => {
  const { gl, scene, camera, size } = useThree();
  const { composer, bokeh } = useMemo(() => {
    const c = new EffectComposer(gl, new THREE.WebGLRenderTarget(size.width, size.height, { samples: 4, type: THREE.HalfFloatType }));
    c.addPass(new RenderPass(scene, camera));
    if (ao) {
      const g = new GTAOPass(scene, camera, size.width, size.height);
      g.updateGtaoMaterial({ radius: aoRadius, distanceExponent: 1.5, thickness: 2, scale: 1 });
      g.blendIntensity = 0.8;
      c.addPass(g);
    }
    const b = new BokehPass(scene, camera, { focus: 10, aperture: 0, maxblur: 0.01 });
    if (!skipDof) c.addPass(b); // depth of field is costly in software GL; skipped where it would barely show
    c.addPass(new OutputPass());
    return { composer: c, bokeh: b };
  }, [gl, scene, camera, ao, aoRadius, skipDof]);
  useFrame(() => {
    if (composer.renderTarget1.width !== size.width || composer.renderTarget1.height !== size.height) {
      composer.setPixelRatio(1);
      composer.setSize(size.width, size.height);
    }
    const cam = camera as THREE.PerspectiveCamera;
    const u = bokeh.uniforms as Record<string, { value: number }>;
    u.nearClip.value = cam.near; u.farClip.value = cam.far; u.focus.value = focus;
    u.aperture.value = 0.00055 * blur; u.maxblur.value = 0.009 * blur;
    composer.render();
  }, 1);
  return null;
};

/** Release a delayRender handle once two frames have been drawn. */
export const Ready: React.FC<{ handle: number }> = ({ handle }) => {
  useEffect(() => { requestAnimationFrame(() => requestAnimationFrame(() => continueRender(handle))); }, [handle]);
  return null;
};

/** Camera rig: position, look-at target and vertical fov, set every frame (stills and films alike). */
export const Rig: React.FC<{ pos: [number, number, number]; look: [number, number, number]; fov: number }> = ({ pos, look, fov }) => {
  const { camera } = useThree();
  useFrame(() => {
    const c = camera as THREE.PerspectiveCamera;
    c.position.set(...pos); c.fov = fov; c.near = 0.1; c.far = 1000; c.updateProjectionMatrix(); c.lookAt(...look);
  }, 0);
  return null;
};

export const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => res(i); i.onerror = () => rej(new Error(`image ${src}`)); i.src = src; });

const texLoader = new THREE.TextureLoader();
export const loadTex = (file: string, srgb: boolean, repeat = 1) =>
  texLoader.loadAsync(staticFile(file)).then((t) => {
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); t.anisotropy = 8;
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    return t;
  });

/** Poly Haven oak planks (CC0, copied from public/dowleswaram/tex). tint darkens it towards walnut. */
export const loadOak = async (repeat: number) => {
  const [map, normalMap, roughnessMap] = await Promise.all([
    loadTex("tex/oak_wood_planks_diff_2k.jpg", true, repeat),
    loadTex("tex/oak_wood_planks_nor_gl_2k.jpg", false, repeat),
    loadTex("tex/oak_wood_planks_rough_2k.jpg", false, repeat),
  ]);
  return { map, normalMap, roughnessMap };
};
export type WoodSet = Awaited<ReturnType<typeof loadOak>>;
