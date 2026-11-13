// Shared pieces for the "site" shots (survey 1847, the crowd, the coffer bund, the floods, the talus):
// materials, a height-field terrain, river water cut to any outline (so a bund can hold it back), labourers placed
// where they stand at the look's moment, survey kit (ranging rods, tripod level, staff), huts, lime kilns, grass.
// Every value is a pure function of t.
import React, { useMemo } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { rnd } from "../../../../steel/src/kit";
import { Plume } from "../../../../steel/src/life";
import type { KalA } from "../../../../kaleshwaram/src/env";
import { DT, triMat } from "../../kit";
import { Inst } from "../hero/Anicut";
import { Palmyras } from "../hero/palms";
import { useModel } from "../../../../steel/src/models";
import { P3, Pole, Rocks, WorkMats, pilePts, triFrom, weaveTexture } from "../works/common";
import type { SA } from "../../../../steel/src/kit";

export type { P3 };
const ss = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
export { ss };

// ---------- canvas textures ----------
function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = true) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
let straw: THREE.Texture | null = null;
export function strawTexture() {
  return (straw ??= canvasTex(256, 256, (g) => {
    g.fillStyle = "#9C8050"; g.fillRect(0, 0, 256, 256); const r = rnd(4);
    for (let i = 0; i < 900; i++) { const x = r() * 256, y = r() * 256, l = 20 + r() * 70, v = 110 + r() * 110; g.strokeStyle = `rgba(${v},${v * 0.86},${v * 0.58},${0.4 + r() * 0.5})`; g.lineWidth = 0.7 + r() * 1.6; for (const dy of [-256, 0, 256]) { g.beginPath(); g.moveTo(x, y + dy); g.lineTo(x + (r() - 0.5) * 6, y + dy + l); g.stroke(); } }
  }));
}
let jute: THREE.Texture | null = null;
export function juteTexture() {
  return (jute ??= canvasTex(128, 128, (g) => {
    g.fillStyle = "#B09670"; g.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 4) { g.fillStyle = "rgba(70,52,30,0.25)"; g.fillRect(0, y, 128, 1.5); }
    for (let x = 0; x < 128; x += 4) { g.fillStyle = "rgba(230,210,170,0.22)"; g.fillRect(x, 0, 1.5, 128); }
  }));
}
// ranging rod: alternate red and white bands, a band every 0.5 m along v (repeat set per rod length)
let rodTx: THREE.Texture | null = null;
export function rodTexture() {
  return (rodTx ??= canvasTex(8, 64, (g) => { g.fillStyle = "#F2EEE6"; g.fillRect(0, 0, 8, 64); g.fillStyle = "#B8291C"; g.fillRect(0, 0, 8, 32); }));
}
// levelling staff: white face, black and red E-marks every 10 cm, a numbered red tick each metre
let staffTx: THREE.Texture | null = null;
export function staffTexture() {
  return (staffTx ??= canvasTex(64, 1024, (g) => {
    g.fillStyle = "#EEEAE0"; g.fillRect(0, 0, 64, 1024);
    for (let i = 0; i < 30; i++) {
      const y = 1024 - (i + 1) * (1024 / 30), col = Math.floor(i / 10) % 2 ? "#A42A1E" : "#1E1C1A";
      g.fillStyle = col; g.fillRect(6, y, 16, 1024 / 60); g.fillRect(6, y + 1024 / 120, 26, 1024 / 240);
      if (i % 10 === 0) { g.fillStyle = "#A42A1E"; g.fillRect(40, y, 18, 10); }
    }
  }));
}

// pale dry river sand: kit's tri-planar damp-sand photo (normal, roughness, its light/dark grain) with the colour
// taken from `tint` (the photo itself is a dark wet brown). sat: how much of the photo's own colour variation stays.
export function sandMat(dt: DT, scale: number, tint: string, sat = 0.3, normal = 0.7) {
  const m = triMat(dt, "wetSand", scale, tint, normal, { vertexColors: true });
  const base = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    base.call(m, sh, r);
    sh.fragmentShader = sh.fragmentShader.replace("diffuseColor.rgb *= tcol;", `{ vec3 v = tcol / vec3(0.206, 0.112, 0.035); float l = dot(v, vec3(0.2126, 0.7152, 0.0722)); diffuseColor.rgb *= mix(vec3(l), v, ${sat.toFixed(3)}) * (0.75 + 0.25 * l); }`);
  };
  m.customProgramCacheKey = () => `site-sand-${sat}`;
  return m;
}

