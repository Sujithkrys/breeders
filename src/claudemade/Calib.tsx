// Calibration segment (7 s) at the reference's craft level: frame-filling type that bleeds off the edges, per-letter
// staggered entries with real motion blur (CameraMotionBlur sub-frame samples + directional ghost trails), light
// (ambient glow, bokeh orbs, a flare streak, sparks), a realistic light-theme editor window composited under the
// headline and sliced by a blade, a camera that keeps drifting. Our palette: black / white / Breeders blue.
import { CameraMotionBlur } from "@remotion/motion-blur";
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ease, ramp } from "../utils";

export const CALIB = { fps: 30, width: 1920, height: 1080, seconds: 7 };
const W = 1920, H = 1080;
export const K = { black: "#060608", white: "#F3F3EF", blue: "#2457FF", blue2: "#7C95FF", grey: "#8A8A93" };
const TYPE = "Unbounded, sans-serif", UI = "Inter, sans-serif", M = "'Geist Mono', monospace";
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const eo = (t: number, a: number, b: number) => ramp(t, [a, b], [0, 1], ease.out);
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------- light ----------
export const Grid: React.FC<{ c?: string }> = ({ c = "rgba(255,255,255,0.09)" }) => <div style={{ position: "absolute", inset: 0, backgroundImage: `radial-gradient(${c} 1.6px, transparent 1.8px)`, backgroundSize: "44px 44px" }} />;
export const Vignette: React.FC = () => <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 75% 70% at 50% 50%, transparent 45%, rgba(0,0,0,0.75) 100%)" }} />;
export const Ambient: React.FC<{ x?: number; y?: number; r?: number; c?: string; o?: number }> = ({ x = 960, y = 980, r = 900, c = K.blue, o = 0.45 }) => (
  <div style={{ position: "absolute", left: x - r, top: y - r * 0.5, width: r * 2, height: r, borderRadius: "50%", background: c, opacity: o, filter: "blur(160px)" }} />
);
export const Bokeh: React.FC<{ t: number; n?: number; c?: string; seed?: number }> = ({ t, n = 9, c = K.blue2, seed = 0 }) => (
  <>{Array.from({ length: n }, (_, i) => { const s = 30 + hash(i + seed) * 120, x = hash(i * 3 + seed) * W, y = hash(i * 7 + seed) * H + Math.sin(t * 0.8 + i) * 20; return <div key={i} style={{ position: "absolute", left: x - s / 2, top: y - s / 2, width: s, height: s, borderRadius: "50%", background: c, opacity: 0.18 + 0.25 * hash(i + 2 + seed), filter: `blur(${6 + hash(i + seed) * 14}px)` }} />; })}</>
);
export const Sparks: React.FC<{ t: number; t0: number; x: number; y: number; n?: number; c?: string }> = ({ t, t0, x, y, n = 40, c = "#FFFFFF" }) => {
  const u = t - t0; if (u < 0 || u > 0.9) return null;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: n }, (_, i) => { const a = hash(i) * Math.PI * 2, sp = 300 + hash(i + 1) * 900, d = sp * ease.out(u / 0.9), l = 20 + hash(i + 2) * 50; const x1 = x + Math.cos(a) * d, y1 = y + Math.sin(a) * d + 300 * u * u; return <line key={i} x1={x1} y1={y1} x2={x1 - Math.cos(a) * l} y2={y1 - Math.sin(a) * l} stroke={i % 3 ? c : K.blue2} strokeWidth={2 + hash(i) * 2} opacity={1 - u / 0.9} strokeLinecap="round" />; })}
    </svg>
  );
};
export const Flare: React.FC<{ t: number; t0: number; y: number }> = ({ t, t0, y }) => {
  const k = ramp(t, [t0, t0 + 0.45], [0, 1], ease.inOut); if (k <= 0 || k >= 1) return null;
  return (
    <>
      <div style={{ position: "absolute", left: lerp(-600, W, k) - 400, top: y - 3, width: 800, height: 6, background: "linear-gradient(90deg, transparent, #fff, transparent)", filter: "blur(1px)", boxShadow: `0 0 40px 10px ${K.blue}` }} />
      <div style={{ position: "absolute", left: lerp(-600, W, k) - 60, top: y - 60, width: 120, height: 120, borderRadius: "50%", background: "radial-gradient(circle, #fff 0%, rgba(124,149,255,0.6) 30%, transparent 70%)" }} />
    </>
  );
};

