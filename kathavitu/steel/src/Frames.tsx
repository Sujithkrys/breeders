// Vizag Steel 24-frame sheet (script v3): one frame per shot. The plant as it is — on dry red earth between green
// hills, 2 km from the sea — in late-afternoon light: maps, the real site from the air, the ore train, the port, coke
// ovens, the blast furnace outside and in section, tapping in the cast house, the torpedo car, iron vs steel, the
// converter blow, the caster, the rolling mill, the products, the gate, the plant at work. On-screen tags are drawn
// as overlays (projected from 3D points), so they stay crisp and never pick up depth of field or shading.
import { ThreeCanvas } from "@remotion/three";
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, delayRender, getInputProps, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { loadFonts } from "../../../src/utils";
import { Caption, Label, O, Output, Ready } from "../../polavaram/src/Test";
import { Rig } from "../../polavaram/src/Frames";
import { RealA } from "../../polavaram/src/realsite";
import { SA, SM, loadSteelAssets, makeMats } from "./kit";
import { B, Beam, Cyl, Day, Gallery, Ground, Hall, Heap, Hills, LampMast, P3, PipeRack, Road, Ruler, Shed, Skyline, Track, Trees, row } from "./world";
import { BlastFurnace, CastHouse, CH, FLOOR, SHELL_Y, TAPY, TUY, prof } from "./furnace";
import { BendRig, Caster, CokeBattery, Coil, Converter, EOTCrane, Ladle, Loco, RebarBundle, RollingLine, Ship, TorpedoCar, Train } from "./machines";
import { Sparks, Stream } from "./fx";
import { Model, Person } from "./models";
import { Plume, Walker, WavingFlag } from "./life";
import { Arrow, Cross, Sign } from "./labels";
import { SteelGlobeCoal, SteelMapCost, SteelMapIntro, SteelMapOre } from "./map";
import { CITY_LL, PLANT_LL, PORT_LL, SEA_LL, SiteAerial, sitePoint, useSite } from "./site";

loadFonts();
export function useSteelAssets() {
  const [a, setA] = useState<SA | null>(null);
  const [h] = useState(() => delayRender("steel textures", { timeoutInMilliseconds: 180000 }));
  useEffect(() => { loadSteelAssets().then(setA); }, []);
  return { a, h };
}
// an overlay tag: text at a 3D point; k: "tag" red label with leader, "big" big red number, "note" white text
export type Tg = { t: string; at: P3 | "plant" | "port" | "sea" | "city"; k?: "tag" | "big" | "note"; dx?: number; dy?: number; in?: number; out?: number; size?: number };
type Base = { cam: number[]; u?: number; t?: number; tags?: Tg[]; dim?: number; focus?: [number, number] };
export type Shot =
  | { kind: "map"; which: "intro" | "ore" | "coal" | "cost" }
  | ({ kind: "real" } & Base)
  | ({ kind: "yard"; lit: number } & Base)
  | ({ kind: "train" } & Base)
  | ({ kind: "port" } & Base)
  | ({ kind: "coke" } & Base)
  | ({ kind: "furnace"; scale?: boolean } & Base)
  | ({ kind: "cut"; mode: "layers" | "blast" | "melt" | "frozen" } & Base)
  | ({ kind: "cast"; mode: "drill" | "tap" | "pour" } & Base)
  | ({ kind: "torpedo" } & Base)
  | ({ kind: "iron"; steel?: boolean; press?: boolean } & Base)
  | ({ kind: "converter"; mode: "charge" | "blow" } & Base)
  | ({ kind: "caster" } & Base)
  | ({ kind: "mill" } & Base)
  | ({ kind: "products" } & Base)
  | ({ kind: "gate"; mode?: "sale" | "protest" | "paper" } & Base);
