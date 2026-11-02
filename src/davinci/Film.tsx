// Leonardo da Vinci's paintings (a Telugu explainer for a friend) in the cyclone2 look (toon paint + ink outlines):
// five worlds built around the real public-domain scans (World.tsx) — his workshop, the Louvre, the Milan refectory, a
// gallery, the auction room. Shot timings are estimates until the VO arrives; every frame is a function of time.
import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { TeluguFont } from "../cyclone/ui";
import { Callout, Chip, INK, LTitle, ORANGE, RED, SANS, TE } from "../cyclone2/overlay";
import { Cam, CamCfg, keyed, project, rampOut, Stage, V3 } from "../cyclone2/stage";
import { Auction, Gallery, HEIST, Lights, Louvre, Refectory, Workshop } from "./World";

// ---------- the script (English letters for subtitles; *key* word in orange), one shot per line ----------
const LINES: { sub: string; dur: number }[] = [
  { sub: "Prapanchamlo athi famous painting ki *kanubommalu* levu. Enduko telusa?", dur: 6.0 },
  { sub: "Ithanu *Leonardo da Vinci*. 500 ella kritham Italy lo puttina painter, scientist, inventor.", dur: 7.5 },
  { sub: "Aayana poorthi chesina paintings *iravai* kante thakkuve. Kaani prathi okkati oka adbhutham.", dur: 7.0 },
  { sub: "Modhatidhi, *Mona Lisa*. Deenni aayana dhaadhaapu padhahaaru samvatsaraalu geesthune unnaru.", dur: 7.5 },
  { sub: "*Sfumato* technique tho, geethalu lekunda rangulni pogalaa kalipaaru. Andhuke aame navvu maarutunnattu anipisthundhi.", dur: 9.0 },
  { sub: "Mari kanubommalu? Vandhala ella *cleaning* lo avi cherigipoyi undochu ani experts antaru.", dur: 7.5 },
  { sub: "1911 lo ee painting Louvre nunchi *dhonga thanam* ayyindhi. Rendella tharvatha dhorikindhi. Aa dhonga thaname deenni famous chesindhi.", dur: 10.0 },
  { sub: "Rendodhi, *The Last Supper*. Milan lo oka church godaa meedha, dhaadhaapu thommidhi meters podavu.", dur: 8.0 },
  { sub: "Endina godaa meedha kotha paddhathilo vesaaru. Andhuke aayana bathikundagaane *rangulu* oodipovadam modalaindhi.", dur: 8.5 },
  { sub: "Dhaanni kaapaadadaaniki restoration ke *21 samvatsaraalu* pattindhi.", dur: 5.5 },
  { sub: "Moododhi, *Vitruvian Man*. Oka vruttham, oka chathurasram lo manishi. Mana shareera kolathalu entha perfect o choopisthundhi.", dur: 11.0 },
  { sub: "Naalugodhi, *Lady with an Ermine*. Aame chethilo unnadhi oka thellati weasel. Leonardo vesina naalugu women portraits lo idhi okati.", dur: 10.0 },
  { sub: "Aidodhi, *Salvator Mundi*. 2017 lo 450 million dollars ki ammudupoyindhi. Kaani idhi nijamgaa Leonardo vesindhaa ani ippatiki charcha.", dur: 11.0 },
  { sub: "Inko secret: Leonardo thana notes anni *mirror writing* lo raasevaaru, addhamlo choosthene chadhavagalam.", dur: 8.0 },
  { sub: "500 ella tharvatha kuda, kotla mandhi choosthunnaru. Mee *favourite* painting edhi? Comments lo cheppandi.", dur: 8.0 },
];
// each line's [start, end] in the VO (public/davinci/vo/vo.wav, Bunty on ElevenLabs), from its pauses (vo/lines.json)
const AT: [number, number][] = [[0.15, 4.75], [5.26, 12.38], [12.83, 18.6], [19.2, 24.71], [25.19, 33.89], [34.51, 40.01], [40.43, 50.13], [50.87, 57.06], [57.36, 64.21], [64.58, 68.55], [69.33, 78.46], [79.22, 89.23], [89.98, 104.49], [105.06, 109.42], [109.71, 118.2]];
AT.forEach(([a, b], i) => { LINES[i].dur = b - a + 0.25; });
const STARTS = AT.map(([a]) => a);
export const DAVINCI = { fps: 30, width: 1080, height: 1920, seconds: 121 };

