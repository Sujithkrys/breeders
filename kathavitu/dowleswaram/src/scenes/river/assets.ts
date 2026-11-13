// Loads one stage of the painted 1847-52 river (made by gen_river.py into kathavitu/dowleswaram/public/river) plus the
// stage-independent parts (far ground, trees, huts). Only the last stage stays in memory (the sheet renders each
// look twice in a row, then moves on), so the 4096 maps of earlier stages are freed.
import { useEffect, useState } from "react";
import * as THREE from "three";
import { continueRender, delayRender, staticFile } from "remotion";

export type Stage = "1847" | "1848" | "1849" | "flood" | "1850" | "1852";
export type P2 = [number, number];
export type Wall = { arm: string; f0: number; f1: number; h: number; state: "built" | "rising" };
export type Lay = {
  arms: Record<string, [P2, P2]>; walls?: Wall[]; sand?: P2[][]; rough?: { pts: P2[]; top: number; seep?: boolean; over?: boolean }[];
  jets?: [string, number][]; gap?: [string, number, number]; canals?: P2[][]; spill?: boolean; flood?: [number, number]; fill_up?: number;
};
export type Info = { x0: number; x1: number; z0: number; z1: number; n: number; core: [number, number, number, number]; nh: number };
export type Common = { trees: [number, number, number, number][]; huts: [number, number, number, number][]; quarry: P2; villages: Record<string, P2> };
export type RiverStage = {
  stage: Stage; ground: THREE.Texture; water: THREE.Texture; alpha: THREE.Texture; hgt: Float32Array; wat: Float32Array; lay: Lay;
  far: THREE.Texture; farH: Float32Array; info: Info; common: Common; outer: { dem: Float32Array; info: Record<string, number> };
};

const f = (p: string) => staticFile(`dowleswaram/river/${p}`);
const tex = (p: string, srgb = true) => new THREE.TextureLoader().loadAsync(f(p)).then((t) => {
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.needsUpdate = true; return t;
});
const bin = (url: string) => fetch(url).then((r) => r.arrayBuffer()).then((b) => new Float32Array(b));
const js = <T,>(url: string) => fetch(url).then((r) => r.json() as Promise<T>);

let shared: Promise<Pick<RiverStage, "info" | "common" | "outer" | "farH">> | null = null;
let farTex: Record<string, Promise<THREE.Texture>> = {};
let last: { stage: Stage; p: Promise<RiverStage>; done?: RiverStage } | null = null;

function loadShared() {
  if (!shared) shared = Promise.all([
    js<Info>(f("info.json")), js<Common>(f("common.json")), bin(f("far_hgt.f32")),
    bin(staticFile("dowleswaram/geo/outer_dem.f32")), js<Record<string, number>>(staticFile("dowleswaram/geo/outer_dem.json")),
  ]).then(([info, common, farH, dem, oinfo]) => ({ info, common, farH, outer: { dem, info: oinfo } }));
  return shared;
}
function loadStage(stage: Stage): Promise<RiverStage> {
  if (last && last.stage === stage) return last.p;
  if (last?.done) { const d = last.done; [d.ground, d.water, d.alpha, d.far].forEach((t) => t.dispose()); }
  const fk = stage;
  farTex = {}; farTex[fk] = tex(`far_${fk}.jpg`);
  const p = Promise.all([loadShared(), tex(`ground_${stage}.jpg`), tex(`water_${stage}.jpg`), tex(`watera_${stage}.png`, false),
    bin(f(`hgt_${stage}.f32`)), bin(f(`wat_${stage}.f32`)), js<Lay>(f(`lay_${stage}.json`)), farTex[fk]])
    .then(([s, ground, water, alpha, hgt, wat, lay, far]) => ({ ...s, stage, ground, water, alpha, hgt, wat, lay, far }));
  const rec: { stage: Stage; p: Promise<RiverStage>; done?: RiverStage } = { stage, p };
  p.then((d) => { rec.done = d; });
  last = rec;
  return p;
}
export function useRiverStage(stage: Stage) {
  const [s, setS] = useState<RiverStage | null>(null);
  const [h] = useState(() => delayRender(`river ${stage}`, { timeoutInMilliseconds: 240000 }));
  useEffect(() => { loadStage(stage).then(setS).catch((e) => { console.error("river stage", e); continueRender(h); }); }, [stage, h]);
  useEffect(() => { if (s) requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h)))); }, [s, h]);
  return s;
}

// ---- heights (metres ASL) at local x/z: the core grid where it covers, the far grid elsewhere
export function sampler(s: RiverStage, which: "hgt" | "wat" = "hgt") {
  const [cx0, cx1, cz0, cz1] = s.info.core, N = s.info.nh, a = which === "hgt" ? s.hgt : s.wat;
  const { x0, x1, z0, z1, n } = s.info, F = s.farH;
  const bil = (arr: Float32Array, nn: number, u: number, v: number) => {
    const c = Math.max(0, Math.min(nn - 1.001, u)), r = Math.max(0, Math.min(nn - 1.001, v)), c0 = Math.floor(c), r0 = Math.floor(r), fc = c - c0, fr = r - r0;
    const g = (rr: number, cc: number) => arr[rr * nn + cc];
    return (g(r0, c0) * (1 - fc) + g(r0, c0 + 1) * fc) * (1 - fr) + (g(r0 + 1, c0) * (1 - fc) + g(r0 + 1, c0 + 1) * fc) * fr;
  };
  return (x: number, z: number) => {
    if (x >= cx0 && x <= cx1 && z >= cz0 && z <= cz1) return bil(a, N, (x - cx0) / (cx1 - cx0) * (N - 1), (z - cz0) / (cz1 - cz0) * (N - 1));
    return bil(F, n, (x - x0) / (x1 - x0) * (n - 1), (z - z0) / (z1 - z0) * (n - 1));
  };
}
