// "Manushulu okkasaariga maayam aithe?" — the one-frame film (after the reference: one place, one locked view, time
// jumping in place). The camera never leaves the rooftop opposite Charminar; it only eases in a little toward one
// part of the square and back, Charminar always in frame. Each stage is a diorama built once and dissolved into the
// next; moving parts (crowd, autos, fire, flood, collapses, animals, rain) are rebuilt every frame. On screen: the
// title, a counter that never stops (WORLD POPULATION, then TIME WITHOUT HUMANS), a big "+1 DAY" marker at every
// jump, one-line Tenglish subtitles, and an end card. Everything is timed to the voice-over (kathavitu/humans/public/vo-v1.mp3).
import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TeluguFont } from "../../../src/cyclone/ui";
import { SANS, TE } from "../../../src/cyclone2/overlay";
import { Post, VH, VW } from "../../../src/cyclone2/stage";
import { loadFonts } from "../../../src/utils";
import { Builder, clamp01, rng, sm, V3 } from "./build";
import { auto, CAPTURE, Emitter, Faller, Opt, world } from "./city";
import { pigeon } from "./animals";
import { bolt, chunk, collapses, dogPack, fire, flood, ghosts, kites, pigeonBurst, pigeonsPeck, rain, stars, traffic, troop, walkerAt, walkers } from "./fx";
import { Cam, CamSet, GL, Lights, LOOKS, Meshes, NORMALS, WIND } from "./stage";

loadFonts();

// ---------- the one view, and where it leans in ----------
const POS0: V3 = [4, 46, -165], POS1: V3 = [3, 42, -146], TGT: V3 = [0, 16, 0], FILM = 143;
type Zoom = { fov: number; tx: number; ty: number; tz: number };
const WIDE: Zoom = { fov: 50, tx: 0, ty: 0, tz: 0 };
const ZOOMS: [number, Zoom][] = [
  [0, WIDE], [10.8, { fov: 45, tx: 0, ty: 4, tz: 0 }], [19.3, { fov: 40, tx: 0, ty: -6, tz: -22 }], [23.2, WIDE], [32, { fov: 42, tx: 6, ty: -6, tz: -25 }],
  [37.5, { fov: 46, tx: -5, ty: -2, tz: -12 }], [44.5, { fov: 43, tx: -9, ty: -3, tz: -15 }], [52.5, WIDE], [58, { fov: 45, tx: 0, ty: -3, tz: -10 }],
  [63.6, { fov: 44, tx: 10, ty: 3, tz: 25 }], [74.4, WIDE], [80.6, { fov: 40, tx: 0, ty: 6, tz: 0 }], [90.8, WIDE], [93.8, { fov: 26, tx: -7, ty: 15, tz: -8 }],
  [96, WIDE], [100.9, WIDE], [103.5, { fov: 45, tx: 0, ty: 6, tz: 0 }], [112, { fov: 40, tx: 2, ty: 9, tz: 0 }], [122, { fov: 36, tx: 4, ty: 12, tz: 0 }], [133.5, { fov: 44, tx: 0, ty: 7, tz: 0 }],
];
function camAt(t: number): Cam {
  let i = 0; while (i < ZOOMS.length - 1 && t >= ZOOMS[i + 1][0]) i++;
  const [ta, za] = ZOOMS[i], [tb, zb] = ZOOMS[Math.min(i + 1, ZOOMS.length - 1)];
  const k = tb > ta ? sm(clamp01((t - ta) / Math.min(4, tb - ta))) : 1;   // ease over up to 4 s, then hold
  const z = { fov: za.fov + (zb.fov - za.fov) * k, tx: za.tx + (zb.tx - za.tx) * k, ty: za.ty + (zb.ty - za.ty) * k, tz: za.tz + (zb.tz - za.tz) * k };
  const p = sm(t / FILM);
  return { pos: POS0.map((v, j) => v + (POS1[j] - v) * p) as V3, target: [TGT[0] + z.tx, TGT[1] + z.ty, TGT[2] + z.tz], fov: z.fov };
}

