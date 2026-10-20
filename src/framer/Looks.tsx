// Look frames for the Framer build film: the reference template (a fast tour of every section of one clean landing
// page, then the whole page as scrolling columns), with our own product "Tempo" (site.tsx), shown being built in
// Framer (light editor) between the showcase cuts. One still per frame, for the user's esheet.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FramerMark } from "./ui";
import { Bento, Compare, FullPage, Hero, Logos, MONO, S, SECTION_H, SECTION_NAMES, SECTIONS, SW, T, TempoMark, UI } from "./site";

export const FRAMER_LOOKS = { frames: 16, fps: 30, width: 1920, height: 1080 };
const W = 1920, H = 1080, BLUE = "#0099FF";

// a section shown alone, as in the reference: fit to the frame on the page colour
const Show: React.FC<{ i: number; k?: number; zoom?: number; y?: number }> = ({ i, k = 1, zoom = 1, y }) => {
  const C = SECTIONS[i], h = SECTION_H[i];
  const s = Math.min(W / SW, (H / h) * 0.98) * zoom;
  const top = y ?? (H - h * s) / 2;
  return (
    <AbsoluteFill style={{ background: i === 5 ? "#141416" : i === 8 ? S.blue : i === 3 ? S.soft : S.bg }}>
      <div style={{ position: "absolute", left: (W - SW * s) / 2, top, transform: `scale(${s})`, transformOrigin: "0 0" }}><C k={k} /></div>
    </AbsoluteFill>
  );
};
const Sel: React.FC<{ x: number; y: number; w: number; h: number; label?: string }> = ({ x, y, w, h, label }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, border: `2px solid ${BLUE}` }}>
    {label ? <div style={{ position: "absolute", left: -2, top: -28, padding: "3px 9px", background: BLUE, color: "#fff", fontFamily: UI, fontSize: 13, fontWeight: 600, borderRadius: 5, whiteSpace: "nowrap" }}>{label}</div> : null}
    {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b], j) => <div key={j} style={{ position: "absolute", left: `calc(${a * 100}% - 5px)`, top: `calc(${b * 100}% - 5px)`, width: 8, height: 8, background: "#fff", border: `2px solid ${BLUE}` }} />)}
  </div>
);
const Pointer: React.FC<{ x: number; y: number; size?: number }> = ({ x, y, size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ position: "absolute", left: x, top: y, filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.3))", zIndex: 30 }}>
    <path d="M3 2v18l5-4.6 3.4 7.6 3-1.4-3.3-7.4H18z" fill="#111" stroke="#fff" strokeWidth={1.5} strokeLinejoin="round" />
  </svg>
);
// Framer's editor, light theme
const LAYERS = ["Home", ...SECTION_NAMES];
const Editor: React.FC<{ sel?: number; children?: React.ReactNode; right?: React.ReactNode; left?: React.ReactNode }> = ({ sel = 1, children, right, left }) => (
  <AbsoluteFill style={{ background: "#F3F3F3", fontFamily: UI, fontSize: 13, color: "#1A1A1A" }}>
    <div style={{ position: "absolute", inset: "48px 270px 0 250px", overflow: "hidden", backgroundImage: "radial-gradient(#DADADA 1px, transparent 1.2px)", backgroundSize: "22px 22px" }}>{children}</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 48, background: "#fff", borderBottom: "1px solid #E5E5E5", display: "flex", alignItems: "center", padding: "0 14px" }}>
      <FramerMark size={18} color="#111" /><span style={{ marginLeft: 14, color: "#888" }}>Tempo</span><span style={{ margin: "0 6px", color: "#BBB" }}>/</span>Home
      <span style={{ margin: "0 auto", display: "flex", gap: 6 }}>{["Desktop", "Tablet", "Phone"].map((b, j) => <span key={b} style={{ padding: "5px 12px", borderRadius: 7, background: j === 0 ? "#F0F0F0" : undefined, color: j ? "#888" : "#111" }}>{b}</span>)}</span>
      <span style={{ display: "flex", gap: 8 }}><span style={{ padding: "6px 12px", borderRadius: 8, background: "#F0F0F0" }}>Preview</span><span style={{ padding: "6px 16px", borderRadius: 8, background: BLUE, color: "#fff", fontWeight: 600 }}>Publish</span></span>
    </div>
    <div style={{ position: "absolute", left: 0, top: 48, bottom: 0, width: 250, background: "#fff", borderRight: "1px solid #E5E5E5", padding: "14px 10px", overflow: "hidden" }}>
      {left ?? (
        <>
          <div style={{ display: "flex", gap: 16, padding: "0 6px 12px", fontWeight: 600 }}><span>Layers</span><span style={{ color: "#999", fontWeight: 500 }}>Assets</span><span style={{ color: "#999", fontWeight: 500 }}>CMS</span></div>
          {LAYERS.map((l, j) => (
            <div key={l} style={{ height: 30, display: "flex", alignItems: "center", gap: 8, padding: `0 ${j ? 24 : 8}px`, borderRadius: 6, background: j === sel ? "#E5F4FF" : undefined, color: j === sel ? BLUE : "#222" }}>
              <span style={{ width: 10, height: 10, borderRadius: 2, border: `1.5px solid ${j === sel ? BLUE : "#999"}` }} />{l}
            </div>
          ))}
        </>
      )}
    </div>
    <div style={{ position: "absolute", right: 0, top: 48, bottom: 0, width: 270, background: "#fff", borderLeft: "1px solid #E5E5E5", padding: 16 }}>{right}</div>
  </AbsoluteFill>
);
const Prop: React.FC<{ label: string; value: string; on?: boolean }> = ({ label, value, on }) => (
  <div style={{ display: "flex", alignItems: "center", height: 34, fontSize: 12.5 }}><span style={{ width: 90, color: "#888" }}>{label}</span><span style={{ flex: 1, padding: "6px 10px", borderRadius: 6, background: on ? "#E5F4FF" : "#F4F4F4", color: on ? BLUE : "#222", fontWeight: on ? 600 : 400 }}>{value}</span></div>
);
const StackPanel: React.FC<{ title: string; dir: string; gap: string; extra?: React.ReactNode }> = ({ title, dir, gap, extra }) => (
  <>
    <div style={{ fontWeight: 600, marginBottom: 12 }}>{title}</div>
    <div style={{ color: "#888", fontSize: 12, margin: "8px 0" }}>Layout</div>
    <Prop label="Type" value="Stack" /><Prop label="Direction" value={dir} on /><Prop label="Gap" value={gap} on /><Prop label="Padding" value="80 120" /><Prop label="Align" value="Center" />
    <div style={{ color: "#888", fontSize: 12, margin: "16px 0 8px" }}>Effects</div>
    <Prop label="Appear" value="Fade + Slide · 0.6s" on /><Prop label="Trigger" value="In view" />
    {extra}
  </>
);
const Grain: React.FC = () => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.05, mixBlendMode: "multiply", pointerEvents: "none" }}>
    <filter id="lg"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter>
    <rect width="100%" height="100%" filter="url(#lg)" />
  </svg>
);