// masonry: kit's tri-planar photo set with its colour normalised (the sandstone-blocks photo is very dark) and taken
// from `tint`; the darkest texels (the joints) are turned lime-white. vc: also multiply by vertex colour (wet darkening).
export function masonryMat(dt: DT, kind: "cutStone" | "rubble", scale: number, tint: string, vc = false, normal = 1.0) {
  const mean = kind === "cutStone" ? [0.101, 0.093, 0.074] : [0.245, 0.183, 0.122], jl = kind === "cutStone" ? [0.022, 0.05] : [0.12, 0.15];
  const m = triMat(dt, kind, scale, tint, normal, { vertexColors: vc, roughness: 1, envMapIntensity: 0.35 });
  const base = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    base.call(m, sh, r);
    sh.fragmentShader = sh.fragmentShader.replace("diffuseColor.rgb *= tcol;", `{ vec3 v = tcol / vec3(${mean.map((x) => x.toFixed(3)).join(",")}); float l = dot(tcol, vec3(0.2126, 0.7152, 0.0722)); float j = 1.0 - smoothstep(${jl[0]}, ${jl[1]}, l);
      vec3 s = mix(vec3(dot(v, vec3(0.3333))), v, 0.55) * 0.82; diffuseColor.rgb *= mix(s, vec3(1.18, 1.15, 1.06), j); }`);
  };
  m.customProgramCacheKey = () => `site-mason-${kind}-${vc}`;
  return m;
}