// one-line subtitle: the line in chunks of up to 4 words shown in turn; spoken words fill in
const Subtitle: React.FC<{ s: number }> = ({ s }) => {
  const i = LINES.findIndex((_, k) => s >= STARTS[k] && s < STARTS[k] + LINES[k].dur);
  if (i < 0) return null;
  const words = LINES[i].sub.split(" "), chunks: string[][] = [];
  for (let k = 0; k < words.length; k += 4) chunks.push(words.slice(k, k + 4));
  const u = (s - STARTS[i]) / (LINES[i].dur - 0.4), c = Math.min(chunks.length - 1, Math.floor(u * chunks.length)), within = u * chunks.length - c;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1560, display: "flex", justifyContent: "center" }}>
      <div style={{ display: "flex", gap: 14, whiteSpace: "nowrap", fontFamily: SANS, fontWeight: 600, fontSize: 50, letterSpacing: "-0.02em", textShadow: "0 2px 14px rgba(0,0,0,0.6)" }}>
        {chunks[c].map((w, k) => <span key={k} style={{ color: w.includes("*") ? ORANGE : k / chunks[c].length <= within ? "#fff" : "rgba(255,255,255,0.45)" }}>{w.replace(/\*/g, "")}</span>)}
      </div>
    </div>
  );
};

