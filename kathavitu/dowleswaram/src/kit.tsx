// Dowleswaram anicut film (1847-52): shared kit for every scene.
// - DowLook: one look-sheet frame (its scene component, camera, label, tags, caption).
// - useDowTex / triMat: Poly Haven CC0 photo textures (kathavitu/dowleswaram/public/tex) mapped TRI-PLANAR in world space, so any
//   geometry (extrusions, cylinders, boxes, instanced blocks) gets the same real texel density with no UV work.
//   `scale` = metres per texture tile. Colour, normal and roughness all come from the photo set.
// - SEC + anicutShape(): the anicut's cross-section from Cotton's / Orr's reports (Walch 1896): a front wall on wells
//   in the sand, an 18 ft (5.5 m) broad crest, a sloping masonry apron, a curtain wall at the apron's toe, sand confined
//   between the two walls, rough-stone talus below. Depths of wells/walls are illustrative (not in the sources).
// Units: metres. Axes for section scenes: x along the anicut, z downstream (+z = downstream), y up, river bed y = 0.
import React, { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import * as THREE from "three";
import type { SA } from "../../steel/src/kit";
import type { KalA } from "../../kaleshwaram/src/env";
import type { Tg } from "../../steel/src/Frames";

export type DT = Record<TexName, THREE.Texture[]>;   // [colour, normal, roughness]
export type TexName = "cutStone" | "rubble" | "brick" | "bark" | "wetSand" | "riverbed" | "planks";
const FILES: Record<TexName, string> = {
  cutStone: "large_sandstone_blocks", rubble: "old_stone_wall_02", brick: "large_red_bricks", bark: "bark_brown_02",
  wetSand: "damp_sand", riverbed: "mud_cracked_dry_riverbed_002", planks: "oak_wood_planks",
};
let texP: Promise<DT> | null = null;
function loadTex() {
  if (!texP) {
    const L = new THREE.TextureLoader(), ks = Object.keys(FILES) as TexName[];
    texP = Promise.all(ks.map((k) => Promise.all(["diff", "nor_gl", "rough"].map((m) => L.loadAsync(staticFile(`dowleswaram/tex/${FILES[k]}_${m}_2k.jpg`)))).then((ts) => {
      ts.forEach((t, i) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (i === 0) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; }); return ts;
    }))).then((all) => Object.fromEntries(ks.map((k, i) => [k, all[i]])) as DT);
  }
  return texP;
}
export function useDowTex() {
  const [d, setD] = useState<DT | null>(null);
  const [h] = useState(() => delayRender("dowleswaram textures", { timeoutInMilliseconds: 180000 }));
  useEffect(() => { loadTex().then((x) => { setD(x); requestAnimationFrame(() => continueRender(h)); }); }, [h]);
  return d;
}

