// Article 1 (v2): motion-graphics building blocks. Dark stage, sky-blue accent, gold for documents.
// Every element takes `s` (seconds in the recording) and an entry time, so it can be keyed to the voice.
import React from "react";
import { Img, staticFile } from "remotion";
import { clamp01, easeOut, lerp } from "../kit/motion";
import { MONO, SANS } from "../kit/ui";
import { INDIA_H, INDIA_W, STATES } from "./indiaPaths";

export const SKY = "#5CC8FF";
export const GOLD = "#E9C46A";
export const CORAL = "#FF6B6B";
export const INK = "#05080F";
export const SERIF = "Caladea, 'DejaVu Serif', Georgia, serif";

/** 0 → 1 eased entry starting at t. */
export const on = (s: number, t: number, d = 0.45) => easeOut((s - t) / d);
/** 1 → 0 exit ending at t. */
export const off = (s: number, t: number, d = 0.3) => 1 - clamp01((s - (t - d)) / d);
/** overshoot pop 0 → 1 (back-out) */
export const pop = (s: number, t: number, d = 0.5) => {
  const x = clamp01((s - t) / d);
  const c = 1.9;
  return x === 0 ? 0 : 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
};

/** The dark stage: deep gradient, two slow glows, a fine dot grid, vignette. */
export const Stage: React.FC<{ s: number; hue?: string; glowY?: number }> = ({ s, hue = SKY, glowY = 620 }) => {
  const dx = Math.sin(s * 0.35) * 80, dy = Math.cos(s * 0.27) * 60;
  return (
    <div style={{ position: "absolute", inset: 0, background: INK, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 540 - 700 + dx, top: glowY - 700 + dy, width: 1400, height: 1400, borderRadius: "50%", background: `radial-gradient(circle, ${hue}2E 0%, ${hue}10 35%, transparent 70%)` }} />
      <div style={{ position: "absolute", left: -300 - dx, top: 1300 - dy, width: 1200, height: 1200, borderRadius: "50%", background: `radial-gradient(circle, ${GOLD}14 0%, transparent 65%)` }} />
      <div style={{ position: "absolute", inset: 0, opacity: 0.22, backgroundImage: "radial-gradient(rgba(255,255,255,0.35) 1.2px, transparent 1.2px)", backgroundSize: "36px 36px", backgroundPosition: `${(s * 6) % 36}px ${(s * 4) % 36}px`, maskImage: "radial-gradient(ellipse at 50% 40%, black 20%, transparent 75%)", WebkitMaskImage: "radial-gradient(ellipse at 50% 40%, black 20%, transparent 75%)" }} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 42%, transparent 45%, rgba(0,0,0,0.65) 100%)" }} />
    </div>
  );
};

/** Pill chip, mono caps. */
export const Chip: React.FC<{ text: string; s: number; at: number; y: number; color?: string; solid?: boolean; size?: number }> = ({ text, s, at, y, color = SKY, solid, size = 30 }) => {
  const a = on(s, at, 0.4);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: a, transform: `translateY(${lerp(18, 0, a)}px)` }}>
      <div style={{ fontFamily: MONO, fontWeight: 500, fontSize: size, letterSpacing: "0.16em", textTransform: "uppercase", color: solid ? INK : color, background: solid ? color : `${color}1A`, border: `2px solid ${color}`, borderRadius: 999, padding: `${size * 0.35}px ${size * 0.9}px`, boxShadow: `0 0 30px ${color}40` }}>
        {text}
      </div>
    </div>
  );
};