// ---------- shots ----------
type P = (p: V3) => [number, number, boolean];
type ShotOut = { c: CamCfg; world: React.ReactNode; bg: string; over?: (P: P) => React.ReactNode };
const cam = (k: number[][], u: number): CamCfg => { const v = keyed(k, u); return { pos: [v[0], v[1], v[2]], target: [v[3], v[4], v[5]], fov: v[6] }; };
const win = (u: number, a: number) => rampOut(u, a, a + 0.6);
const xy = ([x, y]: [number, number, boolean]) => ({ x, y });
const T = (u: number, te: string, en: string) => <LTitle te={te} en={en} k={win(u, 0.3)} dark />;
const SHOTS: ((u: number, len: number) => ShotOut)[] = [
  // 1 — the hook: over the Louvre crowd, pushing in to the Mona Lisa's brow
  (u, len) => ({ bg: "#22304A", c: cam([[0, 0, 1.9, 9.5, 0, 1.9, 0, 40], [len, 0, 2.1, 1.5, 0, 2.15, 0, 26]], u), world: <Louvre t={u} />,
    over: (P) => <>{T(u, "కనుబొమ్మలు ఎక్కడ?", "THE MOST FAMOUS PAINTING")}{u > len - 2.2 ? <Callout {...xy(P([0.08, 2.22, 0.1]))} dx={-240} dy={300} te="కనుబొమ్మలు లేవు" en="NO EYEBROWS" color={ORANGE} k={win(u, len - 2.2)} /> : null}</> }),
  // 2 — Leonardo himself: tight on his portrait, then pulling back into his workshop as the inventions move
  (u, len) => ({ bg: "#3A2A1C", c: cam([[0, 0.9, 2.78, -0.7, 0.9, 2.78, -3, 34], [2.6, 0.9, 2.75, -0.35, 0.9, 2.75, -3, 36], [len, 3.4, 2.4, 5.2, -0.4, 1.9, -1.2, 46]], u), world: <Workshop t={u} />,
    over: () => <>{T(u, "Leonardo da Vinci", "1452 – 1519 · FLORENCE")}<Tags u={u - 2.6} items={["Painter", "Scientist", "Inventor"]} /></> }),
  // 3 — fewer than 20 paintings: past the canvases to the spinning aerial screw
  (u, len) => ({ bg: "#3A2A1C", c: cam([[0, -2.6, 1.7, 3.6, -5.2, 0.9, -1.6, 44], [len, -1.2, 2.0, 3.2, -3.4, 1.6, -1.4, 42]], u), world: <Workshop t={u + 8} />,
    over: () => <>{T(u, "20 కంటే తక్కువ paintings", "FEWER THAN 20 FINISHED")}<Big u={u} text="< 20" /></> }),
  // 4 — the Mona Lisa on his easel, by candlelight
  (u, len) => ({ bg: "#3A2A1C", c: cam([[0, 0.9, 1.6, 2.4, 2.36, 1.42, -1.48, 40], [len, 1.4, 1.5, 1.2, 2.36, 1.42, -1.48, 36]], u), world: <Workshop t={u + 15} />,
    over: () => <>{T(u, "Mona Lisa", "1503 – 1519 · 16 YEARS ON ONE PAINTING")}<Big u={u} text="16 yrs" /></> }),
  // 5 — sfumato: right up to the smile, the glazes shown as layers
  (u, len) => ({ bg: "#22304A", c: cam([[0, 0, 2.05, 2.2, 0, 2.0, 0, 26], [len, 0.02, 2.02, 1.05, 0.02, 2.0, 0, 22]], u), world: <Louvre t={u} crowd={false} />,
    over: () => <>{T(u, "Sfumato: పొగలా రంగులు", "NO HARD LINES · THIN GLAZES")}<Glazes k={win(u, 1.5)} /></> }),
  // 6 — the eyebrows, cleaned away
  (u, len) => ({ bg: "#22304A", c: cam([[0, 0, 2.22, 1.25, 0, 2.2, 0, 22], [len, 0, 2.22, 1.0, 0, 2.2, 0, 20]], u), world: <Louvre t={u} crowd={false} />,
    over: (P) => <>{T(u, "Cleaning లో చెరిగిపోయాయా?", "LOST TO CENTURIES OF CLEANING")}<Callout {...xy(P([0.07, 2.23, 0.1]))} dx={-240} dy={320} te="ఇక్కడ ఉండేవి?" en="EYEBROWS WERE HERE?" color={ORANGE} k={win(u, 1)} /></> }),
  // 7 — 1911, in beats: the closed museum at night; the painting tips off its hooks; a silhouette walks out with it;
  // the empty wall while the calendar runs to 1913; it comes back; then daylight, the crowds and the headlines
  (u, len) => {
    const B = HEIST;
    const c = u < B.gone ? cam([[0, 0, 1.95, 6.4, 0, 1.9, 0, 40], [B.gone, 0, 1.9, 3.4, 0, 1.75, 0, 40]], u)
      : u < B.out ? cam([[B.gone, -3.6, 1.6, 7.4, 5.0, 1.3, 3.6, 46], [B.out, -3.2, 1.6, 7.0, 5.8, 1.3, 4.0, 46]], u)
      : u < B.crowd ? cam([[B.out, 0, 1.9, 3.8, 0, 1.85, 0, 40], [B.crowd, 0, 1.9, 3.4, 0, 1.85, 0, 40]], u)
      : cam([[B.crowd, 0, 2.1, 7.5, 0, 1.95, 0, 46], [len, 0, 2.4, 9.5, 0, 2.0, 0, 50]], u);
    const year = u < B.out + 0.2 ? 1911 : u < B.out + 0.45 ? 1912 : 1913;
    return { bg: u < B.back ? "#0E1428" : "#22304A", c, world: <Louvre t={u} crowd={false} heist={u} />,
      over: () => <>
        {u >= B.out && u < B.back ? <AbsoluteFill style={{ background: "rgba(6,12,40,0.55)", mixBlendMode: "multiply" }} /> : null}
        {u < B.out ? <TheftClip /> : null}
        {T(u, u < B.out ? "1911: దొంగతనం!" : u < B.crowd ? "1913: దొరికింది" : "ప్రపంచ famous", u < B.out ? "21 AUGUST 1911 · STOLEN FROM THE LOUVRE" : u < B.crowd ? "FOUND IN FLORENCE" : "THE THEFT MADE IT FAMOUS")}
        {u < 1.6 ? <div style={{ position: "absolute", left: 0, right: 0, top: 1240, display: "flex", justifyContent: "center", opacity: win(u, 0.3) * (1 - rampOut(u, 1.3, 1.6)) }}><Chip bg="rgba(8,12,26,0.8)" style={{ fontSize: 30 }}>Monday, 21 August 1911 · museum closed</Chip></div> : null}
        {u > B.out - 0.9 && u < B.out ? <Stamp text="STOLEN" /> : null}
        {u >= B.out && u < B.home ? <div style={{ position: "absolute", left: 0, right: 0, top: 1150, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 170, letterSpacing: "-0.03em", color: "#fff", textShadow: "0 8px 40px rgba(0,0,0,0.5)" }}>{year}</div> : null}
        {u > B.home - 0.1 && u < B.crowd ? <Stamp text="FOUND 1913" color="#22A563" /> : null}
        {u > B.crowd ? <Headlines u={u - B.crowd} /> : null}
      </> };
  },
  // 8 — The Last Supper at its real size, down the length of the hall
  (u, len) => ({ bg: "#5A4632", c: cam([[0, 0, 1.7, 20, 0, 3.0, 0, 40], [len, 0, 1.8, 13.5, 0, 3.0, 0, 42]], u), world: <Refectory t={u} />,
    over: (P) => <>{T(u, "The Last Supper", "1495 – 1498 · MILAN")}<Measure P={P} x0={-4.41} x1={4.41} y={0.72} k={win(u, 1.5)} label="≈ 9 m" /></> }),
  // 9 — the wall cut open: stone, plaster, gesso, thin paint; damp rises, flakes fall
  (u, len) => {
    const cut = rampOut(u, 0.6, 2.0);
    const L = (k: number, z: number): V3 => [4.9 + 0.1 * k * cut + 0.8, 3.3 + 0.9 - k * 0.55, z + 0.25 * k * cut];
    return { bg: "#5A4632", c: cam([[0, 4.2, 3.6, 5.0, 4.9, 3.3, 0.2, 44], [len, 4.0, 3.4, 3.8, 5.0, 3.3, 0.3, 42]], u), world: <Refectory t={u} cut={cut} flake={1} />,
      over: (P) => <>{T(u, "రంగులు ఊడిపోయాయి", "PAINTED ON A DRY WALL")}
        {([["Stone", "#8C8579", -0.25], ["Plaster", "#D8C8A8", 0.0], ["Gesso", "#F4EEE0", 0.06], ["Paint", "#B5543A", 0.085]] as [string, string, number][]).map(([n, c, z], k) => u > 1.6 + k * 0.4 ? <Callout key={n} {...xy(P(L(k, z)))} dx={-200} dy={-60 + k * 30} te={n} en={["THE WALL", "ROUGH COAT", "THE GROUND", "TEMPERA, NOT FRESCO"][k]} color={k === 3 ? RED : c} k={win(u, 1.6 + k * 0.4)} /> : null)}</> };
  },
  // 10 — 21 years of restoration: a restorer on the scaffold
  (u, len) => ({ bg: "#5A4632", c: cam([[0, 4.2, 2.6, 7.6, 0.6, 2.9, 0, 42], [len, 3.4, 2.9, 6.2, 0.8, 3.0, 0, 40]], u), world: <Refectory t={u} restorer />,
    over: () => <>{T(u, "Restoration: 1978 – 1999", "21 YEARS TO SAVE IT")}<Big u={u} text="21 yrs" /></> }),
  // 11 — Vitruvian Man: the circle and square lift off the page into the room
  (u, len) => ({ bg: "#232650", c: cam([[0, -2.4, 2.0, 5.2, -3.0, 2.0, 0, 38], [len, -2.9, 2.0, 4.2, -3.0, 2.0, 0.3, 38]], u), world: <Gallery t={u} ring={rampOut(u, 1.5, 4.5)} />,
    over: () => <>{T(u, "Vitruvian Man", "c. 1490 · PROPORTIONS OF THE BODY")}</> }),
  // 12 — Lady with an Ermine
  (u, len) => ({ bg: "#2E1E3C", c: cam([[0, 4.6, 2.2, 5.0, 3.0, 1.95, 0, 36], [len, 3.3, 2.15, 3.0, 3.0, 1.9, 0, 32]], u), world: <Gallery t={u} />,
    over: (P) => <>{T(u, "Lady with an Ermine", "c. 1490 · KRAKÓW")}{u > 2.5 ? <Callout {...xy(P([2.97, 1.72, 0.1]))} dx={240} dy={170} te="తెల్లటి weasel" en="AN ERMINE" color={ORANGE} k={win(u, 2.5)} /> : null}</> }),
  // 13 — Salvator Mundi: the room bids, the board runs up to $450M, the hammer falls
  (u, len) => ({ bg: "#1E2A44", c: cam([[0, 0.6, 2.4, 9.2, -0.2, 1.9, -0.5, 46], [len, 0.2, 2.2, 6.2, -0.6, 2.0, -0.5, 42]], u), world: <Auction t={u} />,
    over: () => <>{T(u, "Salvator Mundi", "CHRISTIE'S · NEW YORK · 2017")}<Board u={u} len={len} /></> }),
  // 14 — mirror writing, over his notebook on the table
  (u, len) => ({ bg: "#3A2A1C", c: cam([[0, -0.4, 2.3, 1.4, -0.6, 1.0, -0.5, 40], [len, -0.5, 2.1, 0.9, -0.6, 1.0, -0.5, 38]], u), world: <Workshop t={u + 30} />,
    over: () => <>{T(u, "Mirror writing", "HIS NOTEBOOKS")}<Mirror u={u} /></> }),
  // 15 — the Louvre crowd, pulling back
  (u, len) => ({ bg: "#22304A", c: cam([[0, 0, 2.2, 6.2, 0, 1.9, 0, 44], [len, 0, 3.0, 9.8, 0, 2.0, 0, 50]], u), world: <Louvre t={u + 4} />,
    over: () => T(u, "మీ favourite painting ఏది?", "COMMENT BELOW") }),
];

