// The reel frame for the "Raw vs Claude" series, matched to the references (new references/videos/AQPhb6….mp4 and the
// savefromins.com podcast-intro reels): a silver satin background; two 16:9 panels stacked, each under a label
// ("Designed in [Figma]"-style: a word plus a dashed pill in mono); the top panel is the raw file shown as a selected
// frame (blue box, handles, "1920 × 1080" chip, a pointer); the bottom panel is the finished edit with rounded
// corners; a credit at the foot.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Emblem, Wordmark } from "../brand/Breeders";

export const REEL = { w: 1080, h: 1920 };
export const PANEL = { x: 154, w: 772, h: 434, top: 545, bottom: 1186 };
const TITLE = "'Inter Tight', Inter, sans-serif";
const MONO = "'Geist Mono', monospace";
const BLUE = "#0D99FF";

export const SatinBg: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "#E4E4E6", overflow: "hidden" }}>
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(160deg, #F4F4F5 0%, #DCDCDF 38%, #F2F2F3 55%, #D6D6D9 78%, #ECECEE 100%)" }} />
    <div style={{ position: "absolute", left: -300 + Math.sin(t / 3) * 40, top: 120, width: 1200, height: 520, borderRadius: "50%", background: "rgba(255,255,255,0.75)", filter: "blur(80px)", transform: "rotate(-24deg)" }} />
    <div style={{ position: "absolute", right: -360, top: 860 + Math.cos(t / 4) * 40, width: 1100, height: 420, borderRadius: "50%", background: "rgba(150,150,158,0.35)", filter: "blur(90px)", transform: "rotate(-30deg)" }} />
    <div style={{ position: "absolute", left: -200, bottom: -120, width: 1300, height: 500, borderRadius: "50%", background: "rgba(255,255,255,0.7)", filter: "blur(90px)", transform: "rotate(-18deg)" }} />
  </AbsoluteFill>
);

// "Raw footage [▶ interview.mp4]" — a word and a dashed mono pill
export const Label: React.FC<{ y: number; word: string; pill: string; icon: React.ReactNode; extra?: React.ReactNode }> = ({ y, word, pill, icon, extra }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: y - 34, display: "flex", justifyContent: "center", alignItems: "center", gap: 16 }}>
    <span style={{ fontFamily: TITLE, fontWeight: 500, fontSize: 52, letterSpacing: "-0.04em", color: "#0B0B0C" }}>{word}</span>
    {extra}
    <span style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 22px 8px 14px", borderRadius: 999, border: "2px dashed #B9B9BD", background: "rgba(255,255,255,0.55)", fontFamily: MONO, fontSize: 38, color: "#111", letterSpacing: "-0.01em" }}>
      {icon}
      {pill}
    </span>
  </div>
);

// Claude's mark: a coral starburst
export const ClaudeMark: React.FC<{ size: number; color?: string }> = ({ size, color = "#D97757" }) => {
  const rays = 11;
  return (
    <svg width={size} height={size} viewBox="-50 -50 100 100">
      {Array.from({ length: rays }, (_, i) => {
        const a = (i / rays) * Math.PI * 2 + 0.2, len = 44 + (i % 3) * 3, w = 10 - (i % 2) * 1.5;
        const x = Math.cos(a), y = Math.sin(a), nx = -y, ny = x;
        return <path key={i} d={`M${nx * w * 0.5} ${ny * w * 0.5} L${x * len + nx * 1.6} ${y * len + ny * 1.6} L${x * len - nx * 1.6} ${y * len - ny * 1.6} L${-nx * w * 0.5} ${-ny * w * 0.5}Z`} fill={color} />;
      })}
      <circle r={11} fill={color} />
    </svg>
  );
};
export const FileIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <rect x={2} y={4} width={20} height={16} rx={4} fill="#111" />
    <path d="M10 8.5v7l6-3.5z" fill="#fff" />
  </svg>
);

