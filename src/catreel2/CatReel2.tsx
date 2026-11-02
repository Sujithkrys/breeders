// v2 of the cat reel (CatReel.tsx, unchanged): the same Claude-chat film, timeline and edits, with the cat footage straight
// from Google Flow (no lip-sync warping) — scripts/catreel/build_cat2.py fits the voice to the clips instead. Cat assets
// come from public/catreel2; everything else is shared with v1.
// Breeders cat reel v3 (9:16), the Claude-chat format of the user's reference reel: everything happens in the Claude
// app. Breeders Cat says a line (talking in a small window, top right) while a slash command is typed in Claude's
// composer with the take attached; it's sent, Claude answers "Editing with …", the edit plays as a card in the chat
// and zooms to full screen. All eleven commands play that way; the close types "breeders" and lands on the pack.
// Look frames: out/Breeders-CatReel-v7-look-frames.png (Claude UI in Claude's colours; edits and the pack frame in
// Breeders blue; the edit designs are the approved v6 ones).
// Data from scripts/catreel (timeline2.py → lipsync2.py → gen-data.py → matte_out.py):
//  - public/catreel/cat.mp4: the cat, lip-synced to the voice and baked as one smooth video (crossfaded joins)
//  - public/catreel/matte/m_NNNNN.webp: cut-outs of cat.mp4 frames for the depth edits; f_NNNNN.jpg plain frames
//  - public/catreel/audio/master.wav: the voice (temp TTS until the user's recording replaces audio/lines/NN.wav)
//  - src/catreel/data.ts: scene slots, the edit start (CARD), the face track
// The cat footage is the user's Flow exception; everything else is drawn here.
import React, { createContext, useContext } from "react";
import { AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ease, loadFonts, ramp } from "../utils";
import { CARD, FREEZE, FREEZE_GF, SCENES, SECONDS, TRACK, type Scene } from "./data";

loadFonts();

export const CAT2 = { fps: 30, width: 1080, height: 1920, seconds: SECONDS };
const W = 1080, H = 1920, FPS = 30;
const F = "Inter, sans-serif";
const M = "'Geist Mono', monospace";
const BLUE = "#0067FC", BLUE2 = "#3D8BFF";
const C = { ink: "#111111", cream: "#F2EFE8", grey: "#E6E6E6", lav: "#C4B9FD", plum: "#5B2A5E", green: "#0C5A2F", ink2: "#6B6B6B" };
// the Claude app (dark)
const A = { bg: "#1F1E1C", panel: "#2C2B28", line: "#3A3935", btn: "#2A2926", seg: "#3B3A36", text: "#F4F3EE", mute: "#9C9A92", dim: "#7E7C75", or: "#D97757", orT: "#E8875F", pill: "#33312D", kb: "#2A2A2B", key: "#535355", key2: "#3D3D3F" };
// a command's slot (seconds): type, send, Claude generates (card), the edit plays in the card (CARD, the cat says its
// line), zoom to full screen
const T = { type0: 0.1, type1: 0.62, send: 0.72, edit: 0.78, zoom0: CARD + 0.9, zoom1: CARD + 1.2 };
const EDITS: Record<string, string> = {
  depth: "Your title behind your head", orbit: "Your product floating around you", wall: "Your app on the wall behind you",
  track: "Labels that follow you around", keynote: "Show your app like a keynote", split: "Your product and you, side by side",
  rank: "Rank anything, After Effects style", data: "Numbers that pop as you say them", freeze: "A freeze-frame movie intro",
  caption: "Captions that look premium", pip: "Demos that keep you on screen",
};
const CMD_LIST = SCENES.filter((s) => s.cmd).map((s) => [s.cmd!, EDITS[s.k]] as [string, string]);

// ---------- timing helpers ----------
const eo = (t: number, a: number, b: number) => ramp(t, [a, b], [0, 1], ease.out);
const eio = (t: number, a: number, b: number) => ramp(t, [a, b], [0, 1], ease.inOut);
const lin = (t: number, a: number, b: number) => ramp(t, [a, b], [0, 1], ease.linear);
const back = (t: number, a: number, b: number) => ramp(t, [a, b], [0, 1], ease.outBack);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const bump = (t: number, a: number, p: number, b: number) => interpolate(t, [a, p, b], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const useLocal = () => useCurrentFrame() / useVideoConfig().fps;

// ---------- the cat ----------
// the scene's first frame, so every copy of cat.mp4 in a scene plays in sync with the voice
const FromCtx = createContext(0);
const fill: React.CSSProperties = { position: "absolute", left: 0, top: 0, width: "100%", height: "100%", objectFit: "cover" };
// edits that layer a cut-out over the footage use `still` (the same frame as a jpg) for the footage too: in playback a
// <video> lags the per-frame cut-out, which showed as a dark copy of the cat behind it
const Cat: React.FC<{ matte?: boolean; still?: boolean; gf?: number; style?: React.CSSProperties }> = ({ matte, still, gf = 0, style }) => {
  const from = useContext(FromCtx);
  if (matte || still) {
    const n = String(gf).padStart(5, "0");
    // the cut-out keeps only the cat: an oval round its body on the face track (isnet also keeps the office chair)
    const [tx, ty] = TRACK[Math.min(TRACK.length - 1, gf)];
    if (matte && gf !== FREEZE_GF) {
      // only the head and shoulders come from the cut-out (titles and screens only ever pass behind those); below the
      // chest the plain frame is shown, steady — the cut-out's edge round the paws and the desk flickered frame to frame
      const chest = ty * 100 + 16;
      const top = `radial-gradient(ellipse 29% 40% at ${tx * 100}% ${ty * 100 + 15}%, #000 88%, transparent 100%), linear-gradient(#000 ${chest - 3}%, transparent ${chest + 3}%)`;
      const low = `linear-gradient(transparent ${chest - 3}%, #000 ${chest + 3}%)`;
      return (
        <>
          <Img src={staticFile(`catreel2/matte/m_${n}.webp`)} style={{ ...fill, WebkitMaskImage: top, maskImage: top, WebkitMaskComposite: "source-in", maskComposite: "intersect", ...style }} />
          <Img src={staticFile(`catreel2/matte/f_${n}.jpg`)} style={{ ...fill, WebkitMaskImage: low, maskImage: low, ...style }} />
        </>
      );
    }
    return <Img src={staticFile(matte ? `catreel2/matte/m_${n}.webp` : `catreel2/matte/f_${n}.jpg`)} style={{ ...fill, ...style }} />;
  }
  return <OffthreadVideo src={staticFile("catreel2/cat.mp4")} trimBefore={from} muted style={{ ...fill, ...style }} />;
};
const useGF = () => useContext(FromCtx) + useCurrentFrame();

// ---------- finishing ----------
const Grain: React.FC<{ o?: number }> = ({ o = 0.09 }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ backgroundImage: `url(${staticFile("catreel/grain.png")})`, backgroundPosition: `${(f * 137) % 512}px ${(f * 251) % 512}px`, mixBlendMode: "overlay", opacity: o, pointerEvents: "none" }} />;
};
const Vig: React.FC = () => <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 45%, transparent 55%, rgba(0,0,0,0.42))", pointerEvents: "none" }} />;
const Mono: React.FC<{ x: number; y: number; children: React.ReactNode; color?: string; size?: number; o?: number; right?: boolean; center?: boolean }> = ({ x, y, children, color = "rgba(255,255,255,0.6)", size = 22, o = 1, right, center }) => (
  <div style={{ position: "absolute", top: y, ...(center ? { left: 0, right: 0, textAlign: "center" } : right ? { right: x } : { left: x }), fontFamily: M, fontSize: size, letterSpacing: "0.1em", color, opacity: o, whiteSpace: "nowrap" }}>{children}</div>
);

// words timed across a spoken line by length
const wordTimes = (text: string, start: number, len: number): [string, number][] => {
  const ws = text.split(" ");
  const weights = ws.map((w) => w.length + 2);
  const tot = weights.reduce((a, b) => a + b, 0);
  let acc = 0;
  return ws.map((w, i) => {
    const t = start + (acc / tot) * len * 0.94;
    acc += weights[i];
    return [w, t];
  });
};
// captions: words land with the voice, the active word rides Breeders blue; words from `big` on land as one big line
const Captions: React.FC<{ l: number; words: [string, number][]; y: number; size?: number; big?: number; maxW?: number }> = ({ l, words, y, size = 72, big, maxW = 940 }) => {
  const small = big === undefined ? words : words.slice(0, big);
  const bigWords = big === undefined ? [] : words.slice(big);
  const bigAt = bigWords[0]?.[1] ?? 1e9;
  const pb = back(l, bigAt, bigAt + 0.34);
  const bigText = bigWords.map((w) => w[0]).join(" ");
  return (
    <div style={{ position: "absolute", left: (W - maxW) / 2, width: maxW, top: y, textAlign: "center", fontFamily: F, fontWeight: 600, fontSize: size, letterSpacing: "-0.035em", lineHeight: 1.12, color: "#fff" }}>
      {small.map(([w, at], i) => {
        const p = eo(l, at, at + 0.16);
        const next = small[i + 1]?.[1] ?? bigAt;
        const active = l >= at && l < next;
        return (
          <span key={i} style={{ display: "inline-block", marginRight: "0.24em", opacity: p ? (active ? 1 : 0.6) : 0, transform: `translateY(${(1 - p) * 0.3}em)` }}>
            <span style={{ background: active ? BLUE : "transparent", borderRadius: 14, padding: "2px 0.16em", margin: "0 -0.16em" }}>{w}</span>
          </span>
        );
      })}
      {bigWords.length ? (
        <div style={{ position: "relative", fontSize: size * 3.3, letterSpacing: "-0.066em", lineHeight: 0.95, marginTop: 10, opacity: l >= bigAt ? Math.min(1, pb * 1.4) : 0, transform: `scale(${lerp(1.16, 1, pb)})` }}>{bigText}</div>
      ) : null}
    </div>
  );
};

