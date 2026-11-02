// The 2D layer of Cyclone Arnab v2: titles, callouts pinned to 3D points, the low-pressure marker, chips and the
// subtitle. Ink on paper for the painted shots (light), white over the darker storm shots (dark).
import React from "react";
import { AbsoluteFill } from "remotion";
import { CHUNKS } from "../cyclone/vo";

export const SANS = "Geist, Inter, sans-serif";
export const TE = "'Noto Sans Telugu', Geist, sans-serif";
export const INK = "#16181D", PAPER = "#F6F0E4", ORANGE = "#FF5A1F", BLUE = "#2F5FF5", RED = "#E5432B";
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const outE = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);

// big Telugu title with an English kicker; k fades and lifts it in
export const LTitle: React.FC<{ te: string; en: string; k: number; dark?: boolean; top?: number }> = ({ te, en, k, dark, top = 128 }) => (
  <div style={{ position: "absolute", left: 64, right: 64, top, opacity: k, transform: `translateY(${(1 - k) * 22}px)` }}>
    <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: SANS, fontWeight: 600, fontSize: 24, letterSpacing: "0.14em", color: dark ? "rgba(255,255,255,0.86)" : ORANGE }}>
      <span style={{ width: 34, height: 3, borderRadius: 2, background: dark ? "#fff" : ORANGE, transform: `scaleX(${k})`, transformOrigin: "left" }} />{en}
    </div>
    <div style={{ fontFamily: TE, fontWeight: 700, fontSize: 68, lineHeight: 1.18, marginTop: 10, color: dark ? "#fff" : INK, textShadow: dark ? "0 4px 24px rgba(0,0,0,0.55)" : "none" }}>{te}</div>
  </div>
);

// a dot on the 3D point, a hand-ruled leader, and a paper card with the Telugu word over the English
export const Callout: React.FC<{ x: number; y: number; dx: number; dy: number; te: string; en: string; color: string; k: number; big?: string; dark?: boolean }> = ({ x, y, dx, dy, te, en, color, k, big, dark }) => {
  const lk = outE(k * 1.6), ck = clamp01(k * 1.6 - 0.45);
  // keep the card on screen: estimate its width, then pull the leader's end in
  const w = Math.max(te.length * 27, en.length * 11.5, big ? 170 : 0) + 60;
  const left = dx < 0;
  const ex = left ? Math.max(x + dx * lk, w + 40) : Math.min(x + dx * lk, 1040 - w), ey = Math.max(230, Math.min(1420, y + dy * lk));
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: Math.min(1, k * 3) }}>
        <circle cx={x} cy={y} r={14 * lk} fill={color} opacity={0.22} />
        <circle cx={x} cy={y} r={7} fill={color} stroke={dark ? "#fff" : PAPER} strokeWidth={2.5} />
        <path d={`M${x} ${y} Q ${x + dx * 0.15 * lk} ${y + dy * 0.6 * lk} ${ex} ${ey}`} stroke={dark ? "#fff" : INK} strokeWidth={2.4} fill="none" strokeLinecap="round" />
      </svg>
      <div style={{ position: "absolute", left: ex, top: ey, transform: `translate(${left ? -100 : 0}%, -50%) translateX(${left ? -10 : 10}px) scale(${0.92 + 0.08 * ck})`, transformOrigin: left ? "right center" : "left center", opacity: ck,
        padding: big ? "14px 22px 16px" : "12px 20px 14px", borderRadius: 18, background: dark ? "rgba(14,16,22,0.78)" : "rgba(255,252,245,0.94)", boxShadow: dark ? "none" : "0 10px 30px rgba(40,36,60,0.16)", borderLeft: left ? undefined : `5px solid ${color}`, borderRight: left ? `5px solid ${color}` : undefined, textAlign: left ? "right" : "left", whiteSpace: "nowrap" }}>
        {big ? <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 64, lineHeight: 1, color, letterSpacing: "-0.02em", marginBottom: 6 }}>{big}</div> : null}
        <div style={{ fontFamily: TE, fontWeight: 700, fontSize: 34, lineHeight: 1.25, color: dark ? "#fff" : INK }}>{te}</div>
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 17, letterSpacing: "0.1em", color: dark ? "rgba(255,255,255,0.7)" : "rgba(22,24,29,0.55)", marginTop: 2 }}>{en}</div>
      </div>
    </>
  );
};

// the "L" of low pressure, standing on the water with a pulse
export const Marker: React.FC<{ x: number; y: number; k: number; label?: string }> = ({ x, y, k, label = "L" }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${0.6 + 0.4 * outE(k)})`, opacity: k }}>
    <div style={{ width: 120, height: 120, borderRadius: 60, background: RED, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: 72, boxShadow: "0 0 0 12px rgba(229,67,43,0.22), 0 14px 34px rgba(60,20,20,0.35)" }}>{label}</div>
  </div>
);

export const Chip: React.FC<{ children: React.ReactNode; bg?: string; color?: string; style?: React.CSSProperties }> = ({ children, bg = "rgba(14,16,22,0.78)", color = "#fff", style }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 12, padding: "12px 22px", borderRadius: 999, background: bg, color, fontFamily: SANS, fontWeight: 600, fontSize: 26, letterSpacing: "0.04em", ...style }}>{children}</div>
);

// one-line subtitle: spoken words fill in, the key word orange; ink on paper or white over dark scenes
export const Subtitle: React.FC<{ s: number; light: boolean }> = ({ s, light }) => {
  const c = CHUNKS.find((x) => s >= x.from - 0.05 && s < x.to);
  if (!c) return null;
  const k = outE((s - c.from + 0.05) / 0.17);
  const chars = c.words.reduce((a, b) => a + b.w.length + 1, 0), size = Math.min(52, Math.floor(940 / (chars * 0.5)));
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {light ? null : <div style={{ position: "absolute", left: 0, right: 0, top: 1380, height: 300, background: "linear-gradient(180deg, rgba(8,10,16,0) 0%, rgba(8,10,16,0.42) 45%, rgba(8,10,16,0.42) 60%, rgba(8,10,16,0) 100%)" }} />}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1500, display: "flex", justifyContent: "center" }}>
        <div style={{ display: "flex", gap: size * 0.28, whiteSpace: "nowrap", fontFamily: SANS, fontWeight: 600, fontSize: size, letterSpacing: "-0.02em", opacity: k, transform: `translateY(${(1 - k) * 12}px)`,
          ...(light ? { padding: "14px 26px", borderRadius: 20, background: "rgba(255,252,245,0.82)" } : { textShadow: "0 2px 12px rgba(0,0,0,0.5)" }) }}>
          {c.words.map((w, i) => <span key={i} style={{ color: s >= w.at ? (w.key ? ORANGE : light ? INK : "#fff") : light ? "rgba(22,24,29,0.32)" : "rgba(255,255,255,0.42)" }}>{w.w}</span>)}
        </div>
      </div>
    </AbsoluteFill>
  );
};