const SY = SHELL_Y;
// cam: [pos xyz, target xyz, fov, blur]
export const F: { shot: Shot; label?: string; cap?: React.ReactNode }[] = [
  { shot: { kind: "map", which: "intro" }, cap: <><O>Vizag Steel Plant</O> — samudram odduna kattina India lo first steel plant</> },
  { shot: { kind: "real", cam: [11500, 6400, 9000, 1500, 0, 250, 36, 0], tags: [{ t: "Vizag Steel Plant", at: "plant", dy: -150 }, { t: "Gangavaram Port", at: "port", dy: -30, dx: 210 }, { t: "Bay of Bengal", at: "sea", k: "note" }] }, cap: <>Kaani ee plant ki sontha <O>iron ore gani</O> ledu</> },
  { shot: { kind: "map", which: "ore" }, cap: <><O>500 kilometres</O> dooram, Chhattisgarh kondala nunchi</> },
  { shot: { kind: "train", cam: [15, 5.6, 46, 0.5, 0.9, 13, 38, 0.12], tags: [{ t: "Iron ore", at: [0, 4.9, -8], dy: -150, dx: 60 }] }, label: "Kirandul – Kottavalasa line", cap: <>Roju <O>trains</O> lo</> },
  { shot: { kind: "map", which: "coal" }, cap: <>Coal inka dooram — <O>Australia</O> nunchi, ship lo</> },
  { shot: { kind: "port", cam: [238, 54, -222, 12, -8, -40, 40, 0.02], tags: [{ t: "Ship from Australia", at: [20, 16, -59], dy: -190, dx: -150 }, { t: "Unloader", at: [35, 46, -40], dy: -120, dx: 150 }, { t: "Coal yard", at: [10, 18, 110], dy: -80, dx: 170 }] }, label: "Gangavaram Port", cap: <>Ivi rendu <O>plant loki</O> vachaaka</> },
  { shot: { kind: "coke", cam: [25, 9.5, 46, 0, 2.4, 9, 40, 0.15], tags: [{ t: "Coke · 1,000 °C", at: [0.7, 7.5, 10.5], dy: -230, dx: 150 }, { t: "Quench car", at: [-5, 4, 15.8], dy: 190, dx: -130 }] }, label: "Coke Ovens", cap: <>Coal ni gaali lekunda kaalchi, <O>coke</O> ga maarusthaaru</> },
  { shot: { kind: "furnace", cam: [96, 12, 232, 8, 19, 0, 44, 0.03], scale: true, tags: [{ t: "30 floors", at: [-20, 90, 16], k: "big", dy: -80, dx: 40 }, { t: "10", at: [-20, 30, 16], k: "note", dx: -60 }, { t: "20", at: [-20, 60, 16], k: "note", dx: -60 }] }, label: "Blast Furnace", cap: <><O>30 floors</O> building antha ettu</> },
  { shot: { kind: "cut", mode: "layers", cam: [0, 26, 88, 0, 18, 0, 40, 0], tags: [{ t: "Iron ore", at: [3.5, SY + 27.5, 0.3], dx: 210, dy: -40 }, { t: "Coke", at: [-3.5, SY + 24.4, 0.3], dx: -200, dy: -40 }] }, label: "Charging", cap: <>Paina nunchi ore, coke, limestone <O>layers</O> ga</> },
  { shot: { kind: "cut", mode: "blast", cam: [0, 19, 52, 0, 13.5, 0, 40, 0], tags: [{ t: "1,200 °C", at: [0, SY + 9.5, 0.5], k: "big" }, { t: "Hot air", at: [prof(TUY) + 4.5, SY + TUY, 1.2], dx: 40, dy: -190 }] }, label: "Hot Blast", cap: <>Kindha nunchi <O>1,200 degrees</O> vedi gaali</> },
  { shot: { kind: "cut", mode: "melt", cam: [0, 17, 46, 0, 12, 0, 40, 0], tags: [{ t: "2,000 °C", at: [0, SY + 18.8, 0.5], k: "big" }, { t: "Molten iron", at: [3, SY + 1.8, 0.4], dx: 160, dy: 190 }, { t: "Slag", at: [-3, SY + 3.7, 0.4], dx: -180, dy: 235 }] }, label: "Melting Zone", cap: <>Iron karigi, <O>chukkalu chukkalu</O> ga kindaki</> },
  { shot: { kind: "cut", mode: "frozen", cam: [0, 17, 46, 0, 12, 0, 40, 0], tags: [{ t: "Solid iron", at: [0, SY + 1.8, 0.4], dy: 200 }] }, label: "Never Stop", cap: <>Aapithe lopala iron <O>gaddakatti</O>, furnace pani ayipothundhi</> },
  { shot: { kind: "cast", mode: "drill", cam: [2.6, FLOOR + 7.4, 24.5, 0.6, FLOOR + 0.6, 9, 42, 0.12], tags: [{ t: "Tap hole", at: [0, SY + TAPY, 7.9], dy: -170, dx: -190 }, { t: "Drill", at: [4.6, FLOOR + 3.6, 11.5], dy: -150, dx: 160 }] }, label: "Cast House", cap: <>Prathi rendu gantalaki, oka <O>ranthram</O> drill chesi</> },
  { shot: { kind: "cast", mode: "tap", cam: [5.2, FLOOR + 5.2, 29, -0.4, FLOOR - 0.2, 13, 42, 0.15], tags: [{ t: "Molten iron", at: [0, FLOOR + 1.1, 15], dy: -330, dx: -170 }, { t: "Slag", at: [-7, FLOOR + 0.7, 19.5], dy: 170, dx: -30 }] }, label: "Tapping", cap: <>Karigina iron ni <O>bayataki</O> theesthaaru</> },
  { shot: { kind: "cast", mode: "pour", cam: [19, 7.5, 61, 0, 4.6, 42, 40, 0.15], tags: [{ t: "1,500 °C", at: [0, 8.4, 42], k: "big", dx: 200, dy: 40 }] }, label: "Torpedo Ladle", cap: <><O>Torpedo</O> laanti ladle lo pattukuni</> },
  { shot: { kind: "torpedo", cam: [17, 4.6, 27, -2, 3.6, 0, 40, 0.2], tags: [{ t: "300 tonnes of iron", at: [0, 7, 0], dy: -130 }] }, label: "Torpedo Ladle Car", cap: <>Rail meedha <O>next shop</O> ki</> },
  { shot: { kind: "iron", cam: [5.6, 3.6, 9.5, 0, 1.4, 0, 38, 0.2], tags: [{ t: "Iron — snaps", at: [-0.2, 1.6, 0.2], dy: -330, dx: -110 }] }, label: "Iron ≠ Steel", cap: <>Carbon ekkuva, dhebba thagilithe <O>pagilipothundhi</O></> },
  { shot: { kind: "converter", mode: "blow", cam: [19, 10, 37, 0, 7.4, 0, 40, 0.08], tags: [{ t: "Oxygen lance", at: [0.3, 17, 0], dx: 190, dy: -30 }, { t: "20 min", at: [-2.5, 14.5, 0], k: "big", dx: -40 }] }, label: "LD Converter", cap: <>Paina nunchi <O>pure oxygen</O> blow chesthaaru</> },
  { shot: { kind: "caster", cam: [24, 14, 56, 0, 5, 10, 40, 0.05], tags: [{ t: "Mould", at: [1.3, 13, 0], dx: 170, dy: -40 }, { t: "Bloom", at: [0.6, 1.8, 24], dy: -230, dx: 60 }] }, label: "Continuous Caster", cap: <>Podavaina kaddeelu ga — veetini <O>blooms</O> antaaru</> },
  { shot: { kind: "mill", cam: [10.5, 7, -15, 0, 0, 14, 40, 0.1], tags: [{ t: "Rolls", at: [0.3, 2.5, 6], dy: -250, dx: 90 }] }, label: "Rolling Mill", cap: <>Prathi roll daggara inka <O>sannaga</O>, inka podavuga</> },
  { shot: { kind: "products", cam: [8.5, 4.6, 12.5, 0.6, 0.4, 0, 40, 0.2], tags: [{ t: "TMT bars", at: [-2.4, 1.3, 0], dy: -230, dx: 40 }, { t: "Wire rod", at: [3.4, 1.0, 0.6], dy: -240, dx: 60 }] }, label: "Finished Steel", cap: <>Mana intlu kattey <O>TMT bars</O>, wire rods</> },
  { shot: { kind: "map", which: "cost" }, cap: <>Mighatha plants kante Vizag ki <O>cost ekkuva</O></> },
  { shot: { kind: "gate", mode: "protest", cam: [-3.5, 2.6, 36, -9, 0.6, 16, 40, 0.06], tags: [{ t: "1,000+ days", at: [-9, 5.0, 16], k: "big", size: 110 }] }, cap: <>Ukku karmikulu <O>rodduna</O> kurchunnaru</> },
  { shot: { kind: "yard", cam: [84, 9, 205, 2, 21, 0, 42, 0.03], lit: 3 }, label: "Visakha Ukku · Andhrula Hakku", cap: <>Aa ukku, ippudu <O>prathi intlo</O> undhi</> },
];
export const STEEL_F = F.length;

