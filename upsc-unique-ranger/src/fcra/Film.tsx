// FCRA Amendment Bill, 2026 — 2-minute Tinglish explainer: 9:16 motion film (1080x1920).
// Script: films/fcra-2026/script-v2-simple.txt (as recorded). Captions are the script split into short lines.
// Until the voice-over is recorded, caption times are PROVISIONAL (from word counts); every shot and cue is keyed to
// caption indexes, so replacing TIMES with the aligned starts re-times the whole film.
import React from "react";
import { AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import { clamp01, easeOut, lerp } from "../kit/motion";
import { Caption, Grain, MONO, SANS } from "../kit/ui";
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
    <div style={{ ...glass, ...(color ? { border: `3px solid ${color}`, boxShadow: `0 0 40px ${color}33, 0 30px 70px rgba(0,0,0,0.5)` } : {}), ...(bg ? { background: bg } : {}), position: "absolute", left: x, top: y, width: w, height: h, display: "flex", flexDirection: row ? "row" : "column", alignItems: "center", justifyContent: row ? "flex-start" : "center", gap: row ? 26 : 0, textAlign: row ? "left" : "center", padding: row ? "0 30px" : 0, opacity: a, transform: `perspective(1400px) translate(${lerp(from[0], 0, a)}px, ${lerp(from[1], 0, a)}px) rotateX(${lerp(22, 0, a)}deg) rotateY(${lerp(from[0] < 0 ? -26 : 14, 0, a)}deg)` }}>{children}</div>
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
    <Sweep s={s} at={at + 0.55} y={250} h={size * (title.includes("/") ? 2.3 : 1.25)} />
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

// ---------- captions (script v4 split into lines; *…* = sky blue) ----------
const LINES: string[] = [
  "Oka NGO license cancel aite — daani dabbu, buildings *evariki* vellipotayi?", // 0
  "Mana ooru lo *“Seva Trust”* ane oka NGO undi anukondi.",
  "America nunchi oka donor *5 crore rupees* donate chesadu. Aa dabbu tho oka *school*, oka *hospital* kattaru.",
  "Kaani rules follow cheyyaledu ani — government *license cancel* chesindi.",
  "Ippudu aa school, hospital, migilina dabbu — *evaridi?*",
  "Deeniki answer — *FCRA Amendment Bill, 2026*.", // 5
  "FCRA ante *Foreign Contribution Regulation Act* — videsi donations meeda government rules.",
  "NGO foreign donation teesukovalante *FCRA registration* compulsory.",
  "Registration poyina taruvatha migilina dabbu, buildings meeda *clear rules levu*.",
  "Anduke ee bill — *4 steps* lo chuddam.",
  "Step one — Centre oka *“Designated Authority”* ni appoint chestundi.", // 10
  "Step two — registration cancel aite, dabbu, assets anni *temporary* ga Authority daggaraki.",
  "Oka *bank locker key* government daggara pettinattu.",
  "Step three — registration malli vaste, assets *tirigi NGO ki*.",
  "Step four — raakapothe, *permanent* ga Authority ki. Vaatini *public kosame* vaadali.",
  "*Place of worship* unte, daani religious character marchakudadu.", // 15
  "Investigation ki *Centre permission* mundu kavali.",
  "*March 25* na Lok Sabha lo introduce chesaru. Ippudu *JPC* daggara undi — *Winter Session* first week lo report.",
  "Government antondi — videsi dabbu *misuse aapadaniki* ee bill.",
  "Critics antunnaru — NGOs meeda government ki *full power*, idi *“draconian”* ani.",
  "*Christian organisations* kuda oppose chesayi.", // 20
  "Mee opinion enti? *Transparency* aa, leka *control* aa? Comment lo cheppandi.",
  "Follow *UPSC Unique Ranger* for more content.",
];
const plain = (l: string) => l.replace(/\*/g, "");
// Line starts (s) in films/fcra-2026/audio/fcra-v4-vo.mp3 (ElevenLabs parts 1-2 joined with a 0.35 s gap), from a DTW
// alignment of each part against its script lines (scripts/align.py), every start snapped to a real pause.
export const TIMES: number[] = [0.0,  5.46,  9.34,  16.46,  21.01,  25.42,  30.49,  37.13,  42.16,  47.32,  50.33,  54.99,  61.58,  64.5,  69.21,  75.27,  79.57,  82.76,  90.7,  95.13,  100.57,  103.26,  108.36];
export const VO_SECONDS = 111.40;
// Per line: [character index in the plain line, time] anchors at the end of the line's speech and at its real internal
// pauses (silences >= 0.25 s matched to punctuation). Words between anchors are timed by character position.
const ANCHORS: number[][][] = [[[0,  0.0],  [29,  2.24],  [30,  2.5],  [73,  4.92]],  [[0,  5.46],  [52,  8.83]],  [[0,  9.34],  [55,  12.74],  [56,  13.29],  [102,  15.96]],  [[0,  16.46],  [71,  20.53]],  [[0,  21.01],  [53,  24.87]],  [[0,  25.42],  [16,  26.25],  [17,  26.71],  [43,  29.91]],  [[0,  30.49],  [47,  33.88],  [48,  34.29],  [88,  36.62]],  [[0,  37.13],  [65,  41.65]],  [[0,  42.16],  [79,  46.83]],  [[0,  47.32],  [16,  48.29],  [17,  48.75],  [36,  49.84]],  [[0,  50.33],  [10,  50.95],  [11,  51.46],  [66,  54.49]],  [[0,  54.99],  [10,  55.6],  [11,  56.08],  [89,  61.11]],  [[0,  61.58],  [50,  64.01]],  [[0,  64.5],  [12,  65.12],  [13,  65.57],  [60,  68.79]],  [[0,  69.21],  [11,  69.86],  [12,  70.32],  [50,  72.67],  [51,  73.08],  [81,  74.7]],  [[0,  75.27],  [22,  76.57],  [23,  77.04],  [62,  79.03]],  [[0,  79.57],  [48,  82.23]],  [[0,  82.76],  [43,  85.79],  [44,  86.23],  [69,  87.65],  [70,  88.15],  [106,  90.16]],  [[0,  90.7],  [20,  91.67],  [21,  92.15],  [60,  94.62]],  [[0,  95.13],  [19,  96.0],  [20,  96.41],  [56,  98.66],  [57,  99.02],  [77,  100.13]],  [[0,  100.57],  [44,  102.8]],  [[0,  103.26],  [17,  104.18],  [18,  104.66],  [51,  106.78],  [52,  107.23],  [73,  107.99]],  [[0,  108.36],  [43,  111.21]]];
const c = (i: number) => TIMES[i];
/** Spoken span of line i (start → end of its speech). */
const span = (i: number) => { const A = ANCHORS[i]; return Math.max(0.5, A[A.length - 1][1] - TIMES[i]); };
/** Time character k of line i is spoken, interpolated between the line's real pause anchors. */
const tAt = (i: number, k: number) => {
  const A = ANCHORS[i];
  for (let j = 1; j < A.length; j++) if (k <= A[j][0]) return lerp(A[j - 1][1], A[j][1], (k - A[j - 1][0]) / Math.max(1, A[j][0] - A[j - 1][0]));
  return A[A.length - 1][1];
};
/** Time a word/phrase in line i is spoken. */
const w = (i: number, word: string) => {
  const k = plain(LINES[i]).indexOf(word);
  return k < 0 ? c(i) : tAt(i, k);
};

// ---------- motion system ----------
/** Deterministic hash → [0,1). */
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** Damped spring 0 → 1 (overshoots). */
const spring = (t: number, k = 9, d = 4) => (t <= 0 ? 0 : 1 - Math.exp(-d * t) * Math.cos(k * t));
/** Camera that flies in (push from 1.22x distance, swing in azimuth, settle elevation) and keeps orbiting slowly. */
const fly = (s: number, t0: number, center: V3, d: number, el: number, az: number, screenY = 480, orbit = 0.022): Cam => {
  const k = easeOut(clamp01((s - t0) / 1.8));
  return frame(center, d * lerp(1.22, 1, k), el + lerp(0.14, 0, k), az + lerp(-0.42, 0, k) + (s - t0) * orbit, screenY);
};
/** Glowing bokeh particles drifting upward with parallax. */
const Particles: React.FC<{ s: number; hue: string; seed?: number; n?: number }> = ({ s, hue, seed = 1, n = 42 }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {Array.from({ length: n }, (_, i) => {
      const z = 0.35 + rnd(seed * 97 + i) * 0.65, sz = 3 + z * 9;
      const x = rnd(seed * 31 + i * 7) * 1180 - 50 + Math.sin(s * 0.3 + i) * 26 * z;
      const H = 2150, y = (((rnd(seed * 13 + i * 3) * H - s * 38 * z) % H) + H) % H - 120;
      const tw = 0.55 + 0.45 * Math.sin(s * (1.2 + z) + i * 1.7);
      return <div key={i} style={{ position: "absolute", left: x, top: y, width: sz, height: sz, borderRadius: "50%", background: i % 5 ? hue : "#ffffff", opacity: (0.12 + 0.38 * z) * tw, boxShadow: `0 0 ${10 + 18 * z}px ${hue}`, filter: z < 0.55 ? "blur(1.5px)" : undefined }} />;
    })}
  </AbsoluteFill>
);
/** A light band sweeping across a title once it lands. */
const Sweep: React.FC<{ s: number; at: number; y: number; h: number }> = ({ s, at, y, h }) => {
  const k = (s - at) / 0.9;
  if (k <= 0 || k >= 1) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, height: h, overflow: "hidden", mixBlendMode: "overlay", pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: -40, bottom: -40, left: lerp(-260, 1240, easeOut(k)), width: 200, transform: "skewX(-22deg)", background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.95), rgba(255,255,255,0))", opacity: Math.sin(Math.PI * k) }} />
    </div>
  );
};
/** Screen shake after an impact at `at`. */
const Shake: React.FC<{ s: number; at: number[]; children: React.ReactNode }> = ({ s, at, children }) => {
  let x = 0, y = 0, r = 0;
  for (const t of at) {
    const u = s - t;
    if (u > 0 && u < 0.45) { const a = 22 * (1 - u / 0.45) ** 2; x += a * Math.sin(u * 95); y += a * Math.cos(u * 71); r += 0.6 * (1 - u / 0.45) * Math.sin(u * 60); }
  }
  return <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) rotate(${r}deg)` }}>{children}</AbsoluteFill>;
};
/** Impact flash ring (2D) at a point. */
const Burst: React.FC<{ s: number; at: number; x: number; y: number; color: string }> = ({ s, at, x, y, color }) => {
  const u = (s - at) / 0.6;
  if (u <= 0 || u >= 1) return null;
  const r = lerp(40, 520, easeOut(u));
  return <div style={{ position: "absolute", left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: "50%", border: `${lerp(18, 2, u)}px solid ${color}`, opacity: 1 - u, boxShadow: `0 0 60px ${color}`, pointerEvents: "none" }} />;
};
/** Point on a quadratic arc from a to b with apex height h, t in [0,1]. */
const arcPt = (a: V3, b: V3, h: number, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t) + h * 4 * t * (1 - t), lerp(a[2], b[2], t)];
/** Gold coin flying along an arc (spinning), landing in a stack slot. */
const FlyCoin: React.FC<{ s: number; at: number; dur?: number; from: V3; to: V3; h?: number; i?: number }> = ({ s, at, dur = 1.0, from, to, h = 2.2, i = 0 }) => {
  const t = clamp01((s - at) / dur);
  if (s < at) return null;
  const e = 1 - (1 - t) * (1 - t);
  const p = arcPt(from, [to[0], to[1] + i * 0.11, to[2]], h, e);
  const spin = t < 1 ? (s - at) * 14 : 0;
  return <mesh position={p} rotation={[t < 1 ? spin : 0, 0, t < 1 ? spin * 0.6 : 0]} material={metal(GOLD, 0.22, 0.12)} castShadow><cylinderGeometry args={[0.36, 0.36, 0.09, 36]} /></mesh>;
};
/** Ground ring of light pulsing outward. */
const Pulse: React.FC<{ s: number; at: number; color: string; r?: number; every?: number }> = ({ s, at, color, r = 4, every = 1.4 }) => {
  if (s < at) return null;
  return (
    <group>
      {[0, 1].map((j) => {
        const u = (((s - at) / every + j * 0.5) % 1);
        return <mesh key={j} position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={lerp(0.4, 1, u) * r}><ringGeometry args={[0.92, 1, 64]} /><meshBasicMaterial color={color} transparent opacity={0.85 * (1 - u)} /></mesh>;
      })}
    </group>
  );
};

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
type Shot = { id: string; from: number; render: (s: number, p: number, t0: number) => React.ReactNode };
const SHOTS: Shot[] = [
  { id: "story", from: 0, render: (s, _p, t0) => {
    const g = on(s, c(1), 1.0), q = pop(s, 0.3, 0.7) * until(s, c(1) - 0.2);
    const t = w(2, "donate") - 0.3;
    return (
      <>
        <Stage s={s} hue={GREEN} />
        <Particles s={s} hue={GREEN} seed={1} />
        <div style={{ opacity: until(s, c(1) - 0.15) }}><Kinetic text="Dabbu *evariki?*" s={s} at={0.15} y={200} size={110} hi={GOLD} /></div>
        <Chip text="Oka story" s={s} at={c(1)} y={190} color={GREEN} solid size={30} />
        <Scene3D cam={fly(s, t0, [0, 1.0, 0], 33, 0.45, 0, 600)} ground={0.3} shadowSize={7}>
          <Campus s={s} grow={Math.max(0.02, easeOut((s - 0.2) / 1.4))} />
          {q > 0.01 ? <group position={[0, 3.2 + 0.15 * Math.sin(s * 2.2), -0.4]} rotation={[0, 0.5 * Math.sin(s * 1.3), 0]} scale={Math.max(0.01, q)}><Text3D text="?" size={1.5} depth={0.35} color={GOLD} /></group> : null}
          <group position={[0, lerp(2.2, 3.3, g), -0.4]} scale={Math.max(0.01, g)}><Text3D text="SEVA TRUST" size={0.62} depth={0.18} color={GOLD} /></group>
          {Array.from({ length: 8 }, (_, i) => <FlyCoin key={i} s={s} at={t + i * 0.13} dur={1.05} from={[7.5, 6.5, 3]} to={[0.15, 0.06, 1.25]} h={2.4} i={i} />)}
        </Scene3D>
        <IconCard s={s} at={w(2, "donor")} x={CARD_X} y={900} w={CARD_W} h={150} icon="globe" title={<>Donor in USA → <span style={{ color: GOLD }}>₹5 crore</span></>} sub="Foreign contribution to an Indian NGO" color={GOLD} />
      </>
    );
  } },
  { id: "cancelled", from: 3, render: (s) => {
    const hit = w(3, "license") + 0.25;
    return (
      <Shake s={s} at={[hit]}>
        <Stage s={s} hue={CORAL} />
        <Particles s={s} hue={CORAL} seed={2} />
        <Head s={s} at={c(3)} kicker="Years later" title="LICENSE *CANCELLED*" color={CORAL} size={96} />
        <Paper s={s} at={c(3) + 0.2} x={160} y={470} w={760} rot={-2} lines={[
          { text: "FOREIGN CONTRIBUTION", mono: true, center: true, size: 26, color: "#6B5A3A", gap: 0 },
          { text: "Certificate of Registration", center: true, size: 46, weight: 600 },
          { text: "Seva Trust", center: true, size: 64, weight: 700, gap: 22 },
          { text: "Schools · Hospitals · Relief", center: true, size: 32, color: "#5A4A30" },
          { text: "VALID FOR 5 YEARS", mono: true, center: true, size: 24, color: "#6B5A3A", gap: 26 },
        ]} />
        <Burst s={s} at={hit} x={540} y={720} color={CORAL} />
        <Stamp text="CANCELLED" s={s} at={hit - 0.2} x={540} y={720} size={96} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 1000, textAlign: "center", opacity: on(s, w(3, "rules"), 0.4) }}><M size={28} color="rgba(255,255,255,0.8)">Rules not followed</M></div>
      </Shake>
    );
  } },
  { id: "whose", from: 4, render: (s, _p, t0) => {
    const q = pop(s, c(4), 0.7);
    return (
      <>
        <Stage s={s} hue={GOLD} />
        <Particles s={s} hue={GOLD} seed={3} />
        <Head s={s} at={c(4)} kicker="The question" title="EVARIDI *IPPUDU?*" color={GOLD} size={100} />
        <Scene3D cam={fly(s, t0, [0, 1.4, 0], 24, 0.25, 0, 540, 0.05)} shadowSize={6} ground={0.3}>
          <group scale={Math.max(0.01, q)} position={[0, 0.2 + 0.15 * Math.sin(s * 2), 0]} rotation={[0, 0.55 * Math.sin(s * 1.2), 0]}><Text3D text="?" size={2.6} depth={0.5} bevel={0.05} color={GOLD} /></group>
          <group position={[-2.6, 0, -0.6]} scale={0.8}><Building w={1.6} d={1.1} h={1.2} color="#F2E2C2" /></group>
          <group position={[2.5, 0, -0.6]}><Coins n={6} /></group>
        </Scene3D>
        <Tile s={s} at={w(4, "school")} x={90} y={900} w={280} h={200} icon="school" label="School?" color={SKY} />
        <Tile s={s} at={w(4, "hospital")} x={400} y={900} w={280} h={200} icon="hospital" label="Hospital?" color={CORAL} />
        <Tile s={s} at={w(4, "migilina")} x={710} y={900} w={280} h={200} icon="rupee" label="Money?" color={GOLD} />
      </>
    );
  } },
  { id: "title", from: 5, render: (s, _p, t0) => {
    const at = w(5, "FCRA") - 0.15, a = easeOut((s - at) / 1.0);
    return (
      <>
        <Stage s={s} hue={SKY} />
        <Particles s={s} hue={SKY} seed={4} n={60} />
        <Burst s={s} at={at + 0.7} x={540} y={500} color={SKY} />
        <Chip text="Winter Session · Parliament" s={s} at={w(5, "2026")} y={250} color={GOLD} solid size={32} />
        <Scene3D cam={fly(s, t0, [0, 1.2, 0], 26, 0.12, 0, 500, 0.03)} shadowSize={6} ground={0.3}>
          <group rotation={[0, lerp(-2.6, 0, a) + sway(s, 0.12, 0.6), 0]} scale={Math.max(0.01, a)} position={[0, 0.25, 0]}><Text3D text="FCRA" size={1.55} depth={0.45} bevel={0.04} mat={metal("#7FD4FF", 0.22, 0.32)} /></group>
        </Scene3D>
        <Kinetic text="Amendment Bill, *2026*" s={s} at={w(5, "Amendment")} y={810} size={84} />
        <Sweep s={s} at={w(5, "2026") + 0.3} y={800} h={110} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 950, textAlign: "center", opacity: on(s, w(5, "2026") + 0.4, 0.4) }}><M size={28}>NGO foreign funds · after registration ends</M></div>
      </>
    );
  } },
  { id: "acronym", from: 6, render: (s) => (
    <>
      <Stage s={s} hue={VIOLET} />
      <Particles s={s} hue={VIOLET} seed={5} />
      <Head s={s} at={c(6)} kicker="Basics · Act of 2010" title="FCRA *ANTE?*" color={VIOLET} size={100} />
      {([["F", "Foreign", "Videsi nunchi", SKY, "Foreign"], ["C", "Contribution", "Donation", GOLD, "Contribution"], ["R", "Regulation", "Control · rules", GREEN, "Regulation"]] as const).map(([l, wd, m, col, cue], i) => {
        const at = w(6, cue) - 0.1, b = pop(s, at + 0.15, 0.5);
        return (
          <Box key={l} s={s} at={at} x={CARD_X} y={430 + i * 170} w={CARD_W} h={150} color={col} row from={[-60, 0]} bg="rgba(5,8,15,0.85)">
            <div style={{ width: 110, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 110, lineHeight: 1, color: col, textShadow: `0 0 ${30 + 40 * (1 - clamp01(s - at))}px ${col}`, transform: `scale(${Math.max(0, b)}) rotateY(${lerp(180, 0, clamp01(b))}deg)` }}>{l}</div>
            <div><T size={56}>{wd}</T><M color={col} size={24}>{m}</M></div>
          </Box>
        );
      })}
      <Box s={s} at={w(6, "videsi")} x={CARD_X} y={950} w={CARD_W} h={110} color={VIOLET} bg="rgba(5,8,15,0.88)"><T size={38}>Videsi donations meeda <span style={{ color: VIOLET }}>government rules</span></T></Box>
    </>
  ) },
  { id: "registration", from: 7, render: (s) => {
    const hit = w(7, "registration") + 0.2;
    return (
      <Shake s={s} at={[hit + 0.12]}>
        <Stage s={s} hue={GREEN} />
        <Particles s={s} hue={GREEN} seed={6} />
        <Head s={s} at={c(7)} kicker="The rule" title="FCRA *REGISTRATION*" color={GREEN} size={92} />
        <Paper s={s} at={c(7) + 0.2} x={170} y={440} w={740} rot={1.5} lines={[
          { text: "FOREIGN CONTRIBUTION", mono: true, center: true, size: 26, color: "#6B5A3A", gap: 0 },
          { text: "Certificate of Registration", center: true, size: 46, weight: 600 },
          { text: "NGO · Trust · Association", center: true, size: 34, color: "#5A4A30", gap: 20 },
          { text: "VALID FOR 5 YEARS", mono: true, center: true, size: 24, color: "#6B5A3A", gap: 26, hiAt: hit },
        ]} />
        <Burst s={s} at={hit + 0.12} x={700} y={760} color={GREEN} />
        <Stamp text="APPROVED" s={s} at={hit} x={700} y={760} color={GREEN} rot={8} size={64} />
        <IconCard s={s} at={w(7, "compulsory")} x={CARD_X} y={930} w={CARD_W} h={120} icon="lock" title={<>No registration → <span style={{ color: CORAL }}>no foreign rupee</span></>} size={40} small color={CORAL} />
      </Shake>
    );
  } },
  { id: "gap", from: 8, render: (s, _p, t0) => {
    const hit = w(8, "clear") + 0.35;
    return (
      <Shake s={s} at={[hit + 0.1]}>
        <Stage s={s} hue={CORAL} />
        <Particles s={s} hue={CORAL} seed={7} />
        <Head s={s} at={c(8)} kicker="The problem" title="THE *GAP*" color={CORAL} size={120} />
        <Scene3D cam={fly(s, t0, [0, 1.0, 0], 34, 0.45, 0, 640, 0.04)} shadowSize={7} ground={0.3}>
          <Campus s={s} dim={1} />
          <group position={[0, 2.6 + 0.12 * Math.sin(s * 2), 0]} rotation={[0, 0.5 * Math.sin(s * 1.4), 0]} scale={Math.max(0.01, pop(s, w(8, "clear"), 0.6))}><Text3D text="?" size={1.4} depth={0.3} color={CORAL} /></group>
        </Scene3D>
        <IconCard s={s} at={w(8, "migilina")} x={CARD_X} y={780} w={CARD_W} h={95} icon="rupee" title="Left-over foreign funds" size={36} small color={GOLD} />
        <IconCard s={s} at={w(8, "buildings")} x={CARD_X} y={885} w={CARD_W} h={95} icon="building" title="Buildings made with them" size={36} small color={SKY} />
        <Burst s={s} at={hit + 0.1} x={540} y={1050} color={CORAL} />
        <Stamp text="NO CLEAR RULES" s={s} at={hit} x={540} y={1050} size={52} rot={-4} />
      </Shake>
    );
  } },
  { id: "authority", from: 9, render: (s, _p, t0) => (
    <>
      <Stage s={s} hue={GOLD} />
      <Particles s={s} hue={GOLD} seed={8} />
      <Steps s={s} at={c(10)} n={1} color={GOLD} />
      <div style={{ opacity: until(s, c(10) - 0.1), transform: `scale(${lerp(0.9, 1.08, clamp01((s - c(9)) / Math.max(0.5, c(10) - c(9))))})` }}><Kinetic text="*4* STEPS" s={s} at={c(9) + 0.15} y={520} size={200} hi={GOLD} /></div>
      <Head s={s} at={c(10)} kicker="Step 1 · New office" title="DESIGNATED / *AUTHORITY*" color={GOLD} size={92} />
      <Scene3D cam={fly(s, Math.max(t0, c(10) - 0.2), [0, 1.5, 0], 28, 0.2, 0.3, 660)} shadowSize={6} ground={0.3}>
        {s > c(10) - 0.1 ? <Classical dome k={on(s, c(10), 1.4)} scale={0.95} /> : <group />}
        {s > c(10) - 0.1 ? <Pulse s={s} at={c(10) + 1.2} color={GOLD} r={3.4} every={1.8} /> : null}
      </Scene3D>
      <IconCard s={s} at={w(10, "appoint")} x={CARD_X} y={880} w={CARD_W} h={95} icon="badge" title="Appointed by the Centre" size={38} small color={GOLD} />
      <IconCard s={s} at={w(10, "appoint") + 0.9} x={CARD_X} y={985} w={CARD_W} h={95} icon="doc" title="New Chapter IIIA in the FCRA" size={36} small color={SKY} />
    </>
  ) },
  { id: "locker", from: 11, render: (s, _p, t0) => {
    const close = w(11, "Authority") + 0.1;
    const open = 1 - easeOut((s - close) / 0.7);
    const kIn = easeOut((s - c(12)) / 1.0), turn = easeOut((s - c(12) - 1.1) / 0.5);
    return (
      <>
        <Stage s={s} hue={SKY} />
        <Particles s={s} hue={SKY} seed={9} />
        <Steps s={s} at={c(11)} n={2} color={SKY} />
        <Head s={s} at={c(11)} kicker="Step 2 · Provisional" title="*TEMPORARY*" color={SKY} size={120} />
        <Scene3D cam={fly(s, t0, [0, 1.3, 0], 22, 0.22, 0, 580, 0.03)} shadowSize={6} ground={0.3}>
          <Vault position={[-0.6, 0, 0]} rotation={[0, 0.35, 0]} scale={0.95} open={open} />
          {Array.from({ length: 6 }, (_, i) => s < close + 0.3 ? <FlyCoin key={i} s={s} at={w(11, "dabbu") + i * 0.16} dur={0.9} from={[3.6, 0.1, 2.2]} to={[-0.28, 1.0, 0.3]} h={1.4} /> : null)}
          {kIn > 0 ? <Key3D position={[lerp(3.6, 1.15, kIn), 1.3 + 0.08 * Math.sin(s * 2), lerp(1.6, 1.25, kIn)]} rotation={[turn * Math.PI / 2, -0.35, lerp(0.9, 0, kIn)]} scale={Math.max(0.01, kIn) * 0.85} /> : null}
          {turn > 0 ? <Pulse s={s} at={c(12) + 1.4} color={SKY} r={3.0} every={1.6} /> : null}
        </Scene3D>
        <IconCard s={s} at={w(11, "dabbu")} x={CARD_X} y={870} w={CARD_W} h={95} icon="building" title="Funds + school + hospital → Authority" size={34} small color={SKY} />
        <IconCard s={s} at={c(12) + 0.3} x={CARD_X} y={975} w={CARD_W} h={95} icon="key" title="Key with the government" size={36} small color={GOLD} />
      </>
    );
  } },
  { id: "returned", from: 13, render: (s, _p, t0) => {
    const o = easeOut((s - w(13, "malli")) / 1.0), out = w(13, "assets");
    return (
      <>
        <Stage s={s} hue={GREEN} />
        <Particles s={s} hue={GREEN} seed={10} />
        <Steps s={s} at={c(13)} n={3} color={GREEN} />
        <Head s={s} at={c(13)} kicker="Step 3 · Registration back" title="*RETURNED*" color={GREEN} size={120} />
        <Scene3D cam={fly(s, t0, [0.75, 1.2, 0], 26, 0.24, 0, 580, 0.03)} shadowSize={6} ground={0.3}>
          <Vault position={[-1.0, 0, 0]} rotation={[0, 0.35, 0]} scale={0.95} open={o} />
          <group position={[2.9, 0, -0.1]}>
            <Building w={1.4} d={1.1} h={1.1} color="#F2E2C2" />
            <mesh position={[0, 1.38, 0]} rotation={[0, Math.PI / 4, 0]} material={matte("#C2553D", 0.6)} castShadow><coneGeometry args={[1.05, 0.45, 4]} /></mesh>
            <Text3D text="NGO" size={0.36} depth={0.1} color={GREEN} position={[0, 1.85, 0]} />
          </group>
          {Array.from({ length: 6 }, (_, i) => <FlyCoin key={i} s={s} at={out + i * 0.16} dur={1.0} from={[-0.68, 1.0, 0.5]} to={[2.9, 0.06, 1.0]} h={1.6} i={i} />)}
        </Scene3D>
        <IconCard s={s} at={c(13) + 0.4} x={CARD_X} y={870} w={CARD_W} h={95} icon="badge" title="Renewed · restored · fresh registration" size={34} small color={GREEN} />
        <IconCard s={s} at={w(13, "tirigi")} x={CARD_X} y={975} w={CARD_W} h={95} icon="transfer" title="Unused funds + assets → back to NGO" size={34} small color={GREEN} />
      </>
    );
  } },
  { id: "permanent", from: 14, render: (s, _p, t0) => {
    const pu = w(14, "public"), r = easeOut((s - pu) / 0.9);
    return (
      <>
        <Stage s={s} hue={GOLD} />
        <Particles s={s} hue={GOLD} seed={11} />
        <Steps s={s} at={c(14)} n={4} color={GOLD} />
        <Head s={s} at={c(14)} kicker="Step 4 · No registration" title="*PERMANENT*" color={GOLD} size={120} />
        <Scene3D cam={fly(s, t0, [0, 1.0, 0], 36, 0.45, 0, 650, 0.035)} shadowSize={7} ground={0.3}>
          <Campus s={s} />
          <Pulse s={s} at={pu} color={GOLD} r={4.6} every={1.5} />
          <group position={[0, lerp(1.2, 3.0, r), -0.4]} scale={Math.max(0.01, r)}><Text3D text="PUBLIC USE" size={0.6} depth={0.16} color={GOLD} /></group>
        </Scene3D>
        <IconCard s={s} at={w(14, "permanent")} x={CARD_X} y={870} w={CARD_W} h={95} icon="lock" title="Assets stay with the Authority" size={36} small color={GOLD} />
        <IconCard s={s} at={pu + 0.5} x={CARD_X} y={975} w={CARD_W} h={95} icon="people" title="School stays a school — for the public" size={34} small color={GREEN} />
      </>
    );
  } },
  { id: "safeguards", from: 15, render: (s) => (
    <>
      <Stage s={s} hue={VIOLET} />
      <Particles s={s} hue={VIOLET} seed={12} />
      <Head s={s} at={c(15)} kicker="Two safeguards" title="TWO *RULES*" color={VIOLET} size={110} />
      <Box s={s} at={c(15) + 0.1} x={CARD_X} y={420} w={CARD_W} h={300} color={GOLD} bg="rgba(5,8,15,0.85)">
        <div style={{ display: "flex", gap: 60, marginBottom: 22 }}>{["temple", "church", "mosque"].map((n, i) => { const b = pop(s, c(15) + 0.5 + i * 0.3, 0.5); return <div key={n} style={{ opacity: clamp01(b), transform: `translateY(${lerp(30, 0, clamp01(b))}px) scale(${Math.max(0, b)})`, filter: `drop-shadow(0 0 ${12 * (1 - clamp01(s - c(15) - 1.5))}px ${GOLD})` }}><Icon name={n} size={96} color={GOLD} /></div>; })}</div>
        <T size={44}>Place of worship?</T><T size={38} color={GOLD}>Religious character stays the same</T>
      </Box>
      <Box s={s} at={c(16)} x={CARD_X} y={760} w={CARD_W} h={260} color={SKY} bg="rgba(5,8,15,0.85)">
        <div style={{ marginBottom: 16, transform: `translate(${10 * Math.sin(s * 2.4)}px, ${6 * Math.cos(s * 3.1)}px)` }}><Icon name="search" size={90} color={SKY} /></div>
        <T size={44}>FCRA investigation</T><T size={38} color={SKY}>needs the Centre's prior approval</T>
      </Box>
    </>
  ) },
  { id: "status", from: 17, render: (s, _p, t0) => {
    const at = [w(17, "March"), w(17, "JPC"), w(17, "Winter"), c(17) + span(17) * 0.82];
    const ks = at.map((t) => on(s, t, 0.8));
    const n = ks.reduce((a, k) => a + clamp01(k), 0), st = Math.max(0, n - 1), fr0 = st - Math.floor(st);
    const cells: [string, string, string, number][] = [["25 March 2026", "Introduced · Lok Sabha", SKY, at[0]], ["JPC · 31 MPs", "21 Lok Sabha + 10 Rajya Sabha", VIOLET, at[1]], ["Report due", "Winter Session · week 1", GOLD, at[2]], ["Next", "Debate & vote", GREEN, at[3]]];
    return (
      <>
        <Stage s={s} hue={SKY} />
        <Particles s={s} hue={SKY} seed={13} />
        <Head s={s} at={c(17)} kicker="Status" title="BILL *EKKADA?*" color={SKY} size={104} />
        <Scene3D cam={fly(s, t0, [0, 1.0, 0], 22, 0.3, 0, 630, 0.03)} shadowSize={6} ground={0.3}>
          <Stairs labels={["LS", "JPC", "REPORT", "VOTE"]} ks={ks} color="#2F6FA8" position={[0, 0, 0]} stepW={1.25} labelSize={0.24} />
          {n > 0.3 ? <mesh position={[(st - 1.5) * 1.25, (st + 1) * 0.45 + 0.75 + 0.45 * Math.sin(Math.PI * fr0), 0.7]} material={glow(SKY, 2.4)}><sphereGeometry args={[0.16, 24, 16]} /></mesh> : null}
        </Scene3D>
        {cells.map(([t, sub, col, a], i) => (
          <Box key={t} s={s} at={a} x={i % 2 ? 555 : 90} y={i < 2 ? 790 : 945} w={435} h={140} color={col} bg="rgba(5,8,15,0.88)"><T size={38}>{t}</T><div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 25, color: "rgba(255,255,255,0.75)", marginTop: 8 }}>{sub}</div></Box>
        ))}
      </>
    );
  } },
  { id: "government", from: 18, render: (s, _p, t0) => (
    <>
      <Stage s={s} hue={GREEN} />
      <Particles s={s} hue={GREEN} seed={14} />
      <Head s={s} at={c(18)} kicker="Two sides · 1" title="GOVERNMENT *SIDE*" color={GREEN} size={92} />
      <Scene3D cam={fly(s, t0, [0, 1.8, 0], 22, 0.12, 0, 580, 0.025)} ground={0.3}>
        <Balance tilt={-0.24 * spring(s - w(18, "misuse"), 8, 2.6) + 0.02 * Math.sin(s * 1.4)} color={GREEN} />
      </Scene3D>
      <IconCard s={s} at={w(18, "videsi")} x={CARD_X} y={800} w={CARD_W} h={110} icon="people" title="Donation came for the people" size={38} small color={GREEN} />
      <IconCard s={s} at={w(18, "misuse")} x={CARD_X} y={925} w={CARD_W} h={110} icon="lock" title="No misuse after de-registration" size={38} small color={GREEN} />
    </>
  ) },
  { id: "critics", from: 19, render: (s, _p, t0) => {
    const hit = w(19, "draconian") + 0.25;
    return (
      <Shake s={s} at={[hit + 0.1]}>
        <Stage s={s} hue={CORAL} />
        <Particles s={s} hue={CORAL} seed={15} />
        <Head s={s} at={c(19)} kicker="Two sides · 2" title="CRITICS *SIDE*" color={CORAL} size={100} />
        <Scene3D cam={fly(s, t0, [0, 1.8, 0], 26, 0.12, 0, 545, 0.025)} ground={0.3}>
          <Balance tilt={-0.24 + 0.48 * spring(s - w(19, "full"), 8, 2.6) + 0.02 * Math.sin(s * 1.4)} color={CORAL} />
        </Scene3D>
        <IconCard s={s} at={w(19, "NGOs")} x={CARD_X} y={720} w={CARD_W} h={100} icon="crown" title="Govt cancels + takes assets = full power" size={34} small color={CORAL} />
        <Burst s={s} at={hit + 0.1} x={540} y={890} color={CORAL} />
        <Stamp text="“DRACONIAN”" s={s} at={hit} x={540} y={890} size={64} rot={-5} />
        <Chip text="Christian organisations opposed" s={s} at={c(20) + 0.2} y={1010} color={GOLD} solid size={30} />
      </Shake>
    );
  } },
  { id: "end", from: 21, render: (s) => {
    const tl = w(21, "Transparency") - 0.1, tr = w(21, "control") - 0.1, hit = tr + 0.32;
    const kl = spring(s - tl, 9, 4), kr = spring(s - tr, 9, 4);
    const bump = s > hit ? 16 * Math.exp(-(s - hit) * 9) * Math.sin((s - hit) * 40) : 0;
    const vs = pop(s, hit, 0.4);
    const cards: [string, string, string, number, number][] = [["eye", "TRANSPARENCY", GREEN, kl, 70], ["lock", "CONTROL", CORAL, kr, 610]];
    return (
      <>
        <Stage s={s} />
        <Particles s={s} hue={SKY} seed={16} n={60} />
        <div style={{ opacity: until(s, c(22) - 0.1) }}>
          {cards.map(([icon, t, col, k, x], i) => (
            <div key={t} style={{ ...glass, position: "absolute", left: x, top: 330, width: 400, height: 360, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, border: `3px solid ${col}`, background: "rgba(5,8,15,0.85)", boxShadow: `0 0 60px ${col}55`, opacity: clamp01(k * 3), transform: `perspective(1200px) translateX(${lerp(i ? 700 : -700, 0, k) + (i ? bump : -bump)}px) rotateY(${lerp(i ? -50 : 50, 0, clamp01(k))}deg)` }}><Icon name={icon} size={140} color={col} /><T size={44}>{t}</T></div>
          ))}
          <div style={{ position: "absolute", left: 0, right: 0, top: 450, textAlign: "center", opacity: clamp01(vs), transform: `scale(${Math.max(0, vs) * 1.2})` }}><T size={90} color="#fff">vs</T></div>
          <Burst s={s} at={hit} x={540} y={510} color="#ffffff" />
          <Chip text="Comment lo cheppandi" s={s} at={w(21, "Comment")} y={780} color={SKY} solid size={34} />
        </div>
        <IndiaMap x={190} y={240} w={700} s={s} draw={on(s, c(22), 1.6)} base="#0D1521" strokeOp={0.2} glow={0.7} opacity={0.4 * on(s, c(22), 0.5)} />
        <div style={{ opacity: on(s, c(22), 0.3) }}><Kinetic text="FOLLOW" s={s} at={c(22)} y={330} size={90} spacing="0.2em" weight={600} /></div>
        <Kinetic text="UPSC UNIQUE / *RANGER*" s={s} at={c(22) + 0.3} y={460} size={130} />
        <Sweep s={s} at={c(22) + 1.1} y={450} h={300} />
        <Chip text="for more content" s={s} at={c(22) + 1.0} y={860} color={GOLD} solid size={40} />
      </>
    );
  } },
];

// ---------- timeline ----------
const fr = (t: number) => Math.round(t * FPS);
export const FILM_FRAMES = fr(VO_SECONDS);
const start = (i: number) => (i === 0 ? 0 : c(SHOTS[i].from) - 0.05);
const end = (i: number) => (i + 1 < SHOTS.length ? start(i + 1) : VO_SECONDS);
export const SHOT_FRAMES = SHOTS.map((sh, i) => ({ id: sh.id, from: fr(start(i)), dur: fr(end(i)) - fr(start(i)) }));

/** Karaoke caption: each word rises in when spoken (timed by character position); *key words* glow sky blue. */
const CaptionBand: React.FC<{ s: number }> = ({ s }) => {
  let i = -1;
  for (let k = 0; k < TIMES.length; k++) if (TIMES[k] <= s + 1e-6) i = k;
  if (i < 0) return null;
  const line = LINES[i];
  let pos = 0;
  const words: React.ReactNode[] = [];
  line.split("*").forEach((part, j) => {
    const hi = j % 2 === 1;
    part.split(/(\s+)/).forEach((tok, m) => {
      if (!tok) return;
      if (/^\s+$/.test(tok)) { words.push(<React.Fragment key={`${j}-${m}`}>{" "}</React.Fragment>); pos += tok.length; return; }
      const tw = tAt(i, pos) - 0.05, a = clamp01((s - tw) / 0.18), g = hi ? 1 - clamp01((s - tw) / 0.7) : 0;
      pos += tok.length;
      words.push(
        <span key={`${j}-${m}`} style={{ display: "inline-block", opacity: 0.12 + 0.88 * a, transform: `translateY(${lerp(16, 0, easeOut(a))}px) scale(${1 + 0.14 * g * a})`, color: hi ? "#5CC8FF" : "#fff", textShadow: hi ? `0 0 ${8 + 26 * g}px rgba(92,200,255,${0.35 + 0.6 * g}), 0 2px 18px rgba(0,0,0,0.45)` : undefined }}>{tok}</span>,
      );
    });
  });
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1110, height: 420, background: "linear-gradient(rgba(5,8,15,0), rgba(5,8,15,0.6) 30%, rgba(5,8,15,0.6) 70%, rgba(5,8,15,0))" }} />
      <Caption opacity={clamp01((s - TIMES[i]) / 0.08)}>{words}</Caption>
    </>
  );
};
const Watermark: React.FC = () => <div style={{ position: "absolute", right: 56, top: 92, fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: "0.03em", color: "rgba(255,255,255,0.55)", textShadow: "0 1px 6px rgba(0,0,0,0.5)" }}>UPSC Unique Ranger</div>;

/** Entering shot: whip-zoom in (scale 1.08 → 1, blur 14 px → 0). */
const ShotView: React.FC<{ i: number }> = ({ i }) => {
  const f = useCurrentFrame();
  const { from, dur } = SHOT_FRAMES[i];
  const s = (from + f) / FPS, k = i === 0 ? 1 : easeOut(clamp01(f / 10));
  return (
    <AbsoluteFill style={{ background: INK, opacity: i === 0 ? clamp01(f / 6) : clamp01(f / 4 + 0.3), transform: `scale(${lerp(1.08, 1, k)})`, filter: k < 1 ? `blur(${(1 - k) * 14}px)` : undefined }}>
      {SHOTS[i].render(s, clamp01(f / Math.max(1, dur - 1)), from / FPS)}
    </AbsoluteFill>
  );
};
/** Diagonal light flash across the frame at every cut. */
const CutFlash: React.FC<{ f: number }> = ({ f }) => {
  let k = -1;
  for (let i = 1; i < SHOT_FRAMES.length; i++) { const d = f - SHOT_FRAMES[i].from; if (d >= 0 && d < 14) k = d / 14; }
  if (k < 0) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden", mixBlendMode: "screen" }}>
      <div style={{ position: "absolute", top: -400, bottom: -400, left: lerp(-700, 1500, easeOut(k)), width: 420, transform: "rotate(18deg)", background: "linear-gradient(90deg, rgba(92,200,255,0), rgba(190,235,255,0.55), rgba(92,200,255,0))", opacity: Math.sin(Math.PI * k) }} />
      <AbsoluteFill style={{ background: "#BFE9FF", opacity: 0.16 * (1 - k) }} />
    </AbsoluteFill>
  );
};
export const FcraFilm: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: INK }}>
      {SHOTS.map((sh, i) => (
        <Sequence key={sh.id} from={SHOT_FRAMES[i].from} durationInFrames={SHOT_FRAMES[i].dur} name={sh.id}><ShotView i={i} /></Sequence>
      ))}
      <CutFlash f={f} />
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
      <AbsoluteFill>{SHOTS[shot].render(s, 1, from / FPS)}</AbsoluteFill>
      <CaptionBand s={s} />
      <Watermark />
    </AbsoluteFill>
  );
};
