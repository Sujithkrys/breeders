// IAS officer — powers, ranks, duties: 9:16 film (1080x1920).
// Script: films/ias-explained/script-v4-5min-powers.txt. Captions are the script split into short lines.
// Until the voice-over is recorded, caption times are PROVISIONAL (from word counts); every shot and cue is keyed to
// caption indexes, so replacing TIMES with the aligned starts re-times the whole film.
import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import { MapShot } from "../kit/MapShot";
import { camAt, clamp01, easeOut, lerp, lerp3, sm } from "../kit/motion";
import { Caption, Grain, MONO, O, SANS } from "../kit/ui";
import { Chip, CORAL, GOLD, IndiaMap, INK, Kinetic, on, Paper, pop, SKY, Stage, Stamp } from "../article-1-v2/gfx";
import { BallotBox, Balance, Cam, Cap, Classical, Coins, Crowd, Diorama, Fields, Flood, Funnel, Gavel, metal, Mountains, Scene3D, Shield, Slab, SteelFrame, StepsDepth, Text3D, V3 } from "./three3d";

export const FPS = 30;
const GREEN = "#5EE6A8";
const VIOLET = "#B49CFF";

// ---------- captions (script split into lines; *…* = sky blue) ----------
const LINES: string[] = [
  "Oka district lo *curfew* pettali — evaru order istaru?", // 0
  "*Floods* vasthe — rescue evaru lead chestaru?",
  "*Election* — evaru conduct chestaru?",
  "Answer okkate — *District Collector*.",
  "Aa Collector oka *IAS officer*.",
  "Ivala IAS officer powers — *district nunchi Delhi varaku* — complete ga chuddam.", // 5
  "IAS ante *Indian Administrative Service*.",
  "Idi *All India Service* — *Article 312*.",
  "IAS officer ni *President* appoint chestaru.",
  "Pani chesedi oka *state cadre* lo.",
  "Eligibility — *any degree*.", // 10
  "Age *21 nunchi 32* — OBC ki 35, SC, ST ki 37 varaku.",
  "Select avvadam — *UPSC Civil Services* exam.",
  "*Prelims, Mains, Interview*.",
  "Lakhs mandi apply chestaru — IAS posts *dadapu 180* matrame.",
  "Training — Mussoorie lo, *LBSNAA* lo.", // 15
  "Mundu IPS, IFS tho kalisi *Foundation Course*,",
  "tarvata oka samvatsaram district lo *field training*.",
  "Cadre — konthamandi *sontha state* ki, ekkuva mandi *vere states* ki.",
  "Anduke Telugu officers ni *Bihar* lo, *North East* lo kuda chustam.",
  "Ranks — *Sub-Collector*, *District Collector*,", // 20
  "Secretary, Principal Secretary, *Chief Secretary*.",
  "Centre lo — Joint Secretary, Secretary, top lo *Cabinet Secretary*.",
  "Ippudu main part — *powers*.",
  "Collector ki *moodu topilu* untayi —",
  "*Collector*, *District Magistrate*, *District Election Officer*.", // 25
  "Mundu Collector ga — *Revenue powers*.",
  "District lo prati acre *bhoomi record* — Collector supervision lo.",
  "*Land revenue*, government dues recovery.",
  "*Land acquisition* — highways, projects kosam bhoomi teesukovadam,",
  "*compensation* decide cheyyadam.", // 30
  "Government bhoomi *kabza* aithe — kaapaadatam.",
  "Revenue cases lo appeals vinadam — *Collector court*.",
  "Rendu — *District Magistrate* ga law and order.",
  "Police Act prakaram district police administration *DM general control* lo untundi.",
  "Prohibitory orders — paata *Section 144*, ippudu BNSS lo *Section 163*.", // 35
  "*Unlawful assembly* ni disperse cheyyamani order —",
  "avasaram aithe *armed forces* help adagochu.",
  "Pedda incidents meeda *magisterial inquiry* order cheyyochu.",
  "State government empower chesthe — *National Security Act* kinda detention order kuda ivvochu.",
  "*Arms licence* ichche authority kuda District Magistrate.", // 40
  "Gurthu pettukondi — Hyderabad, Visakhapatnam lanti *commissionerate* cities lo",
  "ee magisterial powers *Police Commissioner* ki untayi.",
  "Moodu — *Disaster Management*.",
  "District Disaster Management Authority ki *Chairperson Collector*.",
  "*Evacuation order* ivvochu.", // 45
  "Avasaram aithe private buildings, vehicles ni kuda *requisition* cheyyochu.",
  "COVID time lo *containment zones* decide chesindi kuda Collectors.",
  "Naalugu — *Elections*.",
  "*District Election Officer* Collector.",
  "Saadharanam ga Lok Sabha constituency ki *Returning Officer* kuda Collector.", // 50
  "Voter list, polling stations, counting, *Model Code of Conduct* — anni.",
  "Aidu — *Development*.",
  "Central, state schemes — *Upadhi Hami*, ration distribution, hospitals, schools —",
  "anni district lo Collector *review* chestaru.",
  "*Census 2027* lo district Principal Census Officer kuda Collector.", // 55
  "Prati *Monday* — AP lo *PGRS*, Telangana lo *Prajavani* —",
  "prajala samasyalu direct ga vintaru.",
  "Ippudu *Secretariat* powers.",
  "*Secretary* — oka department mottaniki administrative head.",
  "Policies, bills draft chestaru.", // 60
  "Department budget kharchu ki accountable — *Public Accounts Committee* mundu answer cheyyali.",
  "*Chief Secretary* — state administration mottaniki head.",
  "State cabinet ki secretary. Disaster time lo *State Executive Committee* ki chairman.",
  "*Cabinet Secretary* — Union Cabinet ki secretary.",
  "*Committee of Secretaries* ki chairman.", // 65
  "Senior officers postings recommend chese *Civil Services Board* ki kuda head.",
  "Kaani ee powers ki *limits* unnayi.",
  "*Minister decide* chestaru — *officer implement* chestaru.",
  "Prati order ni High Court lo *Article 226* kinda challenge cheyyochu.",
  "*RTI* tho prajalu prashninchochu.", // 70
  "*Political neutrality* tappanisari — All India Services Conduct Rules.",
  "Protection — *Article 311*.",
  "Appoint chesina authority kante takkuva authority *dismiss cheyyaledu*.",
  "State *suspend, transfer* cheyyochu — kaani dismiss cheyyalante *Centre* decision kavali.",
  "Salary — starting basic pay *56,100*.", // 75
  "Chief Secretary ki *2,25,000*. Cabinet Secretary ki *2,50,000*.",
  "Challenges kuda unnayi — *frequent transfers*, political pressure, chala ekkuva work load.",
  "Ayina — *lakhs mandi jeevitalni* maarche avakasam inka e job lo raadu.",
  "Anduke Sardar Vallabhbhai Patel All India Services ni *“Steel Frame of India”* annaru.",
  "Mee dream IAS aithe — ee video *save* cheskondi, friends ki *share* cheyyandi.", // 80
  "Follow *UPSC Unique Ranger* for more content.",
];
// Line starts (s) in films/ias-explained/audio/ias-vo.mp3 (ElevenLabs batches 1-3 joined with 0.35 s gaps), from a DTW
// alignment of each batch against its script lines, every start snapped to a real pause.
export const TIMES: number[] = [0.0, 3.66, 6.7, 9.19, 12.13, 14.74, 20.55, 23.83, 27.77, 30.76, 33.17, 35.46, 42.28, 45.88, 48.34, 53.69, 57.08, 60.66, 63.94, 68.42, 72.67, 75.88, 79.33, 84.35, 86.78, 88.83, 92.77, 95.49, 99.58, 102.38, 106.41, 108.29, 110.96, 114.48, 118.26, 124.22, 131.7, 134.75, 137.59, 141.33, 147.08, 150.55, 155.19, 158.62, 161.02, 165.15, 166.99, 171.22, 175.53, 177.36, 179.78, 184.45, 190.07, 191.81, 198.02, 200.75, 205.7, 209.85, 212.4, 214.58, 218.58, 220.85, 225.97, 229.63, 235.31, 238.51, 240.57, 245.34, 247.87, 251.6, 256.78, 259.29, 264.14, 267.08, 271.18, 277.31, 281.47, 287.68, 293.69, 298.67, 304.58, 309.07];
export const VO_SECONDS = 312.05;
const c = (i: number) => TIMES[i];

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
  <Box s={s} at={at} x={x} y={y} w={w} h={h} color={color} row from={[-60, 0]}>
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