// ---------- shared drawing ----------
const glass: React.CSSProperties = { position: "absolute", background: "rgba(18,18,18,0.58)", backdropFilter: "blur(30px) saturate(1.5)", border: "1.5px solid rgba(255,255,255,0.12)", boxShadow: "0 1px 0 rgba(255,255,255,0.08) inset, 0 40px 80px -30px rgba(0,0,0,0.7)" };
const CURSOR = (fill = BLUE) => (
  <svg width="48" height="62" viewBox="0 0 16 22"><path d="M1 1V17.4L5.1 13.6 7.9 20.2 10.7 19 7.9 12.5H13.6Z" fill={fill} stroke="#fff" strokeWidth="1.4" /></svg>
);
const Cursor: React.FC<{ x: number; y: number; name?: string; press?: number }> = ({ x, y, name, press = 0 }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `scale(${1 - press * 0.12})`, transformOrigin: "0 0" }}>
    {CURSOR()}
    {name ? <div style={{ position: "absolute", left: 32, top: 44, background: BLUE, color: "#fff", fontFamily: F, fontSize: 24, fontWeight: 500, padding: "6px 14px", borderRadius: 10, whiteSpace: "nowrap" }}>{name}</div> : null}
  </div>
);
const Sel: React.FC<{ x: number; y: number; w: number; h: number; k?: number }> = ({ x, y, w, h, k = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, boxShadow: `inset 0 0 0 3px ${BLUE}`, opacity: Math.min(1, k * 1.6) }}>
    {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b], i) => (
      <i key={i} style={{ position: "absolute", left: a * w - 11, top: b * h - 11, width: 22, height: 22, background: "#fff", boxShadow: `inset 0 0 0 3px ${BLUE}`, transform: `scale(${k})` }} />
    ))}
  </div>
);
const Spark: React.FC<{ size: number; color?: string; rot?: number }> = ({ size, color = A.or, rot = 0 }) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={{ transform: `rotate(${rot}deg)`, flex: "none" }}>
    {Array.from({ length: 11 }, (_, i) => {
      const a = (i / 11) * Math.PI * 2 + 0.2, len = 44 + (i % 3) * 3, w = 10 - (i % 2) * 1.5;
      const x = Math.cos(a), y = Math.sin(a), nx = -y, ny = x;
      return <path key={i} d={`M${nx * w * 0.5} ${ny * w * 0.5} L${x * len + nx * 1.6} ${y * len + ny * 1.6} L${x * len - nx * 1.6} ${y * len - ny * 1.6} L${-nx * w * 0.5} ${-ny * w * 0.5}Z`} fill={color} />;
    })}
    <circle r={11} fill={color} />
  </svg>
);

// ======================================================================================================== the edits
// Each edit is a full 1080×1920 frame drawn at edit time r (0 = the moment it appears as a card in the chat).
type EditP = { sc: Scene; r: number; gf: number };
const slotLeft = (sc: Scene) => sc.len - CARD;
const lineAt = (sc: Scene) => (sc.lineT ?? sc.t) - sc.t - CARD;
// the line's words at the times they're spoken (from the recording), shifted so `base` is the line's start
const spoken = (sc: Scene, base: number): [string, number][] =>
  sc.words ? sc.words.map(([w, t]) => [w, base + t] as [string, number]) : wordTimes(sc.text!, base, sc.lineLen ?? 2);

// edit time (r) at which `word` of the slot's line is spoken (its first occurrence), or `fallback`
const wordR = (sc: Scene, word: string, fallback: number) => {
  const hit = spoken(sc, lineAt(sc)).find(([w]) => w.toLowerCase().replace(/[^a-z]/g, "") === word);
  return hit ? hit[1] : fallback;
};

const Depth: React.FC<EditP> = ({ sc, r, gf }) => {
  const push = lerp(1.0, 1.08, lin(r, 0, slotLeft(sc)));
  const rack = eo(r, 0, 0.35);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "50% 40%" }}>
        <Cat still gf={gf} style={{ filter: `brightness(${1 - rack * 0.4})` }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 190, textAlign: "center", fontFamily: F, fontWeight: 600, fontSize: 300, letterSpacing: "-0.065em", lineHeight: 0.88, color: "#fff", whiteSpace: "nowrap" }}>
          {"Ship it.".split("").map((ch, i) => {
            const at = 0.12 + i * 0.035;
            const p = back(r, at, at + 0.36);
            return <span key={i} style={{ display: "inline-block", opacity: r > at ? 1 : 0, transform: `translateY(${(1 - p) * -220}px)` }}>{ch === " " ? " " : ch}</span>;
          })}
        </div>
        <Cat matte gf={gf} />
      </AbsoluteFill>
      <Mono x={0} y={118} center color="rgba(255,255,255,0.72)" o={eo(r, 0.3, 0.6)}>BREEDERS CAT · TAKE 01</Mono>
      <Vig /><Grain />
    </AbsoluteFill>
  );
};

const Orbit: React.FC<EditP> = ({ r, gf }) => {
  const a = (o: number) => r * 0.9 + o;
  const inn = (i: number) => back(r, 0.05 + i * 0.12, 0.6 + i * 0.12);
  const sweep = eio(r, 0.9, 2.0);
  return (
    <AbsoluteFill style={{ perspective: 1700 }}>
      <Cat still gf={gf} style={{ filter: "brightness(0.62)" }} />
      <div style={{ ...glass, left: lerp(150, 60, Math.sin(a(0)) * 0.5 + 0.5), top: 250 + Math.cos(a(0)) * 20, width: 560, borderRadius: 40, padding: "28px 30px", transform: `rotateY(${24 + Math.sin(a(0)) * 6}deg) rotateZ(-3deg) scale(${lerp(0.8, 1, inn(0))})`, opacity: Math.min(1, inn(0)) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <Img src={staticFile("catreel/lumen-logo-light.svg")} style={{ width: 60, height: 60 }} />
          <div><div style={{ fontFamily: M, fontSize: 20, color: "rgba(255,255,255,0.55)", letterSpacing: "0.06em" }}>LUMEN · NOW</div><div style={{ fontFamily: F, fontSize: 34, fontWeight: 600, letterSpacing: "-0.02em", color: "#fff", marginTop: 4 }}>New signup</div></div>
        </div>
        <div style={{ fontFamily: F, fontSize: 28, color: "rgba(255,255,255,0.72)", marginTop: 12 }}>Northwind upgraded to Pro · 24 seats</div>
      </div>
      <Cat matte gf={gf} />
      <div style={{ ...glass, left: 540 - Math.sin(a(1.6)) * 40, top: 880 + Math.cos(a(1.6)) * 30, width: 500, borderRadius: 40, padding: 32, transform: `rotateY(${-20 + Math.sin(a(1.6)) * 5}deg) rotateZ(2.5deg) scale(${lerp(0.8, 1, inn(1))})`, opacity: Math.min(1, inn(1)) }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontFamily: M, fontSize: 20, letterSpacing: "0.1em", color: "rgba(255,255,255,0.55)" }}>REVENUE · OCTOBER</span>
          <span style={{ fontFamily: F, fontSize: 22, fontWeight: 600, color: "#fff", background: BLUE, borderRadius: 999, padding: "4px 14px" }}>+12.4%</span>
        </div>
        <div style={{ fontFamily: F, fontSize: 96, fontWeight: 600, letterSpacing: "-0.05em", lineHeight: 1.05, marginTop: 10, color: "#fff" }}>${Math.round(lerp(31000, 48290, eo(r, 0.3, 1.4))).toLocaleString("en-US")}</div>
        <svg width="436" height="150" style={{ marginTop: 14, display: "block", overflow: "visible" }}>
          <path d="M0 120 C 50 112, 80 96, 120 100 S 190 70, 230 76 S 300 40, 340 46 S 400 14, 436 10" fill="none" stroke={BLUE2} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - eio(r, 0.35, 1.3)} />
          <circle cx="436" cy="10" r={eio(r, 0.35, 1.3) > 0.98 ? 9 : 0} fill={BLUE2} />
        </svg>
      </div>
      <div style={{ ...glass, left: lerp(1100, -760, sweep), top: 1460, width: 680, borderRadius: 44, padding: 34, transform: "rotateY(18deg) rotateZ(-4deg) scale(1.16)", filter: "blur(7px)", opacity: sweep > 0 && sweep < 1 ? 1 : 0 }}>
        <div style={{ fontFamily: F, fontSize: 38, fontWeight: 600, color: "#fff" }}>Design review</div>
        <div style={{ fontFamily: F, fontSize: 28, color: "rgba(255,255,255,0.6)" }}>Today · 3:00 PM</div>
      </div>
      <Vig /><Grain />
    </AbsoluteFill>
  );
};

