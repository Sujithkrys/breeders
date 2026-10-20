// "Claude made this" v2 — screen file for the user's monitor. Dark from the first frame. Word-synced kinetic type
// (Unbounded, black / Breeders blue / rare white flips) plus real motion-graphic scenes: a dusty editing-app icon,
// a 30-day calendar crossing out, code collapsing into a frame, an MCP node diagram sliced in half, a direct
// Claude → code → video pipeline, a mini showreel, a beat waveform with cut markers, an editor timeline that builds
// and is then sliced apart, DESCRIBE → WATCH → SHIP. Beat times follow the script; retimed to the recorded VO later.
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { useCurrentFrame as useF } from "remotion";
import { ease, ramp } from "../utils";
import { Ambient, Bokeh, Vignette } from "./Calib";

export const V2_LEN = 39.5;
export const VIRAL2 = { fps: 30, width: 1920, height: 1080, seconds: V2_LEN };
export const HAS_MIX = true;
const W = 1920, H = 1080;
const K = { black: "#07070A", panel: "#111116", line: "#25252C", white: "#F4F4F1", blue: "#2457FF", blue2: "#6F8DFF", grey: "#8A8A93", red: "#FF3B4E" };
const WIDE = "Unbounded, sans-serif", F = "Figtree, Inter, sans-serif", M = "'Geist Mono', monospace";
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const eo = (t: number, a: number, b: number) => ramp(t, [a, b], [0, 1], ease.out);
const eio = (t: number, a: number, b: number) => ramp(t, [a, b], [0, 1], ease.inOut);
const ebk = (t: number, a: number, b: number) => ramp(t, [a, b], [0, 1], ease.outBack);
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

type Bg = "k" | "w" | "b";
type Fx = "stretch" | "smear" | "pop" | "glitch" | "drop";
type Beat = { t: number; text?: string; bg?: Bg; fx?: Fx; small?: string; scene?: string };
export const BEATS2: Beat[] = [
  { t: 0.0, text: "I HAVEN'T", fx: "smear" },
  { t: 0.4, text: "OPENED", fx: "stretch" },
  { t: 0.8, scene: "editorapp" },
  { t: 1.9, scene: "days" },
  { t: 3.4, text: "EVERY FRAME", fx: "pop" },
  { t: 4.1, text: "YOU'RE WATCHING", fx: "smear" },
  { t: 4.9, scene: "written" },
  { t: 6.6, scene: "nots" },
  { t: 8.0, scene: "mcp" },
  { t: 10.2, scene: "direct" },
  { t: 12.4, text: "I TYPE", bg: "b", fx: "pop" },
  { t: 12.9, text: "ONE SENTENCE", fx: "stretch" },
  { t: 13.6, scene: "prompt" },
  { t: 17.6, text: "SECONDS LATER…", fx: "drop" },
  { t: 18.4, scene: "demo" },
  { t: 21.4, scene: "beat" },
  { t: 24.0, text: "THE OLD WAY?", fx: "glitch" },
  { t: 24.6, scene: "oldeditor" },
  { t: 28.2, scene: "slice" },
  { t: 30.4, text: "NOW?", bg: "b", fx: "pop" },
  { t: 31.0, scene: "now" },
  { t: 33.6, text: "WANT THE SETUP", fx: "smear" },
  { t: 34.4, text: "+ MY PROMPT?", bg: "b", fx: "stretch" },
  { t: 35.2, scene: "cta" },
];