// ---------- the stages ----------
type Ctx = { T: number; t: number; cam: Cam; emit: Emitter[]; fallers: Faller[]; people: [V3, number][] };
type Stage = { a: number; b: number; look: string; Y: number; opt?: Opt; fx?: (b: Builder, c: Ctx) => void; lights?: React.ReactNode };
const VANISH = 4.5, STRIKE: V3 = [-31, 14, -55], BOLT_T = 43.7;
const ign = (e: Emitter) => BOLT_T + 0.3 + Math.hypot(e.roof[0] - STRIKE[0], e.roof[2] - STRIKE[2]) / 3.2;
const FALL = ["g:2:4:0", "g:-2:7:0", "g:3:4:0", "g:-3:7:0", "g:2:5:0", "g:-2:8:0", "g:3:6:0", "g:-4:7:0", "g:4:4:0", "g:5:5:0"];
// the stalls in the square: each one an emitter, so the fire runs stall to stall across the square
const STALLS: Emitter[] = Array.from({ length: 70 }, (_, i) => { const side = i % 2 ? 1 : -1, x = side * (16 + (i % 3) * 3.4), z = -18 - Math.floor(i / 6) * 4.9; return { roof: [x, 2.2, z] as V3, front: [x, 1.2, z] as V3, w: 2.4 }; });
const fireLights = [[-40, 14, -40], [-40, 14, -15], [-55, 14, 10]].map(([x, y, z]) => <pointLight key={x} position={[x, y, z]} color="#FF7A2A" intensity={4000} decay={2} />);

