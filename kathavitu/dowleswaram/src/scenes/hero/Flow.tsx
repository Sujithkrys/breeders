// Water over the finished anicut (as in the Maddur photo, ref 04), built as meshes that follow the masonry:
//  - Sheet: the river held at crest level slides over the broad crest, pours over its edge in a smooth curve, and
//    runs down the long concave slope as ROWS OF STANDING WAVES (ridges parallel to the crest, gently wavering along
//    it, white on their crests); one ribbon along x following the section, two layers (water body, aeration).
//  - ToeFoam: the wide white tail below the toe, over the rough-stone apron, breaking into streaks as it runs out.
//  - Spray / Mist: droplets thrown up at the toe glinting in the low sun, and a low warm mist.
// Every value is a pure function of t.
import React, { useMemo } from "react";
import * as THREE from "three";
import { churnTexture } from "../../../../kaleshwaram/src/env";
import { streakTexture } from "../../../../kaleshwaram/src/water";
import { Sparks } from "../../../../steel/src/fx";
import { Plume } from "../../../../steel/src/life";
import { CREST_END, CREST_Y, POND, TAIL, TOE_Y, TOE_Z, slopeY } from "./layout";

const ss = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

// the water surface across the section (z, y): pond -> broad crest -> the curve over the edge -> down the slope -> tail
export function sheetProfile() {
  const pts: [number, number][] = [[-1.2, POND], [0, POND - 0.02], [2.5, CREST_Y + 0.4], [CREST_END - 0.9, CREST_Y + 0.33], [CREST_END - 0.1, CREST_Y + 0.27]];
  for (let z = CREST_END + 0.35; z < TOE_Z - 0.1; z += 0.4) { const k = (z - CREST_END) / (TOE_Z - CREST_END); pts.push([z, slopeY(z) + 0.24 - 0.11 * k]); }
  pts.push([TOE_Z + 0.4, TOE_Y + 0.08], [TOE_Z + 1.1, TAIL + 0.12], [TOE_Z + 2.0, TAIL - 0.3]);
  const curve = new THREE.CatmullRomCurve3(pts.map(([z, y]) => new THREE.Vector3(0, y, z)), false, "centripetal", 0.5);
  const n = Math.ceil(curve.getLength() / 0.1), out: { z: number; y: number; s: number }[] = [];
  for (let i = 0; i <= n; i++) { const p = curve.getPointAt(i / n); out.push({ z: p.z, y: p.y, s: (i / n) * curve.getLength() }); }
  return out;
}
export const LAND_Z = TOE_Z + 0.7;
const LAMBDA = 0.72;  // spacing of the standing-wave rows down the slope (fine corduroy, as in ref 04)