const bgc = (b: Bg) => (b === "w" ? K.white : b === "b" ? K.blue : K.black);
const fgc = (b: Bg) => (b === "w" ? K.black : K.white);
const fit = (s: string, max = 320) => Math.min(max, 1700 / (s.length * 0.86));
const Fill: React.FC<{ children?: React.ReactNode; bg?: string; style?: React.CSSProperties }> = ({ children, bg = K.black, style }) => {
  const ft = useF() / 30;
  return (
  <AbsoluteFill style={{ background: bg, overflow: "hidden", ...style }}>
    {bg === K.black ? <><div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(rgba(255,255,255,0.09) 1.6px, transparent 1.8px)", backgroundSize: "44px 44px" }} /><Ambient o={0.32} /><Bokeh t={ft} n={7} seed={3} /><Vignette /></> : null}
    {children}
  </AbsoluteFill>
  );
};
const Mid: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", ...style }}>{children}</AbsoluteFill>;
const Big: React.FC<{ children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties }> = ({ children, size = 160, color = K.white, style }) => (
  <div style={{ fontFamily: WIDE, fontWeight: 900, fontSize: size, letterSpacing: "-0.02em", lineHeight: 0.95, color, whiteSpace: "nowrap", textAlign: "center", ...style }}>{children}</div>
);
const Lbl: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => <div style={{ fontFamily: M, fontSize: 24, color: K.grey, letterSpacing: "0.02em", ...style }}>{children}</div>;

// one word, full screen, with an entry effect
const Word: React.FC<{ text: string; t: number; t0: number; bg: Bg; fx: Fx; small?: string }> = ({ text, t, t0, bg, fx, small }) => {
  const u = t - t0, k = eo(t, t0, t0 + 0.22), fg = fgc(bg), size = fit(text);
  let tf = "", blur = 0, ghosts: number[] = [];
  if (fx === "stretch") { tf = `scaleX(${lerp(2.6, 1, k)}) scaleY(${lerp(0.55, 1, k)})`; blur = (1 - k) * 10; }
  if (fx === "pop") { tf = `scale(${lerp(1.45, 1, ease.out(clamp(u / 0.18)))})`; blur = (1 - k) * 14; }
  if (fx === "smear") { tf = `translateX(${(1 - k) * 520}px)`; ghosts = k < 0.98 ? [1, 2, 3, 4] : []; }
  if (fx === "drop") { tf = `translateY(${(1 - k) * -260}px)`; blur = (1 - k) * 8; }
  const jit = fx === "glitch" && u < 0.22 ? (hash(Math.floor(u * 60)) - 0.5) * 44 : 0;
  const style: React.CSSProperties = { fontFamily: WIDE, fontWeight: 900, fontSize: size, letterSpacing: "-0.02em", lineHeight: 0.95, color: fg, textAlign: "center", whiteSpace: "nowrap" };
  return (
    <Fill bg={bgc(bg)}>
      <Mid>
        {ghosts.map((g) => <div key={g} style={{ ...style, position: "absolute", opacity: 0.12, transform: `translateX(${(1 - k) * 520 + g * 90 * (1 - k)}px)`, filter: "blur(6px)" }}>{text}</div>)}
        {fx === "glitch" && u < 0.25 ? (
          <>
            <div style={{ ...style, position: "absolute", color: K.red, mixBlendMode: "screen", transform: `translateX(${jit}px)`, clipPath: "inset(0 0 55% 0)" }}>{text}</div>
            <div style={{ ...style, position: "absolute", color: "#2EF2FF", mixBlendMode: "screen", transform: `translateX(${-jit}px)`, clipPath: "inset(45% 0 0 0)" }}>{text}</div>
          </>
        ) : null}
        <div style={{ ...style, transform: tf, filter: blur > 0.4 ? `blur(${blur}px)` : undefined }}>{text}</div>
        {small ? <div style={{ fontFamily: WIDE, fontWeight: 700, fontSize: 70, color: K.blue2, marginTop: 24 }}>{small}</div> : null}
        {u < 0.18 ? Array.from({ length: 10 }, (_, i) => <div key={i} style={{ position: "absolute", left: hash(i + t0) * W, top: hash(i * 3 + t0) * H, width: 260 + hash(i) * 400, height: 3, background: fg, opacity: 0.25 * (1 - u / 0.18) }} />) : null}
      </Mid>
    </Fill>
  );
};

// ---------- shared graphics ----------
const ClaudeMark: React.FC<{ size: number; color?: string; rot?: number }> = ({ size, color = "#D97757", rot = 0 }) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={{ transform: `rotate(${rot}deg)` }}>
    {Array.from({ length: 11 }, (_, i) => {
      const a = (i / 11) * Math.PI * 2 + 0.2, len = 44 + (i % 3) * 3, w = 10 - (i % 2) * 1.5, x = Math.cos(a), y = Math.sin(a), nx = -y, ny = x;
      return <path key={i} d={`M${nx * w * 0.5} ${ny * w * 0.5} L${x * len + nx * 1.6} ${y * len + ny * 1.6} L${x * len - nx * 1.6} ${y * len - ny * 1.6} L${-nx * w * 0.5} ${-ny * w * 0.5}Z`} fill={color} />;
    })}
    <circle r={11} fill={color} />
  </svg>
);
const Type: React.FC<{ s: string; t: number; a: number; b: number }> = ({ s, t, a, b }) => <>{s.slice(0, Math.floor(ramp(t, [a, b], [0, s.length], ease.linear)))}</>;
const Caret: React.FC<{ t: number; h?: number }> = ({ t, h = 56 }) => <span style={{ display: "inline-block", width: 6, height: h, background: K.blue, verticalAlign: "middle", marginLeft: 6, opacity: Math.floor(t * 3) % 2 ? 1 : 0.15 }} />;
const Node: React.FC<{ x: number; y: number; w?: number; label: string; sub?: string; icon?: React.ReactNode; k: number; hot?: boolean }> = ({ x, y, w = 330, label, sub, icon, k, hot }) => (
  <div style={{ position: "absolute", left: x - w / 2, top: y - 80, width: w, height: 160, borderRadius: 28, background: K.panel, border: `3px solid ${hot ? K.blue : K.line}`, display: "flex", alignItems: "center", gap: 20, padding: "0 30px", boxSizing: "border-box", transform: `scale(${lerp(0.6, 1, k)})`, opacity: clamp(k * 2), boxShadow: hot ? "0 0 60px rgba(36,87,255,0.4)" : undefined }}>
    {icon}
    <div><div style={{ fontFamily: WIDE, fontWeight: 800, fontSize: 40, color: K.white }}>{label}</div>{sub ? <div style={{ fontFamily: M, fontSize: 20, color: K.grey, marginTop: 6 }}>{sub}</div> : null}</div>
  </div>
);
// a link with a travelling pulse (k draws it on)
const Link: React.FC<{ x1: number; x2: number; y: number; k: number; t: number; c?: string; dashed?: boolean }> = ({ x1, x2, y, k, t, c = K.blue, dashed }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
    <line x1={x1} y1={y} x2={lerp(x1, x2, k)} y2={y} stroke={c} strokeWidth={5} strokeDasharray={dashed ? "14 12" : undefined} />
    {k > 0.99 ? <circle cx={lerp(x1, x2, (t * 1.4) % 1)} cy={y} r={11} fill={c} style={{ filter: `drop-shadow(0 0 10px ${c})` }} /> : null}
  </svg>
);
const AppIcon: React.FC<{ size: number; dusty?: number }> = ({ size, dusty = 0 }) => (
  <div style={{ position: "relative", width: size, height: size, borderRadius: size * 0.24, background: "linear-gradient(160deg, #2B2B33, #15151A)", border: "3px solid #3A3A44", overflow: "hidden", filter: `grayscale(${dusty}) brightness(${1 - 0.35 * dusty})` }}>
    {[0.3, 0.48, 0.66].map((y, i) => <div key={y} style={{ position: "absolute", left: size * 0.16, top: size * y, width: size * [0.5, 0.68, 0.38][i], height: size * 0.09, borderRadius: size * 0.04, background: [K.blue, "#7A7A88", "#B9B9C4"][i] }} />)}
    <div style={{ position: "absolute", left: size * 0.6, top: size * 0.18, width: size * 0.03, height: size * 0.62, background: K.red }} />
    {dusty > 0 ? Array.from({ length: 60 }, (_, i) => <div key={i} style={{ position: "absolute", left: hash(i) * size, top: hash(i + 9) * size, width: 3, height: 3, borderRadius: 2, background: "rgba(220,220,210,0.5)", opacity: dusty }} />) : null}
  </div>
);
// a generic editor window: tracks, clips, keyframes, a graph editor
const Editor: React.FC<{ t: number; t0: number; k?: number }> = ({ t, t0, k = 1 }) => {
  const parts = ["TIMELINE", "LAYERS", "KEYFRAMES", "GRAPH EDITOR", "RENDER", "REDO"];
  const vis = (i: number) => eo(t, t0 + i * 0.74, t0 + i * 0.74 + 0.25) * k;
  return (
    <div style={{ position: "relative", width: 1500, height: 820, borderRadius: 22, background: "#F4F4F6", border: "1px solid #D4D4DA", boxShadow: "0 50px 120px rgba(0,0,0,0.6)", overflow: "hidden" }}>
      <div style={{ height: 50, display: "flex", alignItems: "center", gap: 10, padding: "0 18px", borderBottom: "1px solid #D4D4DA", background: "#E8E8EC" }}>{["#FF5F57", "#FEBC2E", "#28C840"].map((c) => <span key={c} style={{ width: 13, height: 13, borderRadius: 7, background: c }} />)}<span style={{ marginLeft: 14, fontFamily: M, fontSize: 18, color: "#333" }}>Editor — intro_final_v7.proj</span></div>
      {/* preview */}
      <div style={{ position: "absolute", left: 30, top: 80, width: 640, height: 360, borderRadius: 10, background: "#E4E4EA", border: "1px solid #D4D4DA", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: WIDE, fontWeight: 900, fontSize: 60, color: "#C4C4CC" }}>PREVIEW</div>
      {/* graph editor */}
      <div style={{ position: "absolute", left: 700, top: 80, width: 770, height: 360, borderRadius: 10, background: "#FFFFFF", border: "1px solid #D4D4DA", opacity: vis(3) }}>
        <svg width={770} height={360}>{[1, 2, 3].map((i) => <line key={i} x1={0} x2={770} y1={i * 90} y2={i * 90} stroke="#E4E4EA" />)}<path d="M30 320 C 230 320 260 40 420 40 S 640 300 740 60" stroke={K.blue2} strokeWidth={5} fill="none" pathLength={1} strokeDasharray={`${vis(3)} 1`} /><circle cx={420} cy={40} r={9} fill="#111" /></svg>
      </div>
      {/* tracks */}
      {Array.from({ length: 6 }, (_, r) => (
        <div key={r} style={{ position: "absolute", left: 30, right: 30, top: 470 + r * 54, height: 44, borderRadius: 8, background: "#EAEAEE", opacity: vis(r < 2 ? 0 : 1) }}>
          <div style={{ position: "absolute", left: 120 + hash(r) * 200, width: 300 + hash(r + 3) * 500, top: 6, bottom: 6, borderRadius: 6, background: [K.blue, "#3B3B48", "#5A4BFF", "#2F6F5F", "#3B3B48", "#8A3B4E"][r], opacity: 0.85 }} />
          {Array.from({ length: 5 }, (_, j) => <div key={j} style={{ position: "absolute", left: 160 + j * 230 + hash(r * 9 + j) * 60, top: 13, width: 18, height: 18, background: "#111", transform: "rotate(45deg)", opacity: vis(2) }} />)}
        </div>
      ))}
      <div style={{ position: "absolute", left: 600, top: 460, bottom: 10, width: 3, background: K.red, opacity: vis(0) }} />
      {/* labels popping in */}
      {parts.map((p, i) => { const v = ebk(t, t0 + i * 0.74, t0 + i * 0.74 + 0.3) * k; return <div key={p} style={{ position: "absolute", left: [80, 380, 760, 920, 1180, 1260][i], top: [420, 560, 720, 120, 640, 470][i], padding: "10px 20px", borderRadius: 12, background: i === 5 ? K.red : K.black, color: K.white, fontFamily: WIDE, fontWeight: 800, fontSize: 30, transform: `scale(${v})`, opacity: clamp(v * 2) }}>{p}</div>; })}
    </div>
  );
};