// ---------- type: per-letter, with directional ghost trails ----------
type Dir = "right" | "up" | "down" | "zoom";
export const Letters: React.FC<{ text: string; t: number; t0: number; size: number; color: string; dir?: Dir; stagger?: number; dur?: number; accent?: number; accentColor?: string; style?: React.CSSProperties }> = ({ text, t, t0, size, color, dir = "right", stagger = 0.035, dur = 0.28, accent = -1, accentColor = K.blue, style }) => (
  <div style={{ display: "flex", whiteSpace: "pre", fontFamily: TYPE, fontWeight: 900, fontSize: size, lineHeight: 0.86, letterSpacing: "-0.03em", ...style }}>
    {text.split("").map((ch, i) => {
      const a = t0 + i * stagger, k = eo(t, a, a + dur), v = 1 - k;
      const off = (m: number) => dir === "right" ? `translateX(${m * 700}px)` : dir === "up" ? `translateY(${m * 600}px)` : dir === "down" ? `translateY(${-m * 600}px)` : `scale(${1 + m * 2.5})`;
      const c = i === accent ? accentColor : color;
      return (
        <span key={i} style={{ position: "relative", display: "inline-block", opacity: clamp(k * 4) }}>
          {v > 0.02 ? [0.35, 0.7, 1.05].map((g) => <span key={g} style={{ position: "absolute", left: 0, top: 0, color: c, opacity: 0.22 * (1 - g / 1.2), transform: off(v * (1 + g * 0.5)), filter: "blur(4px)" }}>{ch}</span>) : null}
          <span style={{ display: "inline-block", color: c, transform: off(v), filter: v > 0.05 ? `blur(${v * 10}px)` : undefined }}>{ch}</span>
        </span>
      );
    })}
  </div>
);
// the drifting camera
export const Drift: React.FC<{ t: number; t0: number; z?: [number, number]; rot?: number; children: React.ReactNode; ox?: string }> = ({ t, t0, z = [1.0, 1.05], rot = 0.6, children, ox = "50% 50%" }) => (
  <AbsoluteFill style={{ transform: `scale(${lerp(z[0], z[1], clamp((t - t0) / 1.5))}) rotate(${Math.sin((t - t0) * 0.9) * rot}deg)`, transformOrigin: ox }}>{children}</AbsoluteFill>
);

// a realistic light-theme editor window (generic NLE)
export const EditorWin: React.FC<{ t: number; t0: number }> = ({ t, t0 }) => {
  const ph = lerp(260, 900, clamp((t - t0) / 1.2));
  const rows: [string, string, number[]][] = [["Text", "#B8B8C0", [120, 330, 560]], ["Shape 1", "#FF8A3D", [150, 420, 700]], ["Camera", "#7C95FF", [90, 480, 820]], ["Glow", "#4FD18B", [260, 610]]];
  return (
    <div style={{ width: 1180, borderRadius: 18, background: "#F4F4F6", boxShadow: "0 50px 120px rgba(0,0,0,0.6), 0 0 0 1px rgba(0,0,0,0.2)", overflow: "hidden", fontFamily: UI }}>
      <div style={{ height: 50, background: "#E8E8EC", display: "flex", alignItems: "center", gap: 9, padding: "0 18px", borderBottom: "1px solid #D4D4DA" }}>{["#FF5F57", "#FEBC2E", "#28C840"].map((c) => <span key={c} style={{ width: 13, height: 13, borderRadius: 7, background: c }} />)}<span style={{ flex: 1, textAlign: "center", fontFamily: M, fontSize: 22, color: "#333" }}>Editor — intro_final_v7</span></div>
      <div style={{ position: "relative", height: 300 }}>
        <div style={{ position: "absolute", left: 210, right: 30, top: 18, height: 26, borderBottom: "1px solid #D4D4DA" }}>{Array.from({ length: 12 }, (_, i) => <div key={i} style={{ position: "absolute", left: i * 78, top: 8, width: 1, height: 12, background: "#AAA" }} />)}</div>
        {rows.map(([n, c, ks], r) => (
          <div key={n} style={{ position: "absolute", left: 0, right: 0, top: 60 + r * 58, height: 50, display: "flex", alignItems: "center" }}>
            <span style={{ width: 210, paddingLeft: 24, fontSize: 24, color: "#444", display: "flex", alignItems: "center", gap: 12 }}><span style={{ width: 12, height: 12, borderRadius: 3, background: c }} />{n}</span>
            <div style={{ position: "absolute", left: 210 + ks[0], width: ks[ks.length - 1] - ks[0], height: 18, borderRadius: 4, background: c, opacity: 0.85 }} />
            {ks.map((x) => <div key={x} style={{ position: "absolute", left: 210 + x - 11, width: 22, height: 22, background: "#111", transform: "rotate(45deg)" }} />)}
          </div>
        ))}
        <div style={{ position: "absolute", left: 210 + ph - 300, top: 14, bottom: 0, width: 3, background: "#FF3B4E" }}><div style={{ position: "absolute", left: -8, top: 0, width: 19, height: 16, borderRadius: 4, background: "#FF3B4E" }} /></div>
      </div>
    </div>
  );
};

