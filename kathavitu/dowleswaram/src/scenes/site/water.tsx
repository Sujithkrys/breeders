// Copied from works/chute.tsx (2026-11-09) for the site shots, with a foam colour (dirty tan foam on the brown flood)
// and FlowRibbon (current lines along a curve, for the river turned along the bund).
// The river forced through the last gap: a chute of fast water with a width profile (held between the masonry ends,
// spreading below them), standing waves fixed in space, chop racing downstream, flow lines stretched along the
// current and white water that gathers on the wave crests and against the walls. The body of the water is opaque and
// dark (green-brown river), so the white reads as foam on water, not as snow. Pure function of t.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { churnTexture } from "../../../../kaleshwaram/src/env";
import { streakTexture } from "../../../../kaleshwaram/src/water";
import { P3 } from "../works/common";

let linesTx: THREE.Texture | null = null;
function flowLines() {
  if (linesTx) return linesTx;
  const W = 256, H = 1024, c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d")!; g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
  let s = 9; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  g.filter = "blur(1.2px)";
  for (let i = 0; i < 340; i++) {
    const x = r() * W, y = r() * H, len = 40 + r() * 260, w = 0.8 + r() * 3, a = 0.2 + r() * 0.7;
    for (const dy of [-H, 0, H]) { g.fillStyle = `rgba(255,255,255,${a})`; g.fillRect(x, y + dy, w, len); }
  }
  linesTx = new THREE.CanvasTexture(c); linesTx.wrapS = linesTx.wrapT = THREE.RepeatWrapping;
  return linesTx;
}
let bodyTx: THREE.Texture | null = null;
function bodyTexture() {
  if (bodyTx) return bodyTx;
  const W = 256, H = 512, c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d")!; g.fillStyle = "#7a7a7a"; g.fillRect(0, 0, W, H);
  let s = 3; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  g.filter = "blur(3px)";
  for (let i = 0; i < 260; i++) { const x = r() * W, y = r() * H, v = r() < 0.4 ? 170 + r() * 60 : 40 + r() * 40; for (const dy of [-H, 0, H]) { g.fillStyle = `rgba(${v},${v},${v},${0.2 + r() * 0.3})`; g.beginPath(); g.ellipse(x, y + dy, 3 + r() * 10, 6 + r() * 20, 0, 0, 6.3); g.fill(); } }
  bodyTx = new THREE.CanvasTexture(c); bodyTx.wrapS = bodyTx.wrapT = THREE.RepeatWrapping; bodyTx.colorSpace = THREE.SRGBColorSpace;
  return bodyTx;
}

