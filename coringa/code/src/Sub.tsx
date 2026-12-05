// Coringa short - our caption system (user, 2026-11-24): subtitles ALWAYS one line, 90 px clear of each edge (Reels safe
// zone), shrinking to fit when long; key words in orange (*like this*). Top label: orange bold.
import React from "react";
import { getInputProps } from "remotion";

const W = 1080, PAD = 90, ACC = "#FF5A1F";
let ctx: CanvasRenderingContext2D | null = null;
const fit = (plain: string, base: number, weight: number) => {
  ctx ??= document.createElement("canvas").getContext("2d");
  ctx!.font = `${weight} ${base}px Inter`;
  const w = ctx!.measureText(plain).width;
  return Math.max(34, Math.min(base, Math.floor((base * (W - 2 * PAD)) / Math.max(1, w))));
};
export const Sub: React.FC<{ text: string; o?: number }> = ({ text, o = 1 }) => {
  const size = fit(text.replace(/\*/g, ""), 64, 700);
  return <div style={{ position: "absolute", left: PAD, right: PAD, top: 1160, textAlign: "center", whiteSpace: "nowrap", opacity: o, fontFamily: "Inter, Geist, sans-serif", fontWeight: 700, fontSize: size, lineHeight: 1.2, color: "#fff", textShadow: "0 3px 14px rgba(0,0,0,0.75), 0 1px 3px rgba(0,0,0,0.85)" }}>
    {text.split("*").map((t, i) => (i % 2 ? <span key={i} style={{ color: ACC }}>{t}</span> : <React.Fragment key={i}>{t}</React.Fragment>))}
  </div>;
};
export const Top: React.FC<{ text: string; o?: number }> = ({ text, o = 1 }) => {
  const size = fit(text, 52, 800);
  return <div style={{ position: "absolute", left: PAD, right: PAD, top: 250, textAlign: "center", whiteSpace: "nowrap", opacity: o, fontFamily: "Inter, Geist, sans-serif", fontWeight: 800, fontSize: size, letterSpacing: 2, color: ACC, textShadow: "0 3px 14px rgba(0,0,0,0.55)" }}>{text}</div>;
};
export const SubTop: React.FC<{ top?: string; sub?: string }> = ({ top, sub }) => { const nosub = !!(getInputProps() as { nosub?: boolean }).nosub; return <>{top ? <Top text={top} /> : null}{sub && !nosub ? <Sub text={sub} /> : null}</>; };
