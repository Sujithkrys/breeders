// FCRA Amendment Bill, 2026 — simple Tinglish explainer: 9:16 film (1080x1920).
// Script: films/fcra-2026/script-v2-simple.txt (as recorded). Captions are the script split into short lines.
// Until the voice-over is recorded, caption times are PROVISIONAL (from word counts); every shot and cue is keyed to
// caption indexes, so replacing TIMES with the aligned starts re-times the whole film.
import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import { clamp01, easeOut, lerp } from "../kit/motion";
import { Caption, Grain, MONO, O, SANS } from "../kit/ui";
import { Chip, CORAL, GOLD, IndiaMap, INK, Kinetic, on, Paper, pop, SKY, Stage, Stamp } from "../article-1-v2/gfx";
import { Balance, Building, Cam, Classical, Coins, glow, matte, metal, Scene3D, Slab, Stairs, Text3D, Tree, V3 } from "../ias/three3d";

export const FPS = 30;
const GREEN = "#5EE6A8";
const VIOLET = "#B49CFF";


// ---------- building blocks (9:16) ----------
const Extruded: React.FC<{ s: number; at: number; text: string; y: number; size: number; color?: string; dark?: string }> = ({ s, at, text, y, size, color = SKY, dark = "#0B3A57" }) => {
  const a = pop(s, at, 0.7);
  const sh = Array.from({ length: 22 }, (_, i) => `${i + 1}px ${i + 1}px 0 ${i < 18 ? dark : "#061a28"}`).join(",");
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, perspective: 1400, textAlign: "center" }}>
      <div style={{ display: "inline-block", fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: 1, color, whiteSpace: "nowrap", opacity: clamp01(a * 2), transform: `rotateY(${lerp(-60, -10, clamp01(a)) + 5 * Math.sin(s * 0.8)}deg) rotateX(${8 + 3 * Math.cos(s * 0.6)}deg) scale(${Math.max(0, a)})`, textShadow: `${sh}, 0 0 90px ${color}88` }}>{text}</div>
    </div>
  );
};
const glass: React.CSSProperties = { background: "rgba(255,255,255,0.05)", border: "2px solid rgba(255,255,255,0.14)", borderRadius: 26, boxShadow: "0 30px 70px rgba(0,0,0,0.5)" };
const Box: React.FC<{ s: number; at: number; x: number; y: number; w: number; h: number; children: React.ReactNode; color?: string; from?: [number, number]; bg?: string; row?: boolean }> = ({ s, at, x, y, w, h, children, color, from = [0, 40], bg, row }) => {
  const a = on(s, at, 0.5);
  return (
    <div style={{ ...glass, ...(color ? { border: `3px solid ${color}`, boxShadow: `0 0 40px ${color}33, 0 30px 70px rgba(0,0,0,0.5)` } : {}), ...(bg ? { background: bg } : {}), position: "absolute", left: x, top: y, width: w, height: h, display: "flex", flexDirection: row ? "row" : "column", alignItems: "center", justifyContent: row ? "flex-start" : "center", gap: row ? 26 : 0, textAlign: row ? "left" : "center", padding: row ? "0 30px" : 0, opacity: a, transform: `translate(${lerp(from[0], 0, a)}px, ${lerp(from[1], 0, a)}px)` }}>{children}</div>
  );
};
const T: React.FC<{ children: React.ReactNode; size?: number; color?: string; weight?: number }> = ({ children, size = 48, color = "#fff", weight = 800 }) => <div style={{ fontFamily: SANS, fontWeight: weight, fontSize: size, lineHeight: 1.1, letterSpacing: "-0.01em", color }}>{children}</div>;
const M: React.FC<{ children: React.ReactNode; size?: number; color?: string }> = ({ children, size = 24, color = "rgba(255,255,255,0.72)" }) => <div style={{ fontFamily: MONO, fontSize: size, letterSpacing: "0.12em", textTransform: "uppercase", color, marginTop: 8 }}>{children}</div>;
function until(s: number, t: number) { return 1 - on(s, t, 0.25); }
/** Real photograph in a rounded frame, slow push-in, label bottom-left, licence credit bottom-right. */
const PhotoCard: React.FC<{ s: number; at: number; src: string; x: number; y: number; w: number; h: number; pos?: string; zoom?: [number, number]; label?: React.ReactNode; credit?: string; color?: string }> = ({ s, at, src, x, y, w, h, pos = "50% 50%", zoom = [1.02, 1.14], label, credit, color = "rgba(255,255,255,0.22)" }) => {
  const a = on(s, at, 0.5), p = clamp01((s - at) / 7);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 24, overflow: "hidden", opacity: a, transform: `translateY(${lerp(40, 0, a)}px) scale(${lerp(0.96, 1, a)})`, boxShadow: "0 40px 90px rgba(0,0,0,0.7)", border: `3px solid ${color}` }}>
      <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${lerp(zoom[0], zoom[1], p)})` }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(transparent 55%, rgba(0,0,0,0.75))" }} />
      {label ? <div style={{ position: "absolute", left: 26, right: 26, bottom: 34, fontFamily: SANS, fontWeight: 800, fontSize: 36, lineHeight: 1.15, color: "#fff", textShadow: "0 2px 12px rgba(0,0,0,0.8)" }}>{label}</div> : null}
      {credit ? <div style={{ position: "absolute", right: 16, bottom: 10, fontFamily: MONO, fontSize: 15, letterSpacing: "0.06em", color: "rgba(255,255,255,0.75)" }}>{credit}</div> : null}
    </div>
  );
};

// line icons (48x48)
const ICONS: Record<string, React.ReactNode> = {
  curfew: <><rect x="4" y="18" width="40" height="10" rx="2" /><path d="M10 18l8 10M20 18l8 10M30 18l8 10M8 28v14M40 28v14" /></>,
  flood: <><path d="M4 30c5-5 9-5 14 0s9 5 14 0 9-5 12 0M4 40c5-5 9-5 14 0s9 5 14 0 9-5 12 0" /><path d="M14 22V12l10-7 10 7v10" /></>,
  ballot: <><rect x="6" y="22" width="36" height="20" rx="3" /><path d="M16 22h16M18 22V6h12v16" /></>,
  degree: <><path d="M4 18l20-10 20 10-20 10z" /><path d="M12 22v10c0 4 24 4 24 0V22M44 18v12" /></>,
  calendar: <><rect x="6" y="9" width="36" height="33" rx="3" /><path d="M6 18h36M15 4v9M33 4v9" /></>,
  land: <><path d="M4 34l12-8 10 6 18-12" /><path d="M4 42h40M10 42V30M24 42V32M38 42V24" /></>,
  rupee: <><path d="M14 8h22M14 16h22M14 8c14 0 14 16 0 16h-2l16 18" /></>,
  road: <><path d="M16 44l6-40M32 44l-6-40M24 10v6M24 22v6M24 34v6" /></>,
  shield: <><path d="M24 4l17 6v12c0 11-8 18-17 22C15 40 7 33 7 22V10z" /></>,
  gavel: <><path d="M20 10l14 14M26 4l14 14M17 13l14 14M24 20L8 36M6 44h22" /></>,
  badge: <><path d="M24 4l5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2z" /></>,
  doc: <><path d="M12 4h18l8 8v32H12z" /><path d="M18 22h14M18 30h14M18 38h10" /></>,
  people: <><circle cx="16" cy="14" r="6" /><circle cx="33" cy="14" r="6" /><path d="M4 40c0-8 6-13 12-13s12 5 12 13M22 40c1-8 6-13 11-13 6 0 11 5 11 13" /></>,
  search: <><circle cx="20" cy="20" r="13" /><path d="M30 30l13 13" /></>,
  lock: <><rect x="9" y="21" width="30" height="22" rx="3" /><path d="M15 21v-6a9 9 0 0 1 18 0v6" /></>,
  card: <><rect x="4" y="10" width="40" height="28" rx="4" /><circle cx="16" cy="22" r="5" /><path d="M26 20h12M26 28h12M10 32h12" /></>,
  pin: <><path d="M24 44s14-14 14-25a14 14 0 0 0-28 0c0 11 14 25 14 25z" /><circle cx="24" cy="19" r="5" /></>,
  bus: <><rect x="6" y="8" width="36" height="28" rx="4" /><path d="M6 24h36M14 36v6M34 36v6" /></>,
  building: <><path d="M6 42h36M10 42V20h28v22M8 20l16-12 16 12M17 26v10M24 26v10M31 26v10" /></>,
  virus: <><circle cx="24" cy="24" r="10" /><path d="M24 4v8M24 36v8M4 24h8M36 24h8M10 10l6 6M32 32l6 6M38 10l-6 6M16 32l-6 6" /></>,
  list: <><path d="M16 12h26M16 24h26M16 36h26" /><path d="M6 12l2 2 4-4M6 24l2 2 4-4M6 36l2 2 4-4" /></>,
  school: <><path d="M4 42h40M8 42V22l16-10 16 10v20M20 42V30h8v12M24 4v8" /></>,
  hospital: <><rect x="6" y="10" width="36" height="32" rx="3" /><path d="M24 16v18M15 25h18" /></>,
  rice: <><path d="M6 24h36c0 10-8 18-18 18S6 34 6 24z" /><path d="M14 20c2-6 6-10 10-12M24 20c0-6 2-10 6-14M32 20c0-4 2-8 6-10" /></>,
  census: <><rect x="8" y="6" width="32" height="38" rx="3" /><path d="M16 6v6h16V6M16 22h16M16 30h16M16 38h10" /></>,
  mic: <><rect x="17" y="4" width="14" height="24" rx="7" /><path d="M10 22c0 8 6 14 14 14s14-6 14-14M24 36v8" /></>,
  eye: <><path d="M3 24s8-14 21-14 21 14 21 14-8 14-21 14S3 24 3 24z" /><circle cx="24" cy="24" r="6" /></>,
  scale: <><path d="M24 6v36M14 42h20M8 12h32M8 12l-5 12h10zM40 12l-5 12h10z" /></>,
  transfer: <><path d="M6 16h32l-7-7M42 32H10l7 7" /></>,
  pressure: <><path d="M6 34a18 18 0 0 1 36 0" /><path d="M24 34l10-12" /></>,
  clock: <><circle cx="24" cy="24" r="19" /><path d="M24 12v13l9 6" /></>,
  save: <><path d="M12 4h24v40l-12-9-12 9z" /></>,
  share: <><circle cx="36" cy="10" r="6" /><circle cx="12" cy="24" r="6" /><circle cx="36" cy="38" r="6" /><path d="M17 21l14-8M17 27l14 8" /></>,
  arrow: <><path d="M6 24h34M30 14l10 10-10 10" /></>,
  crown: <><path d="M6 36l4-22 9 10 5-14 5 14 9-10 4 22z" /><path d="M6 42h36" /></>,
};
const Icon: React.FC<{ name: string; size?: number; color?: string }> = ({ name, size = 64, color = "#fff" }) => (
  <svg viewBox="0 0 48 48" width={size} height={size} fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">{ICONS[name]}</svg>
);
/** Icon tile + title + sub, sliding in. */
const IconCard: React.FC<{ s: number; at: number; x: number; y: number; w: number; h?: number; icon: string; title: React.ReactNode; sub?: React.ReactNode; color?: string; size?: number; small?: boolean }> = ({ s, at, x, y, w, h = 150, icon, title, sub, color = SKY, size = 40, small }) => (
  <Box s={s} at={at} x={x} y={y} w={w} h={h} color={color} row from={[-60, 0]} bg="rgba(7,11,19,0.92)">
    <div style={{ flex: "0 0 auto", width: small ? 60 : 96, height: small ? 60 : 96, borderRadius: small ? 14 : 22, background: `${color}22`, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon name={icon} size={small ? 40 : 60} color={color} /></div>
    <div><T size={size}>{title}</T>{sub ? <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: small ? 22 : 26, color: "rgba(255,255,255,0.7)", marginTop: small ? 2 : 6 }}>{sub}</div> : null}</div>
  </Box>
);
/** Section header (kicker chip + big word) at the top. */
const Head: React.FC<{ s: number; at: number; kicker: string; title: string; color?: string; size?: number }> = ({ s, at, kicker, title, color = SKY, size = 92 }) => (
  <>
    <Chip text={kicker} s={s} at={at} y={190} color={color} solid size={30} />
    <Kinetic text={title} s={s} at={at + 0.1} y={260} size={size} hi={color} />
  </>
);

const CARD_X = 90, CARD_W = 900;
/** Camera that puts `center` at screen height `screenY` (px of 1920), at distance d, elevation el, azimuth az. */
const frame = (center: V3, d: number, el: number, az: number, screenY = 480, fov = 30): Cam => {
  const up = ((960 - screenY) / 960) * d * Math.tan((fov * Math.PI) / 360);
  const look: V3 = [center[0], center[1] - up, center[2]];
  return { pos: [look[0] + d * Math.sin(az) * Math.cos(el), look[1] + d * Math.sin(el), look[2] + d * Math.cos(az) * Math.cos(el)], look, fov };
};
const sway = (s: number, a = 0.25, sp = 0.25) => a * Math.sin(s * sp);

Object.assign(ICONS, {
  globe: <><circle cx="24" cy="24" r="19" /><path d="M5 24h38M24 5c-7 8-7 30 0 38M24 5c7 8 7 30 0 38" /></>,
  temple: <><path d="M24 4l8 12H16zM14 16h20v6H14zM10 22h28v20H10zM20 42V30h8v12" /></>,
  church: <><path d="M24 4v10M20 8h8M14 42V22l10-8 10 8v20M20 42V32h8v10" /></>,
  mosque: <><path d="M12 26c0-9 12-14 12-20 0 6 12 11 12 20M8 42V26h32v16M4 42V16M4 16l-1-3h2z M44 42V16M20 42v-8h8v8" /></>,
  key: <><circle cx="14" cy="24" r="8" /><path d="M22 24h22M36 24v8M42 24v6" /></>,
  vote: <><path d="M8 26l8 8 18-20" /><rect x="4" y="4" width="40" height="40" rx="6" /></>,
  chat: <><path d="M6 8h36v24H20l-10 8v-8H6z" /></>,
});

// ---------- captions (script split into lines; *…* = sky blue) ----------
const LINES: string[] = [
  "Oka chinna story tho start cheddam.", // 0
  "Mana ooru lo *“Seva Trust”* ane oka NGO undi anukondi.",
  "America lo unna oka donor *5 crore rupees* donate chesadu.",
  "Aa dabbu tho Seva Trust oka *school* kattindi, oka *hospital* kattindi.",
  "Kaani konni samvatsaralu taruvatha — rules follow cheyyaledu ani —",
  "government Seva Trust *license cancel* chesindi.", // 5
  "Ippudu question: aa *school* evaridi? Aa *hospital* evaridi?",
  "Bank lo migilina *dabbu* evaridi?",
  "Ee question ki answer ivvadanike vachindi — *FCRA Amendment Bill, 2026*.",
  "Mundu simple ga *FCRA* ante enti?",
  "F — *Foreign*. C — *Contribution*, ante donation. R — *Regulation*, ante control.", // 10
  "Simple ga cheppalante — videsi nunchi India loki vache donations meeda government petti unna *rules*.",
  "India lo oka NGO foreign donation teesukovalante, government daggara nunchi oka *license* laantidi teeskovali.",
  "Deenne *FCRA registration* antaru. License lekunda oka rupee kuda teesukokudadu.",
  "Ippudu *problem* enti?",
  "License cancel aina taruvatha, aa NGO daggara unna videsi dabbu, aa dabbu tho kattina buildings —", // 15
  "vaati meeda *clear rules levu*. Dabbu pakkadaariki pothundi ani government worry.",
  "Anduke ee kotha bill. Simple ga *4 steps* lo chuddam.",
  "Step one — Oka kotha officer post. Deeni peru *“Designated Authority”*.",
  "*Centre government* ee Authority ni appoint chestundi.",
  "Step two — License cancel aina ventane, aa NGO videsi dabbu, aa dabbu tho kattina school, hospital —", // 20
  "anni *temporary* ga ee Authority chetiloki veltayi.",
  "Oka *bank locker key* government daggara pettinattu.",
  "Step three — NGO malli license teeskunte, *locker open* —",
  "vadakapoyina dabbu, assets anni *tirigi NGO ki* istaru.",
  "Step four — License malli raakapothe, aa assets *permanent* ga Authority ki vellipotayi.", // 25
  "Vaatini *public kosame* vaadali — ante school school laage, hospital hospital laage prajalaki use avvali.",
  "Inka rendu important points.",
  "Okati — assets lo gudi, church, masjid laanti *place of worship* unte, daani religious character ni marchakudadu.",
  "Rendu — FCRA case meeda investigation start cheyyalante, *Centre permission* mundu kavali.",
  "Ippudu ee bill ekkada undi?", // 30
  "*March 25* na Lok Sabha lo introduce chesaru. Kaani debate ekkuva ayyindi.",
  "Anduke 31 MPs unna *Joint Parliamentary Committee* — JPC — ki pamparu.",
  "Ee committee *Winter Session* first week lo report ivvali. Taruvatha Parliament lo vote.",
  "Ippudu rendu vaipula vaadana vindam.",
  "Government side: “Videsi dabbu India lo *prajala kosam* vachindi.", // 35
  "License poyina taruvatha aa dabbu *misuse avvakudadu*. Andukosame safe ga government daggara untundi.”",
  "Critics side: “License cancel cheseddi government. Assets teesukunedi kuda government.",
  "Ante oka NGO meeda government ki *full power*.",
  "Government ki nachani NGOs ni bhayapettadaniki idi *tool* avvochu.”",
  "Opposition deeni ni *“draconian”* annaru.", // 40
  "Foreign funds tho schools, hospitals nadipe *Christian organisations* kuda oppose chesayi.",
  "Mee opinion enti? Idi *transparency* aa, leka *control* aa? Comment lo cheppandi.",
  "Follow *UPSC Unique Ranger* for more content.",
];
// Line starts (s) in films/fcra-2026/audio/fcra-vo.mp3 (ElevenLabs parts 1-3 joined with 0.35 s gaps), from a DTW
// alignment of each part against its script lines, every start snapped to a real pause.
export const TIMES: number[] = [0.0,  2.22,  6.08,  9.96,  14.39,  18.56,  21.8,  25.98,  28.22,  34.35,  37.53,  44.95,  51.3,  57.97,  64.43,  66.06,  72.0,  77.13,  81.12,  87.02,  90.19,  97.62,  100.73,  103.75,  108.17,  112.34,  118.15,  125.02,  127.01,  134.71,  140.9,  142.94,  148.03,  153.46,  159.03,  161.49,  165.74,  172.25,  178.06,  181.8,  185.97,  188.84,  194.48,  200.04];
export const VO_SECONDS = 203.07;
const c = (i: number) => TIMES[i];

// ---------- local 3D props ----------
/** The NGO campus: green plot, school (left), hospital with a red cross (right), trees. dim → greyed out. */
const Campus: React.FC<{ s: number; dim?: number; grow?: number }> = ({ s, dim = 0, grow = 1 }) => {
  const g = dim > 0.5;
  return (
    <group>
      <Slab w={6.2} d={4.0} h={0.35} color={g ? "#2A323D" : "#2E5A3A"} />
      <mesh position={[0, 0.012, 1.2]} rotation={[-Math.PI / 2, 0, 0]} material={matte("#3A3F47", 0.9)} receiveShadow><planeGeometry args={[6.0, 0.45]} /></mesh>
      <Building w={2.1} d={1.3} h={1.25} color={g ? "#8C939C" : "#F2E2C2"} position={[-1.65, 0, -0.35]} grow={grow} windows={g ? "#5E6670" : "#FFD27A"} />
      <mesh position={[-1.65, 1.25 * grow + 0.28, -0.35]} rotation={[0, Math.PI / 4, 0]} material={matte(g ? "#5E6670" : "#C2553D", 0.6)} castShadow><coneGeometry args={[1.35, 0.5, 4]} /></mesh>
      <mesh position={[-2.55, 0.9, 0.45]} material={metal("#C9D3DE")} castShadow><cylinderGeometry args={[0.03, 0.03, 1.8, 8]} /></mesh>
      <mesh position={[-2.35, 1.62, 0.45]} material={matte(g ? "#6E7680" : "#FF9933", 0.6)}><boxGeometry args={[0.38, 0.24, 0.02]} /></mesh>
      <Building w={1.8} d={1.4} h={2.1} color={g ? "#9AA1AA" : "#FFFFFF"} position={[1.6, 0, -0.4]} grow={grow} windows={g ? "#5E6670" : "#BFE9FF"} />
      <group position={[1.6, 2.1 * grow - 0.45, 0.31]}>
        <mesh material={glow(g ? "#6E7680" : "#FF4D4D", g ? 0.2 : 1.1)}><boxGeometry args={[0.5, 0.15, 0.04]} /></mesh>
        <mesh material={glow(g ? "#6E7680" : "#FF4D4D", g ? 0.2 : 1.1)}><boxGeometry args={[0.15, 0.5, 0.04]} /></mesh>
      </group>
      {[[-2.7, -1.5], [-0.3, -1.6], [0.15, 0.35], [2.8, 0.7], [2.75, -1.55], [-0.4, 1.75], [0.5, 1.8]].map(([x, z], i) => <Tree key={i} position={[x, 0, z]} s={(g ? 0.9 : 1.15) + 0.06 * Math.sin(s * 1.3 + i)} />)}
    </group>
  );
};
/** Bank vault: steel body, round door hinged on the left (open: 0 → 1), gold wheel. */
const Vault: React.FC<{ open?: number; position?: V3; scale?: number; rotation?: V3 }> = ({ open = 0, position = [0, 0, 0], scale = 1, rotation = [0, 0, 0] }) => (
  <group position={position} scale={scale} rotation={rotation}>
    <mesh position={[0, 1.2, 0]} material={metal("#7E92A8", 0.32, 0.05)} castShadow receiveShadow><boxGeometry args={[2.5, 2.4, 1.9]} /></mesh>
    <mesh position={[0, 0.06, 0]} material={metal("#4A5A6C", 0.4)} castShadow><boxGeometry args={[2.7, 0.12, 2.1]} /></mesh>
    <mesh position={[0, 1.2, 0.952]} material={matte("#05080F", 0.9)}><circleGeometry args={[0.86, 48]} /></mesh>
    <mesh position={[0, 1.2, 0.951]} material={metal("#C9D6E3", 0.25, 0.06)}><ringGeometry args={[0.86, 0.98, 48]} /></mesh>
    <group position={[-0.92, 1.2, 1.0]} rotation={[0, -open * 1.95, 0]}>
      <group position={[0.92, 0, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={metal("#B8C6D4", 0.25, 0.06)} castShadow><cylinderGeometry args={[0.88, 0.88, 0.16, 56]} /></mesh>
        <mesh position={[0, 0, 0.1]} material={metal("#E9C46A", 0.28, 0.15)} castShadow><torusGeometry args={[0.42, 0.05, 12, 48]} /></mesh>
        {[0, 1, 2].map((i) => <mesh key={i} position={[0, 0, 0.1]} rotation={[0, 0, (i * Math.PI) / 3 + open * 2]} material={metal("#E9C46A", 0.28, 0.15)}><boxGeometry args={[0.84, 0.07, 0.07]} /></mesh>)}
        <mesh position={[0, 0, 0.14]} material={metal("#E9C46A", 0.25, 0.2)}><sphereGeometry args={[0.11, 20, 14]} /></mesh>
      </group>
    </group>
    {[0.55, 1.85].map((y) => <mesh key={y} position={[-1.28, y, 0.9]} material={metal("#4A5A6C", 0.4)}><boxGeometry args={[0.1, 0.36, 0.14]} /></mesh>)}
  </group>
);
/** Gold key. */
const Key3D: React.FC<{ position?: V3; rotation?: V3; scale?: number }> = ({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1 }) => (
  <group position={position} rotation={rotation} scale={scale}>
    <mesh material={metal(GOLD, 0.25, 0.15)} castShadow><torusGeometry args={[0.32, 0.1, 16, 40]} /></mesh>
    <mesh position={[1.0, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={metal(GOLD, 0.25, 0.15)} castShadow><cylinderGeometry args={[0.075, 0.075, 1.36, 16]} /></mesh>
    <mesh position={[1.55, -0.17, 0]} material={metal(GOLD, 0.25, 0.15)} castShadow><boxGeometry args={[0.11, 0.34, 0.11]} /></mesh>
    <mesh position={[1.3, -0.13, 0]} material={metal(GOLD, 0.25, 0.15)} castShadow><boxGeometry args={[0.11, 0.26, 0.11]} /></mesh>
  </group>
);

/** "Step n of 4" progress dots under the header chip. */
const Steps: React.FC<{ s: number; at: number; n: number; color: string }> = ({ s, at, n, color }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center", gap: 14, opacity: on(s, at, 0.4) }}>
    {[1, 2, 3, 4].map((i) => <div key={i} style={{ width: i === n ? 54 : 16, height: 16, borderRadius: 8, background: i <= n ? color : "rgba(255,255,255,0.2)" }} />)}
  </div>
);
const Tile: React.FC<{ s: number; at: number; x: number; y: number; w: number; h: number; icon: string; label: string; color: string }> = ({ s, at, x, y, w, h, icon, label, color }) => {
  const a = pop(s, at, 0.45);
  return (
    <div style={{ ...glass, position: "absolute", left: x, top: y, width: w, height: h, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, background: "rgba(5,8,15,0.8)", border: `3px solid ${color}`, opacity: clamp01(a), transform: `scale(${Math.max(0, a)})` }}>
      <Icon name={icon} size={84} color={color} /><T size={36}>{label}</T>
    </div>
  );
};

// ---------- shots (keyed to caption indexes) ----------
type Shot = { id: string; from: number; render: (s: number, p: number) => React.ReactNode };
const SHOTS: Shot[] = [
  { id: "story", from: 0, render: (s) => {
    const g = on(s, c(1), 1.2);
    return (
      <>
        <Stage s={s} hue={GREEN} />
        <Chip text="Oka story" s={s} at={c(0)} y={190} color={GREEN} solid size={30} />
        <Scene3D cam={frame([0, 1.0, 0], 33, 0.45, sway(s, 0.3), 600)} ground={0.3} shadowSize={7}>
          <Campus s={s} grow={Math.max(0.02, easeOut((s - c(3)) / 1.2))} />
          <group position={[0, 3.3, -0.4]} scale={Math.max(0.01, g)}><Text3D text="SEVA TRUST" size={0.62} depth={0.18} color={GOLD} position={[0, 0, 0]} /></group>
        </Scene3D>
        <IconCard s={s} at={c(2)} x={CARD_X} y={900} w={CARD_W} h={150} icon="globe" title={<>Donor in USA → <span style={{ color: GOLD }}>₹5 crore</span></>} sub="Foreign contribution to an Indian NGO" color={GOLD} />
      </>
    );
  } },
  { id: "cancelled", from: 4, render: (s) => (
    <>
      <Stage s={s} hue={CORAL} />
      <Head s={s} at={c(4)} kicker="Years later" title="LICENSE *CANCELLED*" color={CORAL} size={96} />
      <Paper s={s} at={c(4) + 0.3} x={160} y={470} w={760} rot={-2} lines={[
        { text: "FOREIGN CONTRIBUTION", mono: true, center: true, size: 26, color: "#6B5A3A", gap: 0 },
        { text: "Certificate of Registration", center: true, size: 46, weight: 600 },
        { text: "Seva Trust", center: true, size: 64, weight: 700, gap: 22 },
        { text: "Schools · Hospitals · Relief", center: true, size: 32, color: "#5A4A30" },
        { text: "VALID FOR 5 YEARS", mono: true, center: true, size: 24, color: "#6B5A3A", gap: 26 },
      ]} />
      <Stamp text="CANCELLED" s={s} at={c(5) + 0.6} x={540} y={720} size={96} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1000, textAlign: "center", opacity: on(s, c(5) + 1.0, 0.4) }}><M size={28} color="rgba(255,255,255,0.8)">Rules not followed</M></div>
    </>
  ) },
  { id: "whose", from: 6, render: (s) => {
    const q = pop(s, c(6), 0.7);
    return (
      <>
        <Stage s={s} hue={GOLD} />
        <Head s={s} at={c(6)} kicker="The question" title="EVARIDI *IPPUDU?*" color={GOLD} size={100} />
        <Scene3D cam={frame([0, 1.4, 0], 24, 0.25, sway(s, 0.35), 540)} shadowSize={6} ground={0.3}>
          <group scale={Math.max(0.01, q)} position={[0, 0.2, 0]} rotation={[0, sway(s, 0.5, 0.9), 0]}><Text3D text="?" size={2.6} depth={0.5} bevel={0.05} color={GOLD} /></group>
          <group position={[-2.6, 0, -0.6]} scale={0.8}><Building w={1.6} d={1.1} h={1.2} color="#F2E2C2" /></group>
          <group position={[2.5, 0, -0.6]}><Coins n={6} /></group>
        </Scene3D>
        <Tile s={s} at={c(6) + 0.6} x={90} y={900} w={280} h={200} icon="school" label="School?" color={SKY} />
        <Tile s={s} at={c(6) + 2.6} x={400} y={900} w={280} h={200} icon="hospital" label="Hospital?" color={CORAL} />
        <Tile s={s} at={c(7) + 0.4} x={710} y={900} w={280} h={200} icon="rupee" label="Money?" color={GOLD} />
      </>
    );
  } },
  { id: "title", from: 8, render: (s) => {
    const a = easeOut((s - c(8)) / 1.0);
    return (
      <>
        <Stage s={s} hue={SKY} />
        <Chip text="Winter Session · Parliament" s={s} at={c(8) + 1.0} y={250} color={GOLD} solid size={32} />
        <Scene3D cam={frame([0, 1.2, 0], 26, 0.12, sway(s, 0.18, 0.5), 500)} shadowSize={6} ground={0.3}>
          <group rotation={[0, lerp(-1.2, 0, a) + sway(s, 0.12, 0.6), 0]} scale={Math.max(0.01, a)} position={[0, 0.25, 0]}><Text3D text="FCRA" size={1.55} depth={0.45} bevel={0.04} color="#8FDCFF" /></group>
        </Scene3D>
        <Kinetic text="Amendment Bill, *2026*" s={s} at={c(8) + 0.5} y={810} size={84} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 950, textAlign: "center", opacity: on(s, c(8) + 1.4, 0.4) }}><M size={28}>NGO foreign funds · after registration ends</M></div>
      </>
    );
  } },
  { id: "acronym", from: 9, render: (s) => (
    <>
      <Stage s={s} hue={VIOLET} />
      <Head s={s} at={c(9)} kicker="Basics · Act of 2010" title="FCRA *ANTE?*" color={VIOLET} size={100} />
      {([["F", "Foreign", "Videsi nunchi", SKY], ["C", "Contribution", "Donation", GOLD], ["R", "Regulation", "Control · rules", GREEN]] as const).map(([l, w, m, col], i) => (
        <Box key={l} s={s} at={c(10) + [0, 1.6, 4.5][i]} x={CARD_X} y={430 + i * 170} w={CARD_W} h={150} color={col} row from={[-60, 0]} bg="rgba(5,8,15,0.8)">
          <div style={{ width: 110, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 110, lineHeight: 1, color: col, textShadow: `0 0 30px ${col}88` }}>{l}</div>
          <div><T size={56}>{w}</T><M color={col} size={24}>{m}</M></div>
        </Box>
      ))}
      <Box s={s} at={c(11)} x={CARD_X} y={950} w={CARD_W} h={110} color={VIOLET} bg="rgba(5,8,15,0.85)"><T size={38}>Videsi donations meeda <span style={{ color: VIOLET }}>government rules</span></T></Box>
    </>
  ) },
  { id: "registration", from: 12, render: (s) => (
    <>
      <Stage s={s} hue={GREEN} />
      <Head s={s} at={c(12)} kicker="The rule" title="FCRA *REGISTRATION*" color={GREEN} size={92} />
      <Paper s={s} at={c(12) + 0.4} x={170} y={440} w={740} rot={1.5} lines={[
        { text: "FOREIGN CONTRIBUTION", mono: true, center: true, size: 26, color: "#6B5A3A", gap: 0 },
        { text: "Certificate of Registration", center: true, size: 46, weight: 600 },
        { text: "NGO · Trust · Association", center: true, size: 34, color: "#5A4A30", gap: 20 },
        { text: "VALID FOR 5 YEARS", mono: true, center: true, size: 24, color: "#6B5A3A", gap: 26, hiAt: c(13) },
      ]} />
      <Stamp text="APPROVED" s={s} at={c(13) - 0.4} x={700} y={760} color={GREEN} rot={8} size={64} />
      <IconCard s={s} at={c(13) + 3.2} x={CARD_X} y={930} w={CARD_W} h={120} icon="lock" title={<>No registration → <span style={{ color: CORAL }}>no foreign rupee</span></>} size={40} small color={CORAL} />
    </>
  ) },
  { id: "gap", from: 14, render: (s) => (
    <>
      <Stage s={s} hue={CORAL} />
      <Head s={s} at={c(14)} kicker="The problem" title="THE *GAP*" color={CORAL} size={120} />
      <Scene3D cam={frame([0, 1.0, 0], 34, 0.45, sway(s, 0.3), 640)} shadowSize={7} ground={0.3}>
        <Campus s={s} dim={1} />
        <group position={[0, 2.6 + 0.12 * Math.sin(s * 2), 0]} rotation={[0, sway(s, 0.5, 0.9), 0]} scale={Math.max(0.01, pop(s, c(16), 0.6))}><Text3D text="?" size={1.4} depth={0.3} color={CORAL} /></group>
      </Scene3D>
      <IconCard s={s} at={c(15) + 0.3} x={CARD_X} y={780} w={CARD_W} h={95} icon="rupee" title="Left-over foreign funds" size={36} small color={GOLD} />
      <IconCard s={s} at={c(15) + 2.6} x={CARD_X} y={885} w={CARD_W} h={95} icon="building" title="Buildings made with them" size={36} small color={SKY} />
      <Stamp text="NO CLEAR RULES" s={s} at={c(16) + 0.4} x={540} y={1050} size={52} rot={-4} />
    </>
  ) },
  { id: "authority", from: 17, render: (s) => (
    <>
      <Stage s={s} hue={GOLD} />
      <Steps s={s} at={c(18)} n={1} color={GOLD} />
      <div style={{ opacity: until(s, c(18) - 0.1) }}><Kinetic text="*4* STEPS" s={s} at={c(17) + 1.4} y={520} size={200} hi={GOLD} /></div>
      <Head s={s} at={c(18)} kicker="Step 1 · New office" title="DESIGNATED / *AUTHORITY*" color={GOLD} size={92} />
      <Scene3D cam={frame([0, 1.5, 0], 28, 0.2, 0.3 + sway(s, 0.2), 660)} shadowSize={6} ground={0.3}>
        {s > c(18) - 0.1 ? <Classical dome k={on(s, c(18), 1.4)} scale={0.95} /> : <group />}
      </Scene3D>
      <IconCard s={s} at={c(19)} x={CARD_X} y={880} w={CARD_W} h={95} icon="badge" title="Appointed by the Centre" size={38} small color={GOLD} />
      <IconCard s={s} at={c(19) + 1.2} x={CARD_X} y={985} w={CARD_W} h={95} icon="doc" title="New Chapter IIIA in the FCRA" size={36} small color={SKY} />
    </>
  ) },
  { id: "locker", from: 20, render: (s) => {
    const k = easeOut((s - c(22)) / 1.4);
    return (
      <>
        <Stage s={s} hue={SKY} />
        <Steps s={s} at={c(20)} n={2} color={SKY} />
        <Head s={s} at={c(20)} kicker="Step 2 · Provisional" title="*TEMPORARY*" color={SKY} size={120} />
        <Scene3D cam={frame([0, 1.3, 0], 22, 0.22, sway(s, 0.3), 580)} shadowSize={6} ground={0.3}>
          <Vault position={[-0.6, 0, 0]} rotation={[0, 0.35, 0]} scale={0.95} />
          <Key3D position={[lerp(3.4, 1.3, k), 2.0 + 0.1 * Math.sin(s * 2), 0.8]} rotation={[0.2, -0.5, lerp(0.8, 0, k)]} scale={Math.max(0.01, k) * 0.9} />
        </Scene3D>
        <IconCard s={s} at={c(20) + 1.0} x={CARD_X} y={870} w={CARD_W} h={95} icon="building" title="Funds + school + hospital → Authority" size={34} small color={SKY} />
        <IconCard s={s} at={c(22)} x={CARD_X} y={975} w={CARD_W} h={95} icon="key" title="Key with the government" size={36} small color={GOLD} />
      </>
    );
  } },
  { id: "returned", from: 23, render: (s) => {
    const o = easeOut((s - c(23) - 0.6) / 1.4);
    return (
      <>
        <Stage s={s} hue={GREEN} />
        <Steps s={s} at={c(23)} n={3} color={GREEN} />
        <Head s={s} at={c(23)} kicker="Step 3 · Registration back" title="*RETURNED*" color={GREEN} size={120} />
        <Scene3D cam={frame([0, 1.3, 0], 22, 0.22, sway(s, 0.3), 580)} shadowSize={6} ground={0.3}>
          <Vault position={[-0.6, 0, 0]} rotation={[0, 0.35, 0]} scale={0.95} open={o} />
          <group position={[lerp(-0.4, 2.2, easeOut((s - c(24)) / 1.2)), 0, 1.6]}><Coins n={5} /></group>
        </Scene3D>
        <IconCard s={s} at={c(23) + 0.4} x={CARD_X} y={870} w={CARD_W} h={95} icon="badge" title="Renewed · restored · fresh registration" size={34} small color={GREEN} />
        <IconCard s={s} at={c(24) + 0.3} x={CARD_X} y={975} w={CARD_W} h={95} icon="transfer" title="Unused funds + assets → back to NGO" size={34} small color={GREEN} />
      </>
    );
  } },
  { id: "permanent", from: 25, render: (s) => (
    <>
      <Stage s={s} hue={GOLD} />
      <Steps s={s} at={c(25)} n={4} color={GOLD} />
      <Head s={s} at={c(25)} kicker="Step 4 · No registration" title="*PERMANENT*" color={GOLD} size={120} />
      <Scene3D cam={frame([0, 1.0, 0], 36, 0.45, sway(s, 0.3), 650)} shadowSize={7} ground={0.3}>
        <Campus s={s} />
        <group position={[0, 3.0, -0.4]} scale={Math.max(0.01, pop(s, c(26), 0.6))}><Text3D text="PUBLIC USE" size={0.6} depth={0.16} color={GOLD} /></group>
      </Scene3D>
      <IconCard s={s} at={c(25) + 1.2} x={CARD_X} y={870} w={CARD_W} h={95} icon="lock" title="Assets stay with the Authority" size={36} small color={GOLD} />
      <IconCard s={s} at={c(26) + 0.8} x={CARD_X} y={975} w={CARD_W} h={95} icon="people" title="School stays a school — for the public" size={34} small color={GREEN} />
    </>
  ) },
  { id: "safeguards", from: 27, render: (s) => (
    <>
      <Stage s={s} hue={VIOLET} />
      <Head s={s} at={c(27)} kicker="Inka rendu points" title="TWO *RULES*" color={VIOLET} size={110} />
      <Box s={s} at={c(28)} x={CARD_X} y={420} w={CARD_W} h={300} color={GOLD} bg="rgba(5,8,15,0.82)">
        <div style={{ display: "flex", gap: 60, marginBottom: 22 }}>{["temple", "church", "mosque"].map((n, i) => <div key={n} style={{ opacity: on(s, c(28) + 0.8 + i * 0.4, 0.4) }}><Icon name={n} size={96} color={GOLD} /></div>)}</div>
        <T size={44}>Place of worship?</T><T size={38} color={GOLD}>Religious character stays the same</T>
      </Box>
      <Box s={s} at={c(29)} x={CARD_X} y={760} w={CARD_W} h={260} color={SKY} bg="rgba(5,8,15,0.82)">
        <div style={{ marginBottom: 16 }}><Icon name="search" size={90} color={SKY} /></div>
        <T size={44}>FCRA investigation</T><T size={38} color={SKY}>needs the Centre's prior approval</T>
      </Box>
    </>
  ) },
  { id: "status", from: 30, render: (s) => {
    const ks = [on(s, c(31), 0.8), on(s, c(32), 0.8), on(s, c(33), 0.8), on(s, c(33) + 3.3, 0.8)];
    const cells: [string, string, string, number][] = [["25 March 2026", "Introduced · Lok Sabha", SKY, c(31)], ["JPC · 31 MPs", "21 Lok Sabha + 10 Rajya Sabha", VIOLET, c(32)], ["Report due", "Winter Session · week 1", GOLD, c(33)], ["Then", "Debate & vote", GREEN, c(33) + 3.3]];
    return (
      <>
        <Stage s={s} hue={SKY} />
        <Head s={s} at={c(30)} kicker="Status" title="BILL *EKKADA?*" color={SKY} size={104} />
        <Scene3D cam={frame([0, 1.0, 0], 22, 0.3, sway(s, 0.2), 600)} shadowSize={6} ground={0.3}>
          <Stairs labels={["LS", "JPC", "REPORT", "VOTE"]} ks={ks} color="#2F6FA8" position={[0, 0, 0]} stepW={1.25} labelSize={0.24} />
        </Scene3D>
        {cells.map(([t, sub, col, at], i) => (
          <Box key={t} s={s} at={at} x={i % 2 ? 555 : 90} y={i < 2 ? 790 : 945} w={435} h={140} color={col} bg="rgba(5,8,15,0.85)"><T size={38}>{t}</T><div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 25, color: "rgba(255,255,255,0.75)", marginTop: 8 }}>{sub}</div></Box>
        ))}
      </>
    );
  } },
  { id: "government", from: 34, render: (s) => (
    <>
      <Stage s={s} hue={GREEN} />
      <Head s={s} at={c(34)} kicker="Two sides · 1" title="GOVERNMENT *SIDE*" color={GREEN} size={92} />
      <Scene3D cam={frame([0, 1.8, 0], 22, 0.12, sway(s, 0.2), 580)} ground={0.3}>
        <Balance tilt={lerp(0, -0.22, on(s, c(35), 1.2)) + 0.03 * Math.sin(s * 1.4)} color={GREEN} />
      </Scene3D>
      <IconCard s={s} at={c(35)} x={CARD_X} y={800} w={CARD_W} h={110} icon="people" title="Donation came for the people" size={38} small color={GREEN} />
      <IconCard s={s} at={c(36)} x={CARD_X} y={925} w={CARD_W} h={110} icon="lock" title="No misuse after de-registration" size={38} small color={GREEN} />
    </>
  ) },
  { id: "critics", from: 37, render: (s) => (
    <>
      <Stage s={s} hue={CORAL} />
      <Head s={s} at={c(37)} kicker="Two sides · 2" title="CRITICS *SIDE*" color={CORAL} size={100} />
      <Scene3D cam={frame([0, 1.8, 0], 26, 0.12, sway(s, 0.2), 545)} ground={0.3}>
        <Balance tilt={lerp(-0.22, 0.22, on(s, c(37), 1.2)) + 0.03 * Math.sin(s * 1.4)} color={CORAL} />
      </Scene3D>
      <IconCard s={s} at={c(37) + 1.0} x={CARD_X} y={700} w={CARD_W} h={95} icon="crown" title="Cancels + takes assets = full power" size={34} small color={CORAL} />
      <IconCard s={s} at={c(39)} x={CARD_X} y={805} w={CARD_W} h={95} icon="pressure" title="Could be a tool against NGOs" size={36} small color={CORAL} />
      <Stamp text="“DRACONIAN”" s={s} at={c(40) + 0.3} x={540} y={965} size={60} rot={-5} />
      <Chip text="Christian organisations opposed" s={s} at={c(41) + 0.5} y={1050} color={GOLD} solid size={28} />
    </>
  ) },
  { id: "end", from: 42, render: (s) => (
    <>
      <Stage s={s} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 330, display: "flex", justifyContent: "center", alignItems: "center", gap: 30, opacity: until(s, c(43) - 0.1) }}>
        {[["eye", "TRANSPARENCY", GREEN], ["lock", "CONTROL", CORAL]].map(([icon, t, col], i) => {
          const a = pop(s, c(42) + 1.4 + i * 1.3, 0.5);
          return <React.Fragment key={t}>{i ? <T size={60} color="rgba(255,255,255,0.6)">vs</T> : null}<div style={{ ...glass, width: 400, height: 360, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, border: `3px solid ${col}`, opacity: clamp01(a), transform: `scale(${Math.max(0, a)})` }}><Icon name={icon} size={140} color={col} /><T size={44}>{t}</T></div></React.Fragment>;
        })}
      </div>
      <div style={{ opacity: until(s, c(43) - 0.1) }}><Chip text="Comment lo cheppandi" s={s} at={c(42) + 4.4} y={780} color={SKY} solid size={34} /></div>
      <IndiaMap x={190} y={240} w={700} s={s} draw={on(s, c(43), 1.6)} base="#0D1521" strokeOp={0.2} glow={0.7} opacity={0.4 * on(s, c(43), 0.5)} />
      <div style={{ opacity: on(s, c(43), 0.3) }}><Kinetic text="FOLLOW" s={s} at={c(43)} y={330} size={90} spacing="0.2em" weight={600} /></div>
      <Kinetic text="UPSC UNIQUE / *RANGER*" s={s} at={c(43) + 0.3} y={460} size={130} />
      <Chip text="for more content" s={s} at={c(43) + 1.0} y={860} color={GOLD} solid size={40} />
    </>
  ) },
];

// ---------- timeline ----------
const fr = (t: number) => Math.round(t * FPS);
export const FILM_FRAMES = fr(VO_SECONDS);
const start = (i: number) => (i === 0 ? 0 : c(SHOTS[i].from) - 0.05);
const end = (i: number) => (i + 1 < SHOTS.length ? start(i + 1) : VO_SECONDS);
export const SHOT_FRAMES = SHOTS.map((sh, i) => ({ id: sh.id, from: fr(start(i)), dur: fr(end(i)) - fr(start(i)) }));

const rich = (t: string) => t.split("*").map((part, i) => (i % 2 ? <O key={i}>{part}</O> : <React.Fragment key={i}>{part}</React.Fragment>));
const CaptionBand: React.FC<{ s: number }> = ({ s }) => {
  let i = -1;
  for (let k = 0; k < TIMES.length; k++) if (TIMES[k] <= s + 1e-6) i = k;
  if (i < 0) return null;
  const k = clamp01((s - TIMES[i]) / 0.1);
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1110, height: 420, background: "linear-gradient(rgba(5,8,15,0), rgba(5,8,15,0.55) 30%, rgba(5,8,15,0.55) 70%, rgba(5,8,15,0))" }} />
      <Caption opacity={k}>{rich(LINES[i])}</Caption>
    </>
  );
};
const Watermark: React.FC = () => <div style={{ position: "absolute", right: 56, top: 92, fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: "0.03em", color: "rgba(255,255,255,0.55)", textShadow: "0 1px 6px rgba(0,0,0,0.5)" }}>UPSC Unique Ranger</div>;

const ShotView: React.FC<{ i: number }> = ({ i }) => {
  const f = useCurrentFrame();
  const { from, dur } = SHOT_FRAMES[i];
  const s = (from + f) / FPS;
  return <AbsoluteFill style={{ background: INK, opacity: clamp01(f / 4 + 0.25) }}>{SHOTS[i].render(s, clamp01(f / Math.max(1, dur - 1)))}</AbsoluteFill>;
};
export const FcraFilm: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: INK }}>
      {SHOTS.map((sh, i) => (
        <Sequence key={sh.id} from={SHOT_FRAMES[i].from} durationInFrames={SHOT_FRAMES[i].dur} name={sh.id}><ShotView i={i} /></Sequence>
      ))}
      <Grain frame={f} opacity={0.06} />
      <CaptionBand s={f / FPS} />
      <Watermark />
    </AbsoluteFill>
  );
};
/** One shot, fully built (its last moment), for the frames preview: props { shot }. */
export const FcraShotStill: React.FC<{ shot: number }> = ({ shot }) => {
  const { from, dur } = SHOT_FRAMES[shot];
  const s = (from + dur - 3) / FPS;
  return (
    <AbsoluteFill style={{ background: INK }}>
      <AbsoluteFill>{SHOTS[shot].render(s, 1)}</AbsoluteFill>
      <CaptionBand s={s} />
      <Watermark />
    </AbsoluteFill>
  );
};
