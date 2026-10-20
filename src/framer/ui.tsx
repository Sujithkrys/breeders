// Framer film pieces: the Framer mark, the dark editor (toolbar with Publish, layers, properties), the Agent prompt,
// shader controls, CMS table, and "Aurora" — the original studio site the film builds (shader hero, work grid, pricing).
import React from "react";
import { Shader } from "./shader";

export const FR = { bg: "#0A0A0B", panel: "#161618", panel2: "#1E1E21", line: "rgba(255,255,255,0.08)", text: "#EDEDED", sub: "#8A8A90", blue: "#0099FF" };
export const T = "'Inter Tight', Inter, sans-serif";
export const UI = "Inter, sans-serif";
export const MONO = "'Geist Mono', monospace";

export const FramerMark: React.FC<{ size: number; color?: string }> = ({ size, color = "#fff" }) => (
  <svg width={size * (24 / 36)} height={size} viewBox="0 0 24 36" style={{ display: "block" }}>
    <path d="M0 0h24v12H12z" fill={color} />
    <path d="M0 12h12l12 12H0z" fill={color} />
    <path d="M0 24h12v12z" fill={color} />
  </svg>
);

// ---------- Aurora: the site ----------
export type Build = { nav?: number; hero?: number; head?: number; grid?: number; price?: number };
const WORK = [
  { t: "Lumen", k: "Brand system", p: "dusk" as const, s: 3 },
  { t: "Northwind", k: "Website", p: "ice" as const, s: 7 },
  { t: "Ember Labs", k: "Product film", p: "ember" as const, s: 11 },
];
export const SITE_H = 1880;
export const Aurora: React.FC<{ w: number; t: number; build?: Build; shaders?: boolean; cms?: number }> = ({ w, t, build = {}, shaders = true, cms = 1 }) => {
  const s = w / 1440;
  const b = { nav: 1, hero: 1, head: 1, grid: 1, price: 1, ...build };
  const rise = (k: number, d = 40): React.CSSProperties => ({ opacity: Math.min(1, k * 1.4), transform: `translateY(${(1 - k) * d * s}px)` });
  return (
    <div style={{ position: "relative", width: w, height: SITE_H * s, background: "#050507", overflow: "hidden", fontFamily: T, color: "#fff" }}>
      {/* hero */}
      <div style={{ position: "absolute", left: 0, top: 0, width: w, height: 900 * s, opacity: b.hero, clipPath: `inset(0 0 ${(1 - b.hero) * 100}% 0)` }}>
        {shaders ? <Shader w={w} h={900 * s} t={t} palette="aurora" seed={1} scale={1.4} /> : <div style={{ width: w, height: 900 * s, background: "#14141A" }} />}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(5,5,7,0) 55%, #050507 100%)" }} />
      </div>
      {/* nav */}
      <div style={{ position: "absolute", left: 56 * s, right: 56 * s, top: 34 * s, display: "flex", alignItems: "center", ...rise(b.nav, 20) }}>
        <span style={{ fontWeight: 600, fontSize: 30 * s, letterSpacing: "-0.03em" }}>Aurora</span>
        <span style={{ marginLeft: "auto", display: "flex", gap: 40 * s, fontFamily: UI, fontSize: 18 * s, color: "rgba(255,255,255,0.8)" }}>
          <span>Work</span><span>Studio</span><span>Pricing</span><span>Journal</span>
        </span>
        <span style={{ marginLeft: 44 * s, padding: `${12 * s}px ${22 * s}px`, borderRadius: 999, background: "#fff", color: "#000", fontFamily: UI, fontSize: 17 * s, fontWeight: 600 }}>Start a project</span>
      </div>
      {/* headline */}
      <div style={{ position: "absolute", left: 56 * s, top: 330 * s, ...rise(b.head, 60) }}>
        <div style={{ fontWeight: 500, fontSize: 168 * s, lineHeight: 0.92, letterSpacing: "-0.055em" }}>We design<br />light.</div>
        <div style={{ fontFamily: UI, fontSize: 22 * s, color: "rgba(255,255,255,0.72)", marginTop: 30 * s, maxWidth: 560 * s, lineHeight: 1.45 }}>An independent studio for brands that want to glow — identity, websites and motion.</div>
      </div>
      {/* work grid */}
      <div style={{ position: "absolute", left: 56 * s, right: 56 * s, top: 980 * s, ...rise(b.grid, 80) }}>
        <div style={{ display: "flex", alignItems: "baseline", marginBottom: 26 * s }}>
          <span style={{ fontWeight: 500, fontSize: 44 * s, letterSpacing: "-0.04em" }}>Selected work</span>
          <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 15 * s, color: "rgba(255,255,255,0.5)" }}>2024 — 2026</span>
        </div>
        <div style={{ display: "flex", gap: 22 * s }}>
          {WORK.map((c, i) => {
            const k = Math.max(0, Math.min(1, cms * 3 - i));
            return (
              <div key={c.t} style={{ flex: 1, opacity: k, transform: `translateY(${(1 - k) * 50 * s}px) scale(${0.96 + 0.04 * k})` }}>
                <div style={{ borderRadius: 18 * s, overflow: "hidden", height: 340 * s }}>
                  {shaders ? <Shader w={(1440 - 112 - 44) / 3 * s} h={340 * s} t={t + i} palette={c.p} seed={c.s} scale={1.2} /> : <div style={{ height: "100%", background: "#1A1A1F" }} />}
                </div>
                <div style={{ display: "flex", marginTop: 14 * s, fontFamily: UI, fontSize: 17 * s }}>
                  <span style={{ fontWeight: 600 }}>{c.t}</span><span style={{ marginLeft: "auto", color: "rgba(255,255,255,0.5)" }}>{c.k}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {/* pricing */}
      <div style={{ position: "absolute", left: 56 * s, right: 56 * s, top: 1520 * s, display: "flex", gap: 22 * s, ...rise(b.price, 80) }}>
        {[["Spark", "$4k"], ["Glow", "$12k"], ["Aurora", "$28k"]].map(([n, p], i) => (
          <div key={n} style={{ flex: 1, height: 300 * s, borderRadius: 22 * s, padding: 30 * s, boxSizing: "border-box", background: i === 1 ? "linear-gradient(160deg, #1B2BFF, #7A5CFF)" : "#111116", border: `1px solid rgba(255,255,255,${i === 1 ? 0.25 : 0.08})` }}>
            <div style={{ fontFamily: UI, fontSize: 18 * s, color: "rgba(255,255,255,0.7)" }}>{n}</div>
            <div style={{ fontWeight: 500, fontSize: 64 * s, letterSpacing: "-0.04em", marginTop: 10 * s }}>{p}</div>
            <div style={{ fontFamily: UI, fontSize: 15 * s, color: "rgba(255,255,255,0.6)", marginTop: 14 * s, lineHeight: 1.6 }}>Identity · Website · Motion</div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ---------- the Framer editor ----------
const Panel: React.FC<{ style: React.CSSProperties; children?: React.ReactNode }> = ({ style, children }) => (
  <div style={{ position: "absolute", background: FR.panel, fontFamily: UI, fontSize: 13, color: FR.text, ...style }}>{children}</div>
);
const LAYERS = ["Home", "Navigation", "Hero", "Shader", "Headline", "Work", "Card", "Card", "Card", "Pricing"];
export const Editor: React.FC<{ children?: React.ReactNode; sel?: number; publish?: number; right?: React.ReactNode }> = ({ children, sel = 2, publish = 0, right }) => (
  <div style={{ position: "absolute", inset: 0, background: FR.bg, overflow: "hidden" }}>
    <div style={{ position: "absolute", inset: "48px 260px 0 240px", background: "#0F0F11", backgroundImage: "radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1.2px)", backgroundSize: "24px 24px", overflow: "hidden" }}>{children}</div>
    <Panel style={{ left: 0, right: 0, top: 0, height: 48, display: "flex", alignItems: "center", padding: "0 14px", borderBottom: `1px solid ${FR.line}`, background: "#121214" }}>
      <FramerMark size={20} />
      <span style={{ marginLeft: 14, color: FR.sub }}>Aurora</span><span style={{ marginLeft: 6, color: FR.sub }}>/</span><span style={{ marginLeft: 6 }}>Home</span>
      <span style={{ marginLeft: "auto", display: "flex", gap: 10, alignItems: "center" }}>
        <span style={{ width: 26, height: 26, borderRadius: 13, background: "linear-gradient(135deg,#7A5CFF,#0099FF)" }} />
        <span style={{ padding: "6px 12px", borderRadius: 8, background: FR.panel2, color: FR.text }}>Preview</span>
        <span style={{ padding: "6px 16px", borderRadius: 8, background: FR.blue, color: "#fff", fontWeight: 600, transform: `scale(${1 - 0.06 * publish})`, boxShadow: publish ? `0 0 ${24 * publish}px rgba(0,153,255,0.8)` : undefined }}>Publish</span>
      </span>
    </Panel>
    <Panel style={{ left: 0, top: 48, bottom: 0, width: 240, borderRight: `1px solid ${FR.line}`, padding: "14px 10px" }}>
      <div style={{ display: "flex", gap: 16, padding: "0 6px 12px", fontWeight: 600 }}><span>Layers</span><span style={{ color: FR.sub, fontWeight: 500 }}>Assets</span><span style={{ color: FR.sub, fontWeight: 500 }}>CMS</span></div>
      {LAYERS.map((l, i) => (
        <div key={i} style={{ height: 30, display: "flex", alignItems: "center", gap: 8, padding: `0 ${8 + (i ? 14 : 0) + (i >= 3 && i <= 4 ? 14 : 0) + (i >= 6 && i <= 8 ? 14 : 0)}px`, borderRadius: 6, background: i === sel ? "rgba(0,153,255,0.18)" : undefined, color: i === sel ? "#fff" : FR.text }}>
          <span style={{ width: 10, height: 10, borderRadius: 2, border: `1.5px solid ${i === sel ? FR.blue : FR.sub}` }} />{l}
        </div>
      ))}
    </Panel>
    <Panel style={{ right: 0, top: 48, bottom: 0, width: 260, borderLeft: `1px solid ${FR.line}`, padding: 14 }}>{right}</Panel>
  </div>
);
export const Slider: React.FC<{ label: string; v: number; color?: string }> = ({ label, v, color = FR.blue }) => (
  <div style={{ marginBottom: 16 }}>
    <div style={{ display: "flex", fontSize: 12, color: FR.sub, marginBottom: 7 }}><span>{label}</span><span style={{ marginLeft: "auto", fontFamily: MONO, color: FR.text }}>{v.toFixed(2)}</span></div>
    <div style={{ position: "relative", height: 4, borderRadius: 2, background: FR.panel2 }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${v * 100}%`, borderRadius: 2, background: color }} />
      <div style={{ position: "absolute", left: `calc(${v * 100}% - 7px)`, top: -5, width: 14, height: 14, borderRadius: 7, background: "#fff", boxShadow: "0 1px 4px rgba(0,0,0,0.5)" }} />
    </div>
  </div>
);
export const AgentBox: React.FC<{ w: number; text: string; caret?: boolean; scale?: number; status?: string }> = ({ w, text, caret, scale = 1, status }) => (
  <div style={{ width: w, borderRadius: 22 * scale, background: "rgba(22,22,24,0.92)", border: "1px solid rgba(255,255,255,0.12)", boxShadow: "0 30px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(0,153,255,0.15)", padding: `${22 * scale}px ${26 * scale}px`, boxSizing: "border-box", fontFamily: UI, color: FR.text, backdropFilter: "blur(20px)" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 10 * scale, fontSize: 15 * scale, color: FR.blue, fontWeight: 600 }}>
      <svg width={16 * scale} height={16 * scale} viewBox="0 0 16 16"><path d="M8 1l1.8 4.6L14.5 7 9.8 9 8 14 6.2 9 1.5 7l4.7-1.4z" fill={FR.blue} /></svg>Agent
      {status ? <span style={{ marginLeft: "auto", color: FR.sub, fontWeight: 500, fontFamily: MONO, fontSize: 13 * scale }}>{status}</span> : null}
    </div>
    <div style={{ fontSize: 30 * scale, lineHeight: 1.3, marginTop: 14 * scale, letterSpacing: "-0.015em", minHeight: 40 * scale }}>
      {text}
      {caret ? <span style={{ display: "inline-block", width: 2.5 * scale, height: 32 * scale, background: FR.blue, verticalAlign: "middle", marginLeft: 3 }} /> : null}
    </div>
    <div style={{ display: "flex", alignItems: "center", marginTop: 16 * scale, color: FR.sub, fontSize: 14 * scale }}>
      <span>+ Attach</span>
      <span style={{ marginLeft: "auto", width: 38 * scale, height: 38 * scale, borderRadius: 19 * scale, background: FR.blue, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg width={16 * scale} height={16 * scale} viewBox="0 0 14 14"><path d="M7 12V2M3 6l4-4 4 4" stroke="#fff" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </span>
    </div>
  </div>
);
