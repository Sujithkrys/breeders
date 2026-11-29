// "Delimitation 2026 – AP, Telangana & India's political power game": 30 shots timed to the voice-over
// (films/delimitation/audio/delimitation-vo.mp3, 179.8 s); line times from a DTW alignment of the synthesised script
// against the recording (every boundary lands on a real pause; audio/line-times.md). Facts: films/delimitation/sources.md.
// Each shot: [start s, end s] from the recording, a scene (map / tiles / documents), motion, caption.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, cancelRender, continueRender, delayRender, Sequence, staticFile, useCurrentFrame } from "remotion";
import { DocShot, DocSpec } from "../kit/DocShot";
import { MapShot, MapShotSpec } from "../kit/MapShot";
import { camAt, clamp01, drop, easeOut, lerp, lerp3, move, sm } from "../kit/motion";
import { Block } from "../kit/props";
import { Caption, Grain, Label, O, PageMark, Scrim, SANS, Tag } from "../kit/ui";

export const FPS = 30;
/** Burned-in caption lines at the bottom. Off: the user asked for picture + voice only (captions ship as a separate .srt). */
export const SHOW_CAPTIONS = false;
const HI = "#5CC8FF", WARM = "#FFB35C";
const OUTLINE = { color: "#FFFFFF", width: 1.5, glow: true };
const BORDERS = { color: "#FFFFFF", width: 1.1, opacity: 0.55 };
const AP = "Andhra Pradesh", TS = "Telangana";
const NORTH = ["Uttar Pradesh", "Bihar", "Madhya Pradesh", "Rajasthan"];
const SOUTH = ["Andhra Pradesh", "Telangana", "Tamil Nadu", "Kerala"];

// ---------- constituency boundaries (AP + Telangana), loaded once ----------
type XY = [number, number];
type Pcs = { pcs: { name: string; rings: XY[][] }[] };
let pcsP: Promise<{ now: XY[][]; old: XY[][] }> | null = null;
const loadPcs = () => (pcsP ??= Promise.all([
  fetch(staticFile("geo/pcs-ap-ts.json")).then((r) => r.json() as Promise<Pcs>),
  fetch(staticFile("geo/pcs-ap-old.json")).then((r) => r.json() as Promise<Pcs>),
]).then(([n, o]) => ({ now: n.pcs.flatMap((p) => p.rings), old: o.pcs.flatMap((p) => p.rings) })));
const PcMap: React.FC<{ spec: (pcs: { now: XY[][]; old: XY[][] }) => MapShotSpec }> = ({ spec }) => {
  const [h] = useState(() => delayRender("pcs"));
  const [pcs, setPcs] = useState<{ now: XY[][]; old: XY[][] } | null>(null);
  useEffect(() => { loadPcs().then((p) => { setPcs(p); continueRender(h); }).catch((e) => cancelRender(e)); }, [h]);
  return pcs ? <MapShot spec={spec(pcs)} fast /> : null;
};

// ---------- base views ----------
const TELUGU = camAt(80.2, 16.6, [4, 15, 14], 32); // AP + Telangana
const INDIA = camAt(80, 22, [0, 54, 22], 30);
const TILES = camAt(80.5, 21.5, [0, 44, 47], 40);
const TILES_SIDE = camAt(80.5, 20.5, [13, 29, 58], 40);
const mapBase = (o: Partial<MapShotSpec>): MapShotSpec => ({ cam: INDIA, look: { dimOthers: 0.85 }, outline: OUTLINE, fog: [55, 115], ...o });
const tileBase = (o: Partial<MapShotSpec>, tiles: Partial<NonNullable<MapShotSpec["tiles"]>> = {}): MapShotSpec => ({
  cam: TILES, look: { dimOthers: 0 }, hideTerrain: true, bg: "#0E1116", exposure: 1.3, sunIntensity: 3.8, fog: [70, 150],
  ...o, tiles: { base: true, depth: 0.45, ...tiles, which: tiles.which ?? "all" },
});
const count = (a: number, b: number, k: number) => String(Math.round(lerp(a, b, k)));

