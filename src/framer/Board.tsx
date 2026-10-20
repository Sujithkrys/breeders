// Shot sheet for the Framer film: four chosen sections of the Tempo site (Hero, Features, Integrations, the phone),
// each shown being made or changed with a real Framer feature — Wireframer, fonts and colour styles, Shaders,
// Appear effects, Grid layout, component variants, scroll effects, Localization, Breakpoints, Publish + Analytics.
// One still per cut-group; captions are added on the sheet (out/Framer-board.png).
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Shader } from "./shader";
import { FramerMark } from "./ui";
import { AppLogo, Bento, FullPage, Hero, HeroMobile, HeroOpt, Hub, MONO, S, SW, T, TempoMark, UI } from "./site";

export const FRAMER_BOARD = { frames: 20, fps: 30, width: 1920, height: 1080 };
export const BOARD_CAPTIONS: [string, string][] = [
  ["0:00", "Framer Wireframer: the prompt types itself"],
  ["0:01", "The hero lands as a wireframe"],
  ["0:02", "Match cut: wireframe → designed hero"],
  ["0:03", "Font picker: the headline font swaps live"],
  ["0:04", "Colour style: accent orange → blue, live"],
  ["0:05", "Shaders: the hero turns into liquid light"],
  ["0:06", "Appear effect on the headline: words rise in"],
  ["0:07", "Hero, finished, full screen"],
  ["0:09", "Features grid: Grid 2 → 3 columns, cards reflow"],
  ["0:10", "Gap slider: the grid breathes"],
  ["0:11", "Component variants: Default / Hover card"],
  ["0:12", "Hover: the card lifts, ring fills"],
  ["0:14", "Integrations: real app logos drop in"],
  ["0:15", "Scroll effect: lines draw into the plan"],
  ["0:17", "Localization: English → Español → 日本語"],
  ["0:19", "Breakpoints: desktop → tablet → phone reflow"],
  ["0:21", "Publish: one click"],
  ["0:22", "tempo.app is live · Analytics climbing"],
  ["0:24", "The whole site, scrolling in columns"],
  ["0:27", "Tempo · Built in Framer → Breeders card"],
];
const W = 1920, H = 1080, BLUE = "#0099FF";

