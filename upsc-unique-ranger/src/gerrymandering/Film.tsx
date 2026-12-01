// Gerrymandering: film timed to films/gerrymandering/audio/gerrymandering-vo.mp3 (recorded as written in
// films/gerrymandering/script-v1-voiceover.txt). All times are seconds in the recording: line starts from a DTW
// alignment of the script against the voice (every one lands on a real pause), word cues from pauses inside lines.
// Centre piece: a 3D voter board (25 voters, 15 blue / 10 red, 5 seats) redrawn fair → packed + cracked.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, cancelRender, continueRender, delayRender, Sequence, staticFile, useCurrentFrame } from "remotion";
import { MapShot, MapShotSpec } from "../kit/MapShot";
import { camAt, clamp01, drop, easeOut, lerp, lerp3, move, sm } from "../kit/motion";
import { Caption, Grain, MONO, O, SANS } from "../kit/ui";
import { USShot } from "../kit/USShot";
import { Chip, CORAL, Count, GOLD, IndiaMap, INK, Kinetic, on, Paper, pop, SKY, Stage, Stamp } from "../article-1-v2/gfx";

export const FPS = 30;
export const VO_SECONDS = 127.25;

type Shot = { id: string; t: [number, number]; render: (s: number, p: number) => React.ReactNode };
const GREEN = "#5EE6A8";
const glass: React.CSSProperties = { background: "rgba(255,255,255,0.05)", border: "2px solid rgba(255,255,255,0.14)", borderRadius: 26, boxShadow: "0 30px 70px rgba(0,0,0,0.5)" };
/** 1 until t, then fades to 0. */
const until = (s: number, t: number, d = 0.25) => 1 - on(s, t, d);

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a: string, b: string, k: number) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp01(k)))).join(",")})`; };

// ---------- shared pieces ----------
const Extruded: React.FC<{ s: number; at: number; text: string; y: number; size: number; color?: string; depth?: number; dark?: string }> = ({ s, at, text, y, size, color = SKY, depth = 22, dark = "#0B3A57" }) => {
  const a = pop(s, at, 0.7);
  const sh = Array.from({ length: depth }, (_, i) => `${i + 1}px ${i + 1}px 0 ${i < depth - 4 ? dark : "#061a28"}`).join(",");
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, perspective: 1400, textAlign: "center" }}>
      <div style={{ display: "inline-block", fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: 1, color, opacity: clamp01(a * 2), transform: `rotateY(${lerp(-70, -12, clamp01(a)) + 6 * Math.sin(s * 0.8)}deg) rotateX(${8 + 3 * Math.cos(s * 0.6)}deg) scale(${Math.max(0, a)})`, textShadow: `${sh}, 0 0 90px ${color}88`, whiteSpace: "nowrap" }}>{text}</div>
    </div>
  );
};
const Card: React.FC<{ s: number; at: number; x: number; y: number; w: number; h: number; children: React.ReactNode; from?: number; border?: string; bg?: string }> = ({ s, at, x, y, w, h, children, from = 0, border, bg }) => {
  const a = on(s, at, 0.5);
  return (
    <div style={{ ...glass, ...(border ? { border: `3px solid ${border}`, boxShadow: `0 0 40px ${border}40, 0 30px 70px rgba(0,0,0,0.5)` } : {}), ...(bg ? { background: bg } : {}), position: "absolute", left: x, top: y, width: w, height: h, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: a, transform: `translate(${lerp(from, 0, a)}px, ${lerp(from ? 0 : 40, 0, a)}px)`, textAlign: "center" }}>{children}</div>
  );
};
const Big: React.FC<{ children: React.ReactNode; size?: number; color?: string }> = ({ children, size = 72, color = "#fff" }) => <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: 1.05, letterSpacing: "-0.02em", color }}>{children}</div>;
const Sub: React.FC<{ children: React.ReactNode; color?: string; size?: number }> = ({ children, color = "rgba(255,255,255,0.72)", size = 26 }) => <div style={{ fontFamily: MONO, fontSize: size, letterSpacing: "0.14em", textTransform: "uppercase", color, marginTop: 10 }}>{children}</div>;
/** Mono line of small caps, centred. */
const Mono: React.FC<{ s: number; at: number; y: number; children: React.ReactNode; color?: string; size?: number; out?: number }> = ({ s, at, y, children, color = "rgba(255,255,255,0.85)", size = 30, out }) => (
  <div style={{ position: "absolute", left: 40, right: 40, top: y, textAlign: "center", fontFamily: MONO, fontSize: size, letterSpacing: "0.16em", textTransform: "uppercase", color, opacity: on(s, at, 0.35) * (out === undefined ? 1 : until(s, out)), transform: `translateY(${lerp(16, 0, on(s, at, 0.35))}px)` }}>{children}</div>
);
/** Big pill label (PACKING / CRACKING). */
const Pill: React.FC<{ s: number; at: number; y: number; text: string; color: string; out?: number; size?: number }> = ({ s, at, y, text, color, out, size = 76 }) => {
  const a = pop(s, at, 0.5);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: clamp01(a) * (out === undefined ? 1 : until(s, out)) }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: size, letterSpacing: "0.02em", color: INK, background: color, borderRadius: 999, padding: `${size * 0.18}px ${size * 0.6}px`, boxShadow: `0 0 60px ${color}99`, transform: `scale(${Math.max(0, a)})` }}>{text}</div>
    </div>
  );
};
/** "UPSC Unique Ranger" text watermark on every frame: light, top-right. */
const Watermark: React.FC = () => (
  <div style={{ position: "absolute", right: 56, top: 92, fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: "0.03em", color: "rgba(255,255,255,0.55)", textShadow: "0 1px 6px rgba(0,0,0,0.5)" }}>UPSC Unique Ranger</div>
);
const Person: React.FC<{ x: number; y: number; size: number; color: string; opacity?: number }> = ({ x, y, size, color, opacity = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${size / 100})`} opacity={opacity}>
    <circle cx={0} cy={-62} r={22} fill={color} />
    <path d="M-34 0 Q-34 -34 0 -34 Q34 -34 34 0 Z" fill={color} />
  </g>
);

// ---------- the voter board (3D, CSS) ----------
const N = 5;
const FAIR = Array.from({ length: N }, () => [0, 1, 2, 3, 4]);
// red party's map: district 0 packs 5 blue; districts 1-3 crack the rest of blue (2 blue vs 3 red each); district 4: 4 blue + 1 red
const GERRY = [[0, 1, 1, 1, 1], [0, 2, 2, 2, 1], [0, 4, 3, 2, 2], [0, 4, 3, 3, 3], [0, 4, 4, 4, 3]];
const IS_BLUE = (_r: number, c: number) => c < 3;
const WIN_FAIR = [SKY, SKY, SKY, CORAL, CORAL];
const WIN_GERRY = [SKY, CORAL, CORAL, CORAL, SKY];
type Edge = { x1: number; y1: number; x2: number; y2: number; a: number; b: number; i: number };
const edgesOf = (L: number[][]): Edge[] => {
  const out: Omit<Edge, "i">[] = [];
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    if (c < N - 1 && L[r][c] !== L[r][c + 1]) out.push({ x1: c + 1, y1: r, x2: c + 1, y2: r + 1, a: L[r][c], b: L[r][c + 1] });
    if (r < N - 1 && L[r][c] !== L[r + 1][c]) out.push({ x1: c, y1: r + 1, x2: c + 1, y2: r + 1, a: L[r][c], b: L[r + 1][c] });
  }
  return out.map((e, i) => ({ ...e, i }));
};
const E_FAIR = edgesOf(FAIR), E_GERRY = edgesOf(GERRY);