// ---------- the segment ----------
export const shots: { at: number; r: (t: number, t0: number) => React.ReactNode }[] = [
  // I HAVEN'T — huge, bleeding off the left/right edges, letters racing in
  { at: 0, r: (t, t0) => (
    <AbsoluteFill style={{ background: K.black }}>
      <Grid /><Ambient /><Bokeh t={t} n={7} /><Vignette />
      <Drift t={t} t0={t0} z={[1.06, 1.0]}>
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}><Letters text="I HAVEN'T" t={t} t0={t0} size={230} color={K.white} /></AbsoluteFill>
      </Drift>
    </AbsoluteFill>
  ) },
  // OPENED — white flip, rising letters, a blue full stop
  { at: 0.55, r: (t, t0) => (
    <AbsoluteFill style={{ background: K.white }}>
      <Grid c="rgba(0,0,0,0.08)" />
      <Drift t={t} t0={t0} z={[1.0, 1.06]}>
        <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center" }}><Letters text="OPENED." t={t} t0={t0} size={290} color={K.black} dir="up" accent={6} style={{ marginBottom: 90 }} /></AbsoluteFill>
      </Drift>
    </AbsoluteFill>
  ) },
  // AN EDITING APP — headline over a real-looking editor window that slides up, then a blade slices it
  { at: 1.1, r: (t, t0) => {
    const win = eo(t, t0 + 0.1, t0 + 0.45), cut = ramp(t, [t0 + 0.95, t0 + 1.1], [0, 1], ease.inOut), sep = eo(t, t0 + 1.1, t0 + 1.4);
    const w = <div style={{ transform: `translateY(${(1 - win) * 500}px)` }}><EditorWin t={t} t0={t0} /></div>;
    return (
      <AbsoluteFill style={{ background: K.black }}>
        <Grid /><Ambient c="#3A1F9E" o={0.4} /><Vignette />
        <Drift t={t} t0={t0} z={[1.0, 1.05]} ox="50% 30%">
          <div style={{ position: "absolute", left: 0, right: 0, top: 90, display: "flex", justifyContent: "center" }}><Letters text="AN EDITING APP" t={t} t0={t0} size={130} color={K.white} stagger={0.022} /></div>
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 330 }}>
            <div style={{ position: "relative", transform: "scale(1.25) perspective(1600px) rotateX(8deg)", transformOrigin: "50% 0%" }}>
              <div style={{ clipPath: "polygon(0 0, 56% 0, 44% 100%, 0 100%)", transform: `translate(${-sep * 120}px, ${sep * 80}px) rotate(${-sep * 4}deg)` }}>{w}</div>
              <div style={{ position: "absolute", inset: 0, clipPath: "polygon(56% 0, 100% 0, 100% 100%, 44% 100%)", transform: `translate(${sep * 120}px, ${sep * 80}px) rotate(${sep * 4}deg)` }}>{w}</div>
            </div>
          </AbsoluteFill>
        </Drift>
        {cut > 0 && cut < 1 ? <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}><line x1={1080} y1={320} x2={lerp(1080, 820, cut)} y2={lerp(320, 1080, cut)} stroke="#fff" strokeWidth={9} style={{ filter: "drop-shadow(0 0 18px #fff) drop-shadow(0 0 40px #7C95FF)" }} /></svg> : null}
        <Sparks t={t} t0={t0 + 1.05} x={950} y={700} />
      </AbsoluteFill>
    );
  } },
  // IN 30 DAYS — blue flip, the 30 rolls in huge and cropped
  { at: 2.6, r: (t, t0) => {
    const n = Math.round(ramp(t, [t0, t0 + 0.6], [0, 30], ease.out));
    return (
      <AbsoluteFill style={{ background: K.blue }}>
        <Grid c="rgba(255,255,255,0.12)" />
        <Drift t={t} t0={t0} z={[1.08, 1.0]}>
          <div style={{ position: "absolute", left: 60, top: 70 }}><Letters text="IN" t={t} t0={t0} size={120} color={K.white} /></div>
          <div style={{ position: "absolute", right: 80, bottom: -60, fontFamily: TYPE, fontWeight: 900, fontSize: 640, lineHeight: 0.8, color: K.white, letterSpacing: "-0.05em", fontVariantNumeric: "tabular-nums", filter: t - t0 < 0.5 ? `blur(${(1 - (t - t0) / 0.5) * 8}px)` : undefined }}>{String(n).padStart(2, "0")}</div>
          <div style={{ position: "absolute", left: 60, bottom: 90 }}><Letters text="DAYS." t={t} t0={t0 + 0.45} size={120} color={K.black} dir="up" /></div>
        </Drift>
      </AbsoluteFill>
    );
  } },
  // EVERY — black, letters dropping in, bokeh
  { at: 3.8, r: (t, t0) => (
    <AbsoluteFill style={{ background: K.black }}>
      <Grid /><Ambient y={100} o={0.35} /><Bokeh t={t} n={10} seed={4} /><Vignette />
      <Drift t={t} t0={t0} z={[1.0, 1.08]}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}><Letters text="EVERY" t={t} t0={t0} size={300} color={K.white} dir="down" stagger={0.05} /></AbsoluteFill>
      </Drift>
    </AbsoluteFill>
  ) },
  // FRAME — white, a viewfinder slams around the word
  { at: 4.5, r: (t, t0) => {
    const k = eo(t, t0 + 0.15, t0 + 0.35);
    return (
      <AbsoluteFill style={{ background: K.white }}>
        <Grid c="rgba(0,0,0,0.08)" />
        <Drift t={t} t0={t0} z={[1.0, 1.06]}>
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}><Letters text="FRAME" t={t} t0={t0} size={290} color={K.black} dir="zoom" stagger={0.03} /></AbsoluteFill>
          {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b], i) => <div key={i} style={{ position: "absolute", left: a ? undefined : lerp(-200, 90, k), right: a ? lerp(-200, 90, k) : undefined, top: b ? undefined : lerp(-200, 120, k), bottom: b ? lerp(-200, 120, k) : undefined, width: 120, height: 120, borderLeft: a ? undefined : `14px solid ${K.blue}`, borderRight: a ? `14px solid ${K.blue}` : undefined, borderTop: b ? undefined : `14px solid ${K.blue}`, borderBottom: b ? `14px solid ${K.blue}` : undefined }} />)}
          <div style={{ position: "absolute", left: 120, top: 150, fontFamily: M, fontSize: 30, color: "#FF3B4E", opacity: k }}>● REC  00:00:04:15</div>
        </Drift>
      </AbsoluteFill>
    );
  } },
  // WRITTEN BY CLAUDE — the reveal: flare streak, sparks, glow, the mark assembles
  { at: 5.2, r: (t, t0) => {
    const m = eo(t, t0 + 0.2, t0 + 0.6), w = eo(t, t0 + 0.35, t0 + 0.6);
    return (
      <AbsoluteFill style={{ background: K.black }}>
        <Grid /><Ambient y={540} r={700} c="#B5532F" o={0.45 * m} /><Bokeh t={t} n={12} seed={9} c="#E8936F" /><Vignette />
        <Drift t={t} t0={t0} z={[1.1, 1.0]}>
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
            <div style={{ fontFamily: TYPE, fontWeight: 700, fontSize: 56, color: "#E8A285", letterSpacing: "0.3em", marginBottom: 30, opacity: eo(t, t0, t0 + 0.2) }}>WRITTEN BY</div>
            <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
              <svg width={180} height={180} viewBox="-50 -50 100 100" style={{ filter: "drop-shadow(0 0 30px rgba(217,119,87,0.55))" }}>
                {Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * Math.PI * 2 + 0.2, len = 44 + (i % 3) * 3, ww = 10 - (i % 2) * 1.5, x = Math.cos(a), y = Math.sin(a), nx = -y, ny = x, f = 1 - eo(t, t0 + 0.15 + i * 0.03, t0 + 0.45 + i * 0.03); return <path key={i} transform={`translate(${x * 120 * f} ${y * 120 * f}) rotate(${f * 90})`} opacity={1 - f} d={`M${nx * ww * 0.5} ${ny * ww * 0.5} L${x * len + nx * 1.6} ${y * len + ny * 1.6} L${x * len - nx * 1.6} ${y * len - ny * 1.6} L${-nx * ww * 0.5} ${-ny * ww * 0.5}Z`} fill="#D97757" />; })}
                <circle r={11 * m} fill="#D97757" />
              </svg>
              <div style={{ fontFamily: TYPE, fontWeight: 900, fontSize: 180, color: K.white, letterSpacing: "-0.03em", opacity: w, transform: `scaleX(${lerp(1.8, 1, w)})`, transformOrigin: "0 50%", filter: w < 0.98 ? `blur(${(1 - w) * 12}px)` : `drop-shadow(0 0 30px rgba(217,119,87,0.45))` }}>CLAUDE</div>
            </div>
          </AbsoluteFill>
        </Drift>
        <Flare t={t} t0={t0 + 0.3} y={610} />
        <Sparks t={t} t0={t0 + 0.5} x={960} y={600} n={60} />
      </AbsoluteFill>
    );
  } },
];

const Segment: React.FC = () => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  let i = shots.length - 1;
  while (i > 0 && t < shots[i].at) i--;
  return <>{shots[i].r(t, shots[i].at)}</>;
};
export const Calib: React.FC = () => (
  <AbsoluteFill style={{ background: K.black }}>
    <CameraMotionBlur shutterAngle={200} samples={6}><Segment /></CameraMotionBlur>
  </AbsoluteFill>
);
