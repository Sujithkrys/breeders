// The Claude edit of the Elon Musk interview cut (public/elon/cut.mp4, 49.8 s) on a 1920×1080 stage.
// Our own take on the editorial motion language of the aevytv reference: a graphic world of cream and deep-green
// grids, timeline axes with node markers, curves and routed connector lines that draw themselves on, halftone tiles
// from the interview itself, the speaker shown live inside framed windows, glow blobs; when the speaker is full
// frame, the key word sits BEHIND him (public/elon/fg.webm is the speaker matted out by scripts/elon/matte.py).
// Type: Inter Tight Regular in sentence case, Geist Mono for labels. Times are seconds in the cut.
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, staticFile } from "remotion";
import { ease, kf, ramp } from "../utils";

export const EW = 1920, EH = 1080;
export const CUT_LEN = 49.8;
// scene starts (the sound script mirrors these)
export const SCENES = [0, 2.45, 4.45, 5.8, 7.95, 10.4, 13.35, 16.85, 19.4, 25.55, 28.7, 32.1, 36.3, 38.65, 42.25, 47.4];
const T = "'Inter Tight', Inter, sans-serif";
const M = "'Geist Mono', monospace";
export const P = { cream: "#F3EFE7", ink: "#141414", green: "#0E3B2E", coral: "#E8643A", lime: "#B8F25C", lilac: "#9C8FF2", yellow: "#F4E24B", red: "#E2483D" };
const lin = (t: number, a: number, b: number) => ramp(t, [a, b], [0, 1], ease.linear);
const eo = (t: number, a: number, b: number) => ramp(t, [a, b], [0, 1], ease.out);
const eio = (t: number, a: number, b: number) => ramp(t, [a, b], [0, 1], ease.inOut);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const clamp = (x: number) => Math.max(0, Math.min(1, x));

// ---------- type ----------
const Caption: React.FC<{ t: number; words: [string, number][]; x: number; y: number; size?: number; color?: string; w?: number; align?: "left" | "center" | "right"; shadow?: boolean }> = ({ t, words, x, y, size = 64, color = P.ink, w, align = "left", shadow }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, textAlign: align, fontFamily: T, fontWeight: 400, fontSize: size, letterSpacing: "-0.035em", lineHeight: 1.08, color, textShadow: shadow ? "0 2px 24px rgba(0,0,0,0.45)" : undefined }}>
    {words.map(([s, at], i) => {
      const p = eo(t, at, at + 0.22);
      return <span key={i} style={{ display: "inline-block", opacity: p, transform: `translateY(${(1 - p) * 0.3}em)`, filter: p < 0.98 ? `blur(${(1 - p) * 6}px)` : undefined, marginRight: "0.22em" }}>{s}</span>;
    })}
  </div>
);
const Mono: React.FC<{ children: React.ReactNode; color?: string; size?: number; style?: React.CSSProperties }> = ({ children, color = P.ink, size = 28, style }) => (
  <div style={{ fontFamily: M, fontSize: size, color, letterSpacing: "0.02em", whiteSpace: "nowrap", ...style }}>{children}</div>
);
// the big word behind the speaker
const Behind: React.FC<{ t: number; at: number; text: string; y: number; size: number; color?: string; split?: [string, string] }> = ({ t, at, text, y, size, color = "#fff", split }) => {
  const p = eo(t, at, at + 0.5);
  // two words parted around the head, so the speaker never hides the meaning
  if (split)
    return (
      <div style={{ position: "absolute", left: 120, top: y, display: "flex", flexDirection: "column", fontFamily: T, fontWeight: 500, fontSize: size, letterSpacing: "-0.06em", lineHeight: 0.92, color, whiteSpace: "nowrap", opacity: p, filter: p < 0.98 ? `blur(${(1 - p) * 18}px)` : undefined }}>
        <span style={{ transform: `translateY(${(1 - p) * 60}px)` }}>{split[0]}</span>
        <span style={{ transform: `translateY(${(1 - p) * 90}px)` }}>{split[1]}</span>
      </div>
    );
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", fontFamily: T, fontWeight: 500, fontSize: size, letterSpacing: "-0.06em", lineHeight: 1, color, whiteSpace: "nowrap", opacity: p, transform: `translateY(${(1 - p) * 60}px) scale(${1.06 - 0.06 * p})`, filter: p < 0.98 ? `blur(${(1 - p) * 18}px)` : undefined }}>{text}</div>
  );
};