type BoardP = {
  s: number; y?: number; S?: number;
  dropAt?: number; blueAt?: number; redAt?: number;
  fair?: number; fairFill?: number[];
  gerry?: (e: Edge) => number; gerryFill?: number[]; lineColor?: string;
  pulse?: (r: number, c: number) => number; dim?: number;
};
const Board: React.FC<BoardP> = ({ s, y = 400, S = 120, dropAt, blueAt, redAt, fair = 0, fairFill, gerry, gerryFill, lineColor = CORAL, pulse, dim = 0 }) => {
  const W = N * S;
  const rz = -38 + 5 * Math.sin(s * 0.45), rx = 54 + 2 * Math.cos(s * 0.33);
  const fairK = (i: number) => clamp01((fair - (i / E_FAIR.length) * 0.6) / 0.4);
  const line = (e: Edge, k: number, color: string, key: string) => k <= 0 ? null : (
    <g key={key}>
      <line x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2} stroke={color} strokeOpacity={0.6} strokeWidth={0.24} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - k} />
      <line x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2} stroke="#fff" strokeWidth={0.08} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - k} />
    </g>
  );
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, height: 700, perspective: 1900, display: "flex", justifyContent: "center", alignItems: "center", opacity: 1 - dim }}>
      <div style={{ position: "relative", width: W, height: W, transformStyle: "preserve-3d", transform: `rotateX(${rx}deg) rotateZ(${rz}deg)` }}>
        {/* slab: top, near (bottom) side, near (left) side */}
        <div style={{ position: "absolute", left: -24, top: -24, width: W + 48, height: W + 48, background: "linear-gradient(135deg,#17283B,#0B1420)", border: `2px solid ${SKY}55`, borderRadius: 14, boxShadow: `0 0 90px ${SKY}22` }} />
        <div style={{ position: "absolute", left: -24, top: W + 24, width: W + 48, height: 34, background: "linear-gradient(#0F1C2B,#060B12)", transformOrigin: "top", transform: "rotateX(-90deg)" }} />
        <div style={{ position: "absolute", left: -24, top: -24, width: 34, height: W + 48, background: "linear-gradient(90deg,#0A1520,#13243A)", transformOrigin: "left", transform: "rotateY(90deg)" }} />
        <svg viewBox={`0 0 ${N} ${N}`} style={{ position: "absolute", left: 0, top: 0, width: W, height: W, overflow: "visible", transform: "translateZ(1px)" }}>
          {Array.from({ length: N * N }, (_, i) => {
            const r = Math.floor(i / N), c = i % N;
            const ff = fairFill ? fairFill[FAIR[r][c]] : 0, gf = gerryFill ? gerryFill[GERRY[r][c]] : 0;
            return (
              <g key={i}>
                <rect x={c + 0.04} y={r + 0.04} width={0.92} height={0.92} rx={0.08} fill="rgba(255,255,255,0.035)" />
                {ff > 0 ? <rect x={c} y={r} width={1} height={1} fill={WIN_FAIR[FAIR[r][c]]} opacity={0.5 * ff} /> : null}
                {gf > 0 ? <rect x={c} y={r} width={1} height={1} fill={WIN_GERRY[GERRY[r][c]]} opacity={0.5 * gf} /> : null}
              </g>
            );
          })}
          <rect x={0} y={0} width={N} height={N} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={0.04} />
          {E_FAIR.map((e) => line(e, fairK(e.i), GREEN, `f${e.i}`))}
          {gerry ? E_GERRY.map((e) => line(e, gerry(e), lineColor, `g${e.i}`)) : null}
        </svg>
        {Array.from({ length: N * N }, (_, i) => {
          const r = Math.floor(i / N), c = i % N;
          const t0 = dropAt === undefined ? -999 : dropAt + (((r * 3 + c * 7) % 25) / 25) * 0.9;
          if (s < t0) return null;
          const z = dropAt === undefined ? 0 : 300 * drop((s - t0) / 0.5);
          const blue = IS_BLUE(r, c);
          const ck = blue ? (blueAt === undefined ? 1 : on(s, blueAt, 0.35)) : (redAt === undefined ? 1 : on(s, redAt, 0.35));
          const col = mix("#7D8A9C", blue ? SKY : CORAL, ck);
          const side = mix("#3A4350", blue ? "#1B5F86" : "#8A2F2F", ck);
          const pu = pulse ? pulse(r, c) : 0;
          const d = S * 0.6;
          return (
            <div key={i} style={{ position: "absolute", left: c * S + (S - d) / 2, top: r * S + (S - d) / 2, width: d, height: d, transformStyle: "preserve-3d", transform: `translateZ(${z + 30 * pu}px)` }}>
              {[0, 1, 2, 3, 4, 5, 6].map((k) => (
                <div key={k} style={{ position: "absolute", inset: 0, borderRadius: "50%", transform: `translateZ(${k * 4}px)`, background: k < 6 ? side : `radial-gradient(circle at 35% 32%, ${mix(blue ? SKY : CORAL, "#FFFFFF", 0.45 * ck)}, ${col} 60%)`, boxShadow: k === 6 ? `inset 0 0 0 6px rgba(255,255,255,0.28)${pu > 0 || ck > 0 ? `, 0 0 ${18 + 40 * pu}px ${blue ? SKY : CORAL}${pu > 0 ? "" : "55"}` : ""}` : undefined }} />
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** Two seat counters side by side. */
const Score: React.FC<{ s: number; y: number; blue: number; red: number; ka: number; kb: number; blueSub?: string; redSub?: string; flash?: number }> = ({ y, blue, red, ka, kb, blueSub, redSub, flash = 0 }) => {
  const box = (n: number, label: string, color: string, k: number, sub?: string) => (
    <div style={{ width: 400, height: 150, borderRadius: 24, border: `3px solid ${color}`, background: `rgba(5,8,15,0.8)`, boxShadow: `0 0 ${30 + 60 * flash}px ${color}${flash > 0 ? "" : "55"}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 24, opacity: k, transform: `translateY(${lerp(24, 0, k)}px)` }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 104, lineHeight: 1, color }}>{n}</div>
      <div style={{ textAlign: "left" }}>
        <div style={{ fontFamily: MONO, fontSize: 28, letterSpacing: "0.14em", color: "#fff" }}>{label}</div>
        <div style={{ fontFamily: MONO, fontSize: 24, letterSpacing: "0.1em", color: "rgba(255,255,255,0.65)", marginTop: 6 }}>{sub ?? "SEATS"}</div>
      </div>
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", gap: 40 }}>
      {box(blue, "BLUE", SKY, ka, blueSub)}
      {box(red, "RED", CORAL, kb, redSub)}
    </div>
  );
};

/** 60 / 40 vote bar. */
const VoteBar: React.FC<{ s: number; at: number; y: number; out?: number }> = ({ s, at, y, out }) => {
  const g = easeOut((s - at) / 0.8);
  return (
    <div style={{ position: "absolute", left: 110, width: 860, top: y, opacity: on(s, at, 0.3) * (out === undefined ? 1 : until(s, out)) }}>
      <div style={{ display: "flex", height: 54, borderRadius: 27, overflow: "hidden", background: "#1C2A3A" }}>
        <div style={{ width: `${60 * g}%`, background: SKY, boxShadow: `0 0 30px ${SKY}` }} />
        <div style={{ width: `${40 * g}%`, background: CORAL, marginLeft: "auto" }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12, fontFamily: MONO, fontSize: 28, letterSpacing: "0.12em" }}>
        <span style={{ color: SKY }}>BLUE 60% VOTES</span><span style={{ color: CORAL }}>RED 40% VOTES</span>
      </div>
    </div>
  );
};

/** Hemicycle whose rows grow; the first `gold` share of each row lights gold. */
const SeatArc: React.FC<{ x: number; y: number; w: number; rows: number; gold?: number; opacity?: number }> = ({ x, y, w, rows, gold = 0, opacity = 1 }) => {
  const seats: { x: number; y: number; a: number; o: number }[] = [];
  for (let r = 0; r < 8; r++) {
    const R = 130 + r * 36, n = 12 + r * 5, o = clamp01(rows - r);
    if (o <= 0) continue;
    for (let i = 0; i < n; i++) { const th = Math.PI * (i / (n - 1)); seats.push({ x: 400 - R * Math.cos(th), y: 420 - R * Math.sin(th), a: i / (n - 1), o }); }
  }
  return (
    <svg viewBox="0 0 800 440" style={{ position: "absolute", left: x, top: y, width: w, overflow: "visible", opacity }}>
      {seats.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={11 * p.o} fill={p.a <= gold - 1e-6 ? GOLD : SKY} opacity={0.35 + 0.65 * p.o} />)}
    </svg>
  );
};

/** Isometric city blocks that grow. */
const City: React.FC<{ s: number; grow: number; y: number }> = ({ s, grow, y }) => {
  const n = 5, T = 84;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, height: 600, perspective: 1600, display: "flex", justifyContent: "center", alignItems: "center" }}>
      <div style={{ position: "relative", width: n * T, height: n * T, transformStyle: "preserve-3d", transform: `rotateX(58deg) rotateZ(${-40 + 5 * Math.sin(s * 0.5)}deg)` }}>
        <div style={{ position: "absolute", inset: -30, background: "#0F1B29", border: `2px solid ${GOLD}55`, borderRadius: 10 }} />
        {Array.from({ length: n * n }, (_, i) => {
          const r = Math.floor(i / n), c = i % n;
          const dist = Math.hypot(r - 2, c - 2);
          const full = 40 + (4 - dist) * 50 + ((r * 7 + c * 3) % 4) * 18;
          const k = clamp01(grow * 1.6 - dist * 0.18);
          const h = lerp(10, full, easeOut(k));
          return (
            <div key={i} style={{ position: "absolute", left: c * T + 8, top: r * T + 8, width: T - 16, height: T - 16, transformStyle: "preserve-3d" }}>
              <div style={{ position: "absolute", inset: 0, background: `linear-gradient(135deg, ${GOLD}, #B8892F)`, transform: `translateZ(${h}px)`, boxShadow: `0 0 18px ${GOLD}44` }} />
              <div style={{ position: "absolute", left: 0, top: T - 16, width: T - 16, height: h, background: "repeating-linear-gradient(#7A5A1C 0 10px, #F5D88A 10px 13px)", transformOrigin: "top", transform: "rotateX(-90deg)" }} />
              <div style={{ position: "absolute", left: 0, top: 0, width: h, height: T - 16, background: "#5E4515", transformOrigin: "left", transform: "rotateY(90deg)" }} />
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** 1812 district that turns into a salamander. */
const Salamander: React.FC<{ s: number; at: number; beast: number; x: number; y: number; w: number }> = ({ s, at, beast, x, y, w }) => {
  const d = on(s, at, 1.0), b = on(s, beast, 0.6);
  const spine = "M200 360 C300 260 420 260 500 330 S700 420 800 330";
  const stroke = (path: string, width: number, k: number, key: string) => (
    <g key={key}>
      <path d={path} fill="none" stroke={GOLD} strokeWidth={width + 10} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - k} style={{ filter: `drop-shadow(0 0 14px ${GOLD})` }} />
      <path d={path} fill="none" stroke="#1D2C3F" strokeWidth={width} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - k} />
    </g>
  );
  return (
    <svg viewBox="0 0 960 600" style={{ position: "absolute", left: x, top: y, width: w, overflow: "visible" }}>
      {/* legs and tail first (under the body), then the body, then the head */}
      {[["M312 300 L270 205", 0], ["M340 320 L330 420", 0.08], ["M660 380 L640 480", 0.16], ["M690 360 L735 275", 0.24]].map(([p, dl], i) => stroke(p as string, 34, clamp01((b - (dl as number)) * 2.2), `l${i}`))}
      {stroke("M200 360 C150 410 100 460 40 440", 46, clamp01(b * 1.6), "tail")}
      {stroke(spine, 92, d, "body")}
      <g opacity={b} transform={`translate(845 300) rotate(-38) scale(${lerp(0.6, 1, b)})`}>
        <ellipse cx={0} cy={0} rx={72} ry={48} fill="#1D2C3F" stroke={GOLD} strokeWidth={5} style={{ filter: `drop-shadow(0 0 14px ${GOLD})` }} />
        <circle cx={26} cy={-14} r={10} fill="#fff" /><circle cx={29} cy={-14} r={5} fill={INK} />
      </g>
      <text x={500} y={345} textAnchor="middle" fontFamily="Geist Mono, monospace" fontSize={26} letterSpacing={4} fill="rgba(255,255,255,0.75)" opacity={d * (1 - b)}>ONE DISTRICT</text>
    </svg>
  );
};

/** Balance scale; tilt in degrees (negative = left side down). */
const Balance: React.FC<{ s: number; at: number; tilt: number; x: number; y: number; w: number }> = ({ s, at, tilt, x, y, w }) => {
  const a = on(s, at, 0.5);
  const th = (tilt * Math.PI) / 180, L = 230;
  const lx = 400 - L * Math.cos(th), ly = 170 - L * Math.sin(th), rx = 400 + L * Math.cos(th), ry = 170 + L * Math.sin(th);
  const pan = (px: number, py: number, label: string, color: string, size: number) => (
    <g>
      <line x1={px} y1={py} x2={px - 80} y2={py + 150} stroke="#fff" strokeOpacity={0.6} strokeWidth={3} />
      <line x1={px} y1={py} x2={px + 80} y2={py + 150} stroke="#fff" strokeOpacity={0.6} strokeWidth={3} />
      <path d={`M${px - 110} ${py + 150} Q${px} ${py + 215} ${px + 110} ${py + 150} Z`} fill={`${color}33`} stroke={color} strokeWidth={4} />
      <rect x={px - size / 2} y={py + 150 - size * 0.9} width={size} height={size * 0.9} rx={10} fill={color} />
      <text x={px} y={py + 150 - size * 0.9 / 2 + 11} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={30} fill={INK}>{label}</text>
    </g>
  );
  return (
    <svg viewBox="0 0 800 560" style={{ position: "absolute", left: x, top: y, width: w, overflow: "visible", opacity: a }}>
      <path d="M400 170 L400 500 M300 520 L500 520" stroke={GOLD} strokeWidth={14} strokeLinecap="round" />
      <path d="M370 500 L430 500 L450 520 L350 520 Z" fill={GOLD} />
      <line x1={lx} y1={ly} x2={rx} y2={ry} stroke={GOLD} strokeWidth={12} strokeLinecap="round" />
      <circle cx={400} cy={170} r={18} fill={GOLD} />
      {pan(lx, ly, "1 VOTE", SKY, 170)}
      {pan(rx, ry, "1 VOTE", CORAL, 124)}
    </svg>
  );
};

/** Semicircular gauge; v = 0 (low) … 1 (high). */
const Gauge: React.FC<{ v: number; x: number; y: number; w: number; opacity: number }> = ({ v, x, y, w, opacity }) => {
  const th = Math.PI * (1 - v), R = 300;
  const arc = (a0: number, a1: number) => `M${400 + R * Math.cos(Math.PI * (1 - a0))} ${360 - R * Math.sin(Math.PI * (1 - a0))} A${R} ${R} 0 0 1 ${400 + R * Math.cos(Math.PI * (1 - a1))} ${360 - R * Math.sin(Math.PI * (1 - a1))}`;
  return (
    <svg viewBox="0 0 800 440" style={{ position: "absolute", left: x, top: y, width: w, overflow: "visible", opacity }}>
      <path d={arc(0, 0.33)} stroke={CORAL} strokeWidth={46} fill="none" />
      <path d={arc(0.34, 0.66)} stroke={GOLD} strokeWidth={46} fill="none" />
      <path d={arc(0.67, 1)} stroke={GREEN} strokeWidth={46} fill="none" />
      <line x1={400} y1={360} x2={400 + 250 * Math.cos(th)} y2={360 - 250 * Math.sin(th)} stroke="#fff" strokeWidth={14} strokeLinecap="round" style={{ filter: "drop-shadow(0 0 12px #fff)" }} />
      <circle cx={400} cy={360} r={26} fill="#fff" />
      <text x={110} y={425} textAnchor="middle" fontFamily="Geist Mono, monospace" fontSize={30} letterSpacing={4} fill={CORAL}>LOW</text>
      <text x={690} y={425} textAnchor="middle" fontFamily="Geist Mono, monospace" fontSize={30} letterSpacing={4} fill={GREEN}>HIGH</text>
    </svg>
  );
};

/** Arrow between two points with a draw-on. */
const Arrow: React.FC<{ from: [number, number]; to: [number, number]; k: number; color: string; bend?: number }> = ({ from, to, k, color, bend = -120 }) => {
  const mx = (from[0] + to[0]) / 2, my = (from[1] + to[1]) / 2 + bend;
  const ang = Math.atan2(to[1] - my, to[0] - mx);
  const h = (a: number) => `${to[0] - 40 * Math.cos(ang + a)} ${to[1] - 40 * Math.sin(ang + a)}`;
  return (
    <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: 1080, height: 1920, overflow: "visible" }}>
      <path d={`M${from[0]} ${from[1]} Q${mx} ${my} ${to[0]} ${to[1]}`} fill="none" stroke={color} strokeWidth={12} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - k} style={{ filter: `drop-shadow(0 0 12px ${color})` }} />
      <path d={`M${h(0.5)} L${to[0]} ${to[1]} L${h(-0.5)}`} fill="none" stroke={color} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" opacity={clamp01((k - 0.9) * 10)} />
    </svg>
  );
};

// ---------- India 3D map shots ----------
type XY = [number, number];
type Pcs = { pcs: { name: string; rings: XY[][] }[] };
let pcsP: Promise<{ now: XY[][]; old: XY[][] }> | null = null;
const loadPcs = () => (pcsP ??= Promise.all([
  fetch(staticFile("geo/pcs-ap-ts.json")).then((r) => r.json() as Promise<Pcs>),
  fetch(staticFile("geo/pcs-ap-old.json")).then((r) => r.json() as Promise<Pcs>),
]).then(([n, o]) => ({ now: n.pcs.flatMap((p) => p.rings), old: o.pcs.flatMap((p) => p.rings) })));
const PcMap: React.FC<{ spec: (pcs: { now: XY[][]; old: XY[][] }) => MapShotSpec }> = ({ spec }) => {
  const [h] = useState(() => delayRender("pcs"));
  const [pcs, setPcs] = useState<{ now: XY[][]; old: XY[][] } | null>(null);
  useEffect(() => { loadPcs().then((p) => { setPcs(p); continueRender(h); }).catch((e) => cancelRender(e)); }, [h]);
  return pcs ? <MapShot spec={spec(pcs)} fast /> : null;
};
const AP = "Andhra Pradesh", TS = "Telangana";
const TELUGU = camAt(80.2, 16.6, [4, 15, 14], 32);
const INDIA_CAM = camAt(80, 23, [0, 40, 30], 32);
const BORDERS = { color: "#FFFFFF", width: 1.1, opacity: 0.55 };
const topShade = <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 460, background: "linear-gradient(rgba(5,8,15,0.8), transparent)" }} />;
const US_FULL = { pos: [3, 92, 70] as [number, number, number], look: [2, 0, 2] as [number, number, number], fov: 40 };
const US_MA = { pos: [20.5, 30, 20] as [number, number, number], look: [18.6, 0, -4.6] as [number, number, number], fov: 40 };

// ---------- the example (one continuous board, 55.50 → 84.59) ----------
const PACK = (e: Edge) => e.a === 0 || e.b === 0;
const exampleBoard = (s: number) => {
  const toggle = s >= 82.95 ? Math.floor((s - 82.95) / 0.75) % 2 : -1; // 0 = fair, 1 = red's map
  const fairOut = 1 - on(s, 65.25, 0.4);
  const fair = toggle === 0 ? 1 : toggle === 1 ? 0 : on(s, 61.3, 0.9) * fairOut;
  const fairFill = toggle === 0 ? [1, 1, 1, 1, 1] : toggle === 1 ? [0, 0, 0, 0, 0] : [0, 1, 2, 3, 4].map((d) => on(s, d < 3 ? 62.44 : 63.71, 0.4) * fairOut);
  const gerry = (e: Edge) => toggle === 0 ? 0 : toggle === 1 ? 1 : PACK(e) ? clamp01((s - 67.4) / 1.0) : clamp01((s - 71.8 - (e.i % 9) * 0.14) / 0.6);
  const gerryFill = toggle === 0 ? [0, 0, 0, 0, 0] : toggle === 1 ? [1, 1, 1, 1, 1] : [on(s, 69.3, 0.4), on(s, 76.9, 0.3), on(s, 77.05, 0.3), on(s, 77.2, 0.3), on(s, 77.35, 0.3)];
  const pulse = (r: number, c: number) => {
    const g = GERRY[r][c];
    if (g === 0 && s > 68.4 && s < 70.4) return Math.abs(Math.sin((s - 68.4 - r * 0.12) * Math.PI * 2.2)) * (1 - on(s, 70.0, 0.4));
    if (IS_BLUE(r, c) && g >= 1 && g <= 3 && s > 74.44 && s < 76.3) return Math.abs(Math.sin((s - 74.44 - c * 0.1) * Math.PI * 2.2)) * (1 - on(s, 75.9, 0.4));
    return 0;
  };
  return <Board s={s} y={410} dropAt={56.99} blueAt={58.34} redAt={59.35} fair={fair} fairFill={fairFill} gerry={gerry} gerryFill={gerryFill} pulse={pulse} />;
};
const StatRow: React.FC<{ s: number; y: number; out: number }> = ({ s, y, out }) => {
  const pill = (text: string, at: number, color: string) => {
    const a = pop(s, at, 0.45);
    return <div key={text} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, color: "#fff", border: `3px solid ${color}`, background: `${color}26`, borderRadius: 999, padding: "12px 26px", opacity: clamp01(a), transform: `scale(${Math.max(0, a)})`, boxShadow: `0 0 30px ${color}44`, whiteSpace: "nowrap" }}>{text}</div>;
  };
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", gap: 18, opacity: until(s, out) }}>
      {pill("25 VOTERS", 56.99, "#9AA7B8")}{pill("15 BLUE", 58.34, SKY)}{pill("10 RED", 59.35, CORAL)}{pill("5 SEATS", 60.27, GOLD)}
    </div>
  );
};
const CheckRow: React.FC<{ s: number; y: number }> = ({ s, y }) => {
  const pill = (text: string, at: number, color: string) => {
    const a = pop(s, at, 0.45);
    return <div key={text} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 38, color: "#fff", border: `3px solid ${color}`, background: `${color}26`, borderRadius: 999, padding: "12px 26px", opacity: clamp01(a), transform: `scale(${Math.max(0, a)})`, boxShadow: `0 0 30px ${color}44`, whiteSpace: "nowrap" }}>{text}</div>;
  };
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", gap: 18 }}>
      {pill("VOTERS ✓", 80.58, GREEN)}{pill("VOTES ✓", 81.79, GREEN)}{pill("LINES ✗", 82.95, CORAL)}
    </div>
  );
};

