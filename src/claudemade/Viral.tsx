// "Claude made this" — the screen file for the user's monitor (the viral word-synced format: every spoken word a
// full-screen graphic, black / white / Breeders-blue flips, wide extended type with motion blur and stretch, small
// real UI scenes: a Claude Code terminal, the prompt, the workflow, the real setup). Honest: these videos ARE made by
// Claude Code writing Remotion. Beat times follow the script's natural read; they get retimed to the recorded VO.
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ease, ramp } from "../utils";

export const VIRAL_LEN = 47.5;
export const VIRAL = { fps: 30, width: 1920, height: 1080, seconds: VIRAL_LEN };
export const HAS_MIX = true;
const W = 1920, H = 1080;
const K = { black: "#08080A", white: "#F5F5F2", blue: "#2457FF", grey: "#8A8A90" };
const WIDE = "Unbounded, sans-serif", F = "Figtree, Inter, sans-serif", M = "'Geist Mono', monospace";
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const eo = (t: number, a: number, b: number) => ramp(t, [a, b], [0, 1], ease.out);
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

type Bg = "k" | "w" | "b";
type Fx = "stretch" | "smear" | "pop" | "glitch" | "drop";
type Beat = { t: number; text?: string; bg?: Bg; fx?: Fx; small?: string; scene?: string };
// the beat sheet (sound script mirrors the times)
export const BEATS: Beat[] = [
  { t: 0.0, text: "WAIT", bg: "w", fx: "pop" },
  { t: 0.45, text: "WHAT?", bg: "b", fx: "glitch" },
  { t: 1.1, text: "OKAY.", bg: "k", fx: "stretch" },
  { t: 1.6, text: "OKAY.", bg: "w", fx: "pop" },
  { t: 2.3, text: "I DID NOT", bg: "k", fx: "smear" },
  { t: 2.9, text: "OPEN", bg: "w", fx: "stretch" },
  { t: 3.3, text: "A SINGLE", bg: "k", fx: "drop" },
  { t: 3.8, text: "EDITING APP", bg: "b", fx: "smear" },
  { t: 4.6, text: "FOR THIS VIDEO", bg: "k", fx: "pop" },
  { t: 5.5, text: "AND NO —", bg: "w", fx: "stretch" },
  { t: 6.1, scene: "notplugin" },
  { t: 7.7, text: "THIS IS", bg: "k", fx: "drop" },
  { t: 8.3, scene: "claude" },
  { t: 9.9, text: "I TELL CLAUDE", bg: "w", fx: "smear" },
  { t: 10.8, text: "WHAT I WANT", small: "TO SEE", bg: "k", fx: "pop" },
  { t: 11.9, text: "AND CLAUDE", bg: "b", fx: "stretch" },
  { t: 12.6, text: "WRITES", bg: "k", fx: "stretch" },
  { t: 13.2, scene: "terminal" },
  { t: 15.1, text: "ALL YOU DO", bg: "w", fx: "smear" },
  { t: 15.8, text: "IS TYPE", bg: "b", fx: "pop" },
  { t: 16.5, scene: "prompt" },
  { t: 20.6, text: "WATCH", bg: "k", fx: "drop" },
  { t: 21.0, text: "THE LETTERS", bg: "w", fx: "smear" },
  { t: 21.7, scene: "stretch" },
  { t: 22.7, text: "FOLLOW", bg: "k", fx: "pop" },
  { t: 23.2, scene: "camera" },
  { t: 24.3, text: "AND THAT", bg: "w", fx: "drop" },
  { t: 24.8, scene: "transition" },
  { t: 25.9, scene: "cube" },
  { t: 27.1, text: "ARE YOU", bg: "k", fx: "pop" },
  { t: 27.5, scene: "kidding" },
  { t: 28.7, text: "OLD WAY:", bg: "k", fx: "stretch" },
  { t: 29.3, scene: "oldway" },
  { t: 32.5, text: "NEW WAY:", bg: "b", fx: "stretch" },
  { t: 33.1, scene: "newway" },
  { t: 35.5, text: "HERE'S", bg: "w", fx: "pop" },
  { t: 35.9, text: "THE SETUP", bg: "k", fx: "smear" },
  { t: 36.6, scene: "setup" },
  { t: 42.7, text: "THAT'S IT.", bg: "b", fx: "stretch" },
  { t: 43.7, scene: "cta" },
];