// ---------- the world ----------
const Field: React.FC<{ dark?: boolean; cell?: number; box?: [number, number, number, number]; drift?: number }> = ({ dark, cell = 96, box = [120, 150, 1680, 780], drift = 0 }) => {
  const line = dark ? "rgba(255,255,255,0.09)" : "rgba(20,20,20,0.075)";
  const [x, y, w, h] = box;
  return (
    <AbsoluteFill style={{ background: dark ? P.green : P.cream }}>
      <div style={{ position: "absolute", left: x, top: y, width: w, height: h, border: `1.5px solid ${line}`, backgroundImage: `linear-gradient(${line} 1.5px, transparent 1.5px), linear-gradient(90deg, ${line} 1.5px, transparent 1.5px)`, backgroundSize: `${cell}px ${cell}px`, backgroundPosition: `${-drift}px 0` }} />
    </AbsoluteFill>
  );
};
const Grain: React.FC = () => (
  <svg width={EW} height={EH} style={{ position: "absolute", inset: 0, opacity: 0.07, mixBlendMode: "multiply", pointerEvents: "none" }}>
    <filter id="eg"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter>
    <rect width="100%" height="100%" filter="url(#eg)" />
  </svg>
);
const Glow: React.FC<{ x: number; y: number; r: number; color: string; o?: number }> = ({ x, y, r, color, o = 1 }) => (
  <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", background: color, filter: `blur(${r * 0.45}px)`, opacity: o }} />
);
// lines that draw themselves on (SVG, normalised length)
const Line: React.FC<{ d: string; k: number; color: string; w?: number; dash?: boolean }> = ({ d, k, color, w = 3, dash }) => (
  <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash ? undefined : `${k} 1`} opacity={dash ? k : 1} style={dash ? { strokeDasharray: "0.006 0.012" } : undefined} />
);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={EW} height={EH} style={{ position: "absolute", inset: 0, overflow: "visible" }}>{children}</svg>;
// a target node: dot, ring, crosshair stems
const Node: React.FC<{ x: number; y: number; k: number; color?: string; ring?: string; stem?: string }> = ({ x, y, k, color = P.lilac, ring = P.yellow, stem }) => {
  const s = ease.outBack(clamp(k));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={clamp(k * 3)}>
      {stem ? <><line x1={0} y1={-70} x2={0} y2={70} stroke={stem} strokeWidth={2.5} /><circle cy={-70} r={6} fill={stem} /><circle cy={70} r={6} fill={stem} /></> : null}
      <circle r={30} fill="none" stroke={ring} strokeWidth={3} />
      <circle r={15} fill={color} />
    </g>
  );
};
// an axis with ticks and square ends
const Axis: React.FC<{ x0: number; x1: number; y: number; k: number; ticks: number; color: string; end?: string }> = ({ x0, x1, y, k, ticks, color, end = P.red }) => (
  <g>
    <line x1={x0} y1={y} x2={lerp(x0, x1, k)} y2={y} stroke={color} strokeWidth={2.5} />
    {Array.from({ length: ticks + 1 }, (_, i) => {
      const x = lerp(x0, x1, i / ticks);
      return lerp(x0, x1, k) >= x - 1 ? <rect key={i} x={x - 4} y={y - 4} width={8} height={8} fill={color} /> : null;
    })}
    <rect x={x0 - 11} y={y - 11} width={22} height={22} fill={end} opacity={clamp(k * 5)} />
    <rect x={x1 - 11} y={y - 11} width={22} height={22} fill={end} opacity={k > 0.98 ? 1 : 0} />
  </g>
);

// ---------- the speaker: full frame, or in a window ----------
type Grade = "color" | "cool" | "warm" | "bw";
const GRADES: Record<Grade, string> = {
  color: "contrast(1.08) saturate(0.92)",
  cool: "contrast(1.1) saturate(0.7) hue-rotate(-6deg)",
  warm: "contrast(1.08) saturate(1.05) sepia(0.18)",
  bw: "grayscale(1) contrast(1.35) brightness(1.05)",
};
const Video: React.FC<{ grade?: Grade; z?: number; ox?: string; style?: React.CSSProperties }> = ({ grade = "color", z = 1, ox = "50% 40%", style }) => (
  <OffthreadVideo src={staticFile("elon/cut.mp4")} muted style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z})`, transformOrigin: ox, filter: GRADES[grade], ...style }} />
);
const Halftone: React.FC<{ o?: number }> = ({ o = 0.55 }) => (
  <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(rgba(0,0,0,0.9) 28%, transparent 30%)", backgroundSize: "7px 7px", mixBlendMode: "soft-light", opacity: o }} />
);
const Full: React.FC<{ fg: boolean; z: number; grade?: Grade; behind?: React.ReactNode; front?: React.ReactNode }> = ({ fg, z, grade = "color", behind, front }) => {
  const style: React.CSSProperties = { position: "absolute", inset: 0, width: EW, height: EH, transform: `scale(${z})`, transformOrigin: "50% 38%", filter: GRADES[grade] };
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <OffthreadVideo src={staticFile("elon/cut.mp4")} muted style={style} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 70% at 50% 45%, transparent 35%, rgba(0,0,0,0.5) 100%)" }} />
      {behind}
      {fg ? <OffthreadVideo src={staticFile("elon/fg.webm")} transparent muted style={style} /> : null}
      {front}
    </AbsoluteFill>
  );
};
// a framed window into the live interview, wiping open
const Win: React.FC<{ x: number; y: number; w: number; h: number; k: number; grade?: Grade; z?: number; ox?: string; half?: boolean; label?: string; dark?: boolean }> = ({ x, y, w, h, k, grade = "color", z = 1, ox, half, label, dark }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, clipPath: `inset(${(1 - eo(k, 0, 1)) * 100}% 0 0 0)` }}>
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#000" }}>
      <Video grade={grade} z={z} ox={ox} />
      {half ? <Halftone /> : null}
    </div>
    <div style={{ position: "absolute", inset: 0, boxShadow: `inset 0 0 0 2px ${dark ? "rgba(255,255,255,0.25)" : "rgba(0,0,0,0.85)"}` }} />
    {label ? <Mono size={22} color={dark ? "rgba(255,255,255,0.75)" : "rgba(0,0,0,0.6)"} style={{ position: "absolute", left: 0, top: h + 12 }}>{label}</Mono> : null}
  </div>
);
// a still from the interview as a halftone tile
const Still: React.FC<{ i: number; x: number; y: number; w: number; h: number; k: number; pos?: string }> = ({ i, x, y, w, h, k, pos = "50% 30%" }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "hidden", opacity: clamp(k * 3), transform: `scale(${0.85 + 0.15 * ease.outBack(clamp(k))})` }}>
    <Img src={staticFile(`elon/stills/s${i}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, filter: GRADES.bw }} />
    <Halftone />
  </div>
);
const Block: React.FC<{ x: number; y: number; w: number; h: number; c: string; k: number; children?: React.ReactNode }> = ({ x, y, w, h, c, k, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, background: c, transform: `scaleY(${ease.out(clamp(k))})`, transformOrigin: "50% 100%" }}>{children}</div>
);