// ---------- documents (verbatim) ----------
const ART82: Block[] = [
  { kind: "c", text: "THE CONSTITUTION OF INDIA" }, { kind: "rule" },
  { kind: "b", text: "82. Readjustment after each census." },
  { kind: "p", text: "Upon the completion of each census, the allocation of seats in the House of the People to the States and the division of each State into territorial constituencies shall be readjusted by such authority and in such manner as Parliament may by law determine:", hi: true },
  { kind: "p", text: "Provided that such readjustment shall not affect representation in the House of the People until the dissolution of the then existing House:" },
];
const ART82_FREEZE: Block[] = [
  { kind: "c", text: "THE CONSTITUTION OF INDIA" }, { kind: "rule" },
  { kind: "b", text: "82. Readjustment after each census." },
  { kind: "p", text: "Provided also that until the relevant figures for the first census taken after the year 2026 have been published, it shall not be necessary to readjust—", hi: true },
  { kind: "p", text: "(i) the allocation of seats in the House of the People to the States as readjusted on the basis of the 1971 census; and" },
  { kind: "p", text: "(ii) the division of each State into territorial constituencies as may be readjusted on the basis of the 2001 census," },
  { kind: "p", text: "under this article." },
];
const title = (lines: string[], sub?: string): Block[] => [
  { kind: "gap" }, { kind: "gap" }, { kind: "gap" },
  ...lines.map((t, i) => ({ kind: "h" as const, text: t, hi: i === 0 })), { kind: "gap" },
  ...(sub ? [{ kind: "c" as const, text: sub }] : []),
];
const sheet = (blocks: Block[], rot = 0.03): DocSpec["sheets"] => [{ pos: [0, 0.03, 0], rot, blocks }];
const doc = (blocks: Block[], o: Partial<DocSpec> = {}): DocSpec => ({
  sheets: sheet(blocks), aim: { on: "sheet", u: 0.36, hiV: true }, off: [0.8, 12, 10.5], lookShift: [0, 0, 1.1], fov: 30, blur: 2, ...o,
});
const titleDoc = (blocks: Block[]): DocSpec => doc(blocks, { aim: { on: "sheet", u: 0.5, hiV: true }, off: [1.5, 15, 13], lookShift: [0, 0, 2], fov: 32, blur: 1.4 });

// ---------- shots ----------
type Big = { items: { value: string; label?: string; color?: string }[]; top?: number };
type Shot = {
  id: string; t: [number, number]; cap: React.ReactNode; label?: string; tag?: string; scrim?: boolean;
  big?: (p: number) => Big | null; title?: string;
  render: (p: number, f: number) => React.ReactNode;
};
const M = (f: (p: number) => MapShotSpec) => (p: number) => <MapShot spec={f(p)} fast />;
const D = (f: (p: number) => DocSpec) => (p: number) => <DocShot spec={f(p)} fast />;

const apTsLabels = (p: number, from: [number, number], to: [number, number], k: number) => [
  { lon: 79.6, lat: 15.3, text: `Andhra Pradesh · ${count(from[0], to[0], k)}`, sub: "Lok Sabha seats", dot: false, size: 50, opacity: sm(p, 0.05, 0.3) },
  { lon: 79.0, lat: 18.0, text: `Telangana · ${count(from[1], to[1], k)}`, sub: "Lok Sabha seats", dot: false, size: 50, opacity: sm(p, 0.1, 0.35) },
];
const telugu = (p: number, o: Partial<MapShotSpec> = {}): MapShotSpec => ({
  cam: move(TELUGU, p, { orbit: 0.3, push: 0.15 }), look: { dimOthers: 0.85, tint: { [AP]: HI, [TS]: HI }, tintAmount: 0.1 },
  outline: { color: "#FFFFFF", width: 1.2 }, borders: { ...BORDERS, opacity: 0.35 }, hiBorders: { names: [AP, TS], color: HI, width: 2.4 }, fog: [22, 55], blur: 0.5, ...o,
});