/** Big headline, words rise out of a mask one after another. Words wrapped in *…* are sky blue. */
export const Kinetic: React.FC<{ text: string; s: number; at: number; y: number; size?: number; stagger?: number; color?: string; weight?: number; font?: string; lineHeight?: number; hi?: string; spacing?: string; times?: number[] }> = ({ text, s, at, y, size = 120, stagger = 0.07, color = "#fff", weight = 700, font = SANS, lineHeight = 1.05, hi = SKY, spacing = "-0.03em", times }) => {
  let blue = false;
  const words = text.split(" ").map((w) => {
    const startBlue = w.startsWith("*"), endBlue = w.endsWith("*");
    if (startBlue) blue = true;
    const out = { w: w.replace(/\*/g, ""), blue };
    if (endBlue) blue = false;
    return out;
  });
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: y, textAlign: "center", fontFamily: font, fontWeight: weight, fontSize: size, lineHeight, letterSpacing: spacing }}>
      {words.map((w, i) => {
        if (w.w === "/") return <br key={i} />;
        const a = on(s, times ? times[i] ?? at : at + i * stagger, 0.42);
        return (
          <span key={i} style={{ display: "inline-block", overflow: "hidden", verticalAlign: "top", padding: "0 0.12em", margin: "0 -0.02em" }}>
            <span style={{ display: "inline-block", transform: `translateY(${lerp(105, 0, a)}%)`, opacity: a, filter: `blur(${lerp(8, 0, a)}px)`, color: w.blue ? hi : color, textShadow: w.blue ? `0 0 40px ${hi}66` : "0 4px 30px rgba(0,0,0,0.5)" }}>{w.w}</span>
          </span>
        );
      })}
    </div>
  );
};

/** Archive photograph in a frame, slow Ken Burns, blurred copy behind as the backdrop. */
export const Photo: React.FC<{ src: string; s: number; t: [number, number]; x: number; y: number; w: number; h: number; zoom?: [number, number]; pan?: [number, number, number, number]; backdrop?: boolean; tone?: string; rot?: number; pos?: string; frame?: boolean }> = ({ src, s, t, x, y, w, h, zoom = [1.04, 1.16], pan = [0, 0, 0, 0], backdrop = true, frame = true, tone = "grayscale(1) contrast(1.08) brightness(1.02)", rot = 0, pos = "center" }) => {
  const p = clamp01((s - t[0]) / (t[1] - t[0]));
  const a = on(s, t[0], 0.5);
  const z = lerp(zoom[0], zoom[1], p), px = lerp(pan[0], pan[2], p), py = lerp(pan[1], pan[3], p);
  return (
    <>
      {backdrop ? <Img src={staticFile(src)} style={{ position: "absolute", left: -100, top: -100, width: 1280, height: 2120, objectFit: "cover", filter: `${tone} blur(38px) brightness(0.32)`, transform: `scale(${1.1 + 0.05 * p})` }} /> : null}
      {frame ? <div style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "hidden", borderRadius: 18, opacity: a, transform: `translateY(${lerp(40, 0, a)}px) rotate(${rot}deg) scale(${lerp(0.96, 1, a)})`, boxShadow: "0 40px 90px rgba(0,0,0,0.7), 0 0 0 2px rgba(255,255,255,0.14)" }}>
        <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, filter: tone, transform: `scale(${z}) translate(${px}px, ${py}px)` }} />
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(transparent 60%, rgba(0,0,0,0.35))" }} />
      </div> : null}
    </>
  );
};

/** Small corner credit-style note on a photo (e.g. "Archive photo"). */
export const Note: React.FC<{ text: string; x: number; y: number; s: number; at: number }> = ({ text, x, y, s, at }) => (
  <div style={{ position: "absolute", left: x, top: y, opacity: 0.75 * on(s, at, 0.5), fontFamily: MONO, fontSize: 22, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(255,255,255,0.85)", textShadow: "0 2px 10px rgba(0,0,0,0.8)" }}>{text}</div>
);

/** A printed document card (cream paper, serif). Lines can carry a highlighter sweep keyed to a time. */
export type DocLine = { text: React.ReactNode; size?: number; weight?: number; center?: boolean; mono?: boolean; hiAt?: number; gap?: number; color?: string };
export const Paper: React.FC<{ s: number; at: number; x: number; y: number; w: number; lines: DocLine[]; rot?: number; pad?: number; drift?: number }> = ({ s, at, x, y, w, lines, rot = -1.2, pad = 56, drift = 0 }) => {
  const a = on(s, at, 0.55);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, padding: pad, background: "linear-gradient(160deg, #F7F2E6, #EDE4D0)", borderRadius: 6, opacity: a, transform: `translateY(${lerp(60, 0, a) - drift * (s - at)}px) rotate(${rot}deg) scale(${lerp(0.94, 1, a)})`, boxShadow: "0 50px 100px rgba(0,0,0,0.65), inset 0 0 80px rgba(150,120,70,0.18)" }}>
      {lines.map((l, i) => {
        const h = l.hiAt === undefined ? 0 : on(s, l.hiAt, 0.6);
        return (
          <div key={i} style={{ position: "relative", marginTop: l.gap ?? 14, textAlign: l.center ? "center" : "left", fontFamily: l.mono ? MONO : SERIF, fontWeight: l.weight ?? 400, fontSize: l.size ?? 40, lineHeight: 1.3, color: l.color ?? "#1F1A12", letterSpacing: l.mono ? "0.12em" : "0" }}>
            {l.hiAt !== undefined ? <span style={{ position: "absolute", left: -8, top: "6%", height: "88%", width: `calc(${h * 100}% + 16px)`, background: `${SKY}66`, borderRadius: 4, zIndex: 0 }} /> : null}
            <span style={{ position: "relative" }}>{l.text}</span>
          </div>
        );
      })}
    </div>
  );
};

