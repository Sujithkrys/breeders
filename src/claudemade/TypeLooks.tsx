// "Written, not animated." — our own kinetic-typography piece for the user's monitor (replaces the neon concept that
// followed the reference too closely). Editorial palette: warm paper, ink, Claude coral, Breeders blue. The text IS the
// motion graphics: split, mask, morph (gooey), melt, extrude, particles, grid, paths — each a labelled technique card.
// One still per frame for the esheet.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

export const TYPE_LOOKS = { frames: 16, fps: 30, width: 1920, height: 1080 };
export const P = { paper: "#F2EEE6", ink: "#09090B", ink2: "#8E8A84", coral: "#8F7BFF", blue: "#2F7BFF", line: "rgba(242,238,230,0.12)" };
const T = "'Inter Tight', Inter, sans-serif", F = "Figtree, Inter, sans-serif", M = "'Geist Mono', monospace";
const W = 1920, H = 1080;
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------- shared ----------
const Page: React.FC<{ children: React.ReactNode; dark?: boolean; n?: string; label?: string; spec?: string }> = ({ children, n, label, spec }) => {
  const dark = true;
  const fg = dark ? P.paper : P.ink;
  return (
    <AbsoluteFill style={{ background: dark ? P.ink : P.paper, overflow: "hidden", color: fg }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: dark ? 0.06 : 0.08, mixBlendMode: dark ? "screen" : "multiply" }}>
        <filter id="pg"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves={2} stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter>
        <rect width="100%" height="100%" filter="url(#pg)" />
      </svg>
      {/* editorial frame: margin rules + corner marks */}
      <div style={{ position: "absolute", left: 60, right: 60, top: 60, bottom: 60, border: `1px solid ${dark ? "rgba(242,238,230,0.12)" : P.line}` }} />
      {n ? <div style={{ position: "absolute", left: 90, top: 86, fontFamily: M, fontSize: 24, color: dark ? "rgba(242,238,230,0.6)" : P.ink2, display: "flex", gap: 18 }}><span style={{ color: P.coral }}>{n}</span><span>/ {label}</span></div> : null}
      {spec ? <div style={{ position: "absolute", right: 90, top: 86, fontFamily: M, fontSize: 22, color: dark ? "rgba(242,238,230,0.5)" : P.ink2 }}>{spec}</div> : null}
      {children}
      <div style={{ position: "absolute", left: 90, bottom: 80, fontFamily: M, fontSize: 18, color: dark ? "rgba(242,238,230,0.4)" : "rgba(242,238,230,0.4)" }}>written by claude · frame-by-frame in code</div>
    </AbsoluteFill>
  );
};
const Big: React.FC<{ children: React.ReactNode; size?: number; color?: string; w?: number; style?: React.CSSProperties }> = ({ children, size = 220, color, w = 700, style }) => (
  <div style={{ fontFamily: T, fontWeight: w, fontSize: size, letterSpacing: "-0.05em", lineHeight: 0.9, color, ...style }}>{children}</div>
);
const Center: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", ...style }}>{children}</AbsoluteFill>;
// Claude's mark in our palette: a violet → electric-blue gradient with a soft bloom (no orange)
let markId = 0;
const ClaudeMark: React.FC<{ size: number; color?: string }> = ({ size, color }) => {
  const id = `cm${size}${markId++ % 1000}`;
  const fill = color ?? `url(#${id})`;
  return (
    <svg width={size} height={size} viewBox="-50 -50 100 100" style={{ overflow: "visible", filter: color ? undefined : "drop-shadow(0 0 18px rgba(124,108,255,0.55))" }}>
      <defs><linearGradient id={id} x1="-50" y1="-50" x2="50" y2="50" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#C4B5FF" /><stop offset="0.5" stopColor="#8F7BFF" /><stop offset="1" stopColor="#2F7BFF" /></linearGradient></defs>
      {Array.from({ length: 11 }, (_, i) => {
        const a = (i / 11) * Math.PI * 2 + 0.2, len = 44 + (i % 3) * 3, w = 10 - (i % 2) * 1.5, x = Math.cos(a), y = Math.sin(a), nx = -y, ny = x;
        return <path key={i} d={`M${nx * w * 0.5} ${ny * w * 0.5} L${x * len + nx * 1.6} ${y * len + ny * 1.6} L${x * len - nx * 1.6} ${y * len - ny * 1.6} L${-nx * w * 0.5} ${-ny * w * 0.5}Z`} fill={fill} />;
      })}
      <circle r={11} fill={fill} />
    </svg>
  );
};
const CODE = "const word = split(text).map((ch, i) => spring({ t: t - i * 0.04, damping: 11 }));\nmask.circle({ r: ease.out(t) * 900 }).reveal(word);\nmorph(word, blob, { goo: 18, threshold: 0.6 });\nmelt(word, { drip: 0.4, turbulence: 0.012 });\nextrude(word, { depth: 22, side: violet });\nparticles(word, { grid: 8, scatter: noise(t) });\ngrid(word, { cols: 8, wave: sin(t + i) });\npath(word, circle(420)).rotate(t * 20);\n";

