// "Manushulu okkasaariga maayam aithe?" — the film. One place, Charminar and its square, from the moment everyone
// vanishes to a thousand years on. Each segment is a shot: a static diorama built once (memoised per segment) plus
// moving parts rebuilt every frame (fire, smoke, collapses, flood, crowd of light, animals, rain), under a camera that
// eases between two framings. Stage jumps on the hero angle are time-lapse wipes; the vanish and the lightning are
// white flashes. Timings are provisional until the voice-over arrives (then SEGS/SUBS snap to its lines).
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { TeluguFont } from "../../../src/cyclone/ui";
import { SANS, TE } from "../../../src/cyclone2/overlay";
import { Post, VH, VW } from "../../../src/cyclone2/stage";
import { Builder, sm, V3 } from "./build";
import { auto, CAPTURE, Emitter, Faller, Opt, world } from "./city";
import { bolt, chunk, collapses, dogPack, fire, flood, ghosts, glints, kites, leopardWalk, motes, pigeonBurst, pigeonsPeck, rain, stars, steam, traffic, troop, walkers } from "./fx";
import { chaiStall, clockHands, clockShop, graniteSet, rebarSet, soilSet } from "./sets";
import { Cam, CamSet, GL, Lights, LOOKS, Meshes, NORMALS, WIND } from "./stage";

type Ctx = { t: number; k: number; cam: Cam; emit: Emitter[]; fallers: Faller[]; people: [V3, number][] };
type SetName = "chai" | "clock" | "clockOld" | "granite" | "soil500" | "soil1000" | "none";
type Seg = { a: number; b: number; look: string; Y: number; cam: [Cam, Cam]; badge: string; opt?: Opt; set?: SetName; withWorld?: boolean; wipe?: boolean; fx?: (b: Builder, c: Ctx) => void; lights?: (c: Ctx) => React.ReactNode };

const C = (pos: V3, target: V3, fov = 50): Cam => ({ pos, target, fov });
const HERO = C([4, 46, -165], [0, 16, 0]), HERO_IN = C([3, 43, -148], [0, 17, 0]);
const FIREC = C([-170, 48, -84], [-70, 14, 0], 46), FIREC2 = C([-158, 42, -76], [-66, 14, 2], 46);
const LAAD = C([-70, 2.6, -1.2], [0, 24, 0.6], 52), LAAD_IN = C([-63, 2.6, -1.0], [0, 24, 0.6], 52);
const CHAI0 = C([-66.3, 1.55, -1.9], [-60.5, 0.9, -2.7], 55), CHAI1 = C([-65.9, 1.48, -2.0], [-60.5, 0.95, -2.7], 52);
const CLOCK0 = C([0.6, 2.0, 3.6], [0.15, 1.95, 0], 48), CLOCK1 = C([0.35, 2.3, 1.9], [0.22, 2.45, 0], 46);
const STRIKE: V3 = [-95, 13, 12], CHAI_AT: V3 = [-64.6, 0.12, -2.4];
const ign = (e: Emitter) => 40.2 + Math.hypot(e.roof[0] - STRIKE[0], e.roof[2] - STRIKE[2]) / 9;
const FALL = ["1450:1", "1400:1", "1200:2", "1300:3", "1200:5", "1300:6"];