export const SHOTS: Shot[] = [
  // "Same voters. | Same votes. | Kaani election result maaripotundi. | Ela? | Okka trick tho — | Gerrymandering."
  { id: "hook", t: [0, 7.72], render: (s) => {
    const flip = s >= 4.2;
    const fairOut = 1 - on(s, 3.6, 0.3);
    return (
      <>
        <Stage s={s} hue={SKY} />
        <Board s={s} y={420} dropAt={0.05} fair={on(s, 2.55, 0.6) * fairOut} fairFill={[0, 1, 2, 3, 4].map(() => on(s, 3.0, 0.3) * fairOut)} gerry={() => on(s, 3.75, 0.5)} gerryFill={[0, 1, 2, 3, 4].map(() => on(s, 4.2, 0.3))} dim={0.62 * on(s, 4.62, 0.4)} />
        <div style={{ opacity: until(s, 1.2) }}><Kinetic text="SAME *VOTERS*" s={s} at={0.05} y={190} size={104} /></div>
        <div style={{ opacity: until(s, 2.45) }}><Kinetic text="SAME *VOTES*" s={s} at={1.25} y={190} size={104} /></div>
        <VoteBar s={s} at={1.35} y={340} out={2.9} />
        <div style={{ opacity: until(s, 4.6) }}><Kinetic text="ELECTION *RESULT*" s={s} at={2.5} y={190} size={96} /></div>
        <div style={{ opacity: until(s, 4.6) }}><Score s={s} y={330} blue={flip ? 2 : 3} red={flip ? 3 : 2} ka={on(s, 3.0, 0.3)} kb={on(s, 3.0, 0.3)} flash={on(s, 4.2, 0.1) * (1 - on(s, 4.35, 0.5))} /></div>
        <div style={{ opacity: until(s, 5.3) }}><Kinetic text="*ELA?*" s={s} at={4.64} y={560} size={230} /></div>
        <div style={{ opacity: until(s, 6.46) }}><Kinetic text="OKKA *TRICK*" s={s} at={5.34} y={600} size={150} /></div>
        <Extruded s={s} at={6.5} text="GERRYMANDERING" y={620} size={92} />
        <Mono s={s} at={6.9} y={780} color={GOLD}>Boundaries drawn to win</Mono>
      </>
    );
  } },
  // "Ippudu India lo Delimitation pedda debate."
  { id: "debate", t: [7.72, 10.86], render: (s, p) => (
    <>
      <MapShot fast spec={{ cam: move(INDIA_CAM, p, { push: 0.25, orbit: 0.25 }), look: { dimOthers: 0.8 }, outline: { color: "#FFFFFF", width: 1.5, glow: true }, borders: { color: SKY, width: 1.3, opacity: 0.35 + 0.5 * sm(p, 0.2, 0.7) }, fog: [60, 130], clouds: 0.25 }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 760, background: "linear-gradient(rgba(5,8,15,0.92) 55%, transparent)" }} />
      <Chip text="India · 2026" s={s} at={7.75} y={230} color={GOLD} solid />
      <Kinetic text="*DELIMITATION*" s={s} at={8.1} y={330} size={124} />
      <Chip text="Pedda debate" s={s} at={9.2} y={500} color={CORAL} solid size={34} />
    </>
  ) },
  // "Lok Sabha seats ni 543 nunchi | 800 paina ki penche bill Parliament mundu undi."
  { id: "seats", t: [10.86, 17.01], render: (s) => {
    const k = easeOut((s - 13.82) / 1.6);
    const n = Math.round(lerp(543, 800, k));
    return (
      <>
        <Stage s={s} />
        <Chip text="Lok Sabha seats" s={s} at={10.9} y={230} solid />
        <div style={{ position: "absolute", left: 0, right: 0, top: 330, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 240, lineHeight: 1, color: s >= 13.82 ? GOLD : "#fff", textShadow: `0 0 70px ${s >= 13.82 ? GOLD : SKY}66`, opacity: on(s, 10.95, 0.4) }}>
          {n}{k >= 0.99 ? <span style={{ fontSize: 170 }}>+</span> : null}
        </div>
        <SeatArc x={140} y={640} w={800} rows={on(s, 10.95, 0.8) * 5 + 3 * k} />
        <Card s={s} at={15.8} x={190} y={940} w={700} h={130} border={GOLD} bg="rgba(5,8,15,0.85)"><Big size={46}>Bill in <span style={{ color: GOLD }}>Parliament</span></Big></Card>
      </>
    );
  } },
  // "Women ki 33% reservation kuda | delimitation tarvate amalu lo vastundi."
  { id: "women", t: [17.01, 22.15], render: (s) => (
    <>
      <Stage s={s} hue={GOLD} />
      <Chip text="Women's reservation" s={s} at={17.05} y={230} color={GOLD} solid />
      <div style={{ position: "absolute", left: 0, right: 0, top: 320, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 220, lineHeight: 1, color: GOLD, textShadow: `0 0 70px ${GOLD}66`, opacity: on(s, 17.3, 0.4) }}><Count s={s} at={17.3} dur={1.2} to={33} />%</div>
      <SeatArc x={190} y={560} w={700} rows={8} gold={easeOut((s - 17.6) / 1.4) / 3} opacity={on(s, 17.2, 0.4) * until(s, 19.5, 0.4)} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", justifyContent: "center", alignItems: "center", gap: 26, opacity: on(s, 19.55, 0.4) }}>
        <div style={{ ...glass, border: `3px solid ${SKY}`, padding: "26px 30px", textAlign: "center" }}><div style={{ fontFamily: MONO, fontSize: 26, color: SKY, letterSpacing: "0.14em" }}>FIRST</div><div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 50, color: "#fff" }}>Delimitation</div></div>
        <svg width={90} height={60} viewBox="0 0 90 60" style={{ opacity: on(s, 19.9, 0.3) }}><path d="M5 30 L80 30 M58 10 L80 30 L58 50" fill="none" stroke={GOLD} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /></svg>
        <div style={{ ...glass, border: `3px solid ${GOLD}`, padding: "26px 30px", textAlign: "center", opacity: on(s, 20.1, 0.4) }}><div style={{ fontFamily: MONO, fontSize: 26, color: GOLD, letterSpacing: "0.14em" }}>THEN</div><div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 50, color: "#fff" }}>33% for women</div></div>
      </div>
    </>
  ) },
  // "Asalu Delimitation ante enti?"
  { id: "what", t: [22.15, 24.56], render: (s) => (
    <>
      <Stage s={s} />
      <Kinetic text="*DELIMITATION*" s={s} at={22.2} y={330} size={124} />
      <Extruded s={s} at={22.6} text="?" y={480} size={420} color={GOLD} dark="#5A4310" />
    </>
  ) },
  // "Population maaruthundi — | cities perugutayi, | prajalu migrate avutharu."
  { id: "population", t: [24.56, 28.56], render: (s) => (
    <>
      <Stage s={s} hue={GOLD} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 220, display: "flex", justifyContent: "center", gap: 18 }}>
        {[["POPULATION ↑", 24.61, GOLD], ["CITIES ↑", 25.99, SKY], ["MIGRATION →", 27.11, GREEN]].map(([t, at, c]) => {
          const a = pop(s, at as number, 0.45);
          return <div key={t as string} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 38, color: "#fff", border: `3px solid ${c}`, background: `${c}26`, borderRadius: 999, padding: "12px 24px", opacity: clamp01(a), transform: `scale(${Math.max(0, a)})`, whiteSpace: "nowrap" }}>{t as string}</div>;
        })}
      </div>
      <City s={s} grow={on(s, 25.99, 1.3)} y={380} />
      <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }}>
        {Array.from({ length: 26 }, (_, i) => {
          const appear = on(s, 24.65 + (i % 13) * 0.07, 0.3);
          const side = i % 2 ? 1 : -1;
          const sx = 540 + side * (340 + (i % 5) * 24), sy = 560 + Math.floor(i / 2) * 34;
          const m = easeOut((s - 27.15 - (i % 9) * 0.09) / 1.0);
          const px = lerp(sx, 540 + side * 60, m), py = lerp(sy, 660, m) - Math.sin(m * Math.PI) * 120;
          return <g key={i} opacity={appear * (1 - 0.7 * m)}><Person x={px} y={py + 30} size={46} color={m > 0 ? GREEN : "#fff"} /></g>;
        })}
      </svg>
    </>
  ) },
  // "Anduke census tarvata constituency boundaries ni malli geestharu."
  { id: "redraw", t: [28.56, 32.61], render: (s, p) => (
    <>
      <PcMap spec={(pc) => ({
        cam: move(TELUGU, p, { orbit: 0.3, push: 0.15 }), look: { dimOthers: 0.85, tint: { [AP]: SKY, [TS]: SKY }, tintAmount: 0.1 },
        outline: { color: "#FFFFFF", width: 1.2 }, fog: [22, 55], blur: 0.5,
        lines: [
          { rings: pc.old, color: "#FFB35C", width: 2.2, opacity: 0.9 * (1 - on(s, 30.6, 1.0)), glow: true },
          { rings: pc.now, color: SKY, width: 2.2, opacity: on(s, 30.9, 1.0), glow: true },
        ],
      })} />
      {topShade}
      <Chip text="Census → Redraw" s={s} at={28.62} y={230} color={GOLD} solid />
      <Mono s={s} at={29.0} y={330} color="#FFB35C" out={30.8}>Old boundaries</Mono>
      <Mono s={s} at={31.0} y={330} color={SKY}>New boundaries</Mono>
      <div style={{ position: "absolute", left: 60, top: 1040, fontFamily: MONO, fontSize: 22, letterSpacing: "0.12em", color: "rgba(255,255,255,0.6)", opacity: on(s, 29, 0.5) }}>AP + TELANGANA LOK SABHA SEATS · BEFORE → AFTER 2008</div>
    </>
  ) },
  // "Lok Sabha ki Article 82, | State assemblies ki Article 170."
  { id: "articles", t: [32.61, 37.38], render: (s) => (
    <>
      <Stage s={s} />
      <Card s={s} at={32.7} x={110} y={300} w={860} h={300} border={SKY} from={-120}>
        <Sub color={SKY}>Lok Sabha</Sub><Big size={130} color="#fff">ARTICLE <span style={{ color: SKY }}>82</span></Big>
      </Card>
      <Card s={s} at={34.92} x={110} y={660} w={860} h={300} border={GOLD} from={120}>
        <Sub color={GOLD}>State Assemblies</Sub><Big size={130} color="#fff">ARTICLE <span style={{ color: GOLD }}>170</span></Big>
      </Card>
    </>
  ) },
  // "Kaani aa boundaries ni oka party ki advantage ravalani | deliberate ga geesthe?"
  { id: "deliberate", t: [37.38, 42.58], render: (s) => {
    const dots: { x: number; y: number; red: boolean }[] = [];
    for (let r = 0; r < 9; r++) for (let c = 0; c < 8; c++) dots.push({ x: 175 + c * 104, y: 360 + r * 78, red: ((r * 5 + c * 3) % 7) < 3 });
    const k = clamp01((s - 37.7) / 3.3);
    return (
      <>
        <Stage s={s} hue={CORAL} />
        <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }}>
          <rect x={120} y={310} width={840} height={740} rx={30} fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.3)" strokeWidth={3} opacity={on(s, 37.45, 0.4)} />
          {dots.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={15} fill={d.red ? CORAL : SKY} opacity={on(s, 37.5 + (i % 12) * 0.03, 0.3)} />)}
          <path d="M150 400 C300 330 330 520 250 560 S260 760 420 700 S520 470 640 560 S560 860 760 820 S900 640 930 1000" fill="none" stroke={GOLD} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - k} style={{ filter: `drop-shadow(0 0 16px ${GOLD})` }} />
        </svg>
        <Chip text="One party's advantage" s={s} at={39.25} y={230} color={GOLD} solid />
        <Stamp text="DELIBERATE" s={s} at={41.2} x={540} y={960} rot={-7} size={70} />
      </>
    );
  } },
  // "Adhe Gerrymandering."
  { id: "title", t: [42.58, 44.13], render: (s) => (
    <>
      <Stage s={s} hue={CORAL} />
      <Kinetic text="GERRY- / *MANDERING*" s={s} at={42.62} times={[42.62, 0, 42.9]} y={420} size={148} />
    </>
  ) },
  // "Ee peru 1812 nundi vachindi —"
  { id: "y1812", t: [44.13, 47.2], render: (s) => (
    <>
      <Stage s={s} hue={GOLD} />
      <Chip text="Where the word comes from" s={s} at={44.2} y={250} color={GOLD} solid />
      <Extruded s={s} at={44.4} text="1812" y={460} size={300} color={GOLD} dark="#5A4310" />
    </>
  ) },
  // "America lo Governor Elbridge Gerry approve chesina"
  { id: "usa", t: [47.2, 50.29], render: (s, p) => {
    const k = sm(p, 0.05, 0.85);
    return (
      <>
        <USShot fast hi={["Massachusetts"]} hiLift={0.9 * sm(p, 0.3, 0.7)} cam={{ pos: lerp3(US_FULL.pos, US_MA.pos, k), look: lerp3(US_FULL.look, US_MA.look, k), fov: 40 }} />
        {topShade}
        <Chip text="USA · Massachusetts" s={s} at={47.25} y={230} color={GOLD} solid />
        <Card s={s} at={48.43} x={140} y={330} w={800} h={190} border={GOLD} bg="rgba(5,8,15,0.85)"><Sub color={GOLD}>Governor</Sub><Big size={70}>Elbridge Gerry</Big></Card>
        <div style={{ position: "absolute", left: 60, top: 1040, fontFamily: MONO, fontSize: 22, letterSpacing: "0.12em", color: "rgba(255,255,255,0.6)", opacity: on(s, 47.6, 0.5) }}>TODAY'S STATE BORDERS</div>
      </>
    );
  } },
  // "oka constituency salamander shape lo undi."
  { id: "salamander", t: [50.29, 52.59], render: (s) => (
    <>
      <Stage s={s} hue={GOLD} />
      <Chip text="1812 · one district" s={s} at={50.32} y={250} color={GOLD} solid />
      <Salamander s={s} at={50.32} beast={51.14} x={60} y={420} w={960} />
      <div style={{ opacity: on(s, 51.3, 0.3) }}><Kinetic text="*SALAMANDER* SHAPE" s={s} at={51.3} y={900} size={84} hi={GOLD} /></div>
    </>
  ) },
  // "Gerry | plus salamander — | Gerrymander."
  { id: "formula", t: [52.59, 55.5], render: (s) => (
    <>
      <Stage s={s} hue={SKY} />
      <Card s={s} at={52.64} x={60} y={280} w={400} h={170} border={SKY} from={-100}><Big size={74} color={SKY}>GERRY</Big></Card>
      <div style={{ position: "absolute", left: 460, top: 290, width: 160, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 110, color: "#fff", opacity: on(s, 53.27, 0.3) }}>+</div>
      <Card s={s} at={53.3} x={620} y={280} w={400} h={170} border={GOLD} from={100}><Big size={52} color={GOLD}>SALAMANDER</Big></Card>
      <svg viewBox="0 0 60 60" style={{ position: "absolute", left: 510, top: 500, width: 60, opacity: on(s, 54.2, 0.3) }}><path d="M10 20 L50 20 M10 40 L50 40" stroke="#fff" strokeWidth={8} strokeLinecap="round" /></svg>
      <Extruded s={s} at={54.4} text="GERRYMANDER" y={630} size={124} color={CORAL} dark="#5E1E1E" />
    </>
  ) },
  // "Simple example chuddam. | 25 voters. | 15 blue, | 10 red. | 5 seats. | Fair ga geesthe — | blue 3 seats, | red 2 seats. |
  //  Ippudu red party lines geesthe? | Blue voters lo 5 mandini okate seat lo pettestharu — idi Packing. |
  //  Migilina blue voters ni red ekkuva unna seats lo split chestharu — idi Cracking. | Result? | 40% votes unna red ki 3 seats! |
  //  Voters maaraledu. | Votes maaraledu. | Lines matrame maarayi."
  { id: "example", t: [55.5, 84.59], render: (s) => (
    <>
      <Stage s={s} hue={s > 65 && s < 80 ? CORAL : SKY} />
      {exampleBoard(s)}
      <div style={{ opacity: until(s, 56.9) }}><Chip text="Simple example" s={s} at={55.55} y={230} color={GOLD} solid /></div>
      <StatRow s={s} y={230} out={61.2} />
      <div style={{ opacity: until(s, 65.1) }}><Chip text="Fair map" s={s} at={61.3} y={210} color={GREEN} solid /></div>
      <div style={{ opacity: until(s, 65.1) }}><Score s={s} y={300} blue={3} red={2} ka={on(s, 62.44, 0.35)} kb={on(s, 63.71, 0.35)} /></div>
      <div style={{ opacity: until(s, 67.25) }}><Chip text="Red party draws the lines" s={s} at={65.16} y={230} color={CORAL} solid /></div>
      <Mono s={s} at={67.4} y={220} color={SKY} out={71.6}>5 blue voters → 1 seat</Mono>
      <Pill s={s} at={70.93} y={290} text="PACKING" color={SKY} out={71.6} />
      <Mono s={s} at={71.7} y={220} color={CORAL} out={76.6}>Rest of blue → split up</Mono>
      <Pill s={s} at={75.47} y={290} text="CRACKING" color={CORAL} out={76.6} />
      <div style={{ opacity: until(s, 80.5) }}><Kinetic text="*RESULT?*" s={s} at={76.7} y={180} size={96} /></div>
      <div style={{ opacity: until(s, 80.5) }}><Score s={s} y={320} blue={2} red={3} ka={on(s, 77.44, 0.35)} kb={on(s, 77.44, 0.35)} blueSub="60% VOTES" redSub="40% VOTES" flash={on(s, 77.44, 0.1) * (1 - on(s, 77.6, 0.6))} /></div>
      <CheckRow s={s} y={240} />
    </>
  ) },
  // "Deeni valla em avuthundi?"
  { id: "why", t: [84.59, 86.06], render: (s) => (
    <>
      <Stage s={s} hue={CORAL} />
      <svg viewBox="0 0 400 360" style={{ position: "absolute", left: 340, top: 380, width: 400, transform: `scale(${Math.max(0, pop(s, 84.65, 0.5))})`, filter: `drop-shadow(0 0 30px ${CORAL})` }}>
        <path d="M200 20 L380 340 L20 340 Z" fill={`${CORAL}22`} stroke={CORAL} strokeWidth={16} strokeLinejoin="round" />
        <rect x={188} y={120} width={24} height={120} rx={12} fill="#fff" /><circle cx={200} cy={285} r={16} fill="#fff" />
      </svg>
      <Kinetic text="THE *DAMAGE*" s={s} at={84.9} y={820} size={110} hi={CORAL} />
    </>
  ) },
  // "Every vote ki equal value undadhu."
  { id: "value", t: [86.06, 88.44], render: (s) => (
    <>
      <Stage s={s} />
      <Balance s={s} at={86.1} tilt={lerp(0, -14, easeOut((s - 86.5) / 0.9))} x={140} y={300} w={800} />
      <Kinetic text="1 VOTE *≠* 1 VALUE" s={s} at={86.8} y={900} size={92} hi={CORAL} />
    </>
  ) },
  // "Elections lo real competition thaggipothundi."
  { id: "competition", t: [88.44, 91.13], render: (s) => (
    <>
      <Stage s={s} hue={GOLD} />
      <Chip text="Real competition" s={s} at={88.5} y={250} color={GOLD} solid />
      <Gauge v={lerp(0.85, 0.12, easeOut((s - 89.0) / 1.3))} x={140} y={400} w={800} opacity={on(s, 88.5, 0.4)} />
      <Pill s={s} at={90.2} y={940} text="SAFE SEATS" color={CORAL} size={60} />
    </>
  ) },
  // "Voters politicians ni choose cheyyali — | kaani ikkada politicians voters ni choose chestharu."
  { id: "choose", t: [91.13, 96.57], render: (s) => {
    const rev = on(s, 93.37, 0.3);
    return (
      <>
        <Stage s={s} hue={rev > 0.5 ? CORAL : GREEN} />
        <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }}>
          <g opacity={on(s, 91.2, 0.4)}>
            {[[180, 860], [250, 860], [320, 860], [215, 790], [285, 790], [150, 790], [355, 790]].map(([x, y], i) => <Person key={i} x={x} y={y} size={70} color={SKY} />)}
            <Person x={820} y={830} size={150} color={GOLD} />
            <rect x={740} y={830} width={160} height={90} rx={10} fill="#3A2E14" stroke={GOLD} strokeWidth={4} />
          </g>
        </svg>
        <div style={{ position: "absolute", left: 120, top: 920, width: 300, textAlign: "center", fontFamily: MONO, fontSize: 30, letterSpacing: "0.16em", color: SKY, opacity: on(s, 91.3, 0.4) }}>VOTERS</div>
        <div style={{ position: "absolute", left: 670, top: 940, width: 300, textAlign: "center", fontFamily: MONO, fontSize: 30, letterSpacing: "0.16em", color: GOLD, opacity: on(s, 91.3, 0.4) }}>POLITICIAN</div>
        <div style={{ opacity: 1 - rev }}><Arrow from={[300, 640]} to={[760, 600]} k={on(s, 91.5, 0.8)} color={GREEN} /></div>
        <div style={{ opacity: rev }}><Arrow from={[790, 600]} to={[290, 640]} k={on(s, 93.45, 0.8)} color={CORAL} /></div>
        <div style={{ opacity: 1 - rev }}><Chip text="Voters choose ✓" s={s} at={91.6} y={300} color={GREEN} solid size={40} /></div>
        <div style={{ opacity: rev }}><Chip text="Politicians choose voters ✗" s={s} at={93.4} y={300} color={CORAL} solid size={36} /></div>
      </>
    );
  } },
  // "India lo safeguards unnayi."
  { id: "shield", t: [96.57, 98.27], render: (s) => (
    <>
      <Stage s={s} hue={GREEN} />
      <svg viewBox="0 0 400 460" style={{ position: "absolute", left: 340, top: 320, width: 400, transform: `scale(${Math.max(0, pop(s, 96.65, 0.6))}) rotateY(${10 * Math.sin(s)}deg)`, filter: `drop-shadow(0 0 40px ${GREEN})` }}>
        <path d="M200 20 L370 80 L370 220 Q370 380 200 440 Q30 380 30 220 L30 80 Z" fill={`${GREEN}22`} stroke={GREEN} strokeWidth={16} strokeLinejoin="round" />
        <path d="M120 230 L180 290 L290 170" fill="none" stroke="#fff" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - on(s, 97.0, 0.5)} />
      </svg>
      <Kinetic text="INDIA *SAFEGUARDS*" s={s} at={96.9} y={850} size={96} hi={GREEN} />
    </>
  ) },
  // "Independent Delimitation Commission — | Supreme Court judge nayakatvam lo."
  { id: "commission", t: [98.27, 102.18], render: (s) => (
    <>
      <Stage s={s} hue={SKY} />
      <Chip text="Independent" s={s} at={98.3} y={240} color={GREEN} solid />
      <Card s={s} at={98.4} x={90} y={330} w={900} h={240} border={SKY}><Big size={76}>Delimitation</Big><Big size={76} color={SKY}>Commission</Big></Card>
      <svg viewBox="0 0 200 160" style={{ position: "absolute", left: 440, top: 640, width: 200, opacity: on(s, 100.3, 0.4) }}>
        <path d="M100 10 L100 150 M60 150 L140 150 M30 40 L170 40" stroke={GOLD} strokeWidth={8} strokeLinecap="round" />
        <path d="M30 40 L10 90 L50 90 Z M170 40 L150 90 L190 90 Z" fill={`${GOLD}55`} stroke={GOLD} strokeWidth={5} strokeLinejoin="round" />
      </svg>
      <Card s={s} at={100.3} x={140} y={830} w={800} h={170} border={GOLD} bg="rgba(5,8,15,0.85)"><Sub color={GOLD}>Chair</Sub><Big size={58}>Supreme Court Judge</Big></Card>
    </>
  ) },
  // "Draft maps publish chesi, public objections teesukuntaru."
  { id: "draft", t: [102.18, 105.49], render: (s) => (
    <>
      <Stage s={s} hue={GOLD} />
      <Paper s={s} at={102.25} x={120} y={260} w={840} rot={-1.2} drift={3} lines={[
        { text: "GAZETTE NOTIFICATION", mono: true, center: true, size: 28, color: "#6B5A3A", gap: 0 },
        { text: "Draft delimitation proposals", size: 50, weight: 700, gap: 24, hiAt: 102.7 },
        { text: "Objections and suggestions invited from the public", size: 38, gap: 18, hiAt: 103.7 },
      ]} />
      {[[200, 800, 103.9], [470, 860, 104.15], [740, 790, 104.4]].map(([x, y, at], i) => {
        const a = pop(s, at, 0.45);
        return (
          <div key={i} style={{ position: "absolute", left: x - 120, top: y, width: 240, opacity: clamp01(a), transform: `scale(${Math.max(0, a)})`, fontFamily: SANS, fontWeight: 800, fontSize: 34, color: INK, background: [SKY, GOLD, GREEN][i], borderRadius: 26, padding: "18px 0", textAlign: "center", boxShadow: "0 20px 40px rgba(0,0,0,0.5)" }}>
            {["OBJECTION", "SUGGESTION", "OBJECTION"][i]}
          </div>
        );
      })}
    </>
  ) },
  // "Constituencies compact ga undali, | district boundaries ni respect cheyyali."
  { id: "compact", t: [105.49, 109.77], render: (s) => {
    const dk = on(s, 107.7, 0.8);
    return (
      <>
        <Stage s={s} hue={GREEN} />
        <div style={{ opacity: until(s, 107.6, 0.3) }}>
          <svg viewBox="0 0 1080 700" style={{ position: "absolute", left: 0, top: 300, width: 1080 }}>
            <path d="M170 220 C170 130 300 110 380 150 C450 185 440 330 360 360 C280 390 170 330 170 220 Z" fill={`${GREEN}33`} stroke={GREEN} strokeWidth={10} opacity={on(s, 105.55, 0.4)} />
            <path d="M620 140 C700 120 680 240 760 230 S860 120 900 200 S800 330 880 380 S700 420 660 330 S600 260 620 140 Z" fill={`${CORAL}33`} stroke={CORAL} strokeWidth={10} opacity={on(s, 105.8, 0.4)} />
          </svg>
          <div style={{ position: "absolute", left: 130, top: 720, width: 340, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 52, color: GREEN, opacity: on(s, 105.7, 0.4) }}>COMPACT ✓</div>
          <div style={{ position: "absolute", left: 600, top: 720, width: 340, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 52, color: CORAL, opacity: on(s, 106.0, 0.4) }}>TWISTED ✗</div>
        </div>
        <svg viewBox="0 0 1080 900" style={{ position: "absolute", left: 0, top: 260, width: 1080, opacity: dk }}>
          <rect x={150} y={60} width={780} height={640} rx={40} fill="rgba(255,255,255,0.03)" stroke={GOLD} strokeWidth={8} strokeDasharray="30 18" />
          <path d="M150 330 L560 300 L930 360 M560 300 L520 700" stroke={SKY} strokeWidth={6} fill="none" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - on(s, 108.2, 0.8)} />
          <text x={540} y={40} textAnchor="middle" fontFamily="Geist Mono, monospace" fontSize={32} letterSpacing={5} fill={GOLD}>DISTRICT BOUNDARY</text>
          {[[340, 200], [740, 220], [330, 520], [740, 540]].map(([x, y], i) => <text key={i} x={x} y={y} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={34} fill="rgba(255,255,255,0.8)" opacity={on(s, 108.6 + i * 0.1, 0.4)}>Seat {i + 1}</text>)}
        </svg>
      </>
    );
  } },
  // "Kaani delimitation orders ni | court lo challenge cheyyadam chala kashtam."
  { id: "court", t: [109.77, 113.96], render: (s) => {
    const lk = pop(s, 112.95, 0.45);
    return (
      <>
        <Stage s={s} hue={GOLD} />
        <Paper s={s} at={109.85} x={240} y={240} w={600} rot={2} pad={36} lines={[
          { text: "DELIMITATION ORDER", mono: true, center: true, size: 30, color: "#6B5A3A", gap: 0 },
          { text: "Final · force of law", size: 38, weight: 700, center: true, gap: 14 },
        ]} />
        <svg viewBox="0 0 600 420" style={{ position: "absolute", left: 240, top: 520, width: 600, opacity: on(s, 111.7, 0.4), filter: `drop-shadow(0 0 20px ${SKY}66)` }}>
          <path d="M40 120 L300 20 L560 120 Z" fill="#132235" stroke={SKY} strokeWidth={6} strokeLinejoin="round" />
          {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={80 + i * 100} y={140} width={40} height={200 * on(s, 111.8 + i * 0.08, 0.4)} fill="#fff" opacity={0.85} />)}
          <rect x={30} y={350} width={540} height={34} fill="#132235" stroke={SKY} strokeWidth={6} />
        </svg>
        <div style={{ position: "absolute", left: 470, top: 660, width: 140, height: 150, transform: `scale(${Math.max(0, lk)})`, opacity: clamp01(lk) }}>
          <svg viewBox="0 0 140 150" style={{ width: 140, filter: `drop-shadow(0 0 20px ${CORAL})` }}>
            <path d="M35 70 L35 45 Q35 10 70 10 Q105 10 105 45 L105 70" fill="none" stroke={CORAL} strokeWidth={14} />
            <rect x={15} y={68} width={110} height={78} rx={14} fill={CORAL} />
          </svg>
        </div>
        <Chip text="Article 329(a)" s={s} at={112.2} y={960} color={SKY} size={30} />
      </>
    );
  } },
  // "Anduke process transparent ga undatam chala mukhyam."
  { id: "transparent", t: [113.96, 117.25], render: (s) => {
    const C = 320, a = on(s, 114.0, 0.6);
    const face = (tr: string, i: number) => <div key={i} style={{ position: "absolute", width: C, height: C, background: `${SKY}14`, border: `3px solid ${SKY}AA`, boxShadow: `inset 0 0 40px ${SKY}44`, transform: tr }} />;
    return (
      <>
        <Stage s={s} hue={SKY} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 330, height: 520, perspective: 1500, display: "flex", justifyContent: "center", alignItems: "center", opacity: a }}>
          <div style={{ position: "relative", width: C, height: C, transformStyle: "preserve-3d", transform: `rotateX(${-18}deg) rotateY(${(s - 114) * 40 + 20}deg) scale(${lerp(0.6, 1, a)})` }}>
            {[`translateZ(${C / 2}px)`, `rotateY(180deg) translateZ(${C / 2}px)`, `rotateY(90deg) translateZ(${C / 2}px)`, `rotateY(-90deg) translateZ(${C / 2}px)`, `rotateX(90deg) translateZ(${C / 2}px)`, `rotateX(-90deg) translateZ(${C / 2}px)`].map(face)}
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontSize: 40, letterSpacing: "0.12em", color: "#fff", transform: `rotateY(${-((s - 114) * 40 + 20)}deg)` }}>PROCESS</div>
          </div>
        </div>
        <Kinetic text="*TRANSPARENT*" s={s} at={114.3} y={900} size={120} />
      </>
    );
  } },
  // "Gurthu pettukondi:"
  { id: "remember", t: [117.25, 118.26], render: (s) => (
    <>
      <Stage s={s} hue={GOLD} />
      <svg viewBox="0 0 200 260" style={{ position: "absolute", left: 440, top: 420, width: 200, transform: `scale(${Math.max(0, pop(s, 117.3, 0.5))})`, filter: `drop-shadow(0 0 40px ${GOLD})` }}>
        <path d="M100 10 C40 10 15 60 25 100 C35 140 70 150 70 190 L130 190 C130 150 165 140 175 100 C185 60 160 10 100 10 Z" fill={`${GOLD}44`} stroke={GOLD} strokeWidth={10} />
        <rect x={70} y={200} width={60} height={14} rx={6} fill={GOLD} /><rect x={78} y={222} width={44} height={14} rx={6} fill={GOLD} />
      </svg>
    </>
  ) },
  // "In a democracy, | voters choose their politicians — | politicians should never choose their voters."
  { id: "quote", t: [118.26, 124.21], render: (s) => {
    const line = (at: number, content: React.ReactNode, y: number, size = 80) => (
      <div style={{ position: "absolute", left: 90, right: 90, top: y, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: 1.12, letterSpacing: "-0.02em", color: "#fff", opacity: on(s, at, 0.4), transform: `translateY(${lerp(30, 0, on(s, at, 0.4))}px)`, filter: `blur(${lerp(8, 0, on(s, at, 0.4))}px)` }}>{content}</div>
    );
    return (
      <>
        <Stage s={s} hue={SKY} />
        <div style={{ position: "absolute", left: 80, top: 200, fontFamily: "Georgia, serif", fontSize: 300, lineHeight: 1, color: GOLD, opacity: 0.8 * on(s, 118.3, 0.4) }}>“</div>
        {line(118.32, <>In a democracy,</>, 420, 72)}
        {line(119.36, <><span style={{ color: SKY }}>voters choose</span><br />their politicians —</>, 560)}
        {line(121.44, <><span style={{ color: CORAL }}>politicians should never</span><br />choose their voters.</>, 800, 70)}
      </>
    );
  } },
  // "Follow UPSC Unique Ranger for understanding Constitution"
  { id: "follow", t: [124.21, VO_SECONDS], render: (s) => (
    <>
      <Stage s={s} />
      <IndiaMap x={190} y={240} w={700} s={s} draw={on(s, 124.21, 1.6)} base="#0D1521" strokeOp={0.2} glow={0.7} opacity={0.4} />
      <Kinetic text="FOLLOW" s={s} at={124.25} y={330} size={90} spacing="0.2em" weight={600} />
      <Kinetic text="UPSC UNIQUE / *RANGER*" s={s} at={124.6} times={[124.6, 124.7, 0, 124.9]} y={460} size={130} />
      <Chip text="for understanding Constitution" s={s} at={125.44} y={860} color={GOLD} solid size={34} />
    </>
  ) },
];

