// "Chandrudu maayam aithe?" — the story cut (v2): 20 shots in film order. The timeline is the spine — TONIGHT, DAY 1,
// DAY 10, DAY 100, YEAR 1, 10,000 YEARS, MILLIONS OF YEARS, TODAY — shown as a badge on every shot and spoken in the VO.
// A hook every ~30 s; place names highlighted at the top; one-line subtitles with the key word in orange; no cards.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { TeluguFont } from "../cyclone/ui";
import { SANS, TE } from "../cyclone2/overlay";
import { V3 } from "../cyclone2/stage";
import { Arrow3D } from "../cyclone2/lab";
import { Earth } from "../earthhole3d/World";
import { Araku, clock, Coringa, Ground, Hills, Hyderabad, Kakinada, Naubat, OldCity, RKBeach } from "./Board";
import { B, Eyes, IsoCam, IsoStage, Net, Paddy, PAL, TideGauge, Tree, Walker } from "./kit";

const t = 2;
export const Forest: React.FC = () => (
  <group>
    <Ground c="#22331F" />
    <Hills z={-50} n={11} seed={9} c={["#1A2A1A", "#203320"]} />
    {Array.from({ length: 160 }, (_, i) => { const x = ((i * 7.31) % 80) - 40, z = ((i * 11.7) % 60) - 45; if (Math.abs(x) < 7 && z > -14) return null; return <Tree key={i} p={[x, 0, z]} s={1.4 + (i % 4) * 0.4} seed={i} c={i % 2 ? "#1F3A22" : "#26442A"} />; })}
    {/* eyes in the dark between the trees: the hunters can see, nothing else can */}
    {[[-2, 1.0, 1], [1.6, 0.9, -2], [-4.5, 1.1, -5], [3.8, 0.6, -6], [0.2, 1.3, -9]].map(([x, y, z], i) => <Eyes key={i} p={[x, y, z]} t={clock()} seed={i} c={i % 2 ? "#E8FF7A" : "#FFD27A"} />)}
  </group>
);
export const Godavari: React.FC<{ dry: number }> = ({ dry }) => (
  <group>
    <Ground c={dry > 0.5 ? "#B89A6A" : PAL.grass2} />
    <Paddy x0={-30} z0={-40} nx={12} nz={14} dry={dry} />
    {Array.from({ length: 30 }, (_, i) => <Tree key={i} p={[-32 + i * 2.2, 0, 22]} s={1.2} seed={i} c={dry > 0.5 ? "#8A7A44" : undefined} />)}
    {Array.from({ length: 5 }, (_, i) => <Walker key={i} p={[-5 + i * 2.4, 0.1, 6 + (i % 2)]} seed={i + 80} ry={0.3 + i * 0.2} s={1.6} pose={i % 2 ? "point" : "idle"} />)}
    <B p={[0, 1, 11]} s={[3, 2, 2.4]} c="#E8DCC2" /><B p={[0, 2.2, 11]} s={[3.4, 0.2, 2.8]} r={[0.1, 0, 0]} c="#B8613C" />
  </group>
);
export const Fishermen: React.FC = () => (
  <group>
    <Kakinada level={-0.5} />
    <Net p={[-6, 0.35, -0.6]} w={4} d={1.8} />
    {[[-8.2, -0.3], [-3.8, -0.2], [-6, 0.7]].map(([x, z], i) => <Walker key={i} p={[x, 0.3, z]} seed={i + 90} ry={i === 2 ? Math.PI : 0.2} s={1.8} pose={i === 1 ? "point" : "idle"} />)}
  </group>
);
export const ArakuCamp: React.FC = () => (
  <group>
    <Araku />
    {[[-0.8, 5.6, 0.4], [2.6, 5.4, -0.5], [1.0, 6.6, Math.PI], [-0.2, 3.4, 2.6]].map(([x, z, r], i) => <Walker key={i} p={[x, 0, z]} seed={i + 120} ry={r} s={1.5} pose={i === 3 ? "point" : "sit"} />)}
  </group>
);