const Wall: React.FC<EditP> = ({ sc, r, gf }) => {
  const WL = wordR(sc, "wall", 0.4);                                   // the screen comes on as "wall" is said
  const rack = eio(r, WL - 0.1, WL + 0.4);
  const on = eo(r, WL - 0.12, WL + 0.18);
  const pin = eo(r, WL - 0.22, WL + 0.05);                             // the screen lands lit, never as a black box
  return (
    <AbsoluteFill>
      <Cat still gf={gf} style={{ filter: `blur(${rack * 5}px) brightness(${1 - rack * 0.2})`, transform: "scale(1.03)" }} />
      <div style={{ position: "absolute", left: 150, top: -40, width: 900, height: 700, background: "radial-gradient(ellipse at 50% 46%, rgba(110,150,255,0.16), transparent 64%)", opacity: on }} />
      <div style={{ position: "absolute", left: 200, top: 36, width: 800, height: 500, transform: `perspective(1900px) rotateY(7deg) scale(${lerp(0.94, 1, pin)})`, transformOrigin: "0 50%", opacity: pin, filter: `blur(${(1 - rack) * 2}px)` }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 10, background: "#0A0A0A", boxShadow: "34px 48px 80px rgba(0,0,0,0.62), 0 0 0 1.5px #2C2C2C" }} />
        <div style={{ position: "absolute", left: 8, right: 8, top: 8, bottom: 8, borderRadius: 4, overflow: "hidden", background: "#000" }}>
          <Img src={staticFile("catreel/lumen-app-dark.png")} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", opacity: on, transform: `translateY(${(1 - on) * 20}px)` }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(116deg, rgba(255,255,255,0.13) 0 24%, rgba(255,255,255,0) 24% 31%, rgba(255,255,255,0.05) 31% 38%, rgba(255,255,255,0) 38%)", transform: `translateX(${lerp(-120, 60, lin(r, 0, slotLeft(sc)))}px)` }} />
        </div>
      </div>
      <Cat matte gf={gf} style={{ filter: `blur(${rack * 3.5}px) brightness(${1 - rack * 0.12})`, transform: "scale(1.03)" }} />
      <Mono x={72} y={1800} color="rgba(255,255,255,0.7)" o={rack}>FOCUS → WALL · 2.4 M</Mono>
      <Vig /><Grain />
    </AbsoluteFill>
  );
};

const Track: React.FC<EditP> = ({ r, gf }) => {
  const [tx, ty] = TRACK[Math.min(TRACK.length - 1, gf)];
  const cx = tx * W, cy = ty * H;
  const box = eo(r, 0.05, 0.35);
  const l1 = eo(r, 0.4, 0.7), l2 = eo(r, 0.6, 0.9);
  const bx = cx - 240, by = cy - 430, bw = 480, bh = 600;
  const ax = cx + 10, ay = cy - 340;
  const ex = cx - 120, ey = cy - 20;
  return (
    <AbsoluteFill>
      <Cat />
      <Sel x={bx} y={by} w={bw} h={bh} k={box} />
      <div style={{ position: "absolute", left: bx + bw / 2 - 200, top: by + bh + 20, width: 400, textAlign: "center", opacity: box }}><span style={{ display: "inline-block", background: BLUE, color: "#fff", fontFamily: F, fontSize: 24, fontWeight: 500, padding: "6px 14px", borderRadius: 8 }}>Breeders Cat · 480 × 600</span></div>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <path d={`M${ax} ${ay} L ${ax + 130} ${ay - 140} L ${ax + 200} ${ay - 140}`} fill="none" stroke="#fff" strokeWidth={2.5} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - l1} />
        <path d={`M${ex} ${ey} L ${ex - 150} ${ey + 300} L ${ex - 220} ${ey + 300}`} fill="none" stroke="#fff" strokeWidth={2.5} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - l2} />
        <circle cx={ax} cy={ay} r={10 * l1} fill={BLUE} stroke="#fff" strokeWidth={3} />
        <circle cx={ex} cy={ey} r={10 * l2} fill={BLUE} stroke="#fff" strokeWidth={3} />
      </svg>
      <div style={{ ...glass, left: Math.min(ax + 200, W - 330), top: ay - 200, borderRadius: 24, padding: "16px 22px", opacity: l1, transform: `translateX(${(1 - l1) * 20}px)` }}>
        <div style={{ fontFamily: F, fontSize: 30, fontWeight: 600, color: "#fff", whiteSpace: "nowrap" }}>Breeders beanie</div>
        <div style={{ fontFamily: M, fontSize: 18, color: "rgba(255,255,255,0.55)", marginTop: 4, letterSpacing: "0.06em" }}>TRACK 01 · 0.98</div>
      </div>
      <div style={{ ...glass, left: Math.max(30, ex - 450), top: ey + 260, borderRadius: 24, padding: "16px 22px", opacity: l2, transform: `translateX(${(1 - l2) * -20}px)` }}>
        <div style={{ fontFamily: F, fontSize: 30, fontWeight: 600, color: "#fff", whiteSpace: "nowrap" }}>Blue eyes</div>
        <div style={{ fontFamily: M, fontSize: 18, color: "rgba(255,255,255,0.55)", marginTop: 4, letterSpacing: "0.06em" }}>TRACK 02 · 0.96</div>
      </div>
      <Vig /><Grain />
    </AbsoluteFill>
  );
};

const Phone: React.FC<{ style?: React.CSSProperties }> = ({ style }) => (
  <div style={{ position: "absolute", width: 460, height: 950, ...style }}>
    <div style={{ position: "absolute", inset: 0, borderRadius: 88, background: "linear-gradient(140deg,#E2E2E2 0%,#8A8A8A 22%,#3A3A3A 48%,#9A9A9A 78%,#D0D0D0 100%)", boxShadow: "0 50px 90px -30px rgba(0,0,0,0.7)" }} />
    <div style={{ position: "absolute", inset: 7, borderRadius: 82, background: "#050505" }} />
    <div style={{ position: "absolute", inset: 21, borderRadius: 68, overflow: "hidden" }}>
      <Img src={staticFile("catreel/lumen-phone-dark.png")} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(125deg, rgba(255,255,255,0.16) 0 34%, rgba(255,255,255,0) 34%)" }} />
    </div>
    <div style={{ position: "absolute", left: "50%", top: 44, width: 132, height: 38, marginLeft: -66, borderRadius: 20, background: "#000" }} />
  </div>
);
const Keynote: React.FC<EditP> = ({ r }) => {
  const rack = eio(r, 0, 0.4);
  const turn = eio(r, 0.05, 0.85);
  const head = eo(r, 0.5, 0.9);
  return (
    <AbsoluteFill style={{ perspective: 1500 }}>
      <Cat style={{ filter: `blur(${rack * 7}px) brightness(${1 - rack * 0.3})`, transform: "scale(1.05)" }} />
      <div style={{ position: "absolute", left: 380, top: 1730, width: 560, height: 70, borderRadius: "50%", background: "rgba(0,0,0,0.55)", filter: "blur(26px)", opacity: turn }} />
      <Phone style={{ left: lerp(900, 430, turn), top: lerp(900, 740, turn), transform: `rotateY(${lerp(75, -22, turn)}deg) rotateX(4deg) rotateZ(${lerp(14, 5, turn)}deg)` }} />
      <Mono x={70} y={110} color="rgba(255,255,255,0.75)" o={head}>LUMEN FOR IPHONE</Mono>
      <div style={{ position: "absolute", left: 66, top: 150, fontFamily: F, fontWeight: 600, fontSize: 96, letterSpacing: "-0.045em", lineHeight: 1, color: "#fff", opacity: head, transform: `translateY(${(1 - head) * 40}px)` }}>Your week,<br />in your pocket.</div>
      <Vig /><Grain />
    </AbsoluteFill>
  );
};

const Split: React.FC<EditP> = ({ sc, r }) => {
  const k = eio(r, 0, 0.42);
  const win = back(r, 0.15, 0.6);
  const cur = eio(r, 0.6, 1.2);
  const press = bump(r, 1.22, 1.28, 1.4);
  return (
    <AbsoluteFill style={{ background: "#0B0B0B" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 950 * k, background: C.grey, overflow: "hidden", perspective: 2200 }}>
        <Mono x={72} y={72} color={C.ink2}>PRODUCT · LIVE</Mono>
        <Mono x={72} y={72} right color={C.ink2}>LUMEN.APP</Mono>
        <div style={{ position: "absolute", left: 80, top: 150, width: 920, height: 631, borderRadius: 22, overflow: "hidden", background: "#fff", boxShadow: "0 2px 4px rgba(0,0,0,0.06), 0 50px 90px -30px rgba(0,0,0,0.45)", transform: `rotateX(7deg) translateY(${(1 - win) * 300}px)`, transformOrigin: "50% 100%" }}>
          <div style={{ height: 56, background: "#1A1A1A", display: "flex", alignItems: "center", gap: 10, padding: "0 22px" }}>
            {[0, 1, 2].map((i) => <i key={i} style={{ width: 14, height: 14, borderRadius: 7, background: "#444" }} />)}
            <span style={{ marginLeft: 180, fontFamily: M, fontSize: 20, color: "#9A9A9A", background: "#262626", borderRadius: 10, padding: "6px 120px" }}>lumen.app</span>
          </div>
          <Img src={staticFile("catreel/lumen-site.png")} style={{ width: "100%", display: "block", transform: `translateY(${-lin(r, 1.4, slotLeft(sc)) * 60}px)` }} />
        </div>
        <Cursor x={lerp(900, 520, cur)} y={lerp(860, 405, cur)} name="You" press={press} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: lerp(0, 966, k), bottom: 0, overflow: "hidden" }}>
        <Cat style={{ height: H, top: lerp(0, -330, k) }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 950 * k, height: 16 * k, background: "#0B0B0B" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 950 * k - 16, textAlign: "center", opacity: eo(r, 0.4, 0.6) }}><span style={{ display: "inline-block", background: BLUE, color: "#fff", fontFamily: M, fontSize: 22, letterSpacing: "0.1em", padding: "8px 18px", borderRadius: 999 }}>00:{String(12 + Math.floor(Math.max(0, r))).padStart(2, "0")} · IN SYNC</span></div>
      <AbsoluteFill style={{ background: "linear-gradient(transparent 72%, rgba(0,0,0,0.6))" }} />
      <Grain />
    </AbsoluteFill>
  );
};