// ---------- scenes ----------
type Scene = (t: number, fg: boolean) => React.ReactNode;
const scenes: Scene[] = [
  // A · I think AI may — exceed
  (t, fg) => (
    <Full fg={fg} z={lerp(1.06, 1.13, lin(t, 0, 2.45))}
      behind={<Behind t={t} at={1.96} text="exceed" y={150} size={420} />}
      front={<Caption t={t} words={[["I", 0], ["think", 0.26], ["AI", 0.56], ["may", 1.6]]} x={0} w={EW - 140} align="right" y={930} color="#fff" shadow size={56} />} />
  ),
  // B · the sum of human intelligence: everyone, summed, then out-run
  (t) => {
    const cols = 16, rows = 6, gx = 230, gy = 290, step = 64;
    const sum = eio(t, 3.42, 3.9);
    const ai = eo(t, 3.96, 4.4);
    return (
      <AbsoluteFill>
        <Field />
        <Caption t={t} words={[["the", 2.48], ["sum", 2.86], ["of", 2.96], ["human", 3.08], ["intelligence", 3.42]]} x={140} y={60} />
        {Array.from({ length: cols * rows }, (_, i) => {
          const c = i % cols, r = Math.floor(i / cols);
          const a = eo(t, 2.5 + c * 0.04 + r * 0.02, 2.75 + c * 0.04 + r * 0.02);
          const x = lerp(gx + c * step, gx + (i / (cols * rows)) * 960, sum), y = lerp(gy + r * step, 640, sum);
          return <div key={i} style={{ position: "absolute", left: x, top: y, width: lerp(20, 12, sum), height: lerp(20, 44, sum), borderRadius: lerp(10, 2, sum), background: P.ink, opacity: a * (1 - 0.0 * sum) }} />;
        })}
        <Mono style={{ position: "absolute", left: 230, top: 712, opacity: sum }}>human intelligence · 8,000,000,000</Mono>
        <div style={{ position: "absolute", left: 230, top: 560, height: 44, width: 1460 * ai, background: P.coral }} />
        <Mono color={P.coral} style={{ position: "absolute", left: 230 + 1460 * ai + 20, top: 568, opacity: ai }}>AI</Mono>
        <Svg><Node x={230 + 1460 * ai} y={582} k={ai * 1.2 - 0.2} color={P.coral} ring={P.ink} /></Svg>
        <Grain />
      </AbsoluteFill>
    );
  },
  // C · in around five years: the axis, the target node travels to 2031
  (t) => {
    const k = eio(t, 4.5, 4.95), m = eio(t, 5.0, 5.6);
    const X0 = 220, X1 = 1700, Y = 560, yr = (y: number) => lerp(X0, X1, (y - 2026) / 10);
    const nx = lerp(yr(2026), yr(2031), m);
    return (
      <AbsoluteFill>
        <Field dark />
        <Caption t={t} words={[["in", 4.68], ["around", 4.88], ["five", 5.12], ["years", 5.38]]} x={140} y={60} color="#fff" />
        <Glow x={nx} y={Y} r={140} color={P.lime} o={0.35 * m} />
        <Svg>
          <Axis x0={X0} x1={X1} y={Y} k={k} ticks={10} color="#F3EFE7" />
          <Line d={`M${yr(2026)} ${Y} L${nx} ${Y}`} k={1} color={P.lime} w={6} />
          <Node x={nx} y={Y} k={eo(t, 4.6, 4.9)} color={P.lilac} ring={P.yellow} stem="#F3EFE7" />
        </Svg>
        {[2026, 2031, 2036].map((y) => <Mono key={y} color="rgba(243,239,231,0.65)" style={{ position: "absolute", left: yr(y) - 38, top: Y + 100, opacity: k }}>{y}</Mono>)}
        <div style={{ position: "absolute", left: nx - 160, top: Y - 210, width: 320, textAlign: "center", fontFamily: T, fontSize: 96, letterSpacing: "-0.05em", color: P.lime, opacity: m }}>{Math.round(lerp(0, 5, m))} years</div>
        <Grain />
      </AbsoluteFill>
    );
  },
  // D · roughly five years is my guess: the speaker in a window, routed to his guess
  (t) => {
    const w = eo(t, 5.8, 6.25), r = lin(t, 6.6, 7.3), tag = eo(t, 7.3, 7.6);
    return (
      <AbsoluteFill>
        <Field />
        <Win x={200} y={250} w={820} h={461} k={w} z={1.15} label="elon_musk.cam_b" />
        <Svg>
          <Line d="M1020 480 L1200 480 Q1230 480 1230 450 L1230 360 Q1230 330 1260 330 L1380 330" k={r} color={P.ink} w={3} />
          <circle cx={1020} cy={480} r={8} fill={P.ink} opacity={r > 0 ? 1 : 0} />
        </Svg>
        <Glow x={1560} y={330} r={130} color={P.lime} o={0.5 * tag} />
        <div style={{ position: "absolute", left: 1380, top: 290, padding: "18px 30px", borderRadius: 999, background: P.ink, color: P.cream, fontFamily: T, fontSize: 48, letterSpacing: "-0.03em", opacity: tag, transform: `translateX(${(1 - tag) * 20}px)` }}>his guess: 2031</div>
        <Caption t={t} words={[["roughly", 6.2], ["five", 6.62], ["years", 7.0], ["is", 7.22], ["my", 7.4], ["guess", 7.52]]} x={200} y={760} size={58} />
        <Grain />
      </AbsoluteFill>
    );
  },
  // E · there won't be anything AI can't do better: the mosaic of everything we do, claimed tile by tile
  (t) => <Mosaic t={t} />,
  (t) => <Mosaic t={t} />,
  // G · humans will no longer be in control
  (t, fg) => (
    <Full fg={fg} z={lerp(1.06, 1.16, lin(t, 13.35, 16.85))} grade="cool"
      behind={<Behind t={t} at={15.66} text="control" y={170} size={440} />}
      front={<>
        <Caption t={t} words={[["humans", 14.32], ["will", 14.64], ["no", 14.98], ["longer", 15.16], ["be", 15.42], ["in", 15.55]]} x={140} y={930} color="#fff" shadow size={56} />
        <div style={{ position: "absolute", right: 140, top: 860, display: "flex", alignItems: "center", gap: 16, padding: "16px 28px", borderRadius: 999, background: P.coral, color: "#fff", fontFamily: T, fontSize: 46, letterSpacing: "-0.03em", opacity: eo(t, 16.2, 16.4), transform: `translateY(${(1 - eo(t, 16.2, 16.4)) * 20}px)` }}>in 10 years?</div>
      </>} />
  ),
  // H · the difference in intelligence: the speaker small, the chart's frame drawing on
  (t) => {
    const k = eio(t, 17.1, 18.6);
    return (
      <AbsoluteFill>
        <Field dark />
        <Win x={1260} y={190} w={460} h={259} k={eo(t, 16.9, 17.3)} z={1.2} dark label="live" />
        <Svg>
          <Line d="M220 900 L220 230" k={k} color="#F3EFE7" w={2.5} />
          <Line d="M220 900 L1700 900" k={k} color="#F3EFE7" w={2.5} />
        </Svg>
        <Mono color="rgba(243,239,231,0.6)" style={{ position: "absolute", left: 240, top: 230, opacity: k }}>intelligence ↑</Mono>
        <Caption t={t} words={[["the", 17.34], ["difference", 17.48], ["in", 17.76], ["intelligence", 17.96]]} x={140} y={60} color="#fff" />
        <Grain />
      </AbsoluteFill>
    );
  },
  // I · AI vs humans vs chimpanzees: the curve, the gap, the chimp
  (t) => {
    const X = (u: number) => 220 + u * 1480, Y = (v: number) => 900 - v * 640;
    const chimp = eo(t, 19.5, 19.9), human = eo(t, 19.96, 20.4), ai = lin(t, 20.82, 22.0), gap = eo(t, 22.3, 22.8), cz = eo(t, 24.96, 25.3);
    const curve = `M${X(0)} ${Y(0.06)} C${X(0.35)} ${Y(0.07)} ${X(0.55)} ${Y(0.1)} ${X(0.6)} ${Y(0.16)}`;
    const aiCurve = `M${X(0.6)} ${Y(0.16)} C${X(0.72)} ${Y(0.24)} ${X(0.8)} ${Y(0.6)} ${X(0.86)} ${Y(1.25)}`;
    return (
      <AbsoluteFill>
        <Field dark />
        <Glow x={X(0.84)} y={Y(0.95)} r={200} color={P.coral} o={0.35 * ai} />
        <Svg>
          <line x1={220} y1={900} x2={220} y2={230} stroke="#F3EFE7" strokeWidth={2.5} />
          <line x1={220} y1={900} x2={1700} y2={900} stroke="#F3EFE7" strokeWidth={2.5} />
          <Line d={curve} k={Math.max(chimp, human)} color={P.lime} w={5} />
          <Line d={aiCurve} k={ai} color={P.coral} w={7} />
          <Node x={X(0.3)} y={Y(0.065)} k={chimp} color={cz > 0 ? P.yellow : P.lilac} ring={cz > 0 ? P.yellow : "#F3EFE7"} />
          <Node x={X(0.6)} y={Y(0.16)} k={human} color={P.lilac} ring={P.yellow} stem="#F3EFE7" />
          <Line d={`M${X(0.64)} ${Y(0.16)} L${X(0.64)} ${Y(0.9)}`} k={gap} color={P.yellow} w={3} />
          {gap > 0 ? <><rect x={X(0.64) - 8} y={Y(0.16) - 8} width={16} height={16} fill={P.yellow} /><rect x={X(0.64) - 8} y={Y(0.9) - 8} width={16} height={16} fill={P.yellow} opacity={gap} /></> : null}
        </Svg>
        <Mono color="#F3EFE7" style={{ position: "absolute", left: X(0.3) - 70, top: Y(0.065) + 44, opacity: chimp }}>chimpanzee</Mono>
        <Mono color="#F3EFE7" style={{ position: "absolute", left: X(0.6) - 50, top: Y(0.16) + 90, opacity: human }}>human</Mono>
        <Mono color={P.coral} size={34} style={{ position: "absolute", left: X(0.86) + 30, top: 250, opacity: ai }}>AI</Mono>
        <div style={{ position: "absolute", left: X(0.64) + 30, top: Y(0.55) - 30, fontFamily: T, fontSize: 64, letterSpacing: "-0.04em", color: P.yellow, opacity: gap }}>vastly greater</div>
        <Win x={1260} y={190} w={460} h={259} k={1} z={1.2} dark />
        <Caption t={t} words={[["between", 18.36], ["AI", 19.42], ["and", 19.96], ["humans", 20.82]]} x={140} y={60} color="#fff" />
        <Grain />
      </AbsoluteFill>
    );
  },
  // J · hard to imagine the chimpanzees would be in charge
  (t, fg) => (
    <Full fg={fg} z={lerp(1.08, 1.18, lin(t, 25.55, 28.7))}
      behind={<Behind t={t} at={27.9} text="in charge?" split={["in", "charge?"]} y={70} size={200} />}
      front={<Caption t={t} words={[["it's", 25.68], ["hard", 25.74], ["to", 25.9], ["imagine", 26.08], ["the", 27.4], ["chimpanzees", 27.6], ["would", 27.94], ["be", 28.2]]} x={140} y={930} color="#fff" shadow w={1400} size={56} />} />
  ),
  // K · we are an evolved form of chimpanzee: the line of descent
  (t) => {
    const k = eio(t, 28.75, 31.6), Y = 620;
    return (
      <AbsoluteFill>
        <Field />
        <Svg>
          <Axis x0={260} x1={1660} y={Y} k={k} ticks={14} color={P.ink} />
          <Node x={360} y={Y} k={eo(t, 28.9, 29.2)} color={P.lilac} ring={P.ink} />
          <Node x={960} y={Y} k={eo(t, 30.4, 30.7)} color={P.coral} ring={P.ink} stem={P.ink} />
          <Node x={1560} y={Y} k={eo(t, 31.5, 31.8)} color={P.cream} ring={P.coral} />
          <Line d={`M960 ${Y - 70} L960 470`} k={eo(t, 30.5, 30.8)} color={P.ink} w={2.5} />
        </Svg>
        <Win x={800} y={190} w={320} h={280} k={eo(t, 30.6, 31.0)} grade="bw" half z={1.5} ox="50% 30%" />
        <Mono style={{ position: "absolute", left: 360 - 100, top: Y + 60, width: 200, textAlign: "center", opacity: eo(t, 28.9, 29.2) }}>chimpanzee</Mono>
        <Mono color="rgba(0,0,0,0.5)" style={{ position: "absolute", left: 360 - 100, top: Y + 100, width: 200, textAlign: "center", opacity: eo(t, 28.9, 29.2) }}>6M years ago</Mono>
        <Mono style={{ position: "absolute", left: 960 - 100, top: Y + 100, width: 200, textAlign: "center", opacity: eo(t, 30.4, 30.7) }}>human · now</Mono>
        <Mono color={P.coral} style={{ position: "absolute", left: 1560 - 100, top: Y + 60, width: 200, textAlign: "center", opacity: eo(t, 31.5, 31.8) }}>AI · next?</Mono>
        <Caption t={t} words={[["we", 28.98], ["are", 29.18], ["essentially", 29.36], ["an", 30.06], ["evolved", 30.48], ["form", 30.86], ["of", 31.38], ["chimpanzee", 31.52]]} x={140} y={60} w={1500} />
        <Grain />
      </AbsoluteFill>
    );
  },
  // L · swinging through the trees, eating bananas: the speaker, routed to the story
  (t) => {
    const w = eo(t, 32.1, 32.5);
    return (
      <AbsoluteFill>
        <Field />
        <Win x={180} y={230} w={900} h={506} k={w} grade="bw" half z={1.1} label="not that long ago" />
        <Svg>
          <Line d="M1080 380 L1240 380 Q1270 380 1270 350 L1270 300 L1330 300" k={lin(t, 33.9, 34.3)} color={P.ink} />
          <Line d="M1080 600 L1240 600 Q1270 600 1270 630 L1270 680 L1330 680" k={lin(t, 35.4, 35.8)} color={P.ink} />
          <circle cx={1080} cy={380} r={8} fill={P.ink} opacity={lin(t, 33.9, 34.0)} />
          <circle cx={1080} cy={600} r={8} fill={P.ink} opacity={lin(t, 35.4, 35.5)} />
        </Svg>
        <Caption t={t} words={[["swinging", 34.1], ["through", 34.34], ["the", 34.54], ["trees", 34.72]]} x={1350} y={262} size={56} w={500} />
        <Glow x={1460} y={680} r={110} color={P.yellow} o={0.6 * eo(t, 35.7, 36.0)} />
        <Caption t={t} words={[["eating", 35.66], ["bananas", 35.72]]} x={1350} y={642} size={56} w={500} />
        <Caption t={t} words={[["it", 32.56], ["wasn't", 32.58], ["that", 32.84], ["long", 33.06], ["ago", 33.26]]} x={140} y={60} />
        <Grain />
      </AbsoluteFill>
    );
  },
  // M · and we still eat bananas
  (t, fg) => (
    <Full fg={fg} z={1.1 + 0.08 * eo(t, 37.6, 37.9)} grade="warm"
      behind={<><AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 55% at 50% 45%, ${P.yellow}AA, transparent 70%)`, opacity: eo(t, 37.9, 38.2) }} /><Behind t={t} at={38.0} text="bananas" y={190} size={440} color={P.yellow} /></>}
      front={<Caption t={t} words={[["and", 37.62], ["we", 37.66], ["still", 37.8], ["eat", 37.98]]} x={140} y={930} color="#fff" shadow size={56} />} />
  ),
  // N · even if there was a stop button, we probably shouldn't press it: a real-looking off switch, never pressed
  (t) => <OffSwitch t={t} />,
  // O · the most likely outcome: incredible abundance, for all
  (t) => <Abundance t={t} />,
  // P · let's enjoy the ride
  (t, fg) => (
    <Full fg={fg} z={lerp(1.06, 1.14, lin(t, 47.4, 49.8))} grade="warm"
      behind={<Behind t={t} at={49.0} text="enjoy the ride" split={["enjoy", "the ride"]} y={70} size={200} />}
      front={<Caption t={t} words={[["let's", 48.6], ["enjoy", 49.06], ["the", 49.22], ["ride", 49.44]]} x={140} y={930} color="#fff" shadow size={56} />} />
  ),
];

// a cylinder seen from above at an angle: bottom ellipse, side, top ellipse
const Cyl: React.FC<{ cx: number; y: number; w: number; depth: number; top: string; side: string; ratio?: number; children?: React.ReactNode; topStyle?: React.CSSProperties }> = ({ cx, y, w, depth, top, side, ratio = 0.42, children, topStyle }) => {
  const h = w * ratio;
  return (
    <>
      <div style={{ position: "absolute", left: cx - w / 2, top: y + depth - h / 2, width: w, height: h, borderRadius: "50%", background: side }} />
      <div style={{ position: "absolute", left: cx - w / 2, top: y, width: w, height: depth, background: side }} />
      <div style={{ position: "absolute", left: cx - w / 2, top: y - h / 2, width: w, height: h, borderRadius: "50%", background: top, overflow: "hidden", ...topStyle }}>{children}</div>
    </>
  );
};
const OffSwitch: React.FC<{ t: number }> = ({ t }) => {
  const cx = kf(t, [39.5, 40.5, 41.4, 42.2], [1760, 1010, 990, 1600]), cy = kf(t, [39.5, 40.5, 41.4, 42.2], [1060, 470, 480, 980]);
  const hover = clamp(1 - Math.hypot(cx - 990, cy - 470) / 360);
  const intro = eo(t, 38.65, 39.3);
  const X = 960, Y = 520 + (1 - intro) * 40;
  const lift = 64 - 10 * hover;
  const metal = "conic-gradient(from 200deg at 50% 50%, #8E9096, #ECEDF0, #6A6C72, #D3D4D8, #85878D, #F4F4F6, #74767C, #C8C9CE, #8E9096)";
  return (
    <AbsoluteFill>
      <Field dark />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 55% 60% at 50% 42%, rgba(255,255,255,0.10), transparent 70%), radial-gradient(ellipse 120% 90% at 50% 50%, transparent 40%, rgba(0,0,0,0.55) 100%)" }} />
      <div style={{ position: "absolute", inset: 0, opacity: intro, transform: "scale(1.4)", transformOrigin: `${X}px ${Y}px` }}>
        <div style={{ position: "absolute", left: X - 380, top: Y + 70, width: 760, height: 220, borderRadius: "50%", background: "rgba(0,0,0,0.65)", filter: "blur(36px)" }} />
        <Glow x={X} y={Y - 40} r={260} color={P.coral} o={0.12 + 0.35 * hover} />
        {/* the plinth: brushed metal, a black well */}
        <Cyl cx={X} y={Y} w={620} depth={70} top={metal} side="linear-gradient(90deg, #1A1B1E, #55575D 30%, #2A2B2F 55%, #6B6D73 80%, #1A1B1E)" topStyle={{ boxShadow: "inset 0 -6px 14px rgba(0,0,0,0.35), inset 0 4px 8px rgba(255,255,255,0.5)" }}>
          <div style={{ position: "absolute", left: "15%", top: "15%", width: "70%", height: "70%", borderRadius: "50%", background: "radial-gradient(ellipse at 50% 35%, #2B2B2E, #050506 70%)", boxShadow: "inset 0 10px 18px rgba(0,0,0,0.9)" }} />
        </Cyl>
        {/* the dome */}
        <Cyl cx={X} y={Y - lift} w={380} depth={lift} top={`radial-gradient(ellipse 70% 80% at 42% 30%, #FF9D80 0%, ${P.coral} 30%, #B5260E 68%, #5E0D03 100%)`} side="linear-gradient(90deg, #3A0702, #A3200B 25%, #6C1104 55%, #C4341A 80%, #3A0702)" topStyle={{ boxShadow: `inset 0 -10px 20px rgba(60,5,0,0.6), 0 0 ${40 + 60 * hover}px rgba(255,90,46,${0.25 + 0.4 * hover})` }}>
          <div style={{ position: "absolute", left: "16%", top: "10%", width: "46%", height: "26%", borderRadius: "50%", background: "radial-gradient(ellipse, rgba(255,255,255,0.75), rgba(255,255,255,0) 70%)", filter: "blur(2px)" }} />
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: T, fontWeight: 600, fontSize: 84, letterSpacing: "0.04em", color: "rgba(255,240,235,0.92)", transform: "scaleY(0.62)", textShadow: "0 -2px 0 rgba(0,0,0,0.25), 0 2px 0 rgba(255,255,255,0.25)" }}>STOP</div>
        </Cyl>
        <Mono size={20} color="rgba(243,239,231,0.55)" style={{ position: "absolute", left: 0, right: 0, top: Y + 150, textAlign: "center" }}>AI · OFF SWITCH · DO NOT PRESS</Mono>
      </div>
      <Caption t={t} words={[["even", 38.86], ["if", 38.96], ["there", 39.16], ["was", 39.34], ["a", 39.56], ["stop", 39.7], ["button", 39.9]]} x={0} y={70} w={EW} align="center" color="#fff" />
      <Caption t={t} words={[["we", 41.02], ["probably", 41.1], ["shouldn't", 41.42], ["press", 41.78], ["it", 42.02]]} x={0} y={920} w={EW} align="center" color={P.yellow} />
      {t > 39.5 ? (
        <svg width={104} height={104} viewBox="0 0 24 24" style={{ position: "absolute", left: cx, top: cy, filter: "drop-shadow(0 10px 14px rgba(0,0,0,0.55))" }}>
          <path d="M3 2v18l5-4.6 3.4 7.6 3-1.4-3.3-7.4H18z" fill="#fff" stroke="#111" strokeWidth={1.1} strokeLinejoin="round" />
        </svg>
      ) : null}
      <Grain />
    </AbsoluteFill>
  );
};