// autos that keep rolling with nobody at the wheel: they slow, drift, and some end against a stall or a lamp
function driverless(b: Builder, t0: number) {
  const t = Math.max(0, t0);
  const A: [V3, number, number, number][] = [[[-6, 0.1, -70], 0.0, 7, 1], [[8, 0.1, -60], 0.4, 6, 0], [[-14, 0.1, -40], -0.5, 5, 1], [[16, 0.1, -30], 2.8, 6, 1], [[2, 0.1, -50], 3.3, 4, 0], [[-20, 0.1, -60], 0.9, 5, 1]];
  A.forEach(([p, ry, v, crash], i) => {
    const s = v * 1.6 * (1 - Math.exp(-t / 1.6)), hit = crash && s > v * 1.6 * 0.85, tilt = hit ? 0.12 : 0;
    auto(b, [p[0] + Math.sin(ry) * s, p[1], p[2] + Math.cos(ry) * s], ry - Math.PI / 2 + (hit ? 0.25 * (i % 2 ? 1 : -1) : 0), 0, tilt);
  });
}
function clouds(b: Builder, T: number, c = "#FFF6EA") {
  for (let i = 0; i < 9; i++) {
    const r = rng(i * 71 + 3), x = -260 + ((r() * 520 + T * (2 + r() * 2)) % 520), z = 160 + r() * 260, y = 110 + r() * 70;
    for (let k = 0; k < 6; k++) b.ball([x + (r() - 0.5) * 50, y + (r() - 0.3) * 10, z + (r() - 0.5) * 30], [14 + r() * 16, 7 + r() * 6, 12 + r() * 10], c, 1, undefined, "haze");
  }
}
function flock(b: Builder, T: number, n = 24) {
  for (let i = 0; i < n; i++) { const r = rng(i * 17 + 9), R0 = 18 + r() * 14, a = T * (0.45 + r() * 0.1) + r() * 1.2, y = 38 + Math.sin(T * 0.7 + i) * 4 + r() * 8; pigeon(b, [Math.cos(a) * R0, y, Math.sin(a) * R0 - 6], -a - Math.PI / 2, T, i, 1); }
}
const S: Stage[] = [
  { a: 0, b: 10.4, look: "dusk", Y: 0, opt: { noCrowd: true, noTraffic: true }, fx: (b, c) => {
    if (c.T < VANISH) { walkers(b, c.people, c.T, VANISH); traffic(b, c.T, auto); flock(b, c.T); }
    else { ghosts(b, c.people, c.T - VANISH); pigeonBurst(b, c.T - VANISH); }
    kites(b, c.T); clouds(b, c.T, "#FFD8B8");
  } },
  { a: 10.4, b: 23.2, look: "dusk", Y: 0.0001, opt: { noTraffic: true }, fx: (b, c) => { driverless(b, c.T - 18.6); kites(b, c.T); flock(b, c.T, 16); clouds(b, c.T, "#FFD8B8"); } },
  { a: 23.2, b: 32, look: "night", Y: 0.003, fx: (b, c) => stars(b, c.T) },
  { a: 32, b: 37.5, look: "day", Y: 0.02, opt: { noFauna: true }, fx: (b, c) => { dogPack(b, c.T - 32); pigeonsPeck(b, c.T, 70, [0, 0, -40], 34); flock(b, c.T, 20); clouds(b, c.T); } },
  { a: 37.5, b: 52.5, look: "storm", Y: 0.5, opt: { burn: 1, fx: true }, lights: fireLights, fx: (b, c) => { if (c.T > BOLT_T && c.T < BOLT_T + 0.25) bolt(b, [-20, 95, -20], STRIKE); fire(b, [...c.emit, ...STALLS], c.T, ign); clouds(b, c.T, "#6A5E5A"); } },
  { a: 52.5, b: 58, look: "monsoon", Y: 1, fx: (b, c) => { flood(b, 1.4 * sm((c.T - 52.5) / 4.5), c.T); rain(b, c.cam, c.T); clouds(b, c.T, "#8A949C"); } },
  { a: 58, b: 63.6, look: "y25", Y: 10, fx: (b, c) => { kites(b, c.T, 5); flock(b, c.T, 14); clouds(b, c.T); } },
  { a: 63.6, b: 74.4, look: "y25", Y: 25, opt: { fall: ["g:2:4:0"] }, fx: (b, c) => { collapses(b, c.fallers, c.T, () => 63.6, 60); kites(b, c.T, 5); clouds(b, c.T); } },
  { a: 74.4, b: 80.6, look: "storm", Y: 70, opt: { fall: FALL }, fx: (b, c) => { collapses(b, c.fallers, c.T, (_, i) => (i < 3 ? [76.3, 78.3, 79.8][i] : 80.0 + (i - 3) * 0.08), 2.6, 2.4); rain(b, c.cam, c.T, 450); } },
  { a: 80.6, b: 90.8, look: "storm", Y: 70, opt: { fall: FALL }, fx: (b, c) => { collapses(b, c.fallers, c.T, () => 0, 1, Math.max(0.01, 2.4 * (1 - sm((c.T - 80.6) / 3)))); chunk(b, c.T - 80.6, 1.0); if (c.T > 81.2 && c.T < 81.45) bolt(b, [40, 140, 60], [30, 40, 80], 9); clouds(b, c.T, "#5A5250"); } },
  { a: 90.8, b: 96, look: "y100", Y: 100, opt: { noFauna: true }, fx: (b, c) => { troop(b, c.T); kites(b, c.T, 6); clouds(b, c.T); } },
  { a: 96, b: 100.9, look: "y500", Y: 500, fx: (b, c) => { kites(b, c.T, 8); flock(b, c.T, 12); clouds(b, c.T); } },
  { a: 100.9, b: 138, look: "golden", Y: 1000, fx: (b, c) => { kites(b, c.T, 10); flock(b, c.T, 14); clouds(b, c.T, "#FFE0B8"); } },
];
const XF = 0;   // stages cut on a soft flash of light (two full cities at once is too much for this GPU)