const RankCard: React.FC<{ rank: number; name: string; cat: string; mark: string; tile: string; score: string; pct: number; ring?: number }> = ({ rank, name, cat, mark, tile, score, pct, ring = 1 }) => {
  const rr = 62, cc = 2 * Math.PI * rr;
  return (
    <div style={{ position: "relative", height: 250, borderRadius: 46, background: "#fff", color: C.ink, display: "flex", alignItems: "center", gap: 30, padding: "0 40px", boxShadow: "0 2px 4px rgba(0,0,0,0.08), 0 60px 90px -40px rgba(0,0,0,0.7)" }}>
      <div style={{ width: 156, height: 156, borderRadius: 40, background: tile, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}><Img src={staticFile(`catreel/marks/${mark}.png`)} style={{ height: 74 }} /></div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: M, fontSize: 22, color: "#8A8A8A", letterSpacing: "0.08em" }}>#{rank} · {cat}</div>
        <div style={{ fontFamily: F, fontSize: 70, fontWeight: 600, letterSpacing: "-0.04em", lineHeight: 1.05, marginTop: 6 }}>{name}</div>
      </div>
      <div style={{ position: "relative", width: 150, height: 150, flex: "none" }}>
        <svg width="150" height="150" viewBox="0 0 150 150"><circle cx="75" cy="75" r={rr} fill="none" stroke="#ECEAE4" strokeWidth={12} /><circle cx="75" cy="75" r={rr} fill="none" stroke={BLUE} strokeWidth={12} strokeLinecap="round" strokeDasharray={`${cc * pct * ring} ${cc}`} transform="rotate(-90 75 75)" /></svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F, fontSize: 50, fontWeight: 600, letterSpacing: "-0.04em" }}>{score}</div>
      </div>
    </div>
  );
};
const NORTHWIND = { rank: 1, name: "Northwind", cat: "PROJECT TOOLS", mark: "northwind", tile: C.ink, score: "9.8", pct: 0.98 };
const Rank: React.FC<EditP> = ({ sc, r, gf }) => {
  const S = Math.max(0.7, wordR(sc, "seconds", 0.86));             // #1 lands as "seconds" is said
  const num = eo(r, 0, 0.45);
  const c3 = back(r, 0.2, 0.6), c2 = back(r, 0.38, Math.min(S - 0.1, 0.9));
  const c1 = eo(r, S - 0.24, S);
  const slam = bump(r, S - 0.04, S, S + 0.14);
  const sw = lerp(-20, 110, lin(r, S + 0.09, S + 0.64));
  const ring = eo(r, S + 0.04, S + 0.74);
  const head = eo(r, 0.05, 0.4);
  const slide = (p: number) => (1 - p) * 700;
  return (
    <AbsoluteFill>
      <Cat still gf={gf} style={{ filter: "brightness(0.5)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", fontFamily: F, fontWeight: 600, fontSize: 820, letterSpacing: "-0.09em", lineHeight: 0.8, color: BLUE, opacity: num, transform: `scale(${lerp(1.5, 1, num)})`, filter: num < 0.9 ? `blur(${(1 - num) * 14}px)` : undefined }}>01</div>
      <Cat matte gf={gf} />
      <Mono x={72} y={96} color="rgba(255,255,255,0.75)" o={head}>BREEDERS CAT · RANKED · 2026</Mono>
      <div style={{ position: "absolute", left: 68, top: 134, fontFamily: F, fontWeight: 600, fontSize: 88, letterSpacing: "-0.045em", lineHeight: 1, color: "#fff", opacity: head, transform: `translateY(${(1 - head) * 30}px)` }}>Best tools to grow</div>
      <div style={{ position: "absolute", left: 220, top: 1650, width: 680, height: 70, borderRadius: "50%", background: "rgba(0,0,0,0.6)", filter: "blur(30px)", opacity: c1 }} />
      <div style={{ position: "absolute", left: 70, right: 70, top: 1250, height: 600, perspective: 1600 }}>
        <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: "rotateX(12deg) rotateY(-8deg)" }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 120, transform: `translateZ(-240px) translateY(${-330 + slide(c3)}px) scale(0.96)`, filter: "blur(4px)", opacity: 0.78 * Math.min(1, c3 * 2) }}><RankCard rank={3} name="Quanta" cat="ANALYTICS" mark="quanta" tile={C.plum} score="8.4" pct={0.84} /></div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 120, transform: `translateZ(-120px) translateY(${-175 + slide(c2)}px) scale(0.98)`, filter: "blur(1.6px)", opacity: 0.92 * Math.min(1, c2 * 2) }}><RankCard rank={2} name="Halcyon" cat="PLANNING" mark="halcyon" tile={C.green} score="9.1" pct={0.91} /></div>
          {c1 > 0 && c1 < 1 ? (
            <>
              <div style={{ position: "absolute", left: 0, right: 0, top: 120, transform: `translateY(${-120 + slide(c1)}px)`, filter: "blur(10px)", opacity: 0.16 }}><RankCard {...NORTHWIND} /></div>
              <div style={{ position: "absolute", left: 0, right: 0, top: 120, transform: `translateY(${-60 + slide(c1)}px)`, filter: "blur(5px)", opacity: 0.26 }}><RankCard {...NORTHWIND} /></div>
            </>
          ) : null}
          <div style={{ position: "absolute", left: 0, right: 0, top: 120, overflow: "hidden", borderRadius: 46, transform: `translateY(${slide(c1)}px) scale(${1 + slam * 0.03})`, opacity: c1 > 0 ? 1 : 0 }}>
            <RankCard {...NORTHWIND} ring={ring} />
            <div style={{ position: "absolute", inset: 0, background: `linear-gradient(112deg, transparent ${sw - 6}%, rgba(255,255,255,0.55) ${sw}%, transparent ${sw + 6}%)` }} />
          </div>
        </div>
      </div>
      <Vig /><Grain />
    </AbsoluteFill>
  );
};

// data-pop: the number counts up BEHIND the cat's head (drawn under the cut-out) and pops — scale and a blue flash — as
// "pop" is said; an analytics card in the lower third grows its bars, the last one shoots up on "pop", and the +312%
// chip lands on "them". Sharp, dimmed footage underneath (no blurred copy: the cut-out must register exactly).
const BARS = [0.18, 0.22, 0.2, 0.27, 0.25, 0.31, 0.29, 0.36, 0.41, 0.39, 0.5, 0.62, 1.0];
const Data: React.FC<EditP> = ({ sc, r, gf }) => {
  const POP = wordR(sc, "pop", 0.6), THEM = wordR(sc, "them", 1.3);
  const dim = eo(r, 0, 0.35);
  const v = lerp(0, 4.2, eo(r, 0.05, POP));
  const pop = bump(r, POP, POP + 0.05, POP + 0.32);
  const card = back(r, 0.12, 0.5);
  const chip = back(r, THEM, THEM + 0.28);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Cat still gf={gf} style={{ filter: `brightness(${1 - dim * 0.45})` }} />
      <Mono x={0} y={118} center color="rgba(255,255,255,0.7)" o={dim}>VIEWS · LAST 30 DAYS</Mono>
      <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", fontFamily: F, fontWeight: 700, fontSize: 330, letterSpacing: "-0.07em", lineHeight: 1, color: pop > 0.05 ? mixHex("#ffffff", BLUE2, pop) : "#fff", opacity: dim, transform: `scale(${1 + pop * 0.1})`, transformOrigin: "50% 80%", fontVariantNumeric: "tabular-nums" }}>{v.toFixed(1)}M</div>
      <Cat matte gf={gf} style={{ filter: `brightness(${1 - dim * 0.12})` }} />
      <div style={{ ...glass, left: 70, right: 70, top: 1300, height: 440, borderRadius: 44, padding: "34px 40px", boxSizing: "border-box", opacity: Math.min(1, card * 1.6), transform: `translateY(${(1 - card) * 120}px)` }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontFamily: M, fontSize: 22, letterSpacing: "0.1em", color: "rgba(255,255,255,0.6)" }}>BREEDERS · ANALYTICS</span>
          <span style={{ display: "flex", gap: 12, alignItems: "center", opacity: Math.min(1, chip * 1.5), transform: `scale(${lerp(0.7, 1, chip)})`, transformOrigin: "100% 50%" }}>
            <span style={{ fontFamily: F, fontSize: 24, color: "rgba(255,255,255,0.6)" }}>vs last month</span>
            <span style={{ fontFamily: F, fontSize: 30, fontWeight: 600, color: "#fff", background: BLUE, borderRadius: 999, padding: "6px 18px" }}>+312%</span>
          </span>
        </div>
        <div style={{ position: "absolute", left: 40, right: 40, bottom: 64, height: 250, display: "flex", alignItems: "flex-end", gap: 14 }}>
          {BARS.map((h, i) => {
            const last = i === BARS.length - 1;
            const g = last ? back(r, POP - 0.04, POP + 0.26) : eo(r, 0.25 + i * 0.03, 0.55 + i * 0.03);
            return <div key={i} style={{ flex: 1, height: `${h * 100 * Math.max(0, g)}%`, borderRadius: 10, background: i >= BARS.length - 3 ? BLUE : "rgba(255,255,255,0.22)" }} />;
          })}
        </div>
        <div style={{ position: "absolute", left: 40, right: 40, bottom: 24, display: "flex", justifyContent: "space-between", fontFamily: M, fontSize: 18, letterSpacing: "0.08em", color: "rgba(255,255,255,0.45)" }}><span>SEP</span><span>OCT</span><span>TODAY</span></div>
      </div>
      <Vig /><Grain />
    </AbsoluteFill>
  );
};
const mixHex = (a: string, b: string, k: number) => {
  const h = (x: string, i: number) => parseInt(x.slice(1 + i * 2, 3 + i * 2), 16);
  return `rgb(${[0, 1, 2].map((i) => Math.round(lerp(h(a, i), h(b, i), Math.min(1, k)))).join(",")})`;
};

