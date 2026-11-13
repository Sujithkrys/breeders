// "How is a bridge built in the sea?" (kathavitu) - TEST FRAMES v2, premium: the real Poly Haven sets of the steel /
// Polavaram films (rusty steel, worn paint, steel plate, concrete, sand, rock), library worker models, lattice-boom
// crawler cranes and a rotary piling rig built part by part. Metres, y up, sea level y = 0.
// The site: sea 14 m deep over 9 m of soft marine clay, 12 m of dense sand, then rock. Each pier stands on a pile cap
// over 6 bored piles of 2.2 m (2 rows of 3, 6.6 m apart) socketed 7 m into the rock.
// Engineering shown: steel casings (made in the yard, brought by barge) shaken down by a vibro hammer from a temporary
// steel trestle; the bore drilled to rock under bentonite slurry; the prefabricated cage lowered; concrete placed
// bottom-up by tremie; a steel box cofferdam hung on the piles, sealed with underwater concrete, pumped dry, and the
// pile cap built in the dry 6 m below the sea.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { SA, makeMats, rnd, worldUV } from "../../steel/src/kit";
import { TexSet } from "../../polavaram/src/kit";
import { KalLight, sunDir } from "../../kaleshwaram/src/env";
import { DowLook, SceneProps } from "../../dowleswaram/src/kit";
import { Model, Person } from "../../steel/src/models";
import { Tg } from "../../steel/src/Frames";

type V3 = [number, number, number];
type Seg = [V3, V3];
const SEABED = -14, CLAY_B = -23, SAND_B = -35, ROCK_B = -120, R = 1.1, PILE_BOT = -42, CASING_BOT = -27;

// ---------- materials: the textured dusk set plus the bridge's own ----------
const useMats = (sa: SA) => useMemo(() => {
  const m = makeMats(sa);
  const tx = (t: TexSet, color: string, x: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ ...t, color, aoMapIntensity: 0.8, ...x });
  const water = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide });
  return {
    ...m,
    conc: weather(tx(sa.concrete, "#D3D9DD", { roughness: 0.9 }), "concrete"), barrier: weather(tx(sa.concrete, "#E3E7E9", { roughness: 0.85 }), "concrete"), concWet: tx(sa.concrete, "#5E5A52", { roughness: 0.5 }), concFresh: tx(sa.concrete, "#B3AFA7", { roughness: 0.75 }),
    concCut: tx(sa.concrete, "#C9C5BC", { roughness: 0.95 }), algae: tx(sa.concrete, "#3D4838", { roughness: 0.55 }), osd: new THREE.MeshStandardMaterial({ normalMap: sa.sheet.normalMap, roughnessMap: sa.sheet.roughnessMap, color: "#A9BDCF", metalness: 0.35, roughness: 0.45 }),
    fender: new THREE.MeshStandardMaterial({ color: "#1B1D1F", roughness: 0.85 }), weld: new THREE.MeshStandardMaterial({ color: "#3A332C", roughness: 0.4, metalness: 0.6, emissive: "#FF7A1A", emissiveIntensity: 0.6 }),
    spark: new THREE.MeshBasicMaterial({ color: "#FFD08A" }), signal: new THREE.MeshBasicMaterial({ color: "#FF5A1F", transparent: true, opacity: 0.8, side: THREE.DoubleSide }),
    plume: new THREE.MeshStandardMaterial({ color: "#6B5A44", transparent: true, opacity: 0.22, depthWrite: false, roughness: 1 }), epoxy: new THREE.MeshStandardMaterial({ color: "#D8D2BF", roughness: 0.35 }),
    membrane: new THREE.MeshStandardMaterial({ color: "#3B3026", roughness: 0.6 }), ghost: new THREE.MeshBasicMaterial({ color: "#FF8A3D", transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide }), arrow: new THREE.MeshBasicMaterial({ color: "#FF5A1F" }),
    pipe: new THREE.MeshStandardMaterial({ color: "#55595D", roughness: 0.5, metalness: 0.2 }), lampHead: new THREE.MeshStandardMaterial({ color: "#3A3D40", roughness: 0.4, metalness: 0.6 }), concWetFresh: tx(sa.concrete, "#B4B1AA", { roughness: 0.3, envMapIntensity: 1.0 }),
    clay: tx(sa.sand, "#5B5245", { roughness: 1 }), sand: tx(sa.sand, "#B49C74", { roughness: 1 }), rockS: tx(sa.rock, "#66625D", { roughness: 1 }),
    casing: weather(tx(sa.rust, "#94725A", { metalness: 0.4, roughness: 0.72, side: THREE.DoubleSide }), "steel"), casingDark: tx(sa.rust, "#5A4638", { metalness: 0.4, roughness: 0.8, side: THREE.DoubleSide }),
    paint: new THREE.MeshStandardMaterial({ normalMap: sa.sheet.normalMap, roughnessMap: sa.sheet.roughnessMap, color: "#E3A11A", metalness: 0.25, roughness: 0.5 }),
    paintRed: new THREE.MeshStandardMaterial({ normalMap: sa.sheet.normalMap, roughnessMap: sa.sheet.roughnessMap, color: "#B23A26", metalness: 0.25, roughness: 0.55 }),
    paintWhite: tx(sa.sheet, "#E4E1DA", { metalness: 0.2, roughness: 0.55 }), boxSteel: weather(tx(sa.sheet, "#5C6266", { metalness: 0.45, roughness: 0.6 }), "steel"), skin: tx(sa.sheet, "#7D7F80", { metalness: 0.45, roughness: 0.6 }),
    deckPlate: tx(sa.plate, "#9A9C9C", { metalness: 0.15, roughness: 0.75 }), rebarT: tx(sa.rust, "#6A4C38", { metalness: 0.5, roughness: 0.6 }),
    water, slurry: new THREE.MeshStandardMaterial({ color: "#6B5134", roughness: 0.4, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide }),
    foamSoft: new THREE.MeshStandardMaterial({ color: "#E8EEEE", roughness: 1, transparent: true, opacity: 0.32, depthWrite: false, alphaMap: foamTex() }),
    foam: new THREE.MeshStandardMaterial({ color: "#F2F5F4", roughness: 1, transparent: true, opacity: 0.7, depthWrite: false, alphaMap: foamTex() }),
    hose: new THREE.MeshStandardMaterial({ color: "#16181A", roughness: 0.65 }), rope: new THREE.MeshStandardMaterial({ color: "#2B2D2F", metalness: 0.7, roughness: 0.35 }),
    glass: new THREE.MeshPhysicalMaterial({ color: "#26343D", roughness: 0.08, metalness: 0.3, clearcoat: 1 }),
    stream: new THREE.MeshStandardMaterial({ color: "#DCE8EA", roughness: 0.2, transparent: true, opacity: 0.8 }), jet: new THREE.MeshStandardMaterial({ color: "#E8F3F5", emissive: "#9FC3CC", emissiveIntensity: 0.2, roughness: 0.1, transparent: true, opacity: 0.5, depthWrite: false }),
    mark: new THREE.MeshStandardMaterial({ color: "#EDEBE4", roughness: 0.7 }), seam: new THREE.MeshBasicMaterial({ color: "#1A1C1F" }),
  };
}, [sa]);
type Mats = ReturnType<typeof useMats>;
const NOISE = `float wh3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float wn3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(wh3(i), wh3(i + vec3(1,0,0)), f.x), mix(wh3(i + vec3(0,1,0)), wh3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(wh3(i + vec3(0,0,1)), wh3(i + vec3(1,0,1)), f.x), mix(wh3(i + vec3(0,1,1)), wh3(i + vec3(1,1,1)), f.x), f.y), f.z); }`;
function weather(mat: THREE.MeshStandardMaterial, kind: "concrete" | "steel" | "marine") {
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWP;")
      .replace("#include <worldpos_vertex>", `#include <worldpos_vertex>
        mat4 wM = modelMatrix;
        #ifdef USE_INSTANCING
          wM = modelMatrix * instanceMatrix;
        #endif
        vWP = (wM * vec4(transformed, 1.0)).xyz;`);
    const body = kind === "steel" ? `
        float pa = wn3(vWP * 0.35) * 0.6 + wn3(vWP * 1.4) * 0.4;
        float st = wn3(vec3((vWP.x + vWP.z) * 3.0, vWP.y * 0.12, 0.0));
        c *= 0.78 + 0.38 * pa;
        c = mix(c, c * vec3(0.62, 0.42, 0.30), 0.55 * smoothstep(0.5, 0.85, st));` : `
        float pa = wn3(vWP * 0.11) * 0.55 + wn3(vWP * 0.6) * 0.3 + wn3(vWP * 3.0) * 0.15;
        float st = wn3(vec3((vWP.x + vWP.z) * 2.1, vWP.y * 0.07, 3.0));
        c *= 0.86 + 0.24 * pa;
        c *= 1.0 - 0.24 * smoothstep(0.58, 0.9, st);
        float tide = smoothstep(2.8, 1.6, vWP.y) * smoothstep(-3.0, -0.6, vWP.y);
        c = mix(c, c * vec3(0.52, 0.55, 0.50), tide * 0.9);
        float alg = smoothstep(1.0, 0.25, vWP.y) * smoothstep(-2.5, -0.3, vWP.y) * (0.55 + 0.45 * wn3(vWP * 1.7));
        c = mix(c, vec3(0.13, 0.16, 0.11), alg * 0.75);`;
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vWP;\n" + NOISE)
      .replace("#include <map_fragment>", `#include <map_fragment>
        vec3 c = diffuseColor.rgb;${body}
        diffuseColor.rgb = c;`);
  };
  mat.customProgramCacheKey = () => "weather-" + kind;
  mat.needsUpdate = true;
  return mat;
}

