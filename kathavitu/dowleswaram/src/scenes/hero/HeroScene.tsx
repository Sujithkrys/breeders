// HERO: the finished Dowleswaram anicut, March 1852, golden hour. From the near bank above the under-sluices the low,
// dead-straight weir runs away across the Godavari into the warm haze (refs 03, 04): the river held at crest level
// pours over the broad crest in a smooth curve, runs down the long concave slope in rows of standing waves and spreads
// in a wide white tail over the rough-stone apron; a bare cut-stone crest (no iron posts: still only an estimate in 1852); two under-sluice vents
// running with their timber shutters hauled up; labourers on the bank and the sluice, country boats below; palmyra
// palms on flat pale-sand islands in the haze.
// Sources: section as completed (ref 01: crest 19 ft, slope 28 ft, ~12 ft above the bed); 
// ~1 ft 6 in over the crest (ref 06); under-sluice round arches ~6 ft, timber shutters in iron grooves (plates 8, 9);
// total length of the four arms ~3.6 km. Overflow depth at this moment, the open vents, bank layout, crowd and boats
// are illustrative.
import React, { useMemo } from "react";
import * as THREE from "three";
import { KalLight, RealWater, groundMat, sunDir, useGround } from "../../../../kaleshwaram/src/env";
import { Plume } from "../../../../steel/src/life";
import { rnd } from "../../../../steel/src/kit";
import { Model, useModel } from "../../../../steel/src/models";
import { SceneProps, triMat } from "../../kit";
import { Action, Labourer, labourerTravel } from "../../people";
import { Rocks, triFrom, weaveTexture, HeadBasket, WorkMats, pilePts, stackBlocks, Blocks, rockGeo, Pole } from "../works/common";
import { Chute, Matt } from "./water";
import { CodeAnicut, Inst, Sluice } from "./Anicut";
import { Mist, Sheet, Spray, ToeFoam } from "./Flow";
import { Palmyras } from "./palms";
import { Birds } from "./birds";
import { ThinSpill } from "./spill";
import { Clip } from "../section/parts";
import { FarBank } from "./banks";
import { PROF, CREST_Y, APRON_L, BANK_X, BANK_Y, FAR_X, NEAR_X, POND, TAIL, TOE_Y, TOE_Z, US_D, US_H, US_X0, US_X1, VENT_W, VENT_X, bankEdge, bankY } from "./layout";

export const HERO_AZ = 2.13;   // sun low ahead-left, well out of frame (toward the far end and downstream)
// per-look variations of the one finished-anicut world (light, which vents run, who is about, extra life)
export type HeroOpt = {
  az?: number; exposure?: number; sun?: number; minEl?: number; fill?: number; fillColor?: string; sky?: number; env?: number;
  open?: number[];                 // under-sluice vents running (shutters hauled up)
  crowd?: boolean;                 // labourers on the bank and the sluice
  boats?: "work" | "lone" | "none";
  lone?: [number, number, number, number];   // the lone boat: x, z, heading, on the pool (1) or below the weir (0)
  birds?: [number, number, number, number][];   // flocks: centre x, y, z, spread
  spray?: [number, number];        // x range of the spray at the toe
  crestMen?: number[];
  foamTile?: number;               // metres per tile of the white tail's texture (smaller = finer, for close cameras)
  bigBank?: boolean;
  nearPalms?: boolean;             // palmyras and trees on the near bank itself (behind the sluice)
  farBank?: number;                // a real far bank (land, palms, village, temple) where the weir ends at this x
  pondColor?: string; tailColor?: string; waterEnv?: number;   // river colour (greenish-brown Godavari) and how much sky it shows               // the near bank carried on wide (for the high views): fields and palmyras             // men standing on the crest in the flow (as in ref 03), at these x
  extra?: React.FC<SceneProps>;
  dry?: boolean;                   // dry season: river held just below the crest, low below; the whole wall, slope and apron show, no spill
  low?: boolean;                   // low water (refs 03, 31): river just over the crest, a thin spill, the river below low
  cut?: number;
  jet?: string;                    // under-sluice jets as white broken water of this colour (close frontal look)
  tw?: number;                     // the river level below the weir, when a look needs its own
  lowSluice?: boolean;             // the under-sluice as the low block with bed-level vents (ref 11)
  grassBank?: boolean;             // the near bank as dry grass and earth
  farW?: number;                   // width of the far bank: under ~600 it is a lanka and the weir runs on beyond it                    // a clean cutaway at this x: everything at x > cut removed, the section shown    // anything else a look adds (props of the scene)
};