// E–F · everything we do, and the one thing left: being human
const TILES: { label: string; c?: string; still?: number; pos?: string }[] = [
  { label: "coding", c: P.ink }, { label: "driving", still: 2, pos: "60% 60%" }, { label: "design", c: P.lilac }, { label: "medicine", still: 10, pos: "50% 60%" },
  { label: "law", c: P.yellow }, { label: "music", c: P.green }, { label: "writing", still: 4 }, { label: "teaching", c: P.coral },
  { label: "science", still: 8 }, { label: "trading", c: P.ink }, { label: "art", c: P.lime }, { label: "research", still: 1 },
];
const Mosaic: React.FC<{ t: number }> = ({ t }) => {
  const cols = 6, cw = 260, ch = 230, X0 = 180, Y0 = 250, gap = 0;
  const human = eo(t, 12.4, 12.9);
  const center = { x: X0 + 2 * cw, y: Y0 + ch * 0.5, w: cw * 2, h: ch * 1.6 };
  return (
    <AbsoluteFill>
      <Field />
      <Caption t={t} words={t < 10.4 ? [["there", 7.95], ["really", 8.44], ["won't", 8.68], ["be", 8.84], ["anything", 9.0], ["AI", 9.58], ["can't", 9.86], ["do", 10.0]] : [["better", 10.84], ["than", 11.1], ["humans", 11.32], ["apart", 11.9], ["from", 12.36], ["being", 12.54], ["human", 12.76]]} x={140} y={60} w={1640} />
      <div style={{ position: "absolute", inset: 0, opacity: 1 - 0.8 * human }}>
        {TILES.map((d, i) => {
          const c = i % cols, r = Math.floor(i / cols);
          const k = eo(t, 8.1 + i * 0.07, 8.45 + i * 0.07);
          const x = X0 + c * (cw + gap), y = Y0 + r * (ch + gap);
          const claim = eo(t, 9.6 + i * 0.09, 9.8 + i * 0.09);
          return (
            <div key={d.label}>
              {d.still !== undefined ? <Still i={d.still} x={x} y={y} w={cw} h={ch} k={k} pos={d.pos} /> : <Block x={x} y={y} w={cw} h={ch} c={d.c!} k={k} />}
              <div style={{ position: "absolute", left: x + 14, top: y + ch - 46, padding: "4px 10px", background: claim > 0.5 ? P.coral : P.cream, color: claim > 0.5 ? "#fff" : P.ink, fontFamily: M, fontSize: 22, opacity: k }}>{claim > 0.5 ? `${d.label} · AI` : d.label}</div>
            </div>
          );
        })}
      </div>
      <Glow x={center.x + center.w / 2} y={center.y + center.h / 2} r={300} color={P.lime} o={0.55 * human} />
      <div style={{ position: "absolute", left: center.x, top: center.y, width: center.w, height: center.h, opacity: human, transform: `scale(${0.9 + 0.1 * human})` }}>
        <Win x={0} y={0} w={center.w} h={center.h} k={human} grade="bw" half z={1.5} ox="72% 35%" />
        <div style={{ position: "absolute", left: 0, top: center.h + 16, padding: "6px 14px", background: P.lime, color: P.ink, fontFamily: M, fontSize: 26 }}>being human · only us</div>
      </div>
      <Svg>
        <Line d={`M${X0 + cw * 6 + 10} ${Y0} L${X0 + cw * 6 + 10} ${Y0 + ch * 2}`} k={eo(t, 8.2, 9.0)} color={P.ink} w={2.5} />
      </Svg>
      <Grain />
    </AbsoluteFill>
  );
};
const PLENTY = ["energy", "food", "health", "homes", "time", "ideas", "travel", "learning", "art", "care", "water", "space"];
const Abundance: React.FC<{ t: number }> = ({ t }) => {
  const cols = 8, rows = 4, cw = 210, ch = 190, X0 = 120, Y0 = 200;
  const all = eo(t, 47.0, 47.4);
  return (
    <AbsoluteFill>
      <Field />
      {Array.from({ length: cols * rows }, (_, i) => {
        const c = i % cols, r = Math.floor(i / cols);
        const d = Math.hypot(c - 3.5, r - 1.5);
        const k = eo(t, 44.6 + d * 0.16, 44.95 + d * 0.16);
        const x = X0 + c * cw, y = Y0 + r * ch;
        const kind = (c * 7 + r * 3) % 5;
        const color = [P.ink, P.lime, P.lilac, P.yellow, P.coral][kind];
        return (
          <div key={i}>
            {kind === 1 && i % 3 === 0 ? <Still i={[0, 7, 9, 11, 2][i % 5]} x={x + 4} y={y + 4} w={cw - 8} h={ch - 8} k={k} /> : <Block x={x + 4} y={y + 4} w={cw - 8} h={ch - 8} c={color} k={k} />}
            <Mono size={20} color={kind === 0 ? P.cream : P.ink} style={{ position: "absolute", left: x + 16, top: y + 14, opacity: k }}>{PLENTY[i % PLENTY.length]}</Mono>
          </div>
        );
      })}
      <Win x={X0 + 3 * cw + 4} y={Y0 + ch + 4} w={cw * 2 - 8} h={ch * 2 - 8} k={eo(t, 42.3, 42.7)} z={1.6} ox="70% 35%" />
      <div style={{ position: "absolute", left: 0, right: 0, top: 960, textAlign: "center", fontFamily: T, fontSize: 64, letterSpacing: "-0.04em", color: P.ink }}>
        <span style={{ opacity: eo(t, 44.46, 44.7) }}>incredible abundance</span>
        <span style={{ marginLeft: 18, color: P.coral, opacity: all }}>for all</span>
      </div>
      <Caption t={t} words={[["the", 42.44], ["most", 42.58], ["likely", 42.72], ["outcome", 43.08]]} x={140} y={60} />
      <Grain />
    </AbsoluteFill>
  );
};

export const Edit: React.FC<{ t: number; fg: boolean }> = ({ t, fg }) => {
  let i = SCENES.length - 1;
  while (i > 0 && t < SCENES[i]) i--;
  const settle = i === 0 ? 1 : 1 + 0.03 * (1 - ease.out(ramp(t - SCENES[i], [0, 0.3])));
  return <AbsoluteFill style={{ transform: `scale(${settle})`, background: "#000" }}>{scenes[i](t, fg)}</AbsoluteFill>;
};