// ---------- techniques ----------
// gooey (metaball) filter
const Goo: React.FC<{ id: string; blur?: number }> = ({ id, blur = 14 }) => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <filter id={id}><feGaussianBlur in="SourceGraphic" stdDeviation={blur} result="b" /><feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -11" /></filter>
  </svg>
);
// a word rendered as dots sampled from its shape
const DotWord: React.FC<{ text: string; size: number; scatter: number; color: string; gap?: number }> = ({ text, size, scatter, color, gap = 11 }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const off = document.createElement("canvas"); off.width = W; off.height = H;
    const g = off.getContext("2d")!; g.fillStyle = "#000"; g.font = `800 ${size}px 'Inter Tight'`; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(text, W / 2, H / 2);
    const px = g.getImageData(0, 0, W, H).data;
    const cv = ref.current!, c = cv.getContext("2d")!; c.clearRect(0, 0, W, H); c.fillStyle = color;
    let i = 0;
    for (let y = 0; y < H; y += gap) for (let x = 0; x < W; x += gap) {
      if (px[(y * W + x) * 4 + 3] < 128) continue;
      const a = hash(i) * Math.PI * 2, d = scatter * (60 + hash(i + 1) * 520) * (x > W / 2 ? 1 : 0.15);
      c.beginPath(); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, gap * 0.36 * (1 - 0.4 * scatter * hash(i + 2)), 0, Math.PI * 2); c.fill(); i++;
    }
  });
  return <canvas ref={ref} width={W} height={H} style={{ position: "absolute", inset: 0 }} />;
};