// ---------- scenes ----------
export const scenes: Record<string, (t: number, t0: number) => React.ReactNode> = {
  // …AN EDITING APP — the icon gathers dust
  editorapp: (t, t0) => {
    const d = eo(t, t0 + 0.3, t0 + 1.0);
    return (
      <Fill>
        <Mid style={{ flexDirection: "row", gap: 80 }}>
          <div style={{ transform: `scale(${lerp(1.2, 1, eo(t, t0, t0 + 0.25))}) rotate(${-4 * d}deg)` }}><AppIcon size={360} dusty={d} /></div>
          <div><Big size={110} style={{ textAlign: "left" }}>AN EDITING</Big><Big size={110} color={K.blue2} style={{ textAlign: "left", marginTop: 14 }}>APP.</Big></div>
        </Mid>
        {d > 0.2 ? Array.from({ length: 16 }, (_, i) => <svg key={i} width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.35 * d }}><path d={`M${470 + hash(i) * 40} ${360 + i * 3} q ${30 + hash(i + 1) * 60} ${-40 + hash(i + 2) * 80} ${120} ${-hash(i + 3) * 120}`} stroke="#BFBFB5" strokeWidth={1.2} fill="none" /></svg>) : null}
      </Fill>
    );
  },
  // IN 30 DAYS — a calendar crossing itself out
  days: (t, t0) => {
    const n = Math.floor(ramp(t, [t0 + 0.1, t0 + 1.1], [0, 30], ease.linear));
    return (
      <Fill>
        <div style={{ position: "absolute", left: 160, top: 220, display: "grid", gridTemplateColumns: "repeat(7, 96px)", gap: 14 }}>
          {Array.from({ length: 30 }, (_, i) => (
            <div key={i} style={{ position: "relative", width: 96, height: 96, borderRadius: 16, background: K.panel, border: `2px solid ${i < n ? K.blue : K.line}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: M, fontSize: 26, color: i < n ? K.grey : K.white }}>
              {i + 1}
              {i < n ? <svg width={96} height={96} style={{ position: "absolute", inset: 0 }}><path d="M22 22 L74 74 M74 22 L22 74" stroke={K.blue} strokeWidth={6} strokeLinecap="round" /></svg> : null}
            </div>
          ))}
        </div>
        <div style={{ position: "absolute", right: 150, top: 330, textAlign: "right" }}>
          <Big size={260} style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{String(n).padStart(2, "0")}</Big>
          <Big size={110} color={K.blue2} style={{ textAlign: "right", marginTop: 16 }}>DAYS.</Big>
        </div>
      </Fill>
    );
  },
  // WRITTEN BY CLAUDE — code lines collapse into a film frame
  written: (t, t0) => {
    const k = eio(t, t0 + 0.2, t0 + 0.9), w = eo(t, t0 + 0.8, t0 + 1.1);
    const lines = ["const intro = scene({ fps: 30 })", "type.stretch(\"EVERY FRAME\")", "camera.dolly(0.6, 1.4)", "cut.onBeat(136)", "logo.extrude(24).spin()", "render({ scale: 2 })"];
    return (
      <Fill>
        {lines.map((l, i) => { const y0 = 140 + i * 90, x0 = 120 + (i % 2) * 700; return <div key={i} style={{ position: "absolute", left: lerp(x0, 830, k), top: lerp(y0, 470, k), fontFamily: M, fontSize: lerp(36, 8, k), color: i % 2 ? K.grey : K.blue2, opacity: 1 - k * 0.9, whiteSpace: "nowrap" }}>{l}</div>; })}
        <div style={{ position: "absolute", left: 960 - lerp(0, 380, w), top: 300 - lerp(0, 40, w), width: lerp(0, 760, w), height: lerp(0, 430, w), borderRadius: 18, border: `4px solid ${K.white}`, background: K.blue, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}><ClaudeMark size={160 * w} /></div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 150, opacity: w }}><Big size={96}>WRITTEN BY <span style={{ color: K.blue2 }}>CLAUDE.</span></Big></div>
      </Fill>
    );
  },
  // NOT A TEMPLATE. NOT A PLUGIN. — two cards, slashed one after the other
  nots: (t, t0) => (
    <Fill>
      <Mid style={{ flexDirection: "row", gap: 70 }}>
        {["TEMPLATE", "PLUGIN"].map((w, i) => {
          const a = t0 + i * 0.7, k = eo(t, a, a + 0.2), s = eo(t, a + 0.35, a + 0.5);
          return (
            <div key={w} style={{ position: "relative", padding: "50px 60px", borderRadius: 28, background: K.panel, border: `3px solid ${K.line}`, transform: `scale(${lerp(1.3, 1, k)}) rotate(${i ? 3 : -3}deg)`, opacity: k }}>
              <div style={{ fontFamily: F, fontWeight: 600, fontSize: 40, color: K.grey }}>not a</div>
              <div style={{ fontFamily: WIDE, fontWeight: 900, fontSize: 100, color: K.white }}>{w}</div>
              <div style={{ position: "absolute", left: -30, top: "52%", height: 14, width: `calc(${s * 100}% + 60px)`, background: K.red, transform: "rotate(-7deg)", boxShadow: `0 0 20px ${K.red}` }} />
            </div>
          );
        })}
      </Mid>
    </Fill>
  ),
  // NOT AN MCP CLICKING BUTTONS — the node diagram, then a blade slices it apart
  mcp: (t, t0) => {
    const a = eo(t, t0, t0 + 0.25), b = eo(t, t0 + 0.2, t0 + 0.45), c = eo(t, t0 + 0.4, t0 + 0.65), l1 = eo(t, t0 + 0.3, t0 + 0.6), l2 = eo(t, t0 + 0.5, t0 + 0.8);
    const cut = eio(t, t0 + 1.3, t0 + 1.45), sep = eo(t, t0 + 1.45, t0 + 2.0);
    const clickT = (t - t0 - 0.9) % 0.3;
    const diagram = (
      <>
        <Node x={420} y={500} label="CLAUDE" icon={<ClaudeMark size={64} />} k={a} />
        <Link x1={590} x2={790} y={500} k={l1} t={t} />
        <Node x={960} y={500} label="MCP" sub="remote control" k={b} />
        <Link x1={1130} x2={1330} y={500} k={l2} t={t} />
        <Node x={1500} y={500} label="EDITOR" icon={<AppIcon size={70} />} k={c} />
        {t > t0 + 0.8 && cut < 0.01 ? <div style={{ position: "absolute", left: 1560, top: 540, width: 50, height: 50, borderRadius: 25, border: `4px solid ${K.white}`, transform: `scale(${1 + clickT * 3})`, opacity: 1 - clickT * 3 }} /> : null}
      </>
    );
    return (
      <Fill>
        <Lbl style={{ position: "absolute", left: 160, top: 140, fontSize: 28 }}>how most "AI video" tools work</Lbl>
        <div style={{ position: "absolute", inset: 0, clipPath: "polygon(0 0, 62% 0, 38% 100%, 0 100%)", transform: `translate(${-sep * 140}px, ${sep * 60}px) rotate(${-sep * 3}deg)` }}>{diagram}</div>
        <div style={{ position: "absolute", inset: 0, clipPath: "polygon(62% 0, 100% 0, 100% 100%, 38% 100%)", transform: `translate(${sep * 140}px, ${-sep * 60}px) rotate(${sep * 3}deg)` }}>{diagram}</div>
        {cut > 0 && cut < 1 ? <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}><line x1={lerp(1190, 730, cut) + 0} y1={lerp(0, 1080, cut) * 0} x2={lerp(1190, 730, cut)} y2={lerp(0, 1080, cut)} stroke={K.white} strokeWidth={8} style={{ filter: "drop-shadow(0 0 16px #fff)" }} /></svg> : null}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 140, opacity: sep }}><Big size={86}>NOT AN <span style={{ color: K.red }}>MCP</span> CLICKING BUTTONS.</Big></div>
      </Fill>
    );
  },
  // CLAUDE → CODE → VIDEO — the direct pipeline
  direct: (t, t0) => {
    const a = eo(t, t0, t0 + 0.25), b = eo(t, t0 + 0.25, t0 + 0.5), c = eo(t, t0 + 0.5, t0 + 0.75);
    return (
      <Fill>
        <Node x={420} y={430} label="CLAUDE" icon={<ClaudeMark size={64} />} k={a} hot />
        <Link x1={590} x2={790} y={430} k={eo(t, t0 + 0.2, t0 + 0.4)} t={t} />
        <Node x={960} y={430} label="CODE" sub="Film.tsx · 412 lines" k={b} hot />
        <Link x1={1130} x2={1330} y={430} k={eo(t, t0 + 0.45, t0 + 0.65)} t={t} />
        <Node x={1500} y={430} label="VIDEO" sub="4K · 30fps" icon={<div style={{ width: 64, height: 64, borderRadius: 14, background: K.blue, display: "flex", alignItems: "center", justifyContent: "center" }}><svg width={28} height={28} viewBox="0 0 10 10"><path d="M2 1l7 4-7 4z" fill="#fff" /></svg></div>} k={c} hot />
        <div style={{ position: "absolute", left: 0, right: 0, top: 640, opacity: eo(t, t0 + 0.8, t0 + 1.0) }}>
          <Big size={88}>CLAUDE WRITES THE VIDEO</Big>
          <Big size={150} color={K.blue2} style={{ marginTop: 22 }}>AS CODE.</Big>
        </div>
      </Fill>
    );
  },
  // the prompt
  prompt: (t, t0) => {
    const P = "Make a launch intro — kinetic type, a 3D logo, and a camera that never stops.";
    const sent = t > t0 + 4.1;
    return (
      <Fill>
        <Mid>
          <div style={{ width: 1500, borderRadius: 30, background: K.panel, border: `2px solid ${K.line}`, padding: "44px 52px", boxShadow: "0 40px 100px rgba(0,0,0,0.6)", transform: `scale(${lerp(0.9, 1, eo(t, t0, t0 + 0.3))})` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: F, fontWeight: 700, fontSize: 28, color: K.white }}><ClaudeMark size={34} />Claude</div>
            <div style={{ fontFamily: F, fontWeight: 500, fontSize: 60, lineHeight: 1.3, color: K.white, marginTop: 22, minHeight: 240 }}><Type s={P} t={t} a={t0 + 0.25} b={t0 + 3.95} />{!sent ? <Caret t={t} /> : null}</div>
            <div style={{ display: "flex", justifyContent: "flex-end" }}><span style={{ width: 84, height: 84, borderRadius: 42, background: sent ? K.blue : "#2A2A33", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: sent ? "0 0 40px rgba(36,87,255,0.7)" : undefined, transform: `scale(${sent ? lerp(0.85, 1, eo(t, t0 + 4.1, t0 + 4.3)) : 1})` }}><svg width={36} height={36} viewBox="0 0 14 14"><path d="M7 12V2M3 6l4-4 4 4" stroke="#fff" strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg></span></div>
          </div>
        </Mid>
      </Fill>
    );
  },
  // SECONDS LATER… THIS: a mini showreel in three cuts (kinetic type · 3D logo · camera)
  demo: (t, t0) => {
    const u = t - t0, i = u < 1.6 ? 0 : u < 2.5 ? 1 : 2;
    if (i === 0) {
      return (
        <Fill bg={K.blue}>
          <Mid>{"LAUNCH".split("").map((c, j) => { const k = ebk(t, t0 + j * 0.06, t0 + 0.4 + j * 0.06); return <span key={j} style={{ display: "inline-block", fontFamily: WIDE, fontWeight: 900, fontSize: 260, color: K.white, transform: `translateY(${(1 - k) * (j % 2 ? -400 : 400)}px) rotate(${(1 - k) * (j % 2 ? 30 : -30)}deg)` }}>{c}</span>; }).reduce<React.ReactNode[]>((a, b) => [...a, b], [])}</Mid>
        </Fill>
      );
    }
    if (i === 1) {
      const r = (u - 1.6) * 200, s = 320;
      const face = (tr: string, c: string, child?: React.ReactNode) => <div style={{ position: "absolute", width: s, height: s, background: c, transform: tr, display: "flex", alignItems: "center", justifyContent: "center" }}>{child}</div>;
      return (
        <Fill>
          <Mid>
            <div style={{ width: s, height: s, perspective: 1200 }}>
              <div style={{ position: "relative", width: s, height: s, transformStyle: "preserve-3d", transform: `rotateX(-20deg) rotateY(${r - 30}deg)` }}>
                {face(`translateZ(${s / 2}px)`, K.blue, <ClaudeMark size={180} />)}{face(`rotateY(180deg) translateZ(${s / 2}px)`, K.blue, <ClaudeMark size={180} />)}
                {face(`rotateY(90deg) translateZ(${s / 2}px)`, "#1A3FCC")}{face(`rotateY(-90deg) translateZ(${s / 2}px)`, "#1A3FCC")}
                {face(`rotateX(90deg) translateZ(${s / 2}px)`, K.white)}{face(`rotateX(-90deg) translateZ(${s / 2}px)`, "#C8C8D0")}
              </div>
            </div>
          </Mid>
          <Lbl style={{ position: "absolute", left: 160, bottom: 140 }}>3D LOGO · extrude 24 · spin</Lbl>
        </Fill>
      );
    }
    const k = clamp((u - 2.5) / 0.8);
    return (
      <Fill>
        <AbsoluteFill style={{ perspective: 900, alignItems: "center", justifyContent: "center" }}>
          {Array.from({ length: 9 }, (_, j) => { const z = -2600 + j * 320 + k * 1500; return <div key={j} style={{ position: "absolute", width: 1500, height: 840, border: `4px solid ${j % 2 ? K.blue : K.white}`, borderRadius: 24, opacity: 0.55, transform: `translateZ(${z}px) rotateZ(${k * 8}deg)` }} />; })}
        </AbsoluteFill>
        <Lbl style={{ position: "absolute", left: 160, bottom: 140 }}>CAMERA · dolly 0.6 → 1.4 · never stops</Lbl>
      </Fill>
    );
  },
  // ALL ON THE BEAT — waveform with cut markers and labels
  beat: (t, t0) => {
    const ph = ramp(t, [t0, t0 + 1.6], [0, 1], ease.linear);
    const labels = ["THE TYPE", "THE 3D", "THE CAMERA", "THE CUTS"];
    return (
      <Fill>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 110 }, (_, i) => { const x = 140 + i * 15.2, h = 20 + Math.abs(Math.sin(i * 0.42) * Math.cos(i * 0.13)) * 240 * (i % 9 === 0 ? 1.3 : 1); return <rect key={i} x={x} y={560 - h / 2} width={8} height={h} rx={4} fill={x < 140 + ph * 1672 ? K.blue2 : "#2A2A33"} />; })}
          {[0.12, 0.36, 0.6, 0.84].map((p, i) => <line key={i} x1={140 + p * 1672} x2={140 + p * 1672} y1={300} y2={820} stroke={K.white} strokeWidth={3} opacity={ph > p ? 1 : 0.2} />)}
          <line x1={140 + ph * 1672} x2={140 + ph * 1672} y1={260} y2={860} stroke={K.red} strokeWidth={4} />
        </svg>
        {labels.map((l, i) => { const p = [0.12, 0.36, 0.6, 0.84][i], k = ebk(t, t0 + p * 1.6, t0 + p * 1.6 + 0.2); return <div key={l} style={{ position: "absolute", left: 140 + p * 1672 - 160, top: 210, width: 320, textAlign: "center", fontFamily: WIDE, fontWeight: 800, fontSize: 38, color: K.white, transform: `scale(${k})`, opacity: clamp(k * 2) }}>{l}</div>; })}
        <div style={{ position: "absolute", left: 0, right: 0, top: 880, opacity: eo(t, t0 + 1.1, t0 + 1.3) }}><Big size={72}>ALL ON THE <span style={{ color: K.blue2 }}>BEAT.</span></Big></div>
      </Fill>
    );
  },
  // THE OLD WAY — an editor window builds: timeline, layers, keyframes, graph editor, render, redo
  oldeditor: (t, t0) => <Fill><Mid><div style={{ transform: `scale(${lerp(0.94, 1, eo(t, t0, t0 + 0.4))})` }}><Editor t={t} t0={t0 + 0.1} /></div></Mid></Fill>,
  // …SLICED: the editor splits along a blade, the halves fall away, 8 HOURS FOR 30 SECONDS
  slice: (t, t0) => {
    const cut = eio(t, t0, t0 + 0.2), fall = ramp(t, [t0 + 0.22, t0 + 0.8], [0, 1], ease.in);
    const ed = <Mid><Editor t={t0 + 9} t0={t0} /></Mid>;
    return (
      <Fill>
        <div style={{ position: "absolute", inset: 0, clipPath: "polygon(0 0, 58% 0, 42% 100%, 0 100%)", transform: `translate(${-fall * 300}px, ${fall * fall * 900}px) rotate(${-fall * 14}deg)`, transformOrigin: "30% 50%" }}>{ed}</div>
        <div style={{ position: "absolute", inset: 0, clipPath: "polygon(58% 0, 100% 0, 100% 100%, 42% 100%)", transform: `translate(${fall * 300}px, ${fall * fall * 900}px) rotate(${fall * 14}deg)`, transformOrigin: "70% 50%" }}>{ed}</div>
        {cut < 1 ? <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}><line x1={1114} y1={0} x2={lerp(1114, 806, cut)} y2={lerp(0, 1080, cut)} stroke={K.white} strokeWidth={10} style={{ filter: "drop-shadow(0 0 20px #fff)" }} /></svg> : null}
        <Mid style={{ opacity: eo(t, t0 + 0.6, t0 + 0.8) }}>
          <Big size={190}>8 HOURS</Big>
          <Big size={90} color={K.blue2} style={{ marginTop: 26 }}>FOR 30 SECONDS.</Big>
        </Mid>
      </Fill>
    );
  },
  // DESCRIBE → WATCH → SHIP
  now: (t, t0) => (
    <Fill>
      <Mid style={{ flexDirection: "row", gap: 40 }}>
        {[["DESCRIBE", "type one sentence"], ["WATCH", "live preview"], ["SHIP", "render in 4K"]].map(([w, s], i) => { const k = ebk(t, t0 + i * 0.7, t0 + i * 0.7 + 0.3); return (
          <React.Fragment key={w}>
            {i ? <span style={{ fontFamily: WIDE, fontWeight: 900, fontSize: 70, color: K.blue2, opacity: clamp(k * 2) }}>→</span> : null}
            <div style={{ width: 440, padding: "44px 30px", borderRadius: 30, background: i === 2 ? K.blue : K.panel, border: `3px solid ${i === 2 ? K.blue : K.line}`, textAlign: "center", transform: `scale(${k})`, opacity: clamp(k * 2), boxShadow: i === 2 ? "0 0 70px rgba(36,87,255,0.5)" : undefined }}>
              <div style={{ fontFamily: WIDE, fontWeight: 900, fontSize: 60, color: K.white }}>{w}</div>
              <div style={{ fontFamily: M, fontSize: 24, color: i === 2 ? "#DDE4FF" : K.grey, marginTop: 14 }}>{s}</div>
            </div>
          </React.Fragment>
        ); })}
      </Mid>
    </Fill>
  ),
  // CTA — approved format
  cta: (t, t0) => {
    const k = eo(t, t0, t0 + 0.4), out = ramp(t, [t0 + 3.6, t0 + 4.1], [0, 1]);
    return (
      <Fill>
        <Mid style={{ opacity: 1 - out }}>
          <div style={{ transform: `scale(${lerp(0.5, 1, k)})` }}><ClaudeMark size={150} rot={(t - t0) * 20} /></div>
          <div style={{ marginTop: 56, textAlign: "center", fontFamily: F, fontWeight: 500, fontSize: 100, lineHeight: 1.12, letterSpacing: "-0.015em", color: K.white, opacity: k, transform: `translateY(${(1 - k) * 30}px)` }}>
            Comment <span style={{ fontWeight: 800, color: K.blue2 }}>"CLAUDE"</span><br />I'll send you everything
          </div>
        </Mid>
      </Fill>
    );
  },
};

export const Viral2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  let i = BEATS2.length - 1;
  while (i > 0 && t < BEATS2[i].t) i--;
  const b = BEATS2[i];
  const flash = i === 0 ? 0 : Math.max(0, 1 - (t - b.t) / 0.06);
  return (
    <AbsoluteFill style={{ background: K.black }}>
      {HAS_MIX ? <Audio src={staticFile("viral2/mix.wav")} /> : null}
      {b.scene ? scenes[b.scene](t, b.t) : <Word text={b.text!} t={t} t0={b.t} bg={b.bg ?? "k"} fx={b.fx ?? "pop"} small={b.small} />}
      {flash > 0 ? <AbsoluteFill style={{ background: "#fff", opacity: flash * 0.2 }} /> : null}
    </AbsoluteFill>
  );
};
