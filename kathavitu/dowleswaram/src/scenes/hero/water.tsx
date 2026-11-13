// Water helpers for the hero frame, kept here (copied from works/chute.tsx as of 2026-11-09, trimmed) so the hero
// does not change when the works frames retune theirs:
//  - Chute: a run of fast water with a width profile, chop racing downstream, flow streaks, white water gathering on
//    the crests and against the walls; dark opaque body so the white reads as foam on water.
//  - FoamSheet: lacy foam drifting on the river (thin bubbly arcs and dots), fading out from its centre.
//  - Matt: makes the shared glossy water meshes matt (low over the water their gloss reflects the whole sky).
// Pure functions of t.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { churnTexture } from "../../../../kaleshwaram/src/env";
import { streakTexture } from "../../../../kaleshwaram/src/water";
import { rnd } from "../../../../steel/src/kit";

type P3 = [number, number, number];

let linesTx: THREE.Texture | null = null;
function flowLines() {
  if (linesTx) return linesTx;
  const W = 256, H = 1024, c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d")!; g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
  const r = rnd(9);
  g.filter = "blur(1.2px)";
  for (let i = 0; i < 340; i++) {
    const x = r() * W, y = r() * H, len = 40 + r() * 260, w = 0.8 + r() * 3, a = 0.2 + r() * 0.7;
    for (const dy of [-H, 0, H]) { g.fillStyle = `rgba(255,255,255,${a})`; g.fillRect(x, y + dy, w, len); }
  }
  linesTx = new THREE.CanvasTexture(c); linesTx.wrapS = linesTx.wrapT = THREE.RepeatWrapping;
  return linesTx;
}