const Freeze: React.FC<EditP> = ({ sc, r }) => {
  const FZ = FREEZE;
  const frozen = r >= FZ;
  const flash = frozen ? 1 - eo(r, FZ, FZ + 0.2) : 0;
  const world = eio(r, FZ + 0.05, FZ + 0.35);
  const card = back(r, FZ + 0.35, FZ + 0.7);
  const o = 10 * eo(r, FZ + 0.1, FZ + 0.3);
  const tc = Math.round((sc.t + CARD + FZ) * 30);
  return (
    <AbsoluteFill>
      {!frozen ? <Cat /> : (
        <>
          <AbsoluteFill style={{ transform: `scale(${lerp(1, 1.42, world)})`, transformOrigin: `${TRACK[FREEZE_GF][0] * 100}% ${TRACK[FREEZE_GF][1] * 100}%` }}><Cat still gf={FREEZE_GF} /></AbsoluteFill>
          <AbsoluteFill style={{ background: C.cream, opacity: world }}>
            <svg width={W} height={H}><defs><pattern id="fzg" width="90" height="90" patternUnits="userSpaceOnUse"><path d="M90 0H0V90" fill="none" stroke="#111" strokeOpacity={0.07} strokeWidth={2} /></pattern></defs><rect width={W} height={H} fill="url(#fzg)" /><circle cx={540} cy={720} r={440 * eo(r, FZ + 0.1, FZ + 0.5)} fill={C.lav} /></svg>
          </AbsoluteFill>
          {/* v2's camera is wider than v1's, so the sticker pushes in until the cat fills the frame the way v1's did */}
          <AbsoluteFill style={{ transform: `scale(${lerp(1, 1.42, world)})`, transformOrigin: `${TRACK[FREEZE_GF][0] * 100}% ${TRACK[FREEZE_GF][1] * 100}%` }}>
            <Cat matte gf={FREEZE_GF} style={{ filter: `drop-shadow(${o}px 0 0 #fff) drop-shadow(-${o}px 0 0 #fff) drop-shadow(0 ${o}px 0 #fff) drop-shadow(0 -${o}px 0 #fff) drop-shadow(18px 24px 0 rgba(0,0,0,${0.16 * world}))`, transform: `translateY(${-world * 20}px)` }} />
          </AbsoluteFill>
          <Mono x={70} y={96} color={C.ink2} o={world}>FREEZE · 00:00:{String(Math.floor(tc / 30)).padStart(2, "0")}:{String(tc % 30).padStart(2, "0")}</Mono>
          <div style={{ position: "absolute", left: 70, top: 1370, background: C.ink, borderRadius: 40, padding: "38px 48px", color: "#fff", opacity: r > FZ + 0.35 ? 1 : 0, transform: `translateX(${(1 - card) * -90}px) scale(${lerp(0.94, 1, card)})`, transformOrigin: "0 50%", boxShadow: "0 30px 60px -24px rgba(0,0,0,0.4)" }}>
            <div style={{ fontFamily: F, fontWeight: 600, fontSize: 88, letterSpacing: "-0.045em", lineHeight: 1 }}>Breeders Cat</div>
            <div style={{ fontFamily: F, fontSize: 36, color: "#9A9A9A", marginTop: 12 }}>Head of Motion · Breeders</div>
          </div>
          <AbsoluteFill style={{ background: "#fff", opacity: flash * 0.75 }} />
        </>
      )}
      <Grain />
    </AbsoluteFill>
  );
};

const Caption: React.FC<EditP> = ({ sc, r }) => {
  const ws = spoken(sc, lineAt(sc));
  return (
    <AbsoluteFill>
      <Cat style={{ transform: `scale(${lerp(1.04, 1, eo(r, 0, 0.6))})` }} />
      <AbsoluteFill style={{ background: "linear-gradient(transparent 50%, rgba(0,0,0,0.6))" }} />
      <Captions l={r} words={ws} y={1120} size={74} big={ws.length - 1} />
      <Vig /><Grain />
    </AbsoluteFill>
  );
};

const Pip: React.FC<EditP> = ({ r, gf }) => {
  const k = eio(r, 0.05, 0.5);
  // the bubble: full frame → a 420 px circle bottom right, framing the whole head (beanie to chin) on the face track
  const D = 420, s1 = D / 880;
  const [tx, ty] = TRACK[Math.min(TRACK.length - 1, gf)];
  const hx = tx * W, hy = ty * H - 120;  // head centre: above the eyes/nose (the beanie is tall)
  const bw = lerp(W, D, k), bh = lerp(H, D, k);
  const UP = 0;     // the app screen's vertical offset
  const bx = lerp(0, W - 50 - D, k), by = lerp(0, H - 110 - D - UP, k);
  const sc = lerp(1, s1, k);
  const ox = lerp(0, D / 2 - hx * s1, k), oy = lerp(0, D / 2 - hy * s1, k);
  const cur = eio(r, 0.6, 1.15);
  const click = bump(r, 1.18, 1.24, 1.36);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Img src={staticFile("catreel/lumen-phone-dark.png")} style={{ position: "absolute", left: 0, top: -UP, width: W, height: H + UP, objectFit: "cover", objectPosition: "top", transform: `scale(${lerp(1.06, 1, k)})` }} />
      <AbsoluteFill style={{ background: "linear-gradient(transparent 78%, rgba(0,0,0,0.85) 90%)" }} />
      <div style={{ position: "absolute", left: 50, right: 50, top: 1135 - UP, height: 205, borderRadius: 30, boxShadow: `0 0 0 5px ${BLUE}`, opacity: r > 1.2 ? 1 : 0 }} />
      <div style={{ position: "absolute", left: lerp(820, 600, cur), top: lerp(1700, 1215, cur) - UP, transform: `scale(${1 - click * 0.15})` }}>{CURSOR("#fff")}</div>
      <div style={{ position: "absolute", left: bx, top: by, width: bw, height: bh, borderRadius: lerp(0, D / 2, k), overflow: "hidden", boxShadow: k > 0.5 ? `0 0 0 8px ${BLUE}, 0 30px 60px rgba(0,0,0,0.6)` : undefined }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, transform: `translate(${ox}px, ${oy}px) scale(${sc})`, transformOrigin: "0 0" }}>
          <Cat />
        </div>
      </div>
      <Grain />
    </AbsoluteFill>
  );
};

const EDIT_VIEWS: Record<string, React.FC<EditP>> = { depth: Depth, orbit: Orbit, wall: Wall, track: Track, keynote: Keynote, split: Split, rank: Rank, data: Data, freeze: Freeze, caption: Caption, pip: Pip };