// ---------- materials ----------
export function useSiteMats(sa: SA, dt: DT) {
  return useMemo(() => {
    const rockSet = [sa.rock.map, sa.rock.normalMap, sa.rock.roughnessMap];
    const weave = weaveTexture().clone(); weave.repeat.set(1, 1); weave.needsUpdate = true;
    return {
      sand: sandMat(dt, 2.4, "#CFB58A", 0.5),
      bed: triMat(dt, "riverbed", 4, "#B49A7C", 1),
      mud: triFrom(rockSet, "rock", 1.2, "#C8AA88", 1.3),
      rough: triFrom(rockSet, "rock", 1.1, "#C9A684", 1.2),
      roughWet: triFrom(rockSet, "rock", 1.1, "#7E6A58", 1.2, { roughness: 0.55 }),
      roughDark: triFrom(rockSet, "rock", 1.2, "#8E7A66", 1.25),
      stone: triMat(dt, "cutStone", 2.6, "#EDCBA4", 0.9),
      stoneWet: triMat(dt, "cutStone", 2.6, "#9C8068", 0.9, { roughness: 0.5 }),
      rubble: triMat(dt, "rubble", 1.6, "#C9B094", 1.1),
      brick: triMat(dt, "brick", 1.4, "#D2AE98", 1),
      bark: triMat(dt, "bark", 0.8, "#A8927C", 1.1),
      planks: triMat(dt, "planks", 1.2, "#9C8066", 1),
      lime: triFrom(rockSet, "rock", 1.4, "#F0ECE4", 0.7),
      char: triFrom(rockSet, "rock", 1.4, "#4A403A", 0.9),
      ember: new THREE.MeshStandardMaterial({ color: "#3A1A0A", emissive: "#FF6A1A", emissiveIntensity: 2.2, roughness: 1 }),
      thatch: new THREE.MeshStandardMaterial({ map: strawTexture(), color: "#E8D2A6", roughness: 1, side: THREE.DoubleSide }),
      matTex: weave,
      bag: new THREE.MeshStandardMaterial({ map: juteTexture(), color: "#BDB096", roughness: 1 }),
      bagWet: new THREE.MeshStandardMaterial({ map: juteTexture(), color: "#7E6A4C", roughness: 0.8 }),
      rope: new THREE.MeshStandardMaterial({ color: "#8E7650", roughness: 1 }),
      trunk: new THREE.MeshStandardMaterial({ color: "#4A3E32", roughness: 1 }),
      leaf: new THREE.MeshStandardMaterial({ color: "#4E5A2E", roughness: 0.9, side: THREE.DoubleSide }),
      grass: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide }),
      iron: new THREE.MeshStandardMaterial({ color: "#2A2622", roughness: 0.5, metalness: 0.5 }),
      brass: new THREE.MeshStandardMaterial({ color: "#7A6040", roughness: 0.45, metalness: 0.6 }),
      rod: (() => { const tx = rodTexture().clone(); tx.needsUpdate = true; tx.repeat.set(1, 2.4 / 1.0); return new THREE.MeshStandardMaterial({ map: tx, roughness: 0.6 }); })(),
      staff: new THREE.MeshStandardMaterial({ map: staffTexture(), roughness: 0.6 }),
      w: { basket: new THREE.MeshStandardMaterial({ map: weaveTexture(), roughness: 0.92, side: THREE.DoubleSide, color: "#E8D4B0" }), rock: triFrom(rockSet, "rock", 0.8, "#C9A684", 1.1) } as WorkMats,
    };
  }, [sa, dt]);
}
export type SiteMats = ReturnType<typeof useSiteMats>;
// grass-and-bamboo matting: split-bamboo strips woven over and under, muted straw-grey, dirt and wear
let matTx: THREE.Texture | null = null;
export function matTexture() {
  // reeds and split bamboo laid side by side down the mat (v), bound by twisted cross-ties every ~0.3 m
  return (matTx ??= canvasTex(512, 512, (g) => {
    const r = rnd(41); g.fillStyle = "#7E705A"; g.fillRect(0, 0, 512, 512);
    for (let x = 0; x < 512;) { const w = 3 + r() * 5, v = 120 + r() * 70, gg = v * (0.88 + r() * 0.06); g.fillStyle = `rgb(${v},${gg},${v * (0.62 + r() * 0.1)})`; g.fillRect(x, 0, w - 0.8, 512); g.fillStyle = "rgba(255,240,210,0.12)"; g.fillRect(x + 0.6, 0, 1, 512); x += w; }
    for (let y = 20; y < 512; y += 64) for (let x = 0; x < 512; x += 6) { g.fillStyle = "rgba(52,40,26,0.75)"; g.beginPath(); g.ellipse(x + 3, y + (x % 12 ? 1 : -1), 3.4, 2.2, 0.5, 0, 6.3); g.fill(); }
    for (let i = 0; i < 80; i++) { const x = r() * 512, y = r() * 512, rr = 20 + r() * 70, gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, `rgba(60,50,34,${0.12 + r() * 0.2})`); gr.addColorStop(1, "rgba(60,50,34,0)"); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
  }));
}
export function matMaterial(m: SiteMats, rep: [number, number], tint = "#D2B47A", rough = 1) {
  void m; const tx = matTexture().clone(); tx.repeat.set(rep[0], rep[1]); tx.needsUpdate = true;
  return new THREE.MeshStandardMaterial({ map: tx, color: tint, roughness: rough, side: THREE.DoubleSide });
}

// ---------- terrain: y = h(x, z) over a rectangle, dx metres per cell; col(x, z, y) sets a vertex colour ----------
export const Terrain: React.FC<{ h: (x: number, z: number) => number; x0: number; x1: number; z0: number; z1: number; dx: number; m: THREE.Material; col?: (x: number, z: number, y: number) => number[] }> = ({ h, x0, x1, z0, z1, dx, m, col }) => {
  const geo = useMemo(() => {
    const NX = Math.round((x1 - x0) / dx), NZ = Math.round((z1 - z0) / dx);
    const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, NX, NZ); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
    const p = g.attributes.position, c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = h(x, z); p.setY(i, y); c.set(col ? col(x, z, y) : [1, 1, 1], i * 3); }
    g.setAttribute("color", new THREE.BufferAttribute(c, 3));
    g.computeVertexNormals(); return g;
  }, [h, x0, x1, z0, z1, dx, col]);
  return <mesh geometry={geo} material={m} receiveShadow castShadow />;
};