export const Chute: React.FC<{ pts: P3[]; widths: number[]; t: number; speed?: number; hump?: number; jump?: number; seed?: number; color?: string; stand?: number; tile?: number; foamK?: number }> = ({ pts, widths, t, speed = 9, hump = 0.9, jump = 0.55, seed = 1, color = "#5C6A58", stand: standK = 1, tile = 7, foamK = 1 }) => {
  const key = pts.map((q) => q.join()).join("|") + widths.join();
  const curve = useMemo(() => new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q)), false, "centripetal"), [key]);
  const length = useMemo(() => curve.getLength(), [curve]);
  const wAt = useMemo(() => {
    const d: number[] = [0]; for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]));
    const tot = d[d.length - 1];
    return (v: number) => { const x = v * tot; let i = 0; while (i < d.length - 2 && d[i + 1] < x) i++; const k = Math.min(1, Math.max(0, (x - d[i]) / (d[i + 1] - d[i] || 1))); const s = k * k * (3 - 2 * k); return widths[i] + (widths[i + 1] - widths[i]) * s; };
  }, [key]);
  const NX = 24, NZ = 120;
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry(), n = (NX + 1) * (NZ + 1), idx: number[] = [], uv: number[] = [];
    for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const v = j / NZ, u = i / NX; uv.push((u - 0.5) * wAt(v) / tile, (v * length) / tile); }
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a0 = j * (NX + 1) + i, b0 = a0 + 1, c0 = a0 + NX + 1, d0 = c0 + 1; idx.push(a0, b0, c0, b0, d0, c0); }
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(n * 4), 4)); g.setIndex(idx);
    return g;
  }, [curve, length, wAt, tile]);
  const P = geo.attributes.position as THREE.BufferAttribute, C = geo.attributes.color as THREE.BufferAttribute, up = new THREE.Vector3(0, 1, 0);
  const ss = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  for (let j = 0; j <= NZ; j++) {
    const v = j / NZ, c = curve.getPointAt(v), tan = curve.getTangentAt(v), side = new THREE.Vector3().crossVectors(tan, up).normalize(), hw = wAt(v) / 2, d = v * length;
    const env = hump * (0.25 + Math.exp(-Math.pow((v - jump) / 0.13, 2))) * (v < 0.08 ? v / 0.08 : 1) * (1 - 0.92 * Math.max(0, (v - jump) / (1 - jump)));
    const foamV = (0.25 + 0.75 * ss(jump * 0.35, jump * 0.9, v)) * (1 - ss(0.72, 0.95, v)), tongue = ss(0.0, jump * 0.8, v);
    for (let i = 0; i <= NX; i++) {
      const u = i / NX, x = (u * 2 - 1) * hw, e = Math.abs(u * 2 - 1), wall = Math.pow(e, 6) * (v < jump ? 1 : Math.max(0, 1 - (v - jump) / 0.12));
      const wx = x + 0.8 * Math.sin(d * 0.37 + seed), wd = d + 0.9 * Math.sin(x * 0.53 + seed * 2);
      const stand = standK * 0.42 * Math.sin(wd * 1.5 + wx * 1.05 + seed) + 0.42 * Math.sin(wd * 1.5 - wx * 1.05 + seed * 1.7) + standK * 0.18 * Math.sin(wd * 4.2 + 2 * Math.sin(wx * 1.3));
      const chop = 0.35 * Math.sin(d * 3.1 - t * speed * 0.8 + u * 9 + seed) + 0.3 * Math.sin(d * 6.3 - t * speed * 1.6 + u * 23) + 0.22 * Math.sin(u * 41 + d * 8.1 - t * 9) + 0.15 * Math.sin(d * 11.7 + u * 57 - t * 13);
      const h = env * (stand + chop) * (1 - 0.6 * wall) + env * 0.9 * wall;
      P.setXYZ(j * (NX + 1) + i, c.x + side.x * x, c.y + h, c.z + side.z * x);
      const crest = Math.max(0, stand + chop * 0.8 - 0.25);
      C.setXYZW(j * (NX + 1) + i, 1, 1, 1, Math.min(1, (Math.max(0, crest - 0.2) * 2.0 * tongue + wall * 0.9) * foamV * foamK));
    }
  }
  P.needsUpdate = true; C.needsUpdate = true; geo.computeVertexNormals();
  const { body, foam, lines } = useMemo(() => {
    const b = streakTexture().clone(); b.needsUpdate = true; b.repeat.set(1.6, 0.55);
    const a = churnTexture(); a.repeat.set(1.4, 0.9);
    const l = flowLines().clone(); l.needsUpdate = true; l.repeat.set(2.2, 0.5);
    return {
      body: new THREE.MeshStandardMaterial({ color, map: b, roughness: 0.42, metalness: 0, envMapIntensity: 0.35, side: THREE.DoubleSide }),
      foam: new THREE.MeshStandardMaterial({ color: "#F3F2EC", emissive: "#2E2C2A", alphaMap: a, vertexColors: true, roughness: 0.75, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
      lines: new THREE.MeshStandardMaterial({ color: "#FFFFFF", alphaMap: l, vertexColors: true, roughness: 0.6, transparent: true, opacity: 0.18, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }),
    };
  }, [color]);
  body.map!.offset.set(seed * 0.3, -(t * speed * 0.8) / tile);
  foam.alphaMap!.offset.set(seed * 0.17, -(t * speed * 0.9) / tile);
  lines.alphaMap!.offset.set(seed * 0.41, -(t * speed * 1.1) / tile * 0.5);
  return <>
    <mesh geometry={geo} material={body} />
    <mesh geometry={geo} material={foam} renderOrder={3} />
    <mesh geometry={geo} material={lines} renderOrder={4} />
  </>;
};

// lacy foam: thin bubbly arcs and scattered bubbles (drawn once)
let laceTx: HTMLCanvasElement | null = null;
function laceCanvas() {
  if (laceTx) return laceTx;
  const W = 512, c = document.createElement("canvas"); c.width = c.height = W;
  const g = c.getContext("2d")!; g.fillStyle = "#000"; g.fillRect(0, 0, W, W);
  const r = rnd(17); g.lineCap = "round";
  for (let i = 0; i < 420; i++) {
    const x = r() * W, y = r() * W, rx = 6 + r() * 30, ry = 10 + r() * 46, a0 = r() * 6.3, span = 1.5 + r() * 3;
    g.strokeStyle = `rgba(255,255,255,${0.35 + r() * 0.6})`; g.lineWidth = 0.8 + r() * 2.2;
    for (const dx of [-W, 0, W]) for (const dy of [-W, 0, W]) { g.beginPath(); g.ellipse(x + dx, y + dy, rx, ry, r() * 0.6 - 0.3, a0, a0 + span); g.stroke(); }
  }
  for (let i = 0; i < 1600; i++) { const x = r() * W, y = r() * W, rr = 0.6 + r() * 1.8; g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.6})`; g.beginPath(); g.arc(x, y, rr, 0, 6.3); g.fill(); }
  laceTx = c; return c;
}
let fadeTx: THREE.Texture | null = null;
function radialFade() {
  if (fadeTx) return fadeTx;
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!, gr = g.createRadialGradient(128, 128, 10, 128, 128, 128);
  gr.addColorStop(0, "#fff"); gr.addColorStop(0.45, "#bbb"); gr.addColorStop(1, "#000"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  fadeTx = new THREE.CanvasTexture(c); return fadeTx;
}
export const FoamSheet: React.FC<{ p: P3; w: number; d: number; t: number; speed?: number; opacity?: number; seed?: number; ry?: number }> = ({ p, w, d, t, speed = 2.5, opacity = 0.75, seed = 1, ry = 0 }) => {
  const mat = useMemo(() => {
    const a = new THREE.CanvasTexture(laceCanvas()); a.wrapS = a.wrapT = THREE.RepeatWrapping; a.anisotropy = 8; a.repeat.set(w / 12, d / 16);
    const m = new THREE.MeshStandardMaterial({ color: "#F2F1EC", emissive: "#3A3836", map: a, alphaMap: radialFade(), roughness: 0.8, transparent: true, opacity, depthWrite: false });
    m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace("#include <alphamap_fragment>", "#include <alphamap_fragment>\n diffuseColor.a *= sampledDiffuseColor.g;"); };
    m.customProgramCacheKey = () => "hero-lace";
    return m;
  }, [w, d, opacity]);
  mat.map!.offset.set(seed * 0.3, -(t * speed) / 10);
  return <mesh position={p} rotation={[-Math.PI / 2, 0, ry]} material={mat} renderOrder={2}><planeGeometry args={[w, d]} /></mesh>;
};

export const Matt: React.FC<{ children: React.ReactNode; env?: number; rough?: number }> = ({ children, env = 0.22, rough = 0.5 }) => {
  const g = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    g.current?.traverse((o) => { const mm = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if (mm && mm.isMeshStandardMaterial) { mm.envMapIntensity = Math.min(mm.envMapIntensity, env); mm.roughness = Math.max(mm.roughness, rough); } });
  });
  return <group ref={g}>{children}</group>;
};