// pts: centre line at the water surface (upstream -> downstream); widths: full width at each point; hump: height of
// the standing waves; jump: 0..1 position along the path of the roughest water (the hydraulic jump below the drop)
export const Chute: React.FC<{ pts: P3[]; widths: number[]; t: number; speed?: number; hump?: number; jump?: number; seed?: number; color?: string; stand?: number; streaks?: boolean; vee?: number; gloss?: number; glassy?: boolean; ridges?: boolean; foamColor?: string; foamK?: number }> = ({ foamColor = "#F3F2EC", foamK = 1, pts, widths, t, speed = 9, hump = 0.9, jump = 0.55, seed = 1, color = "#5E6E70", stand: standK = 1, streaks = false, vee = 0, gloss = 0, glassy = false, ridges = false }) => {
  const key = pts.map((q) => q.join()).join("|") + widths.join();
  const curve = useMemo(() => new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q)), false, "centripetal"), [key]);
  const length = useMemo(() => curve.getLength(), [curve]);
  // cumulative distance of each control point, to interpolate the widths along the arc
  const wAt = useMemo(() => {
    const d: number[] = [0]; for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]));
    const tot = d[d.length - 1];
    return (v: number) => { const x = v * tot; let i = 0; while (i < d.length - 2 && d[i + 1] < x) i++; const k = Math.min(1, Math.max(0, (x - d[i]) / (d[i + 1] - d[i] || 1))); const s = k * k * (3 - 2 * k); return widths[i] + (widths[i + 1] - widths[i]) * s; };
  }, [key]);
  const NX = 56, NZ = ridges ? 420 : 260;
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry(), n = (NX + 1) * (NZ + 1), idx: number[] = [], uv: number[] = [];
    for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const v = j / NZ, u = i / NX; uv.push((u - 0.5) * wAt(v) / 7, (v * length) / 7); }
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a0 = j * (NX + 1) + i, b0 = a0 + 1, c0 = a0 + NX + 1, d0 = c0 + 1; idx.push(a0, b0, c0, b0, d0, c0); }
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(n * 4), 4)); g.setIndex(idx);
    return g;
  }, [curve, length, wAt]);
  const P = geo.attributes.position as THREE.BufferAttribute, C = geo.attributes.color as THREE.BufferAttribute, up = new THREE.Vector3(0, 1, 0);
  for (let j = 0; j <= NZ; j++) {
    const v = j / NZ, c = curve.getPointAt(v), tan = curve.getTangentAt(v), side = new THREE.Vector3().crossVectors(tan, up).normalize(), hw = wAt(v) / 2, d = v * length;
    const env = hump * (0.25 + Math.exp(-Math.pow((v - jump) / 0.13, 2))) * (v < 0.08 ? v / 0.08 : 1) * (1 - 0.92 * Math.max(0, (v - jump) / (1 - jump)));
    const ss = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
    const foamV = (0.25 + 0.75 * ss(jump * 0.35, jump * 0.9, v)) * (1 - ss(0.72, 0.95, v)), tongue = ss(0.0, jump * 0.8, v);
    for (let i = 0; i <= NX; i++) {
      const u = i / NX, x = (u * 2 - 1) * hw, e = Math.abs(u * 2 - 1), wall = Math.pow(e, 6) * (v < jump ? 1 : Math.max(0, 1 - (v - jump) / 0.12));
      // cross waves (the diamond pattern of fast water through a gap) broken up by a slower warp, plus fine ripples
      const wx = x + 0.8 * Math.sin(d * 0.37 + seed), wd = d + 0.9 * Math.sin(x * 0.53 + seed * 2);
      const stand = standK * 0.42 * Math.sin(wd * 1.5 + wx * 1.05 + seed) + 0.42 * Math.sin(wd * 1.5 - wx * 1.05 + seed * 1.7) + standK * 0.18 * Math.sin(wd * 4.2 + 2 * Math.sin(wx * 1.3));
      const chop = 0.35 * Math.sin(d * 3.1 - t * speed * 0.8 + u * 9 + seed) + 0.3 * Math.sin(d * 6.3 - t * speed * 1.6 + u * 23) + 0.22 * Math.sin(u * 41 + d * 8.1 - t * 9) + 0.15 * Math.sin(d * 11.7 + u * 57 - t * 13);
      let h = env * (stand + chop) * (1 - 0.6 * wall) + env * 0.9 * wall;
      // below the drop: a train of sharp standing-wave ridges across the flow (slightly bowed, broken along their
      // length), dark troughs between; their crests carry thin bright lines of foam
      const dj = d - jump * length, rk = ridges && dj > -0.5 ? Math.exp(-Math.max(0, dj) / 5) * ss(-0.5, 0.6, dj) : 0;
      const rw = Math.sin((dj - 0.35 * x * x / Math.max(1, hw)) * 2.4 + 0.7 * Math.sin(u * 7 + seed) + seed);
      const rCrest = Math.pow(Math.max(0, rw), 10), rLine = ss(0.86, 0.985, rw) * ss(0.0, 0.6, Math.sin(u * 13 + dj * 1.3 + seed * 3) + 0.4 * Math.sin(u * 37 - dj * 2.1));
      h += rk * (0.32 * rCrest - 0.08 * Math.max(0, -rw)) * (1 - 0.6 * e * e);
      const droop = (v > jump ? 0.45 * Math.pow(e, 3) * ss(jump, jump + 0.12, v) : 0) + vee * (1 - e * e) * ss(0.05, 0.3, v) * (1 - ss(jump * 0.8, jump, v));   // edges slip under the tailwater; the tongue sags in a V
      P.setXYZ(j * (NX + 1) + i, c.x + side.x * x, c.y + h - droop, c.z + side.z * x);
      const crest = Math.max(0, stand + chop * 0.8 - 0.25), edgeFade = v > jump ? 1 - Math.pow(e, 1.5) * Math.min(1, (v - jump) / 0.08) : 1;
      const brk = glassy ? ss(jump * 0.85, jump, v) : tongue;   // a glassy tongue keeps foam only at its walls until it breaks
      if (ridges) {
        // lace streaks everywhere below the break, sparse broken patches, the ridge crest lines; wall foam only on
        // the bank side (the right wall stays clean)
        const wallL = u < 0.5 ? wall * 0.45 : 0, patch = Math.max(0, crest - 0.55) * 1.4;
        C.setXYZW(j * (NX + 1) + i, 1, 1, 1, Math.min(1, ((0.55 + patch) * brk + rLine * rk * 1.6 * (u > 0.04 && u < 0.96 ? 1 : 0) + wallL) * edgeFade * (1 - ss(0.8, 0.98, v))));
      } else C.setXYZW(j * (NX + 1) + i, 1, 1, 1, Math.min(1, ((Math.max(0, crest - 0.1) * 2.4 + 0.12) * brk + wall * 1.1) * foamV * edgeFade));
    }
  }
  P.needsUpdate = true; C.needsUpdate = true; geo.computeVertexNormals();
  const { body, foam, lines } = useMemo(() => {
    const b = (streaks ? streakTexture() : bodyTexture()).clone(); b.needsUpdate = true; b.repeat.set(streaks ? 1.6 : 1, streaks ? 0.55 : 1);
    let a: THREE.Texture;
    if (ridges) { a = new THREE.CanvasTexture(laceCanvas()); a.wrapS = a.wrapT = THREE.RepeatWrapping; a.anisotropy = 8; a.repeat.set(2.6, 0.9); }
    else { a = churnTexture(); a.repeat.set(1.4, 0.9); }
    const l = flowLines().clone(); l.needsUpdate = true; l.repeat.set(2.2, 0.5);
    return {
      body: new THREE.MeshStandardMaterial({ color, map: b, roughness: 0.42 - 0.25 * gloss, metalness: 0, envMapIntensity: 0.35 + 0.4 * gloss, side: THREE.DoubleSide }),
      foam: new THREE.MeshStandardMaterial({ color: foamColor, emissive: new THREE.Color(foamColor).multiplyScalar(0.3), alphaMap: a, vertexColors: true, roughness: 0.75, transparent: true, opacity: foamK, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
      lines: new THREE.MeshStandardMaterial({ color: "#FFFFFF", alphaMap: l, vertexColors: true, roughness: 0.6, transparent: true, opacity: 0.45, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }),
    };
  }, [color, streaks, gloss, ridges, foamColor, foamK]);
  body.map!.offset.set(seed * 0.3, -(t * speed * 0.8) / 7);
  foam.alphaMap!.offset.set(seed * 0.17, -(t * speed * 0.9) / 7);
  lines.alphaMap!.offset.set(seed * 0.41, -(t * speed * 1.1) / 7 * 0.5);
  return <>
    <mesh geometry={geo} material={body} />
    <mesh geometry={geo} material={foam} renderOrder={3} />
    <mesh geometry={geo} material={lines} renderOrder={4} />
  </>;
};

// drifting foam on the tailwater below the gap: churned patches fading out from the centre (hides where the chute
// slips under the river), sliding downstream with t
let fadeTx: THREE.Texture | null = null;
function radialFade() {
  if (fadeTx) return fadeTx;
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!, gr = g.createRadialGradient(128, 128, 10, 128, 128, 128);
  gr.addColorStop(0, "#fff"); gr.addColorStop(0.45, "#bbb"); gr.addColorStop(1, "#000"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  fadeTx = new THREE.CanvasTexture(c); return fadeTx;
}
// foam lace: the crisp net of thin foam lines and flecks that drifts on fast river water below rapids (drawn once)
let laceTx: HTMLCanvasElement | null = null;
function laceCanvas() {
  if (laceTx) return laceTx;
  const W = 512, c = document.createElement("canvas"); c.width = c.height = W; const g = c.getContext("2d")!;
  g.fillStyle = "#000"; g.fillRect(0, 0, W, W);
  let s = 21; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  g.lineCap = "round";
  for (let i = 0; i < 1100; i++) {
    const x = r() * W, y = r() * W, rx = 3 + r() * 10, ry = 6 + r() * 22, a0 = r() * 6.3, span = 1.2 + r() * 2.6;
    g.strokeStyle = `rgba(255,255,255,${0.3 + r() * 0.55})`; g.lineWidth = 0.6 + r() * 1.4;
    for (const dx of [-W, 0, W]) for (const dy of [-W, 0, W]) { g.beginPath(); g.ellipse(x + dx, y + dy, rx, ry, r() * 0.6 - 0.3, a0, a0 + span); g.stroke(); }
  }
  for (let i = 0; i < 1600; i++) { const x = r() * W, y = r() * W, rr = 0.6 + r() * 1.8; g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.6})`; g.beginPath(); g.arc(x, y, rr, 0, 6.3); g.fill(); }
  laceTx = c; return c;
}
export const FoamSheet: React.FC<{ p: P3; w: number; d: number; t: number; speed?: number; opacity?: number; seed?: number; color?: string; ry?: number }> = ({ p, w, d, t, speed = 2.5, opacity = 0.75, seed = 1, color = "#F2F1EC", ry = 0 }) => {
  const mat = useMemo(() => {
    const a = new THREE.CanvasTexture(laceCanvas()); a.wrapS = a.wrapT = THREE.RepeatWrapping; a.anisotropy = 8; a.repeat.set(w / 1.6, d / 2.6);
    const m = new THREE.MeshStandardMaterial({ color, emissive: new THREE.Color(color).multiplyScalar(0.22), map: a, alphaMap: radialFade(), roughness: 0.8, transparent: true, opacity, depthWrite: false });
    m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace("#include <alphamap_fragment>", "#include <alphamap_fragment>\n diffuseColor.a *= sampledDiffuseColor.g;"); };
    return m;
  }, [w, d, opacity, color]);
  mat.map!.offset.set(seed * 0.3, -(t * speed) / 2.6);
  return <mesh position={p} rotation={[-Math.PI / 2, 0, ry]} material={mat} renderOrder={2}><planeGeometry args={[w, d]} /></mesh>;
};

// wraps the shared kaleshwaram water meshes and makes their water body matt (they are tuned for higher views; seen
// low across the water, their glossy layers reflect the whole sky and read as a white sheet)
export const Matt: React.FC<{ children: React.ReactNode; env?: number; rough?: number }> = ({ children, env = 0.22, rough = 0.5 }) => {
  const g = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    g.current?.traverse((o) => { const mm = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if (mm && mm.isMeshStandardMaterial) { mm.envMapIntensity = Math.min(mm.envMapIntensity, env); mm.roughness = Math.max(mm.roughness, rough); const ph = mm as THREE.MeshPhysicalMaterial; if (ph.isMeshPhysicalMaterial) { ph.clearcoat = Math.min(ph.clearcoat, 0.08); ph.specularIntensity = Math.min(ph.specularIntensity, 0.25); } } });
  });
  return <group ref={g}>{children}</group>;
};

// current along a curve: a ribbon just over the water with stretched flow lines and lace foam drifting along it,
// fading out at its edges (pts: [x, z] centre line; y: water level; w: width). Pure function of t.
export const FlowRibbon: React.FC<{ pts: [number, number][]; y: number; w: number; t: number; speed?: number; lines?: number; lace?: number; seed?: number; edgeL?: number; edgeR?: number; color?: string }> = ({ pts, y, w, t, speed = 1.5, lines = 0.5, lace = 0.45, seed = 1, edgeL = 1, edgeR = 1, color = "#F2F0E8" }) => {
  const key = pts.map((p) => p.join()).join("|");
  const geo = useMemo(() => {
    const c = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, y, z)), false, "centripetal"), L = c.getLength(), NZ = Math.ceil(L / 0.6), NX = 14;
    const pos: number[] = [], uv: number[] = [], col: number[] = [], idx: number[] = [], up = new THREE.Vector3(0, 1, 0);
    for (let j = 0; j <= NZ; j++) {
      const v = j / NZ, p = c.getPointAt(v), tan = c.getTangentAt(v), side = new THREE.Vector3().crossVectors(tan, up).normalize();
      for (let i = 0; i <= NX; i++) {
        const u = i / NX, x = (u - 0.5) * w; pos.push(p.x + side.x * x, y, p.z + side.z * x); uv.push(x / 5, (v * L) / 5);
        const e = u < 0.5 ? (1 - u * 2) : (u * 2 - 1), fade = Math.pow(1 - e, u < 0.5 ? 1.2 / edgeL : 1.2 / edgeR) * Math.min(1, v * 8, (1 - v) * 8);
        col.push(1, 1, 1, fade);
      }
    }
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 4)); g.setIndex(idx); g.computeVertexNormals();
    return g;
  }, [key, y, w, edgeL, edgeR]);
  const { ml, mf } = useMemo(() => {
    const l = flowLines().clone(); l.needsUpdate = true; l.repeat.set(1.4, 0.35);
    const f = new THREE.CanvasTexture(laceCanvas()); f.wrapS = f.wrapT = THREE.RepeatWrapping; f.anisotropy = 8; f.repeat.set(1.2, 1.0);
    return {
      ml: new THREE.MeshStandardMaterial({ color, alphaMap: l, vertexColors: true, roughness: 0.6, transparent: true, opacity: lines, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }),
      mf: new THREE.MeshStandardMaterial({ color, emissive: new THREE.Color(color).multiplyScalar(0.2), alphaMap: f, vertexColors: true, roughness: 0.8, transparent: true, opacity: lace, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    };
  }, [lines, lace, color]);
  ml.alphaMap!.offset.set(seed * 0.31, -(t * speed * 1.2) / 5 * 0.35); mf.alphaMap!.offset.set(seed * 0.17, -(t * speed) / 5);
  return <><mesh geometry={geo} material={mf} renderOrder={3} /><mesh geometry={geo} material={ml} renderOrder={4} /></>;
};

// ---------- Torrent: an opaque river surface over a grid (flow toward +z) ----------
// y = prof(x, z) + amp(x, z) * waves; waves are four drifting chop trains crossed with a slow standing swell, crests
// sharpened. Crests are lit lighter, troughs darker (vertex colour); a second layer of churned foam (tan on brown
// flood water) gathers where foam(x, z) says and breaks up on the crests. Normal-map ripples scroll with the flow.
// Pure function of t. Not a mirror: rough, low environment reflection.
const ssT = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
function breakupFoam(m: THREE.MeshStandardMaterial, lo: number, hi: number) {
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace("#include <alphamap_fragment>", `
      #ifdef USE_ALPHAMAP
        float amv = texture2D( alphaMap, vAlphaMapUv ).g;
        float vk = vColor.a;
        diffuseColor.a = opacity * smoothstep(${lo.toFixed(3)} + 0.35 * (1.0 - vk), ${hi.toFixed(3)} + 0.25 * (1.0 - vk), amv) * min(1.0, vk * 1.5);
      #endif`);
  };
  m.customProgramCacheKey = () => `torrent-foam-${lo}-${hi}`;
  return m;
}
export const Torrent: React.FC<{ normals: THREE.Texture; x0: number; x1: number; z0: number; z1: number; nx: number; nz: number; prof: (x: number, z: number) => number; amp: (x: number, z: number) => number; foam: (x: number, z: number) => number; t: number; speed?: number; scale?: number; color?: string; foamColor?: string; seed?: number; rough?: number; env?: number; sharp?: number; shade?: number; foamK?: number }> = ({ shade = 1, foamK = 1, normals, x0, x1, z0, z1, nx, nz, prof, amp, foam, t, speed = 4, scale = 1, color = "#7A5C3C", foamColor = "#D8C8AC", seed = 1, rough = 0.5, env = 0.3, sharp = 0.75 }) => {
  const { geo, pos, col } = useMemo(() => {
    const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
    const uv = g.attributes.uv as THREE.BufferAttribute, p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 4, -p.getZ(i) / 4);
    const c = new THREE.BufferAttribute(new Float32Array(p.count * 4), 4); g.setAttribute("color", c);
    return { geo: g, pos: p, col: c };
  }, [x0, x1, z0, z1, nx, nz]);
  const v = speed, k = 1 / scale;
  for (let i = 0; i < pos.count; i++) {
    const x0_ = pos.getX(i), z0_ = pos.getZ(i), A = amp(x0_, z0_);
    // warp the domain so the wave trains never line up into a grid
    const x = x0_ + 1.1 * scale * Math.sin((0.31 * z0_ + 0.17 * x0_) * k + seed), z = z0_ + 0.9 * scale * Math.sin((0.27 * x0_ - 0.23 * z0_) * k + seed * 1.7);
    const s1 = Math.sin((0.55 * x + 1.05 * (z - v * t)) * k + seed), s2 = Math.sin((-0.8 * x + 1.4 * (z - 1.15 * v * t)) * k + seed * 2.1);
    const s3 = Math.sin((1.9 * x + 2.6 * (z - 1.3 * v * t)) * k + seed * 3.7), s4 = Math.sin((-2.7 * x + 3.9 * (z - 1.5 * v * t)) * k + seed * 1.3);
    const s5 = Math.sin((4.3 * x + 5.9 * (z - 1.6 * v * t)) * k + seed * 0.7) * Math.sin((-3.1 * x + 6.7 * z) * k * 0.5 + t * 2.3);
    const st = Math.sin((0.35 * x + 0.9 * z) * k + 1.7 * Math.sin(0.21 * x * k + seed));
    let w = 0.32 * s1 + 0.26 * s2 + 0.18 * s3 + 0.12 * s4 + 0.1 * s5 + 0.26 * st;
    w = Math.sign(w) * Math.pow(Math.abs(w), sharp) - 0.12;
    pos.setY(i, prof(x, z) + A * w);
    const f = foam(x, z), crest = ssT(0.15, 0.75, w);
    col.setXYZW(i, 0.85 + 0.3 * shade * w, 0.85 + 0.28 * shade * w, 0.85 + 0.24 * shade * w, Math.min(1, foamK * f * (0.55 + 0.7 * crest)));
  }
  pos.needsUpdate = true; col.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
  const { body, white, streak, n1 } = useMemo(() => {
    const n1 = normals.clone(); n1.wrapS = n1.wrapT = THREE.RepeatWrapping; n1.repeat.set(1.6 * k, 1.6 * k); n1.needsUpdate = true;
    const a = churnTexture(); a.repeat.set(2.6 * k, 1.6 * k);
    const ln = new THREE.CanvasTexture(laceCanvas()); ln.wrapS = ln.wrapT = THREE.RepeatWrapping; ln.anisotropy = 8; ln.repeat.set(2.2 * k, 1.1 * k);
    return {
      n1,
      body: new THREE.MeshStandardMaterial({ color, vertexColors: true, normalMap: n1, normalScale: new THREE.Vector2(0.9, 0.9), roughness: rough, metalness: 0, envMapIntensity: env }),
      white: breakupFoam(new THREE.MeshStandardMaterial({ color: foamColor, emissive: new THREE.Color(foamColor).multiplyScalar(0.12), alphaMap: a, vertexColors: true, roughness: 0.85, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), 0.4, 0.72),
      streak: new THREE.MeshStandardMaterial({ color: foamColor, alphaMap: ln, vertexColors: true, roughness: 0.8, transparent: true, opacity: 0.7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }),
    };
  }, [normals, color, foamColor, rough, env, k]);
  n1.offset.set(seed * 0.13, (t * v * 0.9) / 4 * 1.6 * k); white.alphaMap!.offset.set(seed * 0.29, (t * v * 0.8) / 4 * 1.6 * k); streak.alphaMap!.offset.set(seed * 0.41, (t * v * 0.85) / 4 * 1.1 * k);
  return <><mesh geometry={geo} material={body} receiveShadow /><mesh geometry={geo} material={white} renderOrder={3} /><mesh geometry={geo} material={streak} renderOrder={4} /></>;
};