// ---------- river water (no mirror): a flat matt surface cut to an outline [x, z][] with holes ----------
// It reflects only the sky, softly, through two layers of drifting ripples (as kaleshwaram's RealWater, but any shape)
export const ShapeWater: React.FC<{ a: KalA; y: number; outline: [number, number][]; holes?: [number, number][][]; t: number; color?: string; distortion?: number; size?: number; speed?: number; dir?: [number, number]; rough?: number; env?: number }> = ({ a, y, outline, holes = [], t, color = "#55553E", distortion = 1.4, size = 0.9, speed = 0.6, dir = [0, 1], rough = 0.5, env = 0.25 }) => {
  const period = 14 / size;
  const geo = useMemo(() => {
    const s = new THREE.Shape(outline.map(([x, z]) => new THREE.Vector2(x, -z)));
    s.holes = holes.map((hh) => new THREE.Path(hh.map(([x, z]) => new THREE.Vector2(x, -z))));
    const g = new THREE.ShapeGeometry(s, 4); g.rotateX(-Math.PI / 2);
    return g;
  }, [outline, holes]);
  const { mat, n1, n2 } = useMemo(() => {
    const mk = (rep: number) => { const n = a.normals.clone(); n.wrapS = n.wrapT = THREE.RepeatWrapping; n.repeat.set(1 / rep, 1 / rep); n.needsUpdate = true; return n; };
    const n1 = mk(period), n2 = mk(period * 0.37), k = Math.min(0.85, 0.2 + distortion * 0.13);
    const mat = new THREE.MeshPhysicalMaterial({
      color, roughness: rough, metalness: 0, normalMap: n1, normalScale: new THREE.Vector2(0.9 * k, 0.9 * k),
      clearcoat: 0.08, clearcoatRoughness: 0.25, clearcoatNormalMap: n2, clearcoatNormalScale: new THREE.Vector2(0.7 * k, 0.7 * k), envMapIntensity: env, specularIntensity: 0.25,
    });
    return { mat, n1, n2 };
  }, [a, period, color, distortion, rough, env]);
  // uv = (x, -z) / period: flowing toward +z means the offset runs in -v
  const v1 = (t * speed * 0.4) / period, v2 = (t * speed * 0.75) / (period * 0.37);
  n1.offset.set(-v1 * dir[0], v1 * dir[1]); n2.offset.set(-v2 * dir[0] + 0.3, v2 * dir[1]);
  return <mesh geometry={geo} material={mat} position={[0, y, 0]} receiveShadow />;
};

// ---------- people: one batched crowd per scene (see ./people) ----------
export { Men, T0, kOf } from "./people";
export type { ManP } from "./people";
// period cloth: off-white dhotis mostly, a few faded colours (the women's saris and children read as these)
export const CLOTH = ["#FFFFFF", "#F2E8DA", "#E2D3BE", "#FFF6EA", "#D8C6AE", "#B8573A", "#8C5A7A", "#C9A050"];
export const TURB = [null, "#F0EAE0", "#E8E0D2", "#8E2A22", "#C4682C", "#D8CFC0", "#7A4A30"] as (string | null)[];