export const SEGS: Seg[] = [
  { a: 0, b: 4, look: "dusk", Y: 0, set: "chai", withWorld: true, opt: { noCrowd: true, noTraffic: true }, cam: [CHAI0, CHAI1], badge: "NOW", fx: (b, c) => { walkers(b, c.people, c.t, 9.2); traffic(b, c.t, auto); steam(b, c.t, CHAI_AT, -Math.PI / 2); } },
  { a: 4, b: 9.2, look: "dusk", Y: 0, opt: { noCrowd: true, noTraffic: true }, cam: [HERO, HERO_IN], badge: "7:42 PM", fx: (b, c) => { walkers(b, c.people, 4 + c.t, 9.2); traffic(b, 4 + c.t, auto); kites(b, c.t + 4); } },
  { a: 9.2, b: 11.5, look: "dusk", Y: 0, opt: { noCrowd: true, noTraffic: true }, cam: [HERO_IN, C([3, 42, -142], [0, 17, 0])], badge: "0 SEC", fx: (b, c) => { ghosts(b, c.people, c.t); pigeonBurst(b, c.t); } },
  { a: 11.5, b: 16.5, look: "dusk", Y: 0.0001, cam: [LAAD, LAAD_IN], badge: "0 SEC" },
  { a: 16.5, b: 20, look: "dusk", Y: 0.0001, set: "chai", withWorld: true, cam: [CHAI1, CHAI0], badge: "0 SEC", fx: (b, c) => steam(b, 16.5 + c.t, CHAI_AT, -Math.PI / 2) },
  { a: 20, b: 25, look: "shop", Y: 0, set: "clock", cam: [CLOCK0, CLOCK1], badge: "0 SEC", fx: (b, c) => { clockHands(b, 7, 42, 13 + c.t); motes(b, c.t, [0.3, 2.3, 0.8], 1.2); } },
  { a: 25, b: 27.6, look: "dusk", Y: 0.0001, cam: [HERO, HERO_IN], badge: "1 HOUR" },
  { a: 27.6, b: 31, look: "night", Y: 0.003, wipe: true, cam: [HERO_IN, C([3, 41, -140], [0, 18, 0])], badge: "1 DAY", fx: (b, c) => stars(b, c.t) },
  { a: 31, b: 36, look: "day", Y: 0.02, opt: { noFauna: true }, cam: [C([7, 2.2, -70], [1.5, 0.3, -46], 52), C([6, 1.6, -64], [1.5, 1.5, -44], 52)], badge: "1 WEEK", fx: (b, c) => { dogPack(b, c.t); pigeonsPeck(b, c.t, 50, [0, 0, -30], 30); } },
  { a: 36, b: 40.2, look: "storm", Y: 0.5, opt: { burn: 1, fx: true }, cam: [FIREC, FIREC2], badge: "6 MONTHS", fx: (b, c) => { if (c.t > 3.9 && c.t < 4.2) bolt(b, [-62, 86, 34], STRIKE); } },
  { a: 40.2, b: 45.5, look: "storm", Y: 0.5, opt: { burn: 1, fx: true }, cam: [FIREC2, C([-140, 34, -66], [-64, 12, 4], 46)], badge: "6 MONTHS", fx: (b, c) => fire(b, c.emit, 40.2 + c.t, ign), lights: () => [[-60, 14, 12], [-100, 14, -12], [-140, 14, 12]].map(([x, y, z]) => <pointLight key={x} position={[x, y, z]} color="#FF7A2A" intensity={4000} decay={2} />) },
  { a: 45.5, b: 50.5, look: "storm", Y: 0.5, opt: { burn: 1, fx: true }, cam: [HERO, HERO_IN], badge: "6 MONTHS", fx: (b, c) => fire(b, c.emit, 60 + c.t, ign) },
  { a: 50.5, b: 54.5, look: "day", Y: 0.6, opt: { burn: 2, fx: true }, cam: [LAAD, LAAD_IN], badge: "6 MONTHS", fx: (b, c) => fire(b, c.emit, 60 + c.t, ign, true) },
  { a: 54.5, b: 60.5, look: "monsoon", Y: 1, cam: [HERO, HERO_IN], badge: "1 YEAR", fx: (b, c) => { flood(b, 1.4 * sm(c.k * 1.15), c.t); rain(b, c.cam, c.t); } },
  { a: 60.5, b: 64, look: "monsoon", Y: 1, cam: [C([-70, 1.9, -1.2], [0, 18, 0.6], 54), C([-66, 1.9, -1.0], [0, 18, 0.6], 54)], badge: "1 YEAR", fx: (b, c) => { flood(b, 1.0, c.t); rain(b, c.cam, c.t); } },
  { a: 64, b: 69, look: "shopOld", Y: 1, set: "clockOld", cam: [CLOCK1, CLOCK0], badge: "1 YEAR", fx: (b, c) => { clockHands(b, 4, 20, 34 + Math.min(c.t, 2.6)); motes(b, c.t, [0.3, 2.3, 0.8], 1.2, 90, "#E8E4D8"); } },
  { a: 69, b: 70.6, look: "day", Y: 1, cam: [HERO, HERO_IN], badge: "1 YEAR" },
  { a: 70.6, b: 75, look: "y25", Y: 25, wipe: true, cam: [HERO_IN, C([3, 41, -140], [0, 18, 0])], badge: "25 YEARS" },
  { a: 75, b: 83, look: "lab", Y: 25, set: "none", cam: [C([3.2, 3.0, 7.0], [0, 1.9, 0], 44), C([2.0, 2.4, 5.4], [0.3, 1.9, 0], 44)], badge: "25 YEARS", fx: (b, c) => rebarSet(b, sm(c.k * 1.1)) },
  { a: 83, b: 88, look: "storm", Y: 70, opt: { fall: ["1100:3"] }, cam: [C([-34, 9, -4], [-51, 5.5, 7], 52), C([-35.5, 8, -3.6], [-51, 5.5, 7], 52)], badge: "70 YEARS", fx: (b, c) => { collapses(b, c.fallers, c.t, () => 0.8, 3.2); rain(b, c.cam, c.t, 800); } },
  { a: 88, b: 92, look: "storm", Y: 70, opt: { fall: FALL }, cam: [HERO, HERO_IN], badge: "70 YEARS", fx: (b, c) => { collapses(b, c.fallers, c.t, (_, i) => 0.2 + i * 0.5, 2.4); rain(b, c.cam, c.t, 700); } },
  { a: 92, b: 96, look: "storm", Y: 70, cam: [C([-16, 2.2, -44], [0, 30, 0], 56), C([-14, 2.0, -40], [0, 33, 0], 56)], badge: "70 YEARS", fx: (b, c) => { chunk(b, c.t, 1.4); if (c.t > 1.0 && c.t < 1.25) bolt(b, [40, 140, 60], [30, 40, 80], 9); } },
  { a: 96, b: 102, look: "lab", Y: 0, set: "granite", cam: [C([3.4, 2.4, 6.2], [0, 1.6, 0], 44), C([1.6, 1.8, 5.2], [0.4, 1.6, 0], 44)], badge: "1591", fx: (b, c) => motes(b, c.t, [0.5, 1.8, 1.5], 2.2) },
  { a: 102, b: 103.4, look: "storm", Y: 70, cam: [HERO, HERO_IN], badge: "70 YEARS" },
  { a: 103.4, b: 107.5, look: "y100", Y: 100, wipe: true, cam: [HERO_IN, C([3, 41, -140], [0, 18, 0])], badge: "100 YEARS", fx: (b, c) => kites(b, c.t, 6) },
  { a: 107.5, b: 112, look: "y100", Y: 100, opt: { noFauna: true }, cam: [C([-18.5, 37, -18.5], [-12.1, 34.9, -12.1], 42), C([-17, 36.4, -17], [-12.1, 34.9, -12.1], 40)], badge: "100 YEARS", fx: (b, c) => troop(b, c.t) },
  { a: 112, b: 117, look: "y500", Y: 500, wipe: true, cam: [HERO_IN, C([3, 41, -140], [0, 18, 0])], badge: "500 YEARS", fx: (b, c) => kites(b, c.t, 8) },
  { a: 117, b: 122, look: "night500", Y: 500, opt: { noFauna: true }, cam: [C([0.4, 1.4, -10.5], [-0.6, 1.9, 3], 52), C([0.2, 1.2, -9], [-0.2, 1.7, 3], 50)], badge: "500 YEARS", fx: (b, c) => { leopardWalk(b, c.t); stars(b, c.t); } },
  { a: 122, b: 127.5, look: "soil", Y: 500, set: "soil500", cam: [C([1.8, 2.2, 6.8], [0, 1.5, 0], 42), C([0.9, 1.9, 5.4], [-0.1, 1.6, 0], 42)], badge: "500 YEARS", fx: (b, c) => motes(b, c.t, [0, 2.2, 2], 2.4) },
  { a: 127.5, b: 134, look: "golden", Y: 1000, wipe: true, cam: [HERO_IN, C([3, 40, -136], [0, 19, 0])], badge: "1,000 YEARS", fx: (b, c) => kites(b, c.t, 10) },
  { a: 134, b: 141, look: "soilGold", Y: 1000, set: "soil1000", cam: [C([1.2, 3.2, 4.2], [0.2, 2.55, 1.1], 32), C([0.55, 2.75, 2.4], [0.2, 2.55, 1.2], 30)], badge: "1,000 YEARS", fx: (b, c) => { glints(b, c.t); motes(b, c.t, [0.3, 2.6, 1.6], 0.6, 50, "#FFE6B0"); } },
  { a: 141, b: 148, look: "golden", Y: 1000, cam: [C([3, 42, -140], [0, 19, 0]), C([0, 130, -300], [0, 18, 0], 44)], badge: "10 LAKH YEARS", fx: (b, c) => kites(b, c.t, 12) },
  { a: 148, b: 155, look: "golden", Y: 1000, cam: [C([-60, 30, -90], [0, 26, 0], 46), C([-48, 40, -74], [0, 26, 0], 46)], badge: "kathavitu", fx: (b, c) => kites(b, c.t, 8) },
];
const WIPE = 1.2;
export const SUBS: [number, number, string][] = [
  [0.3, 4, "ఈ క్షణం, *ఎనిమిది వందల ఇరవై కోట్ల* మంది..."], [4, 8.8, "ఒక్కసారిగా మాయమైతే? ఇదే చార్మినార్. *ఏడు నలభై రెండు*."], [9.2, 11.4, "రెప్పపాటులో... *ఒక్క మనిషి కూడా* లేడు."],
  [11.6, 16.4, "ఒక వస్తువు చార్మినార్ కంటే *ఎక్కువ కాలం* బతుకుతుంది. ఊహించండి."], [16.6, 19.9, "చాయ్ ఇంకా *మరుగుతోంది*."], [20.1, 24.9, "గడియారం *టిక్ టిక్*... వినడానికి ఎవరూ లేరు."],
  [25.1, 30.9, "రెండో రాత్రికి, హైదరాబాద్ మొత్తం *చీకటి*."], [31.1, 35.9, "ఆకలితో కుక్కలు. ఈ నగరం ఇప్పుడు *వాటిది*."], [36.1, 40, "అసలు విధ్వంసం ఇంకా మొదలవ్వలేదు. *ఒక్క పిడుగు* చాలు."],
  [40.3, 45.4, "మంటలు షాప్ నుంచి షాప్ కి. *ఒక్క ఫైర్ ఇంజిన్* కూడా రాదు."], [45.6, 54.4, "రోజుల తరబడి, లాడ్ బజార్ *కాలుతూనే* ఉంటుంది."], [54.6, 63.9, "డ్రైనేజీలు మూసుకుపోయాయి. వీధులు *నదుల్లా*."],
  [64.1, 68.9, "గడియారం *ఆగిపోయింది*. మనిషి కాలం ఆగిపోయింది."], [69.1, 74.9, "ప్రతి బిల్డింగ్ లోపల ఒక *టైమ్ బాంబ్*."], [75.1, 82.9, "ఇనుము తుప్పు పట్టి *ఉబ్బుతుంది*. లోపల నుంచే బద్దలు."],
  [83.1, 87.9, "ఒక వర్షం రాత్రి... *మొదటి బిల్డింగ్* కూలిపోతుంది."], [88.1, 91.9, "తర్వాత *ఇంకోటి*. ఇంకోటి."], [92.1, 95.9, "మరి *చార్మినార్*? అది కూడా కూలిపోతుందా?"],
  [96.1, 101.9, "చార్మినార్ లో *ఒక్క ఇనుప కడ్డీ కూడా* లేదు."], [102.1, 107.4, "వంద సంవత్సరాలు. చౌరస్తాలో *చెట్లు*."], [107.6, 111.9, "మినార్ల మీద *కోతులు*."],
  [112.1, 116.9, "పాత బస్తీ ఇప్పుడు ఒక *అడవి*."], [117.1, 121.9, "రాత్రి... చార్మినార్ కింద ఒక *చిరుతపులి*."], [122.1, 127.4, "మన ప్లాస్టిక్... *ఇంకా మట్టిలోనే*."],
  [127.6, 133.9, "కాంక్రీట్ లేదు. రోడ్లు లేవు. చార్మినార్ *ఇంకా నిలబడే* ఉంది."], [134.1, 140.9, "చార్మినార్ కంటే ఎక్కువ కాలం బతికేది... *ఒక గాజు*."],
  [141.1, 147.9, "చార్మినార్ మట్టిలో కలిసిపోతుంది. ఈ గాజు *మెరుస్తూనే* ఉంటుంది."], [148.1, 155, "మన గురించి ఏమనుకుంటారు? *కామెంట్స్‌లో* చెప్పండి."],
];
const FLASH = [9.2, 40.1, 93.05];
export const HUMANS_FILM = { fps: 30, width: VW, height: VH, seconds: 155 };

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const camAt = (c: [Cam, Cam], k: number): Cam => { const e = k * k * (3 - 2 * k); return { pos: c[0].pos.map((v, i) => lerp(v, c[1].pos[i], e)) as V3, target: c[0].target.map((v, i) => lerp(v, c[1].target[i], e)) as V3, fov: lerp(c[0].fov, c[1].fov, e) }; };

