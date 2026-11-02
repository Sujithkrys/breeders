// "Chandrudu maayam aithe?" — the film (v2). 25 shots, one per line of the VO, each starting when its line starts
// (src/moon/timing.ts, made from the VO by scripts/moon/sync.py). The timeline runs TONIGHT → DAY 1 → DAY 10 →
// DAY 100 → YEAR 1 → 100 YEARS → 1,000 YEARS → 1 MILLION → TENS OF MILLIONS → TODAY. Every shot moves: the camera eases
// between two framings and the world animates; two 3D mechanism shots explain the tides and the tilt.
import React from "react";
import { AbsoluteFill, Audio, getInputProps, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TeluguFont } from "../cyclone/ui";
import { SANS, TE } from "../cyclone2/overlay";
import { V3 } from "../cyclone2/stage";
import { Ground, Hyderabad, Kakinada, Naubat, OldCity, RKBeach, setT, Coringa } from "./Board";
import { ArakuCamp, Fishermen, Forest, Godavari } from "./Story";
import { IsoCam, IsoStage, PAL, Rain, setFrost, SpinTop, StarDome, TideModel, Village, Water } from "./kit";
import { LINE_AT, VO_LEN } from "./timing";

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => { const c = clamp(x); return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2; };
const ramp = (u: number, a: number, b: number) => ease((u - a) / (b - a));
type Cam = { target: V3; dist: number; az: number; el: number; fov: number };
const mixCam = (a: Cam, b: Cam, k: number): Cam => ({ target: [0, 1, 2].map((i) => a.target[i] + (b.target[i] - a.target[i]) * k) as V3, dist: a.dist + (b.dist - a.dist) * k, az: a.az + (b.az - a.az) * k, el: a.el + (b.el - a.el) * k, fov: a.fov + (b.fov - a.fov) * k });
const c = (target: V3, dist: number, az: number, el: number, fov = 36): Cam => ({ target, dist, az, el, fov });

type Stage = [string, string];
const TONIGHT: Stage = ["ఈ రాత్రి", "TONIGHT"], D1: Stage = ["1వ రోజు", "DAY 1"], D10: Stage = ["10వ రోజు", "DAY 10"], D100: Stage = ["100వ రోజు", "DAY 100"],
  Y1: Stage = ["1 సంవత్సరం", "YEAR 1"], Y100: Stage = ["100 సంవత్సరాలు", "100 YEARS"], Y1K: Stage = ["1,000 సంవత్సరాలు", "1,000 YEARS"],
  M1: Stage = ["10 లక్షల సంవత్సరాలు", "1 MILLION YEARS"], CR: Stage = ["కోట్ల సంవత్సరాలు", "TENS OF MILLIONS OF YEARS"], NOW: Stage = ["ఇప్పుడు", "TODAY"];
type Sky = [string, string, string];
const NIGHT: Sky = ["#0B1030", "#2A3A6A", "#1A2550"], DARK: Sky = ["#03050F", "#141C3A", "#0B1026"], DAY: Sky = ["#5C9BE0", "#F2D8B0", "#9DB0A0"], STORM: Sky = ["#2A3040", "#5A6478", "#3A4250"], SPACE: Sky = ["#05081A", "#121A3A", "#05081A"];
export type Shot = { stage: Stage; place?: Stage; sub: string; hook?: Stage; bg: string; night: number; sky?: Sky; fog?: [number, number]; stars?: number; tint?: string;
  cam: [Cam, Cam]; world: (u: number, len: number) => React.ReactNode; moon?: (u: number, len: number) => number; vanish?: boolean; recede?: boolean; frost?: boolean; label?: (u: number, len: number) => React.ReactNode };
