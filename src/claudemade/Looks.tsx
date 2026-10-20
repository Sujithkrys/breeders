// Look frames for "Claude made this" — the screen animation the user films on their own monitor (inspired by
// new references/videos/igexport-Del86T5zm-n.mp4, our own design): black, Breeders blue + acid lime, heavy
// Inter Tight type with glow, thin light lines, a prompt, code, a 3D shape, the workflow stack.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Dust, Energy, Extrude, Floor, Glitch, Halftone, Orbits, Rays, Ribbons, Scan, Shatter, Shock, Sweep, Torus, Tunnel } from "./fx";

export const CM_LOOKS = { frames: 18, fps: 30, width: 1920, height: 1080 };
const LIME = "#C6FF3D", BLUE = "#2F7BFF", WHITE = "#F4F6FA", PINK = "#FF3B5C", DIM = "rgba(244,246,250,0.45)";
const T = "'Inter Tight', Inter, sans-serif", F = "Figtree, Inter, sans-serif", M = "'Geist Mono', monospace";
const glow = (c: string, s = 1) => `0 0 ${18 * s}px ${c}AA, 0 0 ${60 * s}px ${c}55`;

const Stage: React.FC<{ children: React.ReactNode; bg?: string; grid?: boolean }> = ({ children, bg = "#05060A", grid = true }) => (
  <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
    {grid ? <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)", backgroundSize: "80px 80px" }} /> : null}
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 70% 60% at 50% 50%, transparent 40%, rgba(0,0,0,0.7) 100%)" }} />
    {children}
    {/* screen UI chrome: tiny corner marks + timecode, like a monitor preview */}
    <div style={{ position: "absolute", left: 40, bottom: 34, fontFamily: M, fontSize: 18, color: "rgba(255,255,255,0.3)" }}>claude · motion · 30fps</div>
    <div style={{ position: "absolute", right: 40, bottom: 34, fontFamily: M, fontSize: 18, color: "rgba(255,255,255,0.3)" }}>● REC</div>
  </AbsoluteFill>
);
const Big: React.FC<{ children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties; g?: number }> = ({ children, size = 240, color = WHITE, style, g = 0.6 }) => (
  <div style={{ fontFamily: T, fontWeight: 800, fontSize: size, letterSpacing: "-0.045em", lineHeight: 0.9, color, textShadow: glow(color, g), textAlign: "center", ...style }}>{children}</div>
);
const Cap: React.FC<{ children: React.ReactNode; hl?: string; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ position: "absolute", left: 80, top: 70, fontFamily: F, fontWeight: 600, fontSize: 40, color: WHITE, letterSpacing: "-0.01em", ...style }}>{children}</div>
);
const Hl: React.FC<{ children: React.ReactNode; c?: string }> = ({ children, c = LIME }) => <span style={{ background: c, color: "#05060A", padding: "0 10px", borderRadius: 6 }}>{children}</span>;
const Streak: React.FC<{ x1: number; y1: number; x2: number; y2: number; c?: string }> = ({ x1, y1, x2, y2, c = LIME }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
    <defs><linearGradient id={`g${x1}${y1}`} x1={x1} y1={y1} x2={x2} y2={y2} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor={c} stopOpacity={0} /><stop offset="1" stopColor={c} /></linearGradient></defs>
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={`url(#g${x1}${y1})`} strokeWidth={6} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 10px ${c})` }} />
    <circle cx={x2} cy={y2} r={12} fill={c} style={{ filter: `drop-shadow(0 0 14px ${c})` }} />
  </svg>
);
const ClaudeMark: React.FC<{ size: number; color?: string }> = ({ size, color = "#D97757" }) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={{ filter: `drop-shadow(0 0 30px ${color}88)` }}>
    {Array.from({ length: 11 }, (_, i) => {
      const a = (i / 11) * Math.PI * 2 + 0.2, len = 44 + (i % 3) * 3, w = 10 - (i % 2) * 1.5;
      const x = Math.cos(a), y = Math.sin(a), nx = -y, ny = x;
      return <path key={i} d={`M${nx * w * 0.5} ${ny * w * 0.5} L${x * len + nx * 1.6} ${y * len + ny * 1.6} L${x * len - nx * 1.6} ${y * len - ny * 1.6} L${-nx * w * 0.5} ${-ny * w * 0.5}Z`} fill={color} />;
    })}
    <circle r={11} fill={color} />
  </svg>
);
const Pill: React.FC<{ children: React.ReactNode; on?: boolean; c?: string }> = ({ children, on, c = LIME }) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 14, padding: "22px 40px", borderRadius: 18, border: `3px solid ${on ? c : "rgba(255,255,255,0.25)"}`, background: on ? `${c}1A` : "transparent", fontFamily: T, fontWeight: 800, fontSize: 64, letterSpacing: "-0.02em", color: on ? c : DIM, boxShadow: on ? glow(c, 0.4) : undefined }}>{children}</span>
);
const CODE = [
  ["const", " Stretch = ({ t }) => {"], ["  const", " k = spring({ t, damping: 12 });"], ["  return", " <Word scaleY={1 + 2.4 * k}>"], ["", "    LETTERS"], ["", "  </Word>;"], ["", "};"],
  ["export const", " Camera = dolly({ from: 0.6, to: 1.4 });"], ["export const", " Morph = icosa.to(torus, { ease: 'expo' });"],
];

const shots: (() => React.ReactNode)[] = [
  // 1 · YOU ARE NOT READY
  () => <Stage><Floor t={0.3} /><Dust t={1} /><Streak x1={300} y1={900} x2={1500} y2={330} /><Shock t={0.35} t0={0} y={470} /><AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}><div style={{ fontFamily: F, fontWeight: 600, fontSize: 52, color: WHITE, marginBottom: 20 }}>you are <Hl>not</Hl></div><Extrude size={300} color={LIME} side="#3E5A00">READY.</Extrude></AbsoluteFill><Sweep t={0.4} t0={0} /></Stage>,
  // 2 · MOTION GRAPHICS
  () => (
    <Stage>
      <Ribbons t={2} />
      <Dust t={2} n={60} />
      <Cap>I made these <Hl>motion</Hl> graphics</Cap>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}><path d="M180 760 C 600 760 700 300 1200 300 S 1700 520 1760 520" stroke={BLUE} strokeWidth={4} fill="none" style={{ filter: `drop-shadow(0 0 8px ${BLUE})` }} /><circle cx={1760} cy={520} r={12} fill={BLUE} /></svg>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}><Big size={230}>MOTION</Big><Big size={230} color={LIME}>GRAPHICS</Big></AbsoluteFill>
    </Stage>
  ),
  // 3 · without opening After Effects
  () => (
    <Stage>
      <Cap>without even opening <Hl c={BLUE}>After Effects</Hl></Cap>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <Shock t={0.5} t0={0} c={PINK} />
        <Shatter u={0.12} x={960} y={540} size={420} c="#1A1A7A" />
        <div style={{ position: "relative", width: 420, height: 420, transform: "rotate(-4deg) scale(0.96)" }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 90, background: "#00005B", boxShadow: "inset 0 0 0 6px #9999FF, 0 0 80px rgba(153,153,255,0.35)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: T, fontWeight: 700, fontSize: 210, color: "#9999FF" }}>Ae</div>
          <svg width={560} height={560} viewBox="0 0 100 100" style={{ position: "absolute", left: -70, top: -70 }}><line x1={10} y1={10} x2={90} y2={90} stroke="#FF3B5C" strokeWidth={7} strokeLinecap="round" style={{ filter: "drop-shadow(0 0 10px #FF3B5C)" }} /><line x1={90} y1={10} x2={10} y2={90} stroke="#FF3B5C" strokeWidth={7} strokeLinecap="round" style={{ filter: "drop-shadow(0 0 10px #FF3B5C)" }} /></svg>
        </div>
      </AbsoluteFill>
    </Stage>
  ),
  // 4 · NO TEMPLATES. NO PLUGINS. NO TIMELINE.
  () => (
    <Stage>
      <Scan t={1.1} c={PINK} />
      {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 120 + i * 160, height: 2, background: `linear-gradient(90deg, transparent, ${i % 2 ? PINK : LIME}, transparent)`, opacity: 0.35, transform: `translateX(${(i % 2 ? 1 : -1) * 200}px)` }} />)}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 10 }}>
        {["TEMPLATES.", "PLUGINS.", "TIMELINE."].map((w, i) => (
          <div key={w} style={{ display: "flex", alignItems: "baseline", gap: 30, opacity: i === 2 ? 1 : 0.4 }}>
            <Big size={150} color={LIME} g={0.4}>NO</Big>
            <div style={{ position: "relative" }}>{i === 2 ? <Glitch size={150} amt={10}>{w}</Glitch> : <Big size={150} g={0.2}>{w}</Big>}<div style={{ position: "absolute", left: -10, right: -10, top: "50%", height: 12, background: "#FF3B5C", boxShadow: "0 0 16px #FF3B5C" }} /></div>
          </div>
        ))}
      </AbsoluteFill>
    </Stage>
  ),
  // 5 · I just told Claude
  () => (
    <Stage>
      <Rays t={3} x={680} y={540} c="#D97757" />
      <Orbits t={3} x={680} y={540} r={220} />
      <Dust t={3} n={70} c="#FFC4A8" />
      <Cap>I just <Hl>told</Hl> Claude what I wanted</Cap>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 60 }}>
        <ClaudeMark size={300} /><Extrude size={260} color={WHITE} side="#3A3F4D">Claude</Extrude>
      </AbsoluteFill>
    </Stage>
  ),
  // 6 · CLAUDE WROTE EVERY FRAME (code behind)
  () => (
    <Stage>
      <Floor t={1.4} c={LIME} o={0.35} />
      <div style={{ position: "absolute", left: 60, top: -40, fontFamily: M, fontSize: 40, lineHeight: 1.6, color: "rgba(198,255,61,0.2)", whiteSpace: "pre", transform: "perspective(1400px) rotateX(38deg) rotateZ(-6deg)", transformOrigin: "50% 100%" }}>{CODE.concat(CODE).map(([a, b], i) => <div key={i}>{a}{b}</div>)}</div>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}><Extrude size={170} color={WHITE} side="#2A2F3A">CLAUDE WROTE</Extrude><Extrude size={170} color={LIME} side="#3E5A00">EVERY FRAME.</Extrude></AbsoluteFill><Sweep t={0.45} t0={0} />
    </Stage>
  ),
  // 7 · IN CODE.
  () => (
    <Stage>
      <div style={{ position: "absolute", left: 160, top: 160, width: 1000, borderRadius: 24, background: "#0D1018", border: "1px solid rgba(255,255,255,0.12)", padding: "26px 34px", fontFamily: M, fontSize: 30, lineHeight: 1.7, whiteSpace: "pre", boxShadow: `0 0 0 1px ${BLUE}33, 0 40px 100px rgba(0,0,0,0.6)` }}>
        <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>{["#FF5F57", "#FEBC2E", "#28C840"].map((c) => <span key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />)}<span style={{ marginLeft: 16, color: DIM, fontSize: 22 }}>Film.tsx</span></div>
        {CODE.slice(0, 6).map(([a, b], i) => <div key={i}><span style={{ color: "#4A5266" }}>{i + 1}  </span><span style={{ color: BLUE }}>{a}</span><span style={{ color: WHITE }}>{b.replace("LETTERS", "")}</span>{b.includes("LETTERS") ? <span style={{ color: LIME }}>LETTERS</span> : null}</div>)}
      </div>
      <Scan t={0.9} />
      <Energy t={1} d="M1160 420 C 1300 420 1300 700 1460 700" c={BLUE} />
      <Extrude size={280} color={LIME} side="#3E5A00" style={{ position: "absolute", right: 120, bottom: 160, textAlign: "right" }}>IN<br />CODE.</Extrude>
    </Stage>
  ),
  // 8 · THE PROMPT
  () => (
    <Stage>
      <Dust t={4} n={50} c={LIME} />
      <Orbits t={2} x={1640} y={170} r={90} c={LIME} />
      <Big size={110} style={{ position: "absolute", left: 120, top: 110, textAlign: "left" }}>THE PROMPT:</Big>
      <div style={{ position: "absolute", left: 120, top: 280, width: 1680, height: 560, borderRadius: 28, border: "2px solid rgba(255,255,255,0.25)", padding: "48px 56px", boxSizing: "border-box", fontFamily: M, fontSize: 58, lineHeight: 1.55, color: WHITE }}>
        Create a <Hl>15-second</Hl> <Hl>cinematic</Hl> piece with <Hl>kinetic type</Hl>, <Hl c={BLUE}>morphing shapes</Hl>, <Hl c={BLUE}>3D</Hl> and a <Hl>fluid camera</Hl><span style={{ display: "inline-block", width: 6, height: 64, background: LIME, verticalAlign: "middle", marginLeft: 6 }} />
        <div style={{ position: "absolute", right: 40, bottom: 34, width: 90, height: 90, borderRadius: 45, background: LIME, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: glow(LIME, 0.5) }}><svg width={40} height={40} viewBox="0 0 14 14"><path d="M7 12V2M3 6l4-4 4 4" stroke="#05060A" strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
      </div>
    </Stage>
  ),
  // 9 · THE LETTERS (one letter stretching)
  () => (
    <Stage>
      <Ribbons t={5} n={14} c={LIME} c2={BLUE} y={860} amp={60} o={0.5} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <Big size={150} style={{ marginBottom: 200 }}>THE</Big>
        <div style={{ display: "flex", alignItems: "flex-end" }}>
          {"LETTERS".split("").map((c, i) => (
            <div key={i} style={{ position: "relative", display: "inline-block" }}>
              {i === 3 ? [0.5, 0.75, 1].map((m) => <Big key={m} size={230} color={LIME} g={0.2} style={{ position: "absolute", left: 0, bottom: 0, transform: `scaleY(${1 + 0.9 * m})`, transformOrigin: "50% 100%", opacity: m === 1 ? 1 : 0.18 }}>{c}</Big>) : null}
              <Big size={230} color={WHITE} style={{ opacity: i === 3 ? 0 : 1 }}>{c}</Big>
            </div>
          ))}
        </div>
      </AbsoluteFill>
    </Stage>
  ),
  // 10 · STRETCH. (inversion: lime screen)
  () => <Stage bg={LIME} grid={false}><Halftone /><Ribbons t={6} n={10} c="#05060A" c2="#05060A" y={880} amp={70} o={0.35} /><AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>{[0.5, 0.8].map((m) => <Big key={m} size={330} color="#05060A" g={0} style={{ position: "absolute", transform: `scaleX(${1 + 0.4 * m})`, opacity: 0.12 }}>STRETCH.</Big>)}<Big size={330} color="#05060A" g={0} style={{ transform: "scaleX(1.25)" }}>STRETCH.</Big></AbsoluteFill></Stage>,
  // 11 · 3D morphing shape
  () => {
    const pts: [number, number, number][] = [];
    const phi = (1 + Math.sqrt(5)) / 2;
    [[-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0], [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi], [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]].forEach((p) => pts.push(p as [number, number, number]));
    const ry = 0.7, rx = 0.4;
    const P = pts.map(([x, y, z]) => { const x1 = x * Math.cos(ry) + z * Math.sin(ry), z1 = -x * Math.sin(ry) + z * Math.cos(ry); const y1 = y * Math.cos(rx) - z1 * Math.sin(rx); return [640 + x1 * 190, 540 + y1 * 190]; });
    const E: [number, number][] = []; pts.forEach((a, i) => pts.forEach((b, j) => { if (j > i && Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 2.1) E.push([i, j]); }));
    return (
      <Stage>
        <Floor t={2} o={0.4} horizon={700} />
        <Torus t={1.2} x={1330} y={470} r={150} />
        <Orbits t={4} x={640} y={540} r={300} c={LIME} tilt={0.25} />
        <Energy t={2} d="M850 540 C 980 480 1060 470 1120 470" />
        <Cap>morphing <Hl c={BLUE}>shapes</Hl>, <Hl c={BLUE}>3D</Hl></Cap>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, filter: `drop-shadow(0 0 12px ${BLUE})` }}>
          {E.map(([i, j], k) => <line key={k} x1={P[i][0]} y1={P[i][1]} x2={P[j][0]} y2={P[j][1]} stroke={k % 5 ? BLUE : LIME} strokeWidth={4} />)}
          {P.map(([x, y], k) => <circle key={k} cx={x} cy={y} r={9} fill={LIME} />)}
        </svg>
        <Big size={150} color={LIME} style={{ position: "absolute", right: 140, bottom: 140 }}>3D</Big>
      </Stage>
    );
  },
  // 12 · CAMERA (viewfinder)
  () => (
    <Stage>
      <Tunnel t={0.6} />
      <Dust t={6} n={60} speed={3} />
      <Cap>that <Hl>seamless</Hl> camera move</Cap>
      <div style={{ position: "absolute", left: 330, top: 250, width: 1260, height: 600, border: `4px solid ${LIME}`, borderRadius: 30, transform: "perspective(1600px) rotateY(-18deg) rotateX(6deg)", boxShadow: glow(LIME, 0.5), display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Big size={260} style={{ transform: "skewX(-6deg)" }}>CAMERA</Big>
        {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b], i) => <div key={i} style={{ position: "absolute", left: a ? undefined : 30, right: a ? 30 : undefined, top: b ? undefined : 30, bottom: b ? 30 : undefined, width: 60, height: 60, borderLeft: a ? undefined : `6px solid ${WHITE}`, borderRight: a ? `6px solid ${WHITE}` : undefined, borderTop: b ? undefined : `6px solid ${WHITE}`, borderBottom: b ? `6px solid ${WHITE}` : undefined }} />)}
      </div>
    </Stage>
  ),
  // 13 · AND THAT TRANSITION?
  () => <Stage><Cap>and that <Hl>transition</Hl>?</Cap><AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}><Big size={150}>AND THAT</Big><Big size={230} color={LIME}>TRANSITION?</Big></AbsoluteFill>{[0, 1, 2, 3, 4, 5, 6].map((i) => <div key={i} style={{ position: "absolute", left: 1000 + i * 120, top: 0, width: 70 + i * 6, height: 1080, background: i % 2 ? LIME : BLUE, clipPath: "polygon(40% 0, 100% 0, 60% 100%, 0 100%)", opacity: 0.85 - i * 0.05, mixBlendMode: "screen" }} />)}<Sweep t={0.5} t0={0} /></Stage>,
  // 14 · HELL YES.
  () => <Stage><Rays t={7} c={LIME} n={48} len={1100} /><Shock t={0.3} t0={0} /><Dust t={7} n={120} c={LIME} speed={2} /><AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}><Extrude size={290} color={WHITE} side="#2A2F3A">HELL</Extrude><Extrude size={290} color={LIME} side="#3E5A00">YES.</Extrude></AbsoluteFill></Stage>,
  // 15 · OLD WORKFLOW stack
  () => (
    <Stage>
      <Big size={110} style={{ position: "absolute", left: 0, right: 0, top: 90 }}>OLD <span style={{ color: "#FF3B5C" }}>WORKFLOW</span></Big>
      <div style={{ position: "absolute", left: 460, top: 300, display: "grid", gap: 18 }}>
        {["RENDER", "GRAPH EDITOR", "KEYFRAMES", "LAYERS", "AFTER EFFECTS"].map((w) => <div key={w} style={{ width: 760, padding: "18px 30px", borderRadius: 14, border: "3px solid #FF3B5C", background: "rgba(255,59,92,0.1)", fontFamily: T, fontWeight: 800, fontSize: 52, color: "#FF8098" }}>{w}</div>)}
      </div>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <circle cx={1500} cy={740} r={150} fill="none" stroke="rgba(255,59,92,0.3)" strokeWidth={4} />
        {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <line key={i} x1={1500 + Math.cos(a) * 130} y1={740 + Math.sin(a) * 130} x2={1500 + Math.cos(a) * 148} y2={740 + Math.sin(a) * 148} stroke={PINK} strokeWidth={4} />; })}
        <path d="M1500 590 A150 150 0 1 1 1371 817" fill="none" stroke={PINK} strokeWidth={10} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 10px ${PINK})` }} />
        <line x1={1500} y1={740} x2={1430} y2={660} stroke={WHITE} strokeWidth={6} strokeLinecap="round" /><line x1={1500} y1={740} x2={1500} y2={630} stroke={WHITE} strokeWidth={4} strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", left: 1290, top: 300, fontFamily: T, fontWeight: 800, fontSize: 170, color: PINK, textShadow: glow(PINK, 0.6) }}>16H</div>
      <Scan t={2} c={PINK} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}><line x1={420} y1={940} x2={1260} y2={290} stroke={WHITE} strokeWidth={10} strokeLinecap="round" style={{ filter: "drop-shadow(0 0 10px #fff)" }} /></svg>
    </Stage>
  ),
  // 16 · NEW WORKFLOW
  () => (
    <Stage>
      <Floor t={3} c={LIME} o={0.3} />
      <Energy t={1.3} d="M330 660 L1590 660" />
      <Dust t={8} n={60} c={LIME} />
      <Big size={110} style={{ position: "absolute", left: 0, right: 0, top: 160 }}>NEW <span style={{ color: LIME }}>WORKFLOW</span></Big>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 30, top: 120 }}>
        <Pill on><ClaudeMark size={56} />PROMPT</Pill><span style={{ color: LIME, fontSize: 70, fontFamily: T, fontWeight: 800 }}>→</span><Pill on>PREVIEW</Pill><span style={{ color: LIME, fontSize: 70, fontFamily: T, fontWeight: 800 }}>→</span><Pill on c={BLUE}>RENDER</Pill>
      </AbsoluteFill>
    </Stage>
  ),
  // 17 · ONE CONVERSATION.
  () => <Stage>{([["make it more cinematic", 160, 140, 0.9], ["stretch the letters", 1260, 220, 0.75], ["add a 3D shape", 220, 820, 0.7], ["now render in 4K", 1240, 840, 0.85], ["perfect.", 860, 120, 0.5]] as [string, number, number, number][]).map(([txt, x, y, o], i) => <div key={i} style={{ position: "absolute", left: x, top: y, padding: "18px 28px", borderRadius: 24, background: i % 2 ? "rgba(47,123,255,0.18)" : "rgba(198,255,61,0.14)", border: `1px solid ${i % 2 ? BLUE : LIME}66`, fontFamily: F, fontWeight: 600, fontSize: 34, color: WHITE, opacity: o, filter: `blur(${(1 - o) * 6}px)` }}>{txt}</div>)}<Streak x1={200} y1={200} x2={1700} y2={880} c={BLUE} /><AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}><Big size={240}>ONE</Big><Big size={240} color={LIME}>CONVERSATION.</Big></AbsoluteFill></Stage>,
  // 18 · CTA (approved comment format, on dark)
  () => (
    <Stage>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <Orbits t={5} x={960} y={330} r={170} c={LIME} tilt={0.3} />
        <Rays t={9} x={960} y={330} c="#D97757" n={30} len={300} />
        <ClaudeMark size={160} />
        <div style={{ marginTop: 50, textAlign: "center", fontFamily: F, fontWeight: 500, fontSize: 96, lineHeight: 1.12, letterSpacing: "-0.015em", color: WHITE }}>
          Comment <span style={{ fontWeight: 800, color: LIME, textShadow: glow(LIME, 0.4) }}>"CLAUDE"</span> to get<br />the exact prompt
        </div>
      </AbsoluteFill>
    </Stage>
  ),
];

export const ClaudeMadeLooks: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: "#000" }}>{shots[Math.min(f, shots.length - 1)]()}</AbsoluteFill>;
};