/** Rubber stamp that slams in. */
export const Stamp: React.FC<{ text: string; s: number; at: number; x: number; y: number; color?: string; rot?: number; size?: number }> = ({ text, s, at, x, y, color = CORAL, rot = -9, size = 74 }) => {
  const k = clamp01((s - at) / 0.22);
  if (k <= 0) return null;
  const sc = lerp(2.2, 1, easeOut(k));
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${sc})`, opacity: k, fontFamily: MONO, fontWeight: 500, fontSize: size, letterSpacing: "0.12em", color, border: `7px solid ${color}`, borderRadius: 14, padding: "8px 30px", textShadow: `0 0 24px ${color}66`, boxShadow: `0 0 40px ${color}44, inset 0 0 30px ${color}22`, whiteSpace: "nowrap", background: "rgba(5,8,15,0.78)" }}>{text}</div>
  );
};

/** India as a vector map. fill(name, ut) returns a colour (or null for the base tone). draw: 0 → 1 outline draw-on. */
export const IndiaMap: React.FC<{ x: number; y: number; w: number; s: number; draw?: number; fill?: (name: string, ut: boolean, i: number) => string | null; stroke?: string; strokeOp?: number; base?: string; glow?: number; opacity?: number; children?: React.ReactNode }> = ({ x, y, w, draw = 1, fill, stroke = "#FFFFFF", strokeOp = 0.35, base = "#16202E", glow = 0.6, opacity = 1, children }) => {
  const k = w / INDIA_W;
  return (
    <svg style={{ position: "absolute", left: x, top: y, width: w, height: INDIA_H * k, overflow: "visible", opacity }} viewBox={`0 0 ${INDIA_W} ${INDIA_H}`}>
      <defs>
        <filter id="mapglow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>
      <g transform={`translate(0 ${INDIA_H}) scale(1 -1)`}>
        {STATES.map((st, i) => {
          const f = fill?.(st.name, st.ut, i) ?? base;
          return <path key={st.name} d={st.d} fill={f} fillOpacity={draw} stroke={stroke} strokeOpacity={strokeOp} strokeWidth={1.1} strokeLinejoin="round" />;
        })}
        <g filter={glow > 0 ? "url(#mapglow)" : undefined} opacity={glow}>
          {STATES.map((st) => <path key={st.name} d={st.d} fill="none" stroke={SKY} strokeWidth={1.6} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />)}
        </g>
      </g>
      {children}
    </svg>
  );
};
/** Map-space point (centroid of a state) → svg coordinates (y flipped). */
export const statePt = (name: string): [number, number] => {
  const st = STATES.find((x) => x.name === name)!;
  return [st.c[0], INDIA_H - st.c[1]];
};

/** Counting number. */
export const Count: React.FC<{ s: number; at: number; dur: number; to: number; from?: number }> = ({ s, at, dur, to, from = 0 }) => <>{Math.round(lerp(from, to, easeOut((s - at) / dur)))}</>;