const HUSSAIN: Stage = ["హుస్సేన్ సాగర్, హైదరాబాద్", "HUSSAIN SAGAR · HYDERABAD"];
const SKY_A = c([1, 1, -6], 54, 0.05, 0.26, 40), SKY_B = c([1, 1, -6], 46, 0.2, 0.27, 40), BUD_A = c([3, 3.1, 1], 12.5, 0.25, 0.06, 36), BUD_B = c([3, 3.3, 1], 10.5, 0.5, 0.08, 36);
const BEACH_A = c([0, 2, 0], 76, 0.25, 0.24), BEACH_B = c([0, 2, 0], 64, 0.45, 0.24);
const Tag: React.FC<{ text: string; color?: string; top?: number; k?: number }> = ({ text, color = "#FFD23F", top = 1330, k = 1 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center", opacity: k, transform: `scale(${0.9 + 0.1 * k})`, fontFamily: SANS, fontWeight: 800, fontSize: 64, letterSpacing: "-0.02em", color, textShadow: "0 4px 24px rgba(0,0,0,0.6)" }}>{text}</div>
);
export const SHOTS: Shot[] = [
  { stage: TONIGHT, place: HUSSAIN, hook: ["చంద్రుడు మాయమైతే?", "WHAT IF THE MOON VANISHED?"], sub: "Ee raatri, mana *chandrudu* okkasaariga maayam aithe?", bg: "#1E2A55", night: 1, sky: NIGHT, fog: [70, 230], stars: 0.35,
    cam: [SKY_A, SKY_B], world: () => <Hyderabad night={1} moonOnLake={1} />, moon: () => 1 },
  { stage: TONIGHT, place: HUSSAIN, sub: "Okka *kshanam* lo… aakaasam nunchi maayam.", bg: "#1E2A55", night: 1, sky: NIGHT, fog: [70, 230], stars: 0.6, vanish: true,
    cam: [SKY_B, c([1, 1.5, -6], 44, 0.22, 0.3, 40)], world: (u) => <Hyderabad night={1} moonOnLake={1 - ramp(u, 0.6, 1.4)} />, moon: (u) => 1 - ramp(u, 0.6, 1.3) },
  { stage: D1, place: HUSSAIN, sub: "Modati roju: Hussain Sagar meedha *vennela* aagipothundhi.", bg: "#0B1026", night: 1, sky: DARK, fog: [40, 160], stars: 0.7,
    cam: [BUD_A, BUD_B], world: () => <Hyderabad night={1} /> },
  { stage: D1, place: ["హైదరాబాద్", "HYDERABAD"], sub: "Raatrulu *chimma cheekati*, aakaasam nindaa nakshatraalu.", bg: "#0B1026", night: 1, sky: DARK, fog: [70, 230], stars: 1,
    cam: [c([1, 1, -6], 50, -0.15, 0.25, 40), c([1, 4, -6], 50, 0.1, 0.16, 46)], world: () => <Hyderabad night={1} /> },
  { stage: D1, place: ["అరకు లోయ", "ARAKU VALLEY"], sub: "Araku lo *paalapuntha* merisipothundhi.", bg: "#0A0F22", night: 1, sky: ["#02040C", "#101830", "#0A0F22"], fog: [40, 180], stars: 1,
    cam: [c([1, 1.5, 3], 24, 0.05, 0.14, 40), c([1, 3, 3], 20, 0.25, 0.08, 46)], world: () => <ArakuCamp /> },
  { stage: D1, place: ["అమ్రాబాద్ అడవి", "AMRABAD FOREST · TELANGANA"], sub: "Kaani adavullo, ee cheekati *vetagaallaki* varam.", bg: "#060A14", night: 1, sky: ["#02040C", "#0A1020", "#060A14"], fog: [24, 100], stars: 0.6,
    cam: [c([0, 1.2, -2], 22, 0.6, 0.12, 36), c([0, 1.1, -2], 15, 0.4, 0.08, 36)], world: () => <Forest /> },
  { stage: D10, place: ["RK బీచ్, విశాఖపట్నం", "RK BEACH · VISAKHAPATNAM"], hook: ["అసలు ప్రమాదం సముద్రంలో", "THE REAL DANGER IS IN THE SEA"], sub: "Padhi rojullo… asalu pramaadam *samudram* lo.", bg: "#CFE6F2", night: 0, sky: DAY, fog: [90, 260],
    cam: [BEACH_A, BEACH_B], world: (u, len) => <RKBeach tide={1 - 0.8 * ramp(u, 0.5, len)} /> },
  { stage: D10, sub: "Samudrapu *potu* chandrudi valle… samudram chandrudi vaipu ubbuthundhi.", bg: "#05081A", night: 0, sky: SPACE, stars: 1,
    cam: [c([5, 0, 0], 46, 0.0, 0.45, 34), c([5, 0, 0], 40, 0.25, 0.5, 34)], world: (u) => <TideModel moon={1} t={u} />,
    label: (u) => <Tag text="Moon pulls the ocean" k={ramp(u, 1, 1.6)} /> },
  { stage: D10, sub: "Chandrudu lekapothe, aa ubbu thaggi, *alalu moodo vanthuke*.", bg: "#05081A", night: 0, sky: SPACE, stars: 1,
    cam: [c([5, 0, 0], 40, 0.25, 0.5, 34), c([1, 0, 0], 26, 0.4, 0.55, 34)], world: (u, len) => <TideModel moon={1 - ramp(u, 0.4, len * 0.6)} t={u} />,
    label: (u, len) => <Tag text="Tides → ⅓" color="#FF7A2A" k={ramp(u, len * 0.55, len * 0.7)} /> },
  { stage: D10, place: ["కాకినాడ ఫిషింగ్ హార్బర్", "KAKINADA FISHING HARBOUR"], sub: "Kakinada lo padavalu *burada* lo irukkupothaayi.", bg: "#CFE6F2", night: 0, sky: DAY, fog: [80, 240],
    cam: [c([0, 1, 0], 66, 0.2, 0.28), c([-4, 1, 2], 40, 0.4, 0.24)], world: (u, len) => <Kakinada level={-0.1 - 0.4 * ramp(u, 0.3, len - 0.3)} /> },
  { stage: D10, place: ["కాకినాడ", "KAKINADA"], sub: "Jaalarla valalu *khaali*.", bg: "#CFE6F2", night: 0, sky: DAY, fog: [30, 120],
    cam: [c([-6, 0.8, 0], 14, 0.25, 0.26, 34), c([-6, 0.8, 0], 11, 0.5, 0.2, 34)], world: () => <Fishermen /> },
  { stage: D100, place: ["కోరింగ మడ అడవులు", "CORINGA MANGROVES · GODAVARI DELTA"], sub: "Vanda rojullo, Coringa *mada adavulu* chanipothaayi.", bg: "#D6E8E2", night: 0, sky: DAY, fog: [60, 220],
    cam: [c([0, 0, 0], 74, 0.5, 0.42, 34), c([0, 0, 0], 50, 0.75, 0.34, 34)], world: (u, len) => <Coringa level={-0.38} dead={ramp(u, 0.3, len - 0.3)} /> },
  { stage: D100, place: ["విశాఖ తీరం", "VIZAG COAST"], hook: ["ప్రకృతిలో గొలుసు ప్రభావం", "A CHAIN REACTION IN NATURE"], sub: "Taabelu pillalu samudram kaadu, *veedhi lights* vaipu velthaayi.", bg: "#0B1026", night: 1, sky: DARK, fog: [30, 140], stars: 0.6,
    cam: [c([-1, 0.4, 5], 14, 0.15, 0.34, 40), c([-1, 0.4, 4], 11, 0.35, 0.3, 40)], world: () => <RKBeach tide={0.2} night={1} turtles /> },
  { stage: Y1, place: ["చార్మినార్, హైదరాబాద్", "CHARMINAR · HYDERABAD"], sub: "Okka samvatsaram lo: *Pournami*, Amavasya undavu.", bg: "#CFE6F2", night: 0, sky: DAY, fog: [40, 160],
    cam: [c([0, 3, 0], 34, 0.2, 0.22, 34), c([0, 3, 0], 26, 0.5, 0.2, 34)], world: () => <OldCity night={0} crowd /> },
  { stage: Y1, place: ["బిర్లా ప్లానెటేరియం", "BIRLA PLANETARIUM · HYDERABAD"], sub: "Ugadi, Ramzan nelavanka… *grahanaalu* kooda ika raavu.", bg: "#CFE6F2", night: 0, sky: DAY, fog: [80, 240],
    cam: [c([0, 3, 0], 66, 0.4, 0.32, 34), c([0, 3, 0], 50, 0.75, 0.28, 34)], world: () => <Naubat /> },
  { stage: Y100, place: ["కాకినాడ తీరం", "KAKINADA COAST"], hook: ["తీరం నాశనం", "THE COAST IS DESTROYED"], sub: "Vanda samvatsaraallo, mada adavulu leni theeraaniki *rakshana* undadhu.", bg: "#5A6478", night: 0.4, sky: STORM, fog: [40, 160], tint: "rgba(30,40,60,0.18)",
    cam: [c([0, 1, 0], 50, 0.3, 0.26), c([0, 1, 0], 40, 0.5, 0.22)], world: (u) => <><Ground c={PAL.grass2} land /><Village t={u} flood={0.4} /><Water p={[0, 0, 60]} s={[400, 110]} level={0.2} c="#5A7A8E" /><Rain t={u} /></> },
  { stage: Y100, place: ["కాకినాడ తీరం", "KAKINADA COAST"], sub: "Okka thuphaanu vasthe, theera graamaalu *neeta munigipothaayi*.", bg: "#4A5468", night: 0.4, sky: STORM, fog: [30, 120], tint: "rgba(30,40,60,0.2)",
    cam: [c([-4, 1, -4], 24, 0.4, 0.2), c([-4, 1, -4], 18, 0.6, 0.16)], world: (u, len) => <><Ground c={PAL.grass2} land /><Village t={u} flood={1} /><Water p={[0, 0, 0]} s={[200, 200]} level={-0.3 + 1.1 * ramp(u, 0.2, len - 0.3)} c="#6A8496" /><Rain t={u} /></> },
  { stage: Y1K, place: ["ఆంధ్ర తీరం", "THE ANDHRA COAST"], sub: "Veyyi samvatsaraallo, chepalu thaggi, theera graamaalu *khaali* avvochu.", bg: "#D9D2C2", night: 0, sky: ["#A8B4C0", "#E2D8C4", "#B8AD98"], fog: [40, 160],
    cam: [c([-4, 1, -4], 34, 0.3, 0.26), c([-4, 1, -4], 26, 0.55, 0.22)], world: (u) => <><Ground c="#A89A7A" land /><Village t={u} abandoned /><Water p={[0, 0, 60]} s={[400, 110]} level={-0.4} c="#7AA0B4" /></> },
  { stage: M1, hook: ["అసలు భయం ఇంకా ఉంది", "THE REAL FEAR IS STILL AHEAD"], sub: "Bhoomi oka *bongaram* laa thiruguthundhi.", bg: "#05081A", night: 0, sky: SPACE, stars: 1,
    cam: [c([1.5, 0.5, 0], 38, 0.3, 0.2, 34), c([1.5, 0.5, 0], 32, 0.6, 0.24, 34)], world: (u) => <SpinTop t={u} moon={1} wobble={0} />,
    label: (u) => <Tag text="Moon keeps the tilt steady" k={ramp(u, 1.2, 1.8)} /> },
  { stage: M1, sub: "Chandrudu lekapothe, padi lakshala samvatsaraallo bhoomi *oogipothundhi*.", bg: "#05081A", night: 0, sky: SPACE, stars: 1,
    cam: [c([1.5, 0.5, 0], 32, 0.6, 0.24, 34), c([0, 0.5, 0], 36, 0.9, 0.2, 34)], world: (u, len) => <SpinTop t={u} moon={1 - ramp(u, 0.3, 1.2)} wobble={ramp(u, 1.0, len * 0.7)} />,
    label: (u, len) => <Tag text="Wobble!" color="#FF5A3A" k={ramp(u, len * 0.5, len * 0.65)} /> },
  { stage: CR, place: ["విశాఖపట్నం", "VISAKHAPATNAM"], sub: "Kotla samvatsaraallo, *bhayankaramaina* endalu.", bg: "#F2B07A", night: 0, sky: ["#E2703A", "#F7C08A", "#C9A86A"], fog: [60, 200], tint: "rgba(255,120,40,0.12)",
    cam: [BEACH_B, c([0, 2, 0], 56, 0.6, 0.22)], world: () => <RKBeach tide={0.2} heat /> },
  { stage: CR, place: ["గోదావరి డెల్టా", "GODAVARI DELTA"], sub: "Godavari polaalu *beetalu* vaaruthaayi.", bg: "#F2C08A", night: 0, sky: ["#E2803A", "#F7D09A", "#C9A86A"], fog: [50, 180], tint: "rgba(255,120,40,0.1)",
    cam: [c([0, 1, -2], 46, 0.3, 0.3), c([0, 1, -2], 34, 0.55, 0.24)], world: (u, len) => <Godavari dry={0.15 + 0.8 * ramp(u, 0.2, len - 0.3)} /> },
  { stage: CR, place: ["చార్మినార్, హైదరాబాద్", "CHARMINAR · HYDERABAD"], sub: "Aa tharvaatha… *manchu yugam*.", bg: "#E2EAF2", night: 0, sky: ["#B8C8DC", "#EEF2F6", "#DDE6EE"], fog: [40, 150],
    tint: "rgba(190,215,240,0.16)", cam: [c([0, 3, 0], 40, 0.5, 0.32, 34), c([0, 3, 0], 30, 0.8, 0.26, 34)], world: () => <OldCity night={0} snow />, frost: true },
  { stage: NOW, place: HUSSAIN, hook: ["కానీ మన అదృష్టం…", "BUT WE'RE LUCKY…"], sub: "Chandrudu ikkade unnaadu… kaani yeta *3.8 cm* dooram jaruguthunnaadu.", bg: "#1E2A55", night: 1, sky: NIGHT, fog: [70, 230], stars: 0.35, recede: true,
    cam: [SKY_B, SKY_A], world: () => <Hyderabad night={1} moonOnLake={1} />, moon: (u) => ramp(u, 0, 0.8) },
  { stage: NOW, hook: ["చంద్రుడు లేకపోతే మీరు ఏం మిస్ అవుతారు?", "WHAT WOULD YOU MISS MOST?"], sub: "Comments lo cheppandi… *kathavitu* ni follow avvandi!", bg: "#1E2A55", night: 1, sky: NIGHT, fog: [40, 160], stars: 0.35,
    cam: [BUD_B, BUD_A], world: () => <Hyderabad night={1} moonOnLake={1} />, moon: () => 1 },
];
// shot i runs from just before its line (the cut lands 0.25 s ahead of the voice) to just before the next line
export const STARTS = LINE_AT.map(([a], i) => (i === 0 ? 0 : Math.max(0, a - 0.25)));
export const MOON_FILM = { fps: 30, width: 1080, height: 1920, seconds: Math.ceil(VO_LEN + 2.2) };

// the subtitle: the line in chunks of ≤ 32 characters, each shown over its share of the line's spoken time
export const Sub: React.FC<{ text: string; s: number; at: [number, number] }> = ({ text, s, at }) => {
  if (s < at[0] - 0.05 || s > at[1] + 0.35) return null;
  const words = text.split(" "), chunks: string[][] = [[]];
  for (const w of words) { const cur = chunks[chunks.length - 1]; if (cur.length && (cur.join(" ") + " " + w).replace(/\*/g, "").length > 32) chunks.push([w]); else cur.push(w); }
  if (chunks.length > 1 && chunks[chunks.length - 1].join(" ").length < 12) { const last = chunks.pop()!; chunks[chunks.length - 1].push(...last); }
  const lens = chunks.map((ch) => ch.join(" ").replace(/\*/g, "").length), tot = lens.reduce((a, b) => a + b, 0);
  const f = (s - at[0]) / Math.max(0.2, at[1] - at[0]);
  let acc = 0, ci = chunks.length - 1;
  for (let k = 0; k < chunks.length; k++) { acc += lens[k] / tot; if (f < acc) { ci = k; break; } }
  // keep the orange key word whole even when a chunk cut through it
  const text2 = chunks[ci].join(" "), open = (chunks.slice(0, ci).join(" ").match(/\*/g) || []).length % 2 === 1;
  const line = (open ? "*" : "") + text2 + (((open ? 1 : 0) + (text2.match(/\*/g) || []).length) % 2 === 1 ? "*" : "");
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1500, height: 220, background: "linear-gradient(180deg, rgba(6,8,16,0) 0%, rgba(6,8,16,0.5) 45%, rgba(6,8,16,0.5) 60%, rgba(6,8,16,0) 100%)" }} />
      <div style={{ position: "absolute", left: 30, right: 30, top: 1585, textAlign: "center", whiteSpace: "nowrap", fontFamily: SANS, fontWeight: 600, fontSize: 48, letterSpacing: "-0.02em", color: "#fff", textShadow: "0 2px 14px rgba(0,0,0,0.6)" }}>
        {line.split(/(\*[^*]+\*)/).map((w, i) => w.startsWith("*") ? <span key={i} style={{ color: "#FF7A2A" }}>{w.slice(1, -1)}</span> : <span key={i}>{w}</span>)}
      </div>
    </>
  );
};