const shots: (() => React.ReactNode)[] = [
  // 1 · an empty Framer canvas: drag in the first section
  () => (
    <Editor sel={0} left={<>
      <div style={{ fontWeight: 600, padding: "0 6px 12px" }}>Insert · Sections</div>
      {SECTION_NAMES.slice(0, 7).map((n, j) => (
        <div key={n} style={{ margin: "0 6px 10px", borderRadius: 8, border: `1px solid ${j === 0 ? BLUE : "#E5E5E5"}`, overflow: "hidden" }}>
          <div style={{ height: 52, background: j === 5 ? "#141416" : "#FAFAF8", position: "relative", overflow: "hidden" }}><div style={{ transform: `scale(${226 / SW})`, transformOrigin: "0 0" }}>{React.createElement(SECTIONS[j])}</div></div>
          <div style={{ padding: "5px 8px", fontSize: 12 }}>{n}</div>
        </div>
      ))}
    </>}>
      <div style={{ position: "absolute", left: 90, top: 60, width: 1220, height: 820, background: "#fff", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
        <div style={{ position: "absolute", left: 300, top: 120, width: 620, height: 240, border: `2px dashed ${BLUE}`, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", color: BLUE, fontWeight: 600, fontSize: 18, background: "rgba(0,153,255,0.05)" }}>Drop section here</div>
      </div>
      <div style={{ position: "absolute", left: 420, top: 230, width: 360, height: 265, borderRadius: 8, overflow: "hidden", boxShadow: "0 20px 40px rgba(0,0,0,0.25)", transform: "rotate(-3deg)" }}><div style={{ transform: `scale(${360 / SW})`, transformOrigin: "0 0" }}><Hero /></div></div>
      <Pointer x={700} y={290} />
    </Editor>
  ),
  // 2 · the hero being built
  () => (
    <Editor sel={1} right={<StackPanel title="Hero" dir="Vertical" gap="24" />}>
      <div style={{ position: "absolute", left: 120, top: 30, transform: "scale(0.82)", transformOrigin: "0 0", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}><Hero k={0.62} /></div>
      <Sel x={120 + 330 * 0.82} y={30 + 170 * 0.82} w={780 * 0.82} h={370 * 0.82} label="Stack · Hero text" />
      <Pointer x={1040} y={430} />
    </Editor>
  ),
  // 3 · showcase: hero
  () => <Show i={0} zoom={1.15} y={-40} />,
  // 4 · logos
  () => <Show i={1} zoom={1.2} />,
  // 5 · comparison, built
  () => (
    <Editor sel={3} right={<StackPanel title="Comparison" dir="Horizontal" gap="0" />}>
      <div style={{ position: "absolute", left: 0, top: -1100, transform: "scale(0.98)", transformOrigin: "0 0" }}>
        <Hero /><Logos /><Compare k={0.75} />
      </div>
      <Sel x={240 * 0.98} y={-1100 + (1420 + 296) * 0.98} w={960 * 0.98} h={470 * 0.98} label="Stack · 2 columns" />
    </Editor>
  ),
  // 6 · steps
  () => <Show i={3} zoom={1.0} />,
  // 7 · features bento, cards dropping in
  () => (
    <Editor sel={5} right={<StackPanel title="Features" dir="Grid · 3 col" gap="20" extra={<Prop label="Hover" value="Lift · 4px" on />} />}>
      <div style={{ position: "absolute", left: -10, top: -120, transform: "scale(0.98)", transformOrigin: "0 0" }}><Bento k={0.7} /></div>
      <Sel x={108} y={200} w={1176} h={628} label="Grid · 5 cards" />
    </Editor>
  ),
  // 8 · integrations (dark)
  () => <Show i={5} zoom={1.05} />,
  // 9 · stats
  () => <Show i={6} zoom={1.05} />,
  // 10 · testimonial
  () => <Show i={7} zoom={1.1} />,
  // 11 · the problem band
  () => <Show i={8} zoom={1.05} />,
  // 12 · FAQ
  () => <Show i={9} zoom={1.12} y={-60} />,
  // 13 · CTA + footer
  () => <Show i={10} zoom={1.05} />,
  // 14 · breakpoints: desktop, tablet, phone
  () => (
    <AbsoluteFill style={{ background: "#EDEDEA" }}>
      {[{ x: 90, w: 940, n: "Desktop · 1440", s: 940 / 1440 }, { x: 1090, w: 470, n: "Tablet · 810", s: 470 / 1100 }, { x: 1620, w: 220, n: "Phone · 390", s: 220 / 760 }].map((d) => (
        <div key={d.n} style={{ position: "absolute", left: d.x, top: 150 }}>
          <div style={{ fontFamily: MONO, fontSize: 18, color: "#888", marginBottom: 14 }}>{d.n}</div>
          <div style={{ width: d.w, height: 780, overflow: "hidden", background: S.bg, borderRadius: d.w < 300 ? 28 : 10, boxShadow: "0 30px 70px rgba(0,0,0,0.15)", border: d.w < 300 ? "6px solid #111" : undefined }}>
            <div style={{ width: SW, transform: `scale(${d.s})`, transformOrigin: "0 0" }}><FullPage /></div>
          </div>
        </div>
      ))}
    </AbsoluteFill>
  ),
  // 15 · the whole page as scrolling columns (the reference's finale)
  () => (
    <AbsoluteFill style={{ background: "#EFEFEC", overflow: "hidden" }}>
      {[0, 1, 2, 3].map((c) => (
        <div key={c} style={{ position: "absolute", left: 60 + c * 460, top: [-900, -2400, -400, -3300][c], width: 420 }}>
          <div style={{ width: SW, transform: `scale(${420 / SW})`, transformOrigin: "0 0", boxShadow: "0 20px 50px rgba(0,0,0,0.12)" }}><FullPage /><FullPage /></div>
        </div>
      ))}
      <Grain />
    </AbsoluteFill>
  ),
  // 16 · end card
  () => (
    <AbsoluteFill style={{ background: S.bg, alignItems: "center", justifyContent: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: T, fontWeight: 600, fontSize: 64, letterSpacing: "-0.03em", color: S.ink }}><TempoMark size={64} />Tempo</div>
      <div style={{ fontFamily: T, fontWeight: 500, fontSize: 120, letterSpacing: "-0.05em", color: S.ink, marginTop: 40, display: "flex", alignItems: "center", gap: 30 }}>Built in <FramerMark size={110} color="#111" /> Framer.</div>
      <div style={{ position: "absolute", bottom: 80, fontFamily: UI, fontSize: 17, color: S.sub }}>Concept site by Breeders · not affiliated with Framer</div>
    </AbsoluteFill>
  ),
];

export const FramerLooks: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: "#fff" }}>{shots[Math.min(f, shots.length - 1)]()}</AbsoluteFill>;
};
