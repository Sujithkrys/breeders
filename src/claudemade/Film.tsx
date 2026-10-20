// ClaudeMade: the screen animation the user films on their own monitor ("Claude made this. No After Effects.").
// 16:9, 42 s, black + acid lime + Breeders blue, heavy Inter Tight; every look frame from Looks.tsx animated, with the
// motion layers in fx.tsx. SCENES are timed to the script's natural read and get retimed to the recorded voiceover.
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ease, ramp } from "../utils";
import { BLUE, Dust, Energy, Extrude, Floor, Glitch, Halftone, hash, LIME, Orbits, PINK, Rays, Ribbons, Scan, Shatter, Shock, Sweep, Torus, Tunnel, WHITE } from "./fx";

export const SCENES = [0, 2.0, 4.0, 6.2, 9.0, 11.2, 13.2, 14.4, 20.4, 21.6, 22.6, 24.0, 25.2, 26.8, 28.0, 32.5, 35.0, 38.5];
export const LEN = 42;
export const CLAUDE_MADE = { fps: 30, width: 1920, height: 1080, seconds: LEN };
export const HAS_MIX = true;
const W = 1920, H = 1080, DIM = "rgba(244,246,250,0.45)";
const T = "'Inter Tight', Inter, sans-serif", F = "Figtree, Inter, sans-serif", M = "'Geist Mono', monospace";
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const eo = (t: number, a: number, b: number) => ramp(t, [a, b], [0, 1], ease.out);
const eb = (t: number, a: number, b: number) => ramp(t, [a, b], [0, 1], ease.outBack);
const glow = (c: string, s = 1) => `0 0 ${18 * s}px ${c}AA, 0 0 ${60 * s}px ${c}55`;