export const Sheet: React.FC<{ x0: number; x1: number; dx: number; t: number; live?: boolean; seed?: number }> = ({ x0, x1, dx, t, live = true, seed = 1 }) => {
  const prof = useMemo(() => sheetProfile(), []);
  const NX = Math.max(1, Math.round((x1 - x0) / dx)), NP = prof.length;
  const sC = useMemo(() => prof.find((p) => p.z > CREST_END + 0.6)?.s ?? 0, [prof]);
  // the surface and the white on the wave crests at time t
  const fill = (pos: THREE.BufferAttribute, cf: THREE.BufferAttribute, tt: number) => {
    for (let i = 0; i <= NX; i++) {
      const x = x0 + (i / NX) * (x1 - x0), wob = 2.2 * Math.sin(x * 0.07 + seed) + 1.1 * Math.sin(x * 0.23 + 1.7) + 0.6 * Math.sin(x * 0.9 + seed * 2) + 0.25 * Math.sin(x * 2.3 + seed), pulse = 0.25 * Math.sin(tt * 1.7 + x * 0.05);
      for (let j = 0; j < NP; j++) {
        const p = prof[j], k = i * NP + j, zS = ss(CREST_END + 0.5, CREST_END + 1.6, p.z) * (1 - ss(TOE_Z - 1.0, TOE_Z + 0.3, p.z));
        const ph = (2 * Math.PI * (p.s - sC)) / LAMBDA + wob - pulse, sn = Math.sin(ph);
        const ridge = sn > 0 ? Math.pow(sn, 1.6) : sn * 0.55;
        const chop = 0.012 * Math.sin(x * 3.7 + p.s * 5.3 - tt * 8 + seed) + 0.008 * Math.sin(x * 7.1 - p.s * 2.9 - tt * 11);
        pos.setY(k, p.y + 0.004 * ridge + chop * (0.25 + 0.4 * zS));   // a thin smooth sheet over the S-curve: no rows of ridges
        const crest = Math.pow(Math.max(0, Math.sin(ph + 0.45)), 2);
        const edge = ss(CREST_END - 0.25, CREST_END + 0.4, p.z) * (1 - ss(CREST_END + 0.4, CREST_END + 1.2, p.z)), toe = ss(TOE_Z - 0.8, TOE_Z + 0.4, p.z);
        cf.setW(k, 0.05 + zS * (0.22 + 0.0 * crest) + 0.3 * edge + 0.85 * toe);
      }
    }
    pos.needsUpdate = true; cf.needsUpdate = true;
  };
  const { gBody, gFoam, pos, cf } = useMemo(() => {
    const n = (NX + 1) * NP, pos = new THREE.BufferAttribute(new Float32Array(n * 3), 3), uv = new Float32Array(n * 2), cb = new Float32Array(n * 4), cf = new THREE.BufferAttribute(new Float32Array(n * 4).fill(1), 4), idx: number[] = [];
    for (let i = 0; i <= NX; i++) for (let j = 0; j < NP; j++) {
      const k = i * NP + j, x = x0 + (i / NX) * (x1 - x0), p = prof[j];
      pos.setXYZ(k, x, p.y, p.z); uv[k * 2] = x / 5; uv[k * 2 + 1] = p.s / 5;
      // the water body: the river at the crest, a thinner (but still opaque-ish) sheet on the slope, white at the toe
      const onSlope = ss(CREST_END - 0.2, CREST_END + 1.0, p.z), toe = ss(TOE_Z - 0.5, TOE_Z + 0.6, p.z), onCrest = ss(-0.6, 0.8, p.z) * (1 - onSlope);
      cb.set([1, 1, 1, 0.96 - 0.1 * onCrest + 0.04 * toe], k * 4);
    }
    for (let i = 0; i < NX; i++) for (let j = 0; j < NP - 1; j++) { const a = i * NP + j, b = a + NP; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const mk = (c: THREE.BufferAttribute) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", pos); g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); g.setAttribute("color", c); g.setIndex(idx); return g; };
    const gBody = mk(new THREE.BufferAttribute(cb, 4)), gFoam = mk(cf);
    fill(pos, cf, 0); gBody.computeVertexNormals(); gFoam.setAttribute("normal", gBody.attributes.normal); gBody.computeBoundingSphere(); gFoam.boundingSphere = gBody.boundingSphere;   // the foam shares the body's normals (it had none: lit black)
    return { gBody, gFoam, pos, cf };
  }, [x0, x1, NX, NP, prof]);
  if (live) { fill(pos, cf, t); gBody.computeVertexNormals(); }
  const { body, foam } = useMemo(() => {
    const a = streakTexture().clone(); a.needsUpdate = true; a.repeat.set(6, 1.2);
    const b = streakTexture().clone(); b.needsUpdate = true; b.repeat.set(8, 0.7); b.colorSpace = THREE.NoColorSpace;
    return {
      body: new THREE.MeshStandardMaterial({ color: "#66705E", map: a, vertexColors: true, roughness: 0.2, metalness: 0, envMapIntensity: 0.75, transparent: true, depthWrite: false, side: THREE.DoubleSide }),
      foam: new THREE.MeshStandardMaterial({ color: "#F4EFE4", alphaMap: b, vertexColors: true, roughness: 0.75, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    };
  }, []);
  body.map!.offset.set(seed * 0.21, -(t * 3.2) / 5); foam.alphaMap!.offset.set(seed * 0.37, -(t * 3.8) / 5);
  return <>
    <mesh geometry={gBody} material={body} renderOrder={2} receiveShadow />
    <mesh geometry={gFoam} material={foam} renderOrder={3} />
  </>;
};

// churned foam: the alpha map's soft blobs are thresholded, harder where the vertex alpha is low, so the white breaks
// into patches and streaks as it runs out (instead of a flat white field)
function breakup(m: THREE.MeshStandardMaterial, lo = 0.12, hi = 0.5) {
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace("#include <alphamap_fragment>", `
      #ifdef USE_ALPHAMAP
        float amv = texture2D( alphaMap, vAlphaMapUv ).g;
        float vk = 1.0;
        #if defined( USE_COLOR_ALPHA )
          vk = vColor.a;
        #endif
        diffuseColor.a = opacity * smoothstep(${lo.toFixed(3)} + 0.38 * (1.0 - vk), ${hi.toFixed(3)} + 0.2 * (1.0 - vk), amv) * min(1.0, vk * 1.6);
      #endif`);
  };
  m.customProgramCacheKey = () => `breakup-${lo}-${hi}`;
  return m;
}

// the wide white tail below the toe: a heaving churned band from the toe downstream
// (za: where it starts, zl: where the water lands, len: how far the white runs out beyond the landing)
export const ToeFoam: React.FC<{ x0: number; x1: number; dx: number; t: number; live?: boolean; len?: number; seed?: number; za?: number; zl?: number; heave?: number; y?: number; tile?: number; stretch?: number; opacity?: number; streak?: boolean; feather?: number }> = ({ x0, x1, dx, t, live = true, len = 12, seed = 1, za: zA, zl, heave = 0.8, y: yB = TAIL + 0.06, tile = 6, stretch = 1, opacity = 1, streak = false, feather = 0 }) => {
  const LAND = zl ?? LAND_Z, NX = Math.max(1, Math.round((x1 - x0) / dx)), NZ = 40, za = zA ?? TOE_Z - 0.2, zb = LAND + len;
  const { geo, pos } = useMemo(() => {
    const n = (NX + 1) * (NZ + 1), pos = new THREE.BufferAttribute(new Float32Array(n * 3), 3), uv = new Float32Array(n * 2), col = new Float32Array(n * 4), idx: number[] = [];
    for (let i = 0; i <= NX; i++) for (let j = 0; j <= NZ; j++) {
      const k = i * (NZ + 1) + j, x = x0 + (i / NX) * (x1 - x0), v = Math.pow(j / NZ, 1.4), z = za + v * (zb - za);
      pos.setXYZ(k, x, yB, z); uv[k * 2] = x / tile; uv[k * 2 + 1] = (z * stretch) / tile;
      const near = 1 - ss(LAND + 0.5, zb, z), ramp = ss(za, LAND - 0.2, z);
      const side = feather > 0 ? ss(x0, x0 + feather, x) * (1 - ss(x1 - feather, x1, x)) * (0.75 + 0.25 * Math.sin(z * 0.9 + x * 0.4)) : 1;
      col.set([1, 1, 1, Math.min(1, (0.4 + 0.6 * ramp) * Math.pow(near, 1.2) * side)], k * 4);
    }
    for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) { const a = i * (NZ + 1) + j, b = a + NZ + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", pos); g.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); g.setAttribute("color", new THREE.BufferAttribute(col, 4)); g.setIndex(idx);
    g.computeVertexNormals(); g.computeBoundingSphere();
    return { geo: g, pos };
  }, [x0, x1, NX, za, zb, LAND, yB, tile, stretch, feather]);
  if (live) {
    for (let i = 0; i <= NX; i++) for (let j = 0; j <= NZ; j++) {
      const k = i * (NZ + 1) + j, x = x0 + (i / NX) * (x1 - x0), z = pos.getZ(k);
      const env = heave * (0.32 * Math.exp(-Math.pow((z - LAND - 0.3) / 1.3, 2)) + 0.1 * (1 - ss(LAND, LAND + 9, z)) + 0.03);
      const w = Math.sin(x * 1.3 + z * 1.7 - t * 4.1 + seed) * 0.5 + Math.sin(x * 3.1 - z * 2.3 + t * 3.3) * 0.3 + Math.sin(x * 0.45 + z * 4.1 - t * 6.7) * 0.35 + Math.sin(x * 7.3 + z * 0.9 - t * 9) * 0.15;
      pos.setY(k, yB + env * (0.7 + 0.5 * w));
    }
    pos.needsUpdate = true; geo.computeVertexNormals();
  }
  const { white, drift } = useMemo(() => {
    // close up the churn's soft blobs read as camouflage: there the white is drawn as flow streaks instead
    let a: THREE.Texture;
    if (streak) { a = streakTexture().clone(); a.colorSpace = THREE.NoColorSpace; a.needsUpdate = true; a.repeat.set(1, 1); } else { a = churnTexture(); a.repeat.set(1, 1); }
    const b = churnTexture(); b.repeat.set(0.45, 0.3);
    return {
      white: breakup(new THREE.MeshStandardMaterial({ color: "#F4F1EA", alphaMap: a, vertexColors: true, roughness: 0.8, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), -0.1, 0.8),
      drift: breakup(new THREE.MeshStandardMaterial({ color: "#E8E6DE", alphaMap: b, vertexColors: true, roughness: 0.85, transparent: true, opacity: 0.4, depthWrite: false }), 0.2, 0.75),
    };
  }, [streak]);
  white.opacity = opacity; drift.opacity = 0.4 * opacity;
  white.alphaMap!.offset.set(seed * 0.13, -(t * 1.6) / tile); drift.alphaMap!.offset.set(seed * 0.29 + t * 0.01, -(t * 0.9) / tile);
  return <>
    <mesh geometry={geo} material={drift} renderOrder={2} receiveShadow />
    <mesh geometry={geo} material={white} renderOrder={3} receiveShadow />
  </>;
};

// droplets thrown up at the toe (glinting points) and a low warm mist drifting off the tail
export const Spray: React.FC<{ x0: number; x1: number; step: number; t: number; size?: number; n?: number }> = ({ x0, x1, step, t, size = 0.018, n = 160 }) => {
  const xs = useMemo(() => { const out: number[] = []; for (let x = x1; x >= x0; x -= step) out.push(x - (Math.abs(Math.sin(x * 12.9)) * step * 0.5)); return out; }, [x0, x1, step]);
  return <>{xs.map((x, i) => <Sparks key={i} p={[x, TAIL + 0.25, LAND_Z]} dir={[0.15 * Math.sin(i * 2.3), 1, 0.45]} t={t + i * 0.31} n={n} speed={1.9} spread={0.9} life={0.75} size={size} seed={i + 11} color="#FFF4E2" />)}</>;
};
export const Mist: React.FC<{ x0: number; x1: number; step: number; t: number; opacity?: number }> = ({ x0, x1, step, t, opacity = 0.1 }) => {
  const xs = useMemo(() => { const out: number[] = []; for (let x = x1; x >= x0; x -= step) out.push(x); return out; }, [x0, x1, step]);
  return <>{xs.map((x, i) => <Plume key={i} p={[x, TAIL + 0.3, LAND_Z + 1.5]} t={t + i * 0.7} n={40} rise={2.2 + 0.004 * Math.abs(x)} spread={step * 0.9} size={2.4 + 0.012 * Math.abs(x)} life={4.5} wind={[0, 0.3, 2.2]} color="#FFF0DA" opacity={opacity} seed={i + 21} />)}</>;
};
