// Water that reads as water up close, built from meshes rather than dots:
//  - Pour: a solid sheet of water leaving a lip (pipe mouth, weir) and falling in a parabola - a glassy core with
//    flow streaks running along it, wrapped in a white aerated skin that breaks up as it falls;
//  - Rapids: a churning white-water surface (under a gate, down a chute) whose heaving surface is lit by the sun,
//    with foam texture racing along it and fading into the river;
//  - Splash: the boil where a sheet lands - a foam dome, foam spreading on the water, mist, a few droplets.
// Everything is a pure function of the clock t, so frames render the same every time.
import React, { useMemo } from "react";
import * as THREE from "three";
import { Sparks } from "../../steel/src/fx";
import { Plume } from "../../steel/src/life";
import { churnTexture } from "./env";

type P3 = [number, number, number];

// vertical flow streaks (tiles in both directions): long thin bright lines and clumps of white
let streakTx: THREE.Texture | null = null;
export function streakTexture() {
  if (streakTx) return streakTx;
  const W = 256, H = 1024, c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d")!; g.fillStyle = "#7a7a7a"; g.fillRect(0, 0, W, H);
  let s = 5; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  g.filter = "blur(1.5px)";
  for (let i = 0; i < 420; i++) {
    const x = r() * W, y = r() * H, len = 60 + r() * 380, w = 1 + r() * 4, a = 0.15 + r() * 0.6, v = r() < 0.75 ? 255 : 30;
    for (const dy of [-H, 0, H]) for (const dx of [-W, 0, W]) { g.fillStyle = `rgba(${v},${v},${v},${a})`; g.fillRect(x + dx, y + dy, w, len); }
  }
  g.filter = "blur(4px)";
  for (let i = 0; i < 90; i++) {
    const x = r() * W, y = r() * H, rx = 6 + r() * 18, ry = 20 + r() * 60;
    for (const dy of [-H, 0, H]) for (const dx of [-W, 0, W]) { g.fillStyle = `rgba(255,255,255,${0.25 + r() * 0.5})`; g.beginPath(); g.ellipse(x + dx, y + dy, rx, ry, 0, 0, 6.3); g.fill(); }
  }
  streakTx = new THREE.CanvasTexture(c); streakTx.wrapS = streakTx.wrapT = THREE.RepeatWrapping; streakTx.colorSpace = THREE.SRGBColorSpace;
  return streakTx;
}