// ---------- pieces ----------
const Stage: React.FC<{ children: React.ReactNode; bg?: string; grid?: boolean; t: number }> = ({ children, bg = "#05060A", grid = true, t }) => (
  <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
    {grid ? <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)", backgroundSize: "80px 80px", backgroundPosition: `${t * 8}px ${t * 4}px` }} /> : null}
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 70% 60% at 50% 50%, transparent 40%, rgba(0,0,0,0.7) 100%)" }} />
    {children}
    <div style={{ position: "absolute", left: 40, bottom: 34, fontFamily: M, fontSize: 18, color: "rgba(255,255,255,0.3)" }}>claude · motion · {String(Math.floor(t * 30)).padStart(4, "0")}</div>
    <div style={{ position: "absolute", right: 40, bottom: 34, fontFamily: M, fontSize: 18, color: `rgba(255,59,92,${0.4 + 0.4 * (Math.floor(t * 2) % 2)})` }}>● REC</div>
  </AbsoluteFill>
);
// a heavy word that slams in at `at` (scale down from 1.35 with blur)
const Slam: React.FC<{ t: number; at: number; children: React.ReactNode; size?: number; color?: string; side?: string; style?: React.CSSProperties; dur?: number }> = ({ t, at, children, size = 240, color = WHITE, side, style, dur = 0.28 }) => {
  const k = eo(t, at, at + dur);
  const inner = side ? <Extrude size={size} color={color} side={side}>{children}</Extrude> : <div style={{ fontFamily: T, fontWeight: 800, fontSize: size, letterSpacing: "-0.045em", lineHeight: 0.92, color, textShadow: glow(color, 0.6), textAlign: "center" }}>{children}</div>;
  return <div style={{ opacity: clamp(k * 3), transform: `scale(${lerp(1.35, 1, k)})`, filter: k < 0.98 ? `blur(${(1 - k) * 14}px)` : undefined, ...style }}>{inner}</div>;
};
// the small caption line at the top, words appearing as spoken
const Cap: React.FC<{ t: number; words: [string, number, boolean?][] }> = ({ t, words }) => (
  <div style={{ position: "absolute", left: 80, top: 70, fontFamily: F, fontWeight: 600, fontSize: 40, color: WHITE, display: "flex", gap: 12 }}>
    {words.map(([w, at, hl], i) => <span key={i} style={{ opacity: eo(t, at, at + 0.12), background: hl ? LIME : undefined, color: hl ? "#05060A" : WHITE, padding: hl ? "0 10px" : undefined, borderRadius: 6 }}>{w}</span>)}
  </div>
);
const ClaudeMark: React.FC<{ size: number; rot?: number }> = ({ size, rot = 0 }) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100" style={{ filter: "drop-shadow(0 0 30px #D9775788)", transform: `rotate(${rot}deg)` }}>
    {Array.from({ length: 11 }, (_, i) => {
      const a = (i / 11) * Math.PI * 2 + 0.2, len = 44 + (i % 3) * 3, w = 10 - (i % 2) * 1.5, x = Math.cos(a), y = Math.sin(a), nx = -y, ny = x;
      return <path key={i} d={`M${nx * w * 0.5} ${ny * w * 0.5} L${x * len + nx * 1.6} ${y * len + ny * 1.6} L${x * len - nx * 1.6} ${y * len - ny * 1.6} L${-nx * w * 0.5} ${-ny * w * 0.5}Z`} fill="#D97757" />;
    })}
    <circle r={11} fill="#D97757" />
  </svg>
);
const CODE: [string, string][] = [["const", " Stretch = ({ t }) => {"], ["  const", " k = spring({ t, damping: 12 });"], ["  return", " <Word scaleY={1 + 2.4 * k}>"], ["", "    LETTERS"], ["", "  </Word>;"], ["", "};"], ["export const", " Camera = dolly({ from: 0.6, to: 1.4 });"], ["export const", " Morph = icosa.to(torus, { ease: 'expo' });"]];
const Ico: React.FC<{ t: number; x: number; y: number; r: number }> = ({ t, x, y, r }) => {
  const phi = (1 + Math.sqrt(5)) / 2;
  const pts: number[][] = [[-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0], [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi], [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]];
  const ry = t * 0.9, rx = 0.4 + Math.sin(t * 0.7) * 0.2;
  const P = pts.map(([a, b, c]) => { const x1 = a * Math.cos(ry) + c * Math.sin(ry), z1 = -a * Math.sin(ry) + c * Math.cos(ry); return [x + x1 * r, y + (b * Math.cos(rx) - z1 * Math.sin(rx)) * r]; });
  const E: [number, number][] = []; pts.forEach((a, i) => pts.forEach((b, j) => { if (j > i && Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 2.1) E.push([i, j]); }));
  return <svg width={W} height={H} style={{ position: "absolute", inset: 0, filter: `drop-shadow(0 0 12px ${BLUE})` }}>{E.map(([i, j], k) => <line key={k} x1={P[i][0]} y1={P[i][1]} x2={P[j][0]} y2={P[j][1]} stroke={k % 5 ? BLUE : LIME} strokeWidth={4} />)}{P.map(([a, b], k) => <circle key={k} cx={a} cy={b} r={9} fill={LIME} />)}</svg>;
};