let foamT: THREE.CanvasTexture | null = null;
function foamTex() {
  if (foamT) return foamT;
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!, R0 = rnd(11);
  g.fillStyle = "#000"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) { const x = R0() * 256, y = R0() * 256, r = 2 + R0() * 9; g.fillStyle = `rgba(255,255,255,${0.15 + R0() * 0.5})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  foamT = new THREE.CanvasTexture(c); foamT.wrapS = foamT.wrapT = THREE.RepeatWrapping; return foamT;
}

// ---------- geometry helpers ----------
// a cylinder whose UVs repeat every `size` metres (smooth normals, unlike worldUV)
function cylG(rt: number, rb: number, h: number, seg = 40, open = false, ts = 0, tl = Math.PI * 2, size = 3) {
  const g = new THREE.CylinderGeometry(rt, rb, h, seg, 1, open, ts, tl), uv = g.attributes.uv, circ = Math.PI * (rt + rb) * (tl / (Math.PI * 2));
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * circ) / size, (uv.getY(i) * h) / size);
  return g;
}
const Cyl: React.FC<{ r: number; r2?: number; y0: number; y1: number; x?: number; z?: number; mat: THREE.Material; half?: boolean; open?: boolean; seg?: number; size?: number; shadow?: boolean }> =
  ({ r, r2, y0, y1, x = 0, z = 0, mat, half, open, seg = 40, size = 3, shadow = true }) => {
    const g = useMemo(() => cylG(r2 ?? r, r, Math.max(0.01, y1 - y0), seg, open, half ? Math.PI / 2 : 0, half ? Math.PI : Math.PI * 2, size), [r, r2, y0, y1, half, open, seg, size]);
    return <mesh geometry={g} material={mat} position={[x, (y0 + y1) / 2, z]} castShadow={shadow} receiveShadow />;
  };
// a world-textured box from its min/max corners
const Bx: React.FC<{ a: V3; b: V3; mat: THREE.Material; size?: number; shadow?: boolean }> = ({ a, b, mat, size = 3, shadow = true }) => {
  const g = useMemo(() => worldUV(new THREE.BoxGeometry(b[0] - a[0], b[1] - a[1], b[2] - a[2]).translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), size), [a[0], a[1], a[2], b[0], b[1], b[2], size]);
  return <mesh geometry={g} material={mat} castShadow={shadow} receiveShadow />;
};
// many thin bars between point pairs, instanced (rebar, lattice, handrails)
const Bars: React.FC<{ segs: Seg[]; r: number; mat: THREE.Material; seg?: number }> = ({ segs, r, mat, seg = 6 }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => new THREE.CylinderGeometry(r, r, 1, seg, 1), [r, seg]);
  useLayoutEffect(() => {
    const im = ref.current; if (!im) return;
    const o = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0), A = new THREE.Vector3(), B = new THREE.Vector3();
    segs.forEach(([a, b], i) => { A.set(...a); B.set(...b); const d = B.clone().sub(A), L = d.length(); o.position.copy(A).add(B).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(up, d.normalize()); o.scale.set(1, Math.max(L, 1e-3), 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
    im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere();
  });
  if (!segs.length) return null;
  return <instancedMesh key={segs.length} ref={ref} args={[geo, mat, segs.length]} castShadow receiveShadow />;
};
const Tube: React.FC<{ pts: V3[]; r: number; mat: THREE.Material }> = ({ pts, r, mat }) => {
  const g = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 48, r, 10), [JSON.stringify(pts), r]);
  return <mesh geometry={g} material={mat} castShadow />;
};

// a slab cut by the section plane z = 0: plan x0..x1, back to zBack (< 0), from y0 to y1, with notches in its front edge
// where the cut passes through round piles (half circles) or a box (rectangle). The notch walls become the bore walls.
type Notch = { x: number; r: number } | { xa: number; xb: number; d: number };
function slabG(x0: number, x1: number, zBack: number, y0: number, y1: number, notches: Notch[], size = 4) {
  const s = new THREE.Shape(), D = -zBack;
  s.moveTo(x0, 0); s.lineTo(x0, D); s.lineTo(x1, D); s.lineTo(x1, 0);
  const key = (n: Notch) => ("x" in n ? n.x : n.xb);
  for (const n of [...notches].sort((p, q) => key(q) - key(p))) {
    if ("x" in n) { s.lineTo(n.x + n.r, 0); s.absarc(n.x, 0, n.r, 0, Math.PI, false); }
    else { s.lineTo(n.xb, 0); s.lineTo(n.xb, n.d); s.lineTo(n.xa, n.d); s.lineTo(n.xa, 0); }
  }
  s.lineTo(x0, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false, curveSegments: 40 });
  g.rotateX(-Math.PI / 2); g.translate(0, y0, 0);
  return worldUV(g, size);
}
const Slab: React.FC<{ x0: number; x1: number; zBack: number; y0: number; y1: number; notches: Notch[]; mat: THREE.Material; size?: number }> = ({ x0, x1, zBack, y0, y1, notches, mat, size = 4 }) => {
  const g = useMemo(() => slabG(x0, x1, zBack, y0, y1, notches, size), [x0, x1, zBack, y0, y1, JSON.stringify(notches), size]);
  return <mesh geometry={g} material={mat} receiveShadow castShadow />;
};
// the sea as a cut volume: clear blue-green at the top, deep blue at the seabed
const WaterVol: React.FC<{ x0: number; x1: number; zBack: number; y0: number; y1: number; notches: Notch[]; m: Mats }> = ({ x0, x1, zBack, y0, y1, notches, m }) => {
  const g = useMemo(() => {
    const g = slabG(x0, x1, zBack, y0, y1, notches, 4), p = g.attributes.position, col = new Float32Array(p.count * 3), top = new THREE.Color("#3C9BB0"), deep = new THREE.Color("#0A2C3C"), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const k = THREE.MathUtils.clamp((p.getY(i) - SEABED) / -SEABED, 0, 1); c.copy(deep).lerp(top, Math.pow(k, 0.8)); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3)); return g;
  }, [x0, x1, zBack, y0, y1, JSON.stringify(notches)]);
  return <mesh geometry={g} material={m.water} renderOrder={2} />;
};
// the seabed section: clay, sand, rock, with the dark seam lines on the cut face, a few boulders on the bed
const Ground: React.FC<{ m: Mats; x0: number; x1: number; zBack: number; piles: number[]; deep?: boolean }> = ({ m, x0, x1, zBack, piles, deep = true }) => {
  const n = piles.map((x) => ({ x, r: R + 0.05 }));
  const stones = useMemo(() => { const r = rnd(5); return Array.from({ length: 40 }, () => [x0 + r() * (x1 - x0), zBack * (0.1 + r() * 0.85), 0.25 + r() * 0.7, r() * 6] as const); }, [x0, x1, zBack]);
  return <group>
    <Slab x0={x0} x1={x1} zBack={zBack} y0={CLAY_B} y1={SEABED} notches={n} mat={m.clay} size={5} />
    <Slab x0={x0} x1={x1} zBack={zBack} y0={SAND_B} y1={CLAY_B} notches={n} mat={m.sand} size={5} />
    {deep ? <Slab x0={x0} x1={x1} zBack={zBack} y0={ROCK_B} y1={SAND_B} notches={n.map((q) => ({ ...q, r: R }))} mat={m.rockS} size={7} /> : null}
    {[SEABED, CLAY_B, ...(deep ? [SAND_B] : [])].map((y) => <mesh key={y} material={m.seam} position={[(x0 + x1) / 2, y, 0.02]}><boxGeometry args={[x1 - x0, 0.1, 0.02]} /></mesh>)}
    {stones.map(([x, z, s, ry], i) => piles.some((p) => Math.abs(p - x) < 2.5 && z > -3) ? null : <mesh key={i} material={m.rockS} position={[x, SEABED + s * 0.3, z]} rotation={[ry, ry * 2, 0]} scale={[s, s * 0.6, s]} castShadow><dodecahedronGeometry args={[1, 0]} /></mesh>)}
  </group>;
};

// ---------- the pile: steel casing, slurry, the prefabricated cage, the concrete; cut in half by the section ----------
type PileStage = { casing: [number, number]; slurry?: [number, number]; conc?: number; cage?: number; bore?: number; starters?: boolean; see?: THREE.Material };
function cageSegs(bot: number, top: number, rr: number): { long: Seg[]; hoops: Seg[] } {
  const long: Seg[] = [], hoops: Seg[] = [], N = 20;
  for (let k = 0; k < N; k++) { const a = (k / N) * Math.PI * 2; long.push([[Math.cos(a) * rr, bot, Math.sin(a) * rr], [Math.cos(a) * rr, top, Math.sin(a) * rr]]); }
  for (let y = bot + 0.4; y < top; y += 0.6) for (let k = 0; k < 24; k++) { const a0 = (k / 24) * Math.PI * 2, a1 = ((k + 1) / 24) * Math.PI * 2; hoops.push([[Math.cos(a0) * (rr + 0.04), y, Math.sin(a0) * (rr + 0.04)], [Math.cos(a1) * (rr + 0.04), y, Math.sin(a1) * (rr + 0.04)]]); }
  return { long, hoops };
}
const Cage: React.FC<{ m: Mats; bot: number; top: number; sonic?: boolean }> = ({ m, bot, top, sonic = true }) => {
  const s = useMemo(() => cageSegs(bot, top, R - 0.2), [bot, top]), jy = top - 4.5;
  const cp = useMemo(() => Array.from({ length: 20 }, (_, k) => { const a = (k / 20) * Math.PI * 2; return [[Math.cos(a) * (R - 0.2), jy - 0.18, Math.sin(a) * (R - 0.2)], [Math.cos(a) * (R - 0.2), jy + 0.18, Math.sin(a) * (R - 0.2)]] as Seg; }), [jy]);
  return <group><Bars segs={s.long} r={0.032} mat={m.rebarT} /><Bars segs={s.hoops} r={0.016} mat={m.rebarT} /><Bars segs={cp} r={0.06} mat={m.steel} />{sonic ? <Bars segs={[[0.6, 0.6], [-0.6, 0.6], [0.6, -0.6], [-0.6, -0.6]].map(([x, z]) => [[x * 0.95, bot + 0.2, z * 0.95], [x * 0.95, top + 0.6, z * 0.95]] as Seg)} r={0.05} mat={m.steel} /> : null}
    {/* spacer rollers that keep the cage centred */}
    {[0, 1, 2, 3].map((k) => <mesh key={k} material={m.concFresh} position={[Math.cos(k * 1.57 + 0.4) * (R - 0.12), bot + 3, Math.sin(k * 1.57 + 0.4) * (R - 0.12)]} rotation={[0, -k * 1.57, Math.PI / 2]}><cylinderGeometry args={[0.1, 0.1, 0.05, 12]} /></mesh>)}
  </group>;
};
const Pile: React.FC<{ m: Mats; x: number; z?: number; st: PileStage; cut?: boolean }> = ({ m, x, z = 0, st, cut }) => {
  const [cb, ct] = st.casing, bot = st.bore ?? PILE_BOT;
  return <group position={[x, 0, z]}>
    <Cyl r={R + 0.03} y0={cb} y1={ct} mat={st.see ?? m.casing} half={cut} open seg={56} size={2.5} shadow={!st.see} />
    {cut ? [-1, 1].map((s) => <mesh key={s} material={m.casingDark} position={[s * (R + 0.015), (cb + ct) / 2, 0.005]}><boxGeometry args={[0.03, ct - cb, 0.01]} /></mesh>) : null}
    {/* a welded ring + lifting lugs at the casing top */}
    {ct > 0 ? <mesh material={m.casingDark} position={[0, ct - 0.25, 0]}><cylinderGeometry args={[R + 0.07, R + 0.07, 0.3, 48, 1, true, cut ? Math.PI / 2 : 0, cut ? Math.PI : Math.PI * 2]} /></mesh> : null}
    {st.conc !== undefined ? <>
      <Cyl r={R - 0.005} y0={bot} y1={st.conc} mat={m.concFresh} half={cut} seg={48} />
      {cut ? <Bx a={[-R, bot, -0.01]} b={[R, st.conc, 0.0]} mat={m.concCut} /> : null}
    </> : null}
    {st.slurry ? <>
      <Cyl r={R - 0.01} y0={st.slurry[0]} y1={st.slurry[1]} mat={m.slurry} half={cut} open={false} seg={48} shadow={false} />
      {cut ? <mesh material={m.slurry} position={[0, (st.slurry[0] + st.slurry[1]) / 2, 0]}><planeGeometry args={[2 * R - 0.02, st.slurry[1] - st.slurry[0]]} /></mesh> : null}
    </> : null}
    {st.cage !== undefined ? <Cage m={m} bot={st.cage} top={st.cage + 34} /> : null}
    {/* the cage's bars left sticking out of the finished pile: they tie it into the pile cap */}
    {st.starters && st.conc !== undefined ? <Bars segs={Array.from({ length: 16 }, (_, k) => { const a = (k / 16) * Math.PI * 2, rr = R - 0.2; return [[Math.cos(a) * rr, st.conc! - 0.2, Math.sin(a) * rr], [Math.cos(a) * rr, st.conc! + 2.4, Math.sin(a) * rr]] as Seg; })} r={0.035} mat={m.rebarT} /> : null}
  </group>;
};

// ---------- machines ----------
// tracked base + revolving house: tracks, carbody, house, cab with glass, counterweight
const CrawlerBase: React.FC<{ m: Mats; len?: number; gauge?: number; house?: boolean; color?: THREE.Material }> = ({ m, len = 7.5, gauge = 4.8, house = true, color }) => {
  const pads = useMemo(() => Array.from({ length: Math.round(len / 0.5) }, (_, i) => -len / 2 + 0.25 + i * 0.5), [len]);
  return <group>
    {[-1, 1].map((s) => <group key={s} position={[0, 0, s * gauge / 2]}>
      <Bx a={[-len / 2 + 0.5, 0.25, -0.45]} b={[len / 2 - 0.5, 1.15, 0.45]} mat={m.darkSteel} />
      {[-len / 2 + 0.55, len / 2 - 0.55].map((xx) => <mesh key={xx} material={m.darkSteel} position={[xx, 0.7, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.55, 0.55, 0.92, 24]} /></mesh>)}
      {pads.map((xx) => <mesh key={xx} material={m.plate} position={[xx, 0.12, 0]} castShadow><boxGeometry args={[0.42, 0.18, 1.0]} /></mesh>)}
    </group>)}
    <Bx a={[-1.6, 1.0, -gauge / 2 + 0.4]} b={[1.6, 1.7, gauge / 2 - 0.4]} mat={m.darkSteel} />
    {house ? <group>
      <Bx a={[-3.2, 1.75, -1.6]} b={[2.4, 4.0, 1.6]} mat={color ?? m.paint} size={2} />
      <Bx a={[-4.6, 1.9, -1.7]} b={[-3.2, 4.3, 1.7]} mat={m.darkSteel} size={2} />
      <Bx a={[0.6, 1.9, 1.6]} b={[2.5, 4.3, 2.7]} mat={color ?? m.paint} size={2} />
      <mesh material={m.glass} position={[2.51, 3.4, 2.15]}><boxGeometry args={[0.04, 1.3, 0.95]} /></mesh>
      <mesh material={m.glass} position={[1.55, 3.4, 2.71]}><boxGeometry args={[1.7, 1.3, 0.04]} /></mesh>
      {Array.from({ length: 6 }, (_, i) => <mesh key={i} material={m.darkSteel} position={[-2.6 + i * 0.35, 3.0, -1.61]}><boxGeometry args={[0.18, 1.6, 0.02]} /></mesh>)}
    </group> : null}
  </group>;
};
// lattice boom along +x (0..L), square section tapering at both ends
function boomSegs(L: number, w = 0.75): { chords: Seg[]; lace: Seg[] } {
  const n = Math.max(6, Math.round(L / 1.9)), chords: Seg[] = [], lace: Seg[] = [];
  const k = (x: number) => (x < L * 0.1 ? 0.5 + (0.5 * x) / (L * 0.1) : x > L * 0.82 ? 1 - (0.5 * (x - L * 0.82)) / (L * 0.18) : 1);
  const C = (i: number, c: number): V3 => { const x = (i / n) * L, h = w * k(x), sy = c === 0 || c === 1 ? 1 : -1, sz = c === 0 || c === 3 ? 1 : -1; return [x, sy * h, sz * h]; };
  for (let i = 0; i < n; i++) for (let c = 0; c < 4; c++) { chords.push([C(i, c), C(i + 1, c)]); lace.push(i % 2 ? [C(i, c), C(i + 1, (c + 1) % 4)] : [C(i, (c + 1) % 4), C(i + 1, c)]); }
  return { chords, lace };
}
// a crawler crane at p whose boom tip stands over `target` (x, z); the hook hangs to hookY. Children hang under the hook.
const Crane: React.FC<{ m: Mats; p: V3; target: [number, number]; L: number; hookY: number; children?: React.ReactNode }> = ({ m, p, target, L, hookY, children }) => {
  const dx = target[0] - p[0], dz = target[1] - p[2], dist = Math.hypot(dx, dz), yaw = Math.atan2(-dz, dx);
  const foot: V3 = [2.0, 3.6, 0], a = Math.acos(THREE.MathUtils.clamp((dist - foot[0]) / L, 0.05, 0.99));
  const tipL: V3 = [foot[0] + L * Math.cos(a), foot[1] + L * Math.sin(a), 0];
  const tipW = new THREE.Vector3(...tipL).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw).add(new THREE.Vector3(...p));
  const s = useMemo(() => boomSegs(L), [L]);
  const gantry: V3 = [-2.6, 8.2, 0];
  return <>
    <group position={p} rotation={[0, yaw, 0]}>
      <CrawlerBase m={m} />
      <group position={foot} rotation={[0, 0, a]}>
        <Bars segs={s.chords} r={0.09} mat={m.paint} /><Bars segs={s.lace} r={0.04} mat={m.paint} />
        <mesh material={m.paint} position={[L + 0.3, 0, 0]} castShadow><boxGeometry args={[1.2, 0.9, 0.9]} /></mesh>
        <mesh material={m.darkSteel} position={[L + 0.5, -0.3, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.45, 0.45, 0.5, 24]} /></mesh>
      </group>
      <Bars segs={[[[-3.0, 4.0, 1.2], gantry], [[-3.0, 4.0, -1.2], gantry], [[-1.0, 4.0, 0], gantry]]} r={0.12} mat={m.paint} />
      <Bars segs={[[gantry, [tipL[0] - 0.4, tipL[1] + 0.2, 0.3]], [gantry, [tipL[0] - 0.4, tipL[1] + 0.2, -0.3]]]} r={0.035} mat={m.rope} />
    </group>
    <Bars segs={[[[tipW.x, tipW.y - 0.6, tipW.z], [tipW.x, hookY + 1.3, tipW.z]]]} r={0.035} mat={m.rope} />
    <group position={[tipW.x, hookY, tipW.z]}>
      <Bx a={[-0.45, 0.6, -0.25]} b={[0.45, 1.6, 0.25]} mat={m.paint} size={1} />
      <mesh material={m.darkSteel} position={[0, 0.35, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.22, 0.07, 8, 20, Math.PI * 1.5]} /></mesh>
      {children}
    </group>
  </>;
};
// rotary piling rig: crawler, house, the tall mast with the rotary drive, the kelly bar down to the drilling bucket.
// Placed so the kelly runs down the pile axis at (x, z).
const PilingRig: React.FC<{ m: Mats; x: number; z: number; deckY: number; bucketY: number; t: number }> = ({ m, x, z, deckY, bucketY, t }) => {
  const off = 5.2, mastTop = deckY + 27, spin = t * 1.4;
  return <group>
    <group position={[x, deckY, z - off]} rotation={[0, -Math.PI / 2, 0]}>
      <CrawlerBase m={m} len={6.5} gauge={4.2} />
      {/* parallel-link arms holding the mast */}
      <Bars segs={[[[2.2, 3.6, 0.7], [off - 0.6, 5.5, 0.7]], [[2.2, 3.6, -0.7], [off - 0.6, 5.5, -0.7]], [[2.2, 2.4, 0], [off - 0.6, 3.0, 0]]]} r={0.16} mat={m.paint} />
      <Bx a={[off - 0.9, 1.2, -0.5]} b={[off - 0.1, 27, 0.5]} mat={m.paint} size={2} />
      <Bx a={[off - 1.4, 26.6, -0.7]} b={[off + 0.6, 27.6, 0.7]} mat={m.darkSteel} size={2} />
    </group>
    {/* rotary drive on the mast front, kelly bar (two telescopic tubes), the bucket */}
    <group position={[x, 0, z]}>
      <Bx a={[-0.9, deckY + 4.2, -1.0]} b={[0.9, deckY + 6.0, 0.2]} mat={m.paint} size={1.5} />
      <group rotation={[0, spin, 0]}>
        <Cyl r={0.33} y0={Math.max(bucketY + 12, deckY - 6)} y1={mastTop - 0.5} mat={m.steel} seg={8} size={2} />
        <Cyl r={0.24} y0={bucketY + 1.2} y1={Math.max(bucketY + 12, deckY - 6) + 0.5} mat={m.steel} seg={8} size={2} />
        <group position={[0, bucketY, 0]}>
          <Cyl r={R - 0.12} y0={0} y1={1.6} mat={m.darkSteel} seg={36} size={1.5} />
          <mesh material={m.darkSteel} position={[0, 1.75, 0]}><cylinderGeometry args={[0.3, R - 0.2, 0.35, 24]} /></mesh>
          {Array.from({ length: 14 }, (_, k) => { const ang = (k / 14) * Math.PI * 2, rr = 0.3 + (k % 3) * 0.28; return <mesh key={k} material={m.paint} position={[Math.cos(ang) * rr, -0.12, Math.sin(ang) * rr]} rotation={[0.4, ang, 0]}><coneGeometry args={[0.07, 0.3, 6]} /></mesh>; })}
        </group>
      </group>
    </group>
  </group>;
};
// temporary steel trestle: tubular piles, cross beams, plate deck, handrails with toe boards
const Trestle: React.FC<{ m: Mats; x0: number; x1: number; z0: number; z1: number; y: number; t?: number; rails?: ("n" | "s" | "e" | "w")[]; legs?: boolean }> = ({ m, x0, x1, z0, z1, y, rails = ["n", "s", "e", "w"], legs = true }) => {
  const xs = useMemo(() => { const a: number[] = []; for (let x = x0 + 1.5; x <= x1 - 1.4; x += 6) a.push(x); return a; }, [x0, x1]);
  const zs = [z0 + 1.2, z1 - 1.2];
  const rail = useMemo(() => {
    const segs: Seg[] = [], post = (a: V3, b: V3) => { const L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.round(L / 2)); for (let i = 0; i <= n; i++) { const k = i / n, p: V3 = [a[0] + (b[0] - a[0]) * k, y, a[2] + (b[2] - a[2]) * k]; segs.push([p, [p[0], y + 1.1, p[2]]]); } segs.push([[a[0], y + 1.1, a[2]], [b[0], y + 1.1, b[2]]], [[a[0], y + 0.55, a[2]], [b[0], y + 0.55, b[2]]]); };
    if (rails.includes("n")) post([x0, y, z0 + 0.1], [x1, y, z0 + 0.1]);
    if (rails.includes("s")) post([x0, y, z1 - 0.1], [x1, y, z1 - 0.1]);
    if (rails.includes("w")) post([x0 + 0.1, y, z0], [x0 + 0.1, y, z1]);
    if (rails.includes("e")) post([x1 - 0.1, y, z0], [x1 - 0.1, y, z1]);
    return segs;
  }, [x0, x1, z0, z1, y, rails.join("")]);
  return <group>
    <Bx a={[x0, y - 0.25, z0]} b={[x1, y, z1]} mat={m.deckPlate} size={2.4} />
    {xs.map((x) => <group key={x}><Bx a={[x - 0.2, y - 0.3, z0]} b={[x + 0.2, y - 0.25, z1]} mat={m.paint} /><Bx a={[x - 0.03, y - 1.15, z0]} b={[x + 0.03, y - 0.3, z1]} mat={m.paint} /><Bx a={[x - 0.2, y - 1.2, z0]} b={[x + 0.2, y - 1.15, z1]} mat={m.paint} /></group>)}
    {zs.map((z) => <group key={z}><Bx a={[x0, y - 0.3, z - 0.25]} b={[x1, y - 0.25, z + 0.25]} mat={m.darkSteel} /><Bx a={[x0, y - 1.0, z - 0.03]} b={[x1, y - 0.3, z + 0.03]} mat={m.darkSteel} /><Bx a={[x0, y - 1.05, z - 0.25]} b={[x1, y - 1.0, z + 0.25]} mat={m.darkSteel} /></group>)}
    {legs ? <Bars segs={xs.slice(1).flatMap((x, i) => zs.map((z) => [[xs[i], -0.5, z], [x, y - 1.6, z]] as Seg))} r={0.12} mat={m.casing} /> : null}
    {legs ? xs.flatMap((x) => zs.map((z) => <Cyl key={`${x}_${z}`} r={0.45} y0={SAND_B} y1={y - 1.25} x={x} z={z} mat={m.casing} seg={24} />)) : null}
    <Bars segs={rail} r={0.04} mat={m.paint} />
  </group>;
};

// ---------- the bridge: twin-leg-free single columns, hammerhead pier heads, precast segmental box girder ----------
const DECK_Y = 22, SPAN = 50;
const deckG = (x0: number, x1: number) => {
  const s = new THREE.Shape(); [[-8, 0], [8, 0], [8, -0.25], [3.8, -0.6], [3.0, -3.2], [-3.0, -3.2], [-3.8, -0.6], [-8, -0.25]].forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b)));
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.2, x1 - x0 - 0.08), bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 }); g.rotateY(Math.PI / 2); g.translate(x0 + 0.04, DECK_Y - 0.0, 0); return worldUV(g, 5);
};
const headG = () => {
  const s = new THREE.Shape(); [[-5, 0], [5, 0], [5, -1.2], [2.6, -3.4], [-2.6, -3.4], [-5, -1.2]].forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b)));
  const g = new THREE.ExtrudeGeometry(s, { depth: 4.1, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2 }); g.rotateY(Math.PI / 2); g.translate(-2.05, DECK_Y - 3.6, 0); return worldUV(g, 4);
};
const colG = (top: number) => {
  const s = new THREE.Shape(), w = 2.0, d = 2.6, r = 0.7;
  s.moveTo(-w + r, -d); s.lineTo(w - r, -d); s.quadraticCurveTo(w, -d, w, -d + r); s.lineTo(w, d - r); s.quadraticCurveTo(w, d, w - r, d); s.lineTo(-w + r, d); s.quadraticCurveTo(-w, d, -w, d - r); s.lineTo(-w, -d + r); s.quadraticCurveTo(-w, -d, -w + r, -d);
  const g = new THREE.ExtrudeGeometry(s, { depth: top + 1, bevelEnabled: false, curveSegments: 6 }); g.rotateX(-Math.PI / 2); g.translate(0, -1, 0); return worldUV(g, 4);
};
// pot bearing on its plinth: the deck sits on these, never on the concrete directly
const Bearing: React.FC<{ m: Mats; p: V3 }> = ({ m, p }) => <group position={p}>
  <Bx a={[-0.65, 0, -0.65]} b={[0.65, 0.1, 0.65]} mat={m.conc} size={1} />
  <Bx a={[-0.5, 0.1, -0.5]} b={[0.5, 0.16, 0.5]} mat={m.steel} size={1} />
  <Cyl r={0.36} y0={0.16} y1={0.31} mat={m.darkSteel} seg={24} size={1} />
  <Bx a={[-0.56, 0.31, -0.56]} b={[0.56, 0.4, 0.56]} mat={m.steel} size={1} />
  {[-0.45, 0.45].flatMap((a) => [-0.45, 0.45].map((b) => <mesh key={`${a}${b}`} material={m.darkSteel} position={[a, 0.18, b]}><cylinderGeometry args={[0.04, 0.04, 0.1, 8]} /></mesh>))}
</group>;
const Pier: React.FC<{ m: Mats; x: number; top?: number; head?: boolean; t?: number; foam?: boolean; bearings?: number }> = ({ m, x, top = DECK_Y - 7, head = true, t = 3, foam = true, bearings = 4 }) => {
  const col = useMemo(() => colG(top), [top]), hd = useMemo(headG, []);
  return <group position={[x, 0, 0]}>
    <mesh geometry={col} material={m.conc} castShadow receiveShadow />
    {/* deck drain down the column face */}
    <Cyl r={0.1} y0={0.8} y1={top - 0.1} x={1.6} z={2.66} mat={m.pipe} seg={12} />
    
    {head ? <><mesh geometry={hd} material={m.conc} castShadow receiveShadow />
      {[-2.2, 2.2].flatMap((zz) => [-1.2, 1.2].map((xx) => [xx, zz])).slice(0, bearings).map(([xx, zz]) => <Bearing key={`${xx}${zz}`} m={m} p={[xx, DECK_Y - 3.6, zz]} />)}
      {[-4.4, 4.4].map((zz) => <Bx key={zz} a={[-1.7, DECK_Y - 3.6, zz - 0.35]} b={[1.7, DECK_Y - 2.6, zz + 0.35]} mat={m.conc} size={2} />)}
    </> : null}
  </group>;
};
const SEGL = 3.6;
// New Jersey barrier profile along x at lateral position z; side +1 = faces +z (left edge), -1 = faces -z, 0 = double-sided median
const njG = (x0: number, x1: number, z: number, side: number) => {
  const half = (f: number): [number, number][] => [[0.3 * f, 0], [0.18 * f, 0.08], [0.14 * f, 0.33], [0.08 * f, 1.07]];
  const pts: [number, number][] = side === 0 ? [...half(-1), ...half(1).reverse()] : side > 0 ? [[-0.25, 0], [-0.25, 1.07], ...half(1).reverse()] : [...half(-1), [0.25, 1.07], [0.25, 0]];
  const s = new THREE.Shape(); pts.forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b)));
  const g = new THREE.ExtrudeGeometry(s, { depth: x1 - x0, bevelEnabled: false }); g.rotateY(Math.PI / 2); g.translate(x0, DECK_Y + 0.08, z); return worldUV(g, 3);
};
const Deck: React.FC<{ m: Mats; x0: number; x1: number; joints?: [number, number]; lamps?: boolean }> = ({ m, x0, x1, joints, lamps = true }) => {
  const gs = useMemo(() => {
    if (!joints) return [deckG(x0, x1)];
    const a = Math.max(x0, joints[0]), b = Math.min(x1, joints[1]), out: THREE.BufferGeometry[] = [];
    if (a > x0) out.push(deckG(x0, a));
    for (let x = a; x < b - 0.01; x += SEGL) out.push(deckG(x + 0.02, Math.min(b, x + SEGL) - 0.02));
    if (b < x1) out.push(deckG(b, x1));
    return out;
  }, [x0, x1, joints?.[0], joints?.[1]]);
  const L = x1 - x0, ra = joints ? Math.max(x0, joints[0] - 60) : x0, rb = joints ? Math.min(x1, joints[1] + 60) : x1;
  const dash = useMemo(() => Array.from({ length: Math.floor(L / 12) }, (_, i) => x0 + 6 + i * 12), [x0, L]);
  const rail = useMemo(() => {   // steel railing on the outer barriers: posts every 2 m, two rails (near part only)
    const s: Seg[] = [];
    for (const z of [-7.75, 7.75]) { for (let x = ra; x <= rb; x += 2) s.push([[x, DECK_Y + 1.05, z], [x, DECK_Y + 1.6, z]]); s.push([[ra, DECK_Y + 1.6, z], [rb, DECK_Y + 1.6, z]], [[ra, DECK_Y + 1.35, z], [rb, DECK_Y + 1.35, z]]); }
    return s;
  }, [ra, rb]);
  return <group>
    {gs.map((g, i) => <mesh key={i} geometry={g} material={m.conc} castShadow receiveShadow />)}
    <Bx a={[x0, DECK_Y, -7.4]} b={[x1, DECK_Y + 0.08, 7.4]} mat={m.asphalt} size={6} shadow={false} />
    {[[-7.75, 1], [7.75, -1], [0, 0]].map(([z, side]) => <mesh key={z} geometry={njG(x0, x1, z, side)} material={m.barrier} castShadow receiveShadow />)}
    <Bars segs={rail} r={0.045} mat={m.steel} />
    {dash.map((x) => [-3.6, 3.6].map((z) => <mesh key={`${x}${z}`} material={m.mark} position={[x, DECK_Y + 0.09, z]}><boxGeometry args={[4, 0.01, 0.15]} /></mesh>))}
    {[-7.0, 7.0].map((z) => <Bx key={z} a={[x0, DECK_Y + 0.08, z - 0.08]} b={[x1, DECK_Y + 0.09, z + 0.08]} mat={m.mark} shadow={false} />)}
    {lamps ? Array.from({ length: Math.floor(L / 36) }, (_, i) => <group key={i} position={[x0 + 18 + i * 36, DECK_Y + 0.9, 0]}>
      <mesh material={m.steel} position={[0, 5.5, 0]} castShadow><cylinderGeometry args={[0.09, 0.16, 11, 10]} /></mesh>
      {[-1, 1].map((s) => <group key={s}>
        <mesh material={m.steel} position={[0, 10.9, s * 1.0]} rotation={[s * 1.25, 0, 0]}><cylinderGeometry args={[0.06, 0.06, 2.1, 8]} /></mesh>
        <mesh material={m.lampHead} position={[0, 11.15, s * 2.0]}><boxGeometry args={[0.45, 0.16, 0.9]} /></mesh>
      </group>)}
    </group>) : null}
  </group>;
};

const SeaPlane: React.FC<{ ka: SceneProps["ka"]; t: number; rect: [number, number, number, number] }> = ({ ka, t, rect: [x0, x1, z0, z1] }) => {
  const W = x1 - x0, D = z1 - z0;
  const { mat, n1, n2 } = useMemo(() => {
    const mk = (rep: number) => { const n = ka.normals.clone(); n.wrapS = n.wrapT = THREE.RepeatWrapping; n.repeat.set(W / rep, D / rep); n.needsUpdate = true; return n; };
    const n1 = mk(9), n2 = mk(2.6);
    const mat = new THREE.MeshPhysicalMaterial({ color: "#0D2F3B", roughness: 0.16, metalness: 0, normalMap: n1, normalScale: new THREE.Vector2(0.55, 0.55),
      clearcoat: 1, clearcoatRoughness: 0.06, clearcoatNormalMap: n2, clearcoatNormalScale: new THREE.Vector2(0.35, 0.35), envMapIntensity: 1.0, specularIntensity: 0.9 });
    return { mat, n1, n2 };
  }, [ka, W, D]);
  n1.offset.set(t * 0.004, t * 0.022); n2.offset.set(-t * 0.006, t * 0.04);
  return <mesh position={[(x0 + x1) / 2, 0, (z0 + z1) / 2]} rotation={[-Math.PI / 2, 0, 0]} material={mat}><planeGeometry args={[W, D]} /></mesh>;
};
const Sea: React.FC<{ ka: SceneProps["ka"]; t: number; sun: THREE.Vector3; rects?: [number, number, number, number][] }> = ({ ka, t, rects = [[-4000, 4000, -4000, 4000]] }) =>
  <>{rects.map((r, i) => <SeaPlane key={i} ka={ka} t={t} rect={r} />)}</>;
// the user rejected the white wave/foam rings (2026-11-12): Foam draws nothing anywhere
const Foam: React.FC<{ m: Mats; x: number; z: number; r0: number; r1: number; t: number }> = () => null;

// ---------- library models (Meshy, CC0), placed by their working point ----------
// crawler crane (model units: 2 tall; the hook block hangs at x -0.8, 1.124 above the ground): `hook` = world x, z of the
// hook; k = metres per model unit. Children hang under the hook.
const RealCrane: React.FC<{ ground: number; hook: [number, number]; ry?: number; k?: number; children?: React.ReactNode }> = ({ ground, hook, ry = 0, k = 17, children }) => {
  const cx = hook[0] + 0.8 * k * Math.cos(ry), cz = hook[1] - 0.8 * k * Math.sin(ry);
  return <>
    <Model name="b_crawler" h={2 * k} p={[cx, ground, cz]} ry={ry} />
    <group position={[hook[0], ground + 1.124 * k, hook[1]]}>{children}</group>
  </>;
};
// rotary piling rig: its drilling tool hangs at model x -0.69, 0.156 above the ground (model 1.615 tall)
const RealRig: React.FC<{ ground: number; at: [number, number]; ry?: number; k?: number }> = ({ ground, at, ry = 0, k = 16 }) =>
  <Model name="b_rig" h={1.615 * k} p={[at[0] + 0.69 * k * Math.cos(ry), ground, at[1] - 0.69 * k * Math.sin(ry)]} ry={ry} />;
const rigTool = (ground: number, k = 16) => ground + 0.156 * k;
// offshore supply vessel (bow at -x, open aft deck from model x 0.1 to 0.8, deck 0.116 above the keel), 3 m draft
const Vessel: React.FC<{ m: Mats; p: V3; L?: number; ry?: number; casings?: boolean; cages?: boolean; segs?: boolean; segsAt?: number[] }> = ({ m, p, L = 80, ry = 0, casings = true, cages, segs, segsAt = [0.3, 0.55] }) => {
  const k = L / 1.9, deck = -3 + 0.116 * k;
  return <group position={p} rotation={[0, ry, 0]}>
    <Model name="b_barge" L={L} p={[0, -3, 0]} />
    {casings ? <>
      {[[-4.6, 0], [-2.3, 0], [0, 0], [2.3, 0], [4.6, 0], [-3.45, 2.0], [-1.15, 2.0], [1.15, 2.0], [3.45, 2.0], [-2.3, 4.0], [0, 4.0], [2.3, 4.0]].map(([z, y], i) =>
        <mesh key={i} position={[0.45 * k, deck + 0.3 + R + y, z]} rotation={[0, 0, Math.PI / 2]} material={m.casing} castShadow receiveShadow geometry={casingLying} />)}
      {[0.22, 0.37, 0.52, 0.67].map((x) => <Bx key={x} a={[x * k - 0.3, deck, -6.4]} b={[x * k + 0.3, deck + 0.35, 6.4]} mat={m.trunk} />)}
    </> : null}
    {cages ? [-5, 0, 5].map((z) => <group key={z} position={[0.12 * k, deck + R, z]} rotation={[0, 0, -Math.PI / 2]}><Cage m={m} bot={0} top={24} /></group>) : null}
    {segs ? segsAt.map((x) => <Segment key={x} m={m} x={x * k} y={deck + 3.2} />) : null}
  </group>;
};
const casingLying = cylG(R, R, 26, 40, true, 0, Math.PI * 2, 2.5);

// 2 ---------- the casing: shaken into the seabed by a vibro hammer, from the trestle ----------
const VibroHammer: React.FC<{ m: Mats }> = ({ m }) => <group>
  <Bx a={[-1.6, 0, -0.55]} b={[1.6, 0.9, 0.55]} mat={m.paint} size={1.2} />
  {[-1, 1].map((s) => <Bx key={s} a={[s * R - 0.2, -0.5, -0.35]} b={[s * R + 0.2, 0.05, 0.35]} mat={m.darkSteel} size={1} />)}
  <Bx a={[-1.1, 0.9, -0.75]} b={[1.1, 2.9, 0.75]} mat={m.paint} size={1.2} />
  {[-0.55, 0.55].map((xx) => <mesh key={xx} material={m.darkSteel} position={[xx, 1.9, 0.78]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.42, 0.42, 0.1, 28]} /></mesh>)}
  <Bx a={[-0.9, 2.9, -0.6]} b={[0.9, 3.15, 0.6]} mat={m.hose} size={1} />
  <Bx a={[-1.0, 3.15, -0.65]} b={[1.0, 3.9, 0.65]} mat={m.darkSteel} size={1} />
  <mesh material={m.darkSteel} position={[0, 4.25, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.35, 0.1, 10, 24]} /></mesh>
</group>;
export const CasingScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = 2.25, sun = sunDir(ka, az, 0.85);
  const deckY = 4.5, top = 13.5 - 0.15 * t + 0.025 * Math.sin(t * 80), hy = top + 0.5;
  return <>
    <KalLight a={ka} at={[0, 0, 0, 0, 6, 0]} az={az} span={60} sun={3.8} exposure={0.68} minEl={0.85} env={0.7} />
    <Sea ka={ka} t={t} sun={sun} />
    <Trestle m={m} x0={-14} x1={12} z0={-16} z1={-2.0} y={deckY} rails={["n", "w", "e"]} />
    {/* guide frame cantilevered off the trestle edge: two rings of rollers that keep the casing plumb */}
    {[deckY + 0.1, deckY + 2.6].map((y) => <group key={y}>
      {Array.from({ length: 8 }, (_, k) => { const a = (k / 8) * Math.PI * 2; return <mesh key={k} material={m.paint} position={[Math.cos(a) * (R + 0.55), y, Math.sin(a) * (R + 0.55)]} rotation={[0, -a, 0]} castShadow><boxGeometry args={[0.3, 0.35, 1.0]} /></mesh>; })}
      {Array.from({ length: 4 }, (_, k) => { const a = (k / 4) * Math.PI * 2 + 0.4; return <mesh key={k} material={m.darkSteel} position={[Math.cos(a) * (R + 0.2), y, Math.sin(a) * (R + 0.2)]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.18, 0.18, 0.4, 16]} /></mesh>; })}
    </group>)}
    <Bars segs={[[[-2.0, deckY + 0.1, -2.0], [-1.4, deckY + 2.6, -0.9]], [[2.0, deckY + 0.1, -2.0], [1.4, deckY + 2.6, -0.9]], [[-2, deckY + 0.1, -2], [-2, deckY + 0.1, 0]], [[2, deckY + 0.1, -2], [2, deckY + 0.1, 0]]]} r={0.12} mat={m.paint} />
    {/* the casing: 2.2 m steel tube, welded in the yard, brought by barge */}
    <Pile m={m} x={0} st={{ casing: [top - 36, top] }} />
    <group position={[0, hy, 0]}><VibroHammer m={m} /></group>
    <Tube pts={[[1.0, hy + 2.5, -0.7], [2.2, hy + 4, -1.5], [3.4, deckY + 5, -4], [4.5, deckY + 0.4, -8]]} r={0.07} mat={m.hose} />
    <Tube pts={[[0.6, hy + 2.6, -0.7], [1.8, hy + 4.4, -1.8], [3.0, deckY + 5.5, -4.6], [4.0, deckY + 0.4, -8.4]]} r={0.07} mat={m.hose} />
    <RealCrane ground={deckY} hook={[0, 0]} ry={1.25} k={(hy + 4.2 - deckY) / 1.124} />
    {/* power pack on the deck */}
    <Bx a={[3.2, deckY, -11]} b={[7.2, deckY + 2.2, -8.6]} mat={m.paintWhite} size={1.5} />
    <Foam m={m} x={0} z={0} r0={R + 0.03} r1={R + 1.8} t={t} />
    <Person who="worker2" p={[2.6, deckY, -3.4]} ry={-2.4} />
    <Person who="worker4" p={[-2.9, deckY, -4.6]} ry={2.2} />
    <Model name="kaleshwaram/models/engineer1" force h={1.8} p={[5.5, deckY, -5.2]} ry={-1.9} />
    {/* the finished bridge behind, in the haze */}
    <group position={[0, 0, -260]}>{Array.from({ length: 30 }, (_, i) => <Pier key={i} m={m} x={-700 + i * SPAN} />)}<Deck m={m} x0={-710} x1={760} /></group>
  </>;
};

// 1 ---------- the parts arrive: steel casings made in a yard on shore, brought out on a supply vessel by a tug ----------
export const ArriveScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = 2.4, sun = sunDir(ka, az, 0.6), dx = -1.2 * t;
  return <>
    <KalLight a={ka} at={[0, 0, 0, 0, 4, 0]} az={az} span={90} sun={3.8} exposure={0.76} minEl={0.6} env={0.7} />
    <Sea ka={ka} t={t} sun={sun} />
    <Vessel m={m} p={[dx, 0, 0]} ry={0.2} />
    <Model name="b_tug" L={30} p={[dx - 78, 0, 18]} ry={0.2} />
    <Bars segs={[[[dx - 64, 3.2, 15.2], [dx - 39, 4.5, 8.0]]]} r={0.06} mat={m.rope} />
    <Foam m={m} x={dx - 92} z={21} r0={0.5} r1={9} t={t} />
    <Person who="worker2" p={[dx + 14, 2.1, 6.0]} ry={2.2} /><Person who="worker4" p={[dx + 24, 2.1, -5.4]} ry={-2.4} />
    {/* where they are going: the trestle and the piers already standing, the finished bridge behind */}
    <group position={[-60, 0, -150]}>
      <Trestle m={m} x0={-20} x1={30} z0={-12} z1={6} y={4.5} />
      {PX.map((x) => <Pile key={x} m={m} x={x} st={{ casing: [CASING_BOT, 6] }} />)}
      <RealRig ground={4.5} at={[6.6, 0]} ry={Math.PI / 2} />
    </group>
    <group position={[0, 0, -230]}>{Array.from({ length: 30 }, (_, i) => <Pier key={i} m={m} x={-1500 + i * SPAN} />)}<Deck m={m} x0={-1510} x1={-48} /></group>
  </>;
};
// 3b ---------- the rig on the casing: drilling inside the steel tube ----------
export const RigScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = 2.2, sun = sunDir(ka, az, 0.85), deckY = 4.5, spin = t * 1.4;
  return <>
    <KalLight a={ka} at={[0, 0, 0, -4, 6, -4]} az={az} span={50} sun={3.8} exposure={0.78} minEl={0.85} env={0.7} />
    <Sea ka={ka} t={t} sun={sun} />
    <Trestle m={m} x0={-18} x1={14} z0={-24} z1={-1.8} y={deckY} rails={["n", "w", "e"]} />
    {[-6.6, 0, 6.6].map((x) => <Pile key={x} m={m} x={x} st={{ casing: [CASING_BOT, deckY + 1.5] }} />)}
    <RealRig ground={deckY} at={[0, 0]} ry={Math.PI / 2} />
    <group rotation={[0, spin, 0]}><Cyl r={0.3} y0={deckY - 2} y1={rigTool(deckY)} mat={m.steel} seg={10} size={2} /></group>
    {/* spoil: wet clay the bucket brings up, dumped beside the casing */}
    {[[-2.6, -3.2, 1.0], [-3.4, -4.0, 0.7], [-2.2, -4.4, 0.6]].map(([x, z, s], i) => <mesh key={i} material={m.clay} position={[x, deckY + 0.2, z]} scale={[s * 1.6, s * 0.6, s * 1.3]} castShadow><dodecahedronGeometry args={[1, 1]} /></mesh>)}
    <Foam m={m} x={0} z={0} r0={R + 0.03} r1={R + 0.8} t={t} />
    <Person who="worker2" p={[3.2, deckY, -3.0]} ry={-2.3} /><Person who="worker4" p={[-4.6, deckY, -2.6]} ry={2.0} />
    <Model name="kaleshwaram/models/engineer1" force h={1.8} p={[5.2, deckY, -6.5]} ry={-1.8} />
    <group position={[0, 0, -260]}>{Array.from({ length: 30 }, (_, i) => <Pier key={i} m={m} x={-700 + i * SPAN} />)}<Deck m={m} x0={-710} x1={760} /></group>
  </>;
};

// 3 ---------- the section: three piles at three stages (drilling to rock, the cage going in, concrete from the bottom) ----------
const P3 = [-12, 0, 12];
export const SectionScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = 2.0, sun = sunDir(ka, az, 0.8), deckY = 4.5;
  const bucket = PILE_BOT + 0.2, kc = 17, cageBot = deckY + 1.124 * kc - 1.6 - 34 - 0.2 * t, concTop = -24 + 0.3 * t;
  return <>
    <KalLight a={ka} at={[0, -12, 0, 0, -12, 0]} az={az} span={90} sun={3.6} exposure={0.78} minEl={0.8} env={0.7} />
    <Sea ka={ka} t={t} sun={sun} rects={[[-4000, 4000, -4000, 0]]} />
    <Ground m={m} x0={-60} x1={60} zBack={-40} piles={P3} />
    <WaterVol m={m} x0={-60} x1={60} zBack={-40} y0={SEABED} y1={-0.05} notches={P3.map((x) => ({ x, r: R + 0.04 }))} />
    {/* A: drilling (casing to the sand, open bore below full of slurry, the bucket at the rock) */}
    <Pile m={m} x={-12} cut st={{ casing: [CASING_BOT, deckY + 1.5], slurry: [bucket + 1.8, 1.0] }} />
    <Pile m={m} x={-12} cut st={{ casing: [CASING_BOT, CASING_BOT], slurry: [PILE_BOT, bucket] }} />
    {/* B: the prefabricated cage lowered into the slurry-filled bore */}
    <Pile m={m} x={0} cut st={{ casing: [CASING_BOT, deckY + 1.5], slurry: [PILE_BOT, 1.0], cage: cageBot }} />
    {/* C: concrete through the tremie pipe, rising from the bottom, the slurry pushed up and pumped off */}
    <Pile m={m} x={12} cut st={{ casing: [CASING_BOT, deckY + 1.5], conc: concTop, slurry: [concTop, 1.0], cage: PILE_BOT + 0.5 }} />
    <Cyl r={0.15} y0={concTop - 2.5} y1={deckY + 6} x={12} z={-0.3} mat={m.steel} seg={16} />
    <group position={[12, deckY + 6, -0.3]}><mesh material={m.paint} position={[0, 1, 0]} castShadow><cylinderGeometry args={[1.2, 0.2, 2, 24, 1, true]} /></mesh></group>
    <Trestle m={m} x0={-30} x1={30} z0={-22} z1={-1.6} y={deckY} rails={["n", "w", "e"]} />
    <RealRig ground={deckY} at={[-12, 0]} ry={Math.PI / 2} />
    <group rotation={[0, t * 1.4, 0]} position={[-12, 0, 0]}>
      <Cyl r={0.3} y0={bucket + 1.6} y1={rigTool(deckY)} mat={m.steel} seg={10} size={2} />
      <Cyl r={R - 0.12} y0={bucket} y1={bucket + 1.6} mat={m.darkSteel} seg={36} size={1.5} />
    </group>
    <RealCrane ground={deckY} hook={[0, -0.2]} ry={Math.PI / 2} k={kc} />
    <Bars segs={[[[0, deckY + 1.124 * kc, -0.2], [0, cageBot + 34, -0.2]]]} r={0.03} mat={m.rope} />
    <Crane m={m} p={[22, deckY, -15]} target={[12, -0.3]} L={36} hookY={deckY + 9.4} />
    <Person who="worker2" p={[-4, deckY, -4]} ry={-2.6} /><Person who="worker4" p={[5.5, deckY, -3.2]} ry={2.6} />
    <Model name="kaleshwaram/models/engineer1" force h={1.8} p={[16, deckY, -3.6]} ry={-2.2} />
  </>;
};

// 4/5 ---------- the cofferdam: a steel box hung on the piles, sealed, pumped dry, the pile cap built 6 m below the sea ----------
const CX = 12, CZB = -11.3, CZF = 4.7, WALL = 1.0, CBOT = -8.5, CTOP = 3.0, SEAL_T = -5.7;
const PX = [-6.6, 0, 6.6], PZ = [0, -6.6];
const CAP_TOP = SEAL_T + 4.7;
const Cofferdam: React.FC<{ m: Mats; cut?: boolean; t: number; pour?: number; bare?: boolean; sealTop?: number }> = ({ m, cut, t, pour, bare, sealTop }) => {
  const sT = sealTop ?? SEAL_T;
  const zf = cut ? 0 : CZF, zfi = cut ? 0 : CZF - WALL;
  const ribs = useMemo(() => { const a: number[] = []; for (let x = -CX + 0.8; x < CX; x += 1.6) a.push(x); return a; }, []);
  const mat = useMemo(() => {   // the cap's bottom mat: two layers of bars over the floor, laid from the back wall forward
    const s: Seg[] = [], y = SEAL_T + 0.25, xe = pour !== undefined ? CX - WALL - 0.3 : 3.5;
    for (let z = CZB + WALL + 0.3; z < zfi - 0.2; z += 0.3) s.push([[-CX + WALL + 0.3, y, z], [xe, y, z]]);
    for (let x = -CX + WALL + 0.3; x < xe; x += 0.3) s.push([[x, y + 0.07, CZB + WALL + 0.3], [x, y + 0.07, zfi - 0.2]]);
    return s;
  }, [zfi, pour !== undefined]);
  const starters = useMemo(() => { const s: Seg[] = []; for (const x of PX) for (const z of PZ) for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2, rr = R - 0.18; if (cut && z === 0 && Math.sin(a) > 0.05) continue; s.push([[x + Math.cos(a) * rr, SEAL_T + 1.2, z + Math.sin(a) * rr], [x + Math.cos(a) * (rr + 0.35), SEAL_T + 3.4, z + Math.sin(a) * (rr + 0.35)]]); } return s; }, [cut]);
  const ladder = useMemo(() => { const s: Seg[] = [[[-8.6, SEAL_T, CZB + WALL + 0.15], [-8.6, CTOP + 1, CZB + WALL + 0.15]], [[-8.0, SEAL_T, CZB + WALL + 0.15], [-8.0, CTOP + 1, CZB + WALL + 0.15]]]; for (let y = SEAL_T + 0.3; y < CTOP + 0.8; y += 0.3) s.push([[-8.6, y, CZB + WALL + 0.15], [-8.0, y, CZB + WALL + 0.15]]); return s; }, []);
  const wallX = (s: number) => <group key={s}>
    <Bx a={[s > 0 ? CX - 0.05 : -CX, CBOT, CZB]} b={[s > 0 ? CX : -CX + 0.05, CTOP, zf]} mat={m.casing} size={3} />
    <Bx a={[s > 0 ? CX - WALL : -CX + WALL - 0.05, CBOT, CZB + WALL]} b={[s > 0 ? CX - WALL + 0.05 : -CX + WALL, CTOP, zfi]} mat={m.skin} size={3} />
    <Bx a={[s > 0 ? CX - WALL : -CX, CTOP - 0.05, CZB]} b={[s > 0 ? CX : -CX + WALL, CTOP + 0.06, zf]} mat={m.deckPlate} size={2} />
    {cut ? Array.from({ length: 8 }, (_, i) => <Bx key={i} a={[s > 0 ? CX - WALL : -CX, CBOT + 0.6 + i * 1.5, -1.2]} b={[s > 0 ? CX : -CX + WALL, CBOT + 0.66 + i * 1.5, 0]} mat={m.casingDark} size={2} />) : null}
  </group>;
  const wallZ = (z: number, zi: number) => <group key={z}>
    <Bx a={[-CX, CBOT, z - 0.05]} b={[CX, CTOP, z]} mat={m.casing} size={3} />
    <Bx a={[-CX + WALL, CBOT, zi]} b={[CX - WALL, CTOP, zi + 0.05]} mat={m.skin} size={3} />
    <Bx a={[-CX, CTOP - 0.05, Math.min(z, zi)]} b={[CX, CTOP + 0.06, Math.max(z, zi)]} mat={m.deckPlate} size={2} />
  </group>;
  return <group>
    {wallX(-1)}{wallX(1)}
    {wallZ(CZB + 0.05, CZB + WALL - 0.05)}
    {!cut ? wallZ(CZF, CZF - WALL) : null}
    {/* vertical stiffener ribs on the outside, above the water */}
    {ribs.map((x) => <Bx key={x} a={[x - 0.08, -0.6, CZB - 0.25]} b={[x + 0.08, CTOP, CZB]} mat={m.casingDark} size={2} />)}
    {/* bottom plate, then the seal: concrete placed under water to plug the gaps round the piles */}
    {cut ? <>
      <Slab x0={-CX} x1={CX} zBack={CZB} y0={CBOT} y1={CBOT + 0.3} notches={PX.map((x) => ({ x, r: R + 0.03 }))} mat={m.darkSteel} size={2} />
      <Slab x0={-CX + WALL} x1={CX - WALL} zBack={CZB + WALL} y0={CBOT + 0.3} y1={sT} notches={PX.map((x) => ({ x, r: R + 0.03 }))} mat={m.concCut} size={3} />
    </> : <>
      <Bx a={[-CX, CBOT, CZB]} b={[CX, CBOT + 0.3, CZF]} mat={m.darkSteel} />
      <Bx a={[-CX + WALL, CBOT + 0.3, CZB + WALL]} b={[CX - WALL, sT, CZF - WALL]} mat={m.concFresh} size={3} />
    </>}
    {!bare ? <>
    {/* wet stain on the inner walls just above the floor */}
    {[-1, 1].map((s) => <Bx key={s} a={[s > 0 ? CX - WALL - 0.01 : -CX + WALL, SEAL_T, CZB + WALL]} b={[s > 0 ? CX - WALL : -CX + WALL + 0.01, SEAL_T + 0.9, zfi]} mat={m.casingDark} shadow={false} />)}
    {/* pile heads trimmed to level, the starter bars standing up into the future cap */}
    {PX.flatMap((x) => PZ.map((z) => <Cyl key={`${x}_${z}`} r={R} y0={SEAL_T} y1={SEAL_T + 1.2} x={x} z={z} mat={m.concFresh} half={cut && z === 0} />))}
    {cut ? PX.map((x) => <Bx key={x} a={[x - R, SEAL_T, -0.01]} b={[x + R, SEAL_T + 1.2, 0]} mat={m.concCut} />) : null}
    <Bars segs={starters} r={0.03} mat={m.rebarT} />
    <Bars segs={mat} r={0.016} mat={m.rebarT} />
    </> : null}
    {/* bracing frame: walers round the walls and two struts across */}
    {[-1, 1].map((s) => <Bx key={s} a={[s > 0 ? CX - WALL - 0.6 : -CX + WALL, 0.2, CZB + WALL]} b={[s > 0 ? CX - WALL : -CX + WALL + 0.6, 0.9, zfi]} mat={m.boxSteel} size={1.5} />)}
    <Bx a={[-CX + WALL, 0.2, CZB + WALL]} b={[CX - WALL, 0.9, CZB + WALL + 0.6]} mat={m.boxSteel} size={1.5} />
    <Bars segs={[[[-CX + WALL + 0.6, 0.55, -3.3], [CX - WALL - 0.6, 0.55, -3.3]]]} r={0.25} mat={m.boxSteel} seg={20} />
    <Bars segs={ladder} r={0.035} mat={m.boxSteel} />
    {!bare ? <>
    {/* the dewatering pump in its sump, the discharge hose over the wall, water thrown back into the sea */}
    <Cyl r={0.35} y0={SEAL_T} y1={SEAL_T + 1.1} x={-9.8} z={-9.2} mat={m.paintRed} seg={20} />
    <Tube pts={[[-9.8, SEAL_T + 1.1, -9.2], [-10.4, -1, -9.6], [-10.6, CTOP + 0.6, -10.4], [-10.8, CTOP + 0.8, -11.8], [-10.8, CTOP - 0.4, -12.6]]} r={0.14} mat={m.hose} />
    <Tube pts={[[-10.8, CTOP - 0.5, -12.6], [-10.8, CTOP - 1.4, -13.4], [-10.8, 0.05, -14.3]]} r={0.18} mat={m.stream} />
    <Foam m={m} x={-10.8} z={-14.4} r0={0.1} r1={1.6} t={t} />
    </> : null}
    {bare ? null : pour !== undefined ? <CapPour m={m} pour={pour} t={t} zfi={zfi} /> : <>
      {/* people at work on the dry floor */}
      <Person who="worker2" p={[-4.5, SEAL_T + 0.35, -3.3]} ry={0.7} />
      <Person who="worker4" p={[1.8, SEAL_T + 0.35, -8.5]} ry={2.6} />
      <Model name="kaleshwaram/models/engineer1" force h={1.8} p={[8.5, SEAL_T, -2.0]} ry={-2.0} />
      <Person who="man1" p={[-1.5, SEAL_T + 0.35, -1.6]} ry={-0.5} />
    </>}
  </group>;
};
// the pile cap poured in the dry: the top mat, the pier's starter bars, fresh concrete rising, the pump boom and hose
const CapPour: React.FC<{ m: Mats; pour: number; t: number; zfi: number }> = ({ m, pour, t, zfi }) => {
  const x0 = -CX + WALL + 0.3, x1 = CX - WALL - 0.3, z0 = CZB + WALL + 0.3, z1 = zfi - 0.3, yT = CAP_TOP - 0.3;
  const top = useMemo(() => { const g: Seg[] = []; for (let z = z0; z < z1; z += 0.3) g.push([[x0, yT, z], [x1, yT, z]]); for (let x = x0; x < x1; x += 0.3) g.push([[x, yT + 0.07, z0], [x, yT + 0.07, z1]]); return g; }, [z1]);
  const col = useMemo(() => {   // the pier's bars: a ring of bars round the column outline, standing 4 m out of the cap
    const g: Seg[] = [], w = 1.8, d = 2.4;
    for (let x = -w; x <= w + 0.01; x += 0.3) for (const z of [-d, d]) g.push([[x, SEAL_T + 0.4, z - 3.3], [x, CAP_TOP + 4, z - 3.3]]);
    for (let z = -d + 0.3; z < d - 0.01; z += 0.3) for (const x of [-w, w]) g.push([[x, SEAL_T + 0.4, z - 3.3], [x, CAP_TOP + 4, z - 3.3]]);
    for (let y = CAP_TOP + 0.4; y < CAP_TOP + 4; y += 0.6) g.push([[-w, y, -d - 3.3], [w, y, -d - 3.3]], [[-w, y, d - 3.3], [w, y, d - 3.3]], [[-w, y, -d - 3.3], [-w, y, d - 3.3]], [[w, y, -d - 3.3], [w, y, d - 3.3]]);
    return g;
  }, []);
  const hx = 1.5 + 1.2 * Math.sin(t * 0.5), hz = -6.5;
  return <>
    <Bx a={[-CX + WALL, SEAL_T, CZB + WALL]} b={[CX - WALL, pour, zfi]} mat={m.concWetFresh} size={3} />
    <Bars segs={top} r={0.018} mat={m.rebarT} />
    <Bars segs={col} r={0.032} mat={m.rebarT} />
    {/* the concrete pump's boom reaching over the wall, its rubber end hose down into the pour */}
    <Bars segs={[[[-6, 18, -30], [-2, 22, -18]], [[-2, 22, -18], [hx, 16, -9]], [[hx, 16, -9], [hx, 9, hz]]]} r={0.28} mat={m.paintRed} seg={10} />
    <Tube pts={[[hx, 9, hz], [hx + 0.2, 6, hz], [hx, pour + 0.4, hz + 0.2]]} r={0.13} mat={m.hose} />
    <mesh material={m.concWetFresh} position={[hx, pour + 0.05, hz + 0.2]} scale={[1.4, 0.25, 1.4]}><sphereGeometry args={[1, 20, 10]} /></mesh>
    {/* the gang on walking boards over the top mat, one with a poker vibrator */}
    <Bx a={[-6, yT + 0.12, -8]} b={[6, yT + 0.16, -7.4]} mat={m.trunk} />
    <Person who="worker2" p={[hx + 1.2, yT + 0.16, -7.7]} ry={2.8} />
    <Person who="worker4" p={[-3, yT + 0.16, -7.7]} ry={0.4} />
    <Model name="kaleshwaram/models/engineer1" force h={1.8} p={[6.5, yT + 0.16, -1.0]} ry={-2.2} />
    <Tube pts={[[-3.3, yT + 1.2, -7.3], [-3.6, yT + 0.4, -6.8], [-3.6, pour - 0.6, -6.6]]} r={0.04} mat={m.hose} />
  </>;
};
// piles below the box: casings through the water into the seabed, concrete inside
const PilesBelow: React.FC<{ m: Mats; cut?: boolean }> = ({ m, cut }) => <>
  {PX.flatMap((x) => PZ.map((z) => <Pile key={`${x}_${z}`} m={m} x={x} z={z} cut={cut && z === 0} st={{ casing: [CASING_BOT, CBOT], conc: CBOT }} />))}
</>;
export const cofferdamPour: React.FC<SceneProps> = (p) => <CofferdamPourScene {...p} />;
export const cofferdamScene = (cut: boolean): React.FC<SceneProps> => ({ ka, sa, t }) => {
  const m = useMats(sa), az = cut ? 2.0 : 2.3, sun = sunDir(ka, az, 0.85);
  const box: [number, number, number, number][] = cut
    ? [[-4000, 4000, -4000, CZB], [-4000, -CX, CZB, 0], [CX, 4000, CZB, 0]]
    : [[-4000, 4000, -4000, CZB], [-4000, 4000, CZF, 4000], [-4000, -CX, CZB, CZF], [CX, 4000, CZB, CZF]];
  const hook = 9.5 + 0.5 * Math.sin(t * 0.5);
  return <>
    <KalLight a={ka} at={[0, -4, -3, 0, -4, -3]} az={az} span={70} sun={3.7} exposure={0.78} minEl={0.85} env={0.75} />
    <Sea ka={ka} t={t} sun={sun} rects={box} />
    <Cofferdam m={m} cut={cut} t={t} />
    <PilesBelow m={m} cut={cut} />
    {cut ? <>
      {[-8, -3.5, 3.5, 8].map((x) => <Arrow key={x} m={m} p={[x, CBOT - 3.6, 0.3]} dir={[0, 1, 0]} len={2.6} />)}
      {[-6, -3].map((y) => <Arrow key={y} m={m} p={[CX + 5, y, 0.3]} dir={[-1, 0, 0]} len={3.4} />)}
      <Ground m={m} x0={-50} x1={50} zBack={-40} piles={PX} deep={false} />
      <WaterVol m={m} x0={-50} x1={50} zBack={-40} y0={SEABED} y1={CBOT} notches={PX.map((x) => ({ x, r: R + 0.04 }))} />
      <WaterVol m={m} x0={-50} x1={50} zBack={-40} y0={CBOT} y1={-0.05} notches={[{ xa: -CX - 0.02, xb: CX + 0.02, d: -CZB + 0.02 }]} />
    </> : <>
      {/* the trestle and the crane behind, swinging in a bundle of bars */}
      <Trestle m={m} x0={-26} x1={26} z0={-34} z1={-15} y={4.5} rails={["s", "w", "e"]} />
      <RealCrane ground={4.5} hook={[3, -9]} ry={Math.PI / 2 + 0.3} k={17}>
        <group position={[0, hook - 4.5 - 19.1, 0]}>
        {[-0.5, 0.5].map((s) => <mesh key={s} material={m.rope} position={[s * 2, -0.9, 0]} rotation={[0, 0, s * 1.0]}><cylinderGeometry args={[0.025, 0.025, 2.6, 6]} /></mesh>)}
        <Bars segs={Array.from({ length: 14 }, (_, i) => [[-4.5, -2.0 - (i % 3) * 0.07, -0.3 + (i % 5) * 0.12], [4.5, -2.0 - (i % 3) * 0.07, -0.3 + (i % 5) * 0.12]] as Seg)} r={0.028} mat={m.rebarT} />
      </group>
      </RealCrane>
      <Bars segs={[[[3, 4.5 + 19.1, -9], [3, hook + 0.2, -9]]]} r={0.03} mat={m.rope} />
      {/* the next pier along: finished column; the bridge beyond */}
      <group position={[0, 0, 0]}><Pier m={m} x={-SPAN} /><Pier m={m} x={-2 * SPAN} /><Pier m={m} x={-3 * SPAN} /><Deck m={m} x0={-4 * SPAN} x1={-SPAN + 2.5} /></group>
    </>}
  </>;
};

// 1 ---------- the site: the finished bridge behind, the construction front: pier rising, cofferdam, piling, a barge of casings ----------
const Barge: React.FC<{ m: Mats; p: V3; ry?: number }> = ({ m, p, ry = 0 }) => {
  const hull = useMemo(() => { const s = new THREE.Shape(); [[-22, 0], [18, 0], [24, 3.6], [-22, 3.6]].forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b))); const g = new THREE.ExtrudeGeometry(s, { depth: 14, bevelEnabled: false }); g.translate(0, -1.6, -7); return worldUV(g, 3); }, []);
  return <group position={p} rotation={[0, ry, 0]}>
    <mesh geometry={hull} material={m.rustDark} castShadow receiveShadow />
    <Bx a={[-22, 1.95, -7]} b={[21, 2.05, 7]} mat={m.deckPlate} size={2.5} />
    {/* steel casings, 36 m long, stacked on timber dunnage */}
    {[[-2.4, 0], [0, 0], [2.4, 0], [-1.2, 2.1], [1.2, 2.1]].map(([z, y], i) => <mesh key={i} material={m.casing} position={[-1, 2.05 + R + y, z]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[R, R, 34, 40, 1, true]} /></mesh>)}
    {[-14, -4, 6, 14].map((x) => <Bx key={x} a={[x - 0.3, 2.05, -4]} b={[x + 0.3, 2.3, 4]} mat={m.trunk} />)}
  </group>;
};
const Tug: React.FC<{ m: Mats; p: V3; ry?: number }> = ({ m, p, ry = 0 }) => {
  const hull = useMemo(() => { const s = new THREE.Shape(); [[-9, 0], [7, 0], [11, 2.8], [-9.5, 2.8]].forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b))); const g = new THREE.ExtrudeGeometry(s, { depth: 7, bevelEnabled: false }); g.translate(0, -1.2, -3.5); return worldUV(g, 2); }, []);
  return <group position={p} rotation={[0, ry, 0]}>
    <mesh geometry={hull} material={m.navy} castShadow />
    <Bx a={[-9.6, 1.4, -3.6]} b={[11, 1.6, 3.6]} mat={m.paintRed} size={2} />
    <Bx a={[-2, 1.6, -2.4]} b={[5, 4.4, 2.4]} mat={m.paintWhite} size={2} />
    <Bx a={[0, 4.4, -1.9]} b={[4.4, 6.6, 1.9]} mat={m.paintWhite} size={2} />
    <mesh material={m.glass} position={[4.42, 5.6, 0]}><boxGeometry args={[0.04, 0.9, 3.4]} /></mesh>
    <Bx a={[-1.4, 4.4, -0.6]} b={[-0.2, 7.2, 0.6]} mat={m.paintRed} size={1} />
  </group>;
};
export const SiteScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = 2.55, sun = sunDir(ka, az, 0.12);
  // pier 0: column rising inside its climbing formwork; pier +50: cofferdam; pier +100: piling from the trestle
  return <>
    <KalLight a={ka} at={[0, 0, 0, 60, 0, 0]} az={az} span={260} sun={3.7} exposure={0.64} minEl={0.12} env={0.6} />
    <Sea ka={ka} t={t} sun={sun} rects={[[-4000, 4000, -4000, CZB], [-4000, 4000, CZF, 4000], [-4000, SPAN - CX, CZB, CZF], [SPAN + CX, 4000, CZB, CZF]]} />
    {Array.from({ length: 40 }, (_, i) => <Pier key={i} m={m} x={-SPAN * (i + 1)} />)}
    <Deck m={m} x0={-SPAN * 41} x1={-SPAN + 2.5} />
    {/* the deck-erection gantry at the end of the finished deck */}
    <group position={[-SPAN, DECK_Y + 1.0, 0]}>
      {[-1, 1].map((s) => <Bars key={s} segs={boomSegs(70, 1.1).chords.map(([a, b]) => [[a[0] - 30, a[1] + 5, a[2] + s * 5.5], [b[0] - 30, b[1] + 5, b[2] + s * 5.5]] as Seg)} r={0.14} mat={m.paint} />)}
      {[-1, 1].map((s) => <Bars key={`l${s}`} segs={boomSegs(70, 1.1).lace.map(([a, b]) => [[a[0] - 30, a[1] + 5, a[2] + s * 5.5], [b[0] - 30, b[1] + 5, b[2] + s * 5.5]] as Seg)} r={0.06} mat={m.paint} />)}
      {[-28, 2, 38].map((x) => <Bars key={x} segs={[[[x, 0, -5.5], [x, 5, -5.5]], [[x, 0, 5.5], [x, 5, 5.5]], [[x, 5, -5.5], [x, 5, 5.5]]]} r={0.3} mat={m.paint} />)}
    </group>
    <Pier m={m} x={0} top={8} head={false} />
    <group position={[0, 8, 0]}>
      <Bx a={[-3.2, -3.4, -3.8]} b={[3.2, 1.6, -3.5]} mat={m.paintWhite} size={2} /><Bx a={[-3.2, -3.4, 3.5]} b={[3.2, 1.6, 3.8]} mat={m.paintWhite} size={2} />
      <Bx a={[-3.2, -3.4, -3.8]} b={[-2.9, 1.6, 3.8]} mat={m.paintWhite} size={2} /><Bx a={[2.9, -3.4, -3.8]} b={[3.2, 1.6, 3.8]} mat={m.paintWhite} size={2} />
      <Bx a={[-3.6, 1.6, -4.2]} b={[3.6, 1.75, 4.2]} mat={m.deckPlate} size={2} />
    </group>
    <group position={[SPAN, 0, 0]}><Cofferdam m={m} t={t} /></group>
    <Trestle m={m} x0={SPAN + 13} x1={2 * SPAN + 16} z0={-12} z1={-1.6} y={4.5} />
    {PX.map((x) => <Pile key={x} m={m} x={2 * SPAN + x} st={{ casing: [CASING_BOT, 6] }} />)}
    <PilingRig m={m} x={2 * SPAN - 6.6} z={0} deckY={4.5} bucketY={-20} t={t} />
    <Crane m={m} p={[2 * SPAN + 8, 4.5, -8]} target={[2 * SPAN + 6.6, 0]} L={36} hookY={14}><VibroHammer m={m} /></Crane>
    <Barge m={m} p={[2 * SPAN + 40, 0, -42]} ry={-0.25} />
    <Tug m={m} p={[2 * SPAN + 86, 0, -56]} ry={-0.25} />
    <Model name="ship" L={190} p={[-900, 0, -1400]} ry={0.3} />
  </>;
};

// the pile cap being poured inside the cofferdam
const CofferdamPourScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = 2.3, sun = sunDir(ka, az, 0.85);
  return <>
    <KalLight a={ka} at={[0, -4, -3, 0, -4, -3]} az={az} span={70} sun={3.7} exposure={0.78} minEl={0.85} env={0.75} />
    <Sea ka={ka} t={t} sun={sun} rects={[[-4000, 4000, -4000, CZB], [-4000, 4000, CZF, 4000], [-4000, -CX, CZB, CZF], [CX, 4000, CZB, CZF]]} />
    <Cofferdam m={m} t={t} pour={CAP_TOP - 1.0 + 0.03 * t} />
    <PilesBelow m={m} />
    <Trestle m={m} x0={-26} x1={26} z0={-40} z1={-15} y={4.5} rails={["s", "w", "e"]} />
  </>;
};
// traffic: library vehicles on the deck (SUVs and lorries)
const Traffic: React.FC<{ x0: number; x1: number; t: number; n?: number }> = ({ x0, x1, t, n = 14 }) => {
  const cars = useMemo(() => { const r = rnd(9); return Array.from({ length: n }, (_, i) => ({ lane: i % 4, off: r(), truck: r() < 0.3, v: 18 + r() * 8 })); }, [n]);
  const L = x1 - x0;
  return <>{cars.map((c, i) => {
    const dir = c.lane < 2 ? 1 : -1, z = [-5.4, -1.8, 1.8, 5.4][c.lane], x = x0 + ((((c.off * L + dir * c.v * t) % L) + L) % L);
    // the library vehicles face -x, so a vehicle going +x is turned round; traffic keeps LEFT (India): +x on the -z side
    return c.truck ? <Model key={i} name="truck" L={11} p={[x, DECK_Y + 0.08, z]} ry={dir > 0 ? Math.PI : 0} /> : <Model key={i} name="kaleshwaram/models/suv" force L={4.7} p={[x, DECK_Y + 0.08, z]} ry={dir > 0 ? Math.PI : 0} />;
  })}</>;
};
// 0 ---------- hook: the finished bridge, low over the sea at sunset ----------
export const HookScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = 2.75, sun = sunDir(ka, az, 0.07);
  return <>
    <KalLight a={ka} at={[0, 0, 0, -60, 10, 0]} az={az} span={220} sun={3.6} exposure={0.4} minEl={0.07} env={0.6} sky={0.6} />
    <Sea ka={ka} t={t} sun={sun} />
    {Array.from({ length: 50 }, (_, i) => <Pier key={i} m={m} x={150 - i * SPAN} />)}
    <Deck m={m} x0={150 - 49 * SPAN - 10} x1={170} />
    <Traffic x0={-420} x1={160} t={t} n={18} />
  </>;
};
// 6 ---------- the cage: a prefabricated steel cage lowered into the casing ----------
export const CageScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = 2.3, sun = sunDir(ka, az, 0.85), deckY = 4.5, top = deckY + 9 - 0.25 * t, hook = top + 3.2, k = (hook - deckY) / 1.124;
  return <>
    <KalLight a={ka} at={[0, 0, 0, 0, 7, -2]} az={az} span={40} sun={3.8} exposure={0.78} minEl={0.85} env={0.7} />
    <Sea ka={ka} t={t} sun={sun} />
    <Trestle m={m} x0={-16} x1={14} z0={-24} z1={-1.8} y={deckY} rails={["n", "w", "e"]} />
    {[-6.6, 0, 6.6].map((x) => <Pile key={x} m={m} x={x} st={{ casing: [CASING_BOT, deckY + 1.5] }} />)}
    <Cage m={m} bot={top - 24} top={top} />
    {/* four slings from the hook to the cage's lifting ring */}
    <Bars segs={[0, 1, 2, 3].map((q) => [[0, hook, 0], [Math.cos(q * 1.57 + 0.78) * (R - 0.2), top, Math.sin(q * 1.57 + 0.78) * (R - 0.2)]] as Seg)} r={0.025} mat={m.rope} />
    <mesh material={m.rebarT} position={[0, top - 0.1, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[R - 0.2, 0.05, 8, 40]} /></mesh>
    <RealCrane ground={deckY} hook={[0, 0]} ry={1.3} k={k} />
    <Person who="worker2" p={[1.9, deckY, -2.4]} ry={-2.5} /><Person who="worker4" p={[-2.1, deckY, -2.6]} ry={2.4} />
    <Model name="kaleshwaram/models/engineer1" force h={1.8} p={[-5.5, deckY, -6]} ry={1.6} />
    <group position={[0, 0, -260]}>{Array.from({ length: 30 }, (_, i) => <Pier key={i} m={m} x={-700 + i * SPAN} />)}<Deck m={m} x0={-710} x1={760} /></group>
  </>;
};
// 7 ---------- the pier rises: the column climbs inside its formwork; a crane on a vessel feeds it bars ----------
export const PierScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = 2.3, sun = sunDir(ka, az, 0.8), colTop = 11 + 0.05 * t, hook = 17 + 0.4 * Math.sin(t * 0.4);
  const bars = useMemo(() => { const g: Seg[] = [], w = 1.8, d = 2.4; for (let x = -w; x <= w + 0.01; x += 0.3) for (const z of [-d, d]) g.push([[x, 0, z], [x, 4.5, z]]); for (let z = -d + 0.3; z < d - 0.01; z += 0.3) for (const x of [-w, w]) g.push([[x, 0, z], [x, 4.5, z]]); return g; }, []);
  return <>
    <KalLight a={ka} at={[0, 0, 0, 0, 10, 0]} az={az} span={80} sun={3.8} exposure={0.78} minEl={0.8} env={0.7} />
    <Sea ka={ka} t={t} sun={sun} />
    <Pier m={m} x={0} top={colTop} head={false} />
    <group position={[0, colTop, 0]}><Bars segs={bars} r={0.03} mat={m.rebarT} /></group>
    {/* climbing formwork: steel panels round the top lift, two working decks with rails */}
    <group position={[0, colTop, 0]}>
      {[[-2.25, -2.85, 2.25, -2.6], [-2.25, 2.6, 2.25, 2.85], [-2.5, -2.85, -2.25, 2.85], [2.25, -2.85, 2.5, 2.85]].map(([a, b, c, d], i) => <Bx key={i} a={[a, -3.5, b]} b={[c, 0.4, d]} mat={m.paintWhite} size={1.5} />)}
      {[0.4, -4.6].map((y) => <group key={y}>
        <Bx a={[-3.7, y - 0.12, -4.0]} b={[3.7, y, 4.0]} mat={m.deckPlate} size={2} />
        <Bars segs={[[[-3.7, y + 1.1, -4], [3.7, y + 1.1, -4]], [[-3.7, y + 1.1, 4], [3.7, y + 1.1, 4]], [[-3.7, y + 1.1, -4], [-3.7, y + 1.1, 4]], [[3.7, y + 1.1, -4], [3.7, y + 1.1, 4]], ...[-3.7, 0, 3.7].flatMap((x) => [-4, 4].map((z) => [[x, y, z], [x, y + 1.1, z]] as Seg))]} r={0.04} mat={m.paint} />
      </group>)}
      <Bars segs={[-3.4, 3.4].flatMap((x) => [-3.7, 3.7].map((z) => [[x, -4.6, z], [x, 0.4, z]] as Seg))} r={0.08} mat={m.paint} />
      <Person who="worker2" p={[2.2, 0.4, 3.2]} ry={-2.6} /><Person who="worker4" p={[-2.8, 0.4, -3.4]} ry={0.6} />
    </group>
    <Vessel m={m} p={[-10, 0, -25]} casings={false} />
    <RealCrane ground={1.88} hook={[4, -8]} ry={1.28} k={17}>
      <group position={[0, hook - 1.88 - 19.1, 0]}><Bars segs={Array.from({ length: 12 }, (_, i) => [[-0.4 + (i % 4) * 0.12, -3, -0.3 + Math.floor(i / 4) * 0.12], [-0.4 + (i % 4) * 0.12, 3, -0.3 + Math.floor(i / 4) * 0.12]] as Seg)} r={0.03} mat={m.rebarT} /></group>
    </RealCrane>
    <Bars segs={[[[4, 1.88 + 19.1, -8], [4, hook + 3.2, -8]]]} r={0.03} mat={m.rope} />
    {[-1, -2, -3, -4, -5, -6].map((i) => <Pier key={i} m={m} x={i * SPAN} />)}
    <Deck m={m} x0={-7 * SPAN} x1={-SPAN + 2.5} />
  </>;
};
// 8 ---------- the deck: precast segments lifted off a vessel by the erection gantry, hung span by span ----------
const SEG = 3.6;
const Segment: React.FC<{ m: Mats; x: number; y: number; z?: number }> = ({ m, x, y, z = 0 }) => {
  const g = useMemo(() => deckG(-SEG / 2 + 0.02, SEG / 2 - 0.02), []);
  return <group position={[x, y - DECK_Y, z]}><mesh geometry={g} material={m.conc} castShadow receiveShadow /></group>;
};
export const DeckScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = 2.2, sun = sunDir(ka, az, 0.75), lift = Math.min(DECK_Y, 6 + 1.0 * t);
  const truss = useMemo(() => { const b = boomSegs(96, 1.6); const sh = (q: V3, s: number): V3 => [q[0] - 22, q[1] + DECK_Y + 6.5, q[2] + s * 5.2]; return { c: [-1, 1].flatMap((s) => b.chords.map(([a, c]) => [sh(a, s), sh(c, s)] as Seg)), l: [-1, 1].flatMap((s) => b.lace.map(([a, c]) => [sh(a, s), sh(c, s)] as Seg)) }; }, []);
  const hung = useMemo(() => Array.from({ length: 9 }, (_, i) => 2.5 + SEG / 2 + i * SEG), []);
  return <>
    <KalLight a={ka} at={[0, 0, 0, 25, 14, 0]} az={az} span={110} sun={3.8} exposure={0.78} minEl={0.75} env={0.7} />
    <Sea ka={ka} t={t} sun={sun} />
    {[-2, -1, 0, 1].map((i) => <Pier key={i} m={m} x={i * SPAN} />)}
    <Deck m={m} x0={-2 * SPAN - 30} x1={2.5} />
    {/* segments already hung from the gantry on bars, waiting to be glued and stressed together */}
    {hung.map((x) => <group key={x}><Segment m={m} x={x} y={DECK_Y} /><Bars segs={[[[x, DECK_Y + 0.1, -2.5], [x, DECK_Y + 6.5, -4.6]], [[x, DECK_Y + 0.1, 2.5], [x, DECK_Y + 6.5, 4.6]]]} r={0.05} mat={m.darkSteel} /></group>)}
    {/* the gantry: two deep steel trusses resting on the deck behind and the next pier ahead */}
    <Bars segs={truss.c} r={0.16} mat={m.paint} /><Bars segs={truss.l} r={0.07} mat={m.paint} />
    {[-18, 3, 50, 70].map((x) => <Bars key={x} segs={[[[x, x === 50 ? DECK_Y - 3.6 : DECK_Y, -5.2], [x, DECK_Y + 6.5, -5.2]], [[x, x === 50 ? DECK_Y - 3.6 : DECK_Y, 5.2], [x, DECK_Y + 6.5, 5.2]], [[x, DECK_Y + 6.5, -5.2], [x, DECK_Y + 6.5, 5.2]]]} r={0.35} mat={m.paint} />)}
    {/* the lifting trolley over the vessel and the segment coming up on four ropes */}
    <Bx a={[38, DECK_Y + 8.1, -5.8]} b={[43, DECK_Y + 9.4, 5.8]} mat={m.paintRed} size={1.5} />
    <Bars segs={[-2.5, 2.5].flatMap((z) => [-1.2, 1.2].map((dx) => [[40.5 + dx, DECK_Y + 8.1, z], [40.5 + dx, lift + 0.1, z * 0.9]] as Seg))} r={0.035} mat={m.rope} />
    <Segment m={m} x={40.5} y={lift} />
    <Vessel m={m} p={[40.5, 0, 19]} ry={Math.PI / 2} casings={false} segs />
    <Person who="worker2" p={[-4, DECK_Y + 0.08, -3]} ry={1.2} /><Person who="worker4" p={[-8, DECK_Y + 0.08, 2.5]} ry={1.6} />
  </>;
};
// 9 ---------- the end: the bridge carrying traffic at dusk ----------
export const EndScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = 2.6, sun = sunDir(ka, az, 0.1);
  return <>
    <KalLight a={ka} at={[0, 0, 0, 0, 20, 0]} az={az} span={200} sun={3.6} exposure={0.42} minEl={0.1} env={0.6} sky={0.6} />
    <Sea ka={ka} t={t} sun={sun} />
    {Array.from({ length: 60 }, (_, i) => <Pier key={i} m={m} x={600 - i * SPAN} />)}
    <Deck m={m} x0={600 - 59 * SPAN - 10} x1={620} />
    <Traffic x0={-300} x1={300} t={t} n={22} />
  </>;
};

// ======================= the 30-frame film: extra scenes =======================
const DAY = (ka: SceneProps["ka"], az: number, at: number[], span: number, el = 0.8) =>
  <KalLight a={ka} at={at} az={az} span={span} sun={3.8} exposure={0.78} minEl={el} env={0.7} />;
const Buoy: React.FC<{ p: V3; t: number; h?: number }> = ({ p, t, h = 3.2 }) =>
  <group position={[p[0], p[1] + 0.25 * Math.sin(t * 1.3 + p[0]), p[2]]} rotation={[0.06 * Math.sin(t * 1.1 + p[2]), 0, 0.06 * Math.sin(t * 0.9 + p[0])]}><Model name="b_buoy" h={h} p={[0, -0.9, 0]} /></group>;
// climbing formwork round a column top (column centred at the origin, top at y = 0)
const ClimbForm: React.FC<{ m: Mats; people?: boolean }> = ({ m, people = true }) => <group>
  {[[-2.25, -2.85, 2.25, -2.6], [-2.25, 2.6, 2.25, 2.85], [-2.5, -2.85, -2.25, 2.85], [2.25, -2.85, 2.5, 2.85]].map(([a, b, c, d], i) => <Bx key={i} a={[a, -3.5, b]} b={[c, 0.4, d]} mat={m.paintWhite} size={1.5} />)}
  {[0.4, -4.6].map((y) => <group key={y}>
    <Bx a={[-3.7, y - 0.12, -4.0]} b={[3.7, y, 4.0]} mat={m.deckPlate} size={2} />
    <Bars segs={[[[-3.7, y + 1.1, -4], [3.7, y + 1.1, -4]], [[-3.7, y + 1.1, 4], [3.7, y + 1.1, 4]], [[-3.7, y + 1.1, -4], [-3.7, y + 1.1, 4]], [[3.7, y + 1.1, -4], [3.7, y + 1.1, 4]], ...[-3.7, 0, 3.7].flatMap((x) => [-4, 4].map((z) => [[x, y, z], [x, y + 1.1, z]] as Seg))]} r={0.04} mat={m.paint} />
  </group>)}
  <Bars segs={[-3.4, 3.4].flatMap((x) => [-3.7, 3.7].map((z) => [[x, -4.6, z], [x, 0.4, z]] as Seg))} r={0.08} mat={m.paint} />
  {people ? <><Person who="worker2" p={[2.2, 0.4, 3.2]} ry={-2.6} /><Person who="worker4" p={[-2.8, 0.4, -3.4]} ry={0.6} /></> : null}
</group>;
// the segment-erection gantry standing at the end of the deck (deck ends at x = 2.5 over the pier at x = 0)
const Gantry: React.FC<{ m: Mats; lift: number; hung?: number; liftZ?: number }> = ({ m, lift, hung = 9, liftZ = 0 }) => {
  const truss = useMemo(() => { const b = boomSegs(96, 1.6); const sh = (q: V3, s: number): V3 => [q[0] - 22, q[1] + DECK_Y + 6.5, q[2] + s * 5.2]; return { c: [-1, 1].flatMap((s) => b.chords.map(([a, c]) => [sh(a, s), sh(c, s)] as Seg)), l: [-1, 1].flatMap((s) => b.lace.map(([a, c]) => [sh(a, s), sh(c, s)] as Seg)) }; }, []);
  const xs = useMemo(() => Array.from({ length: hung }, (_, i) => 2.5 + SEG / 2 + i * SEG), [hung]);
  return <>
    {xs.map((x) => <group key={x}><Segment m={m} x={x} y={DECK_Y} /><Bars segs={[[[x, DECK_Y + 0.1, -2.5], [x, DECK_Y + 6.5, -4.6]], [[x, DECK_Y + 0.1, 2.5], [x, DECK_Y + 6.5, 4.6]]]} r={0.05} mat={m.darkSteel} /></group>)}
    <Bars segs={truss.c} r={0.16} mat={m.paint} /><Bars segs={truss.l} r={0.07} mat={m.paint} />
    {[-18, 3, 50, 70].map((x) => <Bars key={x} segs={[[[x, x === 50 ? DECK_Y - 3.6 : DECK_Y, -5.2], [x, DECK_Y + 6.5, -5.2]], [[x, x === 50 ? DECK_Y - 3.6 : DECK_Y, 5.2], [x, DECK_Y + 6.5, 5.2]], [[x, DECK_Y + 6.5, -5.2], [x, DECK_Y + 6.5, 5.2]]]} r={0.35} mat={m.paint} />)}
    <Bx a={[38, DECK_Y + 8.1, -5.8]} b={[43, DECK_Y + 9.4, 5.8]} mat={m.paintRed} size={1.5} />
    {Math.abs(liftZ) < 0.5 ? <Bars segs={[-2.5, 2.5].flatMap((z) => [-1.2, 1.2].map((dx) => [[40.5 + dx, DECK_Y + 8.1, z], [40.5 + dx, lift + 0.1, z * 0.9]] as Seg))} r={0.035} mat={m.rope} /> : null}
    <Segment m={m} x={40.5} y={lift} z={liftZ} />
  </>;
};
const Bridge: React.FC<{ m: Mats; t: number; from: number; to: number; near?: [number, number]; lamps?: boolean }> = ({ m, t, from, to, near, lamps = true }) => {
  const xs = useMemo(() => { const a: number[] = []; for (let x = Math.ceil(from / SPAN) * SPAN; x <= to; x += SPAN) a.push(x); return a; }, [from, to]);
  return <>{xs.map((x) => <Pier key={x} m={m} x={x} t={t} />)}<Deck m={m} x0={from - 10} x1={to + 2.5} joints={near} lamps={lamps} /></>;
};

// 1 ---------- hook: the construction front in one view, from the finished deck to the piling ahead ----------
export const FrontScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = 2.3, sun = sunDir(ka, az, 0.7), lift = Math.min(DECK_Y, 8 + 0.8 * t);
  const box: [number, number, number, number][] = [[-4000, 4000, -4000, CZB], [-4000, 4000, CZF, 4000], [-4000, 150 - CX, CZB, CZF], [150 + CX, 4000, CZB, CZF]];
  return <>
    {DAY(ka, az, [0, 0, 0, 110, 4, 0], 200, 0.7)}
    <Sea ka={ka} t={t} sun={sun} rects={box} />
    <Bridge m={m} t={t} from={-1500} to={0} near={[-160, 2.5]} />
    <Gantry m={m} lift={lift} />
    <Vessel m={m} p={[40.5, 0, 19]} ry={Math.PI / 2} casings={false} segs />
    <Pier m={m} x={50} t={t} />
    <Pier m={m} x={100} t={t} top={12} head={false} />
    <group position={[100, 12, 0]}><ClimbForm m={m} people={false} /></group>
    <group position={[150, 0, 0]}><Cofferdam m={m} t={t} /><PilesBelow m={m} /></group>
    <Trestle m={m} x0={178} x1={226} z0={-12} z1={-1.6} y={4.5} />
    {PX.map((x) => <Pile key={x} m={m} x={200 + x} st={{ casing: [CASING_BOT, 6] }} />)}
    <RealRig ground={4.5} at={[193.4, 0]} ry={Math.PI / 2} />
    <RealCrane ground={4.5} hook={[206.6, 0]} ry={Math.PI / 2 + 0.4} k={13}><group position={[0, -4.3, 0]}><VibroHammer m={m} /></group></RealCrane>
    <Vessel m={m} p={[236, 0, 44]} ry={0.35} />
    <Model name="b_tug" L={28} p={[150, 0, 70]} ry={0.35} />
    {[[250, 0], [300, 0], [350, 0]].map(([x, z]) => <Buoy key={x} p={[x, 0, z + 14]} t={t} h={4} />)}
  </>;
};
// 2 ---------- one pier in the open sea, waves breaking round it ----------
export const WavesScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = 2.0, sun = sunDir(ka, az, 0.6);
  return <>
    {DAY(ka, az, [0, 0, 0, 0, 10, 0], 90, 0.6)}
    <Sea ka={ka} t={t} sun={sun} />
    <Bridge m={m} t={t} from={-1500} to={100} near={[-80, 102.5]} />
    <Buoy p={[18, 0, 16]} t={t} />
  </>;
};
// 3 ---------- the survey: a vessel with GPS fixes every pier position, buoys mark them ----------
export const SurveyScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = 2.3, sun = sunDir(ka, az, 0.7), dx = -2 * t;
  return <>
    {DAY(ka, az, [0, 0, 0, 0, 0, 0], 160, 0.7)}
    <Sea ka={ka} t={t} sun={sun} />
    {Array.from({ length: 9 }, (_, i) => <Buoy key={i} p={[-80 + i * SPAN, 0, 0]} t={t} h={3.6} />)}
    <group position={[dx + 30, 0, 18]}>
      <Model name="b_tug" L={24} ry={Math.PI} />
      <Cyl r={0.08} y0={6} y1={12} x={-2} mat={m.steel} seg={8} />
      <mesh material={m.paintWhite} position={[-2, 12.3, 0]}><sphereGeometry args={[0.45, 16, 10]} /></mesh>
    </group>
        {/* the line of the future bridge, dotted on the water */}
    {Array.from({ length: 80 }, (_, i) => <mesh key={i} material={m.mark} position={[-120 + i * 5, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[2.4, 0.35]} /></mesh>)}
  </>;
};
// 4 ---------- what is under the sea: a borehole from a jack-up platform, the layers it finds ----------
export const SoilScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = 2.0, sun = sunDir(ka, az, 0.8), core = SAND_B - 6 + 0.3 * Math.sin(t);
  return <>
    {DAY(ka, az, [0, -12, 0, 0, -12, 0], 80)}
    <Sea ka={ka} t={t} sun={sun} rects={[[-4000, 4000, -4000, 0]]} />
    <Ground m={m} x0={-60} x1={60} zBack={-40} piles={[0]} />
    <WaterVol m={m} x0={-60} x1={60} zBack={-40} y0={SEABED} y1={-0.05} notches={[{ x: 0, r: R + 0.04 }]} />
    {/* jack-up: four legs standing on the seabed, a deck lifted clear of the waves, a small drilling derrick */}
    {[[-6, -2], [6, -2], [-6, -12], [6, -12]].map(([x, z], i) => <Cyl key={i} r={0.7} y0={SEABED - 3} y1={16} x={x} z={z} mat={m.paint} seg={16} />)}
    <Bx a={[-8, 7, -14]} b={[8, 8.6, -0.8]} mat={m.paintWhite} size={2} />
    <Bars segs={[[[-1.2, 8.6, -1.4], [0, 20, -0.6]], [[1.2, 8.6, -1.4], [0, 20, -0.6]], [[0, 8.6, -3.4], [0, 20, -0.6]]]} r={0.12} mat={m.paintRed} />
    <Cyl r={0.12} y0={core} y1={20} x={0} z={-0.2} mat={m.steel} seg={10} />
    <Person who="worker2" p={[2.4, 8.6, -3]} ry={-2.4} /><Person who="worker4" p={[-3.5, 8.6, -6]} ry={1.8} />
  </>;
};
// 6 ---------- the trestle: a temporary steel jetty built out bay by bay ----------
export const TrestleScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = 2.3, sun = sunDir(ka, az, 0.75), plate = 9 + 0.5 * Math.sin(t * 0.5);
  return <>
    {DAY(ka, az, [0, 0, 0, 0, 4, -6], 60, 0.75)}
    <Sea ka={ka} t={t} sun={sun} />
    <Trestle m={m} x0={-40} x1={4} z0={-14} z1={-1} y={4.5} rails={["n", "s"]} />
    {/* the next bay: two new tubular piles, a cross beam, the deck panel coming in on the hook */}
    {[-1.5, -12.5].map((z) => <Cyl key={z} r={0.45} y0={SAND_B} y1={3.25} x={8.5} z={z} mat={m.casing} seg={24} />)}
    <Bx a={[8.2, 2.25, -14]} b={[8.8, 3.25, -1]} mat={m.darkSteel} />
    <RealCrane ground={4.5} hook={[9.5, -7.5]} ry={0} k={14}>
      <group position={[0, plate - 4.5 - 15.7, 0]}>
        <Bars segs={[[-2.6, -5.8], [2.6, -5.8], [-2.6, 5.8], [2.6, 5.8]].map(([x, z]) => [[0, 3.2, 0], [x, 0.2, z]] as Seg)} r={0.025} mat={m.rope} />
        <Bx a={[-3, 0, -6.5]} b={[3, 0.25, 6.5]} mat={m.deckPlate} size={2} />
      </group>
    </RealCrane>
    <Person who="worker2" p={[2.5, 4.5, -4]} ry={-1.6} /><Person who="worker4" p={[1.8, 4.5, -10]} ry={-1.2} />
    <Model name="kaleshwaram/models/engineer1" force h={1.8} p={[-6, 4.5, -7]} ry={-1.5} />
    <Buoy p={[24, 0, 10]} t={t} />
  </>;
};
// 7 ---------- a casing upended: lifted by its top, the bottom end swinging into the guide frame ----------
export const UpendScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = 2.3, sun = sunDir(ka, az, 0.75), deckY = 4.5, ang = 0.75 + 0.03 * t, Lc = 26;
  const topX = -Math.cos(ang) * Lc, topY = deckY + 1 + Math.sin(ang) * Lc;
  return <>
    {DAY(ka, az, [0, 0, 0, -8, 10, -6], 60, 0.75)}
    <Sea ka={ka} t={t} sun={sun} />
    <Trestle m={m} x0={-30} x1={10} z0={-16} z1={-1.8} y={deckY} rails={["n", "e"]} />
    <group position={[0, deckY + 1, -6]} rotation={[0, 0, Math.PI - ang]}>
      <mesh geometry={casingLying} material={m.casing} position={[Lc / 2, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow />
    </group>
    <RealCrane ground={deckY} hook={[topX, -6]} ry={Math.PI / 2 + 0.2} k={(topY + 3 - deckY) / 1.124}>
      <Bars segs={[[[0, 0, 0], [0, -2.6, 0.9]], [[0, 0, 0], [0, -2.6, -0.9]]]} r={0.03} mat={m.rope} />
    </RealCrane>
    {[-1, 1].map((s) => <Bx key={s} a={[-1.8, deckY, -6 + s * 1.6 - 0.2]} b={[1.8, deckY + 0.5, -6 + s * 1.6 + 0.2]} mat={m.trunk} />)}
    <Person who="worker2" p={[2.2, deckY, -9]} ry={-1.8} /><Person who="worker4" p={[2.6, deckY, -3]} ry={-1.2} />
  </>;
};
// 9 ---------- the casing pushes through the soft clay (cutaway at the seabed) ----------
export const PushScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = 2.0, sun = sunDir(ka, az, 0.8), bot = -19 - 0.15 * t;
  return <>
    {DAY(ka, az, [0, -12, 0, 0, -12, 0], 60)}
    <Sea ka={ka} t={t} sun={sun} rects={[[-4000, 4000, -4000, 0]]} />
    <Ground m={m} x0={-50} x1={50} zBack={-40} piles={[0]} />
    <WaterVol m={m} x0={-50} x1={50} zBack={-40} y0={SEABED} y1={-0.05} notches={[{ x: 0, r: R + 0.04 }]} />
    <Pile m={m} x={0} cut st={{ casing: [bot, 6], slurry: [SEABED, 0] }} />
    {/* the clay inside the tube, pushed up as it goes down */}
    <Cyl r={R - 0.01} y0={bot} y1={SEABED + 0.6} mat={m.clay} half seg={40} />
    <Bx a={[-R, bot, -0.01]} b={[R, SEABED + 0.6, 0]} mat={m.clay} />
    <Trestle m={m} x0={-20} x1={20} z0={-16} z1={-1.6} y={4.5} rails={["n"]} />
    {[-6.6, 6.6].map((x) => <Pile key={x} m={m} x={x} z={-6.6} st={{ casing: [CASING_BOT, 6] }} />)}
  </>;
};
// 12 ---------- the slurry plant: bentonite mixed on the trestle, pumped into the bore ----------
export const SlurryScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = 2.2, sun = sunDir(ka, az, 0.8), deckY = 4.5;
  return <>
    {DAY(ka, az, [0, 0, 0, -6, 6, -8], 50)}
    <Sea ka={ka} t={t} sun={sun} />
    <Trestle m={m} x0={-24} x1={10} z0={-22} z1={-1.8} y={deckY} rails={["n", "w", "e"]} />
    {[-6.6, 0, 6.6].map((x) => <Pile key={x} m={m} x={x} st={{ casing: [CASING_BOT, deckY + 1.5] }} />)}
    {/* bentonite silos, the mixing tank, the desander, pumps and the hoses to the casings */}
    {[-16, -12].map((x) => <group key={x}><Cyl r={1.6} y0={deckY + 2.5} y1={deckY + 10} x={x} z={-16} mat={m.paintWhite} seg={32} />
      <mesh material={m.paintWhite} position={[x, deckY + 1.6, -16]}><coneGeometry args={[1.6, 1.8, 32]} /></mesh>
      <Bars segs={[[[x - 1.2, deckY, -17.2], [x - 1.2, deckY + 2.6, -17.2]], [[x + 1.2, deckY, -14.8], [x + 1.2, deckY + 2.6, -14.8]], [[x - 1.2, deckY, -14.8], [x - 1.2, deckY + 2.6, -14.8]], [[x + 1.2, deckY, -17.2], [x + 1.2, deckY + 2.6, -17.2]]]} r={0.1} mat={m.darkSteel} /></group>)}
    <Bx a={[-19, deckY, -11.5]} b={[-9, deckY + 2.6, -8]} mat={m.skin} size={1.5} />
    <Bx a={[-7.5, deckY, -12]} b={[-3, deckY + 3.2, -8.5]} mat={m.paint} size={1.5} />
    <Bx a={[-7.2, deckY + 3.2, -11.6]} b={[-3.3, deckY + 3.9, -8.9]} mat={m.darkSteel} size={1} />
    <Tube pts={[[-3, deckY + 0.4, -9], [-1.5, deckY + 0.3, -5], [-0.2, deckY + 1.2, -1.6], [0, deckY + 1.6, -0.6]]} r={0.12} mat={m.hose} />
    <Tube pts={[[-7.5, deckY + 0.4, -9], [-6.8, deckY + 0.3, -4], [-6.6, deckY + 1.6, -0.8]]} r={0.12} mat={m.hose} />
    <mesh material={m.slurry} position={[0, deckY + 1.2, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[R - 0.02, 40]} /></mesh>
    <mesh material={m.slurry} position={[-6.6, deckY + 1.2, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[R - 0.02, 40]} /></mesh>
    <Person who="worker2" p={[-2, deckY, -6]} ry={-2.2} /><Model name="kaleshwaram/models/engineer1" force h={1.8} p={[-10, deckY, -6]} ry={0.6} />
  </>;
};
// 16 ---------- cage sections joined at the casing top with couplers ----------
export const JointScene: React.FC<SceneProps> = (p) => <CageScene {...p} />;
// 17 ---------- the tremie: steel pipe down to the bottom, a hopper on top, concrete from a skip ----------
export const TremieScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = 2.2, sun = sunDir(ka, az, 0.8), deckY = 4.5, top = deckY + 4.5, skip = top + 4.2 + 0.2 * Math.sin(t * 0.6);
  return <>
    {DAY(ka, az, [0, 0, 0, 0, 7, -2], 40)}
    <Sea ka={ka} t={t} sun={sun} />
    <Trestle m={m} x0={-16} x1={14} z0={-24} z1={-1.8} y={deckY} rails={["n", "w", "e"]} />
    {[-6.6, 0, 6.6].map((x) => <Pile key={x} m={m} x={x} st={{ casing: [CASING_BOT, deckY + 1.5] }} />)}
    {/* tremie: flanged pipe sections hanging from a clamp on the casing, the hopper on top */}
    <Cyl r={0.15} y0={deckY - 3} y1={top} mat={m.steel} seg={16} />
    {Array.from({ length: 4 }, (_, i) => <Cyl key={i} r={0.24} y0={deckY - 1 + i * 1.5} y1={deckY - 0.9 + i * 1.5} mat={m.darkSteel} seg={16} />)}
    <Bx a={[-1.6, deckY + 1.5, -0.25]} b={[1.6, deckY + 1.8, 0.25]} mat={m.paint} size={1} />
    <mesh material={m.paint} position={[0, top + 0.8, 0]} castShadow><cylinderGeometry args={[1.0, 0.18, 1.6, 28, 1, true]} /></mesh>
    <mesh material={m.concWetFresh} position={[0, top + 1.2, 0]}><cylinderGeometry args={[0.72, 0.5, 0.15, 28]} /></mesh>
    {/* the concrete skip on the crane, its gate open, concrete pouring into the hopper */}
    <RealCrane ground={deckY} hook={[0.6, -0.3]} ry={1.2} k={(skip + 3 - deckY) / 1.124}>
      <group position={[0, skip + 0.2 - (deckY + 1.124 * ((skip + 3 - deckY) / 1.124)), 0]}>
        <mesh material={m.paintRed} position={[0, 0.8, 0]} castShadow><cylinderGeometry args={[0.9, 0.35, 1.8, 24]} /></mesh>
        <Bars segs={[[[0, 3, 0], [0.85, 1.6, 0]], [[0, 3, 0], [-0.85, 1.6, 0]]]} r={0.03} mat={m.rope} />
      </group>
    </RealCrane>
    <Cyl r={0.12} y0={top + 1.2} y1={skip - 0.1} x={0.6} z={-0.3} mat={m.concWetFresh} seg={12} />
    <Person who="worker2" p={[1.8, deckY, -2.4]} ry={-2.6} /><Person who="worker4" p={[-2.2, deckY, -2.8]} ry={2.4} />
  </>;
};
// 19 ---------- the pile group done: six casings cut off, concrete tops, starter bars ----------
export const GroupScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = 2.3, sun = sunDir(ka, az, 0.8);
  const bars = useMemo(() => { const s: Seg[] = []; for (const x of PX) for (const z of PZ) for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2, rr = R - 0.18; s.push([[x + Math.cos(a) * rr, 1.6, z + Math.sin(a) * rr], [x + Math.cos(a) * (rr + 0.25), 4.0, z + Math.sin(a) * (rr + 0.25)]]); } return s; }, []);
  return <>
    {DAY(ka, az, [0, 0, 0, 0, 0, -3], 50)}
    <Sea ka={ka} t={t} sun={sun} />
    {PX.flatMap((x) => PZ.map((z) => <group key={`${x}${z}`}><Pile m={m} x={x} z={z} st={{ casing: [CASING_BOT, 1.2], conc: 1.6 }} /><Foam m={m} x={x} z={z} r0={R} r1={R + 0.9} t={t + x} /></group>))}
    <Bars segs={bars} r={0.03} mat={m.rebarT} />
    <Trestle m={m} x0={-14} x1={14} z0={-24} z1={-11} y={4.5} rails={["n", "s"]} />
    <Person who="worker2" p={[-3, 4.5, -12]} ry={0} /><Model name="kaleshwaram/models/engineer1" force h={1.8} p={[4, 4.5, -12.5]} ry={0.3} />
    <Buoy p={[16, 0, 10]} t={t} />
  </>;
};
// 20 ---------- the cofferdam box (built on shore) lowered over the piles by a crane on a vessel ----------
const BoxShell: React.FC<{ m: Mats; y: number }> = ({ m, y }) => {
  const ribs = useMemo(() => { const a: number[] = []; for (let x = -CX + 0.8; x < CX; x += 1.6) a.push(x); return a; }, []);
  return <group position={[0, y, 0]}>
    {[-1, 1].map((s) => <group key={s}><Bx a={[s > 0 ? CX - 0.05 : -CX, CBOT, CZB]} b={[s > 0 ? CX : -CX + 0.05, CTOP, CZF]} mat={m.casing} size={3} /><Bx a={[s > 0 ? CX - WALL : -CX + WALL - 0.05, CBOT, CZB + WALL]} b={[s > 0 ? CX - WALL + 0.05 : -CX + WALL, CTOP, CZF - WALL]} mat={m.skin} size={3} /></group>)}
    {[[CZB, CZB + 0.05, CZB + WALL - 0.05], [CZF - 0.05, CZF, CZF - WALL]].map(([a, b, c], i) => <group key={i}><Bx a={[-CX, CBOT, a]} b={[CX, CTOP, b]} mat={m.casing} size={3} /><Bx a={[-CX + WALL, CBOT, Math.min(c, c + 0.05)]} b={[CX - WALL, CTOP, c + 0.05]} mat={m.skin} size={3} /></group>)}
    <Bx a={[-CX, CTOP - 0.05, CZB]} b={[CX, CTOP + 0.06, CZB + WALL]} mat={m.deckPlate} size={2} /><Bx a={[-CX, CTOP - 0.05, CZF - WALL]} b={[CX, CTOP + 0.06, CZF]} mat={m.deckPlate} size={2} />
    {ribs.map((x) => <group key={x}><Bx a={[x - 0.08, CBOT, CZB - 0.25]} b={[x + 0.08, CTOP, CZB]} mat={m.casingDark} size={2} /><Bx a={[x - 0.08, CBOT, CZF]} b={[x + 0.08, CTOP, CZF + 0.25]} mat={m.casingDark} size={2} /></group>)}
    {[-6, -3, 0, 2.2].map((yy) => <group key={yy}>
      <Bx a={[-CX - 0.45, yy, CZB - 0.45]} b={[CX + 0.45, yy + 0.5, CZB - 0.25]} mat={m.boxSteel} size={1.5} /><Bx a={[-CX - 0.45, yy, CZF + 0.25]} b={[CX + 0.45, yy + 0.5, CZF + 0.45]} mat={m.boxSteel} size={1.5} />
      <Bx a={[-CX - 0.45, yy, CZB - 0.45]} b={[-CX - 0.25, yy + 0.5, CZF + 0.45]} mat={m.boxSteel} size={1.5} /><Bx a={[CX + 0.25, yy, CZB - 0.45]} b={[CX + 0.45, yy + 0.5, CZF + 0.45]} mat={m.boxSteel} size={1.5} />
    </group>)}
    <mesh geometry={holedPlate} material={m.darkSteel} position={[0, CBOT, 0]} castShadow receiveShadow />
    {PX.flatMap((x) => PZ.map((z) => <mesh key={`${x}${z}`} material={m.fender} position={[x, CBOT + 0.32, z]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[R + 0.05, R + 0.3, 40]} /></mesh>))}
  </group>;
};
const holedPlate = (() => {
  const s = new THREE.Shape(); s.moveTo(-CX, -CZF); s.lineTo(CX, -CZF); s.lineTo(CX, -CZB); s.lineTo(-CX, -CZB); s.lineTo(-CX, -CZF);
  for (const x of PX) for (const z of PZ) { const h = new THREE.Path(); h.absarc(x, -z, R + 0.3, 0, Math.PI * 2, true); s.holes.push(h); }
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: false, curveSegments: 32 }); g.rotateX(-Math.PI / 2); return worldUV(g, 2);
})();
// hanger beams resting on the casing tops, rods down to the box: the box hangs from its own piles
const Hangers: React.FC<{ m: Mats; y: number; top: number }> = ({ m, y, top }) => <>
  {PX.map((x) => <group key={x}>
    <Bx a={[x - 0.35, top, CZB - 0.3]} b={[x + 0.35, top + 0.8, CZF + 0.3]} mat={m.boxSteel} size={1.5} />
    <Bars segs={[CZB + 0.5, CZF - 0.5].map((z) => [[x, top, z], [x, y + CBOT + 0.3, z]] as Seg)} r={0.06} mat={m.darkSteel} />
  </group>)}
</>;
export const LowerScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = -2.0, sun = sunDir(ka, az, 0.75), y = 7 - 0.2 * t, k = 20, hookY = 1.88 + 1.124 * k;
  return <>
    {DAY(ka, az, [0, 0, 0, 0, 2, -3], 70, 0.75)}
    <Sea ka={ka} t={t} sun={sun} />
    {PX.flatMap((x) => PZ.map((z) => <Pile key={`${x}${z}`} m={m} x={x} z={z} st={{ casing: [CASING_BOT, 1.2], conc: 1.6 }} />))}
    <BoxShell m={m} y={y} />
    <Vessel m={m} p={[-20, 0, 18]} casings={false} />
    <RealCrane ground={1.88} hook={[0, -3.3]} ry={-Math.PI / 2} k={k} />
    <Bars segs={[[-CX + 1, CZB + 0.5], [CX - 1, CZB + 0.5], [-CX + 1, CZF - 0.5], [CX - 1, CZF - 0.5]].map(([x, z]) => [[0, hookY - 1.5, -3.3], [x, y + CTOP + 0.1, z]] as Seg)} r={0.035} mat={m.rope} />
    <Person who="worker2" p={[-8, y + CTOP + 0.06, CZB + 0.5]} ry={0.4} />
  </>;
};
// 21 ---------- the seal: concrete placed under water through tremie pipes, inside the flooded box (cutaway) ----------
export const SealScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = 2.0, sun = sunDir(ka, az, 0.8), st = CBOT + 0.3 + 1.4 + 0.08 * t;
  const box: [number, number, number, number][] = [[-4000, 4000, -4000, CZB], [-4000, -CX, CZB, 0], [CX, 4000, CZB, 0], [-CX + WALL, CX - WALL, CZB + WALL, 0]];
  return <>
    {DAY(ka, az, [0, -4, -3, 0, -4, -3], 70)}
    <Sea ka={ka} t={t} sun={sun} rects={box} />
    <Cofferdam m={m} cut t={t} bare sealTop={st} />
    <PilesBelow m={m} cut />
    <Ground m={m} x0={-50} x1={50} zBack={-40} piles={PX} deep={false} />
    <WaterVol m={m} x0={-50} x1={50} zBack={-40} y0={SEABED} y1={CBOT} notches={PX.map((x) => ({ x, r: R + 0.04 }))} />
    <WaterVol m={m} x0={-50} x1={50} zBack={-40} y0={CBOT} y1={-0.05} notches={[{ xa: -CX - 0.02, xb: CX + 0.02, d: -CZB + 0.02 }]} />
    <WaterVol m={m} x0={-CX + WALL} x1={CX - WALL} zBack={CZB + WALL} y0={st} y1={-0.05} notches={PX.map((x) => ({ x, r: R + 0.04 }))} />
    {[-3.3, 3.3].map((x) => <group key={x}><Cyl r={0.15} y0={st - 0.6} y1={CTOP + 3} x={x} z={-5} mat={m.steel} seg={14} />
      <mesh material={m.paint} position={[x, CTOP + 3.6, -5]}><cylinderGeometry args={[0.8, 0.16, 1.2, 24, 1, true]} /></mesh></group>)}
    <Bx a={[-6, CTOP + 0.06, -6]} b={[6, CTOP + 0.3, -4]} mat={m.darkSteel} />
  </>;
};
// 25 ---------- the cap finished, the column's first lift cast inside the box ----------
export const ColStartScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = 2.3, sun = sunDir(ka, az, 0.85);
  return <>
    {DAY(ka, az, [0, -4, -3, 0, -4, -3], 70, 0.85)}
    <Sea ka={ka} t={t} sun={sun} rects={[[-4000, 4000, -4000, CZB], [-4000, 4000, CZF, 4000], [-4000, -CX, CZB, CZF], [CX, 4000, CZB, CZF]]} />
    <Cofferdam m={m} t={t} pour={CAP_TOP} />
    <PilesBelow m={m} />
    <group position={[0, 0, -3.3]}><Pier m={m} x={0} top={4.5} head={false} foam={false} /><group position={[0, 4.5, 0]}><ClimbForm m={m} /></group></group>
  </>;
};
// 27 ---------- the pier head: bearings set on their plinths, ready for the deck ----------
export const HeadScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = 2.3, sun = sunDir(ka, az, 0.8);
  return <>
    {DAY(ka, az, [0, 0, 0, 0, 18, 0], 50)}
    <Sea ka={ka} t={t} sun={sun} />
    <Pier m={m} x={0} t={t} />
    <Bridge m={m} t={t} from={-800} to={-50} />
    <Person who="worker2" p={[0.2, DECK_Y - 3.6, 0.2]} ry={-2.2} /><Person who="worker4" p={[-1.6, DECK_Y - 3.6, -3.6]} ry={0.9} />
    <Bars segs={[[[-2.2, DECK_Y - 3.6 + 1.1, -5], [2.2, DECK_Y - 3.6 + 1.1, -5]], [[-2.2, DECK_Y - 3.6 + 1.1, 5], [2.2, DECK_Y - 3.6 + 1.1, 5]], ...[-2.2, 0, 2.2].flatMap((x) => [-5, 5].map((z) => [[x, DECK_Y - 3.6, z], [x, DECK_Y - 2.5, z]] as Seg))]} r={0.04} mat={m.paint} />
  </>;
};
// 29 ---------- post-tensioning: steel strands through ducts in the segments, pulled tight by jacks at the end ----------
export const TendonScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = 2.0, sun = sunDir(ka, az, 0.75), pull = 0.15 * Math.sin(t * 0.8);
  const anchors: [number, number][] = [[DECK_Y - 2.7, -3.15], [DECK_Y - 2.0, -3.3], [DECK_Y - 1.3, -3.5], [DECK_Y - 2.7, 3.15], [DECK_Y - 2.0, 3.3], [DECK_Y - 1.3, 3.5]];
  return <>
    {DAY(ka, az, [0, 0, 0, 0, 18, 0], 60, 0.75)}
    <Sea ka={ka} t={t} sun={sun} />
    <Bridge m={m} t={t} from={-800} to={0} near={[-60, 2.5]} />
    <Pier m={m} x={50} t={t} />
    {/* the end face: anchor plates with wedge heads, strand tails, one jack pulling */}
    {anchors.map(([y, z], i) => <group key={i} position={[2.5, y, z]}>
      <Bx a={[0, -0.22, -0.22]} b={[0.08, 0.22, 0.22]} mat={m.darkSteel} size={1} />
      <mesh material={m.steel} position={[0.14, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.13, 0.15, 0.14, 20]} /></mesh>
      {i !== 1 ? <Bars segs={Array.from({ length: 7 }, (_, k) => [[0.2, Math.cos(k) * 0.07, Math.sin(k) * 0.07], [0.7, Math.cos(k) * 0.07, Math.sin(k) * 0.07]] as Seg)} r={0.008} mat={m.steel} /> : null}
    </group>)}
    <group position={[2.7 + pull, DECK_Y - 2.0, -3.3]}>
      <mesh material={m.paint} position={[0.6, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.3, 0.3, 1.2, 28]} /></mesh>
      <mesh material={m.darkSteel} position={[1.3, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.18, 0.18, 0.3, 20]} /></mesh>
      <Tube pts={[[0.8, 0.3, 0], [1.2, 1.2, 0.4], [1.6, 1.9, 1.2]]} r={0.035} mat={m.hose} />
    </group>
    {/* hanging work platform at the end face */}
    <Bx a={[2.6, DECK_Y - 3.4, -5]} b={[5.2, DECK_Y - 3.25, 5]} mat={m.deckPlate} size={2} />
    <Bars segs={[[[5.2, DECK_Y - 3.25, -5], [5.2, DECK_Y - 2.15, -5]], [[5.2, DECK_Y - 3.25, 5], [5.2, DECK_Y - 2.15, 5]], [[5.2, DECK_Y - 2.15, -5], [5.2, DECK_Y - 2.15, 5]], [[2.6, DECK_Y - 3.3, -5], [2.6, DECK_Y + 0.1, -5]], [[2.6, DECK_Y - 3.3, 5], [2.6, DECK_Y + 0.1, 5]]]} r={0.05} mat={m.paint} />
    <Person who="worker2" p={[4.2, DECK_Y - 3.25, -1.4]} ry={-1.5} /><Model name="kaleshwaram/models/engineer1" force h={1.8} p={[4.4, DECK_Y - 3.25, 2.2]} ry={-1.8} />
    {/* the pump unit on the deck above */}
    <Bx a={[-1.5, DECK_Y + 0.08, 0.8]} b={[0.8, DECK_Y + 1.1, 2.4]} mat={m.paintRed} size={1} />
  </>;
};
// 30 ---------- the end: at road level on the finished bridge, traffic flowing over the sea ----------
export const RoadScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = 2.4, sun = sunDir(ka, az, 0.45);
  return <>
    <KalLight a={ka} at={[0, 0, 0, -60, 22, 0]} az={az} span={160} sun={3.8} exposure={0.76} minEl={0.45} env={0.7} />
    <Sea ka={ka} t={t} sun={sun} />
    <Bridge m={m} t={t} from={-2500} to={400} near={[-200, 120]} />
    <Traffic x0={-500} x1={150} t={t} n={26} />
    <Buoy p={[20, 0, 40]} t={t} />
  </>;
};
export const CageArriveScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = 2.4, sun = sunDir(ka, az, 0.6), dx = -1.2 * t;
  return <>
    <KalLight a={ka} at={[0, 0, 0, 0, 4, 0]} az={az} span={90} sun={3.8} exposure={0.76} minEl={0.6} env={0.7} />
    <Sea ka={ka} t={t} sun={sun} />
    <Vessel m={m} p={[dx, 0, 0]} ry={0.2} casings={false} cages />
    <Model name="b_tug" L={30} p={[dx - 78, 0, 18]} ry={0.2} />
    <Person who="worker2" p={[dx + 14, 2.1, 9.0]} ry={2.2} />
    <group position={[0, 0, -230]}>{Array.from({ length: 30 }, (_, i) => <Pier key={i} m={m} x={-1500 + i * SPAN} t={t} />)}<Deck m={m} x0={-1510} x1={-48} /></group>
  </>;
};
// ======================= v5: researched method (Atal Setu / HZMB), 36 shots =======================
const Arrow: React.FC<{ m: Mats; p: V3; dir: V3; len?: number }> = ({ m, p, dir, len = 3 }) => {
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...dir).normalize()), [dir[0], dir[1], dir[2]]);
  return <group position={p} quaternion={q}>
    <mesh material={m.arrow} position={[0, len / 2, 0]}><cylinderGeometry args={[0.14, 0.14, len, 12]} /></mesh>
    <mesh material={m.arrow} position={[0, len + 0.4, 0]}><coneGeometry args={[0.4, 0.8, 16]} /></mesh>
  </group>;
};
// many rocks, instanced: scattered in a ring (armour) or a heap
const Stones: React.FC<{ m: Mats; n: number; c: V3; r0: number; r1: number; y: number; h?: number; s?: [number, number]; seed?: number; mat?: THREE.Material }> = ({ m, n, c, r0, r1, y, h = 1.2, s = [0.4, 0.9], seed = 3, mat }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => new THREE.DodecahedronGeometry(1, 0), []);
  useLayoutEffect(() => {
    const im = ref.current; if (!im) return; const r = rnd(seed), o = new THREE.Object3D();
    for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, rr = r0 + (r1 - r0) * Math.sqrt(r()), sc = s[0] + (s[1] - s[0]) * r(); o.position.set(c[0] + Math.cos(a) * rr, y + r() * h * (1 - (rr - r0) / Math.max(0.01, r1 - r0) * 0.7), c[2] + Math.sin(a) * rr); o.rotation.set(r() * 6, r() * 6, r() * 6); o.scale.set(sc, sc * (0.6 + 0.4 * r()), sc); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
    im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere();
  });
  return <instancedMesh ref={ref} args={[geo, mat ?? m.rockS, n]} castShadow receiveShadow />;
};
// welding sparks: short ballistic streaks from a point, a warm light
const Sparks: React.FC<{ m: Mats; p: V3; t: number; n?: number }> = ({ m, p, t, n = 36 }) => {
  const seeds = useMemo(() => { const r = rnd(17); return Array.from({ length: n }, () => [r(), (r() - 0.5) * 4, 1 + r() * 3, (r() - 0.5) * 4] as const); }, [n]);
  return <group position={p}>
    <pointLight color="#FFB25A" intensity={30} distance={8} decay={2} />
    <mesh material={m.spark}><sphereGeometry args={[0.07, 10, 8]} /></mesh>
    {seeds.map(([ph, vx, vy, vz], i) => { const tau = ((t * 1.7 + ph) % 1) * 0.55; return <mesh key={i} material={m.spark} position={[vx * tau, vy * tau - 4.9 * tau * tau, vz * tau]}><sphereGeometry args={[0.018, 6, 4]} /></mesh>; })}
  </group>;
};
// particles running up a line (drill cuttings in the air-lift pipe) or drifting (mud plume)
const Rising: React.FC<{ m: Mats; x: number; z: number; y0: number; y1: number; t: number; r: number; n?: number; speed?: number; mat?: THREE.Material }> = ({ m, x, z, y0, y1, t, r, n = 70, speed = 4, mat }) => {
  const big = r > 0.2 ? 1.8 : 1;
  const seeds = useMemo(() => { const q = rnd(23); return Array.from({ length: n }, () => [q(), q() * Math.PI, q() * r, 0.04 + q() * 0.08] as const); }, [n, r]);
  const L = y1 - y0;
  return <>{seeds.map(([ph, a, rr, s], i) => <mesh key={i} material={mat ?? m.rockS} position={[x + Math.cos(a + i) * rr, y0 + ((((t * speed + ph * L) % L) + L) % L), z - Math.abs(Math.sin(a + i)) * rr]} scale={[s * big, s * 0.8 * big, s * big]}><dodecahedronGeometry args={[1, 0]} /></mesh>)}</>;
};
// an orthotropic steel deck span: trapezoid box, stiffener ribs on the webs, lifting lugs
const osdG = (L: number) => {
  const s = new THREE.Shape(); [[-8, 0], [8, 0], [8, -0.3], [4.2, -0.6], [3.6, -4.2], [-3.6, -4.2], [-4.2, -0.6], [-8, -0.3]].forEach(([a, b], i) => (i ? s.lineTo(a, b) : s.moveTo(a, b)));
  const g = new THREE.ExtrudeGeometry(s, { depth: L, bevelEnabled: false }); g.rotateY(Math.PI / 2); g.translate(-L / 2, 0, 0); return worldUV(g, 4);
};
const SteelSpan: React.FC<{ m: Mats; L: number; top: number }> = ({ m, L, top }) => {
  const g = useMemo(() => osdG(L), [L]);
  const ribs = useMemo(() => Array.from({ length: Math.floor(L / 4) }, (_, i) => -L / 2 + 2 + i * 4), [L]);
  return <group position={[0, top, 0]}>
    <mesh geometry={g} material={m.osd} castShadow receiveShadow />
    {ribs.map((x) => [-1, 1].map((sd) => <mesh key={`${x}${sd}`} material={m.osd} position={[x, -2.4, sd * 3.95]} rotation={[sd * -0.16, 0, 0]} castShadow><boxGeometry args={[0.18, 3.6, 0.22]} /></mesh>))}
    {[-L / 2 + 8, L / 2 - 8].flatMap((x) => [-6, 6].map((z) => <Bx key={`${x}${z}`} a={[x - 0.6, 0, z - 0.4]} b={[x + 0.6, 0.9, z + 0.4]} mat={m.darkSteel} size={1} />))}
  </group>;
};
// lifting tower (lattice) on the barge with a strand jack on top
const Tower: React.FC<{ m: Mats; p: V3; H: number }> = ({ m, p, H }) => {
  const b = useMemo(() => boomSegs(H, 0.9), [H]);
  return <group position={p}><group rotation={[0, 0, Math.PI / 2]}><Bars segs={b.chords} r={0.14} mat={m.paint} /><Bars segs={b.lace} r={0.06} mat={m.paint} /></group></group>;
};
// the channel span: two tall piers with ship fenders; the steel span coming up off its barge on strand jacks
export const spanScene = (stage: "lift" | "done"): React.FC<SceneProps> => ({ ka, sa, t }) => {
  const m = useMats(sa), az = 0.8, sun = sunDir(ka, az, 0.55), L = 116, top = stage === "done" ? DECK_Y : Math.min(DECK_Y, 11 + 0.5 * t), H = DECK_Y + 5 - 2;
  return <>
    <KalLight a={ka} at={[0, 0, 0, 0, 12, 0]} az={az} span={130} sun={3.8} exposure={0.76} minEl={0.55} env={0.7} />
    <Sea ka={ka} t={t} sun={sun} />
    {[-62, 62].map((x) => <group key={x}><Pier m={m} x={x} t={t} />
      {/* ship-impact fender collar round the pier at the waterline */}
      <Bx a={[x - 2.9, -1.2, -3.5]} b={[x + 2.9, 3.2, -2.6]} mat={m.fender} size={1} /><Bx a={[x - 2.9, -1.2, 2.6]} b={[x + 2.9, 3.2, 3.5]} mat={m.fender} size={1} />
      <Bx a={[x - 2.9, -1.2, -3.5]} b={[x - 2.0, 3.2, 3.5]} mat={m.fender} size={1} /><Bx a={[x + 2.0, -1.2, -3.5]} b={[x + 2.9, 3.2, 3.5]} mat={m.fender} size={1} />
      {[-0.2, 1.6].map((y) => <Bx key={y} a={[x - 2.95, y, -3.55]} b={[x + 2.95, y + 0.25, 3.55]} mat={m.paint} size={1} />)}
    </group>)}
    <Bridge m={m} t={t} from={-1200} to={-112} near={[-260, -110]} />
    <Deck m={m} x0={-112} x1={-64.5} />
    {stage === "done" ? <Bridge m={m} t={t} from={112} to={1200} near={[64.5, 250]} /> : <Pier m={m} x={112} t={t} />}
    {stage === "done" ? <Deck m={m} x0={64.5} x1={112} /> : null}
    <SteelSpan m={m} L={L} top={top} />
    {stage === "lift" ? <>
      {/* the lifting barge: flat deck, four lattice towers, cross beams carrying the strand jacks */}
      <Bx a={[-60, -2.5, -24]} b={[60, 2.2, 24]} mat={m.paintRed} size={3} />
      <Bx a={[-60.05, -2.5, -24.05]} b={[60.05, 0.6, 24.05]} mat={m.rustDark} size={3} />
      <Bx a={[-60, 2.2, -24]} b={[60, 2.35, 24]} mat={m.deckPlate} size={2.5} />
      {[[-30, -20, "#1F5E9E"], [-24, -20, "#B8382C"], [24, 20, "#E2E0DA"], [30, 20, "#2E6B4F"]].map(([x, z, c], i) => <mesh key={i} position={[x as number, 3.65, z as number]} castShadow><boxGeometry args={[5.9, 2.6, 2.4]} /><meshStandardMaterial color={c as string} roughness={0.6} metalness={0.3} /></mesh>)}
      {Array.from({ length: 10 }, (_, i) => -54 + i * 12).flatMap((x) => [-23.2, 23.2].map((z) => <Cyl key={`${x}${z}`} r={0.3} y0={2.35} y1={3.0} x={x} z={z} mat={m.darkSteel} seg={12} />))}
      {[-50, 50].flatMap((x) => [-12, 12].map((z) => <Tower key={`${x}${z}`} m={m} p={[x, 2.35, z]} H={H} />))}
      {[-50, 50].map((x) => <group key={x}>
        <Bx a={[x - 0.9, H + 1.6, -13]} b={[x + 0.9, H + 3.0, 13]} mat={m.paint} size={1.5} />
        <Bx a={[x - 2.2, H + 3.0, -2.5]} b={[x + 2.2, H + 3.12, 2.5]} mat={m.deckPlate} size={1.5} />
        <Bars segs={[[[x - 2.2, H + 4.1, -2.5], [x + 2.2, H + 4.1, -2.5]], [[x - 2.2, H + 4.1, 2.5], [x + 2.2, H + 4.1, 2.5]], [[x + 2.2, H + 4.1, -2.5], [x + 2.2, H + 4.1, 2.5]], ...[-2.2, 2.2].flatMap((xx) => [-2.5, 2.5].map((zz) => [[x + xx, H + 3.12, zz], [x + xx, H + 4.1, zz]] as Seg))]} r={0.04} mat={m.paint} />
        <Bx a={[x - 1.4, H + 3.12, -1.6]} b={[x - 0.2, H + 4.2, -0.4]} mat={m.paintWhite} size={1} />
        <Person who="worker4" p={[x + 0.8, H + 3.12, 0.6]} ry={Math.PI / 2} />
        {[-6, 6].map((z) => <group key={z}>
          <Cyl r={0.55} y0={H + 3.0} y1={H + 5.0} x={x} z={z} mat={m.paintRed} seg={20} />
          <Cyl r={0.62} y0={H + 4.6} y1={H + 4.85} x={x} z={z} mat={m.darkSteel} seg={20} />
          <Bars segs={Array.from({ length: 12 }, (_, q) => { const a = (q / 12) * Math.PI * 2; return [[x + Math.cos(a) * 0.3, H + 4.85, z + Math.sin(a) * 0.3], [x + Math.cos(a) * 0.9, H + 7.5, z + Math.sin(a) * 0.9]] as Seg; })} r={0.022} mat={m.steel} />
          <Tube pts={[[x + 0.5, H + 3.6, z], [x + 1.2, H + 3.2, z + 0.6], [x + 1.0, H + 3.0, z + 2.4]]} r={0.05} mat={m.hose} />
          <Bars segs={Array.from({ length: 8 }, (_, k) => [[x + Math.cos(k) * 0.18, H + 1.6, z + Math.sin(k) * 0.18], [x + Math.cos(k) * 0.18, top + 0.9, z + Math.sin(k) * 0.18]] as Seg)} r={0.02} mat={m.rope} />
        </group>)}
      </group>)}
      <Foam m={m} x={-60} z={0} r0={1} r1={8} t={t} /><Foam m={m} x={60} z={10} r0={1} r1={8} t={t + 1} />
      <Model name="b_tug" L={28} p={[-40, 0, 46]} ry={0.1} />
      <Person who="worker2" p={[-44, 2.35, 18]} ry={2.4} /><Person who="worker4" p={[30, 2.35, -16]} ry={-1} />
    </> : <Vessel m={m} p={[-140, 0, 70]} ry={0.05} casings={false} />}
  </>;
};

// ---------- made on shore ----------
const Yard: React.FC<{ m: Mats; w?: number }> = ({ m, w = 120 }) => <>
  <Bx a={[-w, -0.4, -w]} b={[w, 0, w]} mat={m.concrete} size={6} />
  <Bx a={[-60, 0, -48]} b={[60, 18, -46]} mat={m.corr} size={3} />
  <Bx a={[-60, 18, -50]} b={[60, 18.4, -20]} mat={m.corr} size={3} />
  {Array.from({ length: 11 }, (_, i) => <Bx key={i} a={[-60 + i * 12 - 0.3, 0, -21]} b={[-60 + i * 12 + 0.3, 18, -20.4]} mat={m.paint} size={1} />)}
</>;
export const YardCasingScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = 2.3;
  return <>
    {DAY(ka, az, [0, 0, 0, 0, 1, -4], 40, 0.7)}
    <Yard m={m} />
    {/* turning rolls holding a casing section, a welder on the seam, finished casings stacked behind */}
    <group position={[0, 1.6, 0]} rotation={[t * 0.05, 0, 0]}><mesh geometry={casingLying} material={m.casing} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow /></group>
    <mesh material={m.weld} position={[0, 1.6, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[R + 0.035, R + 0.035, 0.12, 48, 1, true]} /></mesh>
    {[-9, 9].map((x) => <group key={x}>{[-0.8, 0.8].map((z) => <mesh key={z} material={m.darkSteel} position={[x, 0.42, z]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.38, 0.38, 0.5, 24]} /></mesh>)}<Bx a={[x - 0.6, 0, -1.4]} b={[x + 0.6, 0.25, 1.4]} mat={m.paint} size={1} /></group>)}
    <Model name="b_welder" h={1.3} p={[0.4, 0, 1.75]} ry={Math.PI} />
    <Sparks m={m} p={[0, 1.65, R + 0.05]} t={t} />
    {[[-4, -8], [-1.6, -8], [0.8, -8], [-2.8, -6], [-0.4, -6]].map(([z, y], i) => <mesh key={i} geometry={casingLying} material={m.casing} position={[4 + (i % 2), 1.1 + (i > 2 ? 2.0 : 0), z * 1 - 12 + (i > 2 ? 1.2 : 0)]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow />)}
    <Person who="worker4" p={[-5, 0, 3.5]} ry={2.6} />
  </>;
};
export const YardCageScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = 2.3;
  return <>
    {DAY(ka, az, [0, 0, 0, -4, 1, -2], 40, 0.7)}
    <Yard m={m} />
    {[0, -5, -10].map((z) => <group key={z} position={[-12, 1.2, z]} rotation={[0, 0, -Math.PI / 2]}><Cage m={m} bot={0} top={24} sonic /></group>)}
    {[0, -5, -10].flatMap((z) => [-10, -2, 6].map((x) => <Bx key={`${x}${z}`} a={[x - 0.3, 0, z - 1.3]} b={[x + 0.3, 0.2, z + 1.3]} mat={m.trunk} />))}
    <Person who="worker2" p={[-4, 0, 1.6]} ry={Math.PI} /><Person who="worker4" p={[2, 0, -2.6]} ry={0.3} />
    <Model name="kaleshwaram/models/engineer1" force h={1.8} p={[6, 0, 2.5]} ry={-2.4} />
  </>;
};
export const YardSegScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = 2.3;
  return <>
    {DAY(ka, az, [0, 0, 0, 0, 3, -6], 60, 0.7)}
    <Yard m={m} w={200} />
    {/* rows of cured segments stacked two high */}
    {Array.from({ length: 6 }, (_, i) => [0, 1].map((lv) => <Segment key={`${i}${lv}`} m={m} x={-30 + i * 4.2} y={3.4 + lv * 3.4} />))}
    {Array.from({ length: 6 }, (_, i) => <Segment key={`b${i}`} m={m} x={-30 + i * 4.2 + 30} y={3.4} />)}
    {/* the match-casting cell: steel moulds round the new segment, cast against the last one */}
    <group position={[22, 0, 18]}>
      <Segment m={m} x={-3.7} y={3.4} />
      {[-1, 1].map((s) => <Bx key={s} a={[-1.9, 0, s * 8.6 - 0.4]} b={[1.9, 4.2, s * 8.6 + 0.4]} mat={m.paint} size={1.5} />)}
      <Bx a={[-1.9, 3.4, -8.6]} b={[1.9, 3.6, 8.6]} mat={m.concWetFresh} size={2} />
      <Bx a={[1.9, 0, -9]} b={[2.4, 4.6, 9]} mat={m.paint} size={1.5} />
      <Person who="worker2" p={[0.5, 3.6, 2]} ry={-1} /><Person who="worker4" p={[-0.8, 3.6, -3]} ry={1.4} />
    </group>
    <Model name="kaleshwaram/models/gantry" force h={14} p={[0, 0, 18]} ry={Math.PI / 2} />
  </>;
};
export const YardLoadScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = 2.3, sun = sunDir(ka, az, 0.7), lift = 9 + 0.4 * Math.sin(t * 0.5);
  return <>
    {DAY(ka, az, [0, 0, 0, 10, 2, 10], 70, 0.7)}
    <Sea ka={ka} t={t} sun={sun} rects={[[-4000, 4000, 2, 4000]]} />
    <Bx a={[-80, -6, -60]} b={[80, 2.5, 2]} mat={m.concrete} size={5} />
    {Array.from({ length: 8 }, (_, i) => <Cyl key={i} r={0.45} y0={2.5} y1={3.3} x={-60 + i * 16} z={1.2} mat={m.paintWhite} seg={12} />)}
    {Array.from({ length: 5 }, (_, i) => <Segment key={i} m={m} x={-30 + i * 4.2} y={2.5 + 3.4} />)}
    <Vessel m={m} p={[-10, 0, 14]} casings={false} segs />
    <RealCrane ground={2.5} hook={[2, 9]} ry={Math.PI / 2 + 0.25} k={15}>
      <group position={[0, lift - 2.5 - 16.86, 0]}><Bars segs={[[-1.4, -5], [1.4, -5], [-1.4, 5], [1.4, 5]].map(([x, z]) => [[0, 4, 0], [x, 0.2, z]] as Seg)} r={0.03} mat={m.rope} /><Segment m={m} x={0} y={0.2} /></group>
    </RealCrane>
    <Person who="worker2" p={[4, 2.5, -4]} ry={2.2} />
  </>;
};
export const TowScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = 2.4, sun = sunDir(ka, az, 0.6), dx = -1.2 * t;
  return <>
    {DAY(ka, az, [0, 0, 0, 0, 4, 0], 90, 0.6)}
    <Sea ka={ka} t={t} sun={sun} />
    <Vessel m={m} p={[dx, 0, 0]} ry={0.2} casings={false} segs />
    <Model name="b_tug" L={30} p={[dx - 78, 0, 18]} ry={0.2} />
    <Bars segs={[[[dx - 64, 3.2, 15.2], [dx - 39, 4.5, 8.0]]]} r={0.06} mat={m.rope} />
    <group position={[0, 0, -230]}><Bridge m={m} t={t} from={-1500} to={-50} /></group>
  </>;
};

// ---------- RCD: reverse circulation drilling, cuttings air-lifted up the drill pipe (cutaway) ----------
export const RcdScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = 2.0, sun = sunDir(ka, az, 0.8), deckY = 4.5, bit = PILE_BOT + 0.4 - 0.02 * t;
  return <>
    {DAY(ka, az, [0, -12, 0, 0, -14, 0], 70)}
    <Sea ka={ka} t={t} sun={sun} rects={[[-4000, 4000, -4000, 0]]} />
    <Ground m={m} x0={-50} x1={50} zBack={-40} piles={[0]} />
    <WaterVol m={m} x0={-50} x1={50} zBack={-40} y0={SEABED} y1={-0.05} notches={[{ x: 0, r: R + 0.04 }]} />
    <Pile m={m} x={0} cut st={{ casing: [CASING_BOT, deckY + 1.5], slurry: [bit + 0.8, 1.0] }} />
    <Pile m={m} x={0} cut st={{ casing: [CASING_BOT, CASING_BOT], slurry: [PILE_BOT, bit] }} />
    {/* drill string cut open, cuttings rushing up inside it; the bit with roller cutters */}
    <group rotation={[0, t * 0.8, 0]}>
      <Cyl r={0.36} y0={bit + 0.8} y1={deckY + 4} mat={m.steel} half open seg={24} size={2} />
      <group position={[0, bit, 0]}>
        <Cyl r={R - 0.08} y0={0} y1={0.8} mat={m.darkSteel} seg={36} size={1} />
        {Array.from({ length: 8 }, (_, k) => { const a = (k / 8) * Math.PI * 2, rr = 0.3 + (k % 2) * 0.45; return <mesh key={k} material={m.paint} position={[Math.cos(a) * rr, -0.15, Math.sin(a) * rr]} rotation={[Math.PI / 2, 0, a]}><coneGeometry args={[0.16, 0.38, 10]} /></mesh>; })}
      </group>
    </group>
    <Rising m={m} x={0} z={-0.05} y0={bit + 0.8} y1={deckY + 3} t={t} r={0.26} n={160} speed={6} mat={m.clay} />
    <Trestle m={m} x0={-18} x1={18} z0={-18} z1={-1.6} y={deckY} rails={["n"]} />
    {/* the RCD rig sitting on the casing: rotary head, air compressor hose, discharge hose to the desander */}
    <Bx a={[-1.8, deckY + 1.5, -1.8]} b={[1.8, deckY + 3.6, 1.0]} mat={m.paint} size={1.5} />
    <Tube pts={[[0.4, deckY + 4, -0.2], [2.5, deckY + 5, -2], [5, deckY + 2, -6], [6, deckY + 0.6, -9]]} r={0.18} mat={m.hose} />
    <Bx a={[4.5, deckY, -12]} b={[9, deckY + 3, -8.5]} mat={m.skin} size={1.5} />
    <Person who="worker2" p={[-3, deckY, -3]} ry={1.8} />
  </>;
};
// ---------- pile integrity test: probes in the sonic tubes, the signal on the tablet ----------
export const SonicScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = 2.2, sun = sunDir(ka, az, 0.8), deckY = 4.5, top = deckY + 1.3;
  const tubes: [number, number][] = [[0.6, 0.6], [-0.6, 0.6], [0.6, -0.6], [-0.6, -0.6]];
  return <>
    {DAY(ka, az, [0, 0, 0, 0, 5, -2], 30)}
    <Sea ka={ka} t={t} sun={sun} />
    <Trestle m={m} x0={-12} x1={12} z0={-16} z1={-1.8} y={deckY} rails={["n", "w", "e"]} />
    <Pile m={m} x={0} st={{ casing: [CASING_BOT, deckY + 1.5], conc: top }} />
    {tubes.map(([x, z], i) => <group key={i}><Cyl r={0.05} y0={top - 0.2} y1={top + 0.6} x={x} z={z} mat={m.steel} seg={12} size={1} />
      {i < 2 ? <Tube pts={[[x, top + 0.6, z], [x * 1.5, top + 1.4, z - 1.2], [1.5, deckY + 0.6, -3.2], [2.2, deckY + 0.5, -3.6]]} r={0.025} mat={m.hose} /> : null}</group>)}
    <Bx a={[1.6, deckY, -4.4]} b={[3.0, deckY + 0.9, -3.2]} mat={m.paintRed} size={1} />
    <Model name="kaleshwaram/models/engineer1" force h={1.8} p={[3.4, deckY, -2.4]} ry={-2.6} />
    <Person who="worker2" p={[-1.8, deckY, -2.6]} ry={2.2} />
    {/* the sound path between two tubes, drawn as rings */}
    {[0, 1, 2].map((k) => <mesh key={k} material={m.signal} position={[0, top + 0.02, 0.6]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.15 + ((t * 0.8 + k * 0.33) % 1) * 0.6, 0.18 + ((t * 0.8 + k * 0.33) % 1) * 0.6, 32]} /></mesh>)}
  </>;
};
// ---------- pre-dredging and levelling the seabed under the future box (cutaway) ----------
export const DredgeScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = 2.0, sun = sunDir(ka, az, 0.8), gy = SEABED + 1.2 + 1.5 * Math.max(0, Math.sin(t * 0.6));
  return <>
    {DAY(ka, az, [0, -6, -3, 0, -8, -3], 70)}
    <Sea ka={ka} t={t} sun={sun} rects={[[-4000, 4000, -4000, 0]]} />
    <Ground m={m} x0={-50} x1={50} zBack={-40} piles={PX} deep={false} />
    <WaterVol m={m} x0={-50} x1={50} zBack={-40} y0={SEABED} y1={-0.05} notches={PX.map((x) => ({ x, r: R + 0.04 }))} />
    {PX.flatMap((x) => PZ.map((z) => <Pile key={`${x}${z}`} m={m} x={x} z={z} cut={z === 0} st={{ casing: [CASING_BOT, 1.2], conc: 1.6 }} />))}
    {/* rock fill levelling layer laid on the dredged bed */}
    <Stones m={m} n={260} c={[-6, 0, -5]} r0={0} r1={9} y={SEABED + 0.2} h={0.5} s={[0.25, 0.5]} />
    {/* the clamshell grab, its wires up to the crane, a plume of mud */}
    <group position={[10.5, gy, -2]} scale={1.6}>
      <Bx a={[-0.6, 1.0, -0.6]} b={[0.6, 2.2, 0.6]} mat={m.darkSteel} size={1} />
      {[-1, 1].map((s) => <mesh key={s} material={m.paint} position={[s * 0.8, 0.5, 0]} rotation={[0, 0, s * 0.35]} castShadow><cylinderGeometry args={[1.0, 1.0, 1.8, 20, 1, false, s > 0 ? 0 : Math.PI, Math.PI]} /></mesh>)}
    </group>
    <Bars segs={[[[10.3, gy + 2.2, -2], [10.3, 30, -2]], [[10.7, gy + 2.2, -2], [10.7, 30, -2]]]} r={0.04} mat={m.rope} />
    {Array.from({ length: 14 }, (_, i) => { const r = rnd(40 + i), a = r() * 6.3, rr = 1 + r() * 3.5, ph = (t * 0.25 + r()) % 1; return <mesh key={i} material={m.plume} position={[10.5 + Math.cos(a) * rr * (0.5 + ph), SEABED + 0.4 + ph * 3, -2 + Math.sin(a) * rr * 0.4]} scale={0.6 + ph * 1.8}><sphereGeometry args={[1, 12, 8]} /></mesh>; })}
  </>;
};
// ---------- the box lowered by a floating heavy-lift crane ----------
export const LowerFcScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = -2.0, sun = sunDir(ka, az, 0.75), y = 7 - 0.2 * t, k = 22, hookY = -3 + 1.178 * k;
  return <>
    {DAY(ka, az, [0, 0, 0, 0, 2, -3], 80, 0.75)}
    <Sea ka={ka} t={t} sun={sun} />
    {PX.flatMap((x) => PZ.map((z) => <Pile key={`${x}${z}`} m={m} x={x} z={z} st={{ casing: [CASING_BOT, 1.2], conc: 1.6 }} />))}
    <BoxShell m={m} y={y} />
    <Model name="b_fcrane" h={1.897 * k} p={[0, -3, -3.3 + 0.8 * k]} ry={-Math.PI / 2} />
    <Bars segs={[[-CX + 1, CZB + 0.5], [CX - 1, CZB + 0.5], [-CX + 1, CZF - 0.5], [CX - 1, CZF - 0.5]].map(([x, z]) => [[0, hookY - 0.5, -3.3], [x, y + CTOP + 0.1, z]] as Seg)} r={0.035} mat={m.rope} />
    <Person who="worker2" p={[-8, y + CTOP + 0.06, CZB + 0.5]} ry={0.4} /><Person who="worker4" p={[7, y + CTOP + 0.06, CZF - 0.5]} ry={2.8} />
  </>;
};
// ---------- after the cap: box walls cut away, rock armour round the piles against scour (cutaway) ----------
export const ArmourScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = 2.0, sun = sunDir(ka, az, 0.8), drop = (t * 0.5) % 1;
  return <>
    {DAY(ka, az, [0, -6, -3, 0, -6, -3], 70)}
    <Sea ka={ka} t={t} sun={sun} rects={[[-4000, 4000, -4000, 0]]} />
    <Ground m={m} x0={-50} x1={50} zBack={-40} piles={PX} deep={false} />
    <WaterVol m={m} x0={-50} x1={50} zBack={-40} y0={SEABED} y1={CBOT + 0.3} notches={PX.map((x) => ({ x, r: R + 0.04 }))} />
    <WaterVol m={m} x0={-50} x1={50} zBack={-40} y0={CBOT + 0.3} y1={-0.05} notches={[{ xa: -CX + WALL - 0.02, xb: CX - WALL + 0.02, d: -(CZB + WALL) + 0.02 }]} />
    <PilesBelow m={m} cut />
    {/* the finished pile cap (seal + cap) cut through, the column rising out of the sea */}
    <Slab x0={-CX + WALL} x1={CX - WALL} zBack={CZB + WALL} y0={CBOT + 0.3} y1={CAP_TOP} notches={PX.map((x) => ({ x, r: R + 0.03 }))} mat={m.concCut} size={3} />
    {PX.map((x) => <Bx key={x} a={[x - R, CBOT + 0.3, -0.01]} b={[x + R, CAP_TOP, 0]} mat={m.concCut} />)}
    <group position={[0, 0, -3.3]}><Pier m={m} x={0} t={t} /></group>
    <Stones m={m} n={420} c={[0, 0, -4]} r0={3} r1={22} y={SEABED} h={2.2} s={[0.4, 1.0]} />
    {/* stones falling from the fall-pipe vessel */}
    <Cyl r={0.6} y0={SEABED + 4} y1={4} x={16} z={-12} mat={m.paint} seg={16} />
    {Array.from({ length: 10 }, (_, i) => <mesh key={i} material={m.rockS} position={[16 + Math.sin(i) * 0.6, SEABED + 4 - ((drop + i * 0.1) % 1) * 3, -12 + Math.cos(i) * 0.6]} scale={0.45}><dodecahedronGeometry args={[1, 0]} /></mesh>)}
  </>;
};
// ---------- a precast pier lifted onto the cap by the floating crane ----------
export const PrecastPierScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = -0.6, sun = sunDir(ka, az, 0.8), k = 30, hookY = -3 + 1.178 * k, low = 2.0 - 0.15 * t;
  return <>
    {DAY(ka, az, [0, 0, 0, 0, 10, -3], 90)}
    <Sea ka={ka} t={t} sun={sun} rects={[[-4000, 4000, -4000, CZB], [-4000, 4000, CZF, 4000], [-4000, -CX, CZB, CZF], [CX, 4000, CZB, CZF]]} />
    <Cofferdam m={m} t={t} pour={CAP_TOP} bare />
    <Bx a={[-CX + WALL, SEAL_T, CZB + WALL]} b={[CX - WALL, CAP_TOP, CZF - WALL]} mat={m.concFresh} size={3} />
    <PilesBelow m={m} />
    <group position={[0, low, -3.3]}><Pier m={m} x={0} foam={false} /></group>
    <Model name="b_fcrane" h={1.897 * k} p={[0, -3, -3.3 + 0.8 * k]} ry={-Math.PI / 2} />
    <Bars segs={[[-1.6, -2.2], [1.6, -2.2], [-1.6, 2.2], [1.6, 2.2]].map(([x, z]) => [[0, hookY - 0.5, -3.3], [x, low + DECK_Y - 3.6, -3.3 + z]] as Seg)} r={0.04} mat={m.rope} />
    <Person who="worker2" p={[-6, CTOP + 0.06, CZB + 0.5]} ry={0.4} /><Person who="worker4" p={[5, CAP_TOP, -1]} ry={2.6} />
  </>;
};
// ---------- HOOK: the build front at sea, from wave height ----------
export const HookSeaScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = -0.5, sun = sunDir(ka, az, 0.55), k = 30, hookY = -3 + 1.178 * k, low = 3.0 - 0.15 * t;
  return <>
    <KalLight a={ka} at={[0, 0, 0, -20, 12, -10]} az={az} span={140} sun={3.8} exposure={0.76} minEl={0.55} env={0.7} />
    <Sea ka={ka} t={t} sun={sun} rects={[[-4000, 4000, -4000, CZB], [-4000, 4000, CZF, 4000], [-4000, -CX, CZB, CZF], [CX, 4000, CZB, CZF]]} />
    <Cofferdam m={m} t={t} pour={CAP_TOP} bare />
    <Bx a={[-CX + WALL, SEAL_T, CZB + WALL]} b={[CX - WALL, CAP_TOP, CZF - WALL]} mat={m.concFresh} size={3} />
    <PilesBelow m={m} />
    <group position={[0, low, -3.3]}><Pier m={m} x={0} foam={false} /></group>
    <Model name="b_fcrane" h={1.897 * k} p={[0, -3, -3.3 + 0.8 * k]} ry={-Math.PI / 2} />
    <Bars segs={[[-1.6, -2.2], [1.6, -2.2], [-1.6, 2.2], [1.6, 2.2]].map(([x, z]) => [[0, hookY - 0.5, -3.3], [x, low + DECK_Y - 3.6, -3.3 + z]] as Seg)} r={0.04} mat={m.rope} />
    <Person who="worker2" p={[-6, CTOP + 0.06, CZB + 0.5]} ry={0.4} /><Person who="worker4" p={[6.5, CTOP + 0.06, CZB + 0.5]} ry={-0.4} />
    {/* the finished bridge running back to the horizon, the gantry waiting on the last pier */}
    <group position={[-100, 0, -3.3]}><Bridge m={m} t={t} from={-1600} to={0} near={[-120, 2.5]} /><Gantry m={m} lift={DECK_Y} hung={4} /></group>
    <Pier m={m} x={-50} t={t} />
    <Vessel m={m} p={[-30, 0, 46]} ry={0.15} casings={false} segs />
    <Model name="b_tug" L={26} p={[34, 0, -42]} ry={2.6} />
    <Foam m={m} x={34} z={-42} r0={2} r1={9} t={t} />
    {[[60, 30], [80, -20]].map(([x, z]) => <Buoy key={x} p={[x, 0, z]} t={t} h={4} />)}
  </>;
};
// ---------- segment joint: shear keys, epoxy on the face, temporary stressing bars across the joint ----------
export const JointDeckScene = (what: "epoxy" | "bars"): React.FC<SceneProps> => ({ ka, sa, t }) => {
  const m = useMats(sa), az = what === "epoxy" ? 0.35 : 2.2, sun = sunDir(ka, az, 0.75), xf = 2.5 + 7 * SEG + 0.02, gap = what === "epoxy" ? 2.6 : 0.0;
  const keys = useMemo(() => { const k: V3[] = []; for (let y = -2.8; y < -0.9; y += 0.45) for (const z of [-3.3, 3.3]) k.push([0, DECK_Y + y, z]); for (let z = -7; z <= 7; z += 1.0) if (Math.abs(z) > 4.4) k.push([0, DECK_Y - 0.25, z]); return k; }, []);
  return <>
    {DAY(ka, az, [0, 0, 0, 30, 18, 0], 60, 0.75)}
    <Sea ka={ka} t={t} sun={sun} />
    {[-1, 0, 1].map((i) => <Pier key={i} m={m} x={i * SPAN} t={t} />)}
    <Deck m={m} x0={-SPAN - 30} x1={2.5} joints={[-60, 2.5]} />
    {Array.from({ length: 7 }, (_, i) => <Segment key={i} m={m} x={2.5 + SEG / 2 + i * SEG} y={DECK_Y} />)}
    {/* the next segment hanging just short of the last one; shear keys on the face; epoxy being spread */}
    <Segment m={m} x={xf + SEG / 2 + gap} y={DECK_Y} />
    {keys.map((p, i) => <mesh key={i} material={m.conc} position={[xf + 0.08, p[1], p[2]]} castShadow><boxGeometry args={[0.16, 0.24, 0.3]} /></mesh>)}
    {what === "epoxy" ? <>
      <Bx a={[xf + 0.17, DECK_Y - 3.0, -3.7]} b={[xf + 0.19, DECK_Y - 0.6, -2.9]} mat={m.epoxy} shadow={false} />
      <Bx a={[xf + 0.17, DECK_Y - 0.55, -7.6]} b={[xf + 0.19, DECK_Y - 0.05, -4.4]} mat={m.epoxy} shadow={false} />
      <Bx a={[xf + 0.3, DECK_Y - 3.4, -6]} b={[xf + 2.6, DECK_Y - 3.25, -1.5]} mat={m.deckPlate} size={2} />
      <Person who="worker2" p={[xf + 1.0, DECK_Y - 3.25, -4.2]} ry={-Math.PI / 2} />
    </> : <>
      {/* high-strength bars across the joint on the deck, anchored in blisters, nuts tightened */}
      {[-6.5, -2.2, 2.2, 6.5].map((z) => <group key={z}>
        <Bx a={[xf - 1.2, DECK_Y + 0.08, z - 0.35]} b={[xf - 0.6, DECK_Y + 0.7, z + 0.35]} mat={m.concFresh} size={1} />
        <Bx a={[xf + 0.6, DECK_Y + 0.08, z - 0.35]} b={[xf + 1.2, DECK_Y + 0.7, z + 0.35]} mat={m.concFresh} size={1} />
        <Bars segs={[[[xf - 1.5, DECK_Y + 0.42, z], [xf + 1.5, DECK_Y + 0.42, z]]]} r={0.025} mat={m.rebarT} />
        {[-1.3, 1.3].map((dx) => <mesh key={dx} material={m.darkSteel} position={[xf + dx, DECK_Y + 0.42, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.06, 0.06, 0.1, 6]} /></mesh>)}
      </group>)}
      <Person who="worker4" p={[xf + 2, DECK_Y + 0.08, -4.3]} ry={-1.8} /><Model name="kaleshwaram/models/engineer1" force h={1.8} p={[xf - 2.4, DECK_Y + 0.08, 0.2]} ry={1.2} />
    </>}
    <Bars segs={[[[xf + SEG / 2 + gap, DECK_Y + 0.1, -2.5], [xf + SEG / 2 + gap, DECK_Y + 6.5, -4.6]], [[xf + SEG / 2 + gap, DECK_Y + 0.1, 2.5], [xf + SEG / 2 + gap, DECK_Y + 6.5, 4.6]]]} r={0.05} mat={m.darkSteel} />
    <Gantry m={m} lift={DECK_Y} hung={0} />
  </>;
};
// ---------- finishing: waterproofing, the paver laying asphalt, the roller behind ----------
export const PaveScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = 2.3, sun = sunDir(ka, az, 0.6), px = -2 - 0.4 * t;
  return <>
    {DAY(ka, az, [0, 0, 0, -10, DECK_Y, 0], 70, 0.6)}
    <Sea ka={ka} t={t} sun={sun} />
    <Bridge m={m} t={t} from={-1200} to={300} near={[-60, 60]} />
    {/* bare deck with a waterproofing membrane ahead of the paver (cover the asphalt there) */}
    <Bx a={[-200, DECK_Y + 0.085, -7.4]} b={[px - 4, DECK_Y + 0.1, -0.4]} mat={m.membrane} shadow={false} />
    <Model name="b_paver" L={6.5} p={[px, DECK_Y + 0.1, -3.9]} ry={Math.PI} />
    <Model name="b_roller" L={4.8} p={[px + 12, DECK_Y + 0.1, -3.4]} ry={Math.PI} />
    <Person who="worker2" p={[px + 4.5, DECK_Y + 0.1, -6.6]} ry={-1.6} /><Person who="worker4" p={[px + 6, DECK_Y + 0.1, -1.2]} ry={-1.4} />
    <Model name="truck" L={9} p={[px - 14, DECK_Y + 0.1, -4]} ry={0} />
  </>;
};
// ---------- the load test: loaded lorries parked on a span, the deflection measured ----------
export const LoadTestScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = 2.3, sun = sunDir(ka, az, 0.6);
  return <>
    {DAY(ka, az, [0, 0, 0, 25, DECK_Y, 0], 80, 0.6)}
    <Sea ka={ka} t={t} sun={sun} />
    <Bridge m={m} t={t} from={-1200} to={600} near={[-30, 80]} />
    {[0, 1, 2, 3].flatMap((i) => [-5.4, -1.8, 1.8, 5.4].map((z) => <Model key={`${i}${z}`} name="truck" L={10} p={[8 + i * 11, DECK_Y + 0.08, z]} ry={0} />))}
    {[[2, -7], [48, 6.8]].map(([x, z], i) => <group key={i}><Cyl r={0.04} y0={DECK_Y + 0.08} y1={DECK_Y + 1.5} x={x} z={z} mat={m.steel} seg={8} /><mesh material={m.paint} position={[x, DECK_Y + 1.6, z]}><boxGeometry args={[0.3, 0.25, 0.25]} /></mesh></group>)}
    <Model name="kaleshwaram/models/engineer1" force h={1.8} p={[1, DECK_Y + 0.08, -6.2]} ry={1.2} />
  </>;
};
// ======================= PROGRESS: one site, one drone view, the pier grows step by step =======================
// The finished bridge runs back from the pier at x = -50; the new pier is built at x = 0. Its foundation (6 piles, the
// box, the cap) is centred on the bridge line (z = 0), so everything below is shifted +3.3 in z.
const FZ = 3.3;
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const sm = (k: number) => k * k * (3 - 2 * k);
// ---- the underwater x-ray for the drilling + cage stages: see-through water and casings round the pile group ----
const XR = { x0: -12, x1: 12, z0: -9.5, z1: 9.5 };
const ROCK_TOP = -40;
const useXrayMats = () => useMemo(() => ({
  water: new THREE.MeshStandardMaterial({ color: "#1A5A72", roughness: 0.2, metalness: 0.1, transparent: true, opacity: 0.42, depthWrite: false }),
  deep: new THREE.MeshBasicMaterial({ color: "#0B2A38", fog: false }),
  casing: new THREE.MeshStandardMaterial({ color: "#8A5636", roughness: 0.6, metalness: 0.3, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide }),
  bore: new THREE.MeshStandardMaterial({ color: "#C8B79A", roughness: 0.9, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }),
  seabed: new THREE.MeshStandardMaterial({ color: "#4E4330", roughness: 1, transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide }),
  rock: new THREE.MeshStandardMaterial({ color: "#3A3834", roughness: 1, transparent: true, opacity: 0.75, depthWrite: false, side: THREE.DoubleSide }),
  slurry: new THREE.MeshStandardMaterial({ color: "#A87B3E", emissive: "#3A2510", roughness: 0.5, transparent: true, opacity: 0.72, depthWrite: false, side: THREE.DoubleSide }),
  bit: new THREE.MeshStandardMaterial({ color: "#FF8A2A", emissive: "#7A3000", roughness: 0.4, metalness: 0.5 }),
  conc: new THREE.MeshStandardMaterial({ color: "#B9B4AA", roughness: 0.8 }),
}), []);
// stage 3: the bore at (-6.6, FZ - 6.6) is drilled down to the rock (the bit turning on the kelly), then held full of bentonite;
// stage 4: the cage goes into (0, FZ - 6.6) and concrete fills (6.6, FZ - 6.6) from the bottom, pushing the bentonite out
const XrayBores: React.FC<{ m: Mats; xm: ReturnType<typeof useXrayMats>; st: number; t: number }> = ({ m, xm, st, t }) => {
  const top = 4.5 + 1.5, bit = st === 3 ? Math.max(PILE_BOT + 1, top - 2 - 8.4 * (t - 1)) : PILE_BOT + 1;
  const conc = st === 4 ? Math.min(top - 0.1, PILE_BOT + 8.2 * Math.max(0, t - 1)) : PILE_BOT;
  const cx = (XR.x0 + XR.x1) / 2, cz = (XR.z0 + XR.z1) / 2;
  return <>
    {/* the see-through sea surface, the seabed and the hard rock under it */}
    <mesh material={xm.water} position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[6000, 6000]} /></mesh>
    <mesh material={xm.deep} position={[0, -75, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[6000, 6000]} /></mesh>
    <mesh material={xm.seabed} position={[cx, SEABED, cz]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[42, 64]} /></mesh>
    <mesh material={xm.rock} position={[cx, ROCK_TOP, cz]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[36, 64]} /></mesh>
    {PX.flatMap((x) => PZ.map((z) => {
      const wx = x, wz = z + FZ, drilling = st === 3 && x === -6.6 && z === -6.6, caged = st === 4 && x === 0 && z === -6.6, pour = st === 4 && x === 6.6 && z === -6.6;
      const done = st === 4 && x === -6.6 && z === -6.6;   // drilled and concreted before
      const full = drilling ? bit : st === 4 ? PILE_BOT : CASING_BOT;   // how deep this bore is open
      return <group key={`${x}${z}`} position={[wx, 0, wz]}>
        <Cyl r={R + 0.03} y0={CASING_BOT} y1={top} mat={xm.casing} open seg={40} shadow={false} />
        <mesh material={m.casingDark} position={[0, top - 0.25, 0]}><cylinderGeometry args={[R + 0.07, R + 0.07, 0.3, 40, 1, true]} /></mesh>
        {full < CASING_BOT ? <Cyl r={R - 0.05} y0={full} y1={CASING_BOT} mat={xm.bore} open seg={32} shadow={false} /> : null}
        {/* what fills the bore */}
        {done ? <Cyl r={R - 0.08} y0={PILE_BOT} y1={top - 0.1} mat={xm.conc} seg={28} /> : null}
        {pour ? <><Cyl r={R - 0.08} y0={PILE_BOT} y1={conc} mat={xm.conc} seg={28} /><Cyl r={R - 0.09} y0={conc} y1={top - 0.6} mat={xm.slurry} seg={28} shadow={false} />
          <Cyl r={0.15} y0={conc - 2} y1={top + 1.8} mat={m.steel} seg={12} /></> : null}
        {(drilling && t > 2) || caged || (st === 4 && !pour && !done) ? <Cyl r={R - 0.09} y0={drilling ? bit + 1.6 : PILE_BOT} y1={top - 0.6} mat={xm.slurry} seg={28} shadow={false} /> : null}
        {drilling ? <group rotation={[0, t * 2.4, 0]}>
          <Cyl r={0.3} y0={bit + 1.6} y1={rigTool(4.5)} mat={m.steel} seg={10} size={2} />
          <group position={[0, bit, 0]}><Cyl r={R - 0.14} y0={0} y1={1.6} mat={xm.bit} seg={32} size={1.5} />
            {Array.from({ length: 10 }, (_, k) => { const a = (k / 10) * Math.PI * 2; return <mesh key={k} material={m.paint} position={[Math.cos(a) * 0.75, -0.1, Math.sin(a) * 0.75]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.1, 0.3, 6]} /></mesh>; })}</group>
        </group> : null}
        {/* bentonite pushes on the bore walls so they cannot cave in */}
        {drilling && t > 6 ? [-18, -26, -34].map((y, i) => <group key={y}><Arrow m={m} p={[-R + 0.15, y, 0]} dir={[-1, 0, 0]} len={1.4 + 0.2 * Math.sin(t * 4 + i)} /><Arrow m={m} p={[R - 0.15, y, 0]} dir={[1, 0, 0]} len={1.4 + 0.2 * Math.sin(t * 4 + i)} /></group>) : null}
        {/* concrete goes in through the tremie and rises from the bottom */}
        {pour ? <Arrow m={m} p={[0.5, conc + 0.6, 0]} dir={[0, 1, 0]} len={2.2} /> : null}
      </group>;
    }))}
    {/* the bentonite line from the plant on the platform into the bore */}
    {st === 3 ? <Tube pts={[[-12, 4.5 + 1.2, -22], [-10, 4.5 + 0.6, -14], [-7.6, top + 0.8, FZ - 6.6 - 0.8], [-7.2, top - 0.4, FZ - 6.6 - 0.4]]} r={0.16} mat={m.hose} /> : null}
  </>;
};
export const progressScene = (st: number): React.FC<SceneProps> => ({ ka, sa, t }) => {
  const m = useMats(sa), az = 0.6, sun = sunDir(ka, az, 0.75), deckY = 4.5;
  const boxed = st >= 6 && st <= 8, xr = st === 3 || st === 4;
  const rects: [number, number, number, number][] = boxed
    ? [[-4000, 4000, -4000, CZB + FZ], [-4000, 4000, CZF + FZ, 4000], [-4000, -CX, CZB + FZ, CZF + FZ], [CX, 4000, CZB + FZ, CZF + FZ]]
    : xr ? [[-4000, 4000, -4000, XR.z0], [-4000, 4000, XR.z1, 4000], [-4000, XR.x0, XR.z0, XR.z1], [XR.x1, 4000, XR.z0, XR.z1]] : [[-4000, 4000, -4000, 4000]];
  const xm = useXrayMats();
  const pileTop = st >= 5 ? 1.2 : deckY + 1.5;
  const boxY = Math.max(0, 6 - 0.9 * t), drive = Math.max(6, 13 - 1.2 * t) + 0.04 * Math.sin(t * 90), cageTop = Math.max(deckY + 2, deckY + 13 - 1.4 * t);
  return <>
    {DAY(ka, az, [0, 0, 0, -10, 2, 0], 120, 0.62)}
    {xr ? null : <Sea ka={ka} t={t} sun={sun} rects={rects} />}
    {/* the finished bridge (and, at the end, the new span) */}
    <Bridge m={m} t={t} from={-1500} to={st >= 12 ? 300 : st >= 11 ? 0 : -50} near={[-170, st >= 12 ? 120 : st >= 11 ? 2.5 : -47.5]} lamps={st >= 14} />
    {st === 12 ? <>
      <Bx a={[-6 - 0.4 * t, DECK_Y + 0.085, -7.4]} b={[300, DECK_Y + 0.1, -0.4]} mat={m.membrane} shadow={false} /><Bx a={[-40, DECK_Y + 0.085, 0.4]} b={[300, DECK_Y + 0.1, 7.4]} mat={m.membrane} shadow={false} />
      <Model name="b_paver" L={6.5} p={[-6 - 0.4 * t + 3.2, DECK_Y + 0.1, -3.9]} ry={Math.PI} /><Model name="b_roller" L={4.8} p={[-6 - 0.4 * t - 9, DECK_Y + 0.1, -3.4]} ry={Math.PI} />
      <Model name="truck" L={9} p={[-6 - 0.4 * t + 12, DECK_Y + 0.1, -4]} ry={Math.PI} />
      <Person who="worker2" p={[-6 - 0.4 * t - 3, DECK_Y + 0.1, -6.8]} ry={1.6} /><Person who="worker4" p={[-6 - 0.4 * t - 2, DECK_Y + 0.1, -1.0]} ry={1.4} />
    </> : null}
    {st === 13 ? <>{[0, 1, 2, 3].flatMap((i) => [-5.4, -1.8, 1.8, 5.4].map((z) => <Model key={`${i}${z}`} name="truck" L={10} p={[6 + i * 11 - 8 * Math.max(0, 4.2 - t), DECK_Y + 0.08, z]} ry={0} />))}
      <Model name="kaleshwaram/models/engineer1" force h={1.8} p={[2, DECK_Y + 0.08, -6.6]} ry={1.2} /></> : null}
    {st >= 14 ? <Traffic x0={-400} x1={300} t={t} n={30} /> : null}
    {st === 0 ? <>
      {[0, 50, 100].map((x) => <Buoy key={x} p={[x, 0, 0]} t={t} h={4} />)}
      <group position={[22 - 3 * t, 0, 20]}><Model name="b_tug" L={24} ry={2.6} /><Foam m={m} x={4} z={-2} r0={1} r1={5} t={t} /><Cyl r={0.08} y0={6} y1={12} x={-2} mat={m.steel} seg={8} /><mesh material={m.paintWhite} position={[-2, 12.3, 0]}><sphereGeometry args={[0.45, 16, 10]} /></mesh></group>
    </> : null}
    {/* temporary trestle alongside, from the casings stage until the pier stands */}
    {st >= 1 && st <= 5 ? <Trestle m={m} x0={-22} x1={22} z0={-30} z1={-10} y={deckY} rails={["n", "s", "e", "w"]} /> : null}
    {xr ? <XrayBores m={m} xm={xm} st={st} t={t} /> : null}
    {st === 1 ? <><RealCrane ground={deckY} hook={[14, -20]} ry={Math.PI} k={14}>
      <group position={[0, Math.max(4.8, 12 - 1.2 * t) - 15.7, 0]}><Bars segs={[[-2.6, -5.8], [2.6, -5.8], [-2.6, 5.8], [2.6, 5.8]].map(([x, z]) => [[0, 3.2, 0], [x, 0.2, z]] as Seg)} r={0.025} mat={m.rope} /><Bx a={[-3, 0, -6.5]} b={[3, 0.25, 6.5]} mat={m.deckPlate} size={2} /></group>
    </RealCrane><Buoy p={[0, 0, 0]} t={t} h={4} /><Person who="worker2" p={[18, deckY, -16]} ry={-1.6} /><Person who="worker4" p={[17, deckY, -24]} ry={-1.2} /></> : null}
    {/* piles: casings standing (2-4), then cut down with concrete tops and starter bars (5+) */}
    {st >= 2 && st <= 5 && !xr ? <group position={[0, 0, FZ]}>
      {PX.flatMap((x) => PZ.map((z) => <group key={`${x}${z}`}><Pile m={m} x={x} z={z} st={st >= 5 ? { casing: [CASING_BOT, pileTop], conc: pileTop + 0.4 } : { casing: [CASING_BOT, st === 2 && x === 6.6 && z === -6.6 ? drive : pileTop] }} />
        <Foam m={m} x={x} z={z} r0={R} r1={R + 0.8} t={t + x} /></group>))}
    </group> : null}
    {st === 2 ? <>
      <RealCrane ground={deckY} hook={[6.6, FZ - 6.6]} ry={Math.PI / 2} k={16} />
      <group position={[6.6, drive + 0.5, FZ - 6.6]}><VibroHammer m={m} /></group>
      <Bars segs={[[[6.6, deckY + 1.124 * 16, FZ - 6.6], [6.6, drive + 4.8, FZ - 6.6]]]} r={0.04} mat={m.rope} />
      <Vessel m={m} p={[-6, 0, 34]} ry={0.05} />
    </> : null}
    {st === 3 ? <>
      <RealRig ground={deckY} at={[-6.6, FZ - 6.6]} ry={Math.PI / 2} />
      <mesh material={m.clay} position={[-10.5, deckY + 0.3, -12]} scale={[1.2 + 0.25 * t, 0.5 + 0.12 * t, 1.0 + 0.2 * t]} castShadow><dodecahedronGeometry args={[1, 1]} /></mesh>
      {[-14, -10].map((x) => <Cyl key={x} r={1.6} y0={deckY} y1={deckY + 9} x={x} z={-24} mat={m.paintWhite} seg={28} />)}
    </> : null}
    {st === 4 ? <>
      <RealCrane ground={deckY} hook={[0, FZ - 6.6]} ry={Math.PI / 2} k={14} />
      <Bars segs={[[[0, deckY + 1.124 * 14, FZ - 6.6], [0, cageTop + 2.6, FZ - 6.6]], ...[0, 1, 2, 3].map((q) => [[0, cageTop + 2.6, FZ - 6.6], [Math.cos(q * 1.57 + 0.78) * (R - 0.2), cageTop, FZ - 6.6 + Math.sin(q * 1.57 + 0.78) * (R - 0.2)]] as Seg)]} r={0.03} mat={m.rope} />
      <group position={[0, 0, FZ - 6.6]}><Cage m={m} bot={cageTop - 40} top={cageTop} /></group>
      <mesh material={m.paint} position={[6.6, deckY + 3.2, FZ - 6.6]}><cylinderGeometry args={[1.0, 0.18, 1.6, 24, 1, true]} /></mesh>
      <Tube pts={[[6.6 - 0.9, deckY + 3.6, FZ - 6.6], [8, deckY + 3, -10], [12, deckY + 0.5, -16]]} r={0.14} mat={m.hose} />
    </> : null}
    {st === 5 ? <Sparks m={m} p={[6.6 + R, pileTop + 0.1, FZ]} t={t} n={24} /> : null}
    {st === 5 ? <Bars segs={PX.flatMap((x) => PZ.flatMap((z) => Array.from({ length: 14 }, (_, q) => { const a = (q / 14) * Math.PI * 2, rr = R - 0.18; return [[x + Math.cos(a) * rr, pileTop + 0.4, z + FZ + Math.sin(a) * rr], [x + Math.cos(a) * (rr + 0.25), pileTop + 2.6, z + FZ + Math.sin(a) * (rr + 0.25)]] as Seg; })))} r={0.03} mat={m.rebarT} /> : null}
    {/* the box: lowered by the crane vessel (6), sealed and dry with the cap being poured (7), column rising (8) */}
    {st === 6 ? <>
      <group position={[0, 0, FZ]}>{PX.flatMap((x) => PZ.map((z) => <Pile key={`${x}${z}`} m={m} x={x} z={z} st={{ casing: [CASING_BOT, 4.0], conc: 1.6 }} />))}<BoxShell m={m} y={boxY} /><Hangers m={m} y={boxY} top={4.0} /></group>
      <Trestle m={m} x0={-12} x1={12} z0={-54} z1={-30} y={deckY} rails={["n", "e", "w"]} />
      <Model name="b_fcrane2" L={70} p={[-20, -6.36, -41.8]} ry={0} />
      <Bars segs={[[[0, 13.8, 0], [0, boxY + CTOP + 3.5, 0]], ...[[-CX + 1, CZB + 0.5], [CX - 1, CZB + 0.5], [-CX + 1, CZF - 0.5], [CX - 1, CZF - 0.5]].map(([x, z]) => [[0, boxY + CTOP + 3.5, 0], [x, boxY + CTOP + 0.1, z + FZ]] as Seg)]} r={0.035} mat={m.rope} />
      <Bx a={[-0.6, boxY + CTOP + 3.1, -0.6]} b={[0.6, boxY + CTOP + 3.9, 0.6]} mat={m.darkSteel} />
    </> : null}
    {st === 7 || st === 8 ? <group position={[0, 0, FZ]}><Cofferdam m={m} t={t} pour={st === 7 ? Math.min(CAP_TOP, CAP_TOP - 2.6 + 0.4 * t) : CAP_TOP} bare={st === 8} /><PilesBelow m={m} />
      {st === 8 ? <Bx a={[-CX + WALL, SEAL_T, CZB + WALL]} b={[CX - WALL, CAP_TOP, CZF - WALL]} mat={m.concFresh} size={3} /> : null}</group> : null}
    {st === 8 ? <><Pier m={m} x={0} top={Math.min(13.5, 5 + 1.2 * t)} head={false} foam={false} /><group position={[0, Math.min(13.5, 5 + 1.2 * t), 0]}><ClimbForm m={m} /></group></> : null}
    {/* the pier finished; the box cut away below the water; bearings on the head */}
    {st >= 9 ? <Pier m={m} x={0} t={t} /> : null}
    {st === 9 ? <><Person who="worker2" p={[0.2, DECK_Y - 3.6, 0.4]} ry={-2.2} /><Model name="b_tug" L={24} p={[30 + 3 * t, 0, 26 + 2 * t]} ry={2.4} /></> : null}
    {/* the gantry walks forward onto the new pier and hangs the span segment by segment */}
    {st === 10 ? <group position={[-SPAN, 0, 0]}><Gantry m={m} lift={10 + 0.8 * t} hung={7} /><Vessel m={m} p={[40.5, 0, 19]} ry={Math.PI / 2} casings={false} segs /></group> : null}
    {st === 11 ? <>{PX.map((x) => <Pile key={x} m={m} x={SPAN + x} z={FZ} st={{ casing: [CASING_BOT, 6] }} />)}<Trestle m={m} x0={SPAN - 22} x1={SPAN + 22} z0={-30} z1={-10} y={deckY} />
      <Buoy p={[100, 0, 0]} t={t} h={4} /></> : null}
  </>;
};
export const HolesScene: React.FC<SceneProps> = ({ ka, sa, t }) => {
  const m = useMats(sa), az = 2.3, sun = sunDir(ka, az, 0.62), y = 6.5 - 0.15 * t;
  return <>
    {DAY(ka, az, [0, 0, 0, 0, 3, -3], 60, 0.62)}
    <Sea ka={ka} t={t} sun={sun} />
    {PX.flatMap((x) => PZ.map((z) => <group key={`${x}${z}`}><Pile m={m} x={x} z={z} st={{ casing: [CASING_BOT, 4.0] }} /><Foam m={m} x={x} z={z} r0={R} r1={R + 0.8} t={t + x} /></group>))}
    <BoxShell m={m} y={y} />
    <Model name="b_fcrane2" L={70} p={[-20, -6.36, -41.8 - 3.3]} ry={0} />
    <Bars segs={[[[0, 13.8, -3.3], [0, y + CTOP + 3.5, -3.3]], ...[[-CX + 1, CZB + 0.5], [CX - 1, CZB + 0.5], [-CX + 1, CZF - 0.5], [CX - 1, CZF - 0.5]].map(([x, z]) => [[0, y + CTOP + 3.5, -3.3], [x, y + CTOP + 0.1, z]] as Seg)]} r={0.035} mat={m.rope} />
  </>;
};
const PCAM = [62, 58, 30, -24, 0, -6, 48, 0];
// ======================= FILM v2: the underwater SLICE world (reference r5) =======================
// The sea and the seabed are cut open along the plane z = FZ (through the front row of piles), so a raised camera sees
// the water, the soft mud / sand / rock below it and every piece of work under the surface, with the finished bridge
// running back behind. Above the water nothing is cut. Each film shot is one config of this world plus its own action.
const ZC = FZ;
const FIN = [-50, -100, -150, -200, -250, -300];          // finished piers whose foundations show in the slice
const SoilPlug: React.FC<{ m: Mats; x: number; y0: number; y1: number }> = ({ m, x, y0, y1 }) => {
  const parts: [number, number, THREE.Material][] = [[ROCK_B, SAND_B, m.rockS], [SAND_B, CLAY_B, m.sand], [CLAY_B, SEABED, m.clay]];
  return <>{parts.map(([a, b, mt], i) => { const lo = Math.max(a, y0), hi = Math.min(b, y1); return hi - lo > 0.01 ? <group key={i}><Cyl r={R + 0.06} y0={lo} y1={hi} x={x} z={ZC} mat={mt} half seg={40} /><Bx a={[x - R - 0.06, lo, ZC - 0.01]} b={[x + R + 0.06, hi, ZC]} mat={mt} /></group> : null; })}</>;
};
// the cut seabed and the cut sea; boxHole leaves the cofferdam's footprint out of the water (it is dry or has its own water)
const SliceWorld: React.FC<{ m: Mats; ka: SceneProps["ka"]; t: number; boxHole?: boolean; activePiles?: boolean }> = ({ m, ka, t, boxHole, activePiles = true }) => {
  const xs = useMemo(() => [...FIN.flatMap((x) => PX.map((p) => x + p)), ...(activePiles ? PX : [])], [activePiles]);
  const sea: [number, number, number, number][] = boxHole ? [[-4000, 4000, -4000, CZB + FZ], [-4000, -CX, CZB + FZ, ZC], [CX, 4000, CZB + FZ, ZC]] : [[-4000, 4000, -4000, ZC]];
  return <>
    {sea.map((r, i) => <SeaPlane key={i} ka={ka} t={t} rect={r} />)}
    <group position={[0, 0, ZC]}>
      <Ground m={m} x0={-420} x1={260} zBack={-120} piles={xs} />
      <WaterVol m={m} x0={-420} x1={260} zBack={-120} y0={SEABED} y1={-0.05} notches={boxHole ? [{ xa: -CX - 0.02, xb: CX + 0.02, d: -CZB + 0.02 }] : []} />
    </group>
    {/* the finished piers' foundations: piles to the rock, the cap, rock armour round them */}
    {FIN.map((x) => <group key={x}>
      <group position={[x, 0, FZ]}><PilesBelow m={m} cut />
        <Slab x0={-CX + WALL} x1={CX - WALL} zBack={CZB + WALL} y0={CBOT} y1={CAP_TOP} notches={PX.map((p) => ({ x: p, r: R + 0.03 }))} mat={m.concCut} size={3} />
        {PX.map((p) => <Bx key={p} a={[p - R, CBOT, -0.01]} b={[p + R, CAP_TOP, 0]} mat={m.concCut} />)}
      </group>
      {PX.map((p) => <SoilPlug key={p} m={m} x={x + p} y0={ROCK_B} y1={PILE_BOT} />)}
      <Stones m={m} n={160} c={[x, 0, FZ - 6]} r0={2} r1={13} y={SEABED} h={1.6} s={[0.4, 0.9]} seed={Math.abs(x)} />
    </group>)}
  </>;
};
type Cfg = {
  slice?: boolean; to?: number; lamps?: boolean; survey?: boolean; trestle?: "build" | "full"; casings?: "drive" | "all";
  drill?: boolean; slurry?: boolean; arrows?: boolean; cage?: boolean; concrete?: boolean; sonic?: boolean; piles?: boolean;
  box?: "carry" | "lower" | "seal" | "pump" | "dry" | "cap" | "walls"; pier?: "rise" | "done"; found?: boolean; armour?: boolean;
  machines?: boolean; ghost?: boolean; core?: boolean; buoys?: boolean;
  bearings?: boolean; gantry?: "lift" | "advance" | "rest"; segVessel?: boolean; closing?: boolean; next?: boolean; pave?: boolean; load?: boolean; traffic?: boolean;
};
export const film = (c: Cfg): React.FC<SceneProps> => ({ ka, sa, t }) => {
  const m = useMats(sa), az = 0.6, sun = sunDir(ka, az, 0.75), deckY = 4.5, u = t;  // u: seconds into this step
  const slice = c.slice ?? false, to = c.to ?? -50, cut = slice;
  const drive = Math.max(6, 15.6 - 1.6 * u) + 0.05 * Math.sin(u * 90);
  const bit = Math.max(PILE_BOT, CASING_BOT - 3.75 * (u - 1));
  const cageTop = Math.max(deckY + 1.6, deckY + 16 - 8.5 * (u - 1)), concTop = Math.min(1, PILE_BOT + 17 * Math.max(0, u - 2.76));
  const boxY = c.box === "carry" ? 4 : c.box === "lower" ? Math.max(0, 4 - 1.6 * Math.max(0, u - 5.96)) : 0;
  const sealTop = c.box === "seal" ? Math.min(SEAL_T, CBOT + 0.3 + 1.0 * (u - 1)) : SEAL_T;
  const level = c.box === "seal" ? -0.05 : c.box === "pump" ? Math.max(SEAL_T + 0.05, -0.05 - 2.3 * Math.max(0, u - 3.81)) : null;
  const pierTop = c.pier === "rise" ? Math.min(DECK_Y - 7, 2 + 4.5 * (u - 1)) : DECK_Y - 7;
  const shipOff = Math.max(0, 40 - 18 * (u - 1)), shipDeck = -3 + 0.116 * (80 / 1.9);   // the segment ship sails in and stops under the gantry
  const boxLanded = c.box === "seal" || c.box === "pump" || c.box === "dry" || c.box === "cap" || c.box === "walls";
  return <>
    {DAY(ka, az, [0, -4, 0, -10, -2, 0], 140, 0.62)}
    {slice ? <SliceWorld m={m} ka={ka} t={t} boxHole={boxLanded} activePiles={!!(c.casings || c.piles || c.box || c.found)} /> : <Sea ka={ka} t={t} sun={sun} rects={boxLanded ? [[-4000, 4000, -4000, CZB + FZ], [-4000, 4000, CZF + FZ, 4000], [-4000, -CX, CZB + FZ, CZF + FZ], [CX, 4000, CZB + FZ, CZF + FZ]] : undefined} />}
    <Bridge m={m} t={t} from={-1500} to={to} near={[-170, to + 2.5]} lamps={!!c.lamps} />
    {/* ---- survey: the boat runs the line, the line is drawn on the water, each pier point gets its buoy ---- */}
    {c.survey ? <>
      <group position={[22 - 3 * u, 0, 20]}><Model name="b_tug" L={24} ry={0} />   {/* bow (model -x) leads: it sails along the line, never sideways */}<Cyl r={0.08} y0={6} y1={12} x={-2} mat={m.steel} seg={8} /><mesh material={m.paintWhite} position={[-2, 12.3, 0]}><sphereGeometry args={[0.45, 16, 10]} /></mesh></group>
      {Array.from({ length: 60 }, (_, i) => <mesh key={i} material={m.arrow} position={[-44 + i * 4, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[2.2, 0.35]} /></mesh>)}
      {[0, 50, 100, 150].map((x) => <Buoy key={x} p={[x, 0, 0]} t={t} h={4} />)}
    </> : null}
    {c.buoys ? <>
      {Array.from({ length: 60 }, (_, i) => <mesh key={i} material={m.arrow} position={[-44 + i * 4, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[2.2, 0.35]} /></mesh>)}
      {[0, 50, 100, 150].map((x) => <Buoy key={x} p={[x, 0, 0]} t={t} h={4} />)}
    </> : null}
    {/* ---- the temporary platform, built bay by bay ---- */}
    {c.trestle ? <Trestle m={m} x0={-22} x1={c.trestle === "build" ? Math.min(22, -10 + 6 * u) : 22} z0={-30} z1={-10} y={deckY} rails={["n", "s", "w"]} /> : null}
    {c.trestle === "build" ? <RealCrane ground={deckY} hook={[Math.min(22, -10 + 6 * u) + 4, -20]} ry={Math.PI} k={14}>
      <group position={[0, -9.8 + 1.5 * Math.sin(u * 1.6), 0]}><Bars segs={[[-2.6, -5.8], [2.6, -5.8], [-2.6, 5.8], [2.6, 5.8]].map(([x, z]) => [[0, 3.2, 0], [x, 0.2, z]] as Seg)} r={0.025} mat={m.rope} /><Bx a={[-3, 0, -6.5]} b={[3, 0.25, 6.5]} mat={m.deckPlate} size={2} /></group>
    </RealCrane> : null}
    {c.core ? <group position={[10, 0, 16]}>
      {[[-6, -5], [6, -5], [-6, 5], [6, 5]].map(([x, z], i) => <Cyl key={i} r={0.6} y0={-4} y1={14} x={x} z={z} mat={m.paint} seg={16} />)}
      <Bx a={[-8, 6, -7]} b={[8, 7.4, 7]} mat={m.paintWhite} size={2} />
      <Bars segs={[[[-1.2, 7.4, -1], [0, 18, 0]], [[1.2, 7.4, -1], [0, 18, 0]], [[0, 7.4, 1.4], [0, 18, 0]]]} r={0.12} mat={m.paintRed} />
      <Cyl r={0.12} y0={-2} y1={18} mat={m.steel} seg={10} />
      {[[m.clay, 2.4, -3.4], [m.sand, 2.4, -0.6], [m.rockS, 1.8, 2.0]].map(([mt, len, z], i) => <group key={i} position={[-3, 7.7, z as number]} rotation={[0, 0, Math.PI / 2]}><mesh material={mt as THREE.Material} castShadow><cylinderGeometry args={[0.32, 0.32, len as number, 24]} /></mesh></group>)}
      <Person who="worker2" p={[1.5, 7.4, -2.2]} ry={-1.6} /><Model name="kaleshwaram/models/engineer1" force h={1.8} p={[1.2, 7.4, 1.6]} ry={-1.4} />
    </group> : null}
    {c.machines ? <><RealCrane ground={deckY} hook={[6, -20]} ry={Math.PI} k={12} />
      {[-4, 2, 8].map((x, i) => <Person key={x} who={i % 2 ? "worker4" : "worker2"} p={[x, deckY, -12 - i]} ry={i - 1} />)}</> : null}
    {c.ghost ? <><Arrow m={m} p={[0, SEABED + 1, ZC + 0.6]} dir={[0, -1, 0]} len={20 + 2 * Math.sin(u * 3)} />
      <mesh material={m.ghost} position={[0, (SEABED + PILE_BOT) / 2, ZC]}><cylinderGeometry args={[R, R, SEABED - PILE_BOT, 32, 1, true, Math.PI / 2, Math.PI]} /></mesh></> : null}
    {/* ---- the six casings and what happens inside the front-row ones (the slice cuts the front row in half) ---- */}
    {c.casings || c.piles ? <group position={[0, 0, FZ]}>
      {PX.flatMap((x) => PZ.map((z) => {
        const front = z === 0, isDrive = c.casings === "drive" && x === 6.6 && z === 0, isWork = x === -6.6 && z === 0;
        const top = c.piles ? 1.2 : isDrive ? drive : deckY + 1.5;
        const st: PileStage = c.piles ? { casing: [CASING_BOT, 1.2], conc: 1.2, starters: true }
          : isWork && c.concrete ? { casing: [CASING_BOT, top], conc: concTop, slurry: [concTop, 1.0] }
          : isWork && (c.drill || c.slurry || c.cage) ? { casing: [CASING_BOT, top], slurry: [c.drill ? bit + 1.2 : PILE_BOT, 1.0] }
          : { casing: [isDrive ? drive - 36 : CASING_BOT, top] };
        return <group key={`${x}${z}`}><Pile m={m} x={x} z={z} cut={cut && front} st={st} /><Foam m={m} x={x} z={z} r0={R} r1={R + 0.7} t={t + x} /></group>;
      }))}
    </group> : null}
    {/* soil left inside the front-row bores (filled up to where the work has reached) */}
    {cut && (c.casings || c.piles) ? PX.map((x) => <SoilPlug key={x} m={m} x={x} y0={ROCK_B} y1={c.piles ? PILE_BOT : x === -6.6 && (c.drill) ? bit : x === -6.6 && (c.slurry || c.cage || c.concrete) ? PILE_BOT : c.casings === "drive" && x === 6.6 ? Math.min(SEABED, drive - 36) : SEABED} />) : null}
    {c.casings === "drive" ? <>
      <RealCrane ground={deckY} hook={[6.6, FZ - 6.6]} ry={Math.PI / 2} k={16} />
      <group position={[6.6, drive + 0.5, FZ]}><VibroHammer m={m} /></group>
      <Bars segs={[[[6.6, deckY + 1.124 * 16, FZ - 6.6], [6.6, drive + 4.8, FZ]]]} r={0.04} mat={m.rope} />
    </> : null}
    {c.drill ? <>
      <RealRig ground={deckY} at={[-6.6, FZ - 6.6]} ry={Math.PI / 2} />
      <group position={[-6.6, 0, FZ]} rotation={[0, u * 2.4, 0]}>
        <Cyl r={0.3} y0={bit + 1.6} y1={rigTool(deckY)} mat={m.steel} seg={10} size={2} />
        <group position={[0, bit, 0]}><Cyl r={R - 0.12} y0={0} y1={1.6} mat={m.darkSteel} seg={36} size={1.5} />
          {Array.from({ length: 10 }, (_, k) => { const a = (k / 10) * Math.PI * 2; return <mesh key={k} material={m.paint} position={[Math.cos(a) * 0.7, -0.1, Math.sin(a) * 0.7]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.1, 0.3, 6]} /></mesh>; })}</group>
      </group>
      {cut ? <Rising m={m} x={-6.6} z={FZ - 0.4} y0={bit + 1.6} y1={1} t={t} r={0.6} n={70} speed={7} mat={m.clay} /> : <Tube pts={[[-6.6 + 0.6, deckY + 4, FZ - 0.3], [-8.5, deckY + 3, -6], [-10.5, deckY + 1.4, -10.5]]} r={0.18} mat={m.hose} />}
      <mesh material={m.clay} position={[-11, deckY + 0.3, -12]} scale={[1.2 + 0.4 * u, 0.5 + 0.15 * u, 1 + 0.3 * u]} castShadow><dodecahedronGeometry args={[1, 1]} /></mesh>
    </> : null}
    {/* bentonite: silos and the mixing tank on the platform, the hose into the bore; arrows show the heavy mud holding the walls */}
    {c.slurry ? <>
      {[-16, -12].map((x) => <group key={x}><Cyl r={1.6} y0={deckY + 2.4} y1={deckY + 9} x={x} z={-24} mat={m.paintWhite} seg={28} /><mesh material={m.paintWhite} position={[x, deckY + 1.5, -24]}><coneGeometry args={[1.6, 1.8, 28]} /></mesh></group>)}
      <Bx a={[-19, deckY, -18]} b={[-9, deckY + 2.6, -14.5]} mat={m.skin} size={1.5} />
      <Tube pts={[[-9, deckY + 0.5, -16], [-8, deckY + 0.4, -10], [-7, deckY + 2.2, -4], [-6.6, deckY + 2, FZ - 0.4]]} r={0.16} mat={m.hose} />
      {cut ? <Rising m={m} x={-6.6} z={FZ - 0.4} y0={-34} y1={0.8} t={t} r={0.7} n={50} speed={-5} mat={m.slurry} /> : null}
    </> : null}
    {cut && c.arrows ? [-17, -22, -28, -34, -39].map((y, i) => <group key={y}><Arrow m={m} p={[-6.6 - R + 0.1, y, FZ + 0.3]} dir={[-1, 0, 0]} len={1.6 + 0.2 * Math.sin(u * 4 + i)} /><Arrow m={m} p={[-6.6 + R - 0.1, y, FZ + 0.3]} dir={[1, 0, 0]} len={1.6 + 0.2 * Math.sin(u * 4 + i)} /></group>) : null}
    {c.cage ? <>
      <RealCrane ground={deckY} hook={[-6.6, FZ - 6.6]} ry={Math.PI / 2} k={14} />
      <Bars segs={[[[-6.6, deckY + 1.124 * 14, FZ - 6.6], [-6.6, cageTop + 2.6, FZ]], ...[0, 1, 2, 3].map((q) => [[-6.6, cageTop + 2.6, FZ], [-6.6 + Math.cos(q * 1.57 + 0.78) * (R - 0.2), cageTop, FZ + Math.sin(q * 1.57 + 0.78) * (R - 0.2)]] as Seg)]} r={0.03} mat={m.rope} />
      <group position={[-6.6, 0, FZ]}><Cage m={m} bot={cageTop - 46} top={cageTop} /></group>
    </> : null}
    {c.concrete ? <>
      <group position={[-6.6, 0, FZ]}><Cage m={m} bot={PILE_BOT + 0.5} top={deckY + 1.6} /></group>
      <Cyl r={0.15} y0={concTop - 2} y1={deckY + 5} x={-6.6} z={FZ - 0.3} mat={m.steel} seg={14} />
      <mesh material={m.paint} position={[-6.6, deckY + 5.8, FZ - 0.3]}><cylinderGeometry args={[1.1, 0.18, 1.6, 24, 1, true]} /></mesh>
      <Arrow m={m} p={[-6.6 + 0.45, concTop + 0.6, FZ + 0.3]} dir={[0, 1, 0]} len={2.2} />
      <Tube pts={[[-6.6 - 0.9, deckY + 1.4, FZ - 0.6], [-9, deckY + 1.2, -6], [-11, deckY + 0.4, -12]]} r={0.14} mat={m.hose} />
    </> : null}
    {c.sonic ? <>
      {[[0.6, 0.6], [-0.6, 0.6], [0.6, -0.6], [-0.6, -0.6]].map(([x, z], i) => <Cyl key={i} r={0.05} y0={1.6} y1={2.4} x={x} z={z + FZ - 6.6} mat={m.steel} seg={12} size={1} />)}
      {[0, 1, 2].map((q) => <mesh key={q} material={m.signal} position={[0, 1.65, FZ - 6.6]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.2 + ((u * 0.8 + q * 0.33) % 1) * 0.9, 0.25 + ((u * 0.8 + q * 0.33) % 1) * 0.9, 32]} /></mesh>)}
      <Tube pts={[[0.6, 2.4, FZ - 6], [1.4, 3.2, FZ - 7.4], [1.6, deckY + 0.3, -9.8], [1.8, deckY + 0.3, -11]]} r={0.03} mat={m.hose} />
      <Model name="kaleshwaram/models/engineer1" force h={1.8} p={[2.4, deckY, -11.6]} ry={-2.6} /><Bx a={[0.6, deckY, -12.6]} b={[1.8, deckY + 0.9, -11.6]} mat={m.paintRed} size={1} />
    </> : null}
    {/* ---- the cofferdam: carried, lowered over the piles, sealed under water, pumped dry, the cap poured ---- */}
    {c.box ? <group position={[0, 0, FZ]}>
      {c.box === "carry" || c.box === "lower" ? <><PilesBelow m={m} cut={cut} />{cut ? null : PX.flatMap((x) => PZ.map((z) => <Pile key={`${x}${z}`} m={m} x={x} z={z} st={{ casing: [CASING_BOT, 1.2], conc: 1.2, starters: true }} />))}<BoxShellCut m={m} y={boxY} cut={cut && c.box === "lower"} />{cut ? null : <Hangers m={m} y={boxY} top={4.0} />}</> : null}
      {boxLanded ? <>{c.box !== "walls" ? PX.flatMap((x) => PZ.map((z) => <Pile key={`f${x}${z}`} m={m} x={x} z={z} st={{ casing: [CASING_BOT, 1.2], conc: 1.2, starters: true }} />)) : null}<Cofferdam m={m} cut={cut} t={t} bare={c.box !== "dry"} pour={c.box === "cap" ? Math.min(CAP_TOP, SEAL_T + 1.6 * (u - 1)) : undefined} sealTop={sealTop} /><PilesBelow m={m} cut={cut} /></> : null}
      {c.box === "walls" ? cut ? <Slab x0={-CX + WALL} x1={CX - WALL} zBack={CZB + WALL} y0={SEAL_T} y1={CAP_TOP} notches={PX.map((p) => ({ x: p, r: R + 0.03 }))} mat={m.concCut} size={3} /> : <Bx a={[-CX + WALL, SEAL_T, CZB + WALL]} b={[CX - WALL, CAP_TOP, CZF - WALL]} mat={m.concFresh} size={3} /> : null}
      {level !== null ? <>
        {cut ? <WaterVol m={m} x0={-CX + WALL} x1={CX - WALL} zBack={CZB + WALL} y0={sealTop} y1={level} notches={PX.map((p) => ({ x: p, r: R + 0.04 }))} /> : null}
        <group position={[0, level - 0.04, 0]}><SeaPlane ka={ka} t={t} rect={[-CX + WALL, CX - WALL, CZB + WALL, cut ? 0 : CZF - WALL]} /></group>
      </> : null}
    </group> : null}
    {cut && c.box ? PX.map((x) => <SoilPlug key={x} m={m} x={x} y0={ROCK_B} y1={PILE_BOT} />) : null}
    {c.box === "carry" || c.box === "lower" ? <>
      {/* the floating crane, slewed so its hook is over the box; the hoist line pays out as the box goes down */}
      <Trestle m={m} x0={-12} x1={12} z0={-54} z1={-30} y={deckY} rails={["n", "e", "w"]} />
      <Model name="b_fcrane2" L={70} p={[-20, -6.36, -41.8]} ry={0} />
      <Bars segs={[[[0, 13.8, 0], [0, boxY + CTOP + 3.5, 0]], ...[[-CX + 1, CZB + 0.5], [CX - 1, CZB + 0.5], [-CX + 1, CZF - 0.5], [CX - 1, CZF - 0.5]].map(([x, z]) => [[0, boxY + CTOP + 3.5, 0], [x, boxY + CTOP + 0.1, z + FZ]] as Seg)]} r={0.035} mat={m.rope} />
      <Bx a={[-0.6, boxY + CTOP + 3.1, -0.6]} b={[0.6, boxY + CTOP + 3.9, 0.6]} mat={m.darkSteel} />
      <Person who="worker2" p={[4, deckY, -31.5]} ry={Math.PI} /><Person who="worker4" p={[-6, deckY, -32]} ry={2.8} />
    </> : null}
    {c.box === "seal" ? [-3.3, 3.3].map((x) => <group key={x}><Cyl r={0.15} y0={sealTop - 0.4} y1={CTOP + 3} x={x} z={FZ - 4} mat={m.steel} seg={14} /><mesh material={m.paint} position={[x, CTOP + 3.6, FZ - 4]}><cylinderGeometry args={[0.8, 0.16, 1.2, 24, 1, true]} /></mesh><Tube pts={[[x, CTOP + 4.3, FZ - 4], [x * 0.7, CTOP + 5.2, -5], [x * 0.5, deckY + 1.4, -10.5]]} r={0.14} mat={m.hose} /></group>) : null}
    {c.box === "pump" ? <PumpOut m={m} t={t} /> : null}
    {/* ---- the pier: rising inside its formwork; done; rock armour dropped round the base ---- */}
    {cut && c.found ? <group position={[0, 0, FZ]}>
      <PilesBelow m={m} cut />
      <Slab x0={-CX + WALL} x1={CX - WALL} zBack={CZB + WALL} y0={CBOT} y1={CAP_TOP} notches={PX.map((p) => ({ x: p, r: R + 0.03 }))} mat={m.concCut} size={3} />
      {PX.map((p) => <Bx key={p} a={[p - R, CBOT, -0.01]} b={[p + R, CAP_TOP, 0]} mat={m.concCut} />)}
    </group> : null}
    {cut && c.found ? PX.map((x) => <SoilPlug key={x} m={m} x={x} y0={ROCK_B} y1={PILE_BOT} />) : null}
    {c.pier ? <Pier m={m} x={0} top={pierTop} head={c.pier === "done"} t={t} foam={c.pier === "done"} bearings={c.bearings ? 3 : 4} /> : null}
    {c.pier === "rise" ? <group position={[0, pierTop, 0]}><ClimbForm m={m} /></group> : null}
    {c.armour ? <>
      <Bx a={[-2, -1.2, -34]} b={[26, 2.2, -16]} mat={m.rustDark} size={3} /><Bx a={[-2, 2.2, -34]} b={[26, 2.35, -16]} mat={m.deckPlate} size={2.5} />
      <Stones m={m} n={160} c={[18, 0, -25]} r0={0} r1={6} y={2.35} h={2.2} s={[0.4, 0.9]} seed={11} />
      <RealCrane ground={2.35} hook={[6, -9]} ry={1.33} k={18}>
        <group position={[0, -9, 0]}>
          <Bars segs={[[[0, 9, 0], [0, 1.6, 0]]]} r={0.04} mat={m.rope} />
          <Bx a={[-0.5, 0.9, -0.5]} b={[0.5, 1.6, 0.5]} mat={m.darkSteel} size={1} />
          {[-1, 1].map((sd) => <mesh key={sd} material={m.paint} position={[sd * (0.5 + 0.25 * Math.max(0, Math.sin(t * 2.2))), 0.3, 0]} rotation={[0, 0, sd * (0.3 + 0.4 * Math.max(0, Math.sin(t * 2.2)))]} castShadow><cylinderGeometry args={[0.9, 0.9, 1.6, 18, 1, false, sd > 0 ? 0 : Math.PI, Math.PI]} /></mesh>)}
        </group>
      </RealCrane>
      {Array.from({ length: 18 }, (_, q) => { const k = (t * 1.3 + q / 18) % 1, y = 13.9 - 13.8 * k * k; return <mesh key={q} material={m.rockS} position={[6 + Math.sin(q * 2.3) * 0.7, y, -9 + Math.cos(q * 1.9) * 0.7]} scale={0.35 + 0.1 * (q % 3)}><dodecahedronGeometry args={[1, 0]} /></mesh>; })}
      <Foam m={m} x={6} z={-9} r0={0.5} r1={1.6 + 0.4 * Math.sin(t * 5)} t={t * 1.5} />
      <Person who="worker2" p={[22, 2.35, -19]} ry={-2.2} />
    </> : null}
    {/* ---- bearings set on the pier head by crane ---- */}
    {c.bearings ? <>
      <Bx a={[-0.9, DECK_Y - 3.6, -0.6]} b={[0.5, DECK_Y - 3.45, 0.8]} mat={m.trunk} size={1} />
      <group position={[mix(-0.2, 1.2, sm(Math.min(1, Math.max(0, (u - 1.6) / 2.2)))), DECK_Y - 3.6 + 0.15 * (1 - sm(Math.min(1, Math.max(0, (u - 1.6) / 2.2)))), mix(0.1, 2.2, sm(Math.min(1, Math.max(0, (u - 1.6) / 2.2))))]}><Bearing m={m} p={[0, 0, 0]} /></group>
      <Person who="worker2" p={[-0.6, DECK_Y - 3.6, 0.8]} ry={-2.2} /><Person who="worker4" p={[1.4, DECK_Y - 3.6, 3.2]} ry={2.6} />
      <Bars segs={[[[-2.2, DECK_Y - 2.5, -5], [2.2, DECK_Y - 2.5, -5]], [[-2.2, DECK_Y - 2.5, 5], [2.2, DECK_Y - 2.5, 5]], ...[-2.2, 0, 2.2].flatMap((x) => [-5, 5].map((z) => [[x, DECK_Y - 3.6, z], [x, DECK_Y - 2.5, z]] as Seg))]} r={0.04} mat={m.paint} />
    </> : null}
    {/* ---- deck: the gantry hangs the segments; then it walks forward to the next pier ---- */}
    {c.gantry ? <group position={[-SPAN + (c.gantry === "advance" ? Math.min(SPAN, 20 * Math.max(0, u - 1)) : 0), 0, 0]}><Gantry m={m} lift={c.gantry === "lift" ? Math.min(DECK_Y, shipDeck + 3.2 + 7 * Math.max(0, u - 3.6)) : DECK_Y} liftZ={c.gantry === "lift" && c.segVessel ? shipOff : 0} hung={c.gantry === "lift" ? 9 : 0} /></group> : null}
    {c.closing ? <>{Array.from({ length: 13 }, (_, i) => { const x = -SPAN + 2.5 + SEG / 2 + i * SEG, last = i === 12, y = last ? DECK_Y + Math.max(0, 3 - 1.5 * (u - 1)) : DECK_Y; return <Segment key={i} m={m} x={x} y={y} />; })}
      <Bars segs={[-2.5, 2.5].flatMap((z) => [-1.2, 1.2].map((dx) => [[-SPAN + 2.5 + SEG / 2 + 12 * SEG + dx, DECK_Y + 8.1, z * 0.9], [-SPAN + 2.5 + SEG / 2 + 12 * SEG + dx, DECK_Y + Math.max(0, 3 - 1.5 * (u - 1)) + 0.1, z * 0.9]] as Seg))} r={0.035} mat={m.rope} /></> : null}
    {c.segVessel ? <Vessel m={m} p={[-SPAN + 40.5, 0, 19 + shipOff]} ry={Math.PI / 2} casings={false} segs segsAt={[0.2]} /> : null}
    {c.next ? <>{PX.map((x) => <Pile key={x} m={m} x={SPAN + x} z={FZ} st={{ casing: [CASING_BOT, 6] }} />)}<Trestle m={m} x0={SPAN - 22} x1={SPAN + 22} z0={-30} z1={-10} y={deckY} /><Pier m={m} x={2 * SPAN} t={t} /><group position={[2 * SPAN, 0, FZ]}><Cofferdam m={m} t={t} bare /></group></> : null}
    {c.pave ? <>
      <Bx a={[-6 - 1.2 * u, DECK_Y + 0.085, -7.4]} b={[200, DECK_Y + 0.1, -0.4]} mat={m.membrane} shadow={false} />
      <Model name="b_paver" L={6.5} p={[-6 - 1.2 * u + 3.2, DECK_Y + 0.1, -3.9]} ry={Math.PI} /><Model name="b_roller" L={4.8} p={[-6 - 1.2 * u - 9, DECK_Y + 0.1, -3.4]} ry={Math.PI} />
      <Person who="worker2" p={[-6 - 1.2 * u - 3, DECK_Y + 0.1, -6.8]} ry={1.6} /><Person who="worker4" p={[-6 - 1.2 * u - 2, DECK_Y + 0.1, -1.0]} ry={1.4} />
    </> : null}
    {c.load ? <>{[0, 1, 2, 3].flatMap((i) => [-5.4, -1.8].map((z) => <Model key={`${i}${z}`} name="truck" L={10} p={[-40 + i * 11 - Math.max(0, 3.6 - u) * 14, DECK_Y + 0.08, z]} ry={TRUCK_RY} />))}
      <Model name="kaleshwaram/models/engineer1" force h={1.8} p={[-44, DECK_Y + 0.08, -6.6]} ry={1.2} /></> : null}
    {c.traffic ? <Traffic x0={-500} x1={to + 2} t={t} n={34} /> : null}
  </>;
};
// dewatering: four pumps on the cofferdam floor, hoses up over the walls, thick jets of water thrown back into the sea
const PumpOut: React.FC<{ m: Mats; t: number }> = ({ m, t }) => {
  const outs: { p: V3; d: V3 }[] = [{ p: [-5, CTOP + 0.6, FZ + CZF], d: [0, 0, 1] }, { p: [5, CTOP + 0.6, FZ + CZF], d: [0, 0, 1] }, { p: [CX, CTOP + 0.6, FZ - 1], d: [1, 0, 0] }, { p: [CX, CTOP + 0.6, FZ - 7], d: [1, 0, 0] }];
  return <>{outs.map(({ p, d }, i) => {
    const pump: V3 = [p[0] - d[0] * 3, SEAL_T, p[2] - d[2] * 3];
    const arc = (k: number): V3 => [p[0] + d[0] * 5.5 * k, p[1] + 1.2 * k - 4.8 * k * k - (p[1] - 0.1) * k * k * 0.0, p[2] + d[2] * 5.5 * k];
    const pts = Array.from({ length: 9 }, (_, q) => { const k = q / 8, a = arc(k); return [a[0], Math.max(0.05, p[1] + 1.4 * k - (p[1] + 1.3) * k * k), a[2]] as V3; });
    return <group key={i}>
      <Cyl r={0.35} y0={pump[1]} y1={pump[1] + 1.0} x={pump[0]} z={pump[2]} mat={m.paintRed} seg={18} />
      <Tube pts={[[pump[0], pump[1] + 1.0, pump[2]], [pump[0], CTOP - 0.5, pump[2]], [p[0] - d[0] * 0.6, CTOP + 0.9, p[2] - d[2] * 0.6], p]} r={0.16} mat={m.hose} />
      <Tube pts={pts} r={0.17} mat={m.jet} />
      {Array.from({ length: 40 }, (_, q) => { const k = ((t * 1.6 + q / 40) % 1), a = pts[Math.min(8, Math.floor(k * 8))], sp = 0.1 + 0.6 * k; return <mesh key={q} material={m.jet} position={[a[0] + Math.sin(q * 7) * sp, a[1] + sp * 0.6 * Math.cos(q * 3), a[2] + Math.cos(q * 5) * sp]} scale={0.06 + 0.07 * (q % 3) * (0.4 + k)}><sphereGeometry args={[1, 8, 6]} /></mesh>; })}
      <Foam m={m} x={pts[8][0]} z={pts[8][2]} r0={0.6} r1={1.8 + 0.3 * Math.sin(t * 6 + i)} t={t + i} />
    </group>;
  })}</>;
};
// the box shell cut by the slice (front part removed) when it is going into the water
const BoxShellCut: React.FC<{ m: Mats; y: number; cut: boolean }> = ({ m, y, cut }) => {
  if (!cut) return <BoxShell m={m} y={y} />;
  const ribs = Array.from({ length: 15 }, (_, i) => -CX + 0.8 + i * 1.6);
  return <group position={[0, y, 0]}>
    {[-1, 1].map((s) => <group key={s}><Bx a={[s > 0 ? CX - 0.05 : -CX, CBOT, CZB]} b={[s > 0 ? CX : -CX + 0.05, CTOP, 0]} mat={m.casing} size={3} /><Bx a={[s > 0 ? CX - WALL : -CX + WALL - 0.05, CBOT, CZB + WALL]} b={[s > 0 ? CX - WALL + 0.05 : -CX + WALL, CTOP, 0]} mat={m.skin} size={3} /></group>)}
    <Bx a={[-CX, CBOT, CZB]} b={[CX, CTOP, CZB + 0.05]} mat={m.casing} size={3} /><Bx a={[-CX + WALL, CBOT, CZB + WALL - 0.05]} b={[CX - WALL, CTOP, CZB + WALL]} mat={m.skin} size={3} />
    {ribs.map((x) => <Bx key={x} a={[x - 0.08, CBOT, CZB - 0.25]} b={[x + 0.08, CTOP, CZB]} mat={m.casingDark} size={2} />)}
    <Slab x0={-CX} x1={CX} zBack={CZB} y0={CBOT} y1={CBOT + 0.3} notches={PX.map((x) => ({ x, r: R + 0.3 }))} mat={m.darkSteel} size={2} />
  </group>;
};
export const TRUCK_RY = Math.PI;
// ---- FILM v2 shot looks: s<sentence><letter>; mv = the camera's travel over the shot [dpx, dpy, dpz, dtx, dty, dtz] ----
export const FILM_MOVE: Record<string, number[]> = {};
const F = (id: string, Scene: React.FC<SceneProps>, cam: number[], mv: number[], tags?: (t: number) => Tg[], label?: string): DowLook => {
  FILM_MOVE[id] = mv.map((v) => v * 1.6);   // livelier camera: every shot travels further
  return { id, Scene, cam: [...cam, 0], t: 1, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, tagsFn: tags, label };
};
const TG = (t: string, at: V3, inn: number, dx = 120, dy = -90, k?: "tag" | "note"): Tg => ({ t, at, in: inn, dx, dy, k });
const FILM_LOOKS: DowLook[] = [
  F("s01a", film({ slice: false, gantry: "lift", pier: "done", segVessel: true }), [90, 8, 70, -20, 16, 0, 48], [-50, 34, -30, 10, 4, 0]),
  F("s02a", film({ slice: false, survey: true }), [70, 46, 64, -4, 0, 6, 46], [-6, -3, -6, 4, 0, 0], (t) => [TG("GPS", [22 - 3 * t - 2, 12.3, 20], 0.3, 120, -90), TG("Bridge line", [-30, 0.1, 0], 1.0, -100, 110)], "Survey"),
  F("s02b", film({ slice: false, survey: true }), [60, 44, 60, -6, 0, 4, 46], [-6, -3, -6, 4, 0, 0], () => [TG("Pier point", [0, 2.4, 0], 0.3, 110, -100)], "Survey"),
  F("s03a", film({ buoys: true }), [52, 44, 62, -26, 0, -6, 46], [-8, -4, -8, -2, 0, 0], () => [TG("Soft mud", [0, 0, 0], 0.6, -150, -120), TG("Sand", [0, 0, 0], 2.0, 150, 70)], "Under the sea"),
  F("s03b", film({ buoys: true }), [40, 34, 46, -14, 0, -4, 46], [-6, -3, -6, 0, 0, 0], () => [TG("Soft mud", [0, 0, 0], 0, -150, -120), TG("Sand", [0, 0, 0], 0, 150, 70), TG("Hard rock", [0, 0, 0], 0.4, -20, 140)], "Under the sea"),
  F("s04a", film({ trestle: "build" }), [52, 44, 62, -26, 0, -12, 46], [-14, 4, -10, 0, 0, 0], () => [TG("Temporary steel platform", [0, 5, -20], 1.5, -60, -110)], "Temporary platform"),
  F("s04b", film({ trestle: "full", machines: true }), [64, 50, 58, -18, 4, -16, 52], [-8, -4, -8, -2, 0, 0], undefined, "Temporary platform"),
  F("s05a", film({ trestle: "full", casings: "drive" }), [40, 30, 40, -6, 6, -4, 46], [-8, -4, -8, -2, 0, 0], () => [TG("Vibro hammer", [6.6, 12, FZ], 0.4, 110, -80), TG("Steel tube", [6.6 + R, 6, FZ], 0.9, 120, 60)], "Steel casings"),
  F("s05b", film({ trestle: "full", casings: "drive" }), [52, 44, 62, -26, 0, -6, 46], [-8, -4, -8, -2, 0, 0], () => [TG("6 steel tubes", [0, 6, 0], 0.4, 110, -90)], "Steel casings"),
  F("s06a", film({ trestle: "full", casings: "all", drill: true }), [60, 48, 64, -20, 4, -8, 46], [-8, -4, -8, -2, 0, 0], () => [TG("Drilling rig", [-6.6, 20, -10], 0.4, 110, -90)], "Drilling"),
  F("s06b", film({ trestle: "full", casings: "all", drill: true }), [50, 42, 56, -18, 4, -6, 46], [-8, -4, -8, -2, 0, 0], () => [TG("Drilled mud comes out", [-10.5, 6, -12], 0.3, -110, -80), TG("down to the hard rock", [-6.6, 6, FZ], 0.8, 0, 150, "note")], "Drilling"),
  F("s07a", film({ trestle: "full", casings: "all", slurry: true }), [44, 40, 46, -22, 4, -12, 46], [-8, -4, -8, -2, 0, 0], () => [TG("Bentonite plant", [-14, 13, -24], 0.4, -100, -90), TG("Pumped into the tube", [-7, 6, -4], 0.9, 110, -60)], "Bentonite"),
  F("s07b", film({ trestle: "full", casings: "all", slurry: true, arrows: true }), [30, 30, 34, -14, 4, -4, 46], [-3, -2, -3, 0, 0, 0], () => [TG("Bentonite slurry", [-6.6, 6, FZ], 0.3, 110, -80), TG("heavy mud keeps the hole from collapsing", [-6.6, 6, FZ], 0.8, 0, 160, "note")], "Bentonite"),
  F("s08a", film({ trestle: "full", casings: "all", cage: true }), [40, 34, 44, -14, 8, -4, 46], [-8, -4, -8, -2, 0, 0], () => [TG("Steel cage", [-6.6, 10, FZ], 0.3, 110, -80)], "Cage + concrete"),
  F("s08b", film({ trestle: "full", casings: "all", concrete: true }), [30, 28, 34, -14, 5, -2, 46], [-3, -2, -3, 0, 0, 0], () => [TG("Concrete goes in", [-6.6, 10.3, FZ - 0.3], 0.3, 110, -80), TG("Mud pushed out", [-11, 5, -12], 0.8, -110, -60)], "Cage + concrete"),
  F("s09a", film({ trestle: "full", piles: true, sonic: true }), [24, 30, 30, -10, 0, -6, 44], [-8, -4, -8, -2, 0, 0], () => [TG("Sound test", [0, 2, FZ - 6.6], 0.3, 110, -80)], "Pile test"),
  F("s09b", film({ trestle: "full", piles: true }), [52, 44, 62, -26, 0, -6, 46], [-8, -4, -8, -2, 0, 0], () => [TG("6 piles, down to the rock", [0, 2, 0], 0.3, 110, -90)], "Six piles"),
  F("s10a", film({ box: "carry" }), [74, 46, 70, -16, 12, -10, 50], [-10, -4, -8, 0, 0, 0], () => [TG("Floating crane", [0, 34, -18], 0.3, -110, -90), TG("Cofferdam: a steel box", [CX, 16, FZ], 0.8, 110, -60)], "Cofferdam"),
  F("s10b", film({ box: "carry" }), [40, 48, 52, -16, 4, -6, 46], [-4, -4, -4, 0, 0, 0], () => [TG("A hole for every pile", [6.6, 13 + CBOT + 0.3, FZ], 0.3, 120, 90), TG("Floating crane", [0, 34, -18], 0.6, -110, -90)], "Cofferdam"),
  F("s10c", film({ box: "lower" }), [64, 40, 64, -12, 6, -8, 50], [-8, -4, -8, 0, -2, 0], () => [TG("Crane lowers it into the sea", [0, 30, -16], 0.3, -110, -90), TG("Slides down over the piles", [CX, 2, FZ], 0.9, 110, -60)], "Cofferdam"),
  F("s11a", film({ box: "seal" }), [44, 40, 52, -20, -2, -6, 46], [-8, -4, -8, -2, 0, 0], () => [TG("Seal concrete, poured under the water", [3, 0.5, FZ - 4], 0.3, 110, 60)], "Cofferdam"),
  F("s11b", film({ box: "pump" }), [30, 30, 40, -6, 0, -2, 46], [-8, -4, -8, -2, 0, 0], () => [TG("Pumps throw the water out", [5, CTOP + 0.6, 8], 0.2, 110, -90), TG("Water level drops", [-4, -2, FZ], 0.6, -110, -60)], "Cofferdam"),
  F("s11c", film({ box: "dry" }), [40, 40, 46, -18, -4, -6, 46], [-8, -4, -8, -2, 0, 0], () => [TG("dry room, 6 m below the sea", [0, SEAL_T, FZ - 4], 0.3, 0, 160, "note")], "Cofferdam"),
  F("s12a", film({ box: "cap" }), [40, 40, 46, -18, -3, -6, 46], [-8, -4, -8, -2, 0, 0], () => [TG("Pile cap", [4, -2, FZ], 0.6, 110, -80)], "Pile cap"),
  F("s13a", film({ box: "walls", pier: "rise" }), [52, 44, 62, -26, 4, -6, 46], [-8, 4, -8, 0, 4, 0], () => [TG("Pier rising", [2.5, 10, 3], 0.5, 110, -80)], "Pier"),
  F("s13b", film({ found: true, pier: "done", armour: true }), [56, 44, 40, -2, 4, -16, 46], [-8, -4, -8, -2, 0, 0], () => [TG("Rock armour, dropped round the base", [6, 1, -9], 0.5, 110, -70), TG("keeps the waves from washing the sand away", [6, 1, -9], 1.0, 0, 170, "note")], "Pier"),
  F("s14a", film({ slice: false, found: true, pier: "done", bearings: true }), [34, 40, 46, -26, 14, -2, 46], [-4, -3, -4, 0, 0, 0], () => [TG("New pier: bearings first", [2.6, DECK_Y - 3.3, -2.2], 1.0, 110, -80), TG("Finished road ends here", [-47.5, DECK_Y, 0], 0.6, -60, -110), TG("the road sits on these, not on the concrete", [0, DECK_Y - 3.6, 0], 1.6, 0, 170, "note")], "Bearings"),
  F("s15a", film({ slice: false, pier: "done", segVessel: true, gantry: "lift" }), [62, 58, 30, -24, 6, -6, 46], [-8, -4, -8, -2, 0, 0], () => [TG("Road segments by sea", [-9.5, 6, 19], 0.6, 110, 70)], "Deck"),
  F("s15b", film({ slice: false, pier: "done", segVessel: true, gantry: "lift" }), [40, 44, 34, -20, 18, -2, 44], [-8, -4, -8, -2, 0, 0], () => [TG("Gantry crane", [-30, DECK_Y + 8, 5], 0.3, -110, -90)], "Deck"),
  F("s16a", JointDeckScene("epoxy"), [40, 30, 24, 24, 20, -2, 44], [-3, -2, -3, 0, 0, 0], () => [TG("Shear keys", [27.8, DECK_Y - 2, -3.3], 0.3, -110, -90), TG("Epoxy: only seals the joint", [27.9, DECK_Y - 1.5, -3.3], 0.8, 110, 80)], "Joint"),
  F("s16b", TendonScene, [16, 30, 20, -6, 20, -2, 44], [-3, -2, -3, 0, 0, 0], () => [TG("Steel tendons", [2.9, DECK_Y - 2.7, 3.2], 0.2, 110, 80), TG("pulled tight, they hold the pieces together", [2.5, DECK_Y - 1, 0], 0.7, 0, -200, "note")], "Joint"),
  F("s16c", film({ slice: false, to: -SPAN, pier: "done", gantry: "rest", closing: true, next: true }), [62, 58, 30, -24, 6, -6, 46], [-8, -4, -8, -2, 0, 0], undefined, "Deck"),
  F("s17a", film({ slice: false, to: 0, gantry: "advance", next: true }), [62, 50, 40, -10, 10, -4, 46], [-8, -4, -8, -2, 0, 0], () => [TG("Gantry moves to the next pier", [10, DECK_Y + 8, 5], 0.4, 110, -90)], "Next span"),
  F("s17b", film({ slice: false, to: 0, next: true }), [120, 80, 80, 20, 0, 0, 46], [-16, -8, -10, 0, 0, 0], undefined, "Next span"),
  F("s18a", film({ slice: false, to: 300, pave: true }), [24, 30, 20, -14, 22, -3, 44], [-6, -2, -2, -6, 0, 0], () => [TG("Waterproofing, then asphalt", [-12, DECK_Y + 0.2, -4], 0.4, -100, -90)], "Road surface"),
  F("s18b", film({ slice: false, to: 300, load: true }), [62, 58, 30, -24, 6, -6, 46], [-8, -4, -8, -2, 0, 0], () => [TG("Loaded lorries", [-24, DECK_Y + 2, -3], 0.4, 110, -90)], "Load test"),
  F("s19a", film({ slice: false, to: 300, lamps: true, traffic: true }), [70, 50, 50, -40, 10, -4, 46], [-20, 0, -14, -20, 0, 0]),
  F("s20a", film({ slice: false, to: 300, lamps: true, traffic: true }), [-10, 50, 50, -110, 10, -4, 46], [-20, 0, -10, -20, 0, 0]),
  // cover-photo candidates (no tags)
  { ...F("cv-1", film({ slice: false, gantry: "lift", pier: "done", segVessel: true }), [74, 36, 66, -18, 25, 4, 44], [0, 0, 0, 0, 0, 0]), t: 4.6 },
  { ...F("cv-2", film({ slice: false, gantry: "lift", pier: "done", segVessel: true }), [26, 30, 46, -14, 18, 2, 44], [0, 0, 0, 0, 0, 0]), t: 4.8 },
  { ...F("cv-3", progressScene(6), [44, 30, 36, -4, 4, -6, 44], [0, 0, 0, 0, 0, 0]), t: 3 },
  { ...F("cv-4", progressScene(3), [40, 40, 22, -6.6, -14, -3.3, 46], [0, 0, 0, 0, 0, 0]), t: 6 },
  // master-angle candidates for the single-take time-lapse (one fixed top view)
  F("m-c", film({ box: "pump", trestle: "full", machines: true, buoys: true }), [74, 108, 84, -22, 0, -14, 44], [0, 0, 0, 0, 0, 0]),
  // zoom frames on the chosen angle (same direction, closer): six piles, then the cofferdam sequence
  F("z-piles", film({ piles: true, trestle: "full", machines: true }), [35.3, 39.7, 37.0, 0, 0, 1, 44], [0, 0, 0, 0, 0, 0]),
  F("z-carry", film({ box: "carry", trestle: "full", machines: true }), [35.3, 39.7, 37.0, 0, 0, 1, 44], [0, 0, 0, 0, 0, 0]),
  { ...F("z-lower", film({ box: "lower", trestle: "full", machines: true }), [35.3, 39.7, 37.0, 0, 0, 1, 44], [0, 0, 0, 0, 0, 0]), t: 7.6 },
  { ...F("z-seal", film({ box: "seal", trestle: "full", machines: true }), [35.3, 39.7, 37.0, 0, 0, 1, 44], [0, 0, 0, 0, 0, 0]), t: 3 },
  { ...F("z-pump", film({ box: "pump", trestle: "full", machines: true }), [35.3, 39.7, 37.0, 0, 0, 1, 44], [0, 0, 0, 0, 0, 0]), t: 5.5 },
  F("z-dry", film({ box: "dry", trestle: "full", machines: true }), [35.3, 39.7, 37.0, 0, 0, 1, 44], [0, 0, 0, 0, 0, 0]),
];
const deckY0 = 4.5;
const O: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: "#FF7A1A" }}>{children}</span>;
export const BRIDGE_LOOKS: DowLook[] = [


  ...FILM_LOOKS,
  { id: "r-0", Scene: progressScene(0), cam: [68, 66, -58, -20, -2, 14, 46, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Survey" },
  { id: "r-1", Scene: progressScene(1), cam: [58, 69, -86, -30, 1, -14, 46, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Temporary trestle" },
  { id: "r-2", Scene: progressScene(2), cam: [58, 70, -66, -30, 2, 6, 46, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Steel casings" },
  { id: "r-3", Scene: progressScene(3), cam: [58, 74, -72, -30, 6, 0, 46, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Drilling" },
  { id: "r-4", Scene: progressScene(4), cam: [58, 72, -69, -30, 4, 3, 46, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Cage + concrete" },
  { id: "r-5", Scene: progressScene(5), cam: [58, 68, -66, -30, 0, 6, 46, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Six piles" },
  { id: "r-6", Scene: progressScene(6), cam: [58, 70, -66, -30, 2, 6, 46, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Cofferdam" },
  { id: "r-7", Scene: progressScene(7), cam: [58, 65, -66, -30, -3, 6, 46, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Pile cap" },
  { id: "r-8", Scene: progressScene(8), cam: [58, 74, -66, -30, 6, 6, 46, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Pier rising" },
  { id: "r-9", Scene: progressScene(9), cam: [58, 84, -66, -30, 16, 6, 46, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Pier done" },
  { id: "r-10", Scene: progressScene(10), cam: [43, 88, -66, -45, 20, 6, 46, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Deck" },
  { id: "r-11", Scene: progressScene(11), cam: [58, 86, -66, -30, 18, 6, 46, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Next span" },
  { id: "r-12", Scene: progressScene(12), cam: [50, 88, -66, -38, 20, 6, 46, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Road surface" },
  { id: "r-13", Scene: progressScene(13), cam: [83, 88, -66, -5, 20, 6, 46, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Load test" },
  { id: "r-14", Scene: progressScene(14), cam: [38, 88, -66, -50, 20, 6, 46, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Open" },

  { id: "q-0", Scene: progressScene(0), cam: [60, 36, 28, -4, -2, 4, 46, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Survey" },
  { id: "q-1", Scene: progressScene(1), cam: [44, 44, 14, -34, 2, -12, 48, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Temporary trestle" },
  { id: "q-2", Scene: progressScene(2), cam: [50, 40, 20, -14, 2, -4, 46, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Steel casings" },
  { id: "q-3", Scene: progressScene(3), cam: [66, 50, 22, -20, 4, -8, 46, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Drilling" },
  { id: "q-4", Scene: progressScene(4), cam: [50, 42, 17, -14, 4, -7, 46, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Cage + concrete" },
  { id: "q-5", Scene: progressScene(5), cam: [50, 38, 20, -14, 0, -4, 46, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Six piles" },
  { id: "q-6", Scene: progressScene(6), cam: [50, 40, 20, -14, 2, -4, 46, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Cofferdam" },
  { id: "q-7", Scene: progressScene(7), cam: [50, 35, 20, -14, -3, -4, 46, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Pile cap" },
  { id: "q-8", Scene: progressScene(8), cam: [50, 44, 20, -14, 6, -4, 46, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Pier rising" },
  { id: "q-9", Scene: progressScene(9), cam: [50, 54, 20, -14, 16, -4, 46, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Pier done" },
  { id: "q-10", Scene: progressScene(10), cam: [35, 58, 20, -29, 20, -4, 46, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Deck" },
  { id: "q-11", Scene: progressScene(11), cam: [50, 56, 20, -14, 18, -4, 46, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Next span" },
  { id: "q-12", Scene: progressScene(12), cam: [42, 58, 20, -22, 20, -4, 46, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Road surface" },
  { id: "q-13", Scene: progressScene(13), cam: [75, 58, 20, 11, 20, -4, 46, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Load test" },
  { id: "q-14", Scene: progressScene(14), cam: [30, 58, 20, -34, 20, -4, 46, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Open" },
  { id: "p-12", Scene: progressScene(12), cam: PCAM, t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Road surface" },
  { id: "p-13", Scene: progressScene(13), cam: PCAM, t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Load test" },
  { id: "p-14", Scene: progressScene(14), cam: PCAM, t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Open" },

  { id: "c-holes", Scene: HolesScene, cam: [15, 1.4, 11, 0, 7.6, -3.3, 56, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Holes in the floor",
    tags: [{ t: "A hole for every pile", at: [6.6, 7.3, 0], dx: 120, dy: 90 }, { t: "the box slides down over the piles", at: [0, 7, 0], k: "note", dx: 0, dy: 230 }],
    cap: <>Dabba adugu lo <O>kannaalu</O></> },
  { id: "p-0", Scene: progressScene(0), cam: PCAM, t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Survey",
    cap: <>Mundhu <O>chotu</O> gurthu</> },
  { id: "p-1", Scene: progressScene(1), cam: PCAM, t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Temporary trestle",
    cap: <>Pakkane <O>steel platform</O></> },
  { id: "p-2", Scene: progressScene(2), cam: PCAM, t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Steel casings",
    cap: <>Aaru <O>steel tubes</O> lopaliki</> },
  { id: "p-3", Scene: progressScene(3), cam: PCAM, t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Drilling",
    cap: <>Raayi dhaaka <O>thavvakam</O></> },
  { id: "p-4", Scene: progressScene(4), cam: PCAM, t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Cage + concrete",
    cap: <>Panjaram, tarvatha <O>concrete</O></> },
  { id: "p-5", Scene: progressScene(5), cam: PCAM, t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Six piles",
    cap: <>Aaru <O>kaallu</O> ready</> },
  { id: "p-6", Scene: progressScene(6), cam: PCAM, t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Cofferdam",
    cap: <>Pillars chuttu <O>steel dabba</O></> },
  { id: "p-7", Scene: progressScene(7), cam: PCAM, t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Pile cap",
    cap: <>Neellu theesi <O>concrete block</O></> },
  { id: "p-8", Scene: progressScene(8), cam: PCAM, t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Pier rising",
    cap: <>Neeti nunchi <O>pillar</O> paiki</> },
  { id: "p-9", Scene: progressScene(9), cam: PCAM, t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Pier done",
    cap: <>Pillar meedha <O>bearings</O></> },
  { id: "p-10", Scene: progressScene(10), cam: PCAM, t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Deck",
    cap: <>Mukkalu mukkaluga <O>road</O></> },
  { id: "p-11", Scene: progressScene(11), cam: PCAM, t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.04, label: "Next span",
    cap: <>Malli <O>modhati nunchi</O></> },

  { id: "h-sea", Scene: HookSeaScene, cam: [74, 5, 66, -2, 17, 2, 50, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.05,
    tags: [{ t: "A whole pier, made on shore", at: [0, 14, -3.3], dx: -130, dy: -100 }, { t: "Heavy-lift crane vessel", at: [0, 40, 18], dx: 120, dy: -90 }],
    cap: <>Samudram lo <O>bridge</O> ela kadatharu?</> },
  { id: "s-lift", Scene: spanScene("lift"), cam: [34, 5.5, 40, -14, 13, -2, 52, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.05,
    tags: [{ t: "Steel span, 1,300+ tonnes", at: [-14, 12, 8], dx: -110, dy: -120 }, { t: "Strand jacks", at: [50, DECK_Y + 7, -6], dx: 120, dy: -80 }],
    label: "Ship channel span",
    cap: <>Odala daari kosam <O>steel span</O></> },
  { id: "y-casing", Scene: YardCasingScene, cam: [7, 2.0, 8.5, 0, 1.5, 0, 40, 0.012], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.05, label: "Made on shore",
    tags: [{ t: "Steel casing, rolled + welded", at: [-3, 2.6, 0.5], dx: -120, dy: -100 }, { t: "Weld seam", at: [0, 1.7, R], dx: 130, dy: -80 }],
    cap: <>Mundhu <O>odduna</O> tayaaru</> },
  { id: "y-cage", Scene: YardCageScene, cam: [8, 2.6, 7, -4, 1.0, -4, 44, 0.008], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.05, label: "Cage yard",
    tags: [{ t: "Steel cage, 24 m", at: [-6, 2.2, 0], dx: -120, dy: -100 }, { t: "Sonic test tubes inside", at: [-2, 1.2, 0.5], dx: 130, dy: 90 }],
    cap: <>Ukku <O>panjaraalu</O> kooda ikkade</> },
  { id: "y-seg", Scene: YardSegScene, cam: [52, 24, 58, 2, 3, 6, 42, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.05, label: "Casting yard",
    tags: [{ t: "Match-cast against the last piece", at: [22, 3.6, 18], dx: 120, dy: -110 }, { t: "Deck segments, curing", at: [-15, 6.8, 0], dx: -120, dy: -90 }],
    cap: <>Road mukkalu <O>factory</O> lo</> },
  { id: "y-load", Scene: YardLoadScene, cam: [-36, 10, 46, 0, 6, 8, 44, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.05, label: "Loading out",
    tags: [{ t: "Segment onto the vessel", at: [2, 8, 9], dx: 130, dy: -90 }],
    cap: <>Odda nunchi <O>oda</O> loki</> },
  { id: "y-tow", Scene: TowScene, cam: [78, 20, 74, -12, 2, -4, 40, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.05,
    tags: [{ t: "Supply vessel", at: [-30, 9, 4], dx: -40, dy: -140 }, { t: "Deck segments, made on shore", at: [10, 6, 2], dx: 110, dy: -100 }],
    cap: <>Samudram lo ki <O>prayaanam</O></> },
  { id: "r-rcd", Scene: RcdScene, cam: [15, -8, 22, 0, -19, -4, 46, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#CFE0E6", glow: 0.05, label: "Reverse circulation drilling",
    tags: [{ t: "Cuttings sucked up the pipe", at: [0, -18, 0], dx: 130, dy: -80 }, { t: "Steel casing stays for good", at: [R, -8, 0.2], dx: -130, dy: -100 }, { t: "Drill bit", at: [0, PILE_BOT, 0.3], dx: -120, dy: 60 }],
    cap: <>Gaali tho <O>matti paiki</O></> },
  { id: "r-bit", Scene: RcdScene, cam: [5.5, -38, 8.5, 0, -41.5, -2, 40, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#CFE0E6", glow: 0.05, label: "Rock socket",
    tags: [{ t: "Roller cutters grind the rock", at: [0.6, PILE_BOT + 0.2, 0.3], dx: 130, dy: -80 }, { t: "Rock", at: [2.5, PILE_BOT - 1, 0.2], dx: -100, dy: 80 }],
    cap: <>Raayi lo ki <O>7 meetarlu</O></> },
  { id: "r-sonic", Scene: SonicScene, cam: [2.6, 7.4, 3.6, 0, 5.8, -0.4, 40, 0.014], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.05, label: "Pile test",
    tags: [{ t: "Probes in the sonic tubes", at: [0.6, 6.4, 0.6], dx: 120, dy: -90 }, { t: "sound checks every metre of concrete", at: [0, 5.8, 0], k: "note", dx: 0, dy: 170 }],
    cap: <>Prathi pile ki <O>test</O></> },
  { id: "c-dredge", Scene: DredgeScene, cam: [30, -7, 24, 9, -11, -3, 44, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#CFE0E6", glow: 0.05, label: "Seabed levelled",
    tags: [{ t: "Grab removes soft mud", at: [10.5, -11, -2], dx: 110, dy: -90 }, { t: "Rock levelling layer", at: [-6, SEABED + 0.5, -2], dx: -120, dy: 80 }],
    cap: <>Adugu <O>samam</O> chesthaaru</> },
  { id: "c-lower", Scene: LowerFcScene, cam: [40, 22, -40, 0, 6, -3, 46, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.05, label: "Floating crane",
    tags: [{ t: "Steel box, built on shore", at: [CX, 8, CZB], dx: 120, dy: 80 }, { t: "Heavy-lift crane vessel", at: [0, 30, 16], dx: -120, dy: -90 }],
    cap: <>Pillars chuttu <O>steel dabba</O></> },
  { id: "c-armour", Scene: ArmourScene, cam: [20, -4, 52, 0, -9, -4, 42, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#CFE0E6", glow: 0.05, label: "Scour protection",
    tags: [{ t: "Rock armour", at: [12, SEABED + 1, -4], dx: 120, dy: 80 }, { t: "Pile cap", at: [-6, -3, 0], dx: -120, dy: -60 }, { t: "stops the sea washing the bed away", at: [0, SEABED, 0], k: "note", dx: 0, dy: 170 }],
    cap: <>Alala nunchi <O>kaapaadu</O></> },
  { id: "p-precast", Scene: PrecastPierScene, cam: [46, 12, 6, 0, 12, -3, 46, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.05, label: "Precast pier",
    tags: [{ t: "Pier cast on shore", at: [2, 12, -3.3], dx: 120, dy: -90 }, { t: "set on the cap in hours, not weeks", at: [0, 2, -3], k: "note", dx: 0, dy: 180 }],
    cap: <>Pillar <O>okkesaari</O> pettesthaaru</> },
  { id: "j-epoxy", Scene: JointDeckScene("epoxy"), cam: [30.8, 20.6, -12, 27.7, 20.0, -3, 42, 0.01], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.05, label: "Epoxy joint",
    tags: [{ t: "Shear keys", at: [27.8, DECK_Y - 2, -3.3], dx: -120, dy: -90 }, { t: "Epoxy glue", at: [27.9, DECK_Y - 1.5, -3.3], dx: 130, dy: 80 }],
    cap: <>Mukkalaki <O>glue</O></> },
  { id: "j-bars", Scene: JointDeckScene("bars"), cam: [24, 25, 6, 28, 22.3, -2, 42, 0.012], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.05, label: "Temporary bars",
    tags: [{ t: "Bars squeeze the joint", at: [27.7, DECK_Y + 0.45, -2.2], dx: 130, dy: -90 }],
    cap: <>Glue aarethe varaku <O>bigimpu</O></> },
  { id: "s-jacks", Scene: spanScene("lift"), cam: [62, 30, 22, 50, 26, 6, 42, 0.008], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.05, label: "Strand jacks",
    tags: [{ t: "16 jacks lift together", at: [50, DECK_Y + 6, 6], dx: 120, dy: -90 }, { t: "within millimetres of each other", at: [50, DECK_Y, 0], k: "note", dx: 0, dy: 170 }],
    cap: <>Okkesaari <O>paiki</O></> },
  { id: "s-fender", Scene: spanScene("done"), cam: [76, 1.5, 22, 62, 4, 0, 46, 0.008], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.05, label: "Ship channel",
    tags: [{ t: "Fender: ship impact", at: [62, 1.5, 3.5], dx: 120, dy: -80 }],
    cap: <>Odalu tagilinaa <O>emi kaadhu</O></> },
  { id: "f-pave", Scene: PaveScene, cam: [10, DECK_Y + 1.8, 2.5, -8, DECK_Y + 0.8, -4, 46, 0.006], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.05, label: "Road surface",
    tags: [{ t: "Waterproofing first", at: [-14, DECK_Y + 0.1, -4], dx: -120, dy: 80 }, { t: "Paver", at: [-3.2, DECK_Y + 2, -3.9], dx: 120, dy: -90 }],
    cap: <>Chivaraga <O>road</O></> },
  { id: "f-load", Scene: LoadTestScene, cam: [60, 8, 60, 28, 20, 0, 44, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.05, label: "Load test",
    tags: [{ t: "Loaded lorries", at: [30, DECK_Y + 2, 5], dx: 120, dy: -90 }, { t: "the bend is measured", at: [25, DECK_Y - 4, 0], k: "note", dx: 0, dy: 170 }],
    cap: <>Bandla tho <O>pareeksha</O></> },
  { id: "s-end", Scene: spanScene("done"), cam: [120, 60, 140, -20, 10, 0, 44, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.05,
    cap: <>Samudram meedha <O>road</O> ready</> },

  { id: "b-front", Scene: FrontScene, cam: [118, 30, 44, 30, 8, -4, 46, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.05,
    tags: [{ t: "Erection gantry", at: [20, DECK_Y + 7, 5], dx: 120, dy: -100 }, { t: "Deck pieces by sea", at: [30, 6, 4], dx: 120, dy: 90 }],
    cap: <>Samudram madhyalo <O>mukkalu mukkaluga</O></> },
  { id: "b-waves", Scene: WavesScene, cam: [116, 2.2, 17, 95, 12, -2, 52, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.05,
    cap: <>Alala madhyalo <O>pillar</O> ela nilustundhi?</> },
  { id: "b-survey", Scene: SurveyScene, cam: [52, 14, 46, 10, 2, 4, 44, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.05, label: "Survey",
    tags: [{ t: "Survey vessel + GPS", at: [24, 12, 18], dx: 120, dy: -100 }, { t: "Buoys mark each pier", at: [20, 2, 0], dx: -130, dy: 100 }],
    cap: <>Mundhu prathi pillar ki <O>sariyaina chotu</O></> },
  { id: "b-soil", Scene: SoilScene, cam: [18, -6, 70, 0, -16, -6, 40, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#CFE0E6", glow: 0.05, label: "Under the sea",
    tags: [{ t: "Sea 14 m", at: [-25, -7, 0.2], k: "note", dx: 0, dy: 0 }, { t: "Soft clay 9 m", at: [-25, -18.5, 0.2], dx: 0, dy: 0 }, { t: "Sand 12 m", at: [-25, -29, 0.2], dx: 0, dy: 0 }, { t: "Rock", at: [-25, -45, 0.2], dx: 0, dy: 0 }, { t: "Borehole", at: [0, -20, 0.3], dx: 140, dy: -60 }],
    cap: <>Kindha <O>matti, isuka, raayi</O></> },
  { id: "b-trestle", Scene: TrestleScene, cam: [30, 14, 26, 0, 6, -7, 44, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.05, label: "Temporary trestle",
    tags: [{ t: "New bay", at: [8.5, 3, -1.5], dx: 140, dy: 80 }, { t: "Deck panel", at: [9.5, 9, -7.5], dx: 140, dy: -90 }],
    cap: <>Mundhu samudram lo <O>steel platform</O></> },
  { id: "b-upend", Scene: UpendScene, cam: [16, 8, 26, -8, 12, -6, 46, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.05, label: "Casing upended",
    tags: [{ t: "26 m steel casing", at: [-8, 14, -6], dx: -140, dy: -60 }],
    cap: <>Tube ni <O>nilabettadam</O></> },
  { id: "b-push", Scene: PushScene, cam: [16, -10, 44, 0, -14, -3, 40, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#CFE0E6", glow: 0.05, label: "Into the clay",
    tags: [{ t: "Casing", at: [R, -10, 0.2], dx: 140, dy: -80 }, { t: "Clay inside the tube", at: [0, -18, 0.3], dx: -140, dy: 60 }],
    cap: <>Matti lo ki <O>13 meetarlu</O></> },
  { id: "b-rigwide", Scene: RigScene, cam: [62, 16, 84, -4, 12, -6, 38, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.05, label: "Drilling rig",
    tags: [{ t: "Rotary rig", at: [0, 18, -8], dx: 130, dy: -100 }, { t: "Kelly bar", at: [0.3, 7, 0.3], dx: 140, dy: 70 }],
    cap: <>Tube lopala <O>matti tholagisthu</O></> },
  { id: "b-slurry", Scene: SlurryScene, cam: [12, 11, 14, -6, 6, -8, 44, 0.006], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.05, label: "Bentonite slurry",
    tags: [{ t: "Bentonite silos", at: [-14, 12, -16], dx: -120, dy: -80 }, { t: "Slurry in the bore", at: [0, deckY0 + 1.2, 0], dx: 140, dy: 60 }, { t: "heavy mud holds the hole open", at: [-3, deckY0 + 3, -9], k: "note", dx: 0, dy: 200 }],
    cap: <>Gunta koolakunda <O>bentonite</O></> },
  { id: "b-socket", Scene: SectionScene, cam: [-4, -37, 15, -12, -40, -2, 38, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#CFE0E6", glow: 0.05, label: "Rock socket",
    tags: [{ t: "Drilling bucket", at: [-12, -41, 0.3], dx: 140, dy: -60 }, { t: "Rock", at: [-4, -44, 0.2], dx: 120, dy: 80 }, { t: "7 m into solid rock", at: [-12, -38, 0.3], k: "note", dx: 0, dy: -180 }],
    cap: <>Raayi lo ki <O>7 meetarlu</O></> },
  { id: "b-cagearrive", Scene: CageArriveScene, cam: [44, 15, 40, 8, 3, 0, 42, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.05, label: "Cages by sea",
    tags: [{ t: "Steel cages, tied on shore", at: [0.45 * 42 - 6, 6, 2], dx: 120, dy: -110 }],
    cap: <>Ukku panjaraalu <O>odda nunchi</O></> },
  { id: "b-joint", Scene: JointScene, cam: [3.2, 8.2, 5.2, 0, 8.4, 0, 40, 0.012], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.05, label: "Cage joint",
    tags: [{ t: "Couplers join the bars", at: [R - 0.2, 7.6, 0.4], dx: 130, dy: -80 }],
    cap: <>Mukkalu <O>couplers</O> tho</> },
  { id: "b-tremie", Scene: TremieScene, cam: [6, 8, 9, 0, 8, -1, 42, 0.01], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.05, label: "Tremie pipe",
    tags: [{ t: "Hopper", at: [0, 9.8, 0.6], dx: 130, dy: -60 }, { t: "Concrete skip", at: [0.6, 13.6, 0], dx: -130, dy: -80 }, { t: "the pipe reaches the bottom", at: [0, deckY0, 0.3], k: "note", dx: 0, dy: 160 }],
    cap: <>Pipe tho <O>adugu varaku</O></> },
  { id: "b-pourclose", Scene: SectionScene, cam: [22, -22, 16, 12, -24, -1, 36, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#CFE0E6", glow: 0.05, label: "Concrete, bottom up",
    tags: [{ t: "Concrete", at: [12, -27, 0.3], dx: 130, dy: 60 }, { t: "Slurry pushed up", at: [12, -19, 0.3], dx: 130, dy: -70 }, { t: "Tremie", at: [12, -22, 0], dx: -130, dy: -40 }],
    cap: <>Concrete <O>kindha nunchi paiki</O></> },
  { id: "b-group", Scene: GroupScene, cam: [16, 18, 18, 0, 1, -3.3, 42, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.05, label: "Pile group",
    tags: [{ t: "6 piles, 2.2 m each", at: [0, 1.7, 0], dx: 130, dy: -90 }],
    cap: <>Okka pillar ki <O>aaru</O> kaallu</> },
  { id: "b-lower", Scene: LowerScene, cam: [36, 20, -34, 0, 4, -3, 44, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.05, label: "Cofferdam",
    tags: [{ t: "Cofferdam, built on shore", at: [CX, 8, 4], dx: 120, dy: -100 }, { t: "lowered over the piles", at: [0, 2, 4], k: "note", dx: 0, dy: 170 }],
    cap: <>Pillars chuttu <O>steel dabba</O></> },
  { id: "b-seal", Scene: SealScene, cam: [14, 0, 48, 0, -5, -4, 38, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#CFE0E6", glow: 0.05, label: "Seal concrete",
    tags: [{ t: "Tremie pipes", at: [3.3, 2, -5], dx: 130, dy: -90 }, { t: "Seal concrete, poured under water", at: [0, CBOT + 1.6, 0], dx: -120, dy: 110 }],
    cap: <>Neeti lone <O>adugu moosesthaaru</O></> },
  { id: "b-colstart", Scene: ColStartScene, cam: [18, 22, 20, 0, -1, -3.3, 42, 0.006], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.05, label: "Column starts",
    tags: [{ t: "Pile cap", at: [5, CAP_TOP, 0], dx: 130, dy: 80 }, { t: "First lift of the column", at: [2, 2.5, -1], dx: 130, dy: -90 }],
    cap: <>Block meedha <O>pillar</O> modalu</> },
  { id: "b-head", Scene: HeadScene, cam: [7, 23.5, 9, 0, 18.6, 0, 42, 0.01], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.05, label: "Bearings",
    tags: [{ t: "Pot bearing", at: [1.2, DECK_Y - 3.3, 2.2], dx: 130, dy: -70 }, { t: "the deck rests on these, free to slide", at: [0, DECK_Y - 3.6, 0], k: "note", dx: 0, dy: 180 }],
    cap: <>Road kindha <O>bearings</O></> },
  { id: "b-tendon", Scene: TendonScene, cam: [9, 19.5, 9, 2.5, 19.8, -1, 42, 0.01], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.05, label: "Post-tensioning",
    tags: [{ t: "Hydraulic jack", at: [3.3, DECK_Y - 2, -3.3], dx: 130, dy: -80 }, { t: "Steel strands", at: [2.9, DECK_Y - 2.7, 3.2], dx: 130, dy: 80 }, { t: "pulled tight, the pieces act as one", at: [2.5, DECK_Y - 1, 0], k: "note", dx: 0, dy: -200 }],
    cap: <>Ukku theegalatho <O>gattiga laagutharu</O></> },
  { id: "b-road", Scene: RoadScene, cam: [30, DECK_Y + 2.2, 5.4, -60, DECK_Y + 1, 0, 50, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.05,
    cap: <>Samudram meedha <O>road</O> ready</> },

  { id: "b-hook", Scene: HookScene, cam: [44, 3.2, 26, -120, 17, -2, 48, 0], t: 3, haze: [5000, 40000], hazeColor: "#EDB98A", glow: 0.12,
    cap: <>Samudram lo <O>pillars</O> ela nilabedathaaru?</> },
  { id: "b-cage", Scene: CageScene, cam: [7.5, 8, 11, 0, 10, -1, 42, 0.01], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.06, label: "Steel cage",
    tags: [{ t: "Cage, made on shore", at: [R - 0.2, 12, 0.3], dx: 150, dy: -90 }, { t: "Into the casing", at: [0, deckY0 + 1.6, R], dx: -140, dy: 90 }],
    cap: <>Ready ga unna <O>ukku panjaram</O> lopaliki</> },
  { id: "b-cap", Scene: cofferdamPour, cam: [18, 26, 20, 0, -3, -4, 42, 0.006], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.06, label: "Pile cap",
    tags: [{ t: "Concrete pump", at: [0, 20, -14], dx: 140, dy: -60 }, { t: "Pier bars", at: [1.8, CAP_TOP + 2, -1], dx: 140, dy: 40 }, { t: "6 piles tied into one block", at: [0, CAP_TOP, -3], k: "note", dx: 0, dy: 220 }],
    cap: <>Aaru pillars ni kalipe <O>concrete block</O></> },
  { id: "b-pier", Scene: PierScene, cam: [30, 9, 34, 0, 9, 0, 44, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.06, label: "Pier",
    tags: [{ t: "Climbing formwork", at: [2.5, 11, 3], dx: 150, dy: -80 }, { t: "Crane on a vessel", at: [6, 16, -20], dx: -130, dy: -100 }],
    cap: <>Neeti nunchi <O>pillar</O> paiki</> },
  { id: "b-deck", Scene: DeckScene, cam: [60, 30, 70, 20, 18, 0, 46, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.06, label: "Deck segments",
    tags: [{ t: "Erection gantry", at: [10, DECK_Y + 8, 5], dx: -120, dy: -120 }, { t: "Segment lifted off the vessel", at: [40.5, 14, 5], dx: 140, dy: 80 }, { t: "each piece ~3.6 m, glued and stressed", at: [20, DECK_Y, 6], k: "note", dx: 0, dy: 200 }],
    cap: <>Mukkalu mukkaluga <O>road</O></> },
  { id: "b-end", Scene: EndScene, cam: [36, 30, 34, -90, 20, -6, 44, 0], t: 3, haze: [5000, 40000], hazeColor: "#EDB98A", glow: 0.12,
    cap: <>Samudram meedha <O>road</O> ready</> },

  { id: "b-arrive", Scene: ArriveScene, cam: [78, 20, 74, -12, 2, -4, 40, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.06, label: "Made on shore",
    tags: [{ t: "Steel casings, 26 m", at: [0.45 * 42 - 6, 7, 2], dx: 130, dy: -120 }, { t: "Supply vessel", at: [-30, 8, 4], dx: -40, dy: -140 }, { t: "welded in a yard, shipped out ready", at: [10, 2, 6], k: "note", dx: 0, dy: 170 }],
    cap: <>Pillars ki kaavalsina <O>steel</O> oddu nunchi</> },
  { id: "b-rig", Scene: RigScene, cam: [26, 8, 36, -2, 12, -6, 42, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.06, label: "Drilling rig",
    tags: [{ t: "Rotary rig", at: [0, 18, -6], dx: 150, dy: -100 }, { t: "Kelly bar", at: [0.3, 7, 0.3], dx: 150, dy: 60 }, { t: "Clay from the seabed", at: [-3, deckY0 + 0.6, -4], dx: -130, dy: 90 }],
    cap: <>Tube lopala <O>matti tholagisthu</O></> },
  { id: "b-site", Scene: SiteScene, cam: [205, 44, 62, -120, 8, -6, 44, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#E9B98A", glow: 0.1,
    tags: [{ t: "Cofferdam", at: [SPAN, 4, 0], dx: -150, dy: -110 }, { t: "Piling", at: [2 * SPAN, 8, 0], dx: 140, dy: -120 }, { t: "Steel casings by barge", at: [2 * SPAN + 40, 5, -42], dx: 110, dy: -90 }],
    cap: <>Samudram lo <O>pillar</O> ela nilabedathaaru?</> },
  { id: "b-casing", Scene: CasingScene, cam: [19, 5, 28, 0, 10, -3, 44, 0.006], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.06, label: "Steel casing",
    tags: [{ t: "Vibro hammer", at: [1.0, 15.2, 0.7], dx: 150, dy: 60 }, { t: "Guide frame", at: [-1.7, 7.2, 0.6], dx: -150, dy: 60 }, { t: "2.2 m steel tube", at: [R, 9, 0.3], dx: 150, dy: 110 }, { t: "shaken 13 m into the seabed", at: [0, 0.4, 1.2], k: "note", dx: 0, dy: 130 }],
    cap: <>Steel tube ni <O>vanikinchi</O> lopaliki</> },
  { id: "b-section", Scene: SectionScene, cam: [22, -4, 104, 0, -12, -4, 40, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#CFE0E6", glow: 0.06, label: "Inside the seabed",
    tags: [{ t: "Drilling to rock", at: [-12, -38, 0.3], dx: -150, dy: 60 }, { t: "Steel cage", at: [0, -22, 0.3], dx: 0, dy: 0 }, { t: "Concrete, bottom up", at: [12, -30, 0.3], dx: 150, dy: 70 }, { t: "Rock", at: [30, -48, 0.2], k: "note", dx: 0, dy: 40 }],
    cap: <>Raayi dhaaka <O>42 meetarlu</O> lotu</> },
  { id: "b-dry", Scene: cofferdamScene(false), cam: [18, 30, 20, 0, -5, -4, 42, 0.006], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#C9D6E2", glow: 0.06, label: "Cofferdam",
    tags: [{ t: "Sea level", at: [CX + 1.5, 0.1, -3], dx: 60, dy: 130 }, { t: "Dry floor, 6 m below the sea", at: [-2, SEAL_T + 0.2, -6], dx: -120, dy: 150 }, { t: "Pile heads", at: [-6.6, SEAL_T + 1.2, -6.6], dx: -130, dy: -90 }],
    cap: <>Samudram madhyalo <O>podi gadhi</O></> },
  { id: "b-drycut", Scene: cofferdamScene(true), cam: [26, -2, 46, 9, -6, -4, 38, 0], t: 3, sky: "day", haze: [5000, 40000], hazeColor: "#CFE0E6", glow: 0.06, label: "How it stays dry",
    tags: [{ t: "Steel box wall", at: [CX - 0.5, 2, 0], dx: 120, dy: -120 }, { t: "Seal concrete", at: [4, -7, 0], dx: -140, dy: 90 }, { t: "Sea outside", at: [CX + 7, -3, 0], dx: 90, dy: 90 }, { t: "Dry inside", at: [3, SEAL_T + 1.5, -3], dx: -140, dy: -110 }, { t: "the seal plugs the floor; pumps empty the box", at: [0, SEAL_T, 0], k: "note", dx: 0, dy: 190 }],
    cap: <>Seal concrete tho <O>neellu aagipothaayi</O></> },
];

// ---- shared with the single-take film (BridgeTake.tsx) ----
export type { V3, Seg, Mats };
export { useMats, Cyl, Bx, Bars, Tube, Pile, Trestle, Pier, Deck, Bridge, Sea, SeaPlane, RealCrane, RealRig, rigTool, Vessel, VibroHammer, Cage, Cofferdam, PumpOut, Hangers, PilesBelow, Segment, Buoy, Bearing, ClimbForm, Stones, Traffic, DAY, boomSegs };
export { R, PILE_BOT, CASING_BOT, SEABED, SAND_B, CX, CZB, CZF, WALL, CBOT, CTOP, SEAL_T, CAP_TOP, PX, PZ, FZ, DECK_Y, SPAN, SEG };