// ---------- a falling sheet ----------
// p: centre of the water at the lip; dir: horizontal direction of flow (normalised here); v: speed leaving the lip
// (m/s); w, th: width and thickness at the lip; floor: the height where it lands. Returns the landing point too.
export function pourPath(p: P3, dir: [number, number], v: number, floor: number) {
  const L = Math.hypot(dir[0], dir[1]) || 1, dx = dir[0] / L, dz = dir[1] / L;
  const T = Math.sqrt(Math.max(0.01, (p[1] - floor) / 4.9));
  const at = (s: number): P3 => [p[0] + dx * v * s, p[1] - 4.9 * s * s, p[2] + dz * v * s];
  return { T, at, dx, dz, land: at(T) };
}
export const Pour: React.FC<{ p: P3; dir: [number, number]; v: number; w: number; th: number; floor: number; t: number; spread?: number; tint?: string; splash?: boolean; seed?: number }> = ({ p, dir, v, w, th, floor, t, spread = 1.3, tint = "#6F8A84", splash = true, seed = 1 }) => {
  const { geoCore, geoSkin, land, len } = useMemo(() => {
    const { T, at, dx, dz, land } = pourPath(p, dir, v, floor);
    const N = 48, R = 18, side = new THREE.Vector3(-dz, 0, dx);
    const mk = (grow: number) => {
      const pos: number[] = [], uv: number[] = [], idx: number[] = [];
      let arc = 0, prev = new THREE.Vector3(...at(0));
      for (let i = 0; i <= N; i++) {
        const s = (i / N) * T, c = new THREE.Vector3(...at(s));
        arc += c.distanceTo(prev); prev = c;
        const tan = new THREE.Vector3(dx * v, -9.8 * s, dz * v).normalize(), nrm = new THREE.Vector3().crossVectors(side, tan).normalize();
        const k = i / N, hw = (w / 2) * (1 + (spread - 1) * k) * grow, ht = (th / 2) * (1 - 0.45 * k) * grow;
        for (let j = 0; j <= R; j++) {
          const a = (j / R) * Math.PI * 2, q = c.clone().addScaledVector(side, Math.cos(a) * hw).addScaledVector(nrm, Math.sin(a) * ht);
          pos.push(q.x, q.y, q.z); uv.push(j / R, arc / 9);
        }
      }
      for (let i = 0; i < N; i++) for (let j = 0; j < R; j++) { const a0 = i * (R + 1) + j, b0 = a0 + R + 1; idx.push(a0, b0, a0 + 1, a0 + 1, b0, b0 + 1); }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
    };
    return { geoCore: mk(1), geoSkin: mk(1.12), land, len: T * v };
  }, [p.join(), dir.join(), v, w, th, floor, spread]);
  const { core, skin } = useMemo(() => {
    const a = streakTexture().clone(), b = streakTexture().clone(); a.needsUpdate = b.needsUpdate = true; b.repeat.set(1.6, 0.8);
    return {
      core: new THREE.MeshStandardMaterial({ color: tint, map: a, roughness: 0.1, metalness: 0, transparent: true, opacity: 0.93, side: THREE.DoubleSide, envMapIntensity: 1.0 }),
      skin: new THREE.MeshStandardMaterial({ color: "#F1F4F0", alphaMap: b, roughness: 0.8, transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide }),
    };
  }, [tint]);
  core.map!.offset.y = -t * v / 9 + seed * 0.37; skin.alphaMap!.offset.y = -t * v * 1.15 / 9 + seed * 0.61;
  void len;
  return <>
    <mesh geometry={geoCore} material={core} castShadow />
    <mesh geometry={geoSkin} material={skin} renderOrder={3} />
    {splash ? <Splash p={[land[0], floor, land[2]]} r={w * 0.6} t={t} seed={seed} mist={0.6} /> : null}
  </>;
};

// ---------- the boil where water lands ----------
export const Splash: React.FC<{ p: P3; r: number; t: number; seed?: number; mist?: number }> = ({ p, r, t, seed = 1, mist = 1 }) => {
  const { dome, disc } = useMemo(() => {
    const d1 = churnTexture(); d1.repeat.set(2, 1.4);
    const d2 = churnTexture(); d2.repeat.set(2.5, 2.5);
    const g = document.createElement("canvas"); g.width = g.height = 256; const cx = g.getContext("2d")!, gr = cx.createRadialGradient(128, 128, 20, 128, 128, 128);
    gr.addColorStop(0, "#fff"); gr.addColorStop(0.5, "#aaa"); gr.addColorStop(1, "#000"); cx.fillStyle = gr; cx.fillRect(0, 0, 256, 256);
    void d2;
    return {
      dome: new THREE.MeshStandardMaterial({ color: "#EEF1EC", alphaMap: d1, roughness: 0.9, transparent: true, opacity: 0.6, depthWrite: false }),
      disc: new THREE.MeshStandardMaterial({ color: "#E9EDE9", alphaMap: new THREE.CanvasTexture(g), map: d2, roughness: 0.95, transparent: true, opacity: 0.4, depthWrite: false }),
    };
  }, []);
  dome.alphaMap!.offset.set(t * 0.07 + seed, -t * 0.35); disc.map!.offset.set(-t * 0.02, t * 0.05 + seed * 0.3);
  const pulse = 1 + 0.06 * Math.sin(t * 7 + seed) + 0.04 * Math.sin(t * 11.3 + seed * 2);
  return <>
    <mesh position={p} scale={[r, r * 0.42 * pulse, r]}><sphereGeometry args={[1, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2]} /><primitive object={dome} attach="material" /></mesh>
    <mesh position={[p[0], p[1] + 0.06, p[2]]} rotation={[-Math.PI / 2, 0, 0]} scale={[r * 2.6, r * 2.6, 1]} material={disc} renderOrder={2}><circleGeometry args={[1, 40]} /></mesh>
    {mist > 0 ? <Plume p={[p[0], p[1] + r * 0.3, p[2]]} t={t + seed} n={50} rise={r * 1.4} spread={r * 1.6} size={r * 0.7} life={2.4} wind={[0.6, 0, 2.5]} color="#FFFFFF" opacity={0.2 * mist} seed={seed + 40} /> : null}
    <Sparks p={[p[0], p[1] + r * 0.25, p[2]]} dir={[0, 1, 0.25]} t={t + seed * 0.3} n={500} speed={4.5} spread={0.9} life={0.9} size={0.09} seed={seed + 7} color="#F4F8F6" />
  </>;
};