// the light never moves within a shot, so its shadow map is drawn once and reused for every frame
const StaticShadows: React.FC = () => {
  const { gl } = useThree();
  React.useEffect(() => { gl.shadowMap.autoUpdate = false; gl.shadowMap.needsUpdate = true; }, [gl]);
  return null;
};
// one shot: its diorama (built once), its moving parts (every frame), its camera
const Shot: React.FC<{ s: Seg }> = ({ s }) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), pre = s.wipe ? WIPE : 0;
  const t = Math.max(0, f / fps - pre), dur = s.b - s.a, k = Math.min(1, t / dur);
  const look = LOOKS[s.look];
  const stat = useMemo(() => {
    const b = new Builder();
    if (!s.set || s.withWorld) world(b, s.Y, look.lit, s.opt);
    const cap = { emit: [...CAPTURE.emit], fallers: [...CAPTURE.fallers], people: [...CAPTURE.people] };
    if (s.set === "chai") chaiStall(b, CHAI_AT, -Math.PI / 2, s.Y, look.lit, false);
    if (s.set === "clock" || s.set === "clockOld") clockShop(b, s.set === "clockOld", false);
    if (s.set === "granite") graniteSet(b);
    if (s.set === "soil500") soilSet(b, 500);
    if (s.set === "soil1000") soilSet(b, 1000);
    return { g: b.finish(), ...cap };
  }, [s, look.lit]);
  WIND.value = s.a + t;
  const cam = camAt(s.cam, k), ctx: Ctx = { t, k, cam, emit: stat.emit, fallers: stat.fallers, people: stat.people };
  const dyn = useMemo(() => { if (!s.fx) return null; const b = new Builder(); s.fx(b, ctx); return b.finish(); }, [f]);   // eslint-disable-line react-hooks/exhaustive-deps
  const wipeK = s.wipe ? interpolate(f / fps, [0, pre], [100, 0], { extrapolateRight: "clamp" }) : 0;
  return (
    <AbsoluteFill style={{ clipPath: s.wipe ? `inset(0 0 0 ${wipeK}%)` : undefined }}>
      <ThreeCanvas width={VW} height={VH} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} style={{ position: "absolute", inset: 0 }}>
        <GL fog={look.fog} />
        <CamSet {...cam} />
        <Lights look={look} extra={<>
          {look.lit && !s.set ? [[-17, -17], [17, -17], [-17, 17], [17, 17]].map(([x, z]) => <pointLight key={`${x}${z}`} position={[x, 5, z]} color="#FFB060" intensity={900} decay={2} />) : null}
          {look.lit && !s.set ? <pointLight position={[-12, 40, 0]} color="#FFC890" intensity={1400} decay={2} /> : null}
          {s.set === "chai" ? <pointLight position={[-64.4, 2.0, -2.0]} color="#FFC878" intensity={14} decay={2} /> : null}
          {s.lights ? s.lights(ctx) : null}
        </>} />
        <StaticShadows />
        <Meshes g={stat.g} />
        {dyn ? <Meshes g={dyn} shadows={false} /> : null}
        <Post strength={1} ink={0.55} fade={s.set && !s.withWorld ? undefined : [200, 420]} normalMat={NORMALS} />
      </ThreeCanvas>
      {s.wipe && wipeK > 0 ? <div style={{ position: "absolute", top: 0, bottom: 0, left: `${wipeK}%`, width: 6, marginLeft: -3, background: "#FFF6E0", boxShadow: "0 0 40px 14px rgba(255,200,120,0.75)" }} /> : null}
    </AbsoluteFill>
  );
};