// ---------- scenes ----------
const treeLine = (z: number, x0 = -300, x1 = 300, n = 40) => row(x0, z, x1, z, n);
// the plant at work: three furnaces in a row, the skyline, hills, a road and a track with a torpedo train in front
const Yard: React.FC<{ m: SM; lit: number; t: number; dim?: number; focus?: [number, number] }> = ({ m, lit, t, dim = 1, focus = [50, 125] }) => (
  <>
    <Ground m={m} apron={[0, 20, 420, 110]} />
    <Hills m={m} r={1300} h={220} />
    <Skyline m={m} z={-170} span={900} />
    {[-140, 0, 140].map((x, i) => <group key={x}><BlastFurnace m={m} p={[x, 0, 0]} /><CastHouse m={m} t={t} tap={0.7 * Math.min(1, Math.max(0, lit - i))} p={[x, 0, 0]} />{lit - i > 0 ? <pointLight position={[x, 16, 30]} color="#FF8A2A" intensity={9000 * Math.min(1, lit - i)} distance={160} decay={2} /> : null}
      {lit - i > 0.05 ? <>
        <Plume p={[x + 72, 71, -22]} t={t} seed={i + 1} n={60} rise={50} spread={14} size={22} life={8} wind={[16, 0, -5]} color="#BDB9B3" opacity={0.66 * Math.min(1, lit - i)} lum={0.22 + 0.78 * dim} />
        <Plume p={[x + 43, 41, -18]} t={t + 3} seed={i + 4} n={26} rise={22} spread={7} size={11} life={6} wind={[9, 0, -3]} color="#EDEDED" opacity={0.4 * Math.min(1, lit - i)} lum={0.22 + 0.78 * dim} />
      </> : null}</group>)}
    <PipeRack p={[0, 0, 72]} len={420} m={m} />
    <group position={[0, 0, 96]} rotation={[0, Math.PI / 2, 0]}><Track x={0} z0={-400} z1={400} m={m} /><group position={[0, 0, -22 + t * 6]}><Loco m={m} p={[0, 0, 40]} /><TorpedoCar m={m} glow={lit >= 1 ? 1 : 0} p={[0, 0, 12]} /><TorpedoCar m={m} glow={lit >= 1 ? 1 : 0} p={[0, 0, -22]} /></group></group>
    <Road m={m} from={[-400, 124]} to={[400, 124]} />
    <Trees m={m} at={[...treeLine(110, -380, 380, 34), ...treeLine(138, -380, 380, 30)]} h={10} focus={focus} near={20} />
    {[-200, -70, 70, 200].map((x) => <LampMast key={x} p={[x, 0, 130]} m={m} h={12} on={dim < 0.6} />)}
    <Model name="truck" L={7.5} along p={[12 + t * 9, 0.14, 126.5]} ry={Math.PI / 2} tint={dim < 0.6 ? "#5E5E66" : undefined} />
  </>
);
// the ore train coming down the ghat: hills on both sides, the track on its ballast, loco and loaded wagons
const TrainShot: React.FC<{ m: SM; t: number }> = ({ m, t }) => (
  <>
    <Ground m={m} grass />
    <Hills m={m} r={420} h={120} seed={9} from={0} to={Math.PI * 2} />
    <Hills m={m} r={900} h={300} seed={12} from={0} to={Math.PI * 2} />
    <Track x={0} z0={-400} z1={400} m={m} />
    <Train m={m} p={[0, 0, -16 + t * 11]} n={10} load={m.ore} />
    <Plume p={[0, 5.2, -13 + t * 11]} t={t} n={26} rise={6} spread={1.6} size={2.4} life={1.6} wind={[0, 0, -7]} color="#4E4A45" opacity={0.5} seed={2} />
    <Trees m={m} at={[...row(-16, -220, -22, 20, 26), ...row(22, -220, 34, -20, 18), ...row(-34, -200, -60, 30, 16), ...row(48, -200, 70, -40, 14), ...row(-80, -160, -120, 20, 10)]} h={10} seed={5} />
  </>
);
// the port, seen from over the water: the cargo ship afloat alongside the quay (waterline at the red boot-topping, a
// thin line of foam along the hull), mooring lines to the bollards, two grab unloaders reaching over the deck, the
// conveyor running inland to the coal stockpiles, the hills behind
const SEA_UV = 60;
const smooth = (x: number) => { const v = Math.max(0, Math.min(1, x)); return v * v * (3 - 2 * v); };
const PortShot: React.FC<{ m: SM; t: number }> = ({ m, t }) => {
  const sea = useMemo(() => { const g = new THREE.PlaneGeometry(6000, 3000); g.rotateX(-Math.PI / 2); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (6000 / SEA_UV), uv.getY(i) * (3000 / SEA_UV)); return g; }, []);
  const nm = (m.sea as THREE.MeshStandardMaterial).normalMap; if (nm) nm.offset.set(t * 0.004, t * 0.006);
  const QZ = -40, SHIP_Z = QZ - 19;       // quay face; ship centre line (15 m half-beam + fenders)
  // a thin line of foam hugging the hull: the waterline outline, a metre wider than the ship
  const foam = useMemo(() => { const sh = new THREE.Shape(), L = 96.5, Bm = 16.1; sh.moveTo(-L + 6, -Bm); sh.lineTo(42, -Bm); sh.quadraticCurveTo(80, -Bm * 0.9, L, 0); sh.quadraticCurveTo(80, Bm * 0.9, 42, Bm); sh.lineTo(-L + 6, Bm); sh.quadraticCurveTo(-L, Bm, -L, 0); sh.quadraticCurveTo(-L, -Bm, -L + 6, -Bm); const g = new THREE.ShapeGeometry(sh, 24); g.rotateX(-Math.PI / 2); return g; }, []);
  return (
    <>
      <mesh geometry={sea} position={[0, 0, QZ - 1500]} material={m.sea} receiveShadow />
      {/* quay: a concrete wall and apron 4 m above the water, fenders and bollards along the edge */}
      <B s={[1400, 14, 500]} p={[0, -3, QZ + 250]} m={m.concrete} uv={8} />
      <mesh position={[0, 4.03, QZ + 800]} rotation={[-Math.PI / 2, 0, 0]} material={m.earth} receiveShadow><planeGeometry args={[4000, 1000]} /></mesh>
      {Array.from({ length: 28 }, (_, i) => -270 + i * 20).map((x) => <group key={x}><Cyl r={0.9} h={2.4} p={[x, 2.2, QZ - 0.9]} m={m.rubber} axis="x" seg={14} /><Cyl r={0.35} h={0.9} p={[x + 10, 4.45, QZ + 1.6]} m={m.yellow} seg={12} /></group>)}
      <B s={[1400, 0.35, 0.5]} p={[0, 4.2, QZ + 0.3]} m={m.yellow} shadow={false} />
      {/* the ship, drawing 7 m, and the foam along its waterline */}
      <group position={[0, -3.2, SHIP_Z]}><Ship m={m} /></group>
      <mesh geometry={foam} position={[0, 0.05, SHIP_Z]} material={m.foam} />
      {/* mooring lines from bow and stern to the bollards */}
      {[[92, 70], [80, 110], [-90, -70], [-80, -110]].map(([sx, bx], i) => <Beam key={i} a={[sx, 9, SHIP_Z + 8]} b={[bx, 4.6, QZ + 1.6]} w={0.12} m={m.white} />)}
      {/* grab unloaders on rails along the quay, booms out over the deck */}
      {[-45, 35].map((x) => {
        // one cycle: the grab drops into the hold and lifts, the trolley runs in to the hopper, drops the coal, runs back
        const c = (t * 0.26 + (x > 0 ? 0.45 : 0)) % 1;
        const tz = c < 0.3 ? -36 : c < 0.55 ? -36 + 31 * smooth((c - 0.3) / 0.25) : c < 0.7 ? -5 : -5 - 31 * smooth((c - 0.7) / 0.3);
        const rope = c < 0.3 ? 17 + 9 * Math.sin((c / 0.3) * Math.PI) : 17, full = c > 0.15 && c < 0.62;
        return <group key={x} position={[x, 4, QZ + 18]}>
        {[-9, 9].map((dx) => [-8, 8].map((dz) => <B key={`${dx}${dz}`} s={[1.6, 40, 1.6]} p={[dx, 20, dz]} m={m.yellow} uv={2} />))}
        {[-8, 8].map((dz) => <B key={dz} s={[19.6, 1.6, 1.4]} p={[0, 22, dz]} m={m.yellow} uv={2} />)}
        {[-9, 9].map((dx) => <Beam key={dx} a={[dx, 22, -8]} b={[dx, 40, 8]} w={0.5} m={m.yellow} />)}
        <B s={[20, 2.8, 18]} p={[0, 40.4, 0]} m={m.yellow} uv={3} />
        <B s={[8, 6, 9]} p={[3, 44.8, 4]} m={m.white} uv={3} />
        <B s={[2.8, 2.8, 64]} p={[0, 42.6, -40]} m={m.yellow} uv={3} />
        <B s={[1.3, 22, 1.3]} p={[0, 53, 2]} m={m.yellow} />
        <Beam a={[0, 64, 2]} b={[0, 44, -70]} w={0.45} m={m.yellow} /><Beam a={[0, 64, 2]} b={[0, 44, 9]} w={0.45} m={m.yellow} />
        <B s={[4, 2.6, 4.4]} p={[0, 40.2, tz]} m={m.white} />
        {[-0.9, 0.9].map((dx) => <mesh key={dx} position={[dx, 38.9 - rope / 2, tz]} scale={[1, rope, 1]} material={m.steel}><cylinderGeometry args={[0.06, 0.06, 1, 6]} /></mesh>)}
        <B s={[4.6, 3.6, 3.6]} p={[0, 38.9 - rope - 1.8, tz]} m={m.darkSteel} />
        {full ? <B s={[4.0, 1.2, 3.0]} p={[0, 38.9 - rope - 0.2, tz]} m={m.coal} uv={2} /> : null}
        {c > 0.56 && c < 0.72 ? <Sparks p={[0, 34, -4]} dir={[0, -1, 0]} t={t} n={160} speed={3} spread={0.5} life={0.7} size={0.5} color="#141414" seed={x + 90} /> : null}
        <Cyl r={5} r2={1.3} h={8} p={[0, 33, 0]} m={m.rust} seg={4} />
        <B s={[19, 0.5, 0.5]} p={[0, 0.3, -8]} m={m.steel} /><B s={[19, 0.5, 0.5]} p={[0, 0.3, 8]} m={m.steel} />
      </group>; })}
      <Plume p={[10, 20, QZ + 150]} t={t} n={22} rise={14} spread={16} size={16} life={6} wind={[10, 0, 4]} color="#3A3836" opacity={0.22} seed={5} />
      {/* conveyor from the quay inland, the coal yard, sheds, lamp masts, hills */}
      <Gallery from={[-160, 14, QZ + 44]} to={[150, 30, QZ + 110]} m={m} />
      <Gallery from={[150, 30, QZ + 110]} to={[330, 12, QZ + 330]} m={m} />
      <Heap p={[10, 4, QZ + 150]} r={30} h={15} m={m.coal} seed={2} long={2.6} />
      <Heap p={[-130, 4, QZ + 170]} r={26} h={13} m={m.coal} seed={3} long={2.6} />
      <Shed p={[190, 4, QZ + 210]} w={50} h={16} d={70} m={m} />
      {[-180, -60, 60, 180].map((x) => <LampMast key={x} p={[x, 4, QZ + 34]} m={m} h={24} />)}
      <Trees m={m} at={row(-300, QZ + 260, 300, QZ + 280, 30)} h={11} />
      <group position={[0, 4, QZ + 500]}><Hills m={m} r={900} h={230} from={0} to={Math.PI} /></group>
    </>
  );
};
const CokeShot: React.FC<{ m: SM; t: number; u: number }> = ({ m, t, u }) => (
  <>
    <Ground m={m} apron={[0, 0, 120, 70]} />
    <Hills m={m} r={900} h={180} />
    <CokeBattery m={m} t={t} push={0.35 + 0.5 * u} />
    {[-11, -2, 8].map((x, i) => <Plume key={x} p={[x, 12.5, -6]} t={t + i * 2} n={18} rise={11} spread={3} size={5} life={4} wind={[4, 0, -1]} color="#B9B09C" opacity={0.36} seed={i + 1} />)}
    <Plume p={[-34, 60, -8]} t={t} n={34} rise={34} spread={10} size={15} life={8} wind={[12, 0, -3]} color="#C4C0BA" opacity={0.45} seed={8} />
    <Plume p={[5.4, 4.6, 14.4]} t={t} n={22} rise={14} spread={2.2} size={3.2} life={3.2} wind={[3, 0, -2]} color="#F4F4F4" opacity={0.2 * Math.min(1, Math.max(0, (u - 0.3) * 2.2))} seed={9} />
    <Cyl r={2.6} r2={3.4} h={60} p={[-34, 30, -8]} m={m.concrete} seg={24} uv={6} />
    <Shed p={[60, 0, -40]} w={40} h={18} d={50} m={m} />
    <Trees m={m} at={row(-70, 46, 70, 46, 12)} h={8} />
  </>
);
const FurnaceShot: React.FC<{ m: SM; t: number; scale?: boolean }> = ({ m, t, scale }) => (
  <>
    <Ground m={m} apron={[0, 20, 200, 110]} />
    <Hills m={m} r={1200} h={200} />
    <Skyline m={m} z={-200} span={800} />
    <BlastFurnace m={m} t={t} />
    <CastHouse m={m} t={t} tap={0.7} />
    {scale ? <Ruler p={[-20, 0, 16]} h={90} m={m} /> : null}
    <group position={[0, 0, 42]} rotation={[0, Math.PI / 2, 0]}><Track x={0} z0={-200} z1={200} m={m} /><group position={[0, 0, -14 + t * 3.5]}><TorpedoCar m={m} glow={1} /><Loco m={m} p={[0, 0, 30]} /></group></group>
    <Road m={m} from={[-300, 92]} to={[300, 92]} />
    <Road m={m} from={[-300, 152]} to={[300, 152]} />
    <Model name="truck" L={7.5} along p={[38 + t * 8, 0.14, 154.5]} ry={Math.PI / 2} />
    <Walker who="worker3" from={[92, 0.02, 160]} to={[80, 0.02, 160]} t={t - 2} /><Walker who="man1" from={[66, 0.02, 161.5]} to={[78, 0.02, 161.5]} t={t - 2} />
    <Plume p={[72, 71, -22]} t={t} seed={1} n={46} rise={46} spread={14} size={20} life={8} wind={[16, 0, -5]} color="#BDB9B3" opacity={0.5} />
    <Plume p={[43, 41, -18]} t={t + 3} seed={4} n={26} rise={22} spread={7} size={11} life={6} wind={[9, 0, -3]} color="#EDEDED" opacity={0.4} />
    <Plume p={[0, 31, 34]} t={t + 1} seed={7} n={24} rise={18} spread={10} size={14} life={6} wind={[8, 0, 2]} color="#C9A27E" opacity={0.28} />
    <Trees m={m} at={[...treeLine(82, -280, 280, 26), ...treeLine(104, -280, 280, 24), ...row(-40, 166, 190, 166, 9)]} h={10} focus={[60, 120]} near={20} />
  </>
);
const CutShot: React.FC<{ m: SM; mode: "layers" | "blast" | "melt" | "frozen"; t: number; u: number }> = ({ m, mode, t, u }) => {
  const dead = mode === "frozen" && u > 0.42;
  return (
  <>
    <Ground m={m} apron={[0, 0, 160, 120]} />
    <Hills m={m} r={1200} h={200} />
    <BlastFurnace m={m} t={t} cut frozen={dead} blast={mode === "blast"} hot={mode === "melt" ? 1.4 : mode === "frozen" ? Math.max(0.1, 1 - u * 2.2) : 1} charge={mode === "layers"} />
    {mode === "blast" ? [-1, 1].map((s) => <Arrow key={s} from={[s * (17 + 0.9 * Math.sin(t * 5)), SY + TUY, 1.2]} to={[s * (10.6 + 0.9 * Math.sin(t * 5)), SY + TUY, 1.2]} r={0.55} />) : null}
    {mode === "blast" ? [-1, 1].map((s) => <Sparks key={`j${s}`} p={[s * (prof(TUY) - 0.3), SY + TUY, 0.8]} dir={[-s, 0.14, 0]} t={t} n={300} speed={9} spread={0.3} life={0.6} size={0.2} seed={80 + s} color="#FFE2B0" />) : null}
    {mode === "frozen" && u > 0.6 ? <Cross p={[0, SY + 9.6, 3]} h={6 * Math.min(1, (u - 0.6) * 8)} /> : null}
  </>
  );
};
const CastShot: React.FC<{ m: SM; mode: "drill" | "tap" | "pour"; t: number; u: number }> = ({ m, mode, t, u }) => {
  const tap = mode === "drill" ? 0 : 1, tz = prof(TAPY) + 0.75;
  return (
    <>
      <Ground m={m} apron={[0, 30, 160, 110]} />
      <Hills m={m} r={1200} h={200} />
      <BlastFurnace m={m} t={t} stoves={mode === "pour"} />
      <CastHouse m={m} t={t} tap={tap} drill={mode === "drill" ? u : 0} />
      <group position={[0, 0, CH.hole]} rotation={[0, Math.PI / 2, 0]}><Track x={0} z0={-200} z1={200} m={m} />{mode === "pour" ? <TorpedoCar m={m} glow={1} /> : null}</group>
      {mode !== "pour" ? <>
        <Person who="worker1" p={mode === "tap" ? [-6.4, FLOOR, tz + 7] : [-3.0, FLOOR, tz + 2.6]} ry={1.2} />
        <Walker who="worker3" from={mode === "tap" ? [-7.6, FLOOR, tz + 18] : [-2.9, FLOOR, tz + 14]} to={mode === "tap" ? [-7.6, FLOOR, tz + 9] : [-2.9, FLOOR, tz + 6]} t={t - 2} />
        <Plume p={[0, FLOOR + 1.4, tz + (mode === "tap" ? 8 : 1.2)]} t={t} n={26} rise={mode === "tap" ? 8 : 3.5} spread={mode === "tap" ? 4 : 1.6} size={mode === "tap" ? 2.0 : 1.4} life={3} wind={[0.5, 0, 1]} color={mode === "tap" ? "#DDB98E" : "#A9A29A"} opacity={mode === "tap" ? 0.12 : 0.18} seed={4} />
      </> : null}
      {mode === "drill" ? <Sparks p={[0, SY + TAPY, tz + 0.5]} dir={[0, 0.5, 1]} t={t} n={260} speed={4} spread={0.9} life={0.5} size={0.07} seed={51} /> : null}
      {mode === "tap" ? <>
        <Sparks p={[0, SY + TAPY, tz + 0.4]} dir={[0, 0.7, 1]} t={t} n={520} speed={6} spread={0.9} life={0.9} size={0.09} seed={52} />
        <Sparks p={[0, FLOOR + 1, tz + 4.4]} dir={[0, 1, 0.2]} t={t} n={380} speed={4} spread={1.2} life={0.8} size={0.08} seed={53} />
      </> : null}
      {mode === "pour" ? <>
        <Stream pts={[[0, FLOOR + 0.9, CH.hole - 1.4], [0, FLOOR + 0.2, CH.hole - 0.5], [0, 7.6, CH.hole - 0.1]]} r={0.46} m={m.molten} t={t} />
        <Sparks p={[0, 7.4, CH.hole]} dir={[0, 1, 0]} t={t} n={700} speed={5} spread={1.1} life={1.0} size={0.1} seed={54} />
        <pointLight position={[0, 9, CH.hole + 2]} color="#FF8A2A" intensity={1500} distance={45} decay={2} />
        <Plume p={[0, 8, CH.hole]} t={t} n={22} rise={5} spread={2.2} size={2.0} life={2.6} wind={[1.0, 0, 0.4]} color="#CFA57C" opacity={0.2} seed={6} />
        <Trees m={m} at={row(-60, 76, 60, 76, 10)} h={9} />
      </> : null}
    </>
  );
};
const TorpedoShot: React.FC<{ m: SM; t: number }> = ({ m, t }) => (
  <>
    <Ground m={m} />
    <Hills m={m} r={1200} h={200} />
    <Skyline m={m} z={-240} span={900} />
    <BlastFurnace m={m} p={[-70, 0, -150]} /><CastHouse m={m} t={t} tap={0.6} p={[-70, 0, -150]} />
    <group rotation={[0, Math.PI / 2, 0]}>
      <Track x={0} z0={-400} z1={400} m={m} /><Track x={7} z0={-400} z1={400} m={m} />
      <group position={[0, 0, t * 4 - 4]}><TorpedoCar m={m} glow={1} /><Loco m={m} p={[0, 0, 30]} /><TorpedoCar m={m} glow={1} p={[0, 0, -34]} /></group>
    </group>
    <Trees m={m} at={[...treeLine(-24, -200, 200, 22), ...treeLine(-46, -220, 220, 18)]} h={10} />
    <PipeRack p={[0, 0, -34]} len={300} m={m} />
    <Plume p={[2, 71, -172]} t={t} seed={1} n={46} rise={46} spread={14} size={20} life={8} wind={[16, 0, -5]} color="#BDB9B3" opacity={0.5} />
    <Plume p={[-27, 41, -168]} t={t + 3} seed={4} n={26} rise={22} spread={7} size={11} life={6} wind={[9, 0, -3]} color="#EDEDED" opacity={0.4} />
  </>
);
const IronShot: React.FC<{ m: SM; t: number; u: number; steel?: boolean; press?: boolean }> = ({ m, t, u, steel, press }) => (
  <>
    <Ground m={m} />
    <Hall m={m} w={40} d={36} h={14} p={[0, 0, -4]} lamps={2} />
    <BendRig m={m} kind={steel ? "steel" : "iron"} p={[0, 0.2, 0]} t={t} press={press ? u : undefined} />
    <Ladle m={m} p={[-12, 0.2, -10]} fill={0.85} t={t} h={5} />
    <Person who="worker2" p={[-3.3, 0.2, 1.3]} ry={1.1} />
  </>
);
const ConverterShot: React.FC<{ m: SM; mode: "charge" | "blow"; t: number; u: number }> = ({ m, mode, t, u }) => {
  const charge = mode === "charge", tip = charge ? -0.75 * Math.min(1, u * 2.2) : 0, flow = charge && u > 0.3;
  return (
    <>
      <Ground m={m} />
      <Hall m={m} w={56} d={48} h={34} p={[0, 0, -2]} lamps={3} />
      {charge ? <>
        <EOTCrane m={m} span={50} h={27} x={-6.2} drop={4.2} />
        {[-1, 1].map((k) => <Beam key={k} a={[-6.2, 22.7, k * 0.2]} b={[-6.2, 18.3, k * 3.3]} w={0.2} m={m.darkSteel} />)}
        <group position={[-6.2, 18.2, 0]} rotation={[0, 0, tip]}><Model name="ladle" force h={8.4} p={[0, -4.2, 0]} fallback={<Ladle m={m} p={[0, -4.2, 0]} fill={0.7} t={t} h={5.5} />} /></group>
        {flow ? <>
          <Stream pts={[[-3.3, 19.0, 0], [-2.2, 17.6, 0], [-0.9, 14.2, 0], [-0.2, 9.6, 0]]} r={0.3} m={m.molten} t={t} />
          <Sparks p={[0, 9.8, 0]} dir={[0, 1, 0]} t={t} n={420} speed={6} spread={1.0} life={1.0} size={0.13} seed={71} />
          <pointLight position={[-2, 15, 3]} color="#FF8A2A" intensity={1600} distance={50} decay={2} />
        </> : null}
      </> : <>
        <EOTCrane m={m} span={50} h={27} x={-17} drop={7.6} />
        <Model name="ladle" force h={9} p={[-17, 9.6, 0]} fallback={<Ladle m={m} p={[-17, 11.5, 0]} fill={0.7} t={t} h={5.5} />} />
      </>}
      <Converter m={m} t={t} lance={charge ? 0 : Math.min(1, u * 3)} blow={charge ? 0 : Math.min(1, Math.max(0, (u - 0.2) * 4))} />
      <B s={[18, 0.5, 8]} p={[14, 5.2, -4]} m={m.plate} uv={3} />
      {[6, 22].map((x) => <B key={x} s={[0.5, 5.2, 0.5]} p={[x, 2.6, -1]} m={m.rustDark} />)}
      <Person who="worker3" p={[13, 5.45, -2]} ry={-1.2} /><Walker who="man1" from={[15, 0.02, 9]} to={[9, 0.02, 6.5]} t={t - 2} />
      <Plume p={[0, 10.6, 0]} t={t} n={32} rise={9} spread={3.6} size={5.2} life={2.6} wind={[0, 0, 0]} color="#B5714A" opacity={charge ? (flow ? 0.3 : 0) : 0.44 * Math.min(1, Math.max(0, (u - 0.2) * 4))} seed={3} />
    </>
  );
};
const CasterShot: React.FC<{ m: SM; t: number }> = ({ m, t }) => (
  <>
    <Ground m={m} />
    <Hall m={m} w={50} d={70} h={30} p={[0, 0, 12]} lamps={3} />
    <Caster m={m} t={t} />
    <Person who="worker2" p={[5, 10.85, -2]} ry={-1.2} />
  </>
);
const MillShot: React.FC<{ m: SM; t: number }> = ({ m, t }) => (
  <>
    <Ground m={m} />
    <Hall m={m} w={34} d={90} h={15} p={[0, 0, 20]} lamps={4} />
    <RollingLine m={m} t={t} n={6} p={[0, 0.2, 0]} />
    <Person who="worker1" p={[-6, 0.2, 10]} ry={1.4} />{t < 6 ? <Walker who="worker3" from={[4.8, 0.2, 2.5]} to={[4.8, 0.2, 12]} t={t - 2} /> : null}
  </>
);
const ProductsShot: React.FC<{ m: SM; t: number }> = ({ m, t }) => (
  <>
    <Ground m={m} apron={[0, 0, 120, 80]} />
    <Hills m={m} r={900} h={180} />
    <Shed p={[0, 0, -46]} w={90} h={18} d={40} m={m} />
    {Array.from({ length: 8 }, (_, i) => <RebarBundle key={i} m={m} p={[-4.2 + (i % 4) * 0.9, 0.3 + Math.floor(i / 4) * 0.75, 0]} />)}
    {[[2.2, 0.15, 1.5], [4.2, 0.15, 1.5], [6.2, 0.15, 1.5], [3.2, 0.15, -0.6], [5.2, 0.15, -0.6]].map((p, i) => <Coil key={i} m={m} p={p as P3} />)}
    <Person who="worker2" p={[-6.4, 0.15, 3]} ry={0.9} />
    <group position={[6.2 - t * 1.5, 0.17, -4.8]} rotation={[0, -Math.PI / 2, 0]}><Model name="forklift" L={3.3} along /><group position={[0, 0.75, 1.75]} rotation={[0, Math.PI / 2, 0]}><Coil m={m} p={[0, 0, 0]} r={0.8} /></group></group>
    <Walker who="worker3" from={[-4.6, 0.17, -2.4]} to={[2.2, 0.17, -2.4]} t={t - 2} />
    <Trees m={m} at={row(-60, -22, 60, -22, 9)} h={8} />
  </>
);
// the main gate: concrete pylons and a deep lintel carrying the blue name board, security cabins and boom barriers,
// a planted median, the plant's skyline far down the road. `protest`: the relay hunger-strike camp on the roadside -
// a shamiana with the banner, men sitting on the mat, red flags, workers standing by.
const CAMP: P3 = [-9, 0, 16];
const GateShot: React.FC<{ m: SM; t: number; mode?: "sale" | "protest" | "paper" }> = ({ m, t, mode }) => {
  const lift = mode === "sale" ? smooth((t - 2.2) / 1.3) : 0;   // "paper": the same gate later, barrier down, nobody leaving
  return (
  <>
    <Ground m={m} grass />
    <Hills m={m} r={900} h={200} />
    <Skyline m={m} z={-330} span={520} />
    <Road m={m} from={[-4.2, -400]} to={[-4.2, 200]} w={7} /><Road m={m} from={[4.2, -400]} to={[4.2, 200]} w={7} />
    <B s={[1.2, 0.35, 600]} p={[0, 0.17, -100]} m={m.concrete} uv={3} />
    <B s={[0.9, 0.2, 600]} p={[0, 0.4, -100]} m={m.grass} uv={3} shadow={false} />
    {/* pylons, lintel, name board */}
    {[-10.6, 10.6].map((x) => <group key={x}><B s={[2.6, 10.4, 2.6]} p={[x, 5.2, -12]} m={m.concrete} uv={3} /><B s={[3.0, 0.5, 3.0]} p={[x, 0.25, -12]} m={m.rock} uv={3} /><B s={[2.7, 0.35, 2.7]} p={[x, 6.6, -12]} m={m.orange} /></group>)}
    <B s={[1.0, 9.0, 1.0]} p={[0, 4.5, -12]} m={m.concrete} uv={3} />
    <B s={[23.8, 3.0, 2.8]} p={[0, 10.4, -12]} m={m.concrete} uv={3} />
    <B s={[24.4, 0.4, 3.3]} p={[0, 12.1, -12]} m={m.orange} />
    <B s={[19.6, 2.1, 0.2]} p={[0, 10.4, -10.5]} m={m.navy} shadow={false} />
    <Sign text="VISAKHAPATNAM STEEL PLANT" p={[0, 10.1, -10.38]} h={1.15} />
    <Sign text="RASHTRIYA ISPAT NIGAM LIMITED" p={[0, 11.05, -10.38]} h={0.5} color="#C9D6EA" weight={600} />
    {/* security cabins and boom barriers */}
    {[-1, 1].map((k) => <group key={k} position={[k * 8.2, 0, -7.5]}>
      <B s={[2.2, 2.7, 2.6]} p={[0, 1.35, 0]} m={m.white} uv={3} /><B s={[2.5, 0.2, 2.9]} p={[0, 2.8, 0]} m={m.navy} />
      <B s={[2.24, 0.9, 1.6]} p={[0, 1.75, 0.2]} m={m.glass} shadow={false} />
      <Cyl r={0.12} h={1.1} p={[-k * 1.5, 0.55, 2.2]} m={m.yellow} seg={12} />
      <group position={[-k * 1.5, 1.05, 2.2]} rotation={[0, 0, k * 0.04 - (k === 1 ? lift * 1.5 : 0)]}>{[0, 1, 2, 3, 4].map((i) => <B key={i} s={[1.1, 0.14, 0.1]} p={[-k * (0.55 + i * 1.1), 0, 0]} m={i % 2 ? m.white : m.red} shadow={false} />)}</group>
    </group>)}
    <Trees m={m} at={[...row(-17, -220, -17, 44, 22), ...row(17, -220, 17, 44, 22), ...row(-31, -180, -33, 30, 12), ...row(31, -180, 33, 30, 12)]} h={11} seed={2} focus={mode === "protest" ? [-12, 10] : [0, -30]} near={mode === "protest" ? 12 : 26} />
    {[-13.5, 13.5].map((x) => [8, -40, -90].map((z) => <LampMast key={`${x}${z}`} p={[x, 0, z]} m={m} h={9} />))}
    <Person who="man2" p={[8.6, 0.02, -4.6]} ry={-0.6} /><Person who="worker2" p={[-8.4, 0.02, -4.8]} ry={0.5} />
    {mode === "sale" ? <Model name="truck" L={7.5} along p={[4.2, 0.14, -44 + t * 6]} /> : null}
    {mode === "protest" ? <Walker who="man4" from={[-14.2, 0.02, 25]} to={[-11.2, 0.02, 20.6]} t={t - 2} /> : <><Walker who="worker3" from={[-6.2, 0.14, 16]} to={[-6.2, 0.14, 2]} t={t - 2} /><Walker who="man1" from={[-5.0, 0.14, -2]} to={[-5.0, 0.14, 14]} t={t - 2} delay={0.6} /></>}
    <Plume p={[-70, 62, -330]} t={t} n={30} rise={40} spread={14} size={22} life={9} wind={[14, 0, 0]} color="#C4C0BA" opacity={0.45} seed={2} />
    <Plume p={[95, 70, -330]} t={t + 4} n={30} rise={40} spread={14} size={22} life={9} wind={[14, 0, 0]} color="#D9D6D0" opacity={0.4} seed={3} />
    {mode === "protest" ? <group position={CAMP}>
      {/* the shamiana: cloth roof with a scalloped valance on six poles, the mat, the banner across the back */}
      <mesh position={[0, 3.25, 0]} rotation={[0, Math.PI / 4, 0]} material={m.cloth} castShadow><coneGeometry args={[4.5, 1.1, 4, 1]} /></mesh>
      {[-3.3, 3.3].map((x) => [-3.1, 3.1].map((z) => <Cyl key={`${x}${z}`} r={0.05} h={2.75} p={[x, 1.37, z]} m={m.steel} seg={8} />))}
      {[-1, 1].map((k) => <B key={k} s={[6.4, 0.4, 0.03]} p={[0, 2.55, k * 3.15]} m={m.flag} shadow={false} />)}
      {[-1, 1].map((k) => <B key={k} s={[0.03, 0.4, 6.4]} p={[k * 3.15, 2.55, 0]} m={m.flag} shadow={false} />)}
      <B s={[6.0, 0.08, 6.0]} p={[0, 0.06, 0]} m={m.mat} uv={2} />
      <B s={[5.6, 1.25, 0.04]} p={[0, 1.75, -3.0]} m={m.white} shadow={false} />
      <Sign text="VISAKHA UKKU — ANDHRULA HAKKU" p={[0, 1.95, -2.96]} h={0.37} color="#B8231A" />
      <Sign text="RELAY HUNGER STRIKE" p={[0, 1.45, -2.96]} h={0.3} color="#1E3A6E" weight={700} />
      {/* the men on the mat, the people standing by, the flags */}
      <Person who="sitter1" p={[-1.7, 0.1, 1.2]} ry={0.25} /><Person who="sitter1" p={[1.5, 0.1, 1.0]} ry={-0.3} tint="#9FB4CC" /><Person who="sitter2" p={[-0.1, 0.1, 1.5]} ry={0} /><Person who="sitter2" p={[2.3, 0.1, -0.7]} ry={-0.4} tint="#D9C9A8" /><Person who="sitter1" p={[-2.3, 0.1, -0.6]} ry={0.5} tint="#C8B48E" />
      <Person who="worker4" p={[-0.9, 0.1, -1.5]} ry={0.1} /><Person who="worker2" p={[0.7, 0.1, -1.7]} ry={-0.15} />
      <Person who="man2" p={[-3.9, 0.02, 2.6]} ry={0.6} /><Person who="worker1" p={[3.9, 0.02, 2.8]} ry={-0.6} /><Person who="man1" p={[4.3, 0.02, 0.9]} ry={-0.9} />
      <pointLight position={[0, 2.5, 1.5]} color="#FFF0DC" intensity={60} distance={9} decay={2} />
      <WavingFlag mat={m.flag} pole={m.steel} t={t} p={[-3.2, 0, 3.3]} ry={0.3} /><WavingFlag mat={m.flag} pole={m.steel} t={t} phase={1.7} p={[3.2, 0, 3.3]} ry={-0.2} /><WavingFlag mat={m.flag} pole={m.steel} t={t} phase={3.1} p={[-4.6, 0, 2.6]} ry={0.6} h={3.6} /><WavingFlag mat={m.flag} pole={m.steel} t={t} phase={4.4} p={[5.3, 0, 3.4]} ry={-0.5} h={3.8} />
    </group> : null}
  </>
  );
};