export const Sel: React.FC<{ x: number; y: number; w: number; h: number; label?: string; color?: string }> = ({ x, y, w, h, label, color = BLUE }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, border: `2px solid ${color}` }}>
    {label ? <div style={{ position: "absolute", left: -2, top: -30, padding: "4px 10px", background: color, color: "#fff", fontFamily: UI, fontSize: 15, fontWeight: 600, borderRadius: 5, whiteSpace: "nowrap" }}>{label}</div> : null}
    {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b], j) => <div key={j} style={{ position: "absolute", left: `calc(${a * 100}% - 6px)`, top: `calc(${b * 100}% - 6px)`, width: 10, height: 10, background: "#fff", border: `2px solid ${color}` }} />)}
  </div>
);
export const Pointer: React.FC<{ x: number; y: number; size?: number; hand?: boolean }> = ({ x, y, size = 52, hand }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ position: "absolute", left: x, top: y, filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.35))", zIndex: 30 }}>
    {hand ? <path d="M9 11V4.5a1.5 1.5 0 0 1 3 0V10m0-1.5a1.5 1.5 0 0 1 3 0V11m0-1a1.5 1.5 0 0 1 3 0v4.5c0 3.6-2.4 6.5-6 6.5-2.7 0-4-1.4-5.5-3.5L4 13.8c-.8-1.2.7-2.6 1.8-1.7L9 14z" fill="#fff" stroke="#000" strokeWidth={1.1} strokeLinejoin="round" />
      : <path d="M3 2v18l5-4.6 3.4 7.6 3-1.4-3.3-7.4H18z" fill="#111" stroke="#fff" strokeWidth={1.5} strokeLinejoin="round" />}
  </svg>
);
// a floating Framer panel (white, crisp) placed over the work
export const FPanel: React.FC<{ x: number; y: number; w: number; title: string; children: React.ReactNode; scale?: number }> = ({ x, y, w, title, children, scale = 1.4 }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, transform: `scale(${scale})`, transformOrigin: "0 0", background: "#fff", borderRadius: 14, boxShadow: "0 24px 60px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.06)", padding: 16, fontFamily: UI, fontSize: 13, color: "#1A1A1A", zIndex: 20 }}>
    <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 600, marginBottom: 12 }}><FramerMark size={14} color="#111" />{title}</div>
    {children}
  </div>
);
export const Row: React.FC<{ l: string; v: React.ReactNode; on?: boolean }> = ({ l, v, on }) => (
  <div style={{ display: "flex", alignItems: "center", height: 32 }}><span style={{ width: 80, color: "#888" }}>{l}</span><span style={{ flex: 1, padding: "6px 10px", borderRadius: 6, background: on ? "#E5F4FF" : "#F4F4F4", color: on ? BLUE : "#222", fontWeight: on ? 600 : 400 }}>{v}</span></div>
);
export const Slide: React.FC<{ v: number }> = ({ v }) => (
  <div style={{ position: "relative", height: 4, borderRadius: 2, background: "#EEE", margin: "12px 0" }}><div style={{ width: `${v * 100}%`, height: "100%", borderRadius: 2, background: BLUE }} /><div style={{ position: "absolute", left: `calc(${v * 100}% - 7px)`, top: -5, width: 14, height: 14, borderRadius: 7, background: "#fff", boxShadow: "0 1px 4px rgba(0,0,0,0.4)" }} /></div>
);
// the hero on the canvas (scale 1.333 = full width)
export const HeroAt: React.FC<{ o?: HeroOpt; k?: number; s?: number; x?: number; y?: number }> = ({ o, k, s = W / SW, x = 0, y = 0 }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `scale(${s})`, transformOrigin: "0 0" }}><Hero o={o} k={k} /></div>
);
export const Canvas: React.FC<{ children: React.ReactNode; dark?: boolean }> = ({ children, dark }) => (
  <AbsoluteFill style={{ background: dark ? "#0F0F11" : "#F1F1EF", backgroundImage: `radial-gradient(${dark ? "rgba(255,255,255,0.07)" : "#DADADA"} 1.2px, transparent 1.4px)`, backgroundSize: "26px 26px", overflow: "hidden" }}>{children}</AbsoluteFill>
);