// ======================================================================================================== Claude app
const ICON = {
  ham: <svg width="34" height="34" viewBox="0 0 24 24"><path d="M5 9h14M5 15h10" stroke="#CFCDC6" strokeWidth="2" strokeLinecap="round" /></svg>,
  pen: <svg width="34" height="34" viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4" fill="none" stroke="#CFCDC6" strokeWidth="1.8" strokeLinejoin="round" /></svg>,
  up: <svg width="34" height="34" viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  mic: <svg width="40" height="40" viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3" fill="none" stroke={A.mute} strokeWidth="1.8" /><path d="M6 11a6 6 0 0012 0M12 17v4" fill="none" stroke={A.mute} strokeWidth="1.8" strokeLinecap="round" /></svg>,
  tune: <svg width="40" height="40" viewBox="0 0 24 24"><path d="M4 8h10M18 8h2M4 16h4M12 16h8" stroke={A.mute} strokeWidth="1.8" strokeLinecap="round" /><circle cx="16" cy="8" r="2" fill="none" stroke={A.mute} strokeWidth="1.8" /><circle cx="10" cy="16" r="2" fill="none" stroke={A.mute} strokeWidth="1.8" /></svg>,
};
const iconBtn = (side: "left" | "right", x: number, child: React.ReactNode, bg: string = A.btn) => (
  <div style={{ position: "absolute", top: 56, [side]: x, width: 76, height: 76, borderRadius: 38, background: bg, display: "flex", alignItems: "center", justifyContent: "center" }}>{child}</div>
);
// header; the cat keeps talking in the window top right (pip = its pop-in 0..1)
const Header: React.FC<{ pip: number }> = ({ pip }) => (
  <>
    {iconBtn("left", 40, ICON.ham)}
    <div style={{ position: "absolute", left: "50%", top: 58, transform: "translateX(-50%)", display: "flex", background: A.btn, borderRadius: 40, padding: 6, fontFamily: F, fontSize: 30, fontWeight: 500 }}>
      <span style={{ padding: "12px 30px", borderRadius: 32, color: A.mute }}>Chat</span>
      <span style={{ padding: "12px 30px", borderRadius: 32, background: A.seg, color: A.text }}>Code</span>
    </div>
    {pip > 0 ? (
      <div style={{ position: "absolute", right: 40, top: -24, width: 300, height: 250, borderRadius: 30, overflow: "hidden", boxShadow: "0 10px 30px rgba(0,0,0,0.5)", transform: `scale(${lerp(0.6, 1, pip)})`, transformOrigin: "100% 0", opacity: Math.min(1, pip * 2) }}>
        <Img src={staticFile("catreel2/cat-talk.png")} style={{ ...fill, width: 300, height: 533, top: -100 }} />{/* a picture, not the talking take (user) */}
      </div>
    ) : null}
    {iconBtn("right", pip > 0 ? 60 : 40, ICON.pen, pip > 0 ? "rgba(30,30,28,0.75)" : A.btn)}
  </>
);
const KEY_ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
const Keyboard: React.FC<{ y: number; sug: string; pop?: string }> = ({ y, sug, pop }) => {
  const key = (c: string) => (
    <div key={c} style={{ position: "relative", width: 94, height: 128, borderRadius: 12, background: A.key, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 50, color: "#fff", boxShadow: "0 2px 0 #1A1A1A" }}>
      {c}
      {pop === c ? <div style={{ position: "absolute", bottom: 40, left: -20, width: 134, height: 190, borderRadius: 20, background: "#6A6A6C", display: "flex", justifyContent: "center", paddingTop: 22, fontSize: 82 }}>{c}</div> : null}
    </div>
  );
  const sp = (w: number, label: string, size = 40) => <div style={{ width: w, height: 128, borderRadius: 12, background: A.key2, display: "flex", alignItems: "center", justifyContent: "center", fontSize: size, color: "#fff", boxShadow: "0 2px 0 #1A1A1A" }}>{label}</div>;
  const row = (children: React.ReactNode) => <div style={{ display: "flex", justifyContent: "center", gap: 12, marginTop: 22 }}>{children}</div>;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, height: 700, background: A.kb, fontFamily: F }}>
      <div style={{ height: 96, display: "flex", alignItems: "center", justifyContent: "space-around", fontSize: 34, color: "#DADADA" }}>
        <span>{sug ? `“${sug}”` : "I"}</span><span style={{ color: "#555" }}>|</span><span>{sug ? "" : "the"}</span><span style={{ color: "#555" }}>|</span><span>{sug ? "" : "I'm"}</span>
      </div>
      {row([...KEY_ROWS[0]].map(key))}
      {row([...KEY_ROWS[1]].map(key))}
      {row(<>{sp(130, "⇧")}{[...KEY_ROWS[2]].map(key)}{sp(130, "⌫")}</>)}
      {row(<>{sp(200, "123", 36)}{sp(560, "space", 34)}{sp(200, "return", 36)}</>)}
    </div>
  );
};
const COMP_TOP = 905;
const Composer: React.FC<{ text: string; plain?: boolean; attach: number; caret: boolean; press: number; o?: number }> = ({ text, plain, attach, caret, press, o = 1 }) => (
  <div style={{ position: "absolute", left: 28, right: 28, top: COMP_TOP, background: A.panel, border: `1.5px solid ${A.line}`, borderRadius: 40, padding: "26px 30px", fontFamily: F, opacity: o }}>
    <div style={{ position: "relative", width: 132, height: 132, borderRadius: 20, overflow: "hidden", opacity: attach, transform: `scale(${lerp(0.7, 1, attach)})`, transformOrigin: "0 100%" }}>
      <Img src={staticFile("catreel2/cat-talk.png")} style={{ width: 132, height: 235, objectFit: "cover", marginTop: -40 }} />
    </div>
    {attach > 0 ? <div style={{ position: "absolute", left: 142, top: 14, width: 40, height: 40, borderRadius: 20, background: "#111", border: `3px solid ${A.panel}`, color: "#fff", fontSize: 24, display: "flex", alignItems: "center", justifyContent: "center", opacity: attach }}>×</div> : null}
    <div style={{ fontSize: 46, color: plain ? A.text : A.orT, marginTop: 26, height: 56, letterSpacing: "-0.01em", whiteSpace: "nowrap" }}>
      {text || <span style={{ color: A.dim }}>{caret ? "" : "Reply to Claude…"}</span>}
      {caret ? <span style={{ display: "inline-block", width: 3, height: 52, background: A.text, verticalAlign: -10, marginLeft: 2 }} /> : null}
    </div>
    <div style={{ display: "flex", alignItems: "center", gap: 28, marginTop: 26, color: A.mute, fontSize: 48 }}>
      <span>+</span>{ICON.tune}<span style={{ marginLeft: "auto", display: "flex" }}>{ICON.mic}</span>
      <span style={{ width: 70, height: 70, borderRadius: 20, background: A.or, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${1 - press * 0.14})` }}>{ICON.up}</span>
    </div>
  </div>
);
const Menu: React.FC<{ items: [string, string][]; k: number }> = ({ items, k }) => {
  const h = 20 + items.length * 112;
  return (
    <div style={{ position: "absolute", left: 28, right: 28, top: COMP_TOP - 20 - h, background: A.panel, border: `1.5px solid ${A.line}`, borderRadius: 28, padding: 10, fontFamily: F, opacity: k, transform: `translateY(${(1 - k) * 30}px)` }}>
      {items.map(([n, d], i) => (
        <div key={n} style={{ padding: "18px 22px", borderRadius: 18, background: i === 0 ? "#3A3935" : "transparent", height: 112 }}>
          <div style={{ fontSize: 36, fontWeight: 500, color: A.text }}>{n}</div>
          <div style={{ fontSize: 24, color: "#8E8C85", marginTop: 4 }}>{d}</div>
        </div>
      ))}
    </div>
  );
};
const Reply: React.FC<{ k: number }> = ({ k }) => (
  <div style={{ position: "absolute", left: 28, right: 28, top: lerp(1960, 1720, k), height: 120, background: A.panel, border: `1.5px solid ${A.line}`, borderRadius: 60, display: "flex", alignItems: "center", gap: 26, padding: "0 20px 0 36px", fontFamily: F, fontSize: 38, color: A.dim }}>
    <span style={{ fontSize: 48 }}>+</span><span>Reply to Claude…</span><span style={{ marginLeft: "auto", display: "flex" }}>{ICON.mic}</span>
    <span style={{ width: 80, height: 80, borderRadius: 40, background: A.seg, display: "flex", alignItems: "center", justifyContent: "center" }}>{ICON.up}</span>
  </div>
);
const UserPill: React.FC<{ text: string; plain?: boolean; k: number }> = ({ text, plain, k }) => (
  <div style={{ position: "absolute", right: 40, top: lerp(COMP_TOP + 180, 270, k), background: A.pill, borderRadius: 26, padding: "16px 30px", fontFamily: F, fontSize: 38, color: plain ? A.text : A.orT, opacity: Math.min(1, k * 2.5), transform: `scale(${lerp(0.9, 1, k)})`, transformOrigin: "100% 50%" }}>{text}</div>
);
// Claude's status line; while it works the text shimmers (a white copy swept across a grey one by a mask)
const ClaudeLine: React.FC<{ text: string; k: number; spin: number; shimmer?: number }> = ({ text, k, spin, shimmer }) => (
  <div style={{ position: "absolute", left: 40, top: 380, display: "flex", alignItems: "center", gap: 18, fontFamily: F, fontSize: 30, opacity: k }}>
    <Spark size={44} rot={spin} />
    <span style={{ position: "relative", color: shimmer === undefined ? "#B5B3AC" : "#8E8C85", whiteSpace: "nowrap" }}>
      {text}
      {shimmer !== undefined ? (
        <span style={{ position: "absolute", left: 0, top: 0, color: "#FFFFFF", WebkitMaskImage: `linear-gradient(90deg, transparent ${shimmer - 22}%, #000 ${shimmer}%, transparent ${shimmer + 22}%)`, maskImage: `linear-gradient(90deg, transparent ${shimmer - 22}%, #000 ${shimmer}%, transparent ${shimmer + 22}%)` }}>{text}</span>
      ) : null}
    </span>
  </div>
);
// the card in the chat (a 1080×1920 frame scaled down), zooming to full screen
const CARD_BOX = { x: 40, y: 450, w: 700 };
const EditCard: React.FC<{ show: number; zoom: number; children: React.ReactNode }> = ({ show, zoom, children }) => {
  const s = lerp(CARD_BOX.w / W, 1, zoom);
  const x = lerp(CARD_BOX.x, 0, zoom), y = lerp(CARD_BOX.y, 0, zoom);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: W, height: H, transform: `scale(${s * lerp(0.94, 1, show)})`, transformOrigin: "0 0", borderRadius: lerp(46, 0, zoom), overflow: "hidden", background: "#121211", opacity: Math.min(1, show * 2), boxShadow: zoom < 1 ? "0 40px 90px -30px rgba(0,0,0,0.8)" : undefined }}>
      {children}
    </div>
  );
};
// Claude generating the edit, the way the reference shows it: a field of Claude-orange dots shimmers, then the take
// forms out of the dots (each dot grows until they merge into the picture) and the finished edit plays
const DOT = 26;
const GenDots: React.FC<{ p: number; t: number }> = ({ p, t }) => {
  // dots first, then the picture grows out of them: small dots for most of the time, merging at the end
  const grow = Math.pow(Math.min(1, Math.max(0, (p - 0.15) / 0.85)), 1.7);
  const rad = lerp(0, DOT * 0.75, grow);
  const dotMask = (r: number): React.CSSProperties => ({ WebkitMaskImage: `radial-gradient(circle, #000 ${r}px, transparent ${r + 1.2}px)`, WebkitMaskSize: `${DOT}px ${DOT}px`, maskImage: `radial-gradient(circle, #000 ${r}px, transparent ${r + 1.2}px)`, maskSize: `${DOT}px ${DOT}px` });
  const wx = 50 + Math.sin(t * 2.6) * 30, wy = 45 + Math.cos(t * 2.1) * 25;
  return (
    <AbsoluteFill style={{ background: "#121211" }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle, ${A.orT} 5px, transparent 6px) 0 0/${DOT}px ${DOT}px`, opacity: 1 - grow * 0.9, WebkitMaskImage: `radial-gradient(ellipse 80% 65% at ${wx}% ${wy}%, #000 10%, rgba(0,0,0,0.55) 55%, rgba(0,0,0,0.3))` }} />
      {rad > 0.5 ? (
        <AbsoluteFill style={dotMask(rad)}>
          <Cat style={{ filter: `sepia(${1 - grow}) saturate(${lerp(2.2, 1, grow)}) hue-rotate(${lerp(-20, 0, grow)}deg) brightness(${lerp(0.8, 1, grow)})` }} />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
// the previous exchange, faded at the top while the next command is typed; it scrolls away on send
const History: React.FC<{ cmd: string; k: string; up: number }> = ({ cmd, k, up }) => (
  <div style={{ position: "absolute", inset: 0, opacity: 0.45 * (1 - up), transform: `translateY(${-up * 500}px)` }}>
    <div style={{ position: "absolute", right: 40, top: 270, background: A.pill, borderRadius: 26, padding: "16px 30px", fontFamily: F, fontSize: 38, color: A.orT }}>{cmd}</div>
    <div style={{ position: "absolute", left: 40, top: 380, display: "flex", alignItems: "center", gap: 18, fontFamily: F, fontSize: 30, color: "#B5B3AC" }}><Spark size={44} />Done — {cmd.slice(1)}.mp4</div>
    <div style={{ position: "absolute", left: 40, top: 450, width: 170, height: 260, borderRadius: 20, overflow: "hidden" }}><Img src={staticFile(`catreel2/thumbs/${k}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></div>
  </div>
);
const typedAt = (text: string, l: number, a: number, b: number, from = 0) => {
  const n = from + Math.round(lin(l, a, b) * (text.length - from));
  const per = (b - a) / Math.max(1, text.length - from);
  const lastAt = a + (n - from) * per;
  return { s: text.slice(0, n), pop: n > from && l - lastAt < per * 0.6 && l < b + 0.05 ? text[n - 1] : undefined };
};

// ======================================================================================================== scenes
// 00 · hook: the cat full screen, the title lands word by word on top
const Hook: React.FC<{ sc: Scene }> = ({ sc }) => {
  const l = useLocal();
  const ws = spoken(sc, (sc.lineT ?? 0) - sc.t);
  const at = (i: number) => ws[Math.min(i, ws.length - 1)][1];
  // the title as it's said: "how I make my videos / look this good," ("this good," lands as one blue box)
  const title: [string, number, boolean][] = [["How", at(2), false], ["I", at(3), false], ["make", at(4), false], ["my", at(5), false], ["videos", at(6), false], ["look", at(7), false], ["this good,", at(8), true]];
  const claude = back(l, at(10) - 0.05, at(10) + 0.3);
  const wAt = at(12);
  const wp = back(l, wAt - 0.04, wAt + 0.28);
  return (
    <AbsoluteFill>
      <Cat style={{ transform: "scale(1.02)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(rgba(0,0,0,0.55), transparent 34%)" }} />
      <div style={{ position: "absolute", left: 30, right: 30, top: 170, textAlign: "center", fontFamily: F, fontWeight: 600, fontSize: 86, letterSpacing: "-0.045em", lineHeight: 1.16, color: "#fff", whiteSpace: "nowrap" }}>
        {title.map(([w, t0, hl], i) => {
          const p = eo(l, t0 - 0.04, t0 + 0.16);
          return (
            <React.Fragment key={i}>
              {i === 5 ? <br /> : null}
              <span style={{ display: "inline-block", marginRight: "0.24em", opacity: p, transform: `translateY(${(1 - p) * 0.3}em)`, filter: p < 1 ? `blur(${(1 - p) * 8}px)` : undefined }}>
                <span style={hl ? { background: BLUE, borderRadius: 16, padding: "2px 0.18em", margin: "0 -0.18em" } : undefined}>{w}</span>
              </span>
            </React.Fragment>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 400, display: "flex", justifyContent: "center", opacity: Math.min(1, claude * 1.5), transform: `translateY(${(1 - claude) * 24}px) scale(${lerp(0.9, 1, claude)})` }}>
        <span style={{ display: "flex", alignItems: "center", gap: 16, background: "rgba(20,20,19,0.72)", backdropFilter: "blur(20px)", border: "1.5px solid rgba(255,255,255,0.14)", borderRadius: 999, padding: "16px 34px 16px 22px", fontFamily: F, fontWeight: 500, fontSize: 48, letterSpacing: "-0.02em", color: "#fff" }}>
          <Spark size={52} rot={(1 - claude) * -90} />with Claude
        </span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1290, textAlign: "center", fontFamily: F, fontWeight: 600, fontSize: 220, letterSpacing: "-0.065em", color: "#fff", opacity: Math.min(1, wp * 1.5), transform: `scale(${lerp(1.35, 1, wp)})`, textShadow: "0 20px 60px rgba(0,0,0,0.45)" }}>Watch.</div>
      <Vig /><Grain />
    </AbsoluteFill>
  );
};

// Claude opens: greeting, the take is attached, "/" brings up the command list
const Greeting: React.FC<{ o: number }> = ({ o }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 230, textAlign: "center", fontFamily: F, opacity: o }}>
    <div style={{ display: "inline-block" }}><Spark size={76} /></div>
    <div style={{ fontSize: 60, color: "#CFCDC6", marginTop: 14, letterSpacing: "-0.02em" }}>Evening, Breeders</div>
  </div>
);
const Home: React.FC<{ sc: Scene }> = () => {
  const l = useLocal();
  const kb = eo(l, 0, 0.22);
  const typed = l >= 0.5 ? "/" : "";
  return (
    <AbsoluteFill style={{ background: A.bg }}>
      <Header pip={0} />
      <Greeting o={eo(l, 0, 0.2)} />
      <Menu items={CMD_LIST.slice(0, 3)} k={eo(l, 0.5, 0.65)} />
      <Composer text={typed} attach={back(l, 0.12, 0.4)} caret press={0} />
      <Keyboard y={lerp(1920, 1300, kb)} sug="" pop={l >= 0.5 && l < 0.56 ? "/" : undefined} />
    </AbsoluteFill>
  );
};

// a command: type it in Claude → send → "Editing with …" → the edit as a card → full screen
const Cmd: React.FC<{ sc: Scene; i: number }> = ({ sc, i }) => {
  const l = useLocal();
  const gf = useGF();
  const cmd = sc.cmd!;
  const first = i === 0;
  const prev = SCENES.filter((s) => s.cmd)[i - 1];
  const { s: typed, pop } = typedAt(cmd, l, T.type0, T.type1, first ? 1 : 0);
  const sent = l >= T.send;
  const kb = eio(l, T.send, T.send + 0.22);
  const matches = CMD_LIST.filter(([n]) => n.startsWith(typed)).slice(0, 3);
  const zoom = eio(l, T.zoom0, T.zoom1);
  const r = l - CARD;
  const E = EDIT_VIEWS[sc.k];
  const chat = (
    <AbsoluteFill style={{ background: A.bg }}>
      {prev ? <History cmd={prev.cmd!} k={prev.k} up={eio(l, T.send, T.send + 0.25)} /> : null}
      {first ? <Greeting o={1 - eo(l, T.send, T.send + 0.15)} /> : null}
      <Header pip={first ? back(l, 0, 0.3) : 1} />
      {!sent ? <Menu items={matches} k={typed.length ? 1 : 0} /> : null}
      <Composer text={sent ? "" : typed} attach={sent ? 0 : 1} caret={!sent} press={bump(l, T.send - 0.06, T.send, T.send + 0.08)} o={1 - eo(l, T.send, T.send + 0.12)} />
      <Keyboard y={lerp(1300, 1960, kb)} sug={typed.replace("/", "")} pop={pop} />
      {sent ? <UserPill text={cmd} k={eo(l, T.send, T.send + 0.22)} /> : null}
      {sent ? (l < CARD ? <ClaudeLine text={`Editing with ${cmd.slice(1)}…`} k={eo(l, T.edit, T.edit + 0.12)} spin={(l - T.edit) * 300} shimmer={((l - T.edit) * 160) % 160 - 30} /> : <ClaudeLine text={`Done · ${cmd.slice(1)}.mp4`} k={1} spin={0} />) : null}
      {sent ? <Reply k={eo(l, T.send + 0.05, T.send + 0.3)} /> : null}
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill>
      {zoom < 1 ? chat : null}
      {l >= T.edit ? (
        <EditCard show={eo(l, T.edit + 0.02, T.edit + 0.2)} zoom={zoom}>
          {r >= 0 ? <E sc={sc} r={r} gf={gf} /> : null}
          {r < 0.15 ? <AbsoluteFill style={{ opacity: 1 - eo(r, 0, 0.15) }}><GenDots p={lin(l, T.edit + 0.04, CARD)} t={l} /></AbsoluteFill> : null}
        </EditCard>
      ) : null}
    </AbsoluteFill>
  );
};

// the close: type "breeders" → Claude replies with the pack card → it zooms into the full-screen pack frame
const THUMBS = Object.keys(EDIT_VIEWS);
const ClaudeMark: React.FC<{ size: number }> = ({ size }) => <Spark size={size} />;
const Crown: React.FC = () => (
  <svg width={130} height={88} viewBox="0 0 60 40">
    <defs><linearGradient id="crownGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE9A6" /><stop offset="0.5" stopColor="#F2B835" /><stop offset="1" stopColor="#C68A12" /></linearGradient></defs>
    <path d="M6 34 L2 8 L18 20 L30 2 L42 20 L58 8 L54 34 Z" fill="url(#crownGold)" stroke="#9E6A0B" strokeWidth={0.8} strokeLinejoin="round" />
    <rect x={6} y={35} width={48} height={5} rx={2} fill="url(#crownGold)" stroke="#9E6A0B" strokeWidth={0.6} />
    <circle cx={30} cy={3} r={2.6} fill="#FFF4CC" /><circle cx={2.6} cy={8.6} r={2.2} fill="#FFF4CC" /><circle cx={57.4} cy={8.6} r={2.2} fill="#FFF4CC" />
  </svg>
);
const Thumb: React.FC<{ k: string; h: number; p?: number }> = ({ k, h, p = 1 }) => (
  <div style={{ height: h, borderRadius: 16, overflow: "hidden", boxShadow: "0 20px 40px -20px rgba(0,0,0,0.5)", opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 80}px) scale(${lerp(0.9, 1, p)})` }}>
    <Img src={staticFile(`catreel2/thumbs/${k}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
  </div>
);
const PackCard: React.FC = () => (
  <AbsoluteFill style={{ background: "#141414", padding: "110px 60px" }}>
    <div style={{ textAlign: "center", fontFamily: F, fontWeight: 600, fontSize: 96, letterSpacing: "-0.045em", color: "#fff" }}>Breeders Creator Pack</div>
    <div style={{ textAlign: "center", fontFamily: F, fontSize: 40, color: A.orT, marginTop: 14 }}>11 edits · made with Claude</div>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 22, marginTop: 80 }}>{THUMBS.slice(0, 9).map((k) => <Thumb key={k} k={k} h={460} />)}</div>
  </AbsoluteFill>
);
const PackFrame: React.FC<{ l: number }> = ({ l }) => {
  const head = eo(l, 0.05, 0.4);
  const ae = back(l, 0.2, 0.5);
  const x1 = eo(l, 0.5, 0.65), x2 = eo(l, 0.62, 0.77);
  const arrow = eo(l, 0.75, 0.95);
  const cl = back(l, 0.85, 1.2);
  const crown = back(l, 1.1, 1.45);
  const pill = back(l, 1.7, 2.05);
  const lock = eo(l, 1.9, 2.2);
  return (
    <AbsoluteFill style={{ background: BLUE }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 120, textAlign: "center", fontFamily: F, fontWeight: 600, fontSize: 108, letterSpacing: "-0.05em", lineHeight: 0.98, color: "#fff", opacity: head, transform: `translateY(${(1 - head) * 40}px)` }}>Free AI editor<br />with Claude.</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 470, display: "flex", justifyContent: "center", alignItems: "center", gap: 56 }}>
        <span style={{ position: "relative", width: 140, height: 140, display: "inline-block", transform: `scale(${ae})` }}>
          <span style={{ position: "absolute", inset: 0, borderRadius: 32, background: "#00005B", boxShadow: "inset 0 0 0 3px #9999FF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F, fontWeight: 600, fontSize: 68, color: "#9999FF" }}>Ae</span>
          <svg width={180} height={180} viewBox="0 0 100 100" style={{ position: "absolute", left: -20, top: -20, overflow: "visible" }}>
            <line x1={12} y1={12} x2={12 + 76 * x1} y2={12 + 76 * x1} stroke="#F2361E" strokeWidth={11} strokeLinecap="round" opacity={x1 > 0 ? 1 : 0} />
            <line x1={88} y1={12} x2={88 - 76 * x2} y2={12 + 76 * x2} stroke="#F2361E" strokeWidth={11} strokeLinecap="round" opacity={x2 > 0 ? 1 : 0} />
          </svg>
        </span>
        <svg width={90} height={40} viewBox="0 0 90 40" style={{ opacity: arrow, transform: `translateX(${(1 - arrow) * -20}px)` }}><path d="M4 20H80M64 6l16 14-16 14" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" /></svg>
        <span style={{ position: "relative", width: 160, height: 160, display: "flex", alignItems: "center", justifyContent: "center", background: "#fff", borderRadius: 38, transform: `scale(${cl})` }}>
          <span style={{ position: "absolute", left: 15, top: -100, transform: `translateY(${(1 - crown) * -80}px) rotate(${(1 - crown) * -18}deg)`, opacity: crown > 0 ? 1 : 0 }}><Crown /></span>
          <ClaudeMark size={118} />
        </span>
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 700, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
        {THUMBS.map((k, i) => <Thumb key={k} k={k} h={262} p={back(l, 0.3 + i * 0.05, 0.7 + i * 0.05)} />)}
        <div style={{ height: 262, borderRadius: 16, background: "rgba(255,255,255,0.12)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: M, fontSize: 26, letterSpacing: "0.1em", color: "rgba(255,255,255,0.8)", opacity: eo(l, 0.9, 1.2) }}>+ MORE</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1585, textAlign: "center", opacity: l > 1.7 ? 1 : 0, transform: `scale(${pill})` }}>
        <span style={{ display: "inline-block", background: "#fff", color: BLUE, borderRadius: 999, padding: "24px 52px", fontFamily: F, fontWeight: 600, fontSize: 62, letterSpacing: "-0.03em" }}>Comment “Breeders”</span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1770, display: "flex", justifyContent: "center", alignItems: "center", gap: 16, opacity: lock }}>
        <Img src={staticFile("catreel/emblem.svg")} style={{ height: 58, filter: "brightness(0) invert(1)" }} />
        <span style={{ fontFamily: F, fontWeight: 500, fontSize: 46, letterSpacing: "0.02em", color: "#fff" }}>BREEDERS</span>
      </div>
      <Grain o={0.05} />
    </AbsoluteFill>
  );
};
const Cta: React.FC<{ sc: Scene }> = () => {
  const l = useLocal();
  const word = "Breeders";
  const { s: typed, pop } = typedAt(word, l, 0.1, 0.6);
  const SEND = 0.7, REPLY = 0.85, Z0 = 1.9, Z1 = 2.2;
  const sent = l >= SEND;
  const zoom = eio(l, Z0, Z1);
  const last = SCENES.filter((s) => s.cmd).slice(-1)[0];
  return (
    <AbsoluteFill>
      {zoom < 1 ? (
        <AbsoluteFill style={{ background: A.bg }}>
          <History cmd={last.cmd!} k={last.k} up={eio(l, SEND, SEND + 0.25)} />
          <Header pip={1} />
          <Composer text={sent ? "" : typed} plain attach={0} caret={!sent} press={bump(l, SEND - 0.06, SEND, SEND + 0.08)} o={1 - eo(l, SEND, SEND + 0.12)} />
          <Keyboard y={lerp(1300, 1960, eio(l, SEND, SEND + 0.22))} sug={typed} pop={pop} />
          {sent ? <UserPill text={word} plain k={eo(l, SEND, SEND + 0.22)} /> : null}
          {sent ? <ClaudeLine text="Comment “Breeders” and I'll send you the whole pack" k={eo(l, REPLY, REPLY + 0.15)} spin={0} /> : null}
          {sent ? <Reply k={eo(l, SEND + 0.05, SEND + 0.3)} /> : null}
        </AbsoluteFill>
      ) : null}
      {l >= REPLY ? (
        <EditCard show={eo(l, REPLY + 0.05, REPLY + 0.25)} zoom={zoom}>
          <PackCard />
          <AbsoluteFill style={{ opacity: eo(l, Z0 + 0.1, Z1) }}><PackFrame l={l - Z1 + 0.2} /></AbsoluteFill>
        </EditCard>
      ) : null}
    </AbsoluteFill>
  );
};

export const CatReel2: React.FC = () => {
  const cmds = SCENES.filter((s) => s.cmd);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Audio src={staticFile("catreel2/audio/mix.wav")} />
      {SCENES.map((sc) => {
        const from = Math.round(sc.t * FPS);
        const body = sc.k === "hook" ? <Hook sc={sc} /> : sc.k === "home" ? <Home sc={sc} /> : sc.k === "cta" ? <Cta sc={sc} /> : <Cmd sc={sc} i={cmds.indexOf(sc)} />;
        return (
          <Sequence key={sc.k} from={from} durationInFrames={Math.round((sc.t + sc.len) * FPS) - from}>
            <FromCtx.Provider value={from}>{body}</FromCtx.Provider>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