// ---------- the text: counter, jump markers, title, subtitles, end card ----------
const JUMPS: [number, string, string][] = [[23.2, "+1", "DAY"], [32, "+1", "WEEK"], [37.5, "+6", "MONTHS"], [52.5, "+1", "YEAR"], [58, "+10", "YEARS"], [63.6, "+25", "YEARS"], [74.4, "+70", "YEARS"], [90.8, "+100", "YEARS"], [96, "+500", "YEARS"], [100.9, "+1,000", "YEARS"]];
// counter: real seconds tick after the vanish; after that each stage holds its number while the voice says it,
// and rolls fast to the next one on the jump (500 → 1,000 in under a second)
const STEPS: [number, number, string][] = [
  [23.2, 1, "DAY"], [26.3, 2, "DAYS"], [32, 1, "WEEK"], [37.5, 6, "MONTHS"], [52.5, 1, "YEAR"], [58, 10, "YEARS"], [63.6, 25, "YEARS"],
  [74.4, 70, "YEARS"], [90.8, 100, "YEARS"], [96, 500, "YEARS"], [100.9, 1000, "YEARS"],
];
const ROLL = 0.8;
function counterAt(t: number): [string, string] {
  if (t < 23.2) return [fmt(Math.max(1, Math.floor(t - VANISH))), Math.floor(t - VANISH) === 1 ? "SECOND" : "SECONDS"];
  let i = 0; while (i < STEPS.length - 1 && t >= STEPS[i + 1][0]) i++;
  const [t0, v, unit] = STEPS[i], prev = i > 0 ? STEPS[i - 1] : null, u = (t - t0) / ROLL;
  if (prev && u < 1 && prev[2].replace(/S$/, "") === unit.replace(/S$/, "")) { const e = 1 - Math.pow(1 - u, 3); return [fmt(prev[1] + (v - prev[1]) * e), unit]; }
  return [fmt(v), unit];
}
const POP = 8231456114;
const fmt = (n: number) => Math.round(n).toLocaleString("en-US");
const Counter: React.FC<{ t: number }> = ({ t }) => {
  if (t > 138) return null;
  let label = "WORLD POPULATION", val = fmt(POP + t * 4.3), unit = "";
  if (t >= VANISH && t < VANISH + 0.6) val = fmt(POP * (1 - sm((t - VANISH) / 0.6)));
  if (t >= VANISH + 0.6) { label = "TIME WITHOUT HUMANS"; [val, unit] = counterAt(t); }
  return (
    <div style={{ position: "absolute", left: 64, top: 1180, color: "#FFFFFF", textShadow: "0 2px 14px rgba(0,0,0,0.55)" }}>
      <div style={{ fontFamily: "'Geist Mono', monospace", fontSize: 22, letterSpacing: 4, opacity: 0.75 }}>{label}</div>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 78, letterSpacing: -2, lineHeight: 1.05, fontVariantNumeric: "tabular-nums" }}>{val}</div>
      {unit ? <div style={{ fontFamily: "'Geist Mono', monospace", fontSize: 20, letterSpacing: 4, opacity: 0.75, color: "#FF8A4A" }}>{unit}</div> : null}
    </div>
  );
};
const Jump: React.FC<{ t: number }> = ({ t }) => {
  const j = JUMPS.find(([a]) => t >= a && t < a + 2.2);
  if (!j) return null;
  const u = t - j[0], inK = sm(u / 0.35), out = 1 - sm((u - 1.7) / 0.5);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 520, textAlign: "center", opacity: inK * out, transform: `scale(${0.85 + 0.15 * inK})`, filter: `blur(${(1 - inK) * 8}px)`, textShadow: "0 4px 30px rgba(0,0,0,0.45)" }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 150, letterSpacing: -5, lineHeight: 1, color: "#FF5A1F" }}>{j[1]}</div>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 44, letterSpacing: 10, color: "#FFFFFF", marginTop: 6 }}>{j[2]}</div>
      <div style={{ width: 70, height: 3, background: "#FF5A1F", margin: "12px auto 0" }} />
    </div>
  );
};
const Title: React.FC<{ t: number }> = ({ t }) => {
  if (t > 4.4) return null;
  const o = Math.min(sm(t / 0.5), 1 - sm((t - 3.8) / 0.5));
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 300, textAlign: "center", opacity: o, fontFamily: TE, fontWeight: 800, fontSize: 84, lineHeight: 1.25, color: "#FFFFFF", textShadow: "0 4px 26px rgba(0,0,0,0.55)" }}>
      మనుషులు ఒక్కసారిగా<br /><span style={{ color: "#FF5A1F" }}>మాయమైతే?</span>
    </div>
  );
};
const SUBS: [number, number, string][] = [
  [0.0, 1.2, "Ee kshanam..."], [1.28, 3.5, "Bhoomi meeda unna prathi manishi,"], [3.59, 5.6, "okkasariga *maayamaithe?*"],
  [5.69, 7.0, "Reppapaatulo..."], [7.0, 9.1, "*820 kotla* mandi."], [9.24, 10.7, "*Okkaru kooda* leru."],
  [10.84, 12.45, "Ide *Charminar*."], [12.55, 14.2, "Naalugu vandala ella kritham,"], [14.2, 16.55, "deenni oka *kaaranamtho* kattaaru."],
  [16.66, 17.85, "Aa *kaaraname*..."], [17.92, 19.8, "ee kathaki *mugimpu*."],
  [19.92, 21.85, "Bandlu inka *kadulutunnaayi*."], [21.92, 23.3, "*Nadipevaallu* leru."],
  [23.42, 26.2, "Power plants okkokkatiga *aagipothaayi*."], [26.28, 27.6, "Rendo raathriki,"], [27.68, 30.2, "naalugu vandala ellalo *modatisaari*"], [30.3, 32.1, "Charminar *cheekatlo*."],
  [32.25, 34.6, "Aakalitho *kukkalu* veedhulloki."], [34.71, 35.9, "Paavuraalaki ginjalu"], [35.9, 37.6, "vesevaallu *evaru leru*."],
  [37.74, 40.1, "Kaani asalu *vidhvamsam*..."], [40.17, 41.9, "*ippude* modalavuthundi."], [41.96, 43.5, "Oka vesavi raathri."], [43.61, 44.95, "Okka *pidugu*."],
  [45.05, 46.3, "Laad Bazaar lo..."], [46.3, 48.4, "*lakka, battalu, plastic*."], [48.48, 50.7, "Mantalu *shop nunchi shop ki*."], [50.75, 52.8, "Aarpadaniki *evaru raaru*."],
  [52.88, 54.35, "Modati *varshaakaalam*."], [54.41, 56.4, "Drainage-lu *moosukupoyaayi*."], [56.46, 58.25, "Chowrasta oka *cheruvu*."],
  [58.32, 60.2, "Roadla pagullalo *mokkalu*."], [60.27, 62.0, "Shoppula meeda *teegalu*."], [62.07, 63.8, "Medala meeda *chetlu*."],
  [63.87, 66.2, "Kaani prathi building lopala,"], [66.26, 69.3, "oka *time bomb* tick tick antondi."],
  [69.4, 70.4, "Inupa kaddeelu"], [70.4, 71.85, "*tuppu patti* ubbuthaayi."], [71.91, 72.9, "Lopala nunche concrete"], [72.9, 74.6, "*pagilipothundi*."],
  [74.76, 76.25, "Oka varsham raathri..."], [76.31, 78.25, "*Modati building* koolipothundi."], [78.32, 79.8, "Tarvaatha *inkoti*."], [79.87, 80.9, "*Inkoti*."],
  [80.96, 82.75, "Mari *Charminar*?"], [82.83, 83.9, "Charminar lo okka"], [83.9, 85.8, "*inupa kaddi kooda* ledu."],
  [85.87, 88.1, "*Granite* raallu, *sunnam*."], [88.15, 89.55, "Tuppu pattadaniki..."], [89.62, 91.0, "*Emee ledu*."],
  [91.08, 92.7, "*100* samvatsaraalu."], [92.79, 94.4, "Chowrastalo *adavi*."], [94.43, 96.25, "Minaarla meeda *kothulu*."],
  [96.32, 98.1, "*500* samvatsaraalu."], [98.16, 99.4, "Chuttu unna buildings anni..."], [99.4, 101.25, "*matti dibbalu*."],
  [101.33, 102.85, "*1,000* samvatsaraalu."], [102.94, 103.95, "Roadlu levu."], [104.03, 105.3, "Concrete ledu."],
  [105.37, 106.8, "Hyderabad ane peru cheppadaniki"], [106.8, 108.8, "kooda *evaru leru*."], [108.88, 110.25, "Charminar *maatram*..."], [110.33, 112.0, "inka *nilabade* undi."],
  [112.13, 112.9, "Gurtunda,"], [112.98, 114.7, "Charminar *enduku* kattaaro?"],
  [114.82, 116.3, "Naalugu vandala ella kritham,"], [116.3, 117.6, "ee praanthaanni *plague vyaadhi*"], [117.6, 119.4, "vanikinchindi."],
  [119.48, 120.4, "Adi taggipoyi,"], [120.4, 122.6, "manushulu *bathiki bayatapaddaarani*"], [122.66, 123.7, "aa gurtuga Charminar"], [123.7, 125.4, "*kattaarani* antaaru."],
  [125.49, 126.9, "Manushulu *bathikaarani* cheppadaniki"], [126.9, 128.65, "kattina kattadam..."], [128.72, 129.6, "Ippudu,"],
  [129.67, 130.9, "manushulu okappudu"], [130.9, 132.3, "*undevaallani* cheppe..."], [132.38, 133.75, "*chivari gurtu*."],
  [133.85, 135.2, "Manam vellipoyaaka,"], [135.2, 136.4, "mana gurinchi cheppedi"], [136.4, 138.2, "*edainaa migulutunda?*"],
  [138.26, 139.5, "*Comments*lo cheppandi."], [139.59, 140.9, "Ilaanti videos kosam,"], [140.99, 142.45, "*Kathavitu* ni follow avvandi!"],
];
const Subs: React.FC<{ t: number }> = ({ t }) => {
  const s = SUBS.find(([a, b]) => t >= a && t < b);
  if (!s) return null;
  const o = Math.min(1, (t - s[0]) / 0.12, (s[1] - t) / 0.12), len = s[2].replace(/\*/g, "").length, fs = Math.min(54, 960 / (len * 0.54));
  return (
    <div style={{ position: "absolute", left: 40, right: 40, bottom: 250, opacity: o, textAlign: "center", whiteSpace: "nowrap", fontFamily: SANS, fontWeight: 700, fontSize: fs, letterSpacing: -0.5, color: "#FFFFFF", textShadow: "0 3px 18px rgba(0,0,0,0.75), 0 0 2px rgba(0,0,0,0.9)" }}>
      {s[2].split("*").map((p, i) => <span key={i} style={{ color: i % 2 ? "#FF7A3A" : "#FFFFFF" }}>{p}</span>)}
    </div>
  );
};
const EndCard: React.FC<{ t: number }> = ({ t }) => {
  if (t < 138) return null;
  const o = sm((t - 138) / 0.8);
  return (
    <AbsoluteFill style={{ background: "#0E0F12", opacity: o, alignItems: "center", justifyContent: "center", textAlign: "center" }}>
      <div style={{ fontFamily: TE, fontWeight: 800, fontSize: 76, lineHeight: 1.25, color: "#FFFFFF" }}>మనుషులు ఒక్కసారిగా<br /><span style={{ color: "#FF5A1F" }}>మాయమైతే?</span></div>
      <div style={{ fontFamily: "'Geist Mono', monospace", fontSize: 22, letterSpacing: 3, color: "#FFFFFF", opacity: 0.7, marginTop: 34, maxWidth: 760, lineHeight: 1.6 }}>A MONUMENT BUILT TO SAY HUMANS SURVIVED — THE LAST PROOF THAT WE WERE HERE.</div>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 34, color: "#FF5A1F", marginTop: 70 }}>kathavitu</div>
    </AbsoluteFill>
  );
};