// ---------- the timeline and the shots ----------
type Stage = [string, string];
const TONIGHT: Stage = ["ఈ రాత్రి", "TONIGHT"], D1: Stage = ["1వ రోజు", "DAY 1"], D10: Stage = ["10వ రోజు", "DAY 10"], D100: Stage = ["100వ రోజు", "DAY 100"],
  Y1: Stage = ["1 సంవత్సరం", "YEAR 1"], Y10K: Stage = ["10,000 సంవత్సరాలు", "10,000 YEARS"], YM: Stage = ["లక్షల సంవత్సరాలు", "MILLIONS OF YEARS"], NOW: Stage = ["ఇప్పుడు", "TODAY"];
type Shot = { time: string; stage: Stage; place?: [string, string]; sub: string; hook?: [string, string]; bg: string; night: number; cam: { target: V3; dist?: number; az?: number; el?: number; fov?: number }; world: React.ReactNode; moon?: number; vanish?: boolean; stars?: number; milky?: boolean; fog?: [number, number]; sky?: [string, string, string]; tint?: string; recede?: boolean };
const NIGHT: [string, string, string] = ["#0B1030", "#2A3A6A", "#1A2550"];
const DARK: [string, string, string] = ["#03050F", "#141C3A", "#0B1026"];
const DAY: [string, string, string] = ["#5C9BE0", "#F2D8B0", "#9DB0A0"];
const SKYLINE = { target: [1, 1, -6] as V3, dist: 50, az: 0.12, el: 0.27, fov: 40 };
const BUDDHA = { target: [3, 2.4, 1] as V3, dist: 8, az: 0.4, el: 0.1, fov: 34 };
const BEACH = { target: [0, 2, 0] as V3, dist: 70, az: 0.35, el: 0.24, fov: 36 };
const HUSSAIN: [string, string] = ["హుస్సేన్ సాగర్, హైదరాబాద్", "HUSSAIN SAGAR · HYDERABAD"];
const SHOTS: Shot[] = [
  { time: "0:00", stage: TONIGHT, place: HUSSAIN, hook: ["చంద్రుడు మాయమైతే?", "WHAT IF THE MOON VANISHED?"], sub: "Ee raatri, mana *chandrudu* okkasaariga maayam aithe?", bg: "#1E2A55", night: 1, moon: 1, stars: 0.4, fog: [70, 230], sky: NIGHT, cam: SKYLINE, world: <Hyderabad night={1} moonOnLake={1} /> },
  { time: "0:05", stage: TONIGHT, place: HUSSAIN, sub: "Okka *kshanam* lo… aakaasam nunchi maayam.", bg: "#1E2A55", night: 1, moon: 0.4, vanish: true, stars: 0.5, fog: [70, 230], sky: NIGHT, cam: SKYLINE, world: <Hyderabad night={1} moonOnLake={0.3} /> },
  { time: "0:09", stage: D1, place: HUSSAIN, sub: "Modati roju: Hussain Sagar meedha *vennela* aagipothundhi.", bg: "#0B1026", night: 1, stars: 0.6, fog: [40, 160], sky: DARK, cam: BUDDHA, world: <Hyderabad night={1} /> },
  { time: "0:15", stage: D1, place: ["హైదరాబాద్", "HYDERABAD"], sub: "Raatrulu *chimma cheekati*, aakaasam nindaa nakshatraalu.", bg: "#0B1026", night: 1, stars: 1, fog: [70, 230], sky: DARK, cam: SKYLINE, world: <Hyderabad night={1} /> },
  { time: "0:20", stage: D1, place: ["అరకు లోయ", "ARAKU VALLEY"], sub: "Araku lo *paalapuntha* merisipothundhi.", bg: "#0A0F22", night: 1, stars: 1, milky: true, fog: [40, 180], sky: ["#02040C", "#101830", "#0A0F22"], cam: { target: [1, 1.5, 3], dist: 22, az: 0.15, el: 0.16, fov: 40 }, world: <ArakuCamp /> },
  { time: "0:25", stage: D1, place: ["అమ్రాబాద్ అడవి", "AMRABAD TIGER RESERVE"], sub: "Kaani adavullo, ee cheekati *vetagaallaki* varam.", bg: "#060A14", night: 1, stars: 0.8, fog: [24, 100], sky: ["#02040C", "#0A1020", "#060A14"], cam: { target: [0, 1.4, -1], dist: 20, az: 0.55, el: 0.16, fov: 36 }, world: <Forest /> },
  { time: "0:30", stage: D10, place: ["RK బీచ్, విశాఖపట్నం", "RK BEACH · VISAKHAPATNAM"], hook: ["అసలు ప్రమాదం సముద్రంలో", "THE REAL DANGER IS IN THE SEA"], sub: "Padhi rojullo… asalu pramaadam *samudram* lo.", bg: "#CFE6F2", night: 0, fog: [90, 260], sky: DAY, cam: BEACH, world: <RKBeach tide={0.2} /> },
  { time: "0:36", stage: D10, place: ["RK బీచ్, విశాఖపట్నం", "RK BEACH · VISAKHAPATNAM"], sub: "Chandrudu lekapothe *alalu* moodo vanthuke padipothaayi.", bg: "#CFE6F2", night: 0, fog: [40, 160], sky: DAY, cam: { target: [2, 1, 7], dist: 11, az: 0.7, el: 0.14, fov: 34 }, world: <><RKBeach tide={0.2} /><TideGauge p={[2, -0.6, 8]} h={3} /></> },
  { time: "0:42", stage: D10, place: ["కాకినాడ ఫిషింగ్ హార్బర్", "KAKINADA FISHING HARBOUR"], sub: "Kakinada lo padavalu *burada* lo irukkupothaayi.", bg: "#CFE6F2", night: 0, fog: [80, 240], sky: DAY, cam: { target: [0, 1, 0], dist: 62, az: 0.3, el: 0.28, fov: 36 }, world: <Kakinada level={-0.5} /> },
  { time: "0:47", stage: D10, place: ["కాకినాడ", "KAKINADA"], sub: "Jaalarla valalu *khaali*.", bg: "#CFE6F2", night: 0, fog: [30, 120], sky: DAY, cam: { target: [-6, 0.8, 0], dist: 12, az: 0.4, el: 0.24, fov: 34 }, world: <Fishermen /> },
  { time: "0:52", stage: D100, place: ["కోరింగ మడ అడవులు", "CORINGA MANGROVES · GODAVARI DELTA"], sub: "Vanda rojullo, Coringa *mada adavulu* chanipothaayi.", bg: "#D6E8E2", night: 0, fog: [60, 220], sky: DAY, cam: { target: [0, 0, 0], dist: 70, az: 0.6, el: 0.4, fov: 34 }, world: <Coringa level={-0.38} dead={0.7} /> },
  { time: "1:00", stage: D100, place: ["విశాఖ తీరం", "VIZAG COAST"], hook: ["ప్రకృతిలో గొలుసు ప్రభావం", "A CHAIN REACTION IN NATURE"], sub: "Taabelu pillalu samudram kaadu, *veedhi lights* vaipu velthaayi.", bg: "#0B1026", night: 1, stars: 0.8, fog: [30, 140], sky: DARK, cam: { target: [-1, 0.4, 5], dist: 13, az: 0.25, el: 0.32, fov: 40 }, world: <RKBeach tide={0.2} night={1} turtles /> },
  { time: "1:08", stage: Y1, place: ["చార్మినార్, హైదరాబాద్", "CHARMINAR · HYDERABAD"], sub: "Okka samvatsaram lo: *Pournami*, Amavasya undavu.", bg: "#CFE6F2", night: 0, fog: [40, 160], sky: DAY, cam: { target: [0, 3, 0], dist: 30, az: 0.35, el: 0.2, fov: 34 }, world: <OldCity night={0} crowd /> },
  { time: "1:16", stage: Y1, place: ["బిర్లా ప్లానెటేరియం", "BIRLA PLANETARIUM · HYDERABAD"], sub: "Ugadi, Ramzan nelavanka… *grahanaalu* kooda ika raavu.", bg: "#CFE6F2", night: 0, fog: [80, 240], sky: DAY, cam: { target: [0, 3, 0], dist: 60, az: 0.6, el: 0.3, fov: 34 }, world: <Naubat /> },
  { time: "1:30", stage: Y10K, hook: ["అసలు భయం ఇప్పుడే", "NOW THE REAL FEAR"], sub: "Padi vela samvatsaraallo, bhoomi *oogipothundhi*.", bg: "#10183A", night: 0, stars: 1, cam: { target: [0, 0, 0], dist: 40, az: 0, el: 0.1, fov: 22 }, world: <group rotation={[0, 0, 0.6]}><Earth t={t} r={4} india="front" /><Arrow3D t={t} color="#FF5A1F" r={0.08} pts={[[0, -6, 0], [0, 0, 0], [0, 6, 0]]} /></group> },
  { time: "1:38", stage: YM, place: ["విశాఖపట్నం", "VISAKHAPATNAM"], sub: "Lakshala samvatsaraallo, *bhayankaramaina* endalu.", bg: "#F2B07A", night: 0, fog: [60, 200], sky: ["#E2703A", "#F7C08A", "#C9A86A"], tint: "rgba(255,120,40,0.12)", cam: BEACH, world: <RKBeach tide={0.2} heat /> },
  { time: "1:44", stage: YM, place: ["గోదావరి డెల్టా", "GODAVARI DELTA"], sub: "Godavari polaalu *beetalu* vaaruthaayi.", bg: "#F2C08A", night: 0, fog: [50, 180], sky: ["#E2803A", "#F7D09A", "#C9A86A"], tint: "rgba(255,120,40,0.1)", cam: { target: [0, 1, -2], dist: 40, az: 0.4, el: 0.28, fov: 36 }, world: <Godavari dry={0.85} /> },
  { time: "1:50", stage: YM, place: ["చార్మినార్, హైదరాబాద్", "CHARMINAR · HYDERABAD"], sub: "Aa tharvaatha… *manchu yugam*.", bg: "#E2EAF2", night: 0, fog: [40, 150], sky: ["#B8C8DC", "#EEF2F6", "#DDE6EE"], cam: { target: [0, 3, 0], dist: 36, az: 0.6, el: 0.3, fov: 34 }, world: <OldCity night={0} snow /> },
  { time: "2:00", stage: NOW, place: HUSSAIN, hook: ["కానీ మన అదృష్టం…", "BUT WE'RE LUCKY…"], sub: "Chandrudu ikkade unnaadu… kaani yeta *3.8 cm* dooram jaruguthunnaadu.", bg: "#1E2A55", night: 1, moon: 1, recede: true, stars: 0.4, fog: [70, 230], sky: NIGHT, cam: SKYLINE, world: <Hyderabad night={1} moonOnLake={1} /> },
  { time: "2:08", stage: NOW, hook: ["చంద్రుడు లేకపోతే మీరు ఏం మిస్ అవుతారు?", "WHAT WOULD YOU MISS MOST?"], sub: "Comments lo cheppandi… *kathavitu* ni follow avvandi!", bg: "#1E2A55", night: 1, moon: 1, stars: 0.4, fog: [40, 160], sky: NIGHT, cam: BUDDHA, world: <Hyderabad night={1} moonOnLake={1} /> },
];
export const MOON_STORY = { fps: 30, width: 1080, height: 1920, frames: SHOTS.length };