// broadleaf scrub / trees in the haze (instanced Meshy tree), `h` metres tall
const Grove: React.FC<{ name: string; at: [number, number, number, number][] }> = ({ name, at }) => {
  const g = useModel(name);
  const mats = useMemo(() => {
    if (!g) return null;
    const s = (g.userData.size as THREE.Vector3).y;
    return at.map(([x, y, z, h], i) => new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationY(i * 2.39)).multiply(new THREE.Matrix4().makeScale(h / s, h / s * (0.9 + 0.2 * ((i * 37) % 7) / 7), h / s)));
  }, [g, at]);
  const pre = useMemo(() => new THREE.Matrix4(), []);
  return mats ? <Inst name={name} mats={mats} pre={pre} shadow={false} /> : null;
};
function treeRow(x0: number, z0: number, x1: number, z1: number, n: number, y: number, h0: number, h1: number, seed: number, jit = 30): [number, number, number, number][] {
  const R = rnd(seed); return Array.from({ length: n }, (_, i) => { const k = (i + R() * 0.8) / n; return [x0 + (x1 - x0) * k + (R() - 0.5) * jit, y, z0 + (z1 - z0) * k + (R() - 0.5) * jit, h0 + R() * (h1 - h0)]; });
}
// palms at true scale: palmyras stand 15-25 m
const tall = (a: [number, number, number, number][]) => a.map(([x, y, z, h]) => [x, y, z, Math.min(24, Math.max(15, h * 1.25))] as [number, number, number, number]);

// the cutaway at x: the section's cut faces - cut-stone skin over a rubble-in-lime core, the loose-boulder apron, the
// water standing up to the crest upstream and the low river downstream as clean faces, the river sand beneath
const Section: React.FC<{ x: number; pw: number; tw: number; dt: SceneProps["dt"]; apron: THREE.Material }> = ({ x, pw, tw, dt, apron }) => {
  const g = useMemo(() => {
    const face = (pts: [number, number][], dx: number) => { const sh = new THREE.Shape(); sh.moveTo(pts[0][0], pts[0][1]); for (const q of pts.slice(1)) sh.lineTo(q[0], q[1]); const geo = new THREE.ShapeGeometry(sh, 4); geo.rotateY(-Math.PI / 2); geo.translate(x + dx, 0, 0); return geo; };
    const outer: [number, number][] = [[0, -1.2], ...PROF, [PROF[PROF.length - 1][0], -1.2]];
    const inner: [number, number][] = [[0.32, -1.2], [0.32, CREST_Y - 0.32], ...PROF.slice(1, -1).map(([z, y]) => [z, y - 0.32] as [number, number]), [PROF[PROF.length - 2][0], -1.2]];
    const z0 = TOE_Z + 0.45, z1 = TOE_Z + APRON_L;
    const ap: [number, number][] = [[z0, -0.8], [z0, TOE_Y - 0.25], [z0 + 2.5, TOE_Y - 0.45], [z0 + 5.5, TAIL - 0.15], [z1, 0.35], [z1 + 2.5, -0.3], [z1 + 2.5, -0.8]];
    const water = (za: number, zb: number, top: number, c0: string, c1: string) => {
      const geo = new THREE.PlaneGeometry(zb - za, top + 1.2, 1, 8); geo.rotateY(Math.PI / 2); geo.translate(x + 0.002, (top - 1.2) / 2, (za + zb) / 2);
      const q = geo.attributes.position, col = new Float32Array(q.count * 3), ca = new THREE.Color(c0), cb = new THREE.Color(c1);
      for (let i = 0; i < q.count; i++) { const k = (q.getY(i) + 1.2) / (top + 1.2), c = cb.clone().lerp(ca, k); col.set([c.r, c.g, c.b], i * 3); }
      geo.setAttribute("color", new THREE.BufferAttribute(col, 3)); return geo;
    };
    return { outer: face(outer, 0.006), inner: face(inner, 0.008), apron: face(ap, 0.006), up: water(-90, 0, pw, "#8FAA8A", "#4E6C58"), down: water(z0, 110, tw, "#9AB290", "#62806A"),
      // a thin white outline along the top of the masonry and the apron in the cut (as in the demo cutaways)
      rim: new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, -1.2], ...PROF, [TOE_Z + 0.45, TOE_Y - 0.25], [TOE_Z + 2.95, TOE_Y - 0.45], [TOE_Z + 5.95, TAIL - 0.15], [TOE_Z + APRON_L, 0.35], [TOE_Z + APRON_L + 2.5, -0.3]].map(([z, y]) => new THREE.Vector3(x + 0.03, y, z)), false, "catmullrom", 0.05), 200, 0.045, 6) };
  }, [x, pw, tw]);
  const m = useMemo(() => ({
    skin: triMat(dt, "cutStone", 1.6, "#E6C9A2", 1, { side: THREE.DoubleSide }),
    core: triMat(dt, "rubble", 1.4, "#B8A48C", 1.1, { side: THREE.DoubleSide }),
    apronCut: triMat(dt, "rubble", 1.2, "#8C7C6C", 1.2, { side: THREE.DoubleSide }),
    sand: triMat(dt, "wetSand", 3, "#9E9A90", 0.8),
    water: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, envMapIntensity: 0, transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide, emissive: "#1E2A1C" }),
    line: new THREE.MeshBasicMaterial({ color: "#E8F0EC" }),
  }), [dt]);
  return <>
    <mesh geometry={g.outer} material={m.skin} />
    <mesh geometry={g.inner} material={m.core} />
    <mesh geometry={g.apron} material={m.apronCut} />
    <mesh geometry={g.up} material={m.water} renderOrder={1} />
    <mesh geometry={g.down} material={m.water} renderOrder={1} />
    <mesh geometry={g.rim} material={m.line} />
    {/* bright waterlines where the two water levels meet the cut */}
    <mesh position={[x + 0.01, pw, -45]} material={m.line}><boxGeometry args={[0.02, 0.05, 90]} /></mesh>
    <mesh position={[x + 0.01, tw, TOE_Z + 55]} material={m.line}><boxGeometry args={[0.02, 0.05, 110]} /></mesh>
    {/* the level difference: a white dimension from the low river up to the held pool, just upstream of the wall */}
    <mesh position={[x + 0.02, (pw + tw) / 2, -1.6]} material={m.line}><boxGeometry args={[0.02, pw - tw, 0.07]} /></mesh>
    {[pw, tw].map((y) => <mesh key={y} position={[x + 0.02, y, -1.6]} material={m.line}><boxGeometry args={[0.02, 0.07, 0.8]} /></mesh>)}
    <mesh position={[x + 0.015, tw, (TOE_Z - 1.6) / 2]} material={m.line}><boxGeometry args={[0.02, 0.03, TOE_Z + 1.6]} /></mesh>
    {/* the river sand under everything, cut clean */}
    <mesh position={[x - 600, -61.2, 0]} material={m.sand} receiveShadow><boxGeometry args={[1200, 120, 1200]} /></mesh>
  </>;
};