export const SHOTS: Shot[] = [
  // HOOK
  { id: "hook", t: [0.0, 2.9], cap: <>Oka <O>interesting</O> question!</>, label: "Delimitation 2026",
    render: M((p) => ({ ...mapBase({ cam: { ...camAt(79.5, 20, [2, 26, 45]), pos: lerp3([-2, 48, 63], camAt(79.5, 20, [2, 26, 45]).pos, easeOut(p)) }, fog: [48, 90], clouds: 0.35 }), outline: { ...OUTLINE, opacity: sm(p, 0.2, 0.8) } })) },
  { id: "now", t: [2.9, 11.92], cap: <>AP ki <O>25</O>, Telangana ki <O>17</O> Lok Sabha seats</>,
    render: M((p) => telugu(p, { labels: apTsLabels(p, [25, 17], [25, 17], 0), hiBorders: { names: [AP, TS], color: HI, width: 2.4, opacity: sm(p, 0, 0.3) } })) },
  { id: "then", t: [11.92, 17.64], cap: <>Mari <O>38, 26</O> ga maarithe?</>,
    render: M((p) => telugu(p, { labels: apTsLabels(1, [25, 17], [38, 26], sm(p, 0.15, 0.75)) })) },
  { id: "balance", t: [17.64, 20.56], cap: <>Political <O>power balance</O> ela maaruthundi?</>,
    render: M((p) => mapBase({ cam: move(INDIA, p, { push: -0.25, orbit: 0.2 }), borders: { ...BORDERS, opacity: 0.6 } })) },
  { id: "title", t: [20.56, 24.42], cap: <>Biggest process… <O>DELIMITATION</O></>, title: "DELIMITATION",
    render: M((p) => mapBase({ cam: move(INDIA, p, { orbit: 0.25 }), borders: { color: HI, width: 1.3, opacity: 0.85 * sm(p, 0, 0.5) } })) },
  // WHAT IS IT
  { id: "art82", t: [24.42, 28.58], cap: <>Asalu <O>delimitation</O> ante enti?</>, label: "Article 82", scrim: true,
    render: D((p) => ({ ...doc(ART82), marker: { sheet: 0, progress: sm(p, 0.15, 0.95) } })) },
  { id: "pc-old", t: [28.58, 35.3], cap: <>Constituency <O>boundaries redraw</O> cheyadam</>, label: "Before 2008",
    render: (p) => <PcMap spec={(pc) => telugu(p, { hiBorders: undefined, borders: undefined, lines: [
      { rings: pc.old, color: WARM, width: 1.3, opacity: 0.9 * (1 - sm(p, 0.6, 1)), glow: true },
      { rings: pc.now, color: HI, width: 1.3, opacity: sm(p, 0.65, 1), glow: true },
    ] })} /> },
  { id: "pc-new", t: [35.3, 42.28], cap: <>State ki <O>enni seats</O> ani decide cheyadam</>, label: "After 2008 delimitation",
    render: (p) => <PcMap spec={(pc) => telugu(1 - p, { hiBorders: undefined, borders: undefined, lines: [{ rings: pc.now, color: HI, width: 1.3, opacity: 1, glow: true }] })} /> },
  { id: "commissions", t: [42.28, 53.32], cap: <><O>4</O> Delimitation Commissions</>, label: "Delimitation Commissions",
    render: D((p) => ({ blocks: { words: ["1952", "1963", "1973", "2002"].map((y, k) => ({ text: y, pos: [(k % 2 ? 1.75 : -1.75), 0, (k < 2 ? -1.6 : 1.6)] as [number, number, number], rot: (k % 2 ? -1 : 1) * 0.05, hi: k === 3, lift: 7 * drop((p - 0.05 - k * 0.15) / 0.35) })) },
      aim: { on: "world", u: 0, world: [0, 0.6, 0] }, off: move({ pos: [1.5, 12, 19], look: [0, 0, 0], fov: 34 }, p, { orbit: 0.3 }).pos, lookShift: [0, 0, 2.6], fov: 36, blur: 0.8 })) },
  // FREEZE
  { id: "amend42", t: [53.32, 57.15], cap: <>1976 - <O>42nd Amendment</O></>, label: "1976", scrim: true,
    render: D((p) => ({ ...titleDoc(title(["THE CONSTITUTION", "(FORTY-SECOND AMENDMENT)", "ACT, 1976"])), off: move({ pos: [1.5, 15, 13], look: [0, 0, 0], fov: 32 }, p, { push: 0.3 }).pos })) },
  { id: "freeze", t: [57.15, 60.28], cap: <>Seats allocation <O>freeze</O></>, label: "Frozen at the 1971 Census",
    render: M((p) => tileBase({ cam: move(TILES, p, { push: 0.15, orbit: 0.15 }) }, { seams: HI, seamOpacity: sm(p, 0.1, 0.6) })) },
  { id: "why", t: [60.28, 61.0], cap: <><O>Enduku?</O></>,
    render: M((p) => mapBase({ cam: move(INDIA, p, { orbit: 0.35, push: 0.1 }) })) },
  { id: "why-a", t: [61.0, 65.38], cap: <>Population control chesina states <O>representation lose</O> avvakudadani!</>,
    render: M((p) => tileBase({ cam: move(TILES_SIDE, p, { orbit: 0.2 }) }, { highlight: SOUTH, liftFn: (n) => (SOUTH.includes(n) ? 1.6 * sm(p, 0.1, 0.5) : 0) })) },
  { id: "amend84", t: [65.38, 74.96], cap: <>Freeze - <O>first Census after 2026</O> varaku</>, label: "84th Amendment, 2001", tag: "Article 82, third proviso", scrim: true,
    render: D((p) => ({ ...doc(ART82_FREEZE), marker: { sheet: 0, progress: sm(p, 0.15, 0.85) } })) },
  // NORTH vs SOUTH
  { id: "north", t: [74.96, 80.92], cap: <>North lo konni states - population <O>fast ga perigindi</O></>,
    render: M((p) => ({ ...mapBase({ cam: move(INDIA, p, { push: 0.15, orbit: -0.15 }), look: { dimOthers: 0.85, tint: Object.fromEntries(NORTH.map((n) => [n, WARM])), tintAmount: 0.28 } }),
      hiBorders: { names: NORTH, color: WARM, width: 2.2, opacity: sm(p, 0.1, 0.45) } })) },
  { id: "south", t: [80.92, 88.1], cap: <>South - population growth <O>control</O></>,
    render: M((p) => ({ ...mapBase({ cam: move(camAt(79, 14.5, [2, 30, 26], 32), p, { push: 0.15, orbit: 0.2 }), look: { dimOthers: 0.85, tint: Object.fromEntries(SOUTH.map((n) => [n, HI])), tintAmount: 0.25 } }),
      hiBorders: { names: SOUTH, color: HI, width: 2.2, opacity: sm(p, 0.1, 0.45) } })) },
  { id: "shift", t: [88.1, 95.14], cap: <>South representation <O>thaggipoye possibility</O></>, label: "If seats followed population alone",
    render: M((p) => tileBase({ cam: move(TILES_SIDE, p, { orbit: -0.2 }) }, { highlight: SOUTH, highlight2: NORTH,
      liftFn: (n) => (NORTH.includes(n) ? 2.2 * sm(p, 0.1, 0.6) : SOUTH.includes(n) ? -0.35 * sm(p, 0.1, 0.6) : 0) })) },
  { id: "debate", t: [95.14, 99.0], cap: <><O>North-South</O> debate chaala important!</>,
    render: M((p) => tileBase({ cam: move(TILES, p, { orbit: 0.3 }) }, { highlight: SOUTH, highlight2: NORTH })) },
  // 2026 PROPOSAL
  { id: "bill", t: [99.0, 110.52], cap: <>Union Cabinet <O>approval</O></>, label: "27 Nov 2026", tag: "Union Cabinet", scrim: true,
    render: D((p) => ({ ...titleDoc(title(["THE CONSTITUTION", "(ONE HUNDRED AND THIRTY-SECOND", "AMENDMENT) BILL, 2026"], "A BILL further to amend the Constitution of India.")), off: move({ pos: [1.5, 15, 13], look: [0, 0, 0], fov: 32 }, p, { push: 0.3, orbit: 0.1 }).pos })) },
  { id: "plus50", t: [110.52, 116.86], cap: <>Prati state ki <O>50%</O> ekkuva seats</>, big: (p) => ({ items: [{ value: `+${Math.round(50 * sm(p, 0.2, 0.7))}%`, label: "Lok Sabha seats, every state", color: HI }] }),
    render: M((p) => tileBase({ cam: move(TILES_SIDE, p, { orbit: 0.25 }) }, { scaleY: 1 + 1.2 * sm(p, 0.2, 0.7) })) },
  { id: "to-telugu", t: [116.86, 119.2], cap: <>Mana <O>Telugu states</O> numbers chuddam!</>,
    render: M((p) => ({ ...telugu(p), cam: { ...TELUGU, pos: lerp3(INDIA.pos, TELUGU.pos, easeOut(p)), look: lerp3(INDIA.look, TELUGU.look, easeOut(p)) } })) },
  { id: "ap", t: [119.2, 125.38], cap: <>Andhra Pradesh: <O>25 → 38</O></>, big: (p) => ({ items: [{ value: count(25, 38, sm(p, 0.25, 0.75)), label: "Andhra Pradesh", color: HI }] }),
    render: M((p) => ({ ...telugu(p, { hiBorders: { names: [AP], color: HI, width: 2.6 }, look: { dimOthers: 0.85, tint: { [AP]: HI }, tintAmount: 0.12 } }), cam: move(camAt(79.8, 15.6, [4, 12, 11], 32), p, { push: 0.2, orbit: 0.2 }) })) },
  { id: "ts", t: [125.38, 130.96], cap: <>Telangana: <O>17 → 26</O></>, big: (p) => ({ items: [{ value: count(17, 26, sm(p, 0.25, 0.75)), label: "Telangana", color: HI }] }),
    render: M((p) => ({ ...telugu(p, { hiBorders: { names: [TS], color: HI, width: 2.6 }, look: { dimOthers: 0.85, tint: { [TS]: HI }, tintAmount: 0.12 } }), cam: move(camAt(79.0, 17.9, [4, 11, 10], 32), p, { push: 0.2, orbit: -0.2 }) })) },
  { id: "both", t: [130.96, 134.54], cap: <>Rendu Telugu states ki <O>representation increase</O></>,
    render: M((p) => telugu(p, { labels: apTsLabels(1, [38, 26], [38, 26], 1) })) },
  { id: "caps", t: [134.54, 143.92], cap: <>Lok Sabha <O>850</O>, Assemblies <O>650</O></>, big: (p) => ({ items: [{ value: count(543, 850, sm(p, 0.1, 0.6)), label: "Lok Sabha, maximum" }, { value: count(500, 650, sm(p, 0.2, 0.7)), label: "State Assembly, maximum", color: HI }] }),
    render: M((p) => mapBase({ cam: move(INDIA, p, { orbit: 0.2, push: -0.1 }), borders: { ...BORDERS, opacity: 0.4 } })) },
  { id: "y2051", t: [143.92, 152.14], cap: <>Relative representation <O>2051</O> varaku protect</>, label: "Each state's share, protected till 2051",
    render: M((p) => tileBase({ cam: move(TILES, p, { push: 0.2, orbit: -0.2 }) }, { seams: HI, seamOpacity: sm(p, 0.1, 0.6), scaleY: 2.2 })) },
  { id: "women", t: [152.14, 157.76], cap: <><O>33% Women's Reservation</O> ki link</>, label: "Nari Shakti Vandan Adhiniyam", scrim: true,
    render: D((p) => ({ ...titleDoc(title(["THE CONSTITUTION", "(ONE HUNDRED AND SIXTH AMENDMENT)", "ACT, 2023"], "33% of seats reserved for women")), off: move({ pos: [1.5, 15, 13], look: [0, 0, 0], fov: 32 }, p, { push: 0.3, orbit: -0.1 }).pos })) },
  { id: "parliament", t: [157.76, 163.72], cap: <>Law kaadu - <O>Parliament approval</O> avasaram</>, label: "Next: Parliament", tag: "Two-thirds of both Houses + half the States", scrim: true,
    render: D((p) => ({ ...titleDoc(title(["THE CONSTITUTION", "(ONE HUNDRED AND THIRTY-SECOND", "AMENDMENT) BILL, 2026"], "A BILL further to amend the Constitution of India.")), off: move({ pos: [1.5, 15, 13], look: [0, 0, 0], fov: 32 }, p, { push: -0.25 }).pos })) },
  // ENDING
  { id: "future", t: [163.72, 172.04], cap: <>India <O>future political power</O> ni decide chese process!</>,
    render: M((p) => ({ ...mapBase({ cam: move(camAt(80, 21, [0, 46, 44], 32), p, { push: -0.4, rise: 6, orbit: 0.3 }), fog: [60, 125], clouds: 0.35, look: { dimOthers: 0.85, tint: { [AP]: HI, [TS]: HI }, tintAmount: 0.1 } }),
      hiBorders: { names: [AP, TS], color: HI, width: 2.2 }, borders: { color: HI, width: 1.2, opacity: 0.7 * (1 - sm(p, 0.3, 0.8)) } })) },
  { id: "question", t: [172.04, 178.0], cap: <>Mee <O>opinion</O> enti?</>,
    render: M((p) => telugu(p, { labels: apTsLabels(1, [38, 26], [38, 26], 1) })) },
  { id: "comments", t: [178.0, 179.06], cap: <><O>Comments</O> lo cheppandi!</>,
    render: M((p) => mapBase({ cam: move(INDIA, p, { push: -0.2, orbit: 0.25 }) })) },
  { id: "jaihind", t: [179.06, 179.8], cap: <><O>Jai Hind!</O></>,
    render: M((p) => mapBase({ cam: move(INDIA, p, { push: 0.05 }), clouds: 0.3 })) },
];

