// The drafting table for the bookend shots (units: CENTIMETRES). The real 1852 drawing "SECTIONS of GODAVERY ANNICUT
// as COMPLETED" (scan, library stamps removed, edges aged: public/dowleswaram/ref/drawing-1852.jpg) on a sheet with
// real fibre bump and a slight curl; the 1847 "proposed sections" sheet under it; an old oak table; a stoneware
// inkwell and dip pen; a steel divider, a pearwood set square, a boxwood scale rule; a rolled plan tied with twine.
// Warm lamp light (three spots in a cluster = soft shadows) and a cool window fill.
import { useThree } from "@react-three/fiber";
import React, { useEffect, useMemo, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import * as THREE from "three";
import { DT, triMat } from "../../kit";
import type { KalA } from "../../../kaleshwaram/env";
import { rnd } from "../../../steel/kit";

// ---------- textures ----------
export type DeskTex = { d1852: THREE.Texture; d1847: THREE.Texture; fibre: THREE.Texture };
let texP: Promise<DeskTex> | null = null;
export function useDeskTex() {
  const [d, setD] = useState<DeskTex | null>(null);
  const [h] = useState(() => delayRender("drawing textures", { timeoutInMilliseconds: 120000 }));
  useEffect(() => {
    texP ??= (() => {
      const L = new THREE.TextureLoader();
      return Promise.all(["drawing-1852.jpg", "drawing-1847.jpg", "paper-fibre.jpg"].map((f) => L.loadAsync(staticFile(`dowleswaram/ref/${f}`)))).then(([a, b, c]) => {
        for (const t of [a, b]) { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; }
        c.wrapS = c.wrapT = THREE.RepeatWrapping; c.anisotropy = 8; c.needsUpdate = true;
        return { d1852: a, d1847: b, fibre: c };
      });
    })();
    texP.then((x) => { setD(x); requestAnimationFrame(() => continueRender(h)); });
  }, [h]);
  return d;
}

// ---------- the sheet: 1875 x 2956 px scan -> 32 x 50.45 cm ----------
export const PW = 32, PH = (32 * 2956) / 1875, PX = PW / 1875;
// a pixel of the cleaned scan -> paper-local (x right, z down the page), centred on the sheet
export const px2paper = (X: number, Y: number): [number, number] => [(X / 1875 - 0.5) * PW, (Y / 2956 - 0.5) * PH];
// the drawing's scale (scale bar: 15 px per foot) -> centimetres per metre of the real work
export const S_DRAW = (15 / 0.3048) * PX;
// the first section ("across the Dowlaishwarum Firkah"): upstream face of the front wall and the deep bed, in scan px
export const SEC1 = { X: 1390, bedY: 513 };

export type Curl = { br?: number; bl?: number; tl?: number; tr?: number; wave?: number; edge?: number };
function paperGeo(w: number, h: number, c: Curl, seed: number) {
  const g = new THREE.PlaneGeometry(w, h, 120, 180); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position as THREE.BufferAttribute, R = rnd(seed), ph = [R() * 6, R() * 6, R() * 6];
  const q = (a: number) => Math.max(0, a) ** 2;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / w + 0.5, v = p.getZ(i) / h + 0.5;
    let y = 0;
    y += (c.br ?? 0) * q((u - 0.7) / 0.3) * q((v - 0.75) / 0.25) * 1.0;
    y += (c.bl ?? 0) * q((0.3 - u) / 0.3) * q((v - 0.75) / 0.25);
    y += (c.tl ?? 0) * q((0.3 - u) / 0.3) * q((0.25 - v) / 0.25);
    y += (c.tr ?? 0) * q((u - 0.7) / 0.3) * q((0.25 - v) / 0.25);
    y += (c.edge ?? 0.12) * (q((0.03 - u) / 0.03) + q((u - 0.97) / 0.03) + q((0.02 - v) / 0.02) + q((v - 0.98) / 0.02));
    y += (c.wave ?? 0.05) * (0.5 + 0.5 * Math.sin(u * 7 + ph[0]) * Math.sin(v * 5 + ph[1]) + 0.3 * Math.sin(u * 13 + v * 9 + ph[2]));
    p.setY(i, y);
  }
  g.computeVertexNormals();
  return g;
}
export const Sheet: React.FC<{ map: THREE.Texture | null; fibre: THREE.Texture; w?: number; h?: number; curl?: Curl; seed?: number; tint?: string; p?: [number, number, number]; ry?: number; children?: React.ReactNode }> = ({ map, fibre, w = PW, h = PH, curl = {}, seed = 1, tint = "#FFFFFF", p = [0, 0, 0], ry = 0, children }) => {
  const geo = useMemo(() => paperGeo(w, h, curl, seed), [w, h, curl.br, curl.bl, curl.tl, curl.tr, curl.wave, curl.edge, seed]);
  const mat = useMemo(() => {
    const f = fibre.clone(); f.repeat.set(w / 9, h / 9); f.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map, color: tint, bumpMap: f, bumpScale: 0.35, roughness: 0.88, metalness: 0, side: THREE.DoubleSide, envMapIntensity: 0.4 });
  }, [map, fibre, w, h, tint]);
  return <group position={p} rotation={[0, ry, 0]}><mesh geometry={geo} material={mat} castShadow receiveShadow />{children}</group>;
};