export const MoonFilm: React.FC = () => {
  const frame = useCurrentFrame(), { fps } = useVideoConfig(), s = frame / fps;
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (s >= STARTS[k]) i = k;
  const S = SHOTS[i], from = STARTS[i], len = (i + 1 < SHOTS.length ? STARTS[i + 1] : MOON_FILM.seconds) - from, u = s - from;
  setT(s);
  setFrost(S.frost ? 0.62 : 0);
  const cam = mixCam(S.cam[0], S.cam[1], ease(u / len));
  const moon = S.moon ? S.moon(u, len) : 0;
  const k = (a: number) => clamp((u - a) / 0.5);
  const dip = Math.max(1 - clamp(u / 0.3), i + 1 < SHOTS.length ? clamp((u - (len - 0.2)) / 0.2) : 0) * (i ? 0.8 : 1);
  const end = interpolate(s, [MOON_FILM.seconds - 1.4, MOON_FILM.seconds - 0.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: S.bg }}>
      <TeluguFont />
      <Audio src={staticFile("moon/vo.wav")} />
      <IsoStage bg={S.bg} night={S.night} fog={S.fog} sky={S.sky} span={60}>
        <IsoCam {...cam} />
        {S.stars ? <StarDome amount={S.stars} t={s} /> : null}
        {S.world(u, len)}
      </IsoStage>
      {moon > 0.01 ? <div style={{ position: "absolute", right: 120, top: 250, width: 130, height: 130, borderRadius: 65, opacity: moon, transform: `scale(${0.4 + 0.6 * moon})`, background: "radial-gradient(circle at 40% 38%, #FFFDF2 0%, #F2E6C2 55%, #D9C99C 100%)", boxShadow: `0 0 90px 36px rgba(255,240,200,${0.32 * moon})` }} /> : null}
      {S.vanish && u > 0.6 && u < 2.0 ? <div style={{ position: "absolute", right: 185 - (u - 0.6) * 160, top: 315 - (u - 0.6) * 160, width: (u - 0.6) * 320, height: (u - 0.6) * 320, borderRadius: "50%", border: "6px solid rgba(255,250,230,0.85)", opacity: 1 - (u - 0.6) / 1.4, boxShadow: "0 0 60px 20px rgba(255,240,200,0.4)" }} /> : null}
      {S.vanish && u > 0.6 && u < 1.1 ? <AbsoluteFill style={{ background: `rgba(255,250,235,${0.5 * (1 - (u - 0.6) / 0.5)})` }} /> : null}
      {S.recede ? <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: k(1.2) }}><line x1={520} y1={315} x2={520 + 300 * k(1.2)} y2={315} stroke="#FF5A1F" strokeWidth={6} strokeDasharray="14 10" /><polygon points={`${520 + 300 * k(1.2)},301 ${546 + 300 * k(1.2)},315 ${520 + 300 * k(1.2)},329`} fill="#FF5A1F" /><text x={680} y={420} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={44} fill="#FFFFFF">+3.8 cm / year</text></svg> : null}
      {S.tint ? <AbsoluteFill style={{ background: S.tint }} /> : null}
      {S.label ? S.label(u, len) : null}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,8,14,0.55) 0%, rgba(8,8,14,0) 18%)" }} />
      <div style={{ position: "absolute", left: 56, top: 64, padding: "8px 18px", borderRadius: 14, background: "#FF5A1F", color: "#fff", boxShadow: "0 8px 24px rgba(255,90,31,0.35)", opacity: k(0) }}>
        <div style={{ fontFamily: TE, fontWeight: 800, fontSize: 32, lineHeight: 1.15 }}>{S.stage[0]}</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 14, letterSpacing: "0.16em", opacity: 0.9 }}>{S.stage[1]}</div>
      </div>
      {S.place ? <div style={{ position: "absolute", right: 56, top: 70, display: "flex", alignItems: "center", gap: 10, textAlign: "right", textShadow: "0 2px 12px rgba(0,0,0,0.55)", opacity: k(0.2) }}>
        <div><div style={{ fontFamily: TE, fontWeight: 800, fontSize: 28, color: "#FFD23F" }}>{S.place[0]}</div><div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 13, letterSpacing: "0.16em", color: "rgba(255,255,255,0.85)" }}>{S.place[1]}</div></div>
        <svg width={22} height={28} viewBox="0 0 24 30"><path d="M12 0C5.4 0 0 5.2 0 11.6 0 20.3 12 30 12 30s12-9.7 12-18.4C24 5.2 18.6 0 12 0z" fill="#FFD23F" /><circle cx={12} cy={11.5} r={4.5} fill="#1A1A1A" /></svg>
      </div> : null}
      {S.hook ? <div style={{ position: "absolute", left: 60, right: 60, top: 190, textShadow: "0 4px 24px rgba(0,0,0,0.6)", opacity: k(0.3), transform: `translateY(${(1 - k(0.3)) * 18}px)` }}>
        <div style={{ fontFamily: TE, fontWeight: 800, fontSize: 72, lineHeight: 1.2, color: "#FFFFFF" }}>{S.hook[0]}</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 22, letterSpacing: "0.14em", color: "#FF9A5A", marginTop: 6 }}>{S.hook[1]}</div>
      </div> : null}
      <Sub text={S.sub} s={s} at={LINE_AT[i]} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 50, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 28, letterSpacing: "0.14em", color: "rgba(255,255,255,0.8)", textShadow: "0 1px 8px rgba(0,0,0,0.7)" }}>kathavitu</div>
      {dip > 0 ? <AbsoluteFill style={{ background: "#05060C", opacity: dip }} /> : null}
      {end > 0 ? <AbsoluteFill style={{ background: "#05060C", opacity: end }} /> : null}
    </AbsoluteFill>
  );
};

// clean plates (no titles, badges or subtitles) for Google Flow's first/last-frame mode: props { scene, moon }
export const MoonPlate: React.FC = () => {
  const { scene = "hussain", moon = 1 } = getInputProps() as { scene?: string; moon?: number };
  setT(2); setFrost(0);
  const on = moon > 0.5;
  return (
    <AbsoluteFill style={{ background: on ? "#1E2A55" : "#0B1026" }}>
      <TeluguFont />
      <IsoStage bg={on ? "#1E2A55" : "#0B1026"} night={1} fog={[70, 230]} sky={on ? NIGHT : DARK} span={60}>
        <IsoCam {...SKY_A} />
        <StarDome amount={on ? 0.35 : 1} t={2} />
        {scene === "hussain" ? <Hyderabad night={1} moonOnLake={on ? 1 : 0} /> : null}
      </IsoStage>
      {on ? <div style={{ position: "absolute", right: 120, top: 250, width: 130, height: 130, borderRadius: 65, background: "radial-gradient(circle at 40% 38%, #FFFDF2 0%, #F2E6C2 55%, #D9C99C 100%)", boxShadow: "0 0 90px 36px rgba(255,240,200,0.32)" }} /> : null}
    </AbsoluteFill>
  );
};