// frames per shot from the voice-over times
const fr = (s: number) => Math.round(s * FPS);
export const SHOT_FRAMES = SHOTS.map((s) => ({ id: s.id, from: fr(s.t[0]), dur: fr(s.t[1]) - fr(s.t[0]) }));
export const FILM_FRAMES = fr(179.8);

// ---------- on-screen type ----------
const BigNums: React.FC<{ big: Big }> = ({ big }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: big.top ?? 300, display: "flex", justifyContent: "center", gap: 80, fontFamily: SANS, color: "#fff", textShadow: "0 2px 18px rgba(0,0,0,0.6)" }}>
    {big.items.map((it, i) => (
      <div key={i} style={{ textAlign: "center" }}>
        <div style={{ fontSize: big.items.length > 1 ? 140 : 190, fontWeight: 600, lineHeight: 1, letterSpacing: "-0.03em", color: it.color ?? "#fff" }}>{it.value}</div>
        {it.label ? <div style={{ fontSize: 34, fontWeight: 500, opacity: 0.88, marginTop: 8 }}>{it.label}</div> : null}
      </div>
    ))}
  </div>
);

const ShotView: React.FC<{ shot: Shot; dur: number }> = ({ shot, dur }) => {
  const f = useCurrentFrame();
  const p = clamp01(f / Math.max(1, dur - 1));
  const inK = easeOut((f - 3) / 10), outK = 1 - clamp01((f - (dur - 6)) / 5);
  const big = shot.big?.(p);
  return (
    <AbsoluteFill>
      {shot.render(p, f)}
      <Grain frame={f} />
      {shot.scrim ? <Scrim bottom={SHOW_CAPTIONS ? 0.45 : 0} /> : null}
      {shot.label ? <div style={{ opacity: easeOut((f - 2) / 9) * outK }}><Label text={shot.label} /></div> : null}
      {shot.tag ? <div style={{ opacity: easeOut((f - 2) / 9) * outK }}><Tag text={shot.tag} /></div> : null}
      <PageMark />
      {shot.title ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 560, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 118, letterSpacing: `${lerp(0.5, 0.08, easeOut(p * 1.6))}em`, color: "#fff", opacity: sm(p, 0.05, 0.3), textShadow: "0 4px 30px rgba(0,0,0,0.6)" }}>
          {shot.title}
        </div>
      ) : null}
      {big ? <div style={{ opacity: sm(p, 0.05, 0.25) * outK }}><BigNums big={big} /></div> : null}
      {SHOW_CAPTIONS ? (
        <div style={{ position: "absolute", inset: 0, opacity: inK * outK, transform: `translateY(${(1 - inK) * 24}px)` }}>
          <Caption>{shot.cap}</Caption>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const DelimitationFilm: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {SHOTS.map((s, i) => (
      <Sequence key={s.id} from={SHOT_FRAMES[i].from} durationInFrames={SHOT_FRAMES[i].dur} name={s.id}>
        <ShotView shot={s} dur={SHOT_FRAMES[i].dur} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