// the raw file as a selected frame
export const RawFrame: React.FC<{ children: React.ReactNode; px?: number; py?: number }> = ({ children, px = 0.93, py = 0.84 }) => (
  <div style={{ position: "absolute", left: PANEL.x, top: PANEL.top, width: PANEL.w, height: PANEL.h }}>
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>{children}</div>
    <div style={{ position: "absolute", inset: -2, border: `3px solid ${BLUE}` }} />
    {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b], i) => (
      <div key={i} style={{ position: "absolute", left: `calc(${a * 100}% - 8px)`, top: `calc(${b * 100}% - 8px)`, width: 14, height: 14, background: "#fff", border: `3px solid ${BLUE}` }} />
    ))}
    <div style={{ position: "absolute", left: 36, bottom: -22, background: BLUE, color: "#fff", fontFamily: "Inter, sans-serif", fontSize: 22, fontWeight: 500, padding: "3px 10px", borderRadius: 6 }}>1920 × 1080</div>
    <svg width={52} height={52} viewBox="0 0 24 24" style={{ position: "absolute", left: PANEL.w * px, top: PANEL.h * py, filter: "drop-shadow(0 3px 5px rgba(0,0,0,0.35))" }}>
      <path d="M3 2v18l5-4.6 3.4 7.6 3-1.4-3.3-7.4H18z" fill="#111" stroke="#fff" strokeWidth={1.5} strokeLinejoin="round" />
    </svg>
  </div>
);
export const EditFrame: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: "absolute", left: PANEL.x, top: PANEL.bottom, width: PANEL.w, height: PANEL.h, borderRadius: 22, overflow: "hidden", boxShadow: "0 24px 60px rgba(30,30,40,0.22)" }}>{children}</div>
);

export const Credit: React.FC = () => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 1750, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <Emblem height={44} />
      <Wordmark height={20} color="#111" />
    </div>
  </div>
);

// the After Effects tile, struck out: what this edit did not need. k draws the cross (0..1)
export const AeCrossed: React.FC<{ size: number; k: number }> = ({ size, k }) => {
  const a = Math.min(1, k * 2), b = Math.max(0, k * 2 - 1);
  return (
    <span style={{ position: "relative", width: size, height: size, display: "inline-block" }}>
      <span style={{ position: "absolute", inset: 0, borderRadius: size * 0.22, background: "#00005B", boxShadow: "inset 0 0 0 2px #9999FF", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: TITLE, fontWeight: 600, fontSize: size * 0.48, color: "#9999FF", letterSpacing: "-0.02em" }}>Ae</span>
      <svg width={size * 1.3} height={size * 1.3} viewBox="0 0 100 100" style={{ position: "absolute", left: -size * 0.15, top: -size * 0.15, overflow: "visible" }}>
        <line x1={12} y1={12} x2={12 + 76 * a} y2={12 + 76 * a} stroke="#F2361E" strokeWidth={11} strokeLinecap="round" />
        {b > 0 ? <line x1={88} y1={12} x2={88 - 76 * b} y2={12 + 76 * b} stroke="#F2361E" strokeWidth={11} strokeLinecap="round" /> : null}
      </svg>
    </span>
  );
};

// the call to action at the top, in the reference's format: one friendly sans (Figtree), two centred lines of the
// same size, tight leading, only the keyword bold and in quotes — here in the Breeders blue
export const Hook: React.FC<{ t: number }> = ({ t }) => {
  const k = Math.min(1, Math.max(0, t / 0.35));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 190, textAlign: "center", fontFamily: "Figtree, Inter, sans-serif", fontWeight: 500, fontSize: 72, lineHeight: 1.12, letterSpacing: "-0.015em", color: "#1C2B33", opacity: k, transform: `translateY(${(1 - k) * 16}px)` }}>
      Comment <span style={{ fontWeight: 800, color: "#0067FC" }}>"AI"</span> to get
      <br />
      the exact edit prompt
    </div>
  );
};
