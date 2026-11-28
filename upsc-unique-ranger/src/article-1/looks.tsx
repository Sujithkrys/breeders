// Article 1: every frame of the look sheet, in film order. Each look = one still composition (id "A1-<id>").
// Captions follow films/article-1/v1-shotlist.md; <O> = the sky-blue key phrase.
import React from "react";
import { MapShot, MapShotSpec } from "../kit/MapShot";
import { USShot } from "../kit/USShot";
import { HallShot } from "../kit/HallShot";
import { CENTRE, DAIS_H, DAIS_Z, deskLayout } from "../kit/hall";
import { brassTex } from "../kit/props";
import { DocShot, DocSpec } from "../kit/DocShot";
import { A1Tally } from "./Tally";
import * as THREE from "three";
import { Caption, Label, O, PageMark, Scrim, Tag } from "../kit/ui";

export type LookDef = { id: string; line: string; label?: string; tag?: string; cap: React.ReactNode; render: () => React.ReactNode; scrim?: boolean };

const INDIA_OUTLINE = { color: "#FFFFFF", width: 1.5, glow: true };
const BORDERS = { color: "#FFFFFF", width: 1.1, opacity: 0.55 };

// ---- map specs
// World position of a lon/lat on the map (same projection as scripts/india-map-data.py).
const COS = Math.cos((22 * Math.PI) / 180);
export const W = (lon: number, lat: number): [number, number] => [(lon - 62) * COS - (38 * COS) / 2, -(lat - 2) + 19];
/** Camera looking at lon/lat from an offset [dx, height, dz] (world units). */
const camAt = (lon: number, lat: number, off: [number, number, number], fov = 30, lookY = 0) => {
  const [x, z] = W(lon, lat);
  return { pos: [x + off[0], off[1], z + off[2]] as [number, number, number], look: [x, lookY, z] as [number, number, number], fov };
};
const HI = "#5CC8FF";

