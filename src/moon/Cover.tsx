// Cover / thumbnail for "Chandrudu maayam aithe?": a calm Flow frame of Charminar at night (public dir D:/render/coverpub,
// bg3.png = the frame with its small Moon painted out) with a big ink-outlined Moon drawn over the sky, its right side breaking into specks as it vanishes, and the
// title in two huge lines over a dark fade at the bottom. Render as a still.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, Img, staticFile } from "remotion";

export const MOON_COVER = { width: 1080, height: 1920 };
const TE = "'Noto Sans Telugu', sans-serif", SANS = "Geist, sans-serif";

// the Moon: cream disc, ink outline, soft craters, a cool halo; it fades out to the right and breaks into drifting specks
const CX = 880, CY = 300, R = 170;
const MARIA: [number, number, number, number, number][] = [[-55, -40, 62, 44, -20], [10, 40, 70, 50, 15], [-75, 60, 34, 26, 0], [60, -55, 36, 28, 30]];
const CRATERS: [number, number, number][] = [[-30, -85, 14], [55, 20, 18], [-100, 10, 10], [20, 110, 13], [-50, 110, 8], [85, -20, 9], [-5, -20, 7]];
const SPECKS = Array.from({ length: 70 }, (_, i) => { const r = (n: number) => { const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x); };
  const ang = (r(1) - 0.5) * 1.6, d = R * (0.75 + r(2) * 1.1); return { x: CX + Math.cos(ang) * d, y: CY + Math.sin(ang) * d * 0.9, s: 3 + r(3) * 9, o: 0.25 + 0.75 * (1 - (d - R * 0.75) / (R * 1.1)) }; });
const Moon: React.FC = () => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <radialGradient id="halo"><stop offset="0" stopColor="rgba(220,235,255,0.45)" /><stop offset="0.5" stopColor="rgba(200,220,255,0.14)" /><stop offset="1" stopColor="rgba(200,220,255,0)" /></radialGradient>
      <radialGradient id="disc" cx="0.4" cy="0.38"><stop offset="0" stopColor="#FFFDF2" /><stop offset="0.6" stopColor="#F3E7C4" /><stop offset="1" stopColor="#D8C89A" /></radialGradient>
      <linearGradient id="fade" x1="0" x2="1"><stop offset="0" stopColor="#fff" /><stop offset="0.55" stopColor="#fff" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
      <filter id="soft"><feGaussianBlur stdDeviation="6" /></filter>
      <mask id="vanish"><rect x={CX - R - 10} y={CY - R - 10} width={2 * R + 20} height={2 * R + 20} fill="url(#fade)" /></mask>
    </defs>
    <circle cx={CX} cy={CY} r={R * 2.1} fill="url(#halo)" />
    <g mask="url(#vanish)">
      <circle cx={CX} cy={CY} r={R} fill="url(#disc)" stroke="#2E2A22" strokeWidth={5} />
      {MARIA.map(([x, y, rx, ry, rot], i) => <ellipse key={i} cx={CX + x} cy={CY + y} rx={rx} ry={ry} transform={`rotate(${rot} ${CX + x} ${CY + y})`} fill="rgba(160,145,105,0.28)" filter="url(#soft)" />)}
      {CRATERS.map(([x, y, r], i) => <g key={i}><circle cx={CX + x} cy={CY + y} r={r} fill="rgba(150,132,90,0.3)" /><path d={`M ${CX + x - r * 0.8} ${CY + y + r * 0.45} A ${r} ${r} 0 0 0 ${CX + x + r * 0.8} ${CY + y + r * 0.45}`} fill="none" stroke="rgba(255,252,235,0.7)" strokeWidth={2} /></g>)}
    </g>
    {SPECKS.filter((p) => p.x > CX + R * 0.2).map((p, i) => <rect key={i} x={p.x} y={p.y} width={p.s} height={p.s} rx={1.5} fill="#F3E7C4" opacity={p.o} />)}
  </svg>
);

export const MoonCover: React.FC = () => {
  const [h] = useState(() => delayRender("cover fonts"));
  useEffect(() => {
    const fs = [new FontFace("Noto Sans Telugu", `url(${staticFile("fonts/telugu/nst-1.woff2")})`, { weight: "100 900" }), new FontFace("Geist", `url(${staticFile("fonts/geist-sans-latin-700-normal.woff2")})`, { weight: "700" })];
    Promise.all(fs.map((f) => f.load())).then((l) => { l.forEach((f) => document.fonts.add(f)); return document.fonts.ready; }).then(() => continueRender(h));
  }, [h]);
  const shadow = "0 6px 30px rgba(0,0,0,0.75), 0 2px 6px rgba(0,0,0,0.6)";
  return (
    <AbsoluteFill style={{ background: "#05060C" }}>
      <Img src={staticFile("bg3.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      <Moon />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,6,12,0) 42%, rgba(5,6,12,0.55) 60%, rgba(5,6,12,0.92) 82%, rgba(5,6,12,0.97) 100%)" }} />
      <div style={{ position: "absolute", left: 56, right: 56, bottom: 250, textAlign: "center" }}>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 34, letterSpacing: "0.18em", color: "#FFD23F", textShadow: shadow, marginBottom: 18 }}>WHAT IF THE MOON VANISHED?</div>
        <div style={{ fontFamily: TE, fontWeight: 900, fontSize: 172, lineHeight: 1.2, whiteSpace: "nowrap", color: "#FFFFFF", textShadow: shadow, letterSpacing: "-0.01em" }}>చంద్రుడు</div>
        <div style={{ fontFamily: TE, fontWeight: 900, fontSize: 172, lineHeight: 1.2, whiteSpace: "nowrap", color: "#FF5A1F", textShadow: shadow, letterSpacing: "-0.01em" }}>మాయమైతే?</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 90, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: "0.16em", color: "rgba(255,255,255,0.85)" }}>kathavitu</div>
    </AbsoluteFill>
  );
};