const shots: (() => React.ReactNode)[] = [
  // 1 · Every frame you're about to see… was written.
  () => (
    <Page>
      <Center>
        <div style={{ fontFamily: F, fontWeight: 500, fontSize: 52, color: P.ink2, marginBottom: 26 }}>Every frame you're about to see</div>
        <div style={{ position: "relative" }}>
          <Big size={300}>was written.</Big>
          <svg width={1400} height={60} style={{ position: "absolute", left: 0, bottom: -60 }}><path d="M10 30 C 300 50 700 10 1100 34 S 1360 24 1390 28" stroke={P.coral} strokeWidth={9} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="0.85 1" /></svg>
          <span style={{ position: "absolute", right: -40, top: 30, width: 14, height: 230, background: P.blue }} />
        </div>
      </Center>
    </Page>
  ),
  // 2 · …not animated. (the word collapses)
  () => (
    <Page>
      <Center>
        <div style={{ display: "flex", alignItems: "baseline", gap: 40 }}>
          <Big size={230} color={P.ink2} w={500}>not</Big>
          <div style={{ display: "flex" }}>
            {"animated.".split("").map((c, i) => {
              const fall = Math.max(0, (i - 2) / 6);
              return <Big key={i} size={230} style={{ display: "inline-block", transform: `translateY(${fall * fall * 420}px) rotate(${(hash(i) - 0.5) * 80 * fall}deg)`, opacity: 1 - fall * 0.5 }}>{c}</Big>;
            })}
          </div>
        </div>
        <div style={{ position: "absolute", left: 640, right: 380, top: 520, height: 10, background: P.coral, transform: "rotate(-3deg)" }} />
      </Center>
    </Page>
  ),
  // 3 · No keyframes. Just sentences.
  () => (
    <Page>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <line x1={180} y1={330} x2={1740} y2={330} stroke={P.line} strokeWidth={2} />
        {Array.from({ length: 14 }, (_, i) => { const x = 220 + i * 110, fall = Math.max(0, (i - 4) / 9); return <rect key={i} x={x - 16} y={314 + fall * fall * 600} width={32} height={32} transform={`rotate(${45 + fall * 200} ${x} ${330 + fall * fall * 600})`} fill={i % 3 ? "none" : P.coral} stroke={P.paper} strokeWidth={4} opacity={1 - fall * 0.6} />; })}
      </svg>
      <div style={{ position: "absolute", left: 180, top: 160, fontFamily: M, fontSize: 26, color: P.ink2 }}>keyframes ×14</div>
      <div style={{ position: "absolute", left: 180, top: 520 }}>
        <Big size={150} color={P.ink2} w={500}>No keyframes.</Big>
        <Big size={190}>Just <span style={{ color: P.blue }}>sentences.</span></Big>
      </div>
    </Page>
  ),
  // 4 · I describe it… Claude writes it. (letters filled with code)
  () => (
    <Page dark>
      <div style={{ position: "absolute", left: 150, top: 200, maxWidth: 760, padding: "26px 32px", borderRadius: "28px 28px 28px 6px", background: "rgba(242,238,230,0.08)", border: "1px solid rgba(242,238,230,0.18)", fontFamily: F, fontSize: 38, lineHeight: 1.35, color: P.paper }}>"make the type split, melt, turn to dust — and move to the beat"</div>
      <Center style={{ top: 140 }}>
        <div style={{ position: "relative" }}>
          <div style={{ fontFamily: T, fontWeight: 800, fontSize: 330, letterSpacing: "-0.05em", lineHeight: 1, color: "transparent", backgroundImage: `repeating-linear-gradient(0deg, ${P.coral} 0 3px, transparent 3px 9px)`, WebkitBackgroundClip: "text", backgroundClip: "text", WebkitTextStroke: `2px ${P.coral}` }}>WRITES</div>
          <div style={{ position: "absolute", inset: 0, fontFamily: M, fontSize: 15, lineHeight: 1.25, color: P.paper, whiteSpace: "pre-wrap", wordBreak: "break-all", overflow: "hidden", WebkitMaskImage: "linear-gradient(transparent, #000 30%)", opacity: 0 }}>{CODE}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 20 }}><ClaudeMark size={64} /><span style={{ fontFamily: F, fontWeight: 600, fontSize: 44 }}>Claude writes it.</span></div>
      </Center>
    </Page>
  ),
  // 5 · 01 SPLIT — the word sliced into offset strips
  () => (
    <Page n="01" label="SPLIT" spec="text.split('') · slice(9) · stagger 40ms">
      <Center>
        <div style={{ position: "relative", width: 1500, height: 360 }}>
          {Array.from({ length: 9 }, (_, i) => (
            <div key={i} style={{ position: "absolute", inset: 0, clipPath: `inset(${(i / 9) * 100}% 0 ${100 - ((i + 1) / 9) * 100}% 0)`, transform: `translateX(${Math.sin(i * 1.3) * 34}px)` }}>
              <Big size={380} color={i % 4 === 1 ? P.coral : P.paper} style={{ textAlign: "center" }}>SPLIT</Big>
            </div>
          ))}
        </div>
      </Center>
    </Page>
  ),
  // 6 · 02 MASK — letters revealed through moving windows
  () => (
    <Page n="02" label="MASK" spec="mask.circle(r = ease.out(t) · 900)">
      <Center>
        <div style={{ position: "relative" }}>
          <Big size={400} color="rgba(242,238,230,0.08)">MASK</Big>
          <div style={{ position: "absolute", inset: 0, clipPath: "circle(170px at 30% 50%)" }}><Big size={400} color={P.blue}>MASK</Big></div>
          <div style={{ position: "absolute", inset: 0, clipPath: "inset(30% 6% 22% 58% round 30px)" }}><Big size={400} color={P.coral}>MASK</Big></div>
          <div style={{ position: "absolute", left: "30%", top: "50%", width: 340, height: 340, marginLeft: -170, marginTop: -170, borderRadius: "50%", border: `3px solid ${P.blue}` }} />
        </div>
      </Center>
    </Page>
  ),
  // 7 · 03 MORPH — gooey metaball letters melting into each other
  () => (
    <Page n="03" label="MORPH" spec="feGaussianBlur(18) → threshold(0.6)">
      <Goo id="goo" blur={16} />
      <Center>
        <div style={{ filter: "url(#goo)", display: "flex", alignItems: "center" }}>
          {"MORPH".split("").map((c, i) => <Big key={i} size={380} color={P.paper} style={{ display: "inline-block", marginLeft: i ? -40 : 0, transform: `translateY(${Math.sin(i * 1.7) * 40}px) scale(${1 + Math.sin(i) * 0.08})` }}>{c}</Big>)}
          {[0, 1, 2].map((i) => <div key={i} style={{ width: 120 + i * 40, height: 120 + i * 40, borderRadius: "50%", background: P.paper, marginLeft: -60 }} />)}
        </div>
      </Center>
    </Page>
  ),
  // 8 · 04 MELT — liquid drips
  () => (
    <Page n="04" label="MELT" spec="turbulence(0.012) · drip(0.4)">
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="melt"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.03" numOctaves={2} seed={4} /><feDisplacementMap in="SourceGraphic" scale={60} /></filter>
          <filter id="gooM"><feGaussianBlur stdDeviation={10} /><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 22 -9" /></filter>
        </defs>
        <g filter="url(#gooM)">
          <text x={W / 2} y={560} textAnchor="middle" fontFamily="Inter Tight" fontWeight={800} fontSize={400} letterSpacing={-20} fill={P.coral} filter="url(#melt)">MELT</text>
          {Array.from({ length: 12 }, (_, i) => { const x = 560 + i * 72 + hash(i) * 30, len = 80 + hash(i + 2) * 300; return <g key={i}><rect x={x - 12} y={540} width={24} height={len} rx={12} fill={P.coral} /><circle cx={x} cy={540 + len} r={22 + hash(i) * 10} fill={P.coral} /></g>; })}
        </g>
      </svg>
    </Page>
  ),
  // 9 · 05 EXTRUDE — 3D type
  () => (
    <Page dark n="05" label="EXTRUDE" spec="depth 22 · rotateY(-24°) · side: violet">
      <Center>
        <div style={{ transform: "perspective(1400px) rotateY(-24deg) rotateX(12deg)", fontFamily: T, fontWeight: 800, fontSize: 360, letterSpacing: "-0.05em", color: P.paper, textShadow: Array.from({ length: 26 }, (_, i) => `${(i + 1) * 1.2}px ${(i + 1) * 1.6}px 0 ${i < 24 ? "#5A47C9" : "#2E2380"}`).join(", ") + ", 0 80px 80px rgba(0,0,0,0.6)" }}>DEPTH</div>
      </Center>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.25 }}>{Array.from({ length: 12 }, (_, i) => <line key={i} x1={960} y1={1080} x2={i * 175} y2={760} stroke={P.paper} />)}</svg>
    </Page>
  ),
  // 10 · 06 PARTICLES — the word made of dots, half turning to dust
  () => (
    <Page dark n="06" label="PARTICLES" spec="sample(text, 11px) · scatter(noise)">
      <DotWord text="DUST" size={430} scatter={0.22} color={P.paper} gap={10} />
      <div style={{ position: "absolute", left: 1220, top: 320, width: 8, height: 8, borderRadius: 4, background: P.coral, boxShadow: `0 0 0 14px ${P.coral}33` }} />
    </Page>
  ),
  // 11 · 07 GRID — the word as a typographic pattern with a wave of weight
  () => (
    <Page n="07" label="GRID" spec="grid(8 × 6) · weight = 300 + 500 · sin(t + i)">
      <div style={{ position: "absolute", left: 130, top: 170, right: 130, bottom: 150, display: "grid", gridTemplateColumns: "repeat(8, 1fr)", alignItems: "center", justifyItems: "center" }}>
        {Array.from({ length: 48 }, (_, i) => { const c = i % 8, r = Math.floor(i / 8), wv = Math.sin(c * 0.7 + r * 0.9); return <div key={i} style={{ fontFamily: T, fontWeight: Math.round((wv + 1) * 300 + 300) as unknown as number, fontSize: 64 + wv * 22, letterSpacing: "-0.04em", color: wv > 0.75 ? P.coral : wv < -0.8 ? P.blue : P.paper }}>type</div>; })}
      </div>
    </Page>
  ),
  // 12 · 08 PATH — words travelling on a circle and a wave
  () => (
    <Page n="08" label="PATH" spec="path(circle(360)).rotate(t · 20°)">
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <path id="circ" d="M960,540 m-330,0 a330,330 0 1,1 660,0 a330,330 0 1,1 -660,0" />
          <path id="wave" d="M100 900 C 400 780 700 1020 1000 900 S 1600 780 1900 900" />
        </defs>
        <text fontFamily="Inter Tight" fontWeight={700} fontSize={72} letterSpacing={6} fill={P.paper}><textPath href="#circ" startOffset="8%">WRITTEN · NOT · ANIMATED · WRITTEN · NOT ·</textPath></text>
        <text fontFamily="Geist Mono" fontSize={34} fill={P.coral}><textPath href="#wave">claude.write(every.frame) → render()</textPath></text>
        <circle cx={960} cy={540} r={230} fill={P.blue} />
      </svg>
      <Center><Big size={150} color={P.paper}>08</Big></Center>
    </Page>
  ),
  // 13 · thirty seconds of motion — about four hundred lines
  () => (
    <Page dark>
      <div style={{ position: "absolute", left: 1150, top: 100, bottom: 100, width: 680, overflow: "hidden", fontFamily: M, fontSize: 19, lineHeight: 1.6, color: "rgba(242,238,230,0.35)", whiteSpace: "pre-wrap", WebkitMaskImage: "linear-gradient(transparent, #000 15%, #000 85%, transparent)" }}>
        {Array.from({ length: 5 }, () => CODE).join("")}
      </div>
      <div style={{ position: "absolute", left: 150, top: 300 }}>
        <div style={{ fontFamily: F, fontWeight: 500, fontSize: 48, color: "rgba(242,238,230,0.7)" }}>thirty seconds of motion</div>
        <Big size={300} color={P.paper}>≈ 400</Big>
        <Big size={110} color={P.coral} w={600}>lines of code.</Big>
      </div>
    </Page>
  ),
  // 14 · I didn't write one of them.
  () => (
    <Page>
      <div style={{ position: "absolute", left: 150, right: 150, top: 200, fontFamily: M, fontSize: 22, lineHeight: 2.1, color: "rgba(242,238,230,0.25)", whiteSpace: "pre-wrap" }}>{CODE}{CODE}</div>
      {Array.from({ length: 9 }, (_, i) => <div key={i} style={{ position: "absolute", left: 150, width: 1200 + hash(i) * 400, top: 218 + i * 46, height: 3, background: "rgba(143,123,255,0.5)" }} />)}
      <Center><Big size={190} style={{ textAlign: "center", background: P.ink, padding: "20px 40px" }}>I didn't write<br /><span style={{ color: P.coral }}>one</span> of them.</Big></Center>
    </Page>
  ),
  // 15 · Written by Claude. Line by line.
  () => (
    <Page>
      <Center>
        <div style={{ position: "relative", width: 300, height: 300 }}>
          {Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * 360 + 11; return <div key={i} style={{ position: "absolute", left: 150, top: 150, width: 150, height: 10, transformOrigin: "0 50%", transform: `rotate(${a}deg)`, fontFamily: M, fontSize: 9, color: "#9B8BFF", whiteSpace: "nowrap", overflow: "hidden" }}>{"write(frame) ".repeat(6)}</div>; })}
          <div style={{ position: "absolute", left: 90, top: 90 }}><ClaudeMark size={120} /></div>
        </div>
        <Big size={150} style={{ marginTop: 40, textAlign: "center" }}>Written by Claude.</Big>
        <Big size={90} color={P.ink2} w={500} style={{ marginTop: 10 }}>Line by line.</Big>
      </Center>
    </Page>
  ),
  // 16 · CTA (approved format)
  () => (
    <Page>
      <Center>
        <ClaudeMark size={140} />
        <div style={{ marginTop: 50, textAlign: "center", fontFamily: F, fontWeight: 500, fontSize: 96, lineHeight: 1.12, letterSpacing: "-0.015em", color: P.paper }}>
          Comment <span style={{ fontWeight: 800, color: P.blue }}>"TYPE"</span> to get<br />the exact prompt
        </div>
      </Center>
    </Page>
  ),
];

export const TypeLooks: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: P.ink }}>{shots[Math.min(f, shots.length - 1)]()}</AbsoluteFill>;
};