export const MAP: Record<string, MapShotSpec> = {
  // L1: the hero: India from over the Indian Ocean, Himalaya on the horizon
  "hook-map": { cam: camAt(79.5, 20, [2, 26, 45]), look: { dimOthers: 0.8 }, outline: INDIA_OUTLINE, fog: [48, 90], clouds: 0.35 },
  // L5: Andhra Pradesh lit, oblique from the Bay of Bengal
  "ap-dot": {
    cam: camAt(79.6, 16.4, [5, 13, 13], 30), look: { dimOthers: 0.85, tint: { "Andhra Pradesh": HI }, tintAmount: 0.08 },
    outline: { color: "#FFFFFF", width: 1.2 }, borders: { ...BORDERS, opacity: 0.35 }, hiBorders: { names: ["Andhra Pradesh"], color: HI, width: 2.4 },
    labels: [{ lon: 79.4, lat: 16.0, text: "Andhra Pradesh", sub: "Kala Venkata Rao · born 1900", dot: false }], fog: [22, 50], blur: 0.6,
  },
  // L10: every state and UT as a tile, seated on one stone base: one Union
  "map-base": {
    cam: camAt(80.5, 21.5, [0, 44, 47], 40), look: { dimOthers: 0 }, hideTerrain: true, bg: "#0E1116", exposure: 1.3, sunIntensity: 3.8,
    tiles: { which: "all", base: true, depth: 0.45 }, fog: [70, 150],
  },
  // L10: macro on a seam between tiles: locked flush, nothing comes apart (no state named)
  "tile-locked": {
    // every seam lit: the tiles sit locked into one base, nothing lifts out
    cam: camAt(79, 21.5, [3, 9, 11], 30, 0), look: { dimOthers: 0 }, hideTerrain: true, exposure: 1.3, sunIntensity: 3.8,
    tiles: { which: "all", base: true, depth: 0.45, seams: HI }, blur: 0.9, fog: [18, 48],
  },
  // L11 (part 2): back to the whole country, seated
  "india-whole": { cam: camAt(80, 22, [0, 54, 20], 30), look: { dimOthers: 0.85 }, outline: INDIA_OUTLINE, fog: [60, 120], clouds: 0.3 },
  // L12: the three layers of Article 1(3)
  "layer-states": {
    cam: camAt(80.5, 20.5, [13, 29, 58], 40), look: { dimOthers: 0 }, hideTerrain: true, bg: "#0E1116", exposure: 1.3, sunIntensity: 3.8,
    tiles: { which: "all", base: true, depth: 0.45, liftStates: 4.5 }, fog: [70, 150],
  },
  "layer-uts": {
    cam: camAt(80.5, 20.5, [13, 29, 58], 40), look: { dimOthers: 0 }, hideTerrain: true, bg: "#0E1116", exposure: 1.3, sunIntensity: 3.8,
    tiles: { which: "all", base: true, depth: 0.45, liftUts: 4.5, highlight: ["Andaman & Nicobar", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Jammu & Kashmir", "Ladakh", "Lakshadweep", "Puducherry"] }, fog: [70, 150],
  },
  "layer-acquired": {
    cam: camAt(80.5, 20.5, [13, 29, 58], 40), look: { dimOthers: 0 }, hideTerrain: true, bg: "#0E1116", exposure: 1.3, sunIntensity: 3.8,
    tiles: { which: "all", base: true, depth: 0.45, ghost: { pos: [W(69, 12)[0], 3.2, W(69, 12)[1]], size: [5, 4] } }, fog: [70, 150],
  },
  // L13: Goa on the west coast
  goa: {
    cam: camAt(74.0, 15.3, [7, 7.5, 6.5], 30), look: { dimOthers: 0.85, tint: { Goa: HI }, tintAmount: 0.3 },
    outline: { color: "#FFFFFF", width: 1.2 }, borders: { ...BORDERS, opacity: 0.3 }, hiBorders: { names: ["Goa"], color: HI, width: 2.6 },
    labels: [{ lon: 74.05, lat: 15.35, text: "Goa", sub: "1961" }], fog: [14, 34], blur: 0.8, step: 1,
  },
  // L14: all 36, top-down, borders on
  count: { cam: camAt(80, 22.5, [0, 60, 6], 30), look: { dimOthers: 0.85 }, outline: INDIA_OUTLINE, borders: { ...BORDERS, opacity: 0.7 }, fog: [70, 120] },
  // L15: borders as thin lines of administration
  "admin-lines": {
    cam: camAt(79, 20, [3, 22, 30], 32), look: { dimOthers: 0.85 }, outline: INDIA_OUTLINE, borders: { color: HI, width: 1.3, opacity: 0.85 }, fog: [38, 75],
  },
  // L15: one country: wide pull-out, low warm sun, borders gone
  "one-nation": {
    cam: camAt(80, 21, [0, 46, 44], 32), look: { dimOthers: 0.85 }, outline: { color: "#FFFFFF", width: 1.6, glow: true },
    sun: [-60, 18, -10], sunIntensity: 3.6, exposure: 1.1, fog: [60, 125], clouds: 0.35,
  },
};

export const mapLook = (id: string, line: string, cap: React.ReactNode, label?: string, tag?: string): LookDef => ({
  id, line, cap, label, tag, render: () => <MapShot spec={MAP[id]} />,
});

/** A brass plate lying on a surface (or standing at an angle). */
export const Plate: React.FC<{ text: string; sub?: string; position: [number, number, number]; rotation?: [number, number, number]; w?: number }> = ({ text, sub, position, rotation = [-Math.PI / 2, 0, 0], w = 0.42 }) => {
  const mat = React.useMemo(() => new THREE.MeshStandardMaterial({ map: brassTex(text, sub), metalness: 0.75, roughness: 0.38 }), [text, sub]);
  return <mesh position={position} rotation={rotation} material={mat} castShadow><boxGeometry args={[w, w * 0.2375, 0.012]} /></mesh>;
};
const DESKS = deskLayout();
const KVR = DESKS.findIndex((d) => d.row === 0 && d.i === 2); // a front-row desk, left of centre
const kvrDesk = DESKS[KVR];
const deskWorld = (dx: number, dy: number, dz: number): [number, number, number] => {
  const d = kvrDesk, c = Math.cos(d.ry), s = Math.sin(d.ry);
  return [d.x + dx * c + dz * s, dy, d.z - dx * s + dz * c];
};
export const TABLE_Z = DAIS_Z + 3.4;

export const HALL: Record<string, Parameters<typeof HallShot>[0]["spec"]> = {
  "hall-wide": {
    cam: { pos: [3.2, 6.6, 9.8], look: [0, 1.8, DAIS_Z + 1.2], fov: 52 }, people: 0.75, blur: 0.25,
  },
  "hall-desk": {
    // from beside the President's desk, over the papers, out to the House
    cam: { pos: [-1.6, DAIS_H + 1.55, DAIS_Z - 0.6], look: [0.6, 1.0, 2.5], fov: 46 }, focusAt: [0, DAIS_H + 0.9, DAIS_Z - 0.1], blur: 2.2, people: 0.8,
    extra: (m) => ({
      dais: (
        <>
          {[[-0.7, -0.2, 0.1], [-0.2, -0.3, -0.15], [0.35, -0.25, 0.2], [0.8, -0.35, -0.1]].map(([x, z, r], k) => (
            <mesh key={k} material={m.paper} position={[x, DAIS_H + 0.848 + k * 0.003, z - 0.4]} rotation={[0, r, 0]} castShadow><boxGeometry args={[0.24, 0.004, 0.34]} /></mesh>
          ))}
          <mesh material={m.book} position={[-1.0, DAIS_H + 0.9, -0.55]} castShadow><boxGeometry args={[0.24, 0.1, 0.32]} /></mesh>
          <mesh material={m.book} position={[-1.0, DAIS_H + 0.99, -0.55]} rotation={[0, 0.15, 0]} castShadow><boxGeometry args={[0.22, 0.08, 0.3]} /></mesh>
          <mesh material={m.black} position={[1.05, DAIS_H + 0.88, -0.6]} castShadow><cylinderGeometry args={[0.05, 0.06, 0.07, 16]} /></mesh>
        </>
      ),
    }),
  },
  "name-plates": {
    // the four names on brass plates, two by two on the officials' table (Kamath, 9.144.17: "Bharat, Hindustan, Hind ... Bharatvarsh")
    cam: { pos: [0.15, 2.75, TABLE_Z + 1.45], look: [0, 0.82, TABLE_Z + 0.12], fov: 44 }, focusAt: [0, 0.82, TABLE_Z + 0.12], blur: 1.2, people: 0.7,
    extra: () => ({
      table: (
        <>
          {["BHARAT", "HINDUSTAN", "HIND", "BHARATVARSH"].map((t, k) => (
            <Plate key={t} text={t} w={0.46} position={[(k % 2 ? 1 : -1) * 0.265, 0.84, -0.08 + Math.floor(k / 2) * 0.34]} rotation={[-Math.PI / 2, 0, (k % 2 ? -1 : 1) * 0.03]} />
          ))}
        </>
      ),
    }),
  },
  "seat-kvr": {
    cam: { pos: deskWorld(-0.9, 1.7, -1.2), look: deskWorld(0.05, 0.82, -0.12), fov: 40 }, focusAt: deskWorld(0, 0.82, -0.2), blur: 2.0, people: 0.75,
    extra: () => ({ desk: (i) => (i === KVR ? <Plate text="KALA VENKATA RAO" sub="MADRAS" w={0.5} position={[0, 0.835, -0.2]} rotation={[-Math.PI / 2, 0, Math.PI]} /> : null) }),
  },
  "hands": {
    // from the back rows towards the dais, members' raised hands against the light
    cam: { pos: [0.9, 2.9, CENTRE[1] + 11.2], look: [0, 1.5, DAIS_Z + 1], fov: 46 }, focusAt: [0, 1.6, CENTRE[1] + 7.2], blur: 0.8, people: 0.95, armsUp: 1, exposure: 0.95,
  },
};

// ---- hall looks (cameras in metres; the dais is north, at z = DAIS_Z)
const hallLook = (id: string, line: string, cap: React.ReactNode, spec: Parameters<typeof HallShot>[0]["spec"], label?: string, tag?: string): LookDef => ({
  id, line, cap, label, tag, render: () => <HallShot spec={spec} />,
});


// ---- document looks: every line is verbatim (research/constituent-assembly/, the Constitution text)
const CAD49 = { kind: "c" as const, text: "CONSTITUENT ASSEMBLY OF INDIA" };
const RULE = { kind: "rule" as const };
const ART1_RIGHT = [
  { kind: "b" as const, text: "1. Name and territory of the Union." },
  { kind: "p" as const, text: "(1) India, that is Bharat, shall be a Union of States.", hi: true },
  { kind: "p" as const, text: "(2) The States and the territories thereof shall be as specified in the First Schedule." },
  { kind: "p" as const, text: "(3) The territory of India shall comprise—" },
  { kind: "p" as const, text: "(a) the territories of the States;" },
  { kind: "p" as const, text: "(b) the Union territories specified in the First Schedule; and" },
  { kind: "p" as const, text: "(c) such other territories as may be acquired." },
];
const PART1_LEFT = [{ kind: "gap" as const }, { kind: "gap" as const }, { kind: "gap" as const }, { kind: "h" as const, text: "PART I" }, { kind: "gap" as const }, { kind: "c" as const, text: "THE UNION AND ITS TERRITORY" }];
const BOOK_OPEN = { open: true, pos: [0, 0, 0] as [number, number, number], rot: 0.04, left: PART1_LEFT, right: ART1_RIGHT };
const ADOPTED = (hiLast: boolean) => [
  CAD49, RULE,
  { kind: "p" as const, text: "Mr. President : The question is :" },
  { kind: "p" as const, text: "“That for clauses (1) and (2) of article 1 the following clauses be substituted :—" },
  { kind: "p" as const, text: "‘(1) India, that is, Bharat shall be a Union of States.", hi: !hiLast },
  { kind: "p" as const, text: "(2) The States and the territories thereof shall be the States and their territories for the time being specified in Parts I, II and III of the First Schedule.’ ”" },
  { kind: "p" as const, text: "The amendment was adopted.", hi: hiLast },
];
export const DOC: Record<string, DocSpec> = {
  // L7: the vote on Kamath's amendment, paras 9.144.172–174 (verbatim)
  tally: {
    sheets: [{ pos: [0, 0.03, 0], rot: 0.035, curl: 0.55, top: 170, blocks: [CAD49, RULE,
      { kind: "p", text: "Mr. President : The question is :" },
      { kind: "p", text: "“That in amendment No. 130 of List IV (Eighth Week), for the proposed clauses (1) and (2) of article 1, the following be substituted :—" },
      { kind: "p", text: "‘India or Bharat shall be a Union of Sovereign States of India or Bharat to be called U. S. S. I. or U. S. S. B. on the lines of U. S. S. R.’ ”" },
      { kind: "p", text: "The amendment was negatived." },
      { kind: "gap" },
      { kind: "p", text: "Mr. President : The question is :" },
      { kind: "p", text: "“That in amendment No. 130 of List IV (Eighth Week), for the proposed clause (1) of article 1, the following be substituted :—" },
      { kind: "p", text: "‘(1) Bharat, or, in the English language, India, shall be a Union of States.’ ”" },
      { kind: "p", text: "The Assembly divided by show of hands." },
      { kind: "v", text: "Ayes : 38", hi: true },
      { kind: "v", text: "Noes : 51", hi: true },
      { kind: "p", text: "The amendment was negatived." }] }],
    aim: { on: "sheet", u: 0.36, hiV: true }, off: [1.4, 11.5, 10.5], lookShift: [0, 0, 1.0], fov: 30, blur: 2.2,
  },
  "book-cover": { book: { open: false, pos: [0, 0, 0], rot: -0.12, cover: ["THE", "CONSTITUTION", "OF INDIA"] }, aim: { on: "world", u: 0, world: [0, 1.4, 0] }, off: [2.5, 23, 20], lookShift: [0, 0, 3.4], fov: 34, blur: 1.0 },
  "book-part1": { book: BOOK_OPEN, aim: { on: "right", u: 0.32, hiV: true }, off: [-2.5, 13, 11.5], lookShift: [-1.2, 0, 1.6], fov: 36, blur: 1.6 },
  "art1-line": { book: BOOK_OPEN, aim: { on: "right", u: 0.31, hiV: true }, off: [0.5, 6.6, 6.0], lookShift: [0, 0, -0.3], fov: 32, blur: 3 },
  "kvr-quote": {
    sheets: [{ pos: [0, 0.03, 0], rot: 0.03, blocks: [CAD49, RULE,
      { kind: "p", text: "Kala Venkata Rao : Sir, I heartily support the name Bharat which is ancient. The name Bharat is in the Rig Veda, (vide Rig 3, 4, 23.4).", hi: true },
      { kind: "p", text: "It is said there’ “Oh, Indira all this progeny of Bharata”. Also in Vayu Purana the boundaries of Bharat also are given. (Vayupuran U45-75)." }] }],
    aim: { on: "sheet", u: 0.36, hiV: true }, off: [0.8, 12, 10.5], lookShift: [0, 0, 1.1], fov: 30, blur: 2.2,
  },
  "amend-sheet": {
    sheets: [{ pos: [0, 0.03, 0], rot: -0.03, blocks: [CAD49, RULE,
      { kind: "p", text: "H. V. Kamath : I move" },
      { kind: "p", text: "“That in amendment No. 130 of List IV (Eighth Week), for the proposed clause (1) of article 1, the following be substituted :—" },
      { kind: "b", text: "‘(1) Bharat or, in the English language, India, shall be a Union of States.’ ”", hi: true }] }],
    aim: { on: "sheet", u: 0.36, hiV: true }, off: [0.8, 12, 10.5], lookShift: [0, 0, 1.1], fov: 30, blur: 2.2,
  },
  "ambedkar-sheet": { sheets: [{ pos: [0, 0.03, 0], rot: 0.02, blocks: ADOPTED(false) }], aim: { on: "sheet", u: 0.36, hiV: true }, off: [0.8, 12, 10.5], lookShift: [0, 0, 1.1], fov: 30, blur: 2.2 },
  "adopted-line": { sheets: [{ pos: [0, 0.03, 0], rot: 0.02, blocks: ADOPTED(true) }], aim: { on: "sheet", u: 0.29, hiV: true }, off: [0.5, 6.8, 6.4], lookShift: [0, 0, 0.6], fov: 30, blur: 3 },
  "quote-card": {
    sheets: [{ pos: [0, 0.03, 0], rot: -0.02, blocks: [{ kind: "c", text: "CONSTITUENT ASSEMBLY OF INDIA" }, RULE,
      { kind: "p", text: "Dr. B. R. Ambedkar : ... But I can tell you why the Drafting Committee has used it." },
      { kind: "p", text: "The Drafting Committee wanted to make it clear that though India was to be a federation, the Federation was not the result of an agreement by the States to join in a Federation and that the Federation not being the result of an agreement no State has the right to secede from it.", hi: true },
      { kind: "p", text: "The Federation is a Union because it is indestructible." }] }],
    aim: { on: "sheet", u: 0.36, hiV: true }, off: [0.8, 12.5, 11], lookShift: [0, 0, 1.2], fov: 30, blur: 2,
  },
  schedule: {
    book: { open: true, pos: [0, 0, 0], rot: -0.05, left: [{ kind: "gap" }, { kind: "gap" }, { kind: "h", text: "THE FIRST SCHEDULE", hi: true }, { kind: "c", text: "[Articles 1 and 4]" }, { kind: "gap" }, { kind: "h", text: "I. THE STATES" }], right: [{ kind: "gap" }] },
    aim: { on: "left", u: 0.5, hiV: true }, off: [1.5, 15, 13], lookShift: [0, 0, 2.2], fov: 36, blur: 1.6,
  },
  "two-words": { blocks: { words: [{ text: "FEDERATION", pos: [0, 0, -2.4], rot: 0.04 }, { text: "UNION", pos: [0.3, 0, 1.6], rot: -0.05, hi: true }] }, aim: { on: "world", u: 0, world: [0, 0.6, 0] }, off: [1.5, 9, 17], lookShift: [0, 0, 2.6], fov: 34, blur: 0.8 },
  "federation-out": { blocks: { words: [{ text: "FEDERATION", pos: [-1.6, 0, -4.2], rot: 0.5, tilt: -Math.PI / 2 }, { text: "UNION", pos: [0.3, 0, 1.6], rot: -0.05, hi: true }] }, aim: { on: "world", u: 0, world: [0, 0.6, 0] }, off: [1.5, 9, 17], lookShift: [0, 0, 2.6], fov: 34, blur: 1.4 },
};
const docLook = (id: string, line: string, cap: React.ReactNode, label?: string, tag?: string): LookDef => ({
  id, line, cap, label, tag, scrim: true, render: () => <DocShot spec={DOC[id]} />,
});

export const LOOKS: LookDef[] = [
  mapLook("hook-map", "L1", <>Mana dheshaaniki <O>rendu perlu</O></>, "Article 1"),
  docLook("book-cover", "L1", <>Rendoo <O>raajyaangam lone</O></>, "Constitution of India"),
  docLook("book-part1", "L1", <>Ekkada? <O>Modhati article</O> lone</>, "Part I"),
  docLook("art1-line", "L2", <><O>India, that is Bharat,</O> shall be a Union of States</>, "Article 1(1)"),
  hallLook("hall-wide", "L3", <>Ee <O>okka line</O> kosam</>, HALL["hall-wide"], "17–18 Sep 1949"),
  hallLook("hall-desk", "L3", <><O>Constituent Assembly</O> lo pedha debate</>, HALL["hall-desk"], "Constitution Hall", "New Delhi"),
  hallLook("name-plates", "L4", <>Bharat, Hindustan, Hind, <O>Bharatavarsha</O></>, HALL["name-plates"], "Names proposed"),
  hallLook("seat-kvr", "L5", <><O>Kala Venkata Rao</O> gaaru</>, HALL["seat-kvr"]),
  mapLook("ap-dot", "L5", <>Ippati <O>Andhra Pradesh</O> lo puttina sabhyudu</>),
  docLook("kvr-quote", "L5", <>Bharat - <O>Rugvedham lone</O> undhi</>, "18 Sep 1949", "Para 9.144.133"),
  docLook("amend-sheet", "L6", <><O>Bharat</O> ni mundhu pettamannaaru</>, "18 Sep 1949", "H. V. Kamath's amendment"),
  hallLook("hands", "L7", <>Voting - <O>show of hands</O></>, HALL["hands"], "18 Sep 1949"),
  docLook("tally", "L7", <><O>38 vs 51</O> - odipoyindhi</>, "18 Sep 1949"),
  docLook("ambedkar-sheet", "L8", <><O>Ambedkar</O> gaari maate nilichindhi</>, "18 Sep 1949", "Dr. B. R. Ambedkar's amendment"),
  docLook("adopted-line", "L8", <><O>India, that is Bharat</O></>, "Adopted"),
  docLook("two-words", "L9", <>Rendo padham - <O>Union of States</O></>),
  docLook("federation-out", "L9", <><O>Federation</O> ani endhuku raayaledhu?</>),
  docLook("quote-card", "L10", <>States <O>oppandham</O> tho erpadindhi kaadhu</>, "4 Nov 1948", "Dr. B. R. Ambedkar"),
  mapLook("map-base", "L10", <>Okate <O>base</O></>),
  mapLook("tile-locked", "L10", <>Ye state ki <O>vidipoye hakku ledhu</O></>),
  { id: "usa-1861", line: "L11", cap: <>America lo - <O>civil war</O> dhaakaa</>, label: "USA 1861", tag: "Today's state borders", render: () => <USShot /> },
  mapLook("india-whole", "L11", <>Andhuke <O>modhatlone clear</O> gaa</>),
  mapLook("layer-states", "L12", <><O>States</O></>, "Article 1(3)(a)"),
  mapLook("layer-uts", "L12", <><O>Union territories</O></>, "Article 1(3)(b)"),
  mapLook("layer-acquired", "L12", <>Inka <O>kalise bhoobhaagaalu</O></>, "Article 1(3)(c)"),
  mapLook("goa", "L13", <><O>1961</O> lo Goa</>, "Goa", "12th Amendment, 1962"),
  docLook("schedule", "L14", <>Ye state edho - <O>First Schedule</O></>, "First Schedule"),
  mapLook("count", "L14", <><O>28 states, 8 UTs</O></>, "First Schedule"),
  mapLook("admin-lines", "L15", <>Paripaalana kosam <O>raashtraalu</O></>),
  mapLook("one-nation", "L15", <>Dhesham okkate, <O>prajalu okkate</O></>),
];

export const LookFrame: React.FC<{ look: LookDef; bare?: boolean }> = ({ look, bare }) => (
  <>
    {look.render()}
    {bare ? null : (
      <>
        {look.scrim ? <Scrim /> : null}
        {look.label ? <Label text={look.label} /> : null}
        {look.tag ? <Tag text={look.tag} /> : null}
        <PageMark />
        <Caption>{look.cap}</Caption>
      </>
    )}
  </>
);