const bgc = (b: Bg) => (b === "w" ? K.white : b === "b" ? K.blue : K.black);
const fgc = (b: Bg) => (b === "w" ? K.black : K.white);
const fit = (s: string, max = 330) => Math.min(max, 1720 / (s.length * 0.86));

// one word, full screen, with an entry effect
const Word: React.FC<{ text: string; t: number; t0: number; bg: Bg; fx: Fx; small?: string }> = ({ text, t, t0, bg, fx, small }) => {
  const u = t - t0, k = eo(t, t0, t0 + 0.22), fg = fgc(bg), size = fit(text);
  let tf = "", blur = 0, ghosts: number[] = [];
  if (fx === "stretch") { tf = `scaleX(${lerp(2.6, 1, k)}) scaleY(${lerp(0.55, 1, k)})`; blur = (1 - k) * 10; }
  if (fx === "pop") { tf = `scale(${lerp(1.45, 1, ease.out(clamp(u / 0.18)))})`; blur = (1 - k) * 14; }
  if (fx === "smear") { tf = `translateX(${(1 - k) * 520}px)`; ghosts = k < 0.98 ? [1, 2, 3, 4] : []; }
  if (fx === "drop") { tf = `translateY(${(1 - k) * -260}px)`; blur = (1 - k) * 8; }
  const jit = fx === "glitch" && u < 0.2 ? (hash(Math.floor(u * 60)) - 0.5) * 40 : 0;
  const style: React.CSSProperties = { fontFamily: WIDE, fontWeight: 900, fontSize: size, letterSpacing: "-0.02em", lineHeight: 0.95, color: fg, textAlign: "center", whiteSpace: "nowrap" };
  return (
    <AbsoluteFill style={{ background: bgc(bg), alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
      {ghosts.map((g) => <div key={g} style={{ ...style, position: "absolute", opacity: 0.12, transform: `translateX(${(1 - k) * 520 + g * 90 * (1 - k)}px)`, filter: "blur(6px)" }}>{text}</div>)}
      {fx === "glitch" && u < 0.25 ? (
        <>
          <div style={{ ...style, position: "absolute", color: "#FF2E63", mixBlendMode: "screen", transform: `translateX(${jit}px)`, clipPath: "inset(0 0 55% 0)" }}>{text}</div>
          <div style={{ ...style, position: "absolute", color: "#2EF2FF", mixBlendMode: "screen", transform: `translateX(${-jit}px)`, clipPath: "inset(45% 0 0 0)" }}>{text}</div>
        </>
      ) : null}
      <div style={{ ...style, transform: tf, filter: blur > 0.4 ? `blur(${blur}px)` : undefined }}>{text}</div>
      {small ? <div style={{ fontFamily: WIDE, fontWeight: 700, fontSize: 70, color: bg === "k" ? K.blue : fg, marginTop: 24, opacity: eo(t, t0 + 0.35, t0 + 0.5) }}>{small}</div> : null}
      {/* speed lines on every entry */}
      {u < 0.18 ? Array.from({ length: 10 }, (_, i) => <div key={i} style={{ position: "absolute", left: hash(i + t0) * W, top: hash(i * 3 + t0) * H, width: 260 + hash(i) * 400, height: 3, background: fg, opacity: 0.25 * (1 - u / 0.18) }} />) : null}
    </AbsoluteFill>
  );
};

const ClaudeMark: React.FC<{ size: number; color?: string; rot?: number }> = ({ size, color = K.blue, rot = 0 }) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={{ transform: `rotate(${rot}deg)` }}>
    {Array.from({ length: 11 }, (_, i) => {
      const a = (i / 11) * Math.PI * 2 + 0.2, len = 44 + (i % 3) * 3, w = 10 - (i % 2) * 1.5, x = Math.cos(a), y = Math.sin(a), nx = -y, ny = x;
      return <path key={i} d={`M${nx * w * 0.5} ${ny * w * 0.5} L${x * len + nx * 1.6} ${y * len + ny * 1.6} L${x * len - nx * 1.6} ${y * len - ny * 1.6} L${-nx * w * 0.5} ${-ny * w * 0.5}Z`} fill={color} />;
    })}
    <circle r={11} fill={color} />
  </svg>
);
const Type: React.FC<{ s: string; t: number; a: number; b: number }> = ({ s, t, a, b }) => <>{s.slice(0, Math.floor(ramp(t, [a, b], [0, s.length], ease.linear)))}</>;
const Caret: React.FC<{ t: number; c?: string; h?: number }> = ({ t, c = K.blue, h = 56 }) => <span style={{ display: "inline-block", width: 6, height: h, background: c, verticalAlign: "middle", marginLeft: 6, opacity: Math.floor(t * 3) % 2 ? 1 : 0.15 }} />;
const Win: React.FC<{ children: React.ReactNode; title: string; w?: number; style?: React.CSSProperties }> = ({ children, title, w = 1400, style }) => (
  <div style={{ width: w, borderRadius: 20, background: "#121216", border: "1px solid #2A2A30", boxShadow: "0 40px 100px rgba(0,0,0,0.6)", overflow: "hidden", ...style }}>
    <div style={{ height: 52, display: "flex", alignItems: "center", gap: 10, padding: "0 20px", borderBottom: "1px solid #2A2A30" }}>{["#FF5F57", "#FEBC2E", "#28C840"].map((c) => <span key={c} style={{ width: 13, height: 13, borderRadius: 7, background: c }} />)}<span style={{ marginLeft: 16, fontFamily: M, fontSize: 20, color: K.grey }}>{title}</span></div>
    <div style={{ padding: "30px 36px" }}>{children}</div>
  </div>
);

// ---------- scenes ----------
const scenes: Record<string, (t: number, t0: number) => React.ReactNode> = {
  // NOT A PLUGIN / NOT A TEMPLATE — two cards struck through
  notplugin: (t, t0) => (
    <AbsoluteFill style={{ background: K.black, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 70 }}>
      {["PLUGIN", "TEMPLATE"].map((w, i) => {
        const a = t0 + i * 0.6, k = eo(t, a, a + 0.2), s = eo(t, a + 0.3, a + 0.45);
        return (
          <div key={w} style={{ position: "relative", padding: "50px 60px", borderRadius: 28, border: `4px solid ${K.white}`, transform: `scale(${lerp(1.3, 1, k)}) rotate(${i ? 3 : -3}deg)`, opacity: k }}>
            <div style={{ fontFamily: F, fontWeight: 600, fontSize: 40, color: K.grey }}>not a</div>
            <div style={{ fontFamily: WIDE, fontWeight: 900, fontSize: 110, color: K.white }}>{w}</div>
            <div style={{ position: "absolute", left: -30, top: "50%", height: 14, width: `calc(${s * 100}% + 60px)`, background: K.blue, transform: "rotate(-8deg)" }} />
          </div>
        );
      })}
    </AbsoluteFill>
  ),
  // CLAUDE — the mark spins in, the name slams beside it, a blue glow
  claude: (t, t0) => {
    const m = eo(t, t0, t0 + 0.4), w = eo(t, t0 + 0.3, t0 + 0.55);
    return (
      <AbsoluteFill style={{ background: K.black, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 50 }}>
        <div style={{ position: "absolute", width: 1100, height: 500, borderRadius: "50%", background: K.blue, opacity: 0.35 * m, filter: "blur(140px)" }} />
        <div style={{ transform: `scale(${lerp(0.2, 1, m)})` }}><ClaudeMark size={240} color={K.white} rot={(1 - m) * -180 + (t - t0) * 30} /></div>
        <div style={{ fontFamily: WIDE, fontWeight: 900, fontSize: 190, color: K.white, letterSpacing: "-0.03em", opacity: w, transform: `scaleX(${lerp(2, 1, w)})`, transformOrigin: "0 50%", filter: w < 0.98 ? `blur(${(1 - w) * 10}px)` : undefined }}>CLAUDE</div>
      </AbsoluteFill>
    );
  },
  // WRITES THE VIDEO. IN CODE. — a Claude Code terminal writing a Remotion scene
  terminal: (t, t0) => (
    <AbsoluteFill style={{ background: K.black, alignItems: "center", justifyContent: "center" }}>
      <Win title="claude — ~/breeders" w={1500}>
        <div style={{ fontFamily: M, fontSize: 30, lineHeight: 1.65, color: K.white, whiteSpace: "pre" }}>
          <div><span style={{ color: K.blue }}>●</span> Writing <span style={{ color: K.blue }}>src/Intro.tsx</span></div>
          <div style={{ color: K.grey }}><Type s={"export const Intro = () => {\n  const k = spring({ frame, fps, damping: 12 });\n  return <Word stretch={k}>CLAUDE</Word>;\n};"} t={t} a={t0 + 0.2} b={t0 + 1.3} /></div>
          <div style={{ marginTop: 14, opacity: eo(t, t0 + 1.4, t0 + 1.5) }}><span style={{ color: "#28C840" }}>✓</span> 1 file written · rendering preview…</div>
        </div>
      </Win>
      <div style={{ position: "absolute", bottom: 90, fontFamily: WIDE, fontWeight: 900, fontSize: 92, color: K.white, opacity: eo(t, t0 + 1.2, t0 + 1.4) }}>IN <span style={{ color: K.blue }}>CODE.</span></div>
    </AbsoluteFill>
  ),
  // the prompt, typing
  prompt: (t, t0) => {
    const P = "Make a cinematic intro — kinetic type, morphing shapes, 3D, and a fast camera.";
    const sent = t > t0 + 3.6;
    return (
      <AbsoluteFill style={{ background: K.blue, alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: 1500, borderRadius: 30, background: K.white, padding: "44px 52px", boxShadow: "0 40px 100px rgba(0,0,30,0.4)", transform: `scale(${lerp(0.9, 1, eo(t, t0, t0 + 0.3))})` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: F, fontWeight: 700, fontSize: 28, color: K.black }}><ClaudeMark size={34} />Claude</div>
          <div style={{ fontFamily: F, fontWeight: 500, fontSize: 58, lineHeight: 1.3, color: K.black, marginTop: 22, minHeight: 230 }}>
            <Type s={P} t={t} a={t0 + 0.3} b={t0 + 3.2} />{!sent ? <Caret t={t} /> : null}
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end" }}><span style={{ width: 84, height: 84, borderRadius: 42, background: sent ? K.blue : "#D9D9DE", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${sent ? lerp(0.85, 1, eo(t, t0 + 3.6, t0 + 3.8)) : 1})` }}><svg width={36} height={36} viewBox="0 0 14 14"><path d="M7 12V2M3 6l4-4 4 4" stroke="#fff" strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg></span></div>
        </div>
      </AbsoluteFill>
    );
  },
  // STRETCH — the word stretches like rubber
  stretch: (t, t0) => {
    const k = ramp(t, [t0, t0 + 0.55], [0, 1], ease.outBack);
    return (
      <AbsoluteFill style={{ background: K.blue, alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
        {[0.35, 0.6].map((g) => <div key={g} style={{ position: "absolute", fontFamily: WIDE, fontWeight: 900, fontSize: 230, color: K.white, opacity: 0.12, transform: `scaleX(${lerp(0.3, 1.15 + g * 0.4, k)}) scaleY(${lerp(1.9, 1, k)})`, letterSpacing: `${lerp(-0.1, 0.02, k)}em` }}>STRETCH</div>)}
        <div style={{ fontFamily: WIDE, fontWeight: 900, fontSize: 230, color: K.white, transform: `scaleX(${lerp(0.3, 1.15, k)}) scaleY(${lerp(1.9, 1, k)})`, letterSpacing: `${lerp(-0.1, 0.02, k)}em` }}>STRETCH</div>
      </AbsoluteFill>
    );
  },
  // THE CAMERA — the word flies through a 3D tunnel of frames
  camera: (t, t0) => {
    const k = ramp(t, [t0, t0 + 1.1], [0, 1], ease.inOut);
    return (
      <AbsoluteFill style={{ background: K.black, alignItems: "center", justifyContent: "center", perspective: 900, overflow: "hidden" }}>
        {Array.from({ length: 8 }, (_, i) => { const z = -2400 + i * 340 + k * 1400; return <div key={i} style={{ position: "absolute", width: 1500, height: 840, border: `4px solid ${i % 2 ? K.blue : K.white}`, borderRadius: 24, opacity: 0.6, transform: `translateZ(${z}px)` }} />; })}
        <div style={{ fontFamily: WIDE, fontWeight: 900, fontSize: 220, color: K.white, transform: `translateZ(${lerp(-1400, 120, k)}px) rotateY(${lerp(30, -6, k)}deg)` }}>CAMERA</div>
      </AbsoluteFill>
    );
  },
  // TRANSITION? — a blue wipe slicing the word
  transition: (t, t0) => {
    const k = ramp(t, [t0 + 0.35, t0 + 0.9], [0, 1], ease.inOut);
    const word = (c: string) => <div style={{ fontFamily: WIDE, fontWeight: 900, fontSize: fit("TRANSITION?"), color: c, whiteSpace: "nowrap" }}>TRANSITION?</div>;
    return (
      <AbsoluteFill style={{ background: K.white, overflow: "hidden" }}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>{word(K.black)}</AbsoluteFill>
        <AbsoluteFill style={{ background: K.blue, alignItems: "center", justifyContent: "center", clipPath: `polygon(${lerp(-30, 100, k)}% 0, ${lerp(0, 130, k)}% 0, ${lerp(-30, 100, k)}% 100%, ${lerp(-60, 70, k)}% 100%)` }}>{word(K.white)}</AbsoluteFill>
      </AbsoluteFill>
    );
  },
  // 3D — a rotating cube (CSS 3D) with the word
  cube: (t, t0) => {
    const r = (t - t0) * 120, s = 300;
    const face = (tr: string, c: string) => <div style={{ position: "absolute", width: s, height: s, background: c, transform: tr, border: "3px solid #08080A" }} />;
    return (
      <AbsoluteFill style={{ background: K.black, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 150 }}>
        <div style={{ width: s, height: s, perspective: 1200 }}>
          <div style={{ position: "relative", width: s, height: s, transformStyle: "preserve-3d", transform: `rotateX(${-24 + r * 0.3}deg) rotateY(${r}deg)` }}>
            {face(`translateZ(${s / 2}px)`, K.blue)}{face(`rotateY(180deg) translateZ(${s / 2}px)`, K.blue)}
            {face(`rotateY(90deg) translateZ(${s / 2}px)`, "#1B3FCC")}{face(`rotateY(-90deg) translateZ(${s / 2}px)`, "#1B3FCC")}
            {face(`rotateX(90deg) translateZ(${s / 2}px)`, K.white)}{face(`rotateX(-90deg) translateZ(${s / 2}px)`, "#C9C9CF")}
          </div>
        </div>
        <div style={{ fontFamily: WIDE, fontWeight: 900, fontSize: 250, color: K.white, opacity: eo(t, t0 + 0.15, t0 + 0.35) }}>3D</div>
      </AbsoluteFill>
    );
  },
  // KIDDING ME. — slam with a camera shake
  kidding: (t, t0) => {
    const u = t - t0, sh = Math.max(0, 1 - u / 0.4);
    return (
      <AbsoluteFill style={{ background: K.white, alignItems: "center", justifyContent: "center", transform: `translate(${(hash(Math.floor(u * 50)) - 0.5) * 50 * sh}px, ${(hash(Math.floor(u * 50) + 7) - 0.5) * 50 * sh}px)` }}>
        <div style={{ fontFamily: WIDE, fontWeight: 900, fontSize: fit("KIDDING ME."), color: K.black, transform: `scale(${lerp(1.5, 1, eo(t, t0, t0 + 0.15))})` }}>KIDDING <span style={{ color: K.blue }}>ME.</span></div>
      </AbsoluteFill>
    );
  },
  // OLD WAY — the stack of steps, then HOURS, struck
  oldway: (t, t0) => {
    const items = ["TIMELINE", "LAYERS", "KEYFRAMES", "GRAPH EDITOR", "RENDER"];
    const st = eo(t, t0 + 2.6, t0 + 2.9);
    return (
      <AbsoluteFill style={{ background: K.black }}>
        <div style={{ position: "absolute", left: 200, bottom: 160, display: "flex", flexDirection: "column-reverse", gap: 16 }}>
          {items.map((w, i) => { const k = eo(t, t0 + i * 0.4, t0 + i * 0.4 + 0.2); return <div key={w} style={{ width: 900, padding: "20px 34px", borderRadius: 16, border: "3px solid #3A3A40", fontFamily: WIDE, fontWeight: 800, fontSize: 52, color: K.white, opacity: k, transform: `translateY(${(1 - k) * -80}px)` }}>{w}</div>; })}
        </div>
        <div style={{ position: "absolute", right: 150, top: 140, fontFamily: WIDE, fontWeight: 900, fontSize: 150, color: K.blue, opacity: eo(t, t0 + 2.0, t0 + 2.2) }}>HOURS.</div>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}><line x1={150} y1={1000} x2={lerp(150, 1800, st)} y2={lerp(1000, 250, st)} stroke={K.blue} strokeWidth={18} strokeLinecap="round" /></svg>
      </AbsoluteFill>
    );
  },
  // NEW WAY — three pills
  newway: (t, t0) => (
    <AbsoluteFill style={{ background: K.blue, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 36 }}>
      {["PROMPT", "PREVIEW", "RENDER"].map((w, i) => { const k = ramp(t, [t0 + i * 0.5, t0 + i * 0.5 + 0.3], [0, 1], ease.outBack); return (
        <React.Fragment key={w}>
          {i ? <span style={{ fontFamily: WIDE, fontWeight: 900, fontSize: 70, color: K.white, opacity: clamp(k * 2) }}>→</span> : null}
          <span style={{ padding: "34px 50px", borderRadius: 999, background: K.white, fontFamily: WIDE, fontWeight: 900, fontSize: 64, color: K.black, transform: `scale(${k})` }}>{w}</span>
        </React.Fragment>
      ); })}
    </AbsoluteFill>
  ),
  // THE SETUP — three real steps, two seconds each
  setup: (t, t0) => {
    const i = Math.min(2, Math.floor((t - t0) / 2));
    const a = t0 + i * 2;
    const STEPS = [
      ["01", "Install Claude Code", "npm install -g @anthropic-ai/claude-code"],
      ["02", "Start a Remotion project", "npx create-video@latest"],
      ["03", "Describe your video", "claude \"make a 15s cinematic intro…\""],
    ];
    const [n, title, cmd] = STEPS[i];
    return (
      <AbsoluteFill style={{ background: K.black, alignItems: "center", justifyContent: "center" }}>
        <div style={{ position: "absolute", left: 200, top: 170, display: "flex", alignItems: "baseline", gap: 30, opacity: eo(t, a, a + 0.2) }}>
          <span style={{ fontFamily: WIDE, fontWeight: 900, fontSize: 150, color: K.blue }}>{n}</span>
          <span style={{ fontFamily: WIDE, fontWeight: 800, fontSize: 76, color: K.white }}>{title}</span>
        </div>
        <Win title="terminal" w={1520} style={{ marginTop: 200 }}>
          <div style={{ fontFamily: M, fontSize: 44, color: K.white }}><span style={{ color: K.blue }}>$ </span><Type s={cmd} t={t} a={a + 0.25} b={a + 1.2} /><Caret t={t} h={46} /></div>
          <div style={{ fontFamily: M, fontSize: 28, color: "#28C840", marginTop: 18, opacity: eo(t, a + 1.35, a + 1.45) }}>✓ done</div>
        </Win>
        <div style={{ position: "absolute", left: 200, right: 200, bottom: 120, height: 8, borderRadius: 4, background: "#222228" }}><div style={{ width: `${((i + eo(t, a, a + 1.9)) / 3) * 100}%`, height: "100%", borderRadius: 4, background: K.blue }} /></div>
      </AbsoluteFill>
    );
  },
  // CTA — approved format
  cta: (t, t0) => {
    const k = eo(t, t0, t0 + 0.4), out = ramp(t, [VIRAL_LEN - 0.5, VIRAL_LEN], [0, 1]);
    return (
      <AbsoluteFill style={{ background: K.black, alignItems: "center", justifyContent: "center", opacity: 1 - out }}>
        <div style={{ transform: `scale(${lerp(0.5, 1, k)})` }}><ClaudeMark size={150} color={K.white} rot={(t - t0) * 20} /></div>
        <div style={{ marginTop: 56, textAlign: "center", fontFamily: F, fontWeight: 500, fontSize: 100, lineHeight: 1.12, letterSpacing: "-0.015em", color: K.white, opacity: k, transform: `translateY(${(1 - k) * 30}px)` }}>
          Comment <span style={{ fontWeight: 800, color: K.blue }}>"CLAUDE"</span> to get<br />the exact setup + prompt
        </div>
      </AbsoluteFill>
    );
  },
};

export const Viral: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  let i = BEATS.length - 1;
  while (i > 0 && t < BEATS[i].t) i--;
  const b = BEATS[i];
  const flash = i === 0 ? 0 : Math.max(0, 1 - (t - b.t) / 0.06);
  return (
    <AbsoluteFill style={{ background: K.black }}>
      {HAS_MIX ? <Audio src={staticFile("viral/mix.wav")} /> : null}
      {b.scene ? scenes[b.scene](t, b.t) : <Word text={b.text!} t={t} t0={b.t} bg={b.bg ?? "k"} fx={b.fx ?? "pop"} small={b.small} />}
      {flash > 0 ? <AbsoluteFill style={{ background: "#fff", opacity: flash * 0.25 }} /> : null}
    </AbsoluteFill>
  );
};
