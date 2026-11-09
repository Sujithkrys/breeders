// Real people for the lift explainer: Mixamo characters (royalty-free for films) loaded from FBX in public/lift/people.
// Each character has one skinned file (<name>-<first anim>.fbx) and motion-only files for its other animations; all
// share Mixamo's rig, so any motion plays on the skin. Motion is set from the frame, never from a clock, so renders
// are exact. Each character is measured on load and scaled to 1.75 m, feet on the floor.
import { useThree } from "@react-three/fiber";
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import * as THREE from "three";
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js";
import { TGALoader } from "three/examples/jsm/loaders/TGALoader.js";
import * as SkeletonUtils from "three/examples/jsm/utils/SkeletonUtils.js";

export const CAST = {
  josh: { skin: "idle", anims: ["idle", "button", "lookaround"] },
  elizabeth: { skin: "idle", anims: ["idle", "terrified"] },
  pete: { skin: "idle", anims: ["idle", "inspect", "walk"] },
  lewis: { skin: "walk", anims: ["walk", "phone", "stop"] },
  megan: { skin: "idle", anims: ["idle", "nervous"] },
} as const;
export type Who = keyof typeof CAST;

// some Mixamo characters embed .tga textures, which the FBX loader can only read through a registered handler
THREE.DefaultLoadingManager.addHandler(/\.tga$/i, new TGALoader());
const cache = new Map<string, Promise<THREE.Group>>();
// the FBX loader reports done before its embedded textures have decoded, and an undecoded texture draws black,
// so wait for every map's image too
const texturesReady = async (g: THREE.Group) => {
  const maps: THREE.Texture[] = [];
  g.traverse((o) => {
    const m = (o as THREE.Mesh).material;
    if (!m) return;
    for (const mat of Array.isArray(m) ? m : [m]) for (const v of Object.values(mat)) if (v instanceof THREE.Texture) maps.push(v);
  });
  const ok = (img: unknown) => !img || (img instanceof HTMLImageElement ? img.complete && img.naturalWidth > 0 : true);
  for (let i = 0; i < 600 && !maps.every((t) => ok(t.image)); i++) await new Promise((r) => setTimeout(r, 50));
  // Mixamo ships 4096px textures; the laptop's 2 GB GPU silently fails to upload them (they draw black), and people
  // are small on screen anyway, so shrink every map to 1024px
  for (const t of maps) {
    const img = t.image as HTMLImageElement | undefined;
    if (img instanceof HTMLImageElement && Math.max(img.naturalWidth, img.naturalHeight) > 1024) {
      const k = 1024 / Math.max(img.naturalWidth, img.naturalHeight);
      const c = document.createElement("canvas");
      c.width = Math.round(img.naturalWidth * k);
      c.height = Math.round(img.naturalHeight * k);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      t.image = c;
    }
    t.needsUpdate = true;
  }
  return g;
};
const load = (url: string) => {
  if (!cache.has(url)) cache.set(url, new Promise<THREE.Group>((res, rej) => new FBXLoader().load(url, res, undefined, rej)).then(texturesReady));
  return cache.get(url)!;
};
// the small texture sheets extracted by scripts/lift/textures.py (1001 = body, 1002 = hair); a missing file is null
const texCache = new Map<string, Promise<THREE.Texture | null>>();
const loadTex = (url: string, color: boolean) => {
  if (!texCache.has(url))
    texCache.set(
      url,
      new THREE.TextureLoader().loadAsync(url).then(
        (t) => {
          if (color) t.colorSpace = THREE.SRGBColorSpace;
          return t;
        },
        () => null,
      ),
    );
  return texCache.get(url)!;
};
type Sheets = { body: THREE.Material; hair: THREE.Material };
const sheetCache = new Map<string, Promise<Sheets>>();
const loadSheets = (who: Who) => {
  if (!sheetCache.has(who)) {
    const u = (n: string) => staticFile(`lift/people/tex/${who}_${n}`);
    sheetCache.set(
      who,
      Promise.all([loadTex(u("1001_diffuse.jpg"), true), loadTex(u("1001_normal.jpg"), false), loadTex(u("1002_diffuse.png"), true), loadTex(u("1002_normal.jpg"), false)]).then(
        ([bd, bn, hd, hn]) => ({
          body: new THREE.MeshStandardMaterial({ map: bd, normalMap: bn, roughness: 0.78, metalness: 0 }),
          hair: new THREE.MeshStandardMaterial({ map: hd ?? bd, normalMap: hn, roughness: 0.85, metalness: 0, alphaTest: 0.45, side: THREE.DoubleSide }),
        }),
      ),
    );
  }
  return sheetCache.get(who)!;
};
const useSheets = (who: Who) => {
  const [m, setM] = useState<Sheets | null>(null);
  useEffect(() => {
    loadSheets(who).then(setM);
  }, [who]);
  return m;
};