// ---------- survey kit ----------
// a line of ranging rods: [x, y, z] feet
export const RangingRods: React.FC<{ at: P3[]; m: SiteMats; h?: number }> = ({ at, m, h = 2.4 }) => {
  const im = useMemo(() => {
    const g = new THREE.CylinderGeometry(0.022, 0.026, h, 8); g.translate(0, h / 2, 0);
    const r = new THREE.InstancedMesh(g, m.rod, at.length), o = new THREE.Object3D(), R = rnd(3);
    at.forEach((p, i) => { o.position.set(p[0], p[1] - 0.15, p[2]); o.rotation.set((R() - 0.5) * 0.04, R() * 6, (R() - 0.5) * 0.04); o.updateMatrix(); r.setMatrixAt(i, o.matrix); });
    r.castShadow = true; r.instanceMatrix.needsUpdate = true; r.computeBoundingSphere(); return r;
  }, [at, m, h]);
  return <primitive object={im} />;
};
// a surveyor's level on its tripod: three wooden legs, a head, the telescope pointing along `ry`
export const LevelTripod: React.FC<{ p: P3; ry: number; m: SiteMats }> = ({ p, ry, m }) => {
  const H = 1.32;
  return (
    <group position={p} rotation={[0, ry, 0]}>
      {[0.3, 2.4, 4.4].map((a, i) => <Pole key={i} a={[Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5]} b={[Math.cos(a) * 0.06, H, Math.sin(a) * 0.06]} r={0.022} r2={0.016} m={m.planks} />)}
      <mesh position={[0, H + 0.02, 0]} material={m.planks} castShadow><cylinderGeometry args={[0.08, 0.09, 0.05, 14]} /></mesh>
      <mesh position={[0, H + 0.09, 0]} material={m.brass} castShadow><cylinderGeometry args={[0.03, 0.05, 0.1, 12]} /></mesh>
      {/* telescope along local -X */}
      <mesh position={[0, H + 0.19, 0]} rotation={[0, 0, Math.PI / 2]} material={m.iron} castShadow><cylinderGeometry args={[0.032, 0.026, 0.5, 14]} /></mesh>
      {[-0.2, 0.2].map((x) => <mesh key={x} position={[x, H + 0.19, 0]} rotation={[0, 0, Math.PI / 2]} material={m.brass}><cylinderGeometry args={[0.038, 0.038, 0.03, 14]} /></mesh>)}
      <mesh position={[0, H + 0.24, 0]} material={m.brass}><boxGeometry args={[0.16, 0.025, 0.03]} /></mesh>
    </group>
  );
};
export const Staff: React.FC<{ p: P3; ry?: number; m: SiteMats; lean?: number }> = ({ p, ry = 0, m, lean = 0.03 }) => (
  <mesh position={[p[0], p[1] + 1.5, p[2]]} rotation={[lean, ry, 0]} material={m.staff} castShadow><boxGeometry args={[0.085, 3.0, 0.035]} /></mesh>
);