export const SteelScene: React.FC<{ a: SA; site: RealA | null; shot: Exclude<Shot, { kind: "map" }> }> = ({ a, site, shot }) => {
  const m = useMemo(() => makeMats(a), [a]);
  const t = shot.t ?? 2, u = shot.u ?? 0.6, cam = shot.cam, k = shot.kind;
  if (k === "real") return site ? <><Day a={a} at={cam} span={9000} fog={[20000, 70000]} dir={[-0.4, 0.75, 0.5]} /><SiteAerial a={site} /><Rig cam={cam} near={20} far={80000} /></> : null;
  const body =
    k === "yard" ? <Yard m={m} lit={shot.lit} t={t} dim={shot.dim ?? 1} focus={shot.focus} />
    : k === "train" ? <TrainShot m={m} t={t} />
    : k === "port" ? <PortShot m={m} t={t} />
    : k === "coke" ? <CokeShot m={m} t={t} u={u} />
    : k === "furnace" ? <FurnaceShot m={m} t={t} scale={shot.scale} />
    : k === "cut" ? <CutShot m={m} mode={shot.mode} t={t} u={u} />
    : k === "cast" ? <CastShot m={m} mode={shot.mode} t={t} u={u} />
    : k === "torpedo" ? <TorpedoShot m={m} t={t} />
    : k === "iron" ? <IronShot m={m} t={t} u={u} steel={shot.steel} press={shot.press} />
    : k === "converter" ? <ConverterShot m={m} mode={shot.mode} t={t} u={u} />
    : k === "caster" ? <CasterShot m={m} t={t} />
    : k === "mill" ? <MillShot m={m} t={t} />
    : k === "products" ? <ProductsShot m={m} t={t} />
    : <GateShot m={m} t={t} mode={shot.mode} />;
  const big = k === "yard" || k === "port" || k === "furnace" || k === "train" || k === "torpedo";
  const inside = k === "iron" || k === "converter" || k === "caster" || k === "mill" || (k === "cast" && shot.mode !== "pour");
  return (
    <>
      <Day a={a} at={cam} sky={shot.dim ?? 1} span={big ? 320 : 90} sunK={(inside ? 0.5 : 1) * (shot.dim ?? 1)} exposure={(inside ? 1.15 : 1) * (0.55 + 0.45 * (shot.dim ?? 1))} fog={big ? [500, 3200] : [300, 2400]} dir={k === "port" ? [0.62, 0.5, -0.6] : undefined} />
      {body}
      <Rig cam={cam} near={0.3} far={9000} />
    </>
  );
};
export const SteelMapScene: React.FC<{ which: "intro" | "ore" | "coal" | "cost"; u: number; t: number }> = ({ which, u, t }) =>
  which === "intro" ? <SteelMapIntro u={u} t={t} /> : which === "ore" ? <SteelMapOre u={u} t={t} /> : which === "coal" ? <SteelGlobeCoal u={u} t={t} /> : <SteelMapCost u={u} t={t} />;