// loads one file; the caller decides when the frame may be captured
const useFbx = (url: string) => {
  const [g, setG] = useState<THREE.Group | null>(null);
  useEffect(() => {
    load(url).then(setG);
  }, [url]);
  return g;
};

// `t` = seconds into the animation; `p` and `ry` place the character on the floor (metres, radians)
// three flat tones for the toon look (lift3): MeshToonMaterial keeps skinning, which a custom shader would not
const RAMP = (() => { const t = new THREE.DataTexture(new Uint8Array([90, 90, 90, 255, 185, 185, 185, 255, 255, 255, 255, 255]), 3, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toonCache = new Map<THREE.Material, THREE.Material>();
const toonOf = (m: THREE.Material) => {
  if (!toonCache.has(m)) { const s = m as THREE.MeshStandardMaterial; toonCache.set(m, new THREE.MeshToonMaterial({ map: s.map, gradientMap: RAMP, alphaTest: s.alphaTest, side: s.side })); }
  return toonCache.get(m)!;
};
export const Character: React.FC<{ who: Who; anim: string; t: number; p: [number, number, number]; ry?: number; scale?: number; toon?: boolean; flat?: string; animFrom?: Who; rot?: [number, number, number]; solid?: string }> = ({ who, anim, t, p, ry = 0, scale = 1, toon, flat, animFrom, rot, solid }) => {
  // hold the render until both files are in and the canvas has drawn the posed character once (the canvas only
  // redraws on frame changes, so a late-loading model must force a draw before the frame is captured)
  const [handle] = useState(() => delayRender(`character ${who} ${anim}`, { timeoutInMilliseconds: 150000 }));
  const { advance } = useThree();
  const skin = useFbx(staticFile(`lift/people/${who}-${CAST[who].skin}.fbx`));
  // any character's motion plays on any skin (they share Mixamo's rig)
  const motion = useFbx(staticFile(`lift/people/${animFrom ?? who}-${anim}.fbx`));
  const sheets = useSheets(who);
  const body = useMemo(() => {
    if (!skin || !sheets) return null;
    const c = SkeletonUtils.clone(skin) as THREE.Group;
    c.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        // rebuild the materials from the small sheets: Mixamo's embedded 4096px textures don't survive this GPU
        const pick = (mat: THREE.Material) => { const m0 = /hair|lash/i.test(mat.name) ? sheets.hair : sheets.body; return solid ? new THREE.MeshStandardMaterial({ color: solid, roughness: 0.55 }) : flat ? new THREE.MeshBasicMaterial({ color: flat }) : toon ? toonOf(m0) : m0; };
        m.material = Array.isArray(m.material) ? m.material.map(pick) : pick(m.material);
        m.castShadow = true;
        m.receiveShadow = true;
        m.frustumCulled = false;
      }
    });
    // measure the character in its bind pose and remember how to stand it 1.75 m tall with its feet on y=0
    const box = new THREE.Box3().setFromObject(c);
    c.userData.fit = 1.75 / Math.max(1e-6, box.max.y - box.min.y);
    c.userData.foot = box.min.y;
    return c;
  }, [skin, sheets, toon, flat, solid]);
  const mixer = useMemo(() => (body ? new THREE.AnimationMixer(body) : null), [body]);
  const action = useMemo(() => {
    if (!mixer || !motion || !motion.animations[0]) return null;
    const a = mixer.clipAction(motion.animations[0]);
    a.play();
    return a;
  }, [mixer, motion]);
  if (mixer && action) mixer.setTime(t);
  const ready = !!body && !!action;
  useLayoutEffect(() => {
    if (!ready) return;
    advance(performance.now());
    requestAnimationFrame(() => continueRender(handle));
  }, [ready, advance, handle]);
  if (!body) return null;
  return (
    <group position={p} rotation={rot ?? [0, ry, 0]} scale={(body.userData.fit as number) * scale}>
      <group position={[0, -(body.userData.foot as number), 0]}>
        <primitive object={body} />
      </group>
    </group>
  );
};
