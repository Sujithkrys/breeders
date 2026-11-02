// Shared 2D layer for the cyclone film: Telugu font, labels pinned to 3D points, chips, subtitles, rain.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";

export const SANS = "Geist, Inter, sans-serif";
export const TE = "'Noto Sans Telugu', Geist, sans-serif";
export const RED = "#FF3B2F", ORANGE = "#FF8A1F", INK = "#0B0D12";

// Noto Sans Telugu (OFL), served from public/fonts/telugu; the render waits until it is ready
export const TeluguFont: React.FC = () => {
  const [handle] = useState(() => delayRender("telugu font"));
  useEffect(() => {
    const f = new FontFace("Noto Sans Telugu", `url(${staticFile("fonts/telugu/nst-1.woff2")})`, { weight: "100 900" });
    f.load().then((ff) => { document.fonts.add(ff); return document.fonts.ready; }).then(() => continueRender(handle));
  }, [handle]);
  return null;
};

// a place label: Telugu name over the English one, a dot on the exact spot
export const PlaceLabel: React.FC<{ x: number; y: number; te: string; en?: string; alert?: "red" | "orange"; side?: "left" | "right"; size?: number; k?: number }> = ({ x, y, te, en, alert, side = "right", size = 1, k = 1 }) => {
  const dot = alert === "red" ? RED : alert === "orange" ? ORANGE : "#ffffff";
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: k, transform: `translate(${side === "right" ? 0 : -100}%, -50%)`, display: "flex", alignItems: "center", flexDirection: side === "right" ? "row" : "row-reverse", gap: 12 }}>
      <div style={{ width: 16 * size, height: 16 * size, borderRadius: "50%", background: dot, boxShadow: `0 0 0 ${4 * size}px ${dot}40, 0 0 ${18 * size}px ${dot}`, flex: "none", transform: `translateX(${side === "right" ? -8 * size : 8 * size}px)` }} />
      <div style={{ textAlign: side === "right" ? "left" : "right", textShadow: "0 2px 10px rgba(0,0,0,0.75), 0 0 2px rgba(0,0,0,0.9)" }}>
        <div style={{ fontFamily: TE, fontWeight: 700, fontSize: 34 * size, color: "#fff", lineHeight: 1.1 }}>{te}</div>
        {en ? <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 20 * size, color: "rgba(255,255,255,0.78)", letterSpacing: "0.02em" }}>{en}</div> : null}
      </div>
    </div>
  );
};
export const Chip: React.FC<{ children: React.ReactNode; bg?: string; color?: string; style?: React.CSSProperties }> = ({ children, bg = "rgba(10,12,18,0.72)", color = "#fff", style }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 12, padding: "12px 22px", borderRadius: 999, background: bg, color, fontFamily: SANS, fontWeight: 600, fontSize: 26, letterSpacing: "0.04em", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.14)", ...style }}>{children}</div>
);
// one-line subtitle in the film's style; spoken words white, the key word orange
export const Subtitle: React.FC<{ words: string; spoken?: number; keyWord?: string }> = ({ words, spoken = 99, keyWord }) => {
  const ws = words.split(" ");
  const size = Math.min(54, Math.floor(940 / (words.length * 0.5)));
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1370, height: 300, background: "linear-gradient(180deg, rgba(5,6,10,0) 0%, rgba(5,6,10,0.42) 45%, rgba(5,6,10,0.42) 60%, rgba(5,6,10,0) 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1490, display: "flex", justifyContent: "center", gap: size * 0.28, whiteSpace: "nowrap", fontFamily: SANS, fontWeight: 500, fontSize: size, letterSpacing: "-0.02em", textShadow: "0 2px 12px rgba(0,0,0,0.45)" }}>
        {ws.map((w, i) => <span key={i} style={{ color: i < spoken ? (keyWord && w.replace(/[.,?!]/g, "") === keyWord ? ORANGE : "#fff") : "rgba(255,255,255,0.42)" }}>{w}</span>)}
      </div>
    </>
  );
};
// wind-driven rain over a still: thin streaks, two depths, deterministic per frame
export const Rain: React.FC<{ t: number; amount?: number; angle?: number }> = ({ t, amount = 1, angle = -16 }) => {
  const n = Math.floor(260 * amount);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: n }, (_, i) => {
          const h = (s: number) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
          const near = h(1) > 0.7, sp = near ? 2600 : 1500, len = near ? 90 : 45;
          const x0 = h(2) * 1400 - 160, y = ((h(3) * 2200 + t * sp) % 2200) - 140, dx = Math.tan((angle * Math.PI) / 180) * len;
          return <line key={i} x1={x0 + (y / 1920) * 300} y1={y} x2={x0 + (y / 1920) * 300 + dx} y2={y + len} stroke={`rgba(220,232,245,${near ? 0.5 : 0.28})`} strokeWidth={near ? 2.4 : 1.3} strokeLinecap="round" />;
        })}
      </svg>
    </AbsoluteFill>
  );
};