// ---------- one stage on screen ----------
const StageView: React.FC<{ s: Stage; first: boolean }> = ({ s, first }) => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), pre = first ? 0 : XF;
  const T = s.a - pre + f / fps, look = LOOKS[s.look];
  const stat = useMemo(() => {
    const b = new Builder();
    world(b, s.Y, look.lit, s.opt);
    return { g: b.finish(), emit: [...CAPTURE.emit], fallers: [...CAPTURE.fallers], people: [...CAPTURE.people] };
  }, [s, look.lit]);
  WIND.value = T;
  const cam = camAt(T), ctx: Ctx = { T, t: T - s.a, cam, emit: stat.emit, fallers: stat.fallers, people: stat.people };
  const dyn = useMemo(() => { if (!s.fx) return null; const b = new Builder(); s.fx(b, ctx); return b.finish(); }, [f]);   // eslint-disable-line react-hooks/exhaustive-deps
  const op = first ? 1 : sm(Math.min(1, (f / fps) / XF));
  return (
    <AbsoluteFill style={{ opacity: op }}>
      <ThreeCanvas width={VW} height={VH} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} style={{ position: "absolute", inset: 0 }}>
        <GL fog={look.fog} />
        <CamSet {...cam} />
        <Lights look={look} extra={<>
          {look.lit ? [[-17, -17], [17, -17], [-17, 17], [17, 17]].map(([x, z]) => <pointLight key={`${x}${z}`} position={[x, 5, z]} color="#FFB060" intensity={900} decay={2} />) : null}
          {look.lit ? <pointLight position={[-12, 40, 0]} color="#FFC890" intensity={1400} decay={2} /> : null}
          {s.lights}
        </>} />
        <Meshes g={stat.g} />
        {dyn ? <Meshes g={dyn} shadows={false} /> : null}
        <Post strength={1} ink={0.55} fade={[200, 420]} normalMat={NORMALS} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