// a labourer placed so that at the look's own moment (t = 3) he is at `at`, walking on along his facing afterwards
const T0 = 3;
const Man: React.FC<{ a: Action; at: [number, number, number]; ry: number; t: number; seed: number; phase?: number; tint?: { dhoti?: string; turban?: string | null } }> = ({ a, at, ry, t, seed, phase = 0, tint }) => {
  const d = labourerTravel(a, T0, phase, 1, seed);
  return <Labourer action={a} p={[at[0] - Math.sin(ry) * d, at[1], at[2] - Math.cos(ry) * d]} ry={ry} t={t} seed={seed} phase={phase} tint={tint} />;
};

export const heroScene = (o: HeroOpt = {}): React.FC<SceneProps> => (props) => {
  const { sa, ka, dt, t } = props;
  const AZ = o.az ?? HERO_AZ, OPEN = o.open ?? [1, 3], crowd = o.crowd ?? true, boats = o.boats ?? "work";
  const sun = sunDir(ka, AZ, o.minEl ?? 0.12);
  const PW = o.dry ? CREST_Y - 0.45 : o.low ? CREST_Y + 0.05 : POND, TW = o.tw ?? (o.dry ? 0.35 : o.low ? 0.75 : TAIL), cut = o.cut, near = cut === undefined;
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(-1, 0, 0), cut ?? 1e6), [cut]);
  const wrap = (el: React.ReactNode) => near ? el : <Clip plane={plane}>{el}</Clip>;
  const gr = useGround();
  const m = useMemo(() => {
    const rockSet = [sa.rock.map, sa.rock.normalMap, sa.rock.roughnessMap];
    return {
      talus: triFrom(rockSet, "rock", 1.1, "#7A6E62", 1.2, { roughness: 0.6 }),
      talusDry: triFrom(rockSet, "rock", 1.1, "#B8A48E", 1.2),
      apron: triFrom(rockSet, "rock", 0.9, "#6E645A", 1.3, { roughness: 0.7 }),
      rubble: triFrom(rockSet, "rock", 0.7, "#9C8C7C", 1.3),
      dressed: triMat(dt, "cutStone", 1.4, "#F2DEC4", 0.9),
      revet: triFrom(rockSet, "rock", 1.4, "#4A4038", 1),
      pitch: triFrom(rockSet, "rock", 0.9, "#AFA08E", 1.25),
      gate: triMat(dt, "planks", 1.2, "#7A6450", 1.2),
      bank: gr ? groundMat(gr, "sand", 300, 400, 3.2, "#EADCC2") : new THREE.MeshStandardMaterial({ color: "#D9C8A8", roughness: 1 }),
      island: gr ? groundMat(gr, "sand", 900, 900, 9, "#E6D6B8") : new THREE.MeshStandardMaterial({ color: "#D9C8A8", roughness: 1 }),
      shore: gr ? groundMat(gr, "grass", 900, 900, 9, "#C6BC98") : new THREE.MeshStandardMaterial({ color: "#8C8456", roughness: 1 }),
      bar: triMat(dt, "wetSand", 6, "#E0CFAE", 0.8),
      w: { basket: new THREE.MeshStandardMaterial({ map: weaveTexture(), roughness: 0.92, side: THREE.DoubleSide, color: "#E8D4B0" }), rock: triFrom(rockSet, "rock", 0.8, "#C9A684", 1.1) } as WorkMats,
    };
  }, [sa, dt, gr]);
  // loose boulders on the rough-stone apron near us, half drowned in the white tail
  const apronRocks = useMemo(() => {
    const R = rnd(13), out: number[][] = [], z0 = TOE_Z + 0.5, z1 = TOE_Z + APRON_L;
    for (let i = 0; i < 2400; i++) {
      const x = -0.6 - Math.pow(R(), 1.5) * 130, k = Math.pow(R(), 1.2), z = z0 + k * (z1 - z0), s = 0.35 + R() * R() * 1.0;   // rough boulders up to ~1.4 m
      const y = (TOE_Y - 0.3) + ((0.4) - (TOE_Y - 0.3)) * k;
      out.push([x, y - s * 0.2 + R() * 0.1, z, s]);
    }
    return out;
  }, []);
  // the near bank: level pale ground with its stone-pitched face running down to the pool
  const bank = useMemo(() => {
    const g = new THREE.PlaneGeometry(220, 360, 220, 360); g.rotateX(-Math.PI / 2); g.translate(BANK_X - 1 + 110, 0, -140);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, bankY(x, z) - (bankEdge(x) - z < 2.9 ? 0.35 : 0)); }
    g.computeVertexNormals(); return g;
  }, []);
  const revet = useMemo(() => {
    const NX = 200, ND = 18, pos: number[] = [], idx: number[] = [];
    for (let i = 0; i <= NX; i++) for (let j = 0; j <= ND; j++) { const x = BANK_X + (i / NX) * 120, d = -3.4 + (j / ND) * 6.3, z = bankEdge(x) - d; pos.push(x, bankY(x, z) + 0.03, z); }
    for (let i = 0; i < NX; i++) for (let j = 0; j < ND; j++) { const a = i * (ND + 1) + j, b = a + ND + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }, []);
  // hand-packed pitching: flat stones laid on the slope (each turned to the slope, a random twist), densest near us
  const pitch = useMemo(() => {
    const R = rnd(8), geo = rockGeo(3, 1), N = 5200, im = new THREE.InstancedMesh(geo, m.pitch, N), o = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0), nrm = new THREE.Vector3(), q = new THREE.Quaternion(), tw = new THREE.Quaternion();
    for (let i = 0; i < N; i++) {
      const x = BANK_X + 0.4 + Math.pow(R(), 1.7) * 70, d = -2.9 + R() * 5.65, z = bankEdge(x) - d, e = 0.12;
      const y = bankY(x, z), gx = (bankY(x + e, z) - bankY(x - e, z)) / (2 * e), gz = (bankY(x, z + e) - bankY(x, z - e)) / (2 * e);
      nrm.set(-gx, 1, -gz).normalize(); q.setFromUnitVectors(up, nrm); tw.setFromAxisAngle(up, R() * 6.3);
      const s = 0.2 + R() * 0.17;
      o.position.set(x, y + 0.02, z); o.quaternion.copy(q).multiply(tw); o.scale.set(s * (0.9 + R() * 0.5), s * 0.42, s * (0.8 + R() * 0.4)); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
    }
    im.castShadow = im.receiveShadow = true; im.computeBoundingSphere(); return im;
  }, [m]);
  const kerb = useMemo(() => {
    const R = rnd(19), out: number[][] = [], ry = -Math.atan(0.6), L = 0.95;
    for (let x = BANK_X + 0.5; x < BANK_X + 80; x += L * Math.cos(ry)) { const z = bankEdge(x) - 3.0; out.push([x, BANK_Y - 0.12, z, L - 0.03, 0.34 + R() * 0.04, 0.55, ry + (R() - 0.5) * 0.03]); }
    return out;
  }, []);
  const blocks = useMemo(() => [...stackBlocks([23.6, BANK_Y, 6.0], 2, 3, 2, 0.95, 0.5, 0.65, 3, 0.4), ...stackBlocks([26.6, BANK_Y, 5.6], 1, 2, 1, 0.9, 0.5, 0.6, 5, -0.2)], []);
  const heap = useMemo(() => pilePts([28.4, BANK_Y, 8.6], 1.3, 0.8, 140, 7, 0.12, 0.26), []);
  const chips = useMemo(() => { const R = rnd(4), out: number[][] = []; for (let i = 0; i < 900; i++) { const x = BANK_X + 0.5 + R() * 22, z = -6 + R() * (bankEdge(x) + 3.5); out.push([x, BANK_Y + 0.01, z, 0.03 + R() * R() * 0.09]); } return out; }, []);
  const boatLoad = useMemo(() => pilePts([0, 0, 0], 1.1, 0.5, 70, 9, 0.12, 0.24, 0.45), []);
  // palmyras and scrub on the flat islands and shores in the haze; a lanka (sand island) downstream
  const groves = useMemo(() => ({
    palmyra: [...treeRow(FAR_X - 40, -260, FAR_X - 120, 380, 60, TAIL + 1.4, 13, 19, 3, 40), ...treeRow(-1500, -780, 250, -900, 90, POND + 1.2, 12, 18, 4, 60), ...treeRow(-1500, 780, -150, 980, 50, TAIL + 1.4, 12, 17, 5, 60), ...treeRow(-560, 300, -330, 360, 9, TAIL + 0.9, 11, 16, 6, 20)],
    broad: [...treeRow(FAR_X - 60, -220, FAR_X - 160, 360, 30, TAIL + 1.4, 9, 14, 6, 50), ...treeRow(-1450, -820, 200, -950, 50, POND + 1.2, 9, 14, 7, 60), ...treeRow(-1450, 820, -150, 1020, 30, TAIL + 1.4, 8, 12, 8, 60), ...treeRow(-540, 310, -350, 350, 6, TAIL + 0.9, 3, 5, 9, 25)],
  }), []);
  const boatX = -58 + 0.4 * t, boatZ = -26 - 0.05 * t;   // on the held pool upstream, as in the 1890s photo
  const kerbRy = Math.atan2(-0.857, -0.514);   // walking along the kerb toward the sluice
  return (
    <>
      <KalLight a={ka} at={[0, 0, 0, 0, 2, 8]} az={AZ} span={72} sun={o.sun ?? 5.0} exposure={o.exposure ?? 0.68} minEl={o.minEl ?? 0.12} sky={o.sky ?? 0.6} env={o.env ?? 0.55} />
      {/* the low sun's warmth on everything it touches (a fill along the same direction, no second shadow) */}
      <directionalLight color={o.fillColor ?? "#FF9A52"} intensity={o.fill ?? 2.0} position={[sun.x * 100, Math.max(sun.y, 0.12) * 100, sun.z * 100]} />
      {/* the masonry */}
      {wrap(<>
      <CodeAnicut dt={dt} rockM={m.apron} />
      {/* the river held upstream at crest level, and the river below: matt grey-green with a tan cast */}
      <Matt env={o.waterEnv ?? 0.25} rough={0.5}>
        <RealWater a={ka} y={PW} x0={FAR_X - 2500} x1={near ? BANK_X + 40 : cut!} z0={-3000} z1={0.25} t={t} sun={sun} color={o.pondColor ?? "#53584A"} distortion={0.9} size={0.8} speed={0.35} />
        <RealWater a={ka} y={TW} x0={FAR_X - 2500} x1={near ? 0.5 : cut!} z0={TOE_Z + 0.2} z1={3000} t={t} sun={sun} color={o.tailColor ?? "#5A5A48"} distortion={1.3} size={1.2} speed={1.1} />
        {near ? <RealWater a={ka} y={TW} x0={0.5} x1={400} z0={US_D * 0.6} z1={3000} t={t} sun={sun} color={o.tailColor ?? "#5A5A48"} distortion={1.3} size={1.2} speed={1.1} /> : null}
      </Matt>
      {/* over the crest, down the slope in standing waves, the white tail: near stretch alive, far stretch textured */}
      {o.dry ? null : o.low ? <ThinSpill x0={FAR_X} x1={-0.6} t={t} /> : <>
      <Sheet x0={NEAR_X} x1={-0.6} dx={0.3} t={t} />
      <Sheet x0={FAR_X} x1={NEAR_X} dx={4} t={t} live={false} seed={3} />
      </>}
      <Rocks pts={apronRocks} m={m.talus} seed={31} flat={0.8} />
      {o.dry ? null : o.low ? <ToeFoam x0={-400} x1={-0.6} dx={0.8} t={t} len={2.5} y={TW + 0.04} heave={0.25} tile={3} stretch={0.8} opacity={0.5} streak za={TOE_Z - 0.3} zl={TOE_Z + 0.6} /> : <>
      <ToeFoam x0={-160} x1={-0.6} dx={0.5} t={t} len={12} tile={o.foamTile ?? 6} stretch={o.foamTile ? 0.8 : 1} streak={!!o.foamTile} opacity={o.foamTile ? 0.6 : 1} />
      <ToeFoam x0={FAR_X} x1={-160} dx={6} t={t} live={false} seed={2} len={10} />
      <Spray x0={o.spray?.[0] ?? -30} x1={o.spray?.[1] ?? -1.5} step={2.4} t={t} size={0.045} n={110} />
      <Mist x0={-420} x1={-2} step={16} t={t} opacity={0.08} />
      </>}
      </>)}
      {near ? <Sluice dt={dt} open={OPEN} rubble={m.rubble} low={o.lowSluice} /> : <Section x={cut!} pw={PW} tw={TW} dt={dt} apron={m.apron} />}
      {near ? <>
      {/* the under-sluice: a tongue of fast water through each open vent */}
      <Matt env={0.1} rough={0.6}>
      {OPEN.map((i) => { const x = VENT_X[i]; return o.lowSluice
        ? <Chute key={i} pts={[[x, PW - 0.2, -2.5], [x, 1.9, -0.3], [x, 1.65, US_D], [x, TAIL + 0.2, US_D + 1.7], [x, TAIL - 0.25, US_D + 4.6]]} widths={[VENT_W + 0.6, VENT_W - 0.1, VENT_W - 0.1, VENT_W + 0.4, VENT_W + 0.9]} t={t + i * 0.37} speed={9} hump={o.jet ? 0.05 : 0.12} jump={0.6} seed={i + 2} color={o.jet ?? o.tailColor ?? "#5A5A48"} stand={o.jet ? 0.15 : 0.5} tile={2} foamK={o.jet ? 3 : 1.4} />
        : <Chute key={i} pts={[[x, POND - 0.05, -2], [x, POND - 0.55, US_D * 0.5], [x, 2.75, US_D + 0.2], [x, 1.75, US_D + 2], [x, TAIL + 0.12, US_D + 4], [x, TAIL + 0.05, US_D + 9]]} widths={[VENT_W + 0.4, VENT_W, VENT_W, VENT_W + 0.5, VENT_W + 1.2, VENT_W + 2.4]} t={t + i * 0.37} speed={9} hump={0.08} jump={0.6} seed={i + 2} color="#2C3326" stand={0.3} tile={2.6} foamK={0.55} />; })}
      </Matt>
      {OPEN.length ? <ToeFoam x0={US_X0 - 1} x1={US_X1 + 1} dx={0.2} t={t} za={US_D + (o.lowSluice ? 0.3 : 2.2)} zl={US_D + (o.lowSluice ? 1.6 : 3.6)} len={o.lowSluice ? 5 : 7} y={TAIL + 0.05} heave={0.7} seed={7} feather={3} /> : null}
      <Plume p={[(US_X0 + US_X1) / 2, TAIL + 0.6, US_D + 5]} t={t} n={30} rise={2.5} spread={7} size={2.2} life={4} wind={[-0.6, 0.3, 2]} color="#FFF1DE" opacity={0.07} seed={9} />
      {/* the near bank: level pale ground behind the training wall, the pitched face, kerb, chips, blocks, rubble */}
      <mesh geometry={bank} material={o.grassBank ? m.shore : m.bank} receiveShadow castShadow />
      <mesh geometry={revet} material={m.revet} receiveShadow castShadow />
      <primitive object={pitch} />
      <Blocks b={kerb} m={m.dressed} />
      <Rocks pts={chips} m={m.talusDry} seed={41} flat={0.5} />
      <Blocks b={blocks} m={m.dressed} />
      <Rocks pts={heap} m={m.talusDry} seed={42} />
      <HeadBasket p={[29.6, BANK_Y, 9.9]} m={m.w} />
      <HeadBasket p={[25.6, BANK_Y, 8.0]} m={m.w} stone={false} tilt={[0.35, 0.2]} />
      {/* labourers (animated): carriers with head-loads walking the kerb toward the sluice, a man at the edge looking
          out over the finished weir, a stone-dresser at the blocks, a digger; on the sluice deck one hauling a shutter
          chain; one on the divide wall */}
      {crowd ? <>
      <Man a="carry" at={[29.2, BANK_Y, 11.4]} ry={kerbRy} t={t} seed={2} phase={0.1} />
      <Man a="carry" at={[26.0, BANK_Y, 10.3]} ry={kerbRy} t={t} seed={3} phase={0.55} tint={{ turban: "#D8CFC0" }} />
      <Man a="idle" at={[23.4, BANK_Y, 8.5]} ry={-1.95} t={t} seed={10} />
      <Man a="hammer" at={[22.4, BANK_Y, 6.1]} ry={Math.PI / 2} t={t} seed={4} />
      <Man a="dig" at={[27.8, BANK_Y, 7.0]} ry={-0.6} t={t} seed={1} />
      <Man a="pull" at={[US_X0 + 4.2, US_H, 1.7]} ry={Math.PI} t={t} seed={8} />
      <Man a="idle" at={[US_X0 + 8.6, US_H, 2.4]} ry={-Math.PI / 2 - 0.3} t={t} seed={5} tint={{ turban: "#8E2A22" }} />
      <Man a="idle" at={[0.3, 4.77, 2.6]} ry={Math.PI / 2 + 0.3} t={t} seed={6} />
      </> : null}
      </> : null}
      {boats === "work" ? <>
      {/* a country boat poled along the held pool above the weir, a boatman at the stern, one at the bow */}
      <group position={[boatX, PW - 0.42, boatZ]} rotation={[0, 1.72 + 0.02 * Math.sin(t * 0.8), 0.015 * Math.sin(t * 1.3)]}>
        <Model name="dowleswaram/models/country_boat" force L={9} />
        <Labourer action="push" p={[-3.3, 0.5, 0]} ry={-Math.PI / 2} t={t} seed={1} />
        <Labourer action="idle" p={[3.0, 0.45, 0]} ry={Math.PI / 2} t={t} seed={2} />
        <Pole a={[-4.1, 0.6, 0.35]} b={[-5.6, 5.2, 0.9]} r={0.04} m={m.gate} />
      </group>
      {/* a second boat close by, poled toward the weir with a load of rough stone for the apron */}
      <group position={[20.5 - 0.35 * t, TW - 0.36, 15.6]} rotation={[0.01 * Math.sin(t * 1.1), 0.08, 0.012 * Math.sin(t * 1.4)]}>
        <Model name="dowleswaram/models/country_boat" force L={7} />
        <Labourer action="push" p={[2.7, 0.5, 0.05]} ry={-Math.PI / 2} t={t} seed={7} />
        <Pole a={[3.3, 0.5, 0.3]} b={[5.4, 5.6, 0.75]} r={0.035} m={m.gate} />
        <group position={[-1.2, 0.42, 0]}><Rocks pts={boatLoad} m={m.talusDry} seed={52} /></group>
      </group>
      <Plume p={[boatX, PW + 0.05, boatZ]} t={t} n={20} rise={0.2} spread={3} size={1.2} life={3} wind={[-1, 0, 0.3]} color="#E9E4D8" opacity={0.08} seed={5} />
      </> : null}
      {boats === "lone" ? (() => { const [lx, lz, lr, up] = o.lone ?? [-70, 36, 1.2, 0], wy = up ? PW : TW; return (
        <group position={[lx + 0.25 * t * Math.sin(lr), wy - 0.4, lz + 0.25 * t * Math.cos(lr)]} rotation={[0.01 * Math.sin(t * 0.9), lr - Math.PI / 2, 0.012 * Math.sin(t * 1.2)]}>
          <Model name="dowleswaram/models/country_boat" force L={8} />
          <Labourer action="push" p={[-3.0, 0.5, 0]} ry={-Math.PI / 2} t={t} seed={3} />
          <Pole a={[-3.7, 0.6, 0.3]} b={[-5.2, 5.4, 0.8]} r={0.04} m={m.gate} />
        </group>); })() : null}
      {/* flat islands and shores in the haze (pale sand, scrub), a lanka downstream, palmyras */}
      <mesh position={[FAR_X - 160, TAIL - 2.6, 60]} scale={[220, 4, 520]} material={m.island} receiveShadow><sphereGeometry args={[1, 48, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      <mesh position={[-600, POND - 3.4, -1000]} scale={[1500, 4.6, 200]} material={m.shore}><sphereGeometry args={[1, 48, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      <mesh position={[-800, TAIL - 3, 1010]} scale={[1100, 4.4, 180]} material={m.shore}><sphereGeometry args={[1, 48, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      <mesh position={[-450, TAIL - 1.2, 330]} rotation={[0, 0.1, 0]} scale={[150, 2.0, 40]} material={m.island} receiveShadow><sphereGeometry args={[1, 40, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      {[[-200, 120, 60, 16, 0.3], [-140, 230, 40, 12, 0.6]].map(([x, z, w, d, r], i) => <mesh key={i} position={[x, TAIL - 0.3, z]} rotation={[0, r, 0]} scale={[w, 0.5, d]} material={m.bar} receiveShadow><sphereGeometry args={[1, 32, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>)}
      <Palmyras at={tall(groves.palmyra)} />
      <Grove name="tree4" at={groves.broad} />
      {o.bigBank ? <>
        <mesh position={[BANK_X + 1320, BANK_Y - 0.26, -150]} material={m.shore} receiveShadow><boxGeometry args={[2200, 0.5, 3300]} /></mesh>
        <Palmyras at={tall([...treeRow(BANK_X + 240, -900, BANK_X + 260, 900, 70, BANK_Y, 13, 18, 11, 40), ...treeRow(BANK_X + 330, -1200, BANK_X + 380, 1000, 60, BANK_Y, 12, 17, 12, 90)])} />
        <Grove name="tree4" at={treeRow(BANK_X + 280, -1000, BANK_X + 320, 900, 50, BANK_Y, 9, 14, 13, 70)} />
      </> : null}
      {o.nearPalms ? <>
        <Palmyras at={tall([...treeRow(BANK_X + 20, 2, BANK_X + 130, 60, 16, BANK_Y, 12, 17, 26, 5), ...treeRow(BANK_X + 10, -40, BANK_X + 70, 10, 14, BANK_Y, 12, 17, 25, 6), ...treeRow(BANK_X + 14, -300, BANK_X + 30, -14, 26, BANK_Y, 13, 18, 21, 8), ...treeRow(BANK_X + 50, -320, BANK_X + 90, -20, 22, BANK_Y, 12, 17, 22, 20), ...treeRow(BANK_X + 120, -300, BANK_X + 190, 40, 20, BANK_Y, 12, 17, 23, 30)])} shadow />
        <Grove name="tree4" at={treeRow(BANK_X + 35, -280, BANK_X + 70, -30, 12, BANK_Y, 8, 12, 24, 20)} />
      </> : null}
      {o.farBank !== undefined ? <FarBank xb={o.farBank} y={POND + 1.6} ground={m.shore} stone={m.revet} t={t} w={o.farW} /> : null}
      {(o.crestMen ?? []).map((x, i) => <Labourer key={`cm${i}`} action="idle" p={[x, CREST_Y - 0.02, 0.9 + 0.5 * i]} ry={Math.PI / 2 + 0.4} t={t} seed={20 + i} tint={{ dhoti: "#F4EEE2", turban: "#F0EAE0" }} />)}
      {o.birds ? o.birds.map(([x, y, z, r], i) => <Birds key={i} c={[x, y, z]} r={r} t={t} seed={i + 1} />) : null}
      {o.extra ? <o.extra {...props} /> : null}
    </>
  );
};

export const HeroScene = heroScene();