// ---------- the scenes ----------
type Scene = (t: number, t0: number) => React.ReactNode;
const scenes: Scene[] = [
  // You are not ready for this.
  (t, t0) => {
    const k = eo(t, t0, t0 + 0.8);
    return (
      <Stage t={t}>
        <Floor t={t} /><Dust t={t} />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}><line x1={300} y1={900} x2={lerp(300, 1500, k)} y2={lerp(900, 330, k)} stroke={LIME} strokeWidth={6} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 10px ${LIME})` }} /><circle cx={lerp(300, 1500, k)} cy={lerp(900, 330, k)} r={12} fill={LIME} /></svg>
        <Shock t={t} t0={t0 + 1.0} y={560} />
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontFamily: F, fontWeight: 600, fontSize: 52, color: WHITE, marginBottom: 20, display: "flex", gap: 12 }}>
            {[["you", 0.1], ["are", 0.3], ["not", 0.55]].map(([w, a], i) => <span key={i} style={{ opacity: eo(t, t0 + (a as number), t0 + (a as number) + 0.12), background: i === 2 ? LIME : undefined, color: i === 2 ? "#05060A" : WHITE, padding: i === 2 ? "0 10px" : undefined, borderRadius: 6 }}>{w}</span>)}
          </div>
          <Slam t={t} at={t0 + 0.95} size={300} color={LIME} side="#3E5A00">READY.</Slam>
        </AbsoluteFill>
        <Sweep t={t} t0={t0 + 1.1} />
      </Stage>
    );
  },
  // I made these motion graphics…
  (t, t0) => {
    const a = eo(t, t0 + 0.6, t0 + 1.0), b = eo(t, t0 + 1.0, t0 + 1.4), c = eo(t, t0 + 0.3, t0 + 1.6);
    return (
      <Stage t={t}>
        <Ribbons t={t} /><Dust t={t} n={60} />
        <Cap t={t} words={[["I", t0], ["made", t0 + 0.15], ["these", t0 + 0.35], ["motion", t0 + 0.6, true], ["graphics", t0 + 1.0]]} />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}><path d="M180 760 C 600 760 700 300 1200 300 S 1700 520 1760 520" pathLength={1} strokeDasharray={`${c} 1`} stroke={BLUE} strokeWidth={4} fill="none" style={{ filter: `drop-shadow(0 0 8px ${BLUE})` }} /></svg>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <div style={{ transform: `translateX(${(1 - a) * -300}px)`, opacity: a }}><Extrude size={230} color={WHITE} side="#2A2F3A">MOTION</Extrude></div>
          <div style={{ transform: `translateX(${(1 - b) * 300}px)`, opacity: b }}><Extrude size={230} color={LIME} side="#3E5A00">GRAPHICS</Extrude></div>
        </AbsoluteFill>
      </Stage>
    );
  },
  // …without opening After Effects.
  (t, t0) => {
    const ic = eb(t, t0 + 0.1, t0 + 0.5), x1 = eo(t, t0 + 1.2, t0 + 1.4), x2 = eo(t, t0 + 1.35, t0 + 1.55), sh = clamp((t - t0 - 1.7) / 0.6);
    return (
      <Stage t={t}>
        <Cap t={t} words={[["without", t0], ["even", t0 + 0.25], ["opening", t0 + 0.45], ["After Effects", t0 + 0.95, true]]} />
        <Shock t={t} t0={t0 + 1.7} c={PINK} />
        {sh > 0 ? <Shatter u={sh} x={960} y={540} size={420} c="#1A1A7A" /> : null}
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: sh > 0 ? 0 : 1 }}>
          <div style={{ position: "relative", width: 420, height: 420, transform: `scale(${ic}) rotate(${(1 - ic) * -20}deg)` }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: 90, background: "#00005B", boxShadow: "inset 0 0 0 6px #9999FF, 0 0 80px rgba(153,153,255,0.35)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: T, fontWeight: 700, fontSize: 210, color: "#9999FF" }}>Ae</div>
            <svg width={560} height={560} viewBox="0 0 100 100" style={{ position: "absolute", left: -70, top: -70 }}>
              <line x1={10} y1={10} x2={10 + 80 * x1} y2={10 + 80 * x1} stroke={PINK} strokeWidth={7} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 10px ${PINK})` }} />
              {x2 > 0 ? <line x1={90} y1={10} x2={90 - 80 * x2} y2={10 + 80 * x2} stroke={PINK} strokeWidth={7} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 10px ${PINK})` }} /> : null}
            </svg>
          </div>
        </AbsoluteFill>
      </Stage>
    );
  },
  // No templates. No plugins. No timeline.
  (t, t0) => (
    <Stage t={t}>
      <Scan t={t} c={PINK} />
      {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{ position: "absolute", left: 0, right: 0, top: 120 + i * 160, height: 2, background: `linear-gradient(90deg, transparent, ${i % 2 ? PINK : LIME}, transparent)`, opacity: 0.35, transform: `translateX(${Math.sin(t * 2 + i) * 300}px)` }} />)}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 10 }}>
        {["TEMPLATES.", "PLUGINS.", "TIMELINE."].map((w, i) => {
          const at = t0 + i * 0.9, a = eo(t, at, at + 0.2), s = eo(t, at + 0.45, at + 0.65), cur = t < at + 0.9 || i === 2;
          return (
            <div key={w} style={{ display: "flex", alignItems: "baseline", gap: 30, opacity: a * (cur ? 1 : 0.4), transform: `translateY(${(1 - a) * 40}px)` }}>
              <div style={{ fontFamily: T, fontWeight: 800, fontSize: 150, letterSpacing: "-0.045em", color: LIME, textShadow: glow(LIME, 0.4) }}>NO</div>
              <div style={{ position: "relative" }}>
                {i === 2 && s > 0.5 ? <Glitch size={150} amt={6 + 10 * Math.abs(Math.sin(t * 30))}>{w}</Glitch> : <div style={{ fontFamily: T, fontWeight: 800, fontSize: 150, letterSpacing: "-0.045em", color: WHITE }}>{w}</div>}
                <div style={{ position: "absolute", left: -10, top: "50%", height: 12, width: `calc(${s * 100}% + 20px)`, background: PINK, boxShadow: `0 0 16px ${PINK}` }} />
              </div>
            </div>
          );
        })}
      </AbsoluteFill>
    </Stage>
  ),
  // I just told Claude what I wanted —
  (t, t0) => {
    const m = eb(t, t0 + 0.6, t0 + 1.0), w = eo(t, t0 + 0.9, t0 + 1.3);
    return (
      <Stage t={t}>
        <Rays t={t} x={680} y={540} c="#D97757" /><Orbits t={t} x={680} y={540} r={220} /><Dust t={t} n={70} c="#FFC4A8" />
        <Cap t={t} words={[["I", t0], ["just", t0 + 0.15], ["told", t0 + 0.35, true], ["Claude", t0 + 0.6], ["what", t0 + 1.0], ["I", t0 + 1.15], ["wanted", t0 + 1.3]]} />
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 60 }}>
          <div style={{ transform: `scale(${m})` }}><ClaudeMark size={300} rot={t * 20} /></div>
          <div style={{ opacity: w, transform: `translateX(${(1 - w) * 80}px)` }}><Extrude size={260} color={WHITE} side="#3A3F4D">Claude</Extrude></div>
        </AbsoluteFill>
      </Stage>
    );
  },
  // and Claude wrote every frame.
  (t, t0) => (
    <Stage t={t}>
      <Floor t={t} c={LIME} o={0.35} />
      <div style={{ position: "absolute", left: 60, top: -40 - ((t - t0) * 90) % 480, fontFamily: M, fontSize: 40, lineHeight: 1.6, color: "rgba(198,255,61,0.2)", whiteSpace: "pre", transform: "perspective(1400px) rotateX(38deg) rotateZ(-6deg)", transformOrigin: "50% 100%" }}>{CODE.concat(CODE, CODE).map(([a, b], i) => <div key={i}>{a}{b}</div>)}</div>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <Slam t={t} at={t0 + 0.4} size={170} side="#2A2F3A">CLAUDE WROTE</Slam>
        <Slam t={t} at={t0 + 1.0} size={170} color={LIME} side="#3E5A00">EVERY FRAME.</Slam>
      </AbsoluteFill>
      <Sweep t={t} t0={t0 + 1.2} />
    </Stage>
  ),
  // In code.
  (t, t0) => (
    <Stage t={t}>
      <Scan t={t} />
      <div style={{ position: "absolute", left: 160, top: 160, width: 1000, borderRadius: 24, background: "#0D1018", border: "1px solid rgba(255,255,255,0.12)", padding: "26px 34px", fontFamily: M, fontSize: 30, lineHeight: 1.7, whiteSpace: "pre", boxShadow: `0 0 0 1px ${BLUE}33, 0 40px 100px rgba(0,0,0,0.6)`, transform: `translateY(${(1 - eo(t, t0, t0 + 0.3)) * 60}px)` }}>
        <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>{["#FF5F57", "#FEBC2E", "#28C840"].map((c) => <span key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />)}<span style={{ marginLeft: 16, color: DIM, fontSize: 22 }}>Film.tsx</span></div>
        {CODE.slice(0, 6).map(([a, b], i) => <div key={i} style={{ opacity: eo(t, t0 + 0.1 + i * 0.08, t0 + 0.2 + i * 0.08) }}><span style={{ color: "#4A5266" }}>{i + 1}  </span><span style={{ color: BLUE }}>{a}</span><span style={{ color: WHITE }}>{b.replace("LETTERS", "")}</span>{b.includes("LETTERS") ? <span style={{ color: LIME }}>LETTERS</span> : null}</div>)}
      </div>
      <Energy t={t} d="M1160 420 C 1300 420 1300 700 1460 700" c={BLUE} />
      <div style={{ position: "absolute", right: 120, bottom: 160 }}><Slam t={t} at={t0 + 0.45} size={280} color={LIME} side="#3E5A00" style={{ textAlign: "right" }}>IN<br />CODE.</Slam></div>
    </Stage>
  ),
  // My prompt: a 15-second cinematic piece — kinetic type, morphing shapes, 3D, fluid camera.
  (t, t0) => {
    const parts: [string, string | null][] = [["Create a ", null], ["15-second", LIME], [" ", null], ["cinematic", LIME], [" piece with ", null], ["kinetic type", LIME], [", ", null], ["morphing shapes", BLUE], [", ", null], ["3D", BLUE], [" and a ", null], ["fluid camera", LIME]];
    const total = parts.reduce((a, [s]) => a + s.length, 0);
    let left = Math.floor(ramp(t, [t0 + 0.5, t0 + 5.4], [0, total], ease.linear));
    return (
      <Stage t={t}>
        <Dust t={t} n={50} c={LIME} /><Orbits t={t} x={1640} y={170} r={90} c={LIME} />
        <div style={{ position: "absolute", left: 120, top: 110 }}><Slam t={t} at={t0} size={110}>THE PROMPT:</Slam></div>
        <div style={{ position: "absolute", left: 120, top: 280, width: 1680, height: 560, borderRadius: 28, border: "2px solid rgba(255,255,255,0.25)", padding: "48px 56px", boxSizing: "border-box", fontFamily: M, fontSize: 58, lineHeight: 1.55, color: WHITE }}>
          {parts.map(([s, c], i) => { const show = s.slice(0, Math.max(0, left)); left -= s.length; return c ? <span key={i} style={{ background: show.length === s.length ? c : "transparent", color: show.length === s.length ? "#05060A" : WHITE, padding: "0 6px", borderRadius: 6 }}>{show}</span> : <span key={i}>{show}</span>; })}
          <span style={{ display: "inline-block", width: 6, height: 64, background: LIME, verticalAlign: "middle", marginLeft: 6, opacity: Math.floor(t * 3) % 2 ? 1 : 0.2 }} />
          <div style={{ position: "absolute", right: 40, bottom: 34, width: 90, height: 90, borderRadius: 45, background: LIME, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: glow(LIME, 0.5), transform: `scale(${1 + 0.15 * Math.max(0, 1 - Math.abs(t - t0 - 5.7) / 0.1)})` }}><svg width={40} height={40} viewBox="0 0 14 14"><path d="M7 12V2M3 6l4-4 4 4" stroke="#05060A" strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
        </div>
      </Stage>
    );
  },
  // Look at the letters…
  (t, t0) => {
    const st = eo(t, t0 + 0.5, t0 + 1.1);
    return (
      <Stage t={t}>
        <Ribbons t={t} n={14} c={LIME} c2={BLUE} y={860} amp={60} o={0.5} />
        <Cap t={t} words={[["look", t0], ["at", t0 + 0.2], ["the", t0 + 0.3], ["letters", t0 + 0.45, true]]} />
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontFamily: T, fontWeight: 800, fontSize: 150, letterSpacing: "-0.045em", color: WHITE, marginBottom: 200, opacity: eo(t, t0, t0 + 0.2) }}>THE</div>
          <div style={{ display: "flex", alignItems: "flex-end" }}>
            {"LETTERS".split("").map((c, i) => (
              <div key={i} style={{ position: "relative", display: "inline-block", opacity: eo(t, t0 + 0.1 + i * 0.04, t0 + 0.25 + i * 0.04) }}>
                {i === 3 ? [0.5, 0.75, 1].map((m) => <div key={m} style={{ position: "absolute", left: 0, bottom: 0, fontFamily: T, fontWeight: 800, fontSize: 230, letterSpacing: "-0.045em", lineHeight: 0.92, color: LIME, textShadow: glow(LIME, 0.3), transform: `scaleY(${1 + 0.9 * m * st})`, transformOrigin: "50% 100%", opacity: m === 1 ? 1 : 0.18 }}>{c}</div>) : null}
                <div style={{ fontFamily: T, fontWeight: 800, fontSize: 230, letterSpacing: "-0.045em", lineHeight: 0.92, color: WHITE, textShadow: glow(WHITE, 0.4), opacity: i === 3 ? 0 : 1 }}>{c}</div>
              </div>
            ))}
          </div>
        </AbsoluteFill>
      </Stage>
    );
  },
  // stretch.
  (t, t0) => {
    const k = ramp(t, [t0, t0 + 0.5], [0, 1], ease.outBack);
    return (
      <Stage t={t} bg={LIME} grid={false}>
        <Halftone /><Ribbons t={t} n={10} c="#05060A" c2="#05060A" y={880} amp={70} o={0.35} />
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          {[0.5, 0.8].map((m) => <div key={m} style={{ position: "absolute", fontFamily: T, fontWeight: 800, fontSize: 330, letterSpacing: "-0.045em", color: "#05060A", transform: `scaleX(${lerp(0.5, 1 + 0.4 * m, k)})`, opacity: 0.12 }}>STRETCH.</div>)}
          <div style={{ fontFamily: T, fontWeight: 800, fontSize: 330, letterSpacing: "-0.045em", color: "#05060A", transform: `scaleX(${lerp(0.4, 1.25, k)}) scaleY(${lerp(1.4, 1, k)})` }}>STRETCH.</div>
        </AbsoluteFill>
      </Stage>
    );
  },
  // Watch that shape morph.
  (t, t0) => {
    const mo = eo(t, t0 + 0.5, t0 + 1.1);
    return (
      <Stage t={t}>
        <Floor t={t} o={0.4} horizon={700} />
        <Cap t={t} words={[["watch", t0], ["that", t0 + 0.2], ["shape", t0 + 0.4, true], ["morph", t0 + 0.7, true]]} />
        <div style={{ position: "absolute", inset: 0, opacity: 1 - mo, transform: `scale(${1 - 0.3 * mo})` }}><Ico t={t} x={960} y={540} r={190} /></div>
        <div style={{ position: "absolute", inset: 0, opacity: mo, transform: `scale(${0.7 + 0.3 * mo})`, transformOrigin: "960px 540px" }}><Torus t={t} x={960} y={540} r={230} /></div>
        <Orbits t={t} x={960} y={540} r={330} c={LIME} tilt={0.25} />
        <div style={{ position: "absolute", right: 140, bottom: 140 }}><Slam t={t} at={t0 + 0.8} size={150} color={LIME} side="#3E5A00">3D</Slam></div>
      </Stage>
    );
  },
  // That camera move.
  (t, t0) => {
    const k = eo(t, t0, t0 + 1.2);
    return (
      <Stage t={t}>
        <Tunnel t={t * 1.4} /><Dust t={t} n={60} speed={3} />
        <Cap t={t} words={[["that", t0], ["camera", t0 + 0.2, true], ["move", t0 + 0.55]]} />
        <div style={{ position: "absolute", left: 330, top: 250, width: 1260, height: 600, border: `4px solid ${LIME}`, borderRadius: 30, transform: `perspective(1600px) rotateY(${lerp(-38, -12, k)}deg) rotateX(${lerp(14, 4, k)}deg) scale(${lerp(0.8, 1.04, k)})`, boxShadow: glow(LIME, 0.5), display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontFamily: T, fontWeight: 800, fontSize: 260, letterSpacing: "-0.045em", color: WHITE, textShadow: glow(WHITE, 0.4), transform: "skewX(-6deg)" }}>CAMERA</div>
        </div>
      </Stage>
    );
  },
  // And that transition?
  (t, t0) => (
    <Stage t={t}>
      <Cap t={t} words={[["and", t0], ["that", t0 + 0.2], ["transition", t0 + 0.4, true]]} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}><Slam t={t} at={t0 + 0.1} size={150}>AND THAT</Slam><Slam t={t} at={t0 + 0.4} size={230} color={LIME}>TRANSITION?</Slam></AbsoluteFill>
      {[0, 1, 2, 3, 4, 5, 6].map((i) => { const x = lerp(2100, 1000, eo(t, t0 + 0.7 + i * 0.04, t0 + 1.2 + i * 0.04)) + i * 120 + lerp(0, -2200, eo(t, t0 + 1.25, t0 + 1.6)); return <div key={i} style={{ position: "absolute", left: x, top: 0, width: 70 + i * 6, height: 1080, background: i % 2 ? LIME : BLUE, clipPath: "polygon(40% 0, 100% 0, 60% 100%, 0 100%)", opacity: 0.85 - i * 0.05, mixBlendMode: "screen" }} />; })}
    </Stage>
  ),
  // Hell yes.
  (t, t0) => (
    <Stage t={t}>
      <Rays t={t} c={LIME} n={48} len={1100} /><Shock t={t} t0={t0 + 0.5} /><Dust t={t} n={120} c={LIME} speed={2} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}><Slam t={t} at={t0 + 0.05} size={290} side="#2A2F3A">HELL</Slam><Slam t={t} at={t0 + 0.45} size={290} color={LIME} side="#3E5A00">YES.</Slam></AbsoluteFill>
    </Stage>
  ),
  // Old workflow: After Effects, layers, keyframes, graph editor, render — sixteen hours.
  (t, t0) => {
    const items = ["AFTER EFFECTS", "LAYERS", "KEYFRAMES", "GRAPH EDITOR", "RENDER"], at = [0.9, 1.6, 2.2, 2.8, 3.4], hrs = [2, 5, 9, 13, 16];
    const n = at.filter((a) => t >= t0 + a).length, h = n ? hrs[n - 1] : 0, sl = eo(t, t0 + 4.0, t0 + 4.3);
    return (
      <Stage t={t}>
        <Scan t={t} c={PINK} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 90 }}><Slam t={t} at={t0} size={110}>OLD <span style={{ color: PINK }}>WORKFLOW</span></Slam></div>
        <div style={{ position: "absolute", left: 460, bottom: 150, display: "flex", flexDirection: "column-reverse", gap: 18 }}>
          {items.map((w, i) => { const k = eb(t, t0 + at[i], t0 + at[i] + 0.25); return <div key={w} style={{ width: 760, padding: "18px 30px", borderRadius: 14, border: `3px solid ${PINK}`, background: "rgba(255,59,92,0.1)", fontFamily: T, fontWeight: 800, fontSize: 52, color: "#FF8098", opacity: clamp(k * 2), transform: `translateY(${(1 - k) * -60}px)` }}>{w}</div>; })}
        </div>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <circle cx={1500} cy={740} r={150} fill="none" stroke="rgba(255,59,92,0.3)" strokeWidth={4} />
          <circle cx={1500} cy={740} r={150} fill="none" stroke={PINK} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={`${(h / 16) * 0.97} 1`} transform="rotate(-90 1500 740)" style={{ filter: `drop-shadow(0 0 10px ${PINK})` }} />
          <line x1={1500} y1={740} x2={1500 + Math.sin(h * 2.4) * 110} y2={740 - Math.cos(h * 2.4) * 110} stroke={WHITE} strokeWidth={6} strokeLinecap="round" />
          <line x1={420} y1={940} x2={lerp(420, 1260, sl)} y2={lerp(940, 290, sl)} stroke={WHITE} strokeWidth={10} strokeLinecap="round" style={{ filter: "drop-shadow(0 0 10px #fff)" }} />
        </svg>
        <div style={{ position: "absolute", left: 1290, top: 300, fontFamily: T, fontWeight: 800, fontSize: 170, color: PINK, textShadow: glow(PINK, 0.6), fontVariantNumeric: "tabular-nums", transform: `scale(${n ? 1 + 0.1 * clamp(1 - (t - t0 - at[n - 1]) * 5) : 1})` }}>{h}H</div>
      </Stage>
    );
  },
  // New workflow: prompt, preview, render.
  (t, t0) => (
    <Stage t={t}>
      <Floor t={t} c={LIME} o={0.3} /><Energy t={t} d="M330 660 L1590 660" /><Dust t={t} n={60} c={LIME} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 160 }}><Slam t={t} at={t0} size={110}>NEW <span style={{ color: LIME }}>WORKFLOW</span></Slam></div>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 30, top: 120 }}>
        {[["PROMPT", 0.9, LIME], ["PREVIEW", 1.4, LIME], ["RENDER", 1.9, BLUE]].map(([w, a, c], i) => {
          const k = eb(t, t0 + (a as number), t0 + (a as number) + 0.3);
          return (
            <React.Fragment key={w as string}>
              {i ? <span style={{ color: LIME, fontSize: 70, fontFamily: T, fontWeight: 800, opacity: k }}>→</span> : null}
              <span style={{ display: "inline-flex", alignItems: "center", gap: 14, padding: "22px 40px", borderRadius: 18, border: `3px solid ${c}`, background: `${c}1A`, fontFamily: T, fontWeight: 800, fontSize: 64, letterSpacing: "-0.02em", color: c as string, boxShadow: glow(c as string, 0.4), transform: `scale(${k})`, opacity: clamp(k * 2) }}>{i === 0 ? <ClaudeMark size={56} /> : null}{w}</span>
            </React.Fragment>
          );
        })}
      </AbsoluteFill>
    </Stage>
  ),
  // This whole video — first idea to final frame — one conversation.
  (t, t0) => (
    <Stage t={t}>
      {([["make it more cinematic", 160, 140], ["stretch the letters", 1260, 220], ["add a 3D shape", 220, 820], ["now render in 4K", 1240, 840], ["perfect.", 860, 120]] as [string, number, number][]).map(([txt, x, y], i) => {
        const k = eo(t, t0 + 0.2 + i * 0.35, t0 + 0.6 + i * 0.35), z = hash(i + 4);
        return <div key={i} style={{ position: "absolute", left: x, top: y - (t - t0) * 20 * (0.5 + z), padding: "18px 28px", borderRadius: 24, background: i % 2 ? "rgba(47,123,255,0.18)" : "rgba(198,255,61,0.14)", border: `1px solid ${i % 2 ? BLUE : LIME}66`, fontFamily: F, fontWeight: 600, fontSize: 34, color: WHITE, opacity: k * (0.5 + 0.5 * z), transform: `scale(${0.85 + 0.15 * k})`, filter: `blur(${(1 - z) * 4}px)` }}>{txt}</div>;
      })}
      <Cap t={t} words={[["this", t0], ["whole", t0 + 0.2], ["video", t0 + 0.4], ["—", t0 + 0.6], ["first", t0 + 0.8], ["idea", t0 + 1.0], ["to", t0 + 1.2], ["final", t0 + 1.35], ["frame", t0 + 1.55]]} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}><Slam t={t} at={t0 + 2.0} size={240}>ONE</Slam><Slam t={t} at={t0 + 2.3} size={240} color={LIME}>CONVERSATION.</Slam></AbsoluteFill>
    </Stage>
  ),
  // Comment "CLAUDE" and I'll send you the prompt.
  (t, t0) => {
    const k = eo(t, t0 + 0.2, t0 + 0.6), out = ramp(t, [LEN - 0.6, LEN], [0, 1]);
    return (
      <Stage t={t}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: 1 - out }}>
          <Orbits t={t} x={960} y={330} r={170} c={LIME} tilt={0.3} />
          <Rays t={t} x={960} y={330} c="#D97757" n={30} len={300} />
          <div style={{ transform: `scale(${eb(t, t0, t0 + 0.4)})` }}><ClaudeMark size={160} rot={t * 25} /></div>
          <div style={{ marginTop: 50, textAlign: "center", fontFamily: F, fontWeight: 500, fontSize: 96, lineHeight: 1.12, letterSpacing: "-0.015em", color: WHITE, opacity: k, transform: `translateY(${(1 - k) * 24}px)` }}>
            Comment <span style={{ fontWeight: 800, color: LIME, textShadow: glow(LIME, 0.4) }}>"CLAUDE"</span> to get<br />the exact prompt
          </div>
        </AbsoluteFill>
      </Stage>
    );
  },
];

export const ClaudeMade: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  let n = SCENES.length - 1;
  while (n > 0 && t < SCENES[n]) n--;
  const t0 = SCENES[n];
  const u = t - t0;
  const settle = n === 0 ? 1 : 1 + 0.04 * (1 - ease.out(clamp(u / 0.25)));
  const flash = n === 0 ? 0 : Math.max(0, 1 - u / 0.08) * 0.35;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {HAS_MIX ? <Audio src={staticFile("claudemade/mix.wav")} /> : null}
      <AbsoluteFill style={{ transform: `scale(${settle})` }}>{scenes[n](t, t0)}</AbsoluteFill>
      {flash > 0 ? <AbsoluteFill style={{ background: "#fff", opacity: flash }} /> : null}
    </AbsoluteFill>
  );
};