const shots: (() => React.ReactNode)[] = [
  // 1 · Wireframer prompt
  () => (
    <AbsoluteFill style={{ background: "#000", alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "absolute", left: 460, top: 240, width: 1000, height: 600, opacity: 0.5, filter: "blur(70px)" }}><Shader w={1000} h={600} t={1} palette="ember" seed={3} /></div>
      <div style={{ width: 1180, borderRadius: 26, background: "rgba(24,24,26,0.95)", border: "1px solid rgba(255,255,255,0.12)", padding: "30px 36px", fontFamily: UI, color: "#EDEDED", boxShadow: "0 40px 100px rgba(0,0,0,0.6)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, color: BLUE, fontWeight: 600, fontSize: 20 }}><FramerMark size={18} color={BLUE} />Wireframer</div>
        <div style={{ fontSize: 46, letterSpacing: "-0.02em", marginTop: 18 }}>Landing page for an AI calendar app<span style={{ display: "inline-block", width: 3, height: 48, background: BLUE, marginLeft: 4, verticalAlign: "middle" }} /></div>
        <div style={{ display: "flex", gap: 10, marginTop: 24 }}>{["Hero", "Features", "Integrations", "Pricing", "FAQ"].map((c) => <span key={c} style={{ padding: "8px 16px", borderRadius: 999, background: "rgba(255,255,255,0.08)", fontSize: 18, color: "#BBB" }}>{c}</span>)}</div>
      </div>
    </AbsoluteFill>
  ),
  // 2 · wireframe
  () => <Canvas><HeroAt o={{ wire: true }} s={1.2} x={96} y={-40} /><Sel x={96 + 330 * 1.2} y={-40 + 170 * 1.2} w={780 * 1.2} h={330 * 1.2} label="Wireframe · Hero" /></Canvas>,
  // 3 · match cut to the designed hero
  () => (
    <Canvas>
      <div style={{ position: "absolute", left: 0, top: 0, width: W / 2, height: H, overflow: "hidden" }}><HeroAt o={{ wire: true }} s={1.2} x={96} y={-40} /></div>
      <div style={{ position: "absolute", left: W / 2, top: 0, width: W / 2, height: H, overflow: "hidden" }}><HeroAt s={1.2} x={96 - W / 2} y={-40} /></div>
      <div style={{ position: "absolute", left: W / 2 - 2, top: 0, width: 4, height: H, background: BLUE, boxShadow: `0 0 30px ${BLUE}` }} />
    </Canvas>
  ),
  // 4 · font picker
  () => (
    <Canvas>
      <HeroAt o={{ font: "Figtree, sans-serif" }} s={1.9} x={-500} y={-320} />
      <Sel x={-500 + 520 * 1.9} y={-320 + 165 * 1.9} w={400 * 1.9} h={190 * 1.9} label="Text · Headline" />
      <FPanel x={80} y={150} w={300} title="Font">
        {[["Inter Tight", false], ["Figtree", true], ["Geist", false], ["Satoshi", false], ["General Sans", false]].map(([f, on]) => (
          <div key={f as string} style={{ padding: "9px 10px", borderRadius: 8, background: on ? "#E5F4FF" : undefined, color: on ? BLUE : "#222", fontWeight: on ? 600 : 400, fontSize: 15, fontFamily: f === "Figtree" ? "Figtree" : f === "Geist" ? "Geist" : "Inter Tight" }}>{f as string}</div>
        ))}
      </FPanel>
    </Canvas>
  ),
  // 5 · colour style
  () => (
    <Canvas>
      <HeroAt o={{ accent: "#2443FF" }} s={2.2} x={-624} y={-516} />
      <FPanel x={1280} y={160} w={290} title="Color · Accent">
        <div style={{ display: "flex", gap: 8 }}>{["#FF5A1F", "#2443FF", "#14A34A", "#A23CFF", "#111111"].map((c, i) => <span key={c} style={{ width: 40, height: 40, borderRadius: 10, background: c, boxShadow: i === 1 ? `0 0 0 3px #fff, 0 0 0 5px ${BLUE}` : undefined }} />)}</div>
        <Row l="Hex" v="#2443FF" on /><Row l="Used in" v="12 layers" />
      </FPanel>
      <Pointer x={1520} y={290} size={60} />
    </Canvas>
  ),
  // 6 · Shaders
  () => (
    <AbsoluteFill>
      <HeroAt o={{ shader: 4 }} />
      <FPanel x={1340} y={150} w={300} title="Shader · Liquid" scale={1.45}>
        <div style={{ height: 90, borderRadius: 10, overflow: "hidden" }}><Shader w={268} h={90} t={4} palette="ember" seed={2} /></div>
        <div style={{ fontSize: 12, color: "#888", marginTop: 10 }}>Speed</div><Slide v={0.55} />
        <div style={{ fontSize: 12, color: "#888" }}>Distortion</div><Slide v={0.8} />
        <div style={{ fontSize: 12, color: "#888" }}>Grain</div><Slide v={0.3} />
      </FPanel>
    </AbsoluteFill>
  ),
  // 7 · Appear effect on the headline
  () => (
    <AbsoluteFill>
      <HeroAt o={{ shader: 5 }} k={0.55} />
      {[0.25, 0.5].map((g) => <div key={g} style={{ position: "absolute", left: 0, right: 0, top: 240 + g * 120, opacity: 0.18 * (1 - g), textAlign: "center", fontFamily: T, fontWeight: 500, fontSize: 112, letterSpacing: "-0.045em", color: "#fff", lineHeight: 1.05 }}>Plan less.<br />Do more.</div>)}
      <FPanel x={90} y={560} w={300} title="Effect · Appear" scale={1.45}><Row l="Type" v="Slide up" on /><Row l="Opacity" v="0 → 1" /><Row l="Duration" v="0.6s · Spring" on /><Row l="Trigger" v="On load" /></FPanel>
    </AbsoluteFill>
  ),
  // 8 · hero, finished
  () => <AbsoluteFill><HeroAt o={{ shader: 6 }} /></AbsoluteFill>,
  // 9 · grid 2 → 3 columns
  () => (
    <Canvas>
      <div style={{ position: "absolute", left: 0, top: -280, transform: "scale(1.15)", transformOrigin: "0 0" }}><Bento k={0.85} /></div>
      <Sel x={120 * 1.15} y={-280 + 330 * 1.15} w={1200 * 1.15} h={640 * 1.15} label="Grid · Features" />
      <FPanel x={1500} y={130} w={260} title="Layout · Grid"><Row l="Columns" v="2 → 3" on /><Row l="Rows" v="Auto" /><Row l="Gap" v="20" /></FPanel>
    </Canvas>
  ),
  // 10 · gap slider macro
  () => (
    <Canvas>
      <div style={{ position: "absolute", left: -700, top: -1100, transform: "scale(2.2)", transformOrigin: "0 0" }}><Bento /></div>
      <FPanel x={1250} y={620} w={300} title="Gap" scale={1.6}><Slide v={0.62} /><Row l="Value" v="28" on /></FPanel>
      <Pointer x={1620} y={770} size={64} />
    </Canvas>
  ),
  // 11 · component variants
  () => (
    <Canvas>
      <div style={{ position: "absolute", left: 160, top: 120, fontFamily: UI, fontSize: 20, color: "#7B39FF", fontWeight: 600 }}>◇ Feature Card · Variants</div>
      <div style={{ position: "absolute", left: 140, top: 160, width: 1640, height: 760, border: "2px dashed #A27BFF", borderRadius: 20 }} />
      {[["Default", 0], ["Hover", 1]].map(([n, h], i) => (
        <div key={n as string} style={{ position: "absolute", left: 230 + i * 780, top: 260 }}>
          <div style={{ fontFamily: UI, fontSize: 18, color: "#7B39FF", marginBottom: 12 }}>{n as string}</div>
          <div style={{ width: 680, height: 420, borderRadius: 26, background: "#fff", border: "1px solid #E8E8EC", boxShadow: h ? "0 40px 80px rgba(255,90,31,0.25)" : "none", transform: h ? "translateY(-10px)" : undefined, position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", left: 40, top: 40, right: 40, display: "flex", gap: 8, alignItems: "flex-end", height: 180 }}>{[40, 70, 100, 85, 30, 55, 95, 60, 25, 75].map((v, j) => <div key={j} style={{ flex: 1, height: `${v}%`, borderRadius: 7, background: h && (j === 2 || j === 6) ? S.accent : h ? "#FFC7AE" : "#E9E9E6" }} />)}</div>
            <div style={{ position: "absolute", left: 40, bottom: 40, fontFamily: T, fontSize: 34, fontWeight: 500, color: S.ink }}>Focus, defended</div>
          </div>
        </div>
      ))}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}><path d="M910 470 C960 430 1000 430 1030 470" stroke="#7B39FF" strokeWidth={3} fill="none" markerEnd="url(#ar)" /><defs><marker id="ar" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={8} markerHeight={8} orient="auto"><path d="M0 0L10 5L0 10z" fill="#7B39FF" /></marker></defs></svg>
      <div style={{ position: "absolute", left: 880, top: 400, padding: "6px 12px", borderRadius: 8, background: "#7B39FF", color: "#fff", fontFamily: UI, fontSize: 15, fontWeight: 600 }}>While hovering · Spring</div>
    </Canvas>
  ),
  // 12 · hover in preview
  () => (
    <AbsoluteFill style={{ background: S.bg }}>
      <div style={{ position: "absolute", left: -400, top: -760, transform: "scale(1.75)", transformOrigin: "0 0" }}><Bento /></div>
      <Pointer x={760} y={760} size={70} hand />
    </AbsoluteFill>
  ),
  // 13 · integrations: real logos
  () => <AbsoluteFill style={{ background: "#141416" }}><div style={{ position: "absolute", left: 0, top: -40, transform: `scale(${W / SW})`, transformOrigin: "0 0" }}><Hub k={0.55} /></div></AbsoluteFill>,
  // 14 · scroll effect: lines draw
  () => (
    <AbsoluteFill style={{ background: "#141416" }}>
      <div style={{ position: "absolute", left: -560, top: -560, transform: "scale(2.1)", transformOrigin: "0 0" }}><Hub /></div>
      <FPanel x={90} y={620} w={290} title="Effect · Scroll" scale={1.45}><Row l="Draw" v="0% → 100%" on /><Row l="Start" v="Section enters" /><Row l="End" v="Section center" /></FPanel>
    </AbsoluteFill>
  ),
  // 15 · localization
  () => (
    <AbsoluteFill style={{ background: S.bg }}>
      {(["en", "es", "ja"] as const).map((l, i) => (
        <div key={l} style={{ position: "absolute", left: 40 + i * 627, top: 120, width: 600, height: 700, overflow: "hidden", borderRadius: 14, boxShadow: "0 20px 50px rgba(0,0,0,0.1)", background: S.bg }}>
          <div style={{ position: "absolute", left: -362, top: -60, transform: "scale(0.92)", transformOrigin: "0 0" }}><Hero o={{ lang: l }} /></div>
          <div style={{ position: "absolute", left: 16, top: 14, padding: "6px 12px", borderRadius: 8, background: i === 2 ? BLUE : "#fff", color: i === 2 ? "#fff" : "#222", fontFamily: UI, fontSize: 16, fontWeight: 600, boxShadow: "0 2px 6px rgba(0,0,0,0.1)" }}>{["English", "Español", "日本語"][i]}</div>
        </div>
      ))}
      <div style={{ position: "absolute", left: 40, top: 880, fontFamily: MONO, fontSize: 24, color: S.sub }}>Localization · 3 locales · auto-translated</div>
    </AbsoluteFill>
  ),
  // 16 · breakpoints
  () => (
    <Canvas>
      <div style={{ position: "absolute", left: 80, top: 120 }}><div style={{ fontFamily: MONO, fontSize: 18, color: "#888", marginBottom: 12 }}>Desktop · 1440</div><div style={{ width: 1000, height: 736, overflow: "hidden", borderRadius: 8, boxShadow: "0 20px 50px rgba(0,0,0,0.12)" }}><div style={{ transform: `scale(${1000 / SW})`, transformOrigin: "0 0" }}><Hero /></div></div></div>
      <div style={{ position: "absolute", left: 1140, top: 120 }}><div style={{ fontFamily: MONO, fontSize: 18, color: "#888", marginBottom: 12 }}>Tablet · 810</div><div style={{ width: 400, height: 736, overflow: "hidden", borderRadius: 8, boxShadow: "0 20px 50px rgba(0,0,0,0.12)", background: S.bg }}><HeroMobile w={400} /></div></div>
      <div style={{ position: "absolute", left: 1600, top: 160 }}><div style={{ fontFamily: MONO, fontSize: 18, color: "#888", marginBottom: 12 }}>Phone · 390</div><div style={{ width: 250, borderRadius: 30, overflow: "hidden", border: "7px solid #111", boxShadow: "0 20px 50px rgba(0,0,0,0.2)" }}><HeroMobile w={250} /></div></div>
    </Canvas>
  ),
  // 17 · publish
  () => (
    <AbsoluteFill style={{ background: "#fff" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 380, display: "flex", justifyContent: "center", gap: 24, fontFamily: UI }}>
        <span style={{ padding: "26px 44px", borderRadius: 22, background: "#F0F0F0", fontSize: 54, color: "#222" }}>Preview</span>
        <span style={{ padding: "26px 60px", borderRadius: 22, background: BLUE, fontSize: 54, color: "#fff", fontWeight: 600, boxShadow: `0 0 80px ${BLUE}88`, transform: "scale(0.96)" }}>Publish</span>
      </div>
      <Pointer x={1180} y={470} size={110} />
    </AbsoluteFill>
  ),
  // 18 · live + analytics
  () => (
    <AbsoluteFill style={{ background: "#F1F1EF" }}>
      <div style={{ position: "absolute", left: 80, top: 100, width: 1100, borderRadius: 16, overflow: "hidden", boxShadow: "0 40px 90px rgba(0,0,0,0.18)" }}>
        <div style={{ height: 52, background: "#E9E9E7", display: "flex", alignItems: "center", gap: 9, padding: "0 16px" }}>{["#FF5F57", "#FEBC2E", "#28C840"].map((c) => <span key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c }} />)}<span style={{ marginLeft: 220, padding: "7px 16px", borderRadius: 9, background: "#fff", fontFamily: UI, fontSize: 16, display: "flex", alignItems: "center", gap: 8 }}><span style={{ width: 8, height: 8, borderRadius: 4, background: "#28C840" }} />tempo.app</span></div>
        <div style={{ height: 700, overflow: "hidden" }}><div style={{ transform: `scale(${1100 / SW})`, transformOrigin: "0 0" }}><Hero o={{ shader: 8 }} /></div></div>
      </div>
      <div style={{ position: "absolute", left: 1240, top: 180, width: 600, height: 560, borderRadius: 20, background: "#fff", boxShadow: "0 30px 70px rgba(0,0,0,0.12)", padding: 30, boxSizing: "border-box", fontFamily: UI }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 600, fontSize: 20 }}><FramerMark size={16} color="#111" />Analytics</div>
        <div style={{ fontFamily: T, fontSize: 72, fontWeight: 500, letterSpacing: "-0.04em", marginTop: 20 }}>12,480</div>
        <div style={{ color: "#14A34A", fontSize: 18, fontWeight: 600 }}>▲ 312% visitors today</div>
        <svg width={540} height={220} style={{ marginTop: 24 }}><path d="M0 210 C80 205 120 200 170 180 S260 150 300 120 S400 60 540 18" fill="none" stroke={BLUE} strokeWidth={5} /><path d="M0 210 C80 205 120 200 170 180 S260 150 300 120 S400 60 540 18 V220 H0z" fill="rgba(0,153,255,0.12)" /></svg>
      </div>
      <div style={{ position: "absolute", left: 1240, top: 110, padding: "10px 20px", borderRadius: 999, background: "#28C840", color: "#003B10", fontFamily: UI, fontWeight: 700, fontSize: 22 }}>● Live</div>
    </AbsoluteFill>
  ),
  // 19 · columns
  () => (
    <AbsoluteFill style={{ background: "#EFEFEC", overflow: "hidden" }}>
      {[0, 1, 2, 3].map((c) => (
        <div key={c} style={{ position: "absolute", left: 60 + c * 460, top: [-900, -2400, -400, -3300][c] }}>
          <div style={{ width: SW, transform: `scale(${420 / SW})`, transformOrigin: "0 0" }}><FullPage /><FullPage /></div>
        </div>
      ))}
    </AbsoluteFill>
  ),
  // 20 · end
  () => (
    <AbsoluteFill style={{ background: S.bg, alignItems: "center", justifyContent: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: T, fontWeight: 600, fontSize: 64, letterSpacing: "-0.03em", color: S.ink }}><TempoMark size={64} />Tempo</div>
      <div style={{ fontFamily: T, fontWeight: 500, fontSize: 120, letterSpacing: "-0.05em", color: S.ink, marginTop: 40, display: "flex", alignItems: "center", gap: 30 }}>Built in <FramerMark size={110} color="#111" /> Framer.</div>
      <div style={{ position: "absolute", top: 80, display: "flex", gap: 20 }}>{["Slack", "Gmail", "Zoom", "Notion", "Linear", "Figma"].map((n) => <span key={n} style={{ opacity: 0 }}><AppLogo name={n} size={1} /></span>)}</div>
    </AbsoluteFill>
  ),
];

export const FramerBoard: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: "#fff", width: W, height: H }}>{shots[Math.min(f, shots.length - 1)]()}</AbsoluteFill>;
};