// India map point (map svg units, y down)
const MP = (lon: number, lat: number): [number, number] => [(lon - 68.11) * 0.92718 * 30.02, 909.7 - (lat - 6.75) * 30.02];
// map-world projection used by MapShot line sets: x = (lon - 62)·cos22°, y = lat - 2
const PJ = (lon: number, lat: number): [number, number] => [(lon - 62) * Math.cos((22 * Math.PI) / 180), lat - 2];
const arc = (a: [number, number], b: [number, number], bulge: number): [number, number][] =>
  Array.from({ length: 24 }, (_, i) => { const t = i / 23; const mx = (a[0] + b[0]) / 2 - (b[1] - a[1]) * bulge, my = (a[1] + b[1]) / 2 + (b[0] - a[0]) * bulge; return PJ((1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * mx + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * my + t * t * b[1]); });
const CARD_X = 90, CARD_W = 900;
/** Camera that puts `center` at screen height `screenY` (px of 1920), at distance d, elevation el, azimuth az. */
const frame = (center: V3, d: number, el: number, az: number, screenY = 480, fov = 30): Cam => {
  const up = ((960 - screenY) / 960) * d * Math.tan((fov * Math.PI) / 360);
  const look: V3 = [center[0], center[1] - up, center[2]];
  return { pos: [look[0] + d * Math.sin(az) * Math.cos(el), look[1] + d * Math.sin(el), look[2] + d * Math.cos(az) * Math.cos(el)], look, fov };
};
const sway = (s: number, a = 0.25, sp = 0.25) => a * Math.sin(s * sp);

// ---------- shots (keyed to caption indexes) ----------
type Shot = { id: string; from: number; render: (s: number, p: number) => React.ReactNode };
export const SHOTS: Shot[] = [
  { id: "hook", from: 0, render: (s) => {
    const out = on(s, c(3), 0.4), rise = easeOut((s - c(3)) / 0.9);
    const q = (i: number, icon: string, label: string, color: string) => {
      const a = pop(s, c(i), 0.5);
      return (
        <div key={i} style={{ position: "absolute", left: 160, top: 210 + i * 150, width: 760, height: 124, ...glass, background: "rgba(5,8,15,0.7)", border: `3px solid ${color}`, display: "flex", alignItems: "center", gap: 34, padding: "0 40px", opacity: clamp01(a) * (1 - out), transform: `scale(${Math.max(0, a)})`, boxShadow: `0 0 50px ${color}44` }}>
          <Icon name={icon} size={84} color={color} /><T size={64}>{label}</T>
        </div>
      );
    };
    return (
      <>
        <Stage s={s} hue={CORAL} />
        <Scene3D cam={frame([0, 1.6, 0], 30, 0.5, 0.7 + s * 0.05, 760)} shadowSize={6}>
          <Diorama s={s} grow={easeOut((s - 0.2) / 1.4)} />
          {rise > 0 ? <group position={[0, 3.0 + 0.6 * rise, 0]} rotation={[0, 0.7 + s * 0.05, 0]} scale={rise}>
            <Text3D text="DISTRICT" size={0.7} depth={0.28} position={[0, 1.0, 0]} color="#E9C46A" />
            <Text3D text="COLLECTOR" size={0.7} depth={0.28} position={[0, 0, 0]} color="#E9C46A" />
          </group> : null}
        </Scene3D>
        {q(0, "curfew", "CURFEW?", CORAL)}{q(1, "flood", "FLOODS?", SKY)}{q(2, "ballot", "ELECTION?", GOLD)}
        <Chip text="An IAS officer" s={s} at={c(4)} y={1010} color={SKY} solid size={44} />
      </>
    );
  } },
  { id: "delhi", from: 5, render: (s, p) => {
    const k = sm(p, 0.1, 0.9);
    const A = camAt(80.4, 16.6, [0, 22, 20], 34), B = camAt(77.2, 28.6, [0, 22, 20], 34);
    return (
      <>
        <MapShot fast spec={{ cam: { pos: lerp3(A.pos, B.pos, k), look: lerp3(A.look, B.look, k), fov: 34 }, look: { dimOthers: 0.75 }, outline: { color: "#FFFFFF", width: 1.4, glow: true }, borders: { color: "#FFFFFF", width: 1.1, opacity: 0.45 }, fog: [30, 80], clouds: 0.2,
          labels: [{ lon: 80.6, lat: 16.5, text: "District", size: 54, opacity: 1 - sm(p, 0.3, 0.6) }, { lon: 77.21, lat: 28.61, text: "New Delhi", size: 64, opacity: sm(p, 0.6, 0.9) }] }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 520, background: "linear-gradient(rgba(5,8,15,0.9) 40%, transparent)" }} />
        <Kinetic text="DISTRICT / *→ DELHI*" s={s} at={c(5) + 0.2} y={210} size={120} hi={GOLD} />
      </>
    );
  } },
  { id: "ias", from: 6, render: (s) => {
    const a = easeOut((s - c(6)) / 0.9);
    return (
      <>
        <Stage s={s} />
        <Scene3D cam={frame([0, 1.4, 0], 21, 0.18, sway(s, 0.35, 0.4), 380)} shadowSize={5}>
          <group position={[0, 1.4, 0]} rotation={[0, lerp(-1.2, 0, a) + sway(s, 0.12, 0.6), 0]} scale={Math.max(0.01, a)}>
            <Text3D text="IAS" size={1.9} depth={0.6} bevel={0.06} color="#5CC8FF" />
          </group>
        </Scene3D>
        <div style={{ position: "absolute", left: 60, right: 60, top: 510, textAlign: "center", opacity: on(s, c(6) + 0.4, 0.4) }}><T size={58}>Indian <span style={{ color: SKY }}>Administrative</span> Service</T></div>
        <IconCard s={s} at={c(7)} x={CARD_X} y={590} w={CARD_W} h={105} icon="shield" title="All India Service · Art. 312" size={38} small color={SKY} />
        <PhotoCard s={s} at={c(8)} src="archive/ias/president-ias-2020.jpg" x={CARD_X} y={712} w={CARD_W} h={285} pos="50% 62%" zoom={[1.25, 1.4]} color={GOLD}
          label={<>Appointed by the <span style={{ color: GOLD }}>President</span></>} credit="President Murmu with IAS officers · PIB / GODL-India" />
        <IconCard s={s} at={c(9)} x={CARD_X} y={1012} w={CARD_W} h={86} icon="pin" title="Works in a state cadre" size={36} small color={GREEN} />
      </>
    );
  } },
  { id: "eligibility", from: 10, render: (s) => (
    <>
      <Stage s={s} hue={GREEN} />
      <Head s={s} at={c(10)} kicker="Eligibility" title="WHO CAN *APPLY?*" color={GREEN} />
      <Scene3D cam={frame([0, 0.8, 0], 17, 0.35, 0.3, 610)} ground={0.3}>
        <group position={[0, 0.9 + 0.08 * Math.sin(s * 1.5), 0]} scale={easeOut((s - c(10)) / 0.8)}><Cap s={s} /></group>
      </Scene3D>
      <Box s={s} at={c(10) + 0.3} x={CARD_X} y={760} w={420} h={300} color={SKY}><T size={50}>ANY</T><T size={50}>DEGREE</T><M>Final-year can apply</M></Box>
      <Box s={s} at={c(11)} x={570} y={760} w={420} h={300} color={GOLD}><T size={62}>21–32</T><M color={GOLD}>Age</M><M>OBC 35 · SC/ST 37</M></Box>
    </>
  ) },
  { id: "exam", from: 12, render: (s) => (
    <>
      <Stage s={s} hue={VIOLET} />
      <Chip text="UPSC Civil Services" s={s} at={c(12)} y={200} color={VIOLET} solid size={36} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 290, display: "flex", justifyContent: "center", gap: 18 }}>
        {[["PRELIMS", SKY], ["MAINS", GOLD], ["INTERVIEW", GREEN]].map(([t, col], i) => {
          const a = pop(s, c(13) + i * 0.77, 0.45);
          return <div key={t} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, color: "#fff", border: `3px solid ${col}`, background: `${col}26`, borderRadius: 18, padding: "16px 24px", opacity: clamp01(a), transform: `scale(${Math.max(0, a)})` }}>{i + 1}. {t}</div>;
        })}
      </div>
      <Scene3D cam={frame([0, 1.8, 0], 22.5, 0.38, sway(s, 0.3), 770)} ground={0.25}>
        <Funnel s={s} k={on(s, c(12), 1.6)} />
      </Scene3D>
      <div style={{ position: "absolute", left: 0, right: 0, top: 410, textAlign: "center", opacity: on(s, c(14), 0.4) }}><T size={52}>LAKHS APPLY</T></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1000, textAlign: "center", opacity: on(s, c(14) + 0.6, 0.4) }}><T size={64} color={GOLD}>≈ 180 IAS</T></div>
    </>
  ) },
  { id: "training", from: 15, render: (s) => {
    const step = (i: number, at: number, t: string, sub: string, color: string) => (
      <div key={t} style={{ position: "absolute", left: 110, top: 730 + i * 125, width: 880, display: "flex", alignItems: "center", gap: 28, opacity: on(s, at, 0.4), transform: `translateX(${lerp(60, 0, on(s, at, 0.4))}px)` }}>
        <div style={{ width: 80, height: 80, borderRadius: "50%", background: color, color: INK, fontFamily: SANS, fontWeight: 800, fontSize: 42, display: "flex", alignItems: "center", justifyContent: "center", flex: "0 0 auto" }}>{i + 1}</div>
        <div><T size={44}>{t}</T><M>{sub}</M></div>
      </div>
    );
    return (
      <>
        <Stage s={s} hue={GREEN} />
        <Scene3D cam={frame([0, 1.2, -0.8], 25, 0.3, 0.35 + sway(s, 0.15), 420)} shadowSize={8}>
          <Mountains />
          <Classical position={[0, 0, 1.2]} scale={0.8} k={easeOut((s - c(15)) / 1.0)} />
          <Slab w={7} d={6} h={0.3} color="#2D4A36" position={[0, 0, -0.5]} />
        </Scene3D>
        <Chip text="LBSNAA · Mussoorie" s={s} at={c(15) + 0.3} y={620} color={GOLD} solid size={34} />
        {step(0, c(16), "Foundation Course", "With IPS, IFS & others", SKY)}
        {step(1, c(16) + 0.6, "IAS Professional Training", "At LBSNAA", GOLD)}
        {step(2, c(17), "District Training", "1 year in the field", GREEN)}
      </>
    );
  } },
  { id: "cadre", from: 18, render: (s, p) => {
    const k1 = on(s, c(19), 0.8), k2 = on(s, c(19) + 0.4, 0.8);
    const AP: [number, number] = [79.6, 16.8];
    return (
      <>
        <MapShot fast spec={{ cam: { ...camAt(84, 19.5, [0, 44, 28], 34), pos: lerp3(camAt(84, 19.5, [3, 44, 30], 34).pos, camAt(84, 19.5, [-3, 42, 28], 34).pos, p) },
          look: { dimOthers: 0.7, tint: { "Andhra Pradesh": SKY, Telangana: SKY, Bihar: GOLD, Assam: GOLD, Meghalaya: GOLD }, tintAmount: 0.55 }, outline: { color: "#FFFFFF", width: 1.2 }, borders: { color: "#FFFFFF", width: 1.0, opacity: 0.4 }, fog: [40, 110],
          lines: [{ rings: [arc(AP, [85.3, 25.7], 0.2).slice(0, Math.max(2, Math.round(24 * k1)))], color: GOLD, width: 4, opacity: k1 > 0 ? 1 : 0, glow: true },
                  { rings: [arc(AP, [91.5, 26.0], -0.25).slice(0, Math.max(2, Math.round(24 * k2)))], color: GOLD, width: 4, opacity: k2 > 0 ? 1 : 0, glow: true }],
          labels: [{ lon: 79.6, lat: 16.5, text: "AP · Telangana", size: 44, opacity: on(s, c(18) + 0.3, 0.4) }, { lon: 85.3, lat: 25.9, text: "Bihar", size: 44, opacity: k1 }, { lon: 91.8, lat: 26.3, text: "North East", size: 44, opacity: k2 }] }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 420, background: "linear-gradient(rgba(5,8,15,0.85) 40%, transparent)" }} />
        <Chip text="Cadre allocation" s={s} at={c(18)} y={200} color={SKY} solid size={34} />
        <Box s={s} at={c(18) + 0.3} x={70} y={880} w={460} h={190} color={SKY} bg="rgba(5,8,15,0.8)"><T size={44}>INSIDERS</T><M color={SKY}>Own state · fewer</M></Box>
        <Box s={s} at={c(18) + 1.2} x={550} y={880} w={460} h={190} color={GOLD} bg="rgba(5,8,15,0.8)"><T size={44}>OUTSIDERS</T><M color={GOLD}>Other states · most</M></Box>
      </>
    );
  } },
  { id: "ranks", from: 20, render: (s) => {
    const STATE = ["Sub-Collector", "District Collector", "Secretary", "Principal Secretary", "Chief Secretary"];
    const CENTRE = ["Joint Secretary", "Secretary", "Cabinet Secretary"];
    const ks = [c(20) + 0.9, c(20) + 1.95, c(21), c(21) + 0.95, c(21) + 2.2].map((t) => easeOut((s - t) / 0.6));
    const kc = [c(22) + 0.9, c(22) + 2.1, c(22) + 3.6].map((t) => easeOut((s - t) / 0.6));
    const pan = easeOut((s - c(22)) / 1.2);
    return (
      <>
        <Stage s={s} hue={GOLD} />
        <Scene3D cam={frame([lerp(0, 7, pan), 1.4, -1.6], 21, 0.4, -0.35 + sway(s, 0.08), 600)} shadowSize={10} light={[4, 14, 10]}>
          <StepsDepth labels={STATE} ks={ks} color="#2C7FB4" />
          <StepsDepth labels={CENTRE} ks={kc} color="#6E56C9" position={[7, 0, 0]} />
        </Scene3D>
        <div style={{ opacity: 1 - pan }}><Chip text="State" s={s} at={c(20)} y={200} color={SKY} solid size={36} /></div>
        <div style={{ opacity: pan }}><Chip text="Centre" s={s} at={c(22)} y={200} color={VIOLET} solid size={36} /></div>
      </>
    );
  } },
  { id: "hats", from: 23, render: (s) => {
    const ROLE = [0, 0.8, 2.13];
    const k = (i: number) => easeOut((s - c(25) - ROLE[i]) / 0.7);
    return (
      <>
        <Stage s={s} hue={GOLD} />
        <Kinetic text="THE *POWERS*" s={s} at={c(23)} y={190} size={120} hi={GOLD} />
        <Chip text="One officer · three roles" s={s} at={c(24)} y={350} color={GOLD} size={32} />
        <Scene3D cam={frame([0, 0.9, 0], 23, 0.3, sway(s, 0.15), 620)} shadowSize={6}>
          {[0, 1, 2].map((i) => <group key={i} position={[(i - 1) * 2.5, 0, 0]} scale={Math.max(0.01, k(i))}>
            <mesh position={[0, 0.2, 0]} material={metal(["#2C7FB4", "#B8473F", "#2E9E6B"][i], 0.35, 0.15)} castShadow receiveShadow><cylinderGeometry args={[0.95, 1.05, 0.4, 48]} /></mesh>
            <group position={[0, 0.4, 0]} rotation={[0, s * 0.6 + i, 0]}>
              {i === 0 ? <group scale={0.32}><Fields s={s} k={1} /></group> : i === 1 ? <Shield color="#FF6B6B" position={[0, 1.0, 0]} scale={0.6} /> : <BallotBox k={1} scale={0.55} />}
            </group>
          </group>)}
        </Scene3D>
        {[["COLLECTOR", "Revenue", SKY], ["DISTRICT MAGISTRATE", "Law & order", CORAL], ["ELECTION OFFICER", "Elections", GREEN]].map(([t, sub, col], i) => (
          <Box key={t} s={s} at={c(25) + ROLE[i]} x={40 + i * 340} y={860} w={320} h={210} color={col}><T size={i ? 34 : 38}>{t}</T><M color={col}>{sub}</M></Box>
        ))}
      </>
    );
  } },
  { id: "revenue", from: 26, render: (s) => {
    const items: [number, string, string, string][] = [[27, "land", "Land records", "Every acre in the district"], [28, "rupee", "Land revenue & dues", "Government dues recovery"], [29, "road", "Land acquisition", "Projects + compensation"], [31, "lock", "Protects govt land", "Against encroachment"], [32, "gavel", "Collector court", "Revenue appeals"]];
    return (
      <>
        <Stage s={s} hue={SKY} />
        <Head s={s} at={c(26)} kicker="Power 1 · As Collector" title="*REVENUE*" />
        <Scene3D cam={frame([0, 0, 0], 27, 0.72, 0.6 + s * 0.04, 500)} shadowSize={5}>
          <Fields s={s} k={on(s, c(27) + 0.3, 0.8)} />
        </Scene3D>
        {items.map(([i, icon, t, sub], k) => <IconCard key={t} s={s} at={c(i)} x={CARD_X} y={640 + k * 92} w={CARD_W} h={84} icon={icon} title={t} sub={sub} size={32} small color={k === 4 ? GOLD : SKY} />)}
      </>
    );
  } },
  { id: "dm", from: 33, render: (s) => {
    const a = easeOut((s - c(33) - 0.2) / 0.9);
    return (
      <>
        <Stage s={s} hue={CORAL} />
        <Head s={s} at={c(33)} kicker="Power 2" title="DISTRICT / *MAGISTRATE*" color={CORAL} size={100} />
        <Scene3D cam={frame([0, 1.5, 0], 22, 0.12, sway(s, 0.25, 0.4), 680)} ground={0.3}>
          <Shield color="#FF6B6B" label="DM" labelSize={0.75} position={[0, 1.5, 0]} rotation={[0, lerp(-1.4, 0, a) + sway(s, 0.15, 0.7), 0]} scale={Math.max(0.01, a)} />
        </Scene3D>
        <Box s={s} at={c(34)} x={CARD_X} y={890} w={CARD_W} h={200} color={GOLD} bg="rgba(5,8,15,0.75)">
          <T size={44}>District police administration</T>
          <T size={44} color={GOLD}>under the DM's general control</T>
          <M>Police Act, 1861 · Section 4</M>
        </Box>
      </>
    );
  } },
  { id: "s163", from: 35, render: (s) => {
    const fall = easeOut((s - c(35) - 3.45) / 1.0), rise = easeOut((s - c(35) - 4.6) / 0.9);
    return (
      <>
        <Stage s={s} hue={GOLD} />
        <Chip text="Prohibitory orders" s={s} at={c(35)} y={200} color={GOLD} solid size={32} />
        <Scene3D cam={frame([0, 1.6, 0], 18, 0.15, sway(s, 0.2), 450)} ground={0.3}>
          <group position={[lerp(0, -0.6, fall), 1.6 - 2.2 * fall * fall, 0]} rotation={[fall * 1.2, 0, fall * 0.8]} scale={Math.max(0.01, (1 - fall * 0.6) * easeOut((s - c(35) - 1.6) / 0.6))}>
            <Text3D text="§144" size={1.1} depth={0.35} color="#9AA7B8" />
          </group>
          {rise > 0 ? <group position={[0, lerp(-1, 1.6, rise), 0.4]} scale={rise}><Text3D text="§163" size={1.25} depth={0.4} bevel={0.04} color="#E9C46A" /></group> : null}
        </Scene3D>
        <div style={{ position: "absolute", left: 0, right: 0, top: 620, textAlign: "center", opacity: on(s, c(35), 0.4) }}><M size={30}>CrPC → BNSS, 2023</M></div>
        <Paper s={s} at={c(35) + 5.0} x={110} y={720} w={860} rot={-1.2} pad={40} lines={[
          { text: "BHARATIYA NAGARIK SURAKSHA SANHITA, 2023", mono: true, size: 22, color: "#6B5A3A", gap: 0 },
          { text: "Section 163", size: 72, weight: 700, gap: 14 },
          { text: "Power to issue order in urgent cases of nuisance or apprehended danger.", size: 32, gap: 10, hiAt: c(35) + 5.6 },
        ]} />
      </>
    );
  } },
  { id: "magistrate-more", from: 36, render: (s) => (
    <>
      <Stage s={s} hue={CORAL} />
      <Chip text="More magistrate powers" s={s} at={c(36)} y={200} color={CORAL} solid size={32} />
      <Scene3D cam={frame([0, 0.7, 0], 12, 0.32, 0.5 + sway(s, 0.1), 400)} ground={0.3}>
        <Gavel k={Math.abs(Math.sin(Math.max(0, s - c(36)) * 1.6))} />
      </Scene3D>
      <IconCard s={s} at={c(36)} x={CARD_X} y={600} w={CARD_W} h={115} icon="people" title="Disperse unlawful assembly" sub="Can seek armed forces' help" size={36} color={CORAL} />
      <IconCard s={s} at={c(38)} x={CARD_X} y={725} w={CARD_W} h={115} icon="search" title="Magisterial inquiry" sub="Into major incidents" size={36} color={GOLD} />
      <IconCard s={s} at={c(39)} x={CARD_X} y={850} w={CARD_W} h={115} icon="lock" title="NSA detention order" sub="When empowered by the state" size={36} color={VIOLET} />
      <IconCard s={s} at={c(40)} x={CARD_X} y={975} w={CARD_W} h={115} icon="card" title="Arms licence" sub="DM is the licensing authority" size={36} color={SKY} />
    </>
  ) },
  { id: "commissionerate", from: 41, render: (s, p) => (
    <>
      <MapShot fast spec={{ cam: { ...camAt(80.9, 15.5, [0, 18, 13], 34), pos: lerp3(camAt(80.9, 15.5, [1.5, 19, 14], 34).pos, camAt(80.9, 15.5, [-1.5, 17, 12], 34).pos, p) },
        look: { dimOthers: 0.75, tint: { "Andhra Pradesh": SKY, Telangana: SKY }, tintAmount: 0.25 }, outline: { color: "#FFFFFF", width: 1.2 }, borders: { color: "#FFFFFF", width: 1.0, opacity: 0.5 }, fog: [20, 50],
        labels: [{ lon: 78.49, lat: 17.39, text: "Hyderabad", size: 50, dot: true, opacity: on(s, c(41) + 0.5, 0.4) }, { lon: 83.22, lat: 17.69, text: "Visakhapatnam", size: 50, dot: true, opacity: on(s, c(41) + 1.0, 0.4) }] }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 380, background: "linear-gradient(rgba(5,8,15,0.85) 40%, transparent)" }} />
      <Chip text="Exam trap" s={s} at={c(41)} y={200} color={CORAL} solid size={34} />
      <Box s={s} at={c(41) + 0.4} x={CARD_X} y={800} w={CARD_W} h={125} color={GOLD} bg="rgba(5,8,15,0.82)"><T size={48}>Commissionerate cities</T></Box>
      <Box s={s} at={c(42)} x={CARD_X} y={945} w={CARD_W} h={140} color={CORAL} bg="rgba(5,8,15,0.82)"><T size={42}>Magisterial powers → <span style={{ color: CORAL }}>Police Commissioner</span></T></Box>
    </>
  ) },
  { id: "disaster", from: 43, render: (s) => (
    <>
      <Stage s={s} hue={SKY} />
      <Head s={s} at={c(43)} kicker="Power 3" title="DISASTER / *MANAGEMENT*" size={96} />
      <PhotoCard s={s} at={c(43) + 0.2} src="archive/ias/flood-rescue-orissa-2009.jpg" x={CARD_X} y={478} w={CARD_W} h={258} pos="40% 45%" label="NDRF rescue · Odisha floods, 2009" credit="Public domain" color={SKY} />
      <IconCard s={s} at={c(44)} x={CARD_X} y={750} w={CARD_W} h={80} icon="shield" title="Chairperson — District DMA" size={34} small color={GOLD} />
      <IconCard s={s} at={c(45)} x={CARD_X} y={840} w={CARD_W} h={80} icon="arrow" title="Evacuation orders" size={34} small />
      <IconCard s={s} at={c(46)} x={CARD_X} y={930} w={CARD_W} h={80} icon="bus" title="Requisition buildings, vehicles" size={34} small />
      <IconCard s={s} at={c(47)} x={CARD_X} y={1020} w={CARD_W} h={80} icon="virus" title="COVID containment zones" size={34} small color={CORAL} />
    </>
  ) },
  { id: "elections", from: 48, render: (s) => (
    <>
      <Stage s={s} hue={GREEN} />
      <Head s={s} at={c(48)} kicker="Power 4" title="*ELECTIONS*" color={GREEN} size={110} />
      <PhotoCard s={s} at={c(48) + 0.2} src="archive/ias/voters-queue-kerala.jpg" x={CARD_X} y={400} w={CARD_W} h={280} pos="60% 50%" label="Voters at a polling station · Kerala" credit="PIB / GODL-India" color={GREEN} />
      <IconCard s={s} at={c(49)} x={CARD_X} y={700} w={CARD_W} h={115} icon="badge" title="District Election Officer" size={40} color={GREEN} />
      <IconCard s={s} at={c(50)} x={CARD_X} y={830} w={CARD_W} h={115} icon="ballot" title="Returning Officer" sub="Usually, Lok Sabha seat" size={40} color={GOLD} />
      <div style={{ position: "absolute", left: CARD_X, top: 965, width: CARD_W, display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center" }}>
        {["Voter list", "Polling stations", "Counting", "Model Code"].map((t, i) => {
          const a = pop(s, c(51) + i * 1.1, 0.4);
          return <div key={t} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "#fff", border: `3px solid ${GREEN}`, background: `${GREEN}22`, borderRadius: 999, padding: "10px 22px", opacity: clamp01(a), transform: `scale(${Math.max(0, a)})` }}>{t} ✓</div>;
        })}
      </div>
    </>
  ) },
  { id: "development", from: 52, render: (s) => (
    <>
      <Stage s={s} hue={GOLD} />
      <Head s={s} at={c(52)} kicker="Power 5" title="*DEVELOPMENT*" color={GOLD} size={110} />
      <Scene3D cam={frame([0, 0.5, 0], 30, 0.6, -0.5 + s * 0.04, 520)} shadowSize={6}>
        <Diorama s={s} grow={easeOut((s - c(52)) / 1.4)} />
      </Scene3D>
      <Stamp text="REVIEW" s={s} at={c(54)} x={540} y={610} color={GOLD} rot={-6} size={60} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 690, display: "flex", justifyContent: "center", gap: 12 }}>
        {["Upadhi Hami (MGNREGA)", "Ration", "Hospitals", "Schools"].map((t, i) => {
          const a = pop(s, c(53) + [2.04, 2.9, 4.2, 5.15][i], 0.4);
          return <div key={t} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, color: "#fff", border: `3px solid ${SKY}`, background: "rgba(8,22,36,0.95)", borderRadius: 999, padding: "10px 18px", opacity: clamp01(a), transform: `scale(${Math.max(0, a)})` }}>{t}</div>;
        })}
      </div>
      <IconCard s={s} at={c(55)} x={CARD_X} y={790} w={CARD_W} h={130} icon="census" title="Census 2027" sub="Principal Census Officer" size={42} color={VIOLET} />
      <IconCard s={s} at={c(56)} x={CARD_X} y={945} w={CARD_W} h={135} icon="mic" title={<>Every <span style={{ color: GREEN }}>Monday</span></>} sub="AP: PGRS · Telangana: Prajavani" size={42} color={GREEN} />
    </>
  ) },
  { id: "secretary", from: 58, render: (s) => (
    <>
      <Stage s={s} hue={VIOLET} />
      <Head s={s} at={c(58)} kicker="In the Secretariat" title="*SECRETARY*" color={VIOLET} size={110} />
      <Scene3D cam={frame([0, 1.2, 0], 31, 0.25, 0.4 + sway(s, 0.15), 545)} shadowSize={6}>
        <Classical dome accent="#B49CFF" k={easeOut((s - c(58)) / 1.0)} />
      </Scene3D>
      <IconCard s={s} at={c(59)} x={CARD_X} y={700} w={CARD_W} h={120} icon="crown" title="Administrative head of a department" size={34} color={VIOLET} />
      <IconCard s={s} at={c(60)} x={CARD_X} y={835} w={CARD_W} h={115} icon="doc" title="Drafts policies & bills" size={38} color={SKY} />
      <IconCard s={s} at={c(61)} x={CARD_X} y={965} w={CARD_W} h={120} icon="rupee" title="Accountable for the budget" sub="Answers to the PAC" size={38} color={GOLD} />
    </>
  ) },
  { id: "chief-secretary", from: 62, render: (s) => {
    const a = easeOut((s - c(62)) / 0.9);
    return (
      <>
        <Stage s={s} hue={GOLD} />
        <Scene3D cam={frame([0, 1.6, 0], 20, 0.15, sway(s, 0.3, 0.35), 380)} ground={0.3}>
          <group position={[0, 1.6, 0]} rotation={[0, lerp(-1.0, 0, a) + sway(s, 0.1, 0.6), 0]} scale={Math.max(0.01, a)}>
            <Text3D text="CHIEF" size={0.95} depth={0.36} position={[0, 0.7, 0]} color="#E9C46A" />
            <Text3D text="SECRETARY" size={0.6} depth={0.24} position={[0, -0.35, 0]} color="#E9C46A" />
          </group>
          <mesh position={[0, 0.15, 0]} material={metal("#2A2F3A", 0.35)} receiveShadow castShadow><cylinderGeometry args={[2.6, 2.8, 0.3, 64]} /></mesh>
        </Scene3D>
        <Chip text="Top post in the state" s={s} at={c(62) + 0.5} y={590} color={GOLD} size={32} />
        <IconCard s={s} at={c(62) + 0.8} x={CARD_X} y={680} w={CARD_W} h={125} icon="crown" title="Head of state administration" size={38} color={GOLD} />
        <IconCard s={s} at={c(63)} x={CARD_X} y={820} w={CARD_W} h={125} icon="doc" title="Secretary to State Cabinet" size={38} color={SKY} />
        <IconCard s={s} at={c(63) + 1.96} x={CARD_X} y={960} w={CARD_W} h={125} icon="shield" title="Chairs State Executive Committee" sub="Disaster Management Act" size={34} color={CORAL} />
      </>
    );
  } },
  { id: "cabinet-secretary", from: 64, render: (s) => {
    const k = (t: number) => easeOut((s - t) / 0.7);
    return (
      <>
        <Stage s={s} hue={GOLD} />
        <Scene3D cam={frame([0, 1.6, 0], 19, 0.35, 0.4 + sway(s, 0.15), 500)} shadowSize={7}>
          <mesh position={[0, 3.2 * k(c(64)) / 2, -1.2]} material={metal("#9AA7B8", 0.35, 0.05)} castShadow receiveShadow><boxGeometry args={[1.4, Math.max(0.01, 3.2 * k(c(64))), 1.4]} /></mesh>
          <mesh position={[0, 2.2 * k(c(64) + 0.3) / 2, 0.4]} material={metal("#E9C46A", 0.3, 0.2)} castShadow receiveShadow><boxGeometry args={[1.6, Math.max(0.01, 2.2 * k(c(64) + 0.3)), 1.6]} /></mesh>
          <mesh position={[-2.0, 1.0 * k(c(65)) / 2, 1.6]} material={metal("#2C7FB4", 0.35, 0.1)} castShadow receiveShadow><boxGeometry args={[1.5, Math.max(0.01, 1.0 * k(c(65))), 1.5]} /></mesh>
          <mesh position={[2.0, 1.0 * k(c(66)) / 2, 1.6]} material={metal("#6E56C9", 0.35, 0.1)} castShadow receiveShadow><boxGeometry args={[1.5, Math.max(0.01, 1.0 * k(c(66))), 1.5]} /></mesh>
        </Scene3D>
        <Box s={s} at={c(64)} x={290} y={200} w={500} h={110} color="rgba(255,255,255,0.6)" bg="rgba(5,8,15,0.8)"><T size={40}>Prime Minister</T></Box>
        <Box s={s} at={c(64) + 0.3} x={140} y={720} w={800} h={150} color={GOLD} bg="rgba(5,8,15,0.8)"><T size={52}>CABINET SECRETARY</T><M color={GOLD}>Secretary to the Union Cabinet</M></Box>
        <Box s={s} at={c(65)} x={60} y={900} w={470} h={180} color={SKY} bg="rgba(5,8,15,0.8)"><T size={36}>Committee of Secretaries</T><M color={SKY}>Chairman</M></Box>
        <Box s={s} at={c(66)} x={550} y={900} w={470} h={180} color={VIOLET} bg="rgba(5,8,15,0.8)"><T size={36}>Civil Services Board</T><M color={VIOLET}>Head · postings</M></Box>
      </>
    );
  } },
  { id: "limits", from: 67, render: (s) => (
    <>
      <Stage s={s} hue={CORAL} />
      <Head s={s} at={c(67)} kicker="Checks & balances" title="THE *LIMITS*" color={CORAL} size={110} />
      <Scene3D cam={frame([0, 1.8, 0], 25, 0.12, sway(s, 0.25), 520)} ground={0.3}>
        <Balance tilt={0.18 * Math.sin(s * 1.1)} />
      </Scene3D>
      <Box s={s} at={c(68)} x={70} y={640} w={400} h={120} color={GOLD} bg="rgba(5,8,15,0.8)"><T size={42}>MINISTER</T><M color={GOLD}>Decides</M></Box>
      <div style={{ position: "absolute", left: 495, top: 665, opacity: on(s, c(68) + 0.4, 0.3) }}><Icon name="arrow" size={90} color="#fff" /></div>
      <Box s={s} at={c(68) + 0.6} x={610} y={640} w={400} h={120} color={SKY} bg="rgba(5,8,15,0.8)"><T size={42}>OFFICER</T><M color={SKY}>Implements</M></Box>
      <IconCard s={s} at={c(69)} x={CARD_X} y={780} w={CARD_W} h={95} icon="scale" title="High Court · Article 226" size={36} small color={CORAL} />
      <IconCard s={s} at={c(70)} x={CARD_X} y={885} w={CARD_W} h={95} icon="eye" title="RTI — citizens can ask" size={36} small color={GREEN} />
      <IconCard s={s} at={c(71)} x={CARD_X} y={990} w={CARD_W} h={95} icon="scale" title="Political neutrality — Conduct Rules" size={34} small color={VIOLET} />
    </>
  ) },
  { id: "article-311", from: 72, render: (s) => {
    const a = easeOut((s - c(72)) / 0.9);
    const row = (at: number, t: string, ok: string, color: string, i: number) => (
      <div key={t} style={{ position: "absolute", left: CARD_X, top: 906 + i * 82, width: CARD_W, height: 70, display: "flex", justifyContent: "space-between", alignItems: "center", ...glass, background: "rgba(5,8,15,0.75)", padding: "0 34px", border: `3px solid ${color}`, opacity: on(s, at, 0.4), transform: `translateX(${lerp(50, 0, on(s, at, 0.4))}px)` }}>
        <T size={36}>{t}</T><T size={34} color={color}>{ok}</T>
      </div>
    );
    return (
      <>
        <Stage s={s} hue={SKY} />
        <Chip text="Protection" s={s} at={c(72)} y={200} color={SKY} solid size={32} />
        <Scene3D cam={frame([0, 1.6, 0], 22, 0.1, sway(s, 0.25, 0.4), 472)} ground={0.3}>
          <Shield color="#2E8BD0" label="311" labelSize={0.62} position={[0, 1.6, 0]} rotation={[0, lerp(-1.4, 0, a) + sway(s, 0.12, 0.7), 0]} scale={Math.max(0.01, a)} />
        </Scene3D>
        <div style={{ position: "absolute", left: 0, right: 0, top: 668, textAlign: "center", opacity: on(s, c(72) + 0.4, 0.4) }}><T size={56}>ARTICLE <span style={{ color: SKY }}>311</span></T></div>
        <Box s={s} at={c(73)} x={CARD_X} y={748} w={CARD_W} h={140} color={GOLD} bg="rgba(5,8,15,0.75)"><T size={36}>No dismissal by an authority</T><T size={36} color={GOLD}>lower than the appointing one</T></Box>
        {row(c(74) + 0.5, "State: Suspend", "✓", GREEN, 0)}
        {row(c(74) + 1.3, "State: Transfer", "✓", GREEN, 1)}
        {row(c(74) + 2.8, "Dismiss", "→ CENTRE", CORAL, 2)}
      </>
    );
  } },
  { id: "salary", from: 75, render: (s) => {
    const k1 = easeOut((s - c(75) - 0.3) / 0.9), k2 = easeOut((s - c(76)) / 1.1), k3 = easeOut((s - c(76) - 3.1) / 1.1);
    const col = (i: number, k: number, label: string, amt: string, color: string) => (
      <div key={label} style={{ position: "absolute", left: 40 + i * 340, top: 860, width: 320, textAlign: "center", opacity: on(s, i === 0 ? c(75) + 0.3 : i === 1 ? c(76) : c(76) + 3.1, 0.4) }}>
        <T size={30} weight={700}>{label}</T><T size={50} color={color}>₹{amt}</T>
      </div>
    );
    return (
      <>
        <Stage s={s} hue={GOLD} />
        <Chip text="Basic pay · 7th CPC" s={s} at={c(75)} y={200} color={GOLD} solid size={34} />
        <Scene3D cam={frame([0, 1.3, 0], 18, 0.28, sway(s, 0.15), 560)} shadowSize={5}>
          <Coins n={5 * k1} position={[-1.7, 0, 0]} />
          <Coins n={20 * k2} position={[0, 0, 0]} />
          <Coins n={22 * k3} position={[1.7, 0, 0]} />
        </Scene3D>
        {col(0, k1, "Starting", "56,100", SKY)}{col(1, k2, "Chief Secretary", "2,25,000", GOLD)}{col(2, k3, "Cabinet Secretary", "2,50,000", GREEN)}
      </>
    );
  } },
  { id: "challenges", from: 77, render: (s) => (
    <>
      <Stage s={s} hue={CORAL} />
      <Chip text="Challenges" s={s} at={c(77)} y={200} color={CORAL} solid size={32} />
      {[["transfer", "Frequent transfers"], ["pressure", "Political pressure"], ["clock", "Heavy workload"]].map(([icon, t], i) => (
        <IconCard key={t} s={s} at={c(77) + i * 0.6} x={CARD_X} y={290 + i * 130} w={CARD_W} h={115} icon={icon} title={t} size={42} color={CORAL} />
      ))}
      <Scene3D cam={frame([0, 0.3, 0], 22, 0.55, 0.3 + sway(s, 0.1), 880)} shadowSize={5}>
        <Crowd n={48} cols={12} gap={0.55} lit={easeOut((s - c(78)) / 2.0)} />
      </Scene3D>
      <div style={{ position: "absolute", left: 60, right: 60, top: 1035, textAlign: "center", opacity: on(s, c(78) + 0.6, 0.4) }}><T size={40} color={GREEN}>…the chance to change lakhs of lives</T></div>
    </>
  ) },
  { id: "steel-frame", from: 79, render: (s) => (
    <>
      <Stage s={s} hue={SKY} />
      <Scene3D cam={frame([-1.8, 1.4, 0], 21, 0.3, 0.6 + (s - c(79)) * 0.08, 470)} shadowSize={5} light={[5, 12, 6]}>
        <group rotation={[0, (s - c(79)) * 0.3, 0]}><SteelFrame k={easeOut((s - c(79)) / 1.6)} /></group>
      </Scene3D>
      <PhotoCard s={s} at={c(79) + 0.2} src="archive/ias/sardar-patel.jpg" x={70} y={230} w={400} h={520} pos="50% 30%" zoom={[1.0, 1.08]} label="Sardar Patel" credit="Public domain" color={GOLD} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 790, textAlign: "center", opacity: on(s, c(79) + 0.8, 0.5) }}>
        <T size={110}>“Steel Frame</T><T size={110} color={SKY}>of India”</T>
        <div style={{ fontFamily: MONO, fontSize: 28, letterSpacing: "0.14em", color: "rgba(255,255,255,0.75)", marginTop: 16 }}>— SARDAR VALLABHBHAI PATEL</div>
      </div>
    </>
  ) },
  { id: "end", from: 80, render: (s) => (
    <>
      <Stage s={s} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center", gap: 60, opacity: until(s, c(81) - 0.1) }}>
        {[["save", "SAVE"], ["share", "SHARE"]].map(([icon, t], i) => {
          const a = pop(s, c(80) + i * 0.5, 0.5);
          return <div key={t} style={{ ...glass, width: 380, height: 380, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", border: `3px solid ${i ? GOLD : SKY}`, opacity: clamp01(a), transform: `scale(${Math.max(0, a)})` }}><Icon name={icon} size={160} color={i ? GOLD : SKY} /><T size={54}>{t}</T></div>;
        })}
      </div>
      <IndiaMap x={190} y={240} w={700} s={s} draw={on(s, c(81), 1.6)} base="#0D1521" strokeOp={0.2} glow={0.7} opacity={0.4 * on(s, c(81), 0.5)} />
      <div style={{ opacity: on(s, c(81), 0.3) }}><Kinetic text="FOLLOW" s={s} at={c(81)} y={330} size={90} spacing="0.2em" weight={600} /></div>
      <Kinetic text="UPSC UNIQUE / *RANGER*" s={s} at={c(81) + 0.3} y={460} size={130} />
      <Chip text="for more content" s={s} at={c(81) + 1.0} y={860} color={GOLD} solid size={40} />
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
export const IasFilm: React.FC = () => {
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
export const IasShotStill: React.FC<{ shot: number }> = ({ shot }) => {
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