// Captions: start (s), text (*…* sky blue), and whether it is burned in (the quote is shown full-screen instead).
export const CAPS: [number, string, boolean?][] = [
  [0.0, "Same *voters*."],
  [1.23, "Same *votes*."],
  [2.48, "Kaani election *result maaripotundi*."],
  [4.62, "*Ela?*"],
  [5.32, "Okka *trick* tho —"],
  [6.48, "*Gerrymandering*."],
  [7.72, "Ippudu India lo *Delimitation* pedda debate."],
  [10.92, "Lok Sabha seats ni *543* nunchi"],
  [13.82, "*800 paina* ki penche bill Parliament mundu undi."],
  [17.07, "Women ki *33% reservation* kuda"],
  [19.52, "*delimitation tarvate* amalu lo vastundi."],
  [22.2, "Asalu *Delimitation* ante enti?"],
  [24.61, "*Population* maaruthundi —"],
  [25.99, "*cities* perugutayi,"],
  [27.11, "prajalu *migrate* avutharu."],
  [28.61, "Anduke *census* tarvata constituency *boundaries* ni malli geestharu."],
  [32.67, "Lok Sabha ki *Article 82*,"],
  [34.9, "State assemblies ki *Article 170*."],
  [37.43, "Kaani aa boundaries ni oka party ki *advantage* ravalani"],
  [41.19, "*deliberate* ga geesthe?"],
  [42.63, "Adhe *Gerrymandering*."],
  [44.19, "Ee peru *1812* nundi vachindi —"],
  [47.2, "America lo Governor *Elbridge Gerry* approve chesina"],
  [50.29, "oka constituency *salamander shape* lo undi."],
  [52.64, "*Gerry* plus *salamander* —"],
  [54.39, "*Gerrymander*."],
  [55.55, "Simple *example* chuddam."],
  [56.99, "*25 voters*."],
  [58.34, "*15 blue*, *10 red*."],
  [60.27, "*5 seats*."],
  [61.24, "*Fair* ga geesthe —"],
  [62.44, "blue *3 seats*, red *2 seats*."],
  [65.14, "Ippudu *red party* lines geesthe?"],
  [67.31, "Blue voters lo *5 mandini* okate seat lo pettestharu —"],
  [70.52, "idi *Packing*."],
  [71.66, "Migilina blue voters ni red ekkuva unna seats lo *split* chestharu —"],
  [75.47, "idi *Cracking*."],
  [76.68, "*Result?*"],
  [77.44, "*40% votes* unna red ki *3 seats*!"],
  [80.58, "Voters *maaraledu*."],
  [81.79, "Votes *maaraledu*."],
  [82.95, "*Lines* matrame maarayi."],
  [84.64, "Deeni valla *em avuthundi*?"],
  [86.12, "Every vote ki *equal value* undadhu."],
  [88.5, "Elections lo *real competition* thaggipothundi."],
  [91.19, "*Voters* politicians ni choose cheyyali —"],
  [93.37, "kaani ikkada *politicians* voters ni choose chestharu."],
  [96.63, "India lo *safeguards* unnayi."],
  [98.28, "*Independent* Delimitation Commission —"],
  [100.25, "*Supreme Court judge* nayakatvam lo."],
  [102.24, "*Draft maps* publish chesi, *public objections* teesukuntaru."],
  [105.54, "Constituencies *compact* ga undali,"],
  [107.65, "*district boundaries* ni respect cheyyali."],
  [109.83, "Kaani delimitation orders ni"],
  [111.7, "*court lo challenge* cheyyadam *chala kashtam*."],
  [114.01, "Anduke process *transparent* ga undatam chala mukhyam."],
  [117.31, "*Gurthu pettukondi:*"],
  [118.32, "“In a democracy,", false],
  [119.36, "voters choose their politicians —", false],
  [121.44, "politicians should never choose their voters.”", false],
  [124.24, "Follow *UPSC Unique Ranger* for understanding *Constitution*"],
];

