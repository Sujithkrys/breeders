// Motion-graphics layers for "Claude made this": every one is a pure function of t (seconds), so it animates
// deterministically in the film and freezes cleanly on the esheet. 1920×1080 stage.
import React from "react";

export const LIME = "#C6FF3D", BLUE = "#2F7BFF", PINK = "#FF3B5C", WHITE = "#F4F6FA";
const W = 1920, H = 1080;
export const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// a perspective grid floor that scrolls toward the camera
export const Floor: React.FC<{ t: number; c?: string; o?: number; horizon?: number }> = ({ t, c = BLUE, o = 0.55, horizon = 640 }) => {
  const rows = 14, cols = 24, hz = horizon;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: o }}>
      <defs><linearGradient id="fl" x1="0" y1={hz} x2="0" y2={H} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor={c} stopOpacity={0} /><stop offset="1" stopColor={c} stopOpacity={1} /></linearGradient></defs>
      {Array.from({ length: cols + 1 }, (_, i) => { const x = (i / cols - 0.5) * W * 3.2 + W / 2; return <line key={"v" + i} x1={W / 2 + (x - W / 2) * 0.02} y1={hz} x2={x} y2={H} stroke="url(#fl)" strokeWidth={1.6} />; })}
      {Array.from({ length: rows }, (_, i) => { const k = ((i + (t * 1.2) % 1) / rows); const y = hz + (H - hz) * Math.pow(k, 2.2); return <line key={"h" + i} x1={0} y1={y} x2={W} y2={y} stroke={c} strokeOpacity={Math.pow(k, 1.5)} strokeWidth={1.6} />; })}
    </svg>
  );
};
// drifting particle dust with depth (size/brightness by z)
export const Dust: React.FC<{ t: number; n?: number; c?: string; speed?: number; seed?: number }> = ({ t, n = 90, c = WHITE, speed = 1, seed = 0 }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
    {Array.from({ length: n }, (_, i) => {
      const z = hash(i + seed), x = (hash(i * 3 + seed) * W + t * 40 * speed * (0.3 + z)) % W, y = (hash(i * 7 + seed) * H - t * 25 * speed * z + H * 10) % H;
      return <circle key={i} cx={x} cy={y} r={0.8 + z * 2.6} fill={c} opacity={0.15 + 0.6 * z * (0.6 + 0.4 * Math.sin(t * 3 + i))} />;
    })}
  </svg>
);
// stacked sine ribbons (like a light-wave)
export const Ribbons: React.FC<{ t: number; n?: number; c?: string; c2?: string; y?: number; amp?: number; o?: number }> = ({ t, n = 26, c = BLUE, c2 = LIME, y = 540, amp = 160, o = 0.7 }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: o, mixBlendMode: "screen" }}>
    {Array.from({ length: n }, (_, i) => {
      const k = i / (n - 1);
      const pts = Array.from({ length: 49 }, (_, j) => { const x = (j / 48) * W; const ph = x / 380 + t * 1.4 + k * 2.4; return `${x},${y + Math.sin(ph) * amp * (0.4 + 0.6 * Math.sin(k * Math.PI)) + Math.sin(ph * 2.3 + k) * 26 + (k - 0.5) * 60}`; }).join(" ");
      return <polyline key={i} points={pts} fill="none" stroke={i % 6 === 0 ? c2 : c} strokeWidth={i % 6 === 0 ? 2.4 : 1.2} opacity={0.25 + 0.75 * Math.sin(k * Math.PI)} />;
    })}
  </svg>
);
// expanding shockwave rings from a hit at t0
export const Shock: React.FC<{ t: number; t0: number; x?: number; y?: number; c?: string; n?: number }> = ({ t, t0, x = W / 2, y = H / 2, c = LIME, n = 3 }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
    {Array.from({ length: n }, (_, i) => { const u = t - t0 - i * 0.12; if (u < 0 || u > 1.1) return null; const k = u / 1.1; return <circle key={i} cx={x} cy={y} r={60 + k * 900} fill="none" stroke={c} strokeWidth={10 * (1 - k)} opacity={1 - k} />; })}
  </svg>
);
// a radial burst of light rays
export const Rays: React.FC<{ t: number; x?: number; y?: number; c?: string; n?: number; len?: number }> = ({ t, x = W / 2, y = H / 2, c = LIME, n = 36, len = 900 }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, mixBlendMode: "screen" }}>
    {Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2 + t * 0.15, r0 = 160 + hash(i) * 80, r1 = r0 + len * (0.4 + 0.6 * hash(i + 9)) * (0.7 + 0.3 * Math.sin(t * 2 + i));
      return <line key={i} x1={x + Math.cos(a) * r0} y1={y + Math.sin(a) * r0} x2={x + Math.cos(a) * r1} y2={y + Math.sin(a) * r1} stroke={c} strokeWidth={1 + 2 * hash(i + 3)} opacity={0.15 + 0.35 * hash(i + 5)} />;
    })}
  </svg>
);
// orbit rings with travelling dots
export const Orbits: React.FC<{ t: number; x?: number; y?: number; r?: number; c?: string; tilt?: number }> = ({ t, x = W / 2, y = H / 2, r = 380, c = BLUE, tilt = 0.32 }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
    {[1, 1.35, 1.75].map((m, i) => {
      const a = t * (0.9 - i * 0.25) + i * 2;
      return (
        <g key={i} transform={`rotate(${-18 + i * 24} ${x} ${y})`}>
          <ellipse cx={x} cy={y} rx={r * m} ry={r * m * tilt} fill="none" stroke={c} strokeOpacity={0.45 - i * 0.1} strokeWidth={1.6} />
          <circle cx={x + Math.cos(a) * r * m} cy={y + Math.sin(a) * r * m * tilt} r={9 - i * 2} fill={i === 1 ? LIME : c} style={{ filter: `drop-shadow(0 0 10px ${i === 1 ? LIME : c})` }} />
        </g>
      );
    })}
  </svg>
);
// a diagonal light sweep across the frame
export const Sweep: React.FC<{ t: number; t0: number; dur?: number; c?: string }> = ({ t, t0, dur = 0.9, c = "rgba(255,255,255,0.22)" }) => {
  const k = (t - t0) / dur;
  if (k < 0 || k > 1) return null;
  return <div style={{ position: "absolute", inset: 0, background: `linear-gradient(105deg, transparent ${k * 140 - 30}%, ${c} ${k * 140 - 15}%, transparent ${k * 140}%)`, mixBlendMode: "screen", pointerEvents: "none" }} />;
};
// horizontal scanlines + a moving scan beam
export const Scan: React.FC<{ t: number; c?: string }> = ({ t, c = LIME }) => (
  <>
    <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(0deg, rgba(255,255,255,0.025) 0 2px, transparent 2px 5px)", pointerEvents: "none" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: ((t * 420) % (H + 200)) - 100, height: 120, background: `linear-gradient(180deg, transparent, ${c}22, transparent)`, pointerEvents: "none" }} />
  </>
);
// pieces of a square flying apart (u 0..1)
export const Shatter: React.FC<{ u: number; x: number; y: number; size: number; c: string; n?: number }> = ({ u, x, y, size, c, n = 7 }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
    {Array.from({ length: n * n }, (_, i) => {
      const gx = i % n, gy = Math.floor(i / n), s = size / n;
      const cx = x - size / 2 + gx * s + s / 2, cy = y - size / 2 + gy * s + s / 2;
      const dx = cx - x, dy = cy - y, d = Math.hypot(dx, dy) || 1, sp = (300 + hash(i) * 700) * u;
      return <rect key={i} x={cx + (dx / d) * sp - s / 2} y={cy + (dy / d) * sp + 400 * u * u - s / 2} width={s * 0.92} height={s * 0.92} fill={c} opacity={1 - u} transform={`rotate(${(hash(i + 4) - 0.5) * 720 * u} ${cx + (dx / d) * sp} ${cy + (dy / d) * sp + 400 * u * u})`} />;
    })}
  </svg>
);
// extruded "3D" type: stacked layers behind the face
export const Extrude: React.FC<{ children: React.ReactNode; size: number; color: string; side: string; depth?: number; style?: React.CSSProperties; font?: string }> = ({ children, size, color, side, depth = 14, style, font = "'Inter Tight', Inter, sans-serif" }) => {
  const sh = Array.from({ length: depth }, (_, i) => `${(i + 1) * 0.9}px ${(i + 1) * 1.4}px 0 ${side}`).join(", ");
  return <div style={{ fontFamily: font, fontWeight: 800, fontSize: size, letterSpacing: "-0.045em", lineHeight: 0.92, color, textShadow: `${sh}, 0 ${depth * 1.6 + 20}px 60px rgba(0,0,0,0.6), 0 0 40px ${color}55`, textAlign: "center", ...style }}>{children}</div>;
};
// RGB-split glitch copy of a word
export const Glitch: React.FC<{ children: React.ReactNode; size: number; amt: number; style?: React.CSSProperties }> = ({ children, size, amt, style }) => (
  <div style={{ position: "relative", fontFamily: "'Inter Tight', Inter, sans-serif", fontWeight: 800, fontSize: size, letterSpacing: "-0.045em", lineHeight: 0.92, ...style }}>
    <span style={{ position: "absolute", left: -amt, top: 0, color: "#FF2A6D", mixBlendMode: "screen", clipPath: "inset(10% 0 45% 0)" }}>{children}</span>
    <span style={{ position: "absolute", left: amt, top: 0, color: "#2AE8FF", mixBlendMode: "screen", clipPath: "inset(52% 0 8% 0)" }}>{children}</span>
    <span style={{ color: WHITE }}>{children}</span>
  </div>
);
// nested frames receding into depth (a tunnel)
export const Tunnel: React.FC<{ t: number; c?: string; n?: number }> = ({ t, c = LIME, n = 9 }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
    {Array.from({ length: n }, (_, i) => {
      const k = ((i + (t * 0.8) % 1) / n), s = Math.pow(k, 2.4);
      const w = 120 + s * 2200, h = w * 0.56;
      return <rect key={i} x={W / 2 - w / 2} y={H / 2 - h / 2} width={w} height={h} rx={30 * s} fill="none" stroke={i % 3 ? c : BLUE} strokeWidth={1 + 4 * s} opacity={Math.min(1, s * 3) * (1 - s * 0.6)} />;
    })}
  </svg>
);
// energy pulses travelling along a polyline
export const Energy: React.FC<{ t: number; d: string; c?: string; n?: number }> = ({ t, d, c = LIME, n = 3 }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
    <path d={d} fill="none" stroke={c} strokeOpacity={0.25} strokeWidth={3} />
    {Array.from({ length: n }, (_, i) => { const k = ((t * 0.9 + i / n) % 1); return <path key={i} d={d} pathLength={1} fill="none" stroke={c} strokeWidth={6} strokeLinecap="round" strokeDasharray={`0.06 1`} strokeDashoffset={-k} style={{ filter: `drop-shadow(0 0 10px ${c})` }} />; })}
  </svg>
);
// halftone dots
export const Halftone: React.FC<{ c?: string; o?: number }> = ({ c = "#05060A", o = 0.25 }) => (
  <div style={{ position: "absolute", inset: 0, backgroundImage: `radial-gradient(${c} 30%, transparent 32%)`, backgroundSize: "18px 18px", opacity: o, WebkitMaskImage: "radial-gradient(ellipse 70% 60% at 50% 50%, transparent 30%, #000 100%)", maskImage: "radial-gradient(ellipse 70% 60% at 50% 50%, transparent 30%, #000 100%)" }} />
);
// a wireframe torus (for the morph)
export const Torus: React.FC<{ t: number; x: number; y: number; r: number; c?: string }> = ({ t, x, y, r, c = LIME }) => {
  const R = r, rr = r * 0.38, ry = t * 0.8, rx = 0.9;
  const P = (u: number, v: number) => {
    let X = (R + rr * Math.cos(v)) * Math.cos(u), Y = (R + rr * Math.cos(v)) * Math.sin(u), Z = rr * Math.sin(v);
    const X1 = X * Math.cos(ry) + Z * Math.sin(ry); Z = -X * Math.sin(ry) + Z * Math.cos(ry); X = X1;
    const Y1 = Y * Math.cos(rx) - Z * Math.sin(rx);
    return [x + X, y + Y1];
  };
  const lines: string[] = [];
  for (let i = 0; i < 18; i++) lines.push(Array.from({ length: 25 }, (_, j) => P((i / 18) * Math.PI * 2, (j / 24) * Math.PI * 2).join(",")).join(" "));
  for (let j = 0; j < 10; j++) lines.push(Array.from({ length: 41 }, (_, i) => P((i / 40) * Math.PI * 2, (j / 10) * Math.PI * 2).join(",")).join(" "));
  return <svg width={W} height={H} style={{ position: "absolute", inset: 0, filter: `drop-shadow(0 0 8px ${c})` }}>{lines.map((p, i) => <polyline key={i} points={p} fill="none" stroke={c} strokeWidth={1.4} opacity={0.75} />)}</svg>;
};