// ---------- huts, kilns, heaps, grass ----------
export const Hut: React.FC<{ p: P3; r?: number; ry?: number; m: SiteMats }> = ({ p, r = 1.7, ry = 0, m }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <mesh position={[0, 0.8, 0]} material={m.mud} castShadow receiveShadow><cylinderGeometry args={[r, r * 1.04, 1.6, 20]} /></mesh>
    <mesh position={[0, 1.6 + r * 0.55, 0]} material={m.thatch} castShadow receiveShadow><coneGeometry args={[r * 1.35, r * 1.15, 22, 1, true]} /></mesh>
    <mesh position={[0, 0.65, r * 1.0]} material={m.char}><boxGeometry args={[0.7, 1.25, 0.12]} /></mesh>
  </group>
);
export const LimeKiln: React.FC<{ p: P3; m: SiteMats; t: number; seed?: number; smoke?: number }> = ({ p, m, t, seed = 1, smoke = 1 }) => {
  const pile = useMemo(() => pilePts([3.0, 0, 1.4], 1.3, 0.7, 90, 60 + seed, 0.1, 0.2), [seed]);
  return (
    <group position={p}>
      <mesh position={[0, 1.5, 0]} material={m.mud} castShadow receiveShadow><cylinderGeometry args={[1.6, 2.0, 3.0, 26, 3, true]} /></mesh>
      <mesh position={[0, 2.98, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.char}><circleGeometry args={[1.6, 26]} /></mesh>
      <mesh position={[0, 0.35, 1.96]} material={m.ember}><boxGeometry args={[0.5, 0.55, 0.2]} /></mesh>
      <Plume p={[0, 3.2, 0]} t={t + seed} n={70} rise={30} spread={4} size={4.5} life={12} wind={[4, 0, -2.5]} color="#8C8276" opacity={0.5 * smoke} seed={70 + seed} />
      <Rocks pts={pile} m={m.lime} seed={61 + seed} />
    </group>
  );
};
// clumps of tall dry river grass (kans): one merged clump geometry, instanced [x, y, z, height]
export const Grass: React.FC<{ at: number[][]; m: THREE.Material }> = ({ at, m }) => {
  const im = useMemo(() => {
    const R = rnd(12), parts: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 26; i++) {
      const g = new THREE.PlaneGeometry(0.035, 1, 1, 4); g.translate(0, 0.5, 0);
      const p = g.attributes.position, bend = 0.25 + R() * 0.45;
      for (let k = 0; k < p.count; k++) { const y = p.getY(k); p.setX(k, p.getX(k) * (1 - y * 0.8)); p.setZ(k, bend * y * y); }
      g.rotateY(R() * 6.3); g.rotateZ((R() - 0.5) * 0.3); g.scale(1, 0.6 + R() * 0.5, 1); g.translate((R() - 0.5) * 0.2, 0, (R() - 0.5) * 0.2);
      const c = new THREE.Color().setHSL(0.11 + R() * 0.04, 0.32, 0.42 + R() * 0.18), col = new Float32Array(p.count * 3);
      for (let k = 0; k < p.count; k++) { const y = p.getY(k), d = 0.6 + 0.4 * y; col.set([c.r * d, c.g * d, c.b * d], k * 3); }
      g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.deleteAttribute("uv"); parts.push(g);
    }
    const geo = mergeGeometries(parts); geo.computeVertexNormals();
    const r = new THREE.InstancedMesh(geo, m, at.length), o = new THREE.Object3D();
    at.forEach(([x, y, z, h], i) => { o.position.set(x, y, z); o.rotation.set(0, i * 2.3, 0); o.scale.set(h * 0.8, h, h * 0.8); o.updateMatrix(); r.setMatrixAt(i, o.matrix); });
    r.castShadow = true; r.receiveShadow = true; r.instanceMatrix.needsUpdate = true; r.computeBoundingSphere(); return r;
  }, [at, m]);
  return <primitive object={im} />;
};
// soft-cornered bags of sand (jute), [x, y, z, ry] (y = bottom)
const bagGeo = (() => { const g = new THREE.SphereGeometry(0.5, 14, 10); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const k = 1 / Math.max(0.55, Math.pow(Math.abs(x) ** 4 + Math.abs(y) ** 4 + Math.abs(z) ** 4, 0.25) / 0.5); p.setXYZ(i, x * k * 0.98, y * k, z * k); } g.computeVertexNormals(); return g; })();
export const Bags: React.FC<{ at: number[][]; m: THREE.Material; size?: P3 }> = ({ at, m, size = [0.62, 0.22, 0.4] }) => {
  const im = useMemo(() => {
    const r = new THREE.InstancedMesh(bagGeo, m, at.length), o = new THREE.Object3D(), R = rnd(at.length);
    at.forEach(([x, y, z, ry], i) => { o.position.set(x, y + size[1] / 2, z); o.rotation.set((R() - 0.5) * 0.12, ry + (R() - 0.5) * 0.2, (R() - 0.5) * 0.12); o.scale.set(size[0] * (0.92 + R() * 0.16), size[1] * (0.9 + R() * 0.2), size[2] * (0.92 + R() * 0.16)); o.updateMatrix(); r.setMatrixAt(i, o.matrix); });
    r.castShadow = r.receiveShadow = true; r.instanceMatrix.needsUpdate = true; r.computeBoundingSphere(); return r;
  }, [at, m, size]);
  return <primitive object={im} />;
};

// a polyline in the ground plane, densified, with distance-to-curve and side tests
export type Poly2 = [number, number][];
export function densify(pts: Poly2, step = 0.5, closed = false): Poly2 {
  const c = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), closed, "centripetal");
  const n = Math.ceil(c.getLength() / step);
  return Array.from({ length: n + 1 }, (_, i) => { const p = c.getPointAt(i / n); return [p.x, p.z] as [number, number]; });
}
// signed distance to an open polyline (positive on the left of its direction of travel, looking down from +y with x right, z down)
export function sdLine(pts: Poly2, x: number, z: number) {
  let best = 1e9, sgn = 1;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz;
    const k = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2)), px = ax + dx * k, pz = az + dz * k, d = Math.hypot(x - px, z - pz);
    if (d < best) { best = d; sgn = dx * (z - az) - dz * (x - ax) > 0 ? 1 : -1; }
  }
  return best * sgn;
}