export const ONE_SHOT = { fps: 30, width: VW, height: VH, seconds: FILM };
const FLASH = [VANISH, BOLT_T, 81.2];
export const HumansOneShot: React.FC = () => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), t = f / fps;
  const flash = Math.max(0, ...FLASH.map((x) => (t >= x - 0.03 ? Math.max(0, 1 - (t - x) / 0.35) : 0)));
  // time jumps: a warm wash of light peaks on the cut, as if the days blur past
  const jump = Math.max(0, ...S.slice(1).map((s) => Math.max(0, 1 - Math.abs(t - s.a) / 0.4) ** 1.5)) * 0.75;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <TeluguFont />
      <Audio src={staticFile("humans/vo-v1.mp3")} />
      {S.map((s, i) => {
        const pre = i === 0 ? 0 : XF;
        return <Sequence key={i} from={Math.round((s.a - pre) * fps)} durationInFrames={Math.round((s.b - s.a + pre + (i === S.length - 1 ? 1 : 0)) * fps)} layout="none"><StageView s={s} first={i === 0} /></Sequence>;
      })}
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgba(0,0,0,0.12) 0%, rgba(0,0,0,0) 20%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5) 100%)" }} />
      <Title t={t} />
      <Counter t={t} />
      <Jump t={t} />
      {t >= 83 && t < 90.6 ? <div style={{ position: "absolute", left: 0, right: 0, top: 420, textAlign: "center", opacity: Math.min(sm((t - 83) / 0.4), 1 - sm((t - 90.1) / 0.5)) }}>
        <span style={{ fontFamily: "'Geist Mono', monospace", fontWeight: 700, fontSize: 30, letterSpacing: 6, color: "#FFFFFF", background: "#FF5A1F", padding: "10px 22px", borderRadius: 6 }}>NO STEEL</span>
      </div> : null}
      <Subs t={t} />
      {jump > 0 ? <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 40%, #FFF4E0 0%, #FFD8A8 60%, #F2A86A 100%)", opacity: jump }} /> : null}
      {flash > 0 ? <div style={{ position: "absolute", inset: 0, background: "#FFFFFF", opacity: flash }} /> : null}
      <EndCard t={t} />
      {t < 0.4 ? <div style={{ position: "absolute", inset: 0, background: "#000", opacity: 1 - t / 0.4 }} /> : null}
    </AbsoluteFill>
  );
};

// stills of the one-frame film at chosen moments, for the frame sheet
export const ONE_CHECK = [3, 8, 12, 21, 24, 33, 44, 48, 55, 61, 68, 77.5, 79.5, 84, 95, 99, 106, 115, 125, 132, 140];
export const HumansOneShotCheck: React.FC = () => {
  const f = useCurrentFrame(), target = Math.round(ONE_CHECK[Math.min(f, ONE_CHECK.length - 1)] * 30);
  return <Sequence from={f - target} layout="none"><HumansOneShot /></Sequence>;
};
void rng; void walkerAt;