// ---------- 2D pieces ----------
const Tags: React.FC<{ u: number; items: string[] }> = ({ u, items }) => (
  <div style={{ position: "absolute", top: 1330, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 16 }}>
    {items.map((t, i) => <div key={t} style={{ opacity: win(u, 1 + i * 0.5), transform: `translateY(${(1 - win(u, 1 + i * 0.5)) * 20}px)` }}><Chip bg="rgba(255,252,245,0.94)" color={INK} style={{ fontSize: 32 }}>{t}</Chip></div>)}
  </div>
);
const Big: React.FC<{ u: number; text: string }> = ({ u, text }) => (
  <div style={{ position: "absolute", top: 1190, left: 0, right: 0, textAlign: "center", opacity: win(u, 1), transform: `scale(${0.85 + 0.15 * win(u, 1)})`, fontFamily: SANS, fontWeight: 800, fontSize: 150, letterSpacing: "-0.04em", color: "#fff", textShadow: "0 8px 40px rgba(0,0,0,0.5)" }}>{text}</div>
);
const Stamp: React.FC<{ text: string; color?: string }> = ({ text, color = RED }) => (
  <div style={{ position: "absolute", top: 1160, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
    <div style={{ transform: "rotate(-8deg)", border: `8px solid ${color}`, color, padding: "14px 34px", borderRadius: 16, fontFamily: SANS, fontWeight: 800, fontSize: 84, letterSpacing: "0.04em", background: "rgba(255,252,245,0.9)" }}>{text}</div>
  </div>
);
const Measure: React.FC<{ P: P; x0: number; x1: number; y: number; k: number; label: string }> = ({ P, x0, x1, y, k, label }) => {
  const [a, py] = P([x0, y, 0.1]), [b] = P([x1, y, 0.1]), m = a + (b - a) * k;
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <line x1={a} y1={py} x2={m} y2={py} stroke={ORANGE} strokeWidth={6} strokeLinecap="round" />
        <line x1={a} y1={py - 18} x2={a} y2={py + 18} stroke={ORANGE} strokeWidth={6} />
        {k > 0.98 ? <line x1={b} y1={py - 18} x2={b} y2={py + 18} stroke={ORANGE} strokeWidth={6} /> : null}
      </svg>
      <div style={{ position: "absolute", left: (a + b) / 2, top: py + 24, transform: "translateX(-50%)", opacity: k, fontFamily: SANS, fontWeight: 800, fontSize: 72, color: "#fff", textShadow: "0 4px 20px rgba(0,0,0,0.5)" }}>{label}</div>
    </>
  );
};
// the theft (Flow, Omni 1.1 Flash, animated from our own night-Louvre frame): clip seconds 1.5–10 played at 1.7x over the
// shot's first 5 s; scaled 1.24x from the top so Flow's mark at the bottom edge falls outside the frame
const SHOT7_FROM = 40.13;
const TheftClip: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <Sequence from={Math.round(SHOT7_FROM * fps)} durationInFrames={Math.round(5.1 * fps)} layout="none">
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <OffthreadVideo src={staticFile("davinci/v07-theft.mp4")} startFrom={Math.round(1.5 * fps)} playbackRate={1.7} muted style={{ position: "absolute", left: -130, top: 0, maxWidth: "none", maxHeight: "none", width: 1080 * 1.24, height: 1920 * 1.24, objectFit: "cover" }} />
      </AbsoluteFill>
    </Sequence>
  );
};
// newspapers flying in: the theft made the painting famous
const Headlines: React.FC<{ u: number }> = ({ u }) => (
  <>
    {["MONA LISA STOLEN!", "WHERE IS MONA LISA?", "MONA LISA FOUND!"].map((h, i) => {
      const k = rampOut(u, i * 0.4, i * 0.4 + 0.5);
      return (
        <div key={h} style={{ position: "absolute", left: 90 + i * 40, top: 300 + i * 150, width: 860, opacity: k, transform: `rotate(${(i - 1) * 3}deg) translateY(${(1 - k) * 40}px)`, background: "#F1EADB", borderRadius: 10, padding: "18px 30px", boxShadow: "0 18px 40px rgba(0,0,0,0.45)" }}>
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 20, letterSpacing: "0.2em", color: "#6A5A44", borderBottom: "2px solid #6A5A44", paddingBottom: 6 }}>{["AUGUST 1911", "1912", "DECEMBER 1913"][i]}</div>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 64, letterSpacing: "-0.02em", color: "#1E1A14", marginTop: 8 }}>{h}</div>
        </div>
      );
    })}
  </>
);
// the glazes: thin translucent layers fanning apart, each a few thousandths of a millimetre
const Glazes: React.FC<{ k: number }> = ({ k }) => (
  <div style={{ position: "absolute", left: 90, right: 90, top: 1120, opacity: k }}>
    {Array.from({ length: 6 }, (_, i) => (
      <div key={i} style={{ height: 22, marginTop: 6 + 14 * k, borderRadius: 6, background: `rgba(${150 + i * 14}, ${100 + i * 10}, ${50 + i * 6}, ${0.35 + i * 0.1})`, transform: `translateX(${(i - 2.5) * 18 * k}px)` }} />
    ))}
    <div style={{ fontFamily: TE, fontWeight: 700, fontSize: 36, color: "#fff", textAlign: "center", marginTop: 18, textShadow: "0 2px 12px rgba(0,0,0,0.6)" }}>చాలా సన్నని రంగుల పొరలు</div>
  </div>
);
const Board: React.FC<{ u: number; len: number }> = ({ u, len }) => {
  const v = 100 + 350.3 * Math.pow(rampOut(u, 1.0, len - 3.5), 1.3), sold = u > len - 3.0, q = rampOut(u, len - 1.6, len - 1.0);
  return (
    <div style={{ position: "absolute", top: 1100, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
      <div style={{ padding: "18px 40px", borderRadius: 22, background: "rgba(10,14,22,0.86)", border: `4px solid ${sold ? "#22A563" : ORANGE}`, fontFamily: SANS, fontWeight: 800, fontSize: 110, color: "#fff", letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums" }}>${v.toFixed(1)}M</div>
      {sold ? <Chip bg="#22A563" style={{ fontSize: 40, fontWeight: 800 }}>SOLD · MOST EXPENSIVE PAINTING</Chip> : null}
      {q > 0 ? <div style={{ opacity: q }}><Chip bg={RED} style={{ fontSize: 36 }}>నిజంగా Leonardo వేసిందా?</Chip></div> : null}
    </div>
  );
};
const Mirror: React.FC<{ u: number }> = ({ u }) => {
  const f = rampOut(u, 2.5, 3.6);
  return (
    <div style={{ position: "absolute", top: 1080, left: 90, right: 90, padding: "36px 46px", borderRadius: 24, background: "#EADBB8", boxShadow: "0 20px 60px rgba(0,0,0,0.4)" }}>
      <div style={{ fontFamily: SANS, fontStyle: "italic", fontWeight: 600, fontSize: 54, lineHeight: 1.3, color: "#5A3B1E", transform: `scaleX(${1 - 2 * (1 - f)})`, textAlign: "center" }}>Learning never exhausts the mind</div>
      <div style={{ fontFamily: TE, fontWeight: 700, fontSize: 34, color: "#5A3B1E", textAlign: "center", marginTop: 14, opacity: f }}>అద్దంలో చూస్తేనే చదవగలం</div>
    </div>
  );
};

const Frame: React.FC<{ sh: ShotOut; s: number; dip: number; subs?: boolean }> = ({ sh, s, dip, subs = true }) => {
  const P = (p: V3) => project(sh.c, p);
  return (
    <AbsoluteFill style={{ background: "#1A1512" }}>
      <TeluguFont />
      <Stage>
        <Cam {...sh.c} />
        <color attach="background" args={[sh.bg]} />
        <Lights />
        {sh.world}
      </Stage>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,8,12,0.55) 0%, rgba(10,8,12,0) 22%, rgba(10,8,12,0) 70%, rgba(10,8,12,0.6) 100%)" }} />
      {sh.over?.(P)}
      {subs ? <Subtitle s={s} /> : null}
      {dip > 0 ? <AbsoluteFill style={{ background: "#0B0B10", opacity: dip }} /> : null}
    </AbsoluteFill>
  );
};
export const DaVinciFilm: React.FC = () => {
  const frame = useCurrentFrame(), { fps } = useVideoConfig(), s = frame / fps;
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (s >= STARTS[k] - 0.3) i = k;
  const from = i ? STARTS[i] - 0.3 : 0, len = (i + 1 < SHOTS.length ? STARTS[i + 1] - 0.3 : DAVINCI.seconds) - from, u = s - from;
  const end = interpolate(s, [119.2, 120.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <Audio src={staticFile("davinci/vo/vo.wav")} />
      <Audio src={staticFile("davinci/music.mp3")} volume={0.13} />
      <Frame sh={SHOTS[i](u, len)} s={s} dip={Math.max(end, Math.max(0, 1 - rampOut(u, 0, 0.35)) * (i ? 0.6 : 1))} />
    </AbsoluteFill>
  );
};
// the short cut (for Gnanpaul T): the hook through the first Last Supper shot, no theft shot (VO 40.13–50.57 cut out in
// its pauses), no subtitles; the VO stops before line 9 and the film ends on a credit card over a blurred Mona Lisa
const CUT_A = STARTS[6] - 0.3, CUT_B = STARTS[7] - 0.3, GAP = CUT_B - CUT_A, VO_END = STARTS[8] - 0.1, SHORT_END = 58.4, CARD = 4.5;
export const DAVINCI_SHORT = { ...DAVINCI, seconds: Math.ceil(SHORT_END - GAP + CARD) };
const Credit: React.FC<{ u: number }> = ({ u }) => {
  const bg = rampOut(u, 0, 0.8), k = rampOut(u, 0.5, 1.3), k2 = rampOut(u, 0.8, 1.6);
  return (
    <AbsoluteFill style={{ background: "#0B0B10", alignItems: "center", justifyContent: "center", textAlign: "center" }}>
      {/* the Mona Lisa, slowly pushing in behind the name, softened and darkened so the type reads */}
      <Img src={staticFile("davinci/mona.jpg")} style={{ position: "absolute", top: 0, left: "50%", height: 1920, width: "auto", maxWidth: "none", opacity: bg, transform: `translateX(-50%) scale(${1.08 + 0.012 * u})`, filter: "blur(9px) brightness(0.5) saturate(0.9)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 45% at 50% 50%, rgba(11,11,16,0.15) 0%, rgba(11,11,16,0.75) 100%)" }} />
      <div style={{ position: "relative", opacity: k, transform: `translateY(${(1 - k) * 24}px)`, fontFamily: SANS, fontWeight: 800, fontSize: 84, letterSpacing: "-0.03em", color: "#fff", textShadow: "0 6px 30px rgba(0,0,0,0.6)" }}>Made by Gnanpaul T</div>
      <div style={{ position: "relative", width: 120 * k2, height: 5, borderRadius: 3, background: ORANGE, margin: "26px 0 22px" }} />
      <div style={{ position: "relative", opacity: k2, transform: `translateY(${(1 - k2) * 16}px)`, fontFamily: SANS, fontWeight: 600, fontSize: 46, letterSpacing: "-0.01em", color: "#F3EDE2", textShadow: "0 4px 20px rgba(0,0,0,0.6)" }}>History Lecturer</div>
    </AbsoluteFill>
  );
};
export const DaVinciShort: React.FC = () => {
  const frame = useCurrentFrame(), { fps, durationInFrames } = useVideoConfig(), t = frame / fps, s = t < CUT_A ? t : t + GAP;
  let i = 0;
  for (let k = 0; k <= 7; k++) if (k !== 6 && s >= STARTS[k] - 0.3) i = k;
  const from = i ? STARTS[i] - 0.3 : 0, len = (i === 5 ? CUT_A : i === 7 ? SHORT_END : STARTS[i + 1] - 0.3) - from, u = s - from;
  const end = interpolate(s, [SHORT_END - 0.8, SHORT_END], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const music = 0.13 * interpolate(frame, [durationInFrames - 1.5 * fps, durationInFrames - 1], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <Sequence durationInFrames={Math.round(CUT_A * fps)}><Audio src={staticFile("davinci/vo/vo.wav")} /></Sequence>
      <Sequence from={Math.round(CUT_A * fps)} durationInFrames={Math.round((VO_END - CUT_B) * fps)}><Audio src={staticFile("davinci/vo/vo.wav")} startFrom={Math.round(CUT_B * fps)} /></Sequence>
      <Audio src={staticFile("davinci/music.mp3")} volume={music} />
      {s < SHORT_END ? <Frame sh={SHOTS[i](u, len)} s={s} dip={Math.max(end, Math.max(0, 1 - rampOut(u, 0, 0.35)) * (i ? 0.6 : 1))} subs={false} />
        : <Credit u={s - SHORT_END} />}
    </AbsoluteFill>
  );
};
// one still per shot (at 60% of it), for the contact sheet
export const DaVinciSheet: React.FC = () => {
  const k = Math.min(useCurrentFrame(), SHOTS.length - 1), len = LINES[k].dur, u = len * 0.6;
  return <Frame sh={SHOTS[k](u, len)} s={STARTS[k] + u - 0.3} dip={0} />;
};
export const DAVINCI_PREVIEW = { ...DAVINCI, fps: 15 };
export const DAVINCI_SHEET = { fps: 30, width: 1080, height: 1920, frames: SHOTS.length };

// a clean plate for Flow: the night Louvre, no titles or subtitles (frame 0 = 9:16 start frame)
export const DaVinciPlate: React.FC = () => (
  <AbsoluteFill>
    <Stage>
      <Cam pos={[2.6, 1.7, 7.4]} target={[0.2, 1.45, 0.8]} fov={48} />
      <color attach="background" args={["#0E1428"]} />
      <Lights />
      <Louvre t={0} crowd={false} heist={0.5} />
    </Stage>
    <AbsoluteFill style={{ background: "rgba(6,12,40,0.32)", mixBlendMode: "multiply" }} />
  </AbsoluteFill>
);