// ---------- churning white water along a path (under a gate, down a chute) ----------
// pts: centre line (at the water surface) from upstream to downstream; w0, w1: width at its ends; hump: how high the
// white water heaves near the start; speed: how fast the foam runs (m/s).
export const Rapids: React.FC<{ pts: P3[]; w0: number; w1: number; t: number; hump?: number; speed?: number; seed?: number; fade?: number }> = ({ pts, w0, w1, t, hump = 1.4, speed = 9, seed = 1, fade = 0.55 }) => {
  const curve = useMemo(() => new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), [pts.map((q) => q.join()).join("|")]);
  const NX = 18, NZ = 70, length = useMemo(() => curve.getLength(), [curve]);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry(), pos = new Float32Array((NX + 1) * (NZ + 1) * 3), uv: number[] = [], col: number[] = [], idx: number[] = [];
    for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
      const u = i / NX, v = j / NZ; uv.push(u * (w0 + (w1 - w0) * v) / 14, (v * length) / 14);
      const edge = Math.min(1, Math.min(u, 1 - u) / 0.22), a = edge * (v < fade ? 1 : Math.max(0, 1 - (v - fade) / (1 - fade)));
      col.push(1, 1, 1, a);
    }
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a0 = j * (NX + 1) + i, b0 = a0 + 1, c0 = a0 + NX + 1, d0 = c0 + 1; idx.push(a0, c0, b0, b0, c0, d0); }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 4)); g.setIndex(idx);
    return g;
  }, [curve, w0, w1, length, fade]);
  // the heaving surface this frame
  const P = geo.attributes.position as THREE.BufferAttribute, up = new THREE.Vector3(0, 1, 0);
  for (let j = 0; j <= NZ; j++) {
    const v = j / NZ, c = curve.getPointAt(v), tan = curve.getTangentAt(v), side = new THREE.Vector3().crossVectors(tan, up).normalize(), hw = (w0 + (w1 - w0) * v) / 2, d = v * length;
    const env = hump * (0.35 + 0.65 * Math.exp(-Math.pow((d - 7) / 9, 2))) * (1 - 0.7 * v);
    for (let i = 0; i <= NX; i++) {
      const u = i / NX, x = (u * 2 - 1) * hw, crown = 1 - Math.pow(u * 2 - 1, 2);
      const wave = Math.sin(d * 0.9 - t * speed * 0.9 + seed + u * 5) * 0.5 + Math.sin(d * 2.3 - t * speed * 2.1 + u * 13 + seed * 2) * 0.28 + Math.sin(u * 21 + d * 1.6 - t * 6.5 + seed) * 0.22;
      P.setXYZ(j * (NX + 1) + i, c.x + side.x * x, c.y + env * crown * (0.75 + 0.35 * wave), c.z + side.z * x);
    }
  }
  P.needsUpdate = true; geo.computeVertexNormals();
  const { white, under } = useMemo(() => {
    const a = churnTexture(); a.repeat.set(1, 1);
    return {
      white: new THREE.MeshStandardMaterial({ color: "#EEF1EC", alphaMap: a, vertexColors: true, roughness: 0.7, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide }),
      under: new THREE.MeshStandardMaterial({ color: "#6E7F74", vertexColors: true, roughness: 0.16, metalness: 0, transparent: true, opacity: 0.92, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 0.8 }),
    };
  }, []);
  white.alphaMap!.offset.set(seed * 0.17, -(t * speed) / 14);
  return <>
    <mesh geometry={geo} material={under} renderOrder={2} receiveShadow />
    <mesh geometry={geo} material={white} renderOrder={3} position={[0, 0.08, 0]} receiveShadow />
  </>;
};