// ---------- banks and lankas: trees only there, at true scale (15-25 m) ----------
// a band of points [x, y, z, h] along a line, jittered
export function treeBand(x0: number, z0: number, x1: number, z1: number, n: number, y: (x: number, z: number) => number, h0: number, h1: number, seed: number, jit = 12): [number, number, number, number][] {
  const R = rnd(seed); return Array.from({ length: n }, (_, i) => { const k = (i + R() * 0.8) / n, x = x0 + (x1 - x0) * k + (R() - 0.5) * jit, z = z0 + (z1 - z0) * k + (R() - 0.5) * jit; return [x, y(x, z), z, h0 + R() * (h1 - h0)]; });
}
// broadleaf trees (the library's tree model) instanced, each `h` metres tall
export const Grove: React.FC<{ name?: string; at: [number, number, number, number][]; shadow?: boolean }> = ({ name = "tree4", at, shadow = false }) => {
  const g = useModel(name);
  const mats = useMemo(() => {
    if (!g) return null;
    const s = (g.userData.size as THREE.Vector3).y;
    return at.map(([x, y, z, h], i) => new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationY(i * 2.39)).multiply(new THREE.Matrix4().makeScale(h / s, (h / s) * (0.9 + 0.2 * ((i * 37) % 7) / 7), h / s)));
  }, [g, at]);
  const pre = useMemo(() => new THREE.Matrix4(), []);
  return mats ? <Inst name={name} mats={mats} pre={pre} shadow={shadow} /> : null;
};
// a tree line on a bank or lanka: palmyras and broadleaf trees mixed
export const TreeLine: React.FC<{ palms: [number, number, number, number][]; broad: [number, number, number, number][] }> = ({ palms, broad }) => <><Palmyras at={palms} /><Grove at={broad} /></>;
// a lanka: a low island of silt under grass and scrub, a few trees on its crown (cx, cz centre; rx, rz radii; h height)
export const Lanka: React.FC<{ c: [number, number, number]; rx: number; rz: number; h?: number; ry?: number; m: SiteMats; seed?: number; trees?: number }> = ({ c, rx, rz, h = 1.4, ry = 0, m, seed = 1, trees = 14 }) => {
  const { grass, palms, broad } = useMemo(() => {
    const R = rnd(seed), cs = Math.cos(ry), sn = Math.sin(ry), at = (u: number, v: number): [number, number] => [c[0] + u * rx * cs + v * rz * sn, c[2] - u * rx * sn + v * rz * cs];
    const grass: number[][] = [], palms: [number, number, number, number][] = [], broad: [number, number, number, number][] = [];
    for (let i = 0; i < Math.round(rx * rz * 0.35); i++) { const a = R() * 6.283, r = Math.sqrt(R()) * 0.92, [x, z] = at(Math.cos(a) * r, Math.sin(a) * r); grass.push([x, c[1] + h * Math.sqrt(Math.max(0, 1 - r * r)) - 0.05, z, 0.9 + R() * 1.4]); }
    for (let i = 0; i < trees; i++) { const a = R() * 6.283, r = Math.sqrt(R()) * 0.6, [x, z] = at(Math.cos(a) * r, Math.sin(a) * r), y = c[1] + h * Math.sqrt(1 - r * r) - 0.1; (R() < 0.35 ? palms : broad).push([x, y, z, 15 + R() * 8]); }
    return { grass, palms, broad };
  }, [c, rx, rz, h, ry, seed, trees]);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8C8A5C", roughness: 1 }), []);
  return <>
    <mesh position={c} rotation={[0, ry, 0]} scale={[rx, h, rz]} material={mat} receiveShadow><sphereGeometry args={[1, 48, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
    <Grass at={grass} m={m.grass} />
    <TreeLine palms={palms} broad={broad} />
  </>;
};