// A MeshStandardMaterial whose colour / normal / roughness come from a photo set sampled tri-planar in world space.
// scale: metres per tile; tint multiplies the colour; normal: strength of the photo normal (0..1.5).
export function triMat(dt: DT, kind: TexName, scale = 2, tint = "#FFFFFF", normal = 1, extra: THREE.MeshStandardMaterialParameters = {}) {
  const [c, n, r] = dt[kind];
  const m = new THREE.MeshStandardMaterial({ color: tint, roughness: 1, metalness: 0, envMapIntensity: 0.55, ...extra });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.triC = { value: c }; sh.uniforms.triN = { value: n }; sh.uniforms.triR = { value: r };
    sh.uniforms.triS = { value: 1 / scale }; sh.uniforms.triK = { value: normal };
    sh.vertexShader = sh.vertexShader.replace("#include <common>", `#include <common>
varying vec3 vTP; varying vec3 vTN;`).replace("#include <worldpos_vertex>", `#include <worldpos_vertex>
      mat4 tM = modelMatrix;
      #ifdef USE_INSTANCING
        tM = modelMatrix * instanceMatrix;
      #endif
      vTP = (tM * vec4(transformed, 1.0)).xyz; vTN = normalize(mat3(tM) * objectNormal);`);
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
uniform sampler2D triC; uniform sampler2D triN; uniform sampler2D triR; uniform float triS; uniform float triK;
varying vec3 vTP; varying vec3 vTN;
vec3 triW(vec3 n){ vec3 w = pow(abs(n), vec3(4.0)); return w / (w.x + w.y + w.z); }`)
      .replace("#include <map_fragment>", `#include <map_fragment>
      vec3 tn0 = normalize(vTN); vec3 tw = triW(tn0); vec3 tp = vTP * triS;
      vec3 tcol = texture2D(triC, tp.zy).rgb * tw.x + texture2D(triC, tp.xz).rgb * tw.y + texture2D(triC, tp.xy).rgb * tw.z;
      diffuseColor.rgb *= tcol;`)
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
      roughnessFactor *= texture2D(triR, tp.zy).g * tw.x + texture2D(triR, tp.xz).g * tw.y + texture2D(triR, tp.xy).g * tw.z;`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
      {
        vec3 nx = texture2D(triN, tp.zy).xyz * 2.0 - 1.0, ny = texture2D(triN, tp.xz).xyz * 2.0 - 1.0, nz = texture2D(triN, tp.xy).xyz * 2.0 - 1.0;
        nx.xy *= triK; ny.xy *= triK; nz.xy *= triK;
        nx = vec3(nx.xy + tn0.zy, abs(nx.z) * tn0.x); ny = vec3(ny.xy + tn0.xz, abs(ny.z) * tn0.y); nz = vec3(nz.xy + tn0.xy, abs(nz.z) * tn0.z);
        vec3 wn = normalize(nx.zyx * tw.x + ny.xzy * tw.y + nz.xyz * tw.z);
        normal = normalize(mat3(viewMatrix) * wn);
        #ifdef DOUBLE_SIDED
          normal *= faceDirection;
        #endif
      }`);
  };
  m.customProgramCacheKey = () => `tri-${kind}`;
  m.needsUpdate = true;
  return m;
}

// ---------- the anicut cross-section (metres; z downstream from the upstream face, y up from the river bed) ----------
export const FT = 0.3048;
export const SEC = {
  crestY: 12 * FT,          // ~12 ft above the deep bed (Dowlaisweram branch, Cotton 1852)
  crestW: 18 * FT,          // "a breadth of 18 feet in the clear at the top" (Cotton 1847)
  frontT: 1.8,              // front (upstream) wall thickness - illustrative
  frontFootY: -3.2,         // base of the front wall = top of the wells - illustrative
  wellD: 1.7,               // well diameter (Gunnaram aqueduct wells were 5.5 ft; illustrative here)
  wellDepth: 2.6,           // wells below the wall - illustrative
  apronLen: 13,             // sloping masonry apron, crest edge to toe - illustrative
  apronToeY: 0.35,          // apron surface at its toe
  apronT: 1.1,              // masonry apron thickness
  curtainT: 1.2,            // curtain wall at the toe of the apron
  curtainFootY: -2.6,       // its foundation depth - illustrative
  talusLen: 22,             // rough-stone talus below the curtain wall
  talusT: 1.4,
};
export const SEC_Z = { front0: 0, front1: SEC.frontT, crest1: SEC.crestW, toe: SEC.crestW + SEC.apronLen, curtain1: SEC.crestW + SEC.apronLen + SEC.curtainT };
// the masonry body as one closed outline in the (z, y) plane: front wall down to its footing, back along the base of the
// sand fill under the apron, curtain wall, apron top, crest. Extrude it along x (rotate so shape x -> world z).
export function anicutShape() {
  const s = SEC, z = SEC_Z, s1 = new THREE.Shape();
  s1.moveTo(z.front0, s.frontFootY);
  s1.lineTo(z.front0, s.crestY);                          // upstream face
  s1.lineTo(z.crest1, s.crestY);                          // broad crest
  s1.lineTo(z.toe, s.apronToeY);                          // sloping apron top
  s1.lineTo(z.curtain1, s.apronToeY);                     // over the curtain wall
  s1.lineTo(z.curtain1, s.curtainFootY);                  // curtain wall downstream face
  s1.lineTo(z.toe, s.curtainFootY);
  s1.lineTo(z.toe, s.apronToeY - s.apronT);               // curtain wall upstream face up to the apron underside
  s1.lineTo(z.crest1, s.crestY - s.apronT * 1.2);          // apron underside back up the slope
  s1.lineTo(z.front1, s.crestY - s.apronT * 1.6);          // under the crest
  s1.lineTo(z.front1, s.frontFootY);                       // front wall back face down to the footing
  s1.lineTo(z.front0, s.frontFootY);
  return s1;
}
// the sand confined between the front wall and the curtain wall, under the apron (same plane as anicutShape)
export function trappedSandShape() {
  const s = SEC, z = SEC_Z, sh = new THREE.Shape();
  sh.moveTo(z.front1, s.frontFootY); sh.lineTo(z.front1, s.crestY - s.apronT * 1.6); sh.lineTo(z.crest1, s.crestY - s.apronT * 1.2);
  sh.lineTo(z.toe, s.apronToeY - s.apronT); sh.lineTo(z.toe, s.curtainFootY); sh.lineTo(z.front1, s.frontFootY);
  return sh;
}
// extrude a (z, y) section shape along x from x0 to x1 -> a geometry in world axes (x along, y up, z downstream)
export function extrudeX(shape: THREE.Shape, x0: number, x1: number) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: x1 - x0, bevelEnabled: false, curveSegments: 4 });
  g.rotateY(-Math.PI / 2); g.translate(x1, 0, 0);   // shape x -> world z, extrusion -> world x
  g.computeVertexNormals();
  return g;
}

// ---------- looks ----------
export type SceneProps = { sa: SA; ka: KalA; dt: DT; cam: number[]; t: number; L: DowLook };
export type DowLook = {
  id: string; Scene: React.FC<SceneProps>; cam: number[]; t?: number; az?: number; sky?: "day" | "clear" | "cloud"; exposure?: number;
  label?: string; tags?: Tg[]; cap?: React.ReactNode; haze?: [number, number]; hazeColor?: string; glow?: number; u?: number;
  // build-progress tracker under the label: year text + fraction of the anicut built (0..1)
  progress?: { year: string; k: number };
  // a continuous shot: the camera along a path, and tags that change with the scene clock t
  camFn?: (t: number) => number[]; tagsFn?: (t: number) => Tg[];
  overlay?: React.ReactNode;   // extra 2D overlay (parts list, fact bar, gauges)
};