// the stage badge rolls up to its new value whenever it changes
const Badge: React.FC<{ t: number }> = ({ t }) => {
  const i = SEGS.findIndex((s) => t >= s.a && t < s.b), cur = SEGS[Math.max(0, i)], prev = i > 0 ? SEGS[i - 1] : null;
  const changed = prev && prev.badge !== cur.badge, u = changed ? Math.min(1, (t - cur.a) / 0.45) : 1, e = 1 - Math.pow(1 - u, 3);
  return (
    <div style={{ position: "absolute", left: 60, top: 110, height: 90, overflow: "hidden", fontFamily: SANS, fontWeight: 800, fontSize: 72, letterSpacing: -1.5, color: "#FF5A1F", textShadow: "0 4px 24px rgba(0,0,0,0.35)" }}>
      {changed && u < 1 ? <div style={{ transform: `translateY(${-e * 90}px)`, opacity: 1 - e }}>{prev!.badge}</div> : null}
      <div style={{ transform: `translateY(${changed && u < 1 ? (1 - e) * 90 - 90 : 0}px)` }}>{cur.badge}</div>
    </div>
  );
};
const Subs: React.FC<{ t: number }> = ({ t }) => {
  const s = SUBS.find(([a, b]) => t >= a && t < b);
  if (!s) return null;
  const o = Math.min(1, (t - s[0]) / 0.18, (s[1] - t) / 0.18);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, bottom: 230, opacity: o, textAlign: "center", fontFamily: TE, fontWeight: 700, fontSize: 48, lineHeight: 1.45, color: "#FFFFFF", textShadow: "0 3px 18px rgba(0,0,0,0.75), 0 0 2px rgba(0,0,0,0.9)" }}>
      {s[2].split("*").map((p, i) => <span key={i} style={{ color: i % 2 ? "#FF7A3A" : "#FFFFFF" }}>{p}</span>)}
    </div>
  );
};

export const HumansFilm: React.FC = () => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), t = f / fps;
  const flash = Math.max(0, ...FLASH.map((x) => (t >= x - 0.05 ? Math.max(0, 1 - (t - x) / 0.35) : 0)));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <TeluguFont />
      {SEGS.map((s, i) => {
        const pre = s.wipe ? WIPE : 0;
        return <Sequence key={i} from={Math.round((s.a - pre) * fps)} durationInFrames={Math.round((s.b - s.a + pre) * fps)} layout="none"><Shot s={s} /></Sequence>;
      })}
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgba(0,0,0,0.18) 0%, rgba(0,0,0,0) 18%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.45) 100%)" }} />
      <Badge t={t} />
      <Subs t={t} />
      {flash > 0 ? <div style={{ position: "absolute", inset: 0, background: "#FFFFFF", opacity: flash }} /> : null}
      {t < 0.4 ? <div style={{ position: "absolute", inset: 0, background: "#000", opacity: 1 - t / 0.4 }} /> : null}
    </AbsoluteFill>
  );
};