// ---------- overlay tags ----------
const FONT = "Inter, Geist, sans-serif";
const pop = (g: Tg, s: number | undefined) => s === undefined ? 1 : Math.min(1, Math.max(0, (s - (g.in ?? 0.25)) / 0.22)) * (g.out === undefined ? 1 : 1 - Math.min(1, Math.max(0, (s - g.out) / 0.2)));
export const Tags: React.FC<{ cam: number[]; tags: Tg[]; site: RealA | null; w: number; h: number; k?: number; s?: number; label?: boolean }> = ({ cam, tags, site, w, h, k = 1, s, label = true }) => {
  const c = useMemo(() => new THREE.PerspectiveCamera(), []);
  c.fov = cam[6]; c.aspect = w / h; c.near = 0.3; c.far = 90000; c.position.set(cam[0], cam[1], cam[2]); c.lookAt(cam[3], cam[4], cam[5]); c.updateProjectionMatrix(); c.updateMatrixWorld(true);
  const pt = (at: Tg["at"]): P3 | null => typeof at !== "string" ? at : !site ? null : sitePoint(site, at === "plant" ? PLANT_LL : at === "port" ? PORT_LL : at === "sea" ? SEA_LL : CITY_LL, at === "plant" ? 60 : 0);
  // where each tag goes: its 3D point on screen plus its offset, then kept inside the frame, below the top label and
  // out of the caption band (the leader still runs to the real point)
  const placed = tags.map((g) => {
    const p = pt(g.at); if (!p) return null;
    const v = new THREE.Vector3(...p).project(c), x0 = (v.x * 0.5 + 0.5) * w, y0 = (-v.y * 0.5 + 0.5) * h, kind = g.k ?? "tag", size = g.size ?? 120;
    const hw = kind === "tag" ? (g.t.length * 22 + 46) / 2 : kind === "big" ? (g.t.length * size * 0.57) / 2 : (g.t.length * 21) / 2, hh = kind === "tag" ? 31 : kind === "big" ? size * 0.6 : 26;
    let x = x0 + (g.dx ?? 0), y = y0 + (g.dy ?? (kind === "tag" ? -140 : 0));
    x = hw * 2 > w - 44 ? w / 2 : Math.min(w - hw - 22, Math.max(hw + 22, x));
    y = Math.max((label ? 336 : 130) + hh, y);
    if (y + hh > 1146 && y - hh < 1356) y = y0 < 1250 ? 1146 - hh - 6 : 1356 + hh + 6;
    return { g, x0, y0, x, y, kind, hh, hw };
  });
  // two tags never sit on each other: a later one that would overlap an earlier one drops below it
  placed.forEach((q, i) => {
    if (!q) return;
    for (let n = 0; n < 4; n++) {
      const hit = placed.slice(0, i).find((o) => o && Math.abs(o.x - q.x) < o.hw + q.hw + 10 && Math.abs(o.y - q.y) < o.hh + q.hh + 8);
      if (!hit) break;
      q.y = hit.y + hit.hh + q.hh + 12;
      if (q.y + q.hh > 1146 && q.y - q.hh < 1356) q.y = 1356 + q.hh + 6;
    }
  });
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: k }}>
      <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
        {placed.map((q, i) => q && q.kind === "tag" ? <g key={i} opacity={pop(q.g, s)}><line x1={q.x0} y1={q.y0} x2={q.x} y2={q.y + (q.y < q.y0 ? q.hh : -q.hh)} stroke="#fff" strokeWidth={3} opacity={0.95} /><circle cx={q.x0} cy={q.y0} r={7} fill="#fff" /></g> : null)}
      </svg>
      {placed.map((q, i) => {
        if (!q) return null;
        const { g, x, y, kind } = q, o = pop(g, s), base: React.CSSProperties = { position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${0.82 + 0.18 * o})`, opacity: o, whiteSpace: "nowrap", fontFamily: FONT };
        return kind === "tag" ? <div key={i} style={{ ...base, background: "#FF2A1F", color: "#fff", fontWeight: 700, fontSize: 40, padding: "10px 22px", borderRadius: 10, boxShadow: "0 6px 20px rgba(0,0,0,0.35)" }}>{g.t}</div>
          : kind === "big" ? <div key={i} style={{ ...base, color: "#FF2A1F", fontWeight: 900, fontSize: g.size ?? 120, letterSpacing: -2, textShadow: "5px 6px 0 #2A0500, 0 10px 30px rgba(0,0,0,0.45)" }}>{g.t}</div>
          : <div key={i} style={{ ...base, color: "#fff", fontWeight: 700, fontSize: 40, textShadow: "0 3px 14px rgba(0,0,0,0.7)" }}>{g.t}</div>;
      })}
    </AbsoluteFill>
  );
};

export const SteelFrames: React.FC = () => {
  const f = useCurrentFrame(), { width, height } = useVideoConfig();
  const only = (getInputProps() as { only?: number[] }).only;
  const k = Math.min(only ? only[Math.min(f, only.length - 1)] : f, F.length - 1), { shot, label, cap } = F[k];
  const { a, h } = useSteelAssets();
  const site = useSite();
  if (shot.kind === "map") return <AbsoluteFill><SteelMapScene which={shot.which} u={0.8} t={2} />{cap ? <Caption s={1} a={0} b={9}>{cap}</Caption> : null}<Ready h={h} /></AbsoluteFill>;
  const cam = shot.cam, focus = Math.hypot(cam[0] - cam[3], cam[1] - cam[4], cam[2] - cam[5]);
  return (
    <AbsoluteFill style={{ background: "#B9B3AC" }}>
      {a ? (
        <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} style={{ position: "absolute", inset: 0 }}>
          <SteelScene a={a} site={site} shot={shot} />
          <Output focus={focus} blur={cam[7]} ao={shot.kind !== "real"} />
          <Ready h={h} />
        </ThreeCanvas>
      ) : null}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 58%, rgba(8,10,14,0.3) 100%)", pointerEvents: "none" }} />
      {shot.tags ? <Tags cam={cam} tags={shot.tags} site={site} w={width} h={height} /> : null}
      {label ? <Label s={1} a={0} b={9} text={label} /> : null}
      {cap ? <Caption s={1} a={0} b={9}>{cap}</Caption> : null}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 70, textAlign: "center", fontFamily: FONT, fontWeight: 600, fontSize: 26, color: "rgba(255,255,255,0.75)" }}>kathavitu</div>
    </AbsoluteFill>
  );
};