// ---------- the table and the room ----------
export const Table: React.FC<{ dt: DT; w?: number; d?: number }> = ({ dt, w = 240, d = 130 }) => {
  const m = useMemo(() => triMat(dt, "planks", 70, "#7A726A", 0.55, { roughness: 0.66 }), [dt]);
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ color: "#9C8E7E", roughness: 0.95 }), []);
  return (
    <>
      <mesh material={m} position={[0, -2.5, -10]} receiveShadow castShadow><boxGeometry args={[w, 5, d]} /></mesh>
      <mesh material={wall} position={[0, 60, -150]} receiveShadow><planeGeometry args={[800, 400]} /></mesh>
      <mesh material={wall} position={[0, -90, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[800, 800]} /></mesh>
    </>
  );
};

// ---------- props ----------
const lathe = (pts: [number, number][], seg = 48) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
// a squat stoneware inkwell (salt-glazed brown), black ink in the mouth
export const Inkwell: React.FC<{ p: [number, number, number] }> = ({ p }) => {
  const { body, ink, glaze } = useMemo(() => ({
    body: lathe([[0, 0], [3.0, 0], [3.25, 0.25], [3.3, 1.2], [3.15, 2.6], [2.6, 3.5], [1.55, 4.0], [1.25, 4.2], [1.3, 4.7], [1.12, 4.85], [0.95, 4.7], [0.95, 3.6], [0, 3.6]]),
    ink: new THREE.MeshPhysicalMaterial({ color: "#07080A", roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.2 }),
    glaze: new THREE.MeshPhysicalMaterial({ color: "#5C3B22", roughness: 0.32, clearcoat: 0.5, clearcoatRoughness: 0.25, envMapIntensity: 0.9 }),
  }), []);
  return (
    <group position={p}>
      <mesh geometry={body} material={glaze} castShadow receiveShadow />
      <mesh material={ink} position={[0, 4.2, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.96, 32]} /></mesh>
    </group>
  );
};
// a dip pen lying along +x (nib at the +x end): turned rosewood holder, steel ferrule, pointed steel nib inked at the tip
export const Pen: React.FC<{ p: [number, number, number]; ry: number }> = ({ p, ry }) => {
  const g = useMemo(() => {
    const h = lathe([[0, 0], [0.24, 0.05], [0.3, 2], [0.36, 7], [0.45, 12], [0.46, 14.8], [0.4, 15.6], [0, 15.6]], 28); h.rotateZ(-Math.PI / 2);
    const f = lathe([[0.36, 0], [0.43, 0.1], [0.43, 1.6], [0.36, 1.7], [0, 1.7]], 28); f.rotateZ(-Math.PI / 2); f.translate(15.4, 0, 0);
    const nibS = new THREE.Shape(); nibS.moveTo(-0.3, 0); nibS.quadraticCurveTo(-0.28, 1.1, 0, 2.2); nibS.quadraticCurveTo(0.28, 1.1, 0.3, 0); nibS.lineTo(-0.3, 0);
    const n = new THREE.ExtrudeGeometry(nibS, { depth: 0.04, bevelEnabled: false }); n.rotateZ(-Math.PI / 2); n.rotateX(Math.PI / 2); n.translate(16.6, 0.02, 0);
    const tip = new THREE.ConeGeometry(0.1, 0.55, 8); tip.rotateZ(-Math.PI / 2); tip.translate(18.5, 0.02, 0);
    return {
      h, f, n, tip,
      wood: new THREE.MeshPhysicalMaterial({ color: "#4A2617", roughness: 0.38, clearcoat: 0.35, clearcoatRoughness: 0.3 }),
      steel: new THREE.MeshStandardMaterial({ color: "#8A8C8E", roughness: 0.42, metalness: 0.85, side: THREE.DoubleSide }),
      ink: new THREE.MeshStandardMaterial({ color: "#121316", roughness: 0.3, metalness: 0.5 }),
    };
  }, []);
  return (
    <group position={[p[0], p[1] + 0.46, p[2]]} rotation={[0, ry, 0]}>
      <group rotation={[0, 0, -0.024]}>
        <mesh geometry={g.h} material={g.wood} castShadow receiveShadow />
        <mesh geometry={g.f} material={g.steel} castShadow />
        <mesh geometry={g.n} material={g.steel} castShadow />
        <mesh geometry={g.tip} material={g.ink} />
      </group>
    </group>
  );
};
// a steel divider lying open: two tapered legs from a round head
export const Divider: React.FC<{ p: [number, number, number]; ry: number; open?: number }> = ({ p, ry, open = 0.32 }) => {
  const steel = useMemo(() => new THREE.MeshStandardMaterial({ color: "#7E8184", roughness: 0.38, metalness: 0.9 }), []);
  const leg = useMemo(() => { const g = new THREE.CylinderGeometry(0.22, 0.03, 13, 12); g.translate(0, -6.5, 0); return g; }, []);
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <group rotation={[Math.PI / 2 - 0.02, 0, 0]}>
        <mesh material={steel} rotation={[0, 0, open / 2]} geometry={leg} castShadow />
        <mesh material={steel} rotation={[0, 0, -open / 2]} geometry={leg} castShadow />
        <mesh material={steel} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.75, 0.75, 0.5, 28]} /></mesh>
        <mesh material={steel} position={[0, 0.9, 0]} castShadow><cylinderGeometry args={[0.18, 0.2, 1.6, 12]} /></mesh>
      </group>
    </group>
  );
};
// a pearwood 45-degree set square with its cut-out
export const SetSquare: React.FC<{ dt: DT; p: [number, number, number]; ry: number; a?: number }> = ({ dt, p, ry, a = 20 }) => {
  const { geo, m } = useMemo(() => {
    const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(a, 0); s.lineTo(0, a); s.closePath();
    const hole = new THREE.Path(); const k = a * 0.2; hole.moveTo(k * 0.9, k * 0.9); hole.lineTo(a - k * 2.6, k * 0.9); hole.lineTo(k * 0.9, a - k * 2.6); hole.closePath(); s.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.05, bevelSegments: 2 }); g.rotateX(-Math.PI / 2);
    return { geo: g, m: triMat(dt, "planks", 26, "#D29A6A", 0.25, { roughness: 0.55 }) };
  }, [dt, a]);
  return <mesh geometry={geo} material={m} position={p} rotation={[0, ry, 0]} castShadow receiveShadow />;
};
// a boxwood scale rule with inked divisions (feet and inches, as the drawing's own scale bar)
export const Rule: React.FC<{ p: [number, number, number]; ry: number; len?: number }> = ({ p, ry, len = 32 }) => {
  const m = useMemo(() => {
    const c = document.createElement("canvas"); c.width = 2048; c.height = 192; const g = c.getContext("2d")!;
    const gr = g.createLinearGradient(0, 0, 0, 192); gr.addColorStop(0, "#E2C58E"); gr.addColorStop(1, "#D5B47A"); g.fillStyle = gr; g.fillRect(0, 0, 2048, 192);
    const R = rnd(4); for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(150,105,50,${0.05 + R() * 0.08})`; g.lineWidth = 1 + R() * 2; const y = R() * 192; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(600, y + (R() - 0.5) * 10, 1300, y + (R() - 0.5) * 10, 2048, y + (R() - 0.5) * 8); g.stroke(); }
    g.fillStyle = "#1B1712"; g.font = "bold 30px Georgia, 'Times New Roman'";
    const step = 2048 / 120; for (let i = 0; i <= 120; i++) { const x = 24 + i * step * 0.98, L = i % 10 === 0 ? 70 : i % 5 === 0 ? 48 : 28; g.fillRect(x, 0, 2.6, L); if (i % 10 === 0 && i < 120) g.fillText(String(i / 10), x + 6, 104); }
    g.font = "italic 26px Georgia"; g.fillText("Feet", 1880, 168);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16;
    return [new THREE.MeshStandardMaterial({ color: "#C9A46A", roughness: 0.6 }), new THREE.MeshStandardMaterial({ color: "#C9A46A", roughness: 0.6 }), new THREE.MeshStandardMaterial({ map: t, roughness: 0.55 }), new THREE.MeshStandardMaterial({ color: "#B8945C", roughness: 0.6 }), new THREE.MeshStandardMaterial({ color: "#C9A46A", roughness: 0.6 }), new THREE.MeshStandardMaterial({ color: "#C9A46A", roughness: 0.6 })];
  }, []);
  return <mesh material={m} position={[p[0], p[1] + 0.25, p[2]]} rotation={[0, ry, 0]} castShadow receiveShadow><boxGeometry args={[len, 0.5, 2.8]} /></mesh>;
};
// a rolled plan: nested open tubes of old paper (the spiral shows at the end) with a twine tie
export const Roll: React.FC<{ fibre: THREE.Texture; map: THREE.Texture; p: [number, number, number]; ry: number; len?: number; r?: number }> = ({ fibre, map, p, ry, len = 44, r = 2.3 }) => {
  const mats = useMemo(() => {
    const f = fibre.clone(); f.repeat.set(4, 1); f.needsUpdate = true;
    const m2 = map.clone(); m2.repeat.set(0.3, 0.2); m2.offset.set(0.05, 0.4); m2.wrapS = m2.wrapT = THREE.RepeatWrapping; m2.needsUpdate = true;
    return {
      outer: new THREE.MeshStandardMaterial({ map: m2, color: "#F2E3C2", bumpMap: f, bumpScale: 0.3, roughness: 0.9, side: THREE.DoubleSide }),
      inner: new THREE.MeshStandardMaterial({ color: "#C9AE7E", roughness: 0.95, side: THREE.DoubleSide }),
      twine: new THREE.MeshStandardMaterial({ color: "#8E7552", roughness: 1 }),
    };
  }, [fibre, map]);
  const rings = [1, 0.84, 0.69, 0.55, 0.42, 0.3];
  return (
    <group position={[p[0], p[1] + r, p[2]]} rotation={[0, ry, 0]}>
      <group rotation={[0, 0, Math.PI / 2]}>
        {rings.map((k, i) => <mesh key={i} material={i ? mats.inner : mats.outer} position={[-(1 - k) * r * 0.42, i * 0.12, 0]} castShadow receiveShadow><cylinderGeometry args={[r * k, r * k, len - i * 0.25, 48, 1, true]} /></mesh>)}
        {[-len * 0.22, len * 0.24].map((y) => <mesh key={y} material={mats.twine} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow><torusGeometry args={[r + 0.06, 0.09, 8, 48]} /></mesh>)}
      </group>
    </group>
  );
};

// ---------- the lamp: warm key from a cluster of spots (soft shadows), cool window fill, faint sky reflections ----------
export const LampLight: React.FC<{ ka: KalA; lamp: [number, number, number]; at: [number, number, number]; k?: number; exposure?: number; fill?: number; bg?: string; angle?: number }> = ({ ka, lamp, at, k = 1, exposure = 1, fill = 0.35, bg = "#6E6156", angle = 0.46 }) => {
  const { gl, scene } = useThree();
  useMemo(() => { gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.toneMapping = THREE.ACESFilmicToneMapping; }, [gl]);
  gl.toneMappingExposure = exposure;
  scene.environment = ka.sky; scene.environmentIntensity = 0.28; scene.background = new THREE.Color(bg);
  const spots = useMemo(() => [[0, 0, 0], [3.5, 0.5, -2.5], [-2.5, -0.5, 3]].map(() => {
    const s = new THREE.SpotLight("#FFE4C8", 0, 0, angle, 0.9, 0);
    s.castShadow = true; s.shadow.mapSize.set(2048, 2048); s.shadow.bias = -0.00025; s.shadow.normalBias = 0.02; s.shadow.camera.near = 5; s.shadow.camera.far = 400;
    return s;
  }), [angle]);
  const off = [[0, 0, 0], [3.5, 0.5, -2.5], [-2.5, -0.5, 3]];
  spots.forEach((s, i) => { s.intensity = 2.6 * k; s.position.set(lamp[0] + off[i][0], lamp[1] + off[i][1], lamp[2] + off[i][2]); s.target.position.set(...at); s.target.updateMatrixWorld(); });
  const win = useMemo(() => new THREE.DirectionalLight("#AFC2E2", 1), []);
  win.intensity = fill; win.position.set(at[0] + 80, at[1] + 70, at[2] + 120); win.target.position.set(...at); win.target.updateMatrixWorld();
  return (
    <>
      {spots.map((s, i) => <React.Fragment key={i}><primitive object={s} /><primitive object={s.target} /></React.Fragment>)}
      <primitive object={win} /><primitive object={win.target} />
      <hemisphereLight args={["#D6CCBE", "#3A2C20", 0.12 * k]} />
    </>
  );
};