// one-line subtitle: the *key* word in orange, in a soft dark band
const Sub: React.FC<{ text: string }> = ({ text }) => (
  <>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1470, height: 260, background: "linear-gradient(180deg, rgba(6,8,16,0) 0%, rgba(6,8,16,0.5) 45%, rgba(6,8,16,0.5) 60%, rgba(6,8,16,0) 100%)" }} />
    <div style={{ position: "absolute", left: 40, right: 40, top: 1570, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 46, letterSpacing: "-0.02em", color: "#fff", textShadow: "0 2px 14px rgba(0,0,0,0.6)" }}>
      {text.split(/(\*[^*]+\*)/).map((w, i) => w.startsWith("*") ? <span key={i} style={{ color: "#FF7A2A" }}>{w.slice(1, -1)}</span> : <span key={i}>{w}</span>)}
    </div>
  </>
);

export const MoonStory: React.FC = () => {
  const f = Math.min(useCurrentFrame(), SHOTS.length - 1), S = SHOTS[f];
  return (
    <AbsoluteFill style={{ background: S.bg }}>
      <TeluguFont />
      <IsoStage bg={S.bg} night={S.night} fog={S.fog} sky={S.sky} span={60}>
        <IsoCam {...S.cam} />
        {S.world}
      </IsoStage>
      {S.stars ? <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {S.milky ? <ellipse cx={560} cy={420} rx={760} ry={130} transform="rotate(-24 560 420)" fill="rgba(200,210,255,0.13)" /> : null}
        {Array.from({ length: Math.round(320 * S.stars) }, (_, i) => <circle key={i} cx={(i * 211.7) % 1080} cy={(i * 137.3) % 760} r={0.8 + (i % 4) * 0.6} fill="#FFFFFF" opacity={0.35 + (i % 5) * 0.13} />)}
      </svg> : null}
      {S.moon ? <div style={{ position: "absolute", right: 110, top: 420, width: 140, height: 140, borderRadius: 70, opacity: S.moon, transform: `scale(${S.vanish ? 0.55 : 1})`, background: "radial-gradient(circle at 40% 38%, #FFFDF2 0%, #F2E6C2 55%, #D9C99C 100%)", boxShadow: "0 0 90px 36px rgba(255,240,200,0.32)" }} /> : null}
      {S.vanish ? <div style={{ position: "absolute", right: 30, top: 340, width: 300, height: 300, borderRadius: 150, border: "6px solid rgba(255,250,230,0.8)", boxShadow: "0 0 60px 20px rgba(255,240,200,0.4)" }} /> : null}
      {S.recede ? <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><line x1={560} y1={490} x2={880} y2={490} stroke="#FF5A1F" strokeWidth={6} strokeDasharray="14 10" /><polygon points="880,476 906,490 880,504" fill="#FF5A1F" /><text x={720} y={545} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={44} fill="#FFFFFF">+3.8 cm / year</text></svg> : null}
      {S.tint ? <AbsoluteFill style={{ background: S.tint }} /> : null}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,8,14,0.55) 0%, rgba(8,8,14,0) 20%)" }} />
      {/* the timeline badge, the place, the hook */}
      <div style={{ position: "absolute", left: 60, top: 70, display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ padding: "12px 26px", borderRadius: 18, background: "#FF5A1F", color: "#fff", boxShadow: "0 10px 30px rgba(255,90,31,0.35)" }}>
          <div style={{ fontFamily: TE, fontWeight: 800, fontSize: 44, lineHeight: 1.1 }}>{S.stage[0]}</div>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 18, letterSpacing: "0.16em", opacity: 0.9 }}>{S.stage[1]}</div>
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 22, color: "rgba(255,255,255,0.7)" }}>{S.time}</div>
      </div>
      {S.place ? <div style={{ position: "absolute", left: 64, top: 200, display: "flex", alignItems: "center", gap: 12, textShadow: "0 2px 12px rgba(0,0,0,0.55)" }}>
        <svg width={30} height={38} viewBox="0 0 24 30"><path d="M12 0C5.4 0 0 5.2 0 11.6 0 20.3 12 30 12 30s12-9.7 12-18.4C24 5.2 18.6 0 12 0z" fill="#FFD23F" /><circle cx={12} cy={11.5} r={4.5} fill="#1A1A1A" /></svg>
        <div><div style={{ fontFamily: TE, fontWeight: 800, fontSize: 40, color: "#FFD23F" }}>{S.place[0]}</div><div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 18, letterSpacing: "0.16em", color: "rgba(255,255,255,0.85)" }}>{S.place[1]}</div></div>
      </div> : null}
      {S.hook ? <div style={{ position: "absolute", left: 60, right: 60, top: S.place ? 300 : 210, textShadow: "0 4px 24px rgba(0,0,0,0.6)" }}>
        <div style={{ fontFamily: TE, fontWeight: 800, fontSize: 76, lineHeight: 1.2, color: "#FFFFFF" }}>{S.hook[0]}</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 22, letterSpacing: "0.14em", color: "#FF9A5A", marginTop: 6 }}>{S.hook[1]}</div>
      </div> : null}
      <Sub text={S.sub} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 50, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 28, letterSpacing: "0.14em", color: "rgba(255,255,255,0.8)", textShadow: "0 1px 8px rgba(0,0,0,0.7)" }}>kathavitu</div>
    </AbsoluteFill>
  );
};