const rich = (t: string) => t.split("*").map((part, i) => (i % 2 ? <O key={i}>{part}</O> : <React.Fragment key={i}>{part}</React.Fragment>));
const fr = (s: number) => Math.round(s * FPS);
export const SHOT_FRAMES = SHOTS.map((s) => ({ id: s.id, from: fr(s.t[0]), dur: fr(s.t[1]) - fr(s.t[0]) }));
export const FILM_FRAMES = fr(VO_SECONDS);

const ShotView: React.FC<{ shot: Shot; dur: number }> = ({ shot, dur }) => {
  const f = useCurrentFrame();
  const p = clamp01(f / Math.max(1, dur - 1));
  const s = shot.t[0] + f / FPS;
  return <AbsoluteFill style={{ background: INK, opacity: clamp01(f / 4 + 0.25) }}>{shot.render(s, p)}</AbsoluteFill>;
};

const Captions: React.FC = () => {
  const s = useCurrentFrame() / FPS;
  let i = -1;
  for (let k = 0; k < CAPS.length; k++) if (CAPS[k][0] <= s + 1e-6) i = k;
  if (i < 0 || CAPS[i][2] === false) return null;
  const k = clamp01((s - CAPS[i][0]) / 0.1);
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1110, height: 420, background: "linear-gradient(rgba(5,8,15,0), rgba(5,8,15,0.55) 30%, rgba(5,8,15,0.55) 70%, rgba(5,8,15,0))" }} />
      <Caption opacity={k}>{rich(CAPS[i][1])}</Caption>
    </>
  );
};

export const GerrymanderingFilm: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: INK }}>
      {SHOTS.map((sh, i) => (
        <Sequence key={sh.id} from={SHOT_FRAMES[i].from} durationInFrames={SHOT_FRAMES[i].dur} name={sh.id}>
          <ShotView shot={sh} dur={SHOT_FRAMES[i].dur} />
        </Sequence>
      ))}
      <Grain frame={f} opacity={0.06} />
      <Captions />
      <Watermark />
    </AbsoluteFill>
  );
};
