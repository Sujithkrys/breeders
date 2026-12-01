// Article 2: film timed to films/article-2/audio/article-2-vo.mp3 (the user's recorded script, films/article-2/script-recorded.txt).
// All times are seconds in the recording: phrase starts from the DTW alignment, word cues from pauses inside phrases.
// Motion graphics + three 3D map shots (India, Sikkim). Text watermark on every frame.
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { MapShot } from "../kit/MapShot";
import { camAt, clamp01, easeOut, lerp, move } from "../kit/motion";
import { Caption, Grain, MONO, O, SANS } from "../kit/ui";
import { Chip, CORAL, Count, GOLD, IndiaMap, INK, Kinetic, on, Paper, pop, SKY, Stage, Stamp, statePt } from "../article-1-v2/gfx";
import { INDIA_H, INDIA_W, STATES } from "../article-1-v2/indiaPaths";

export const FPS = 30;
export const VO_SECONDS = 83.15;

type Shot = { id: string; t: [number, number]; render: (s: number, p: number) => React.ReactNode };
const glass: React.CSSProperties = { background: "rgba(255,255,255,0.05)", border: "2px solid rgba(255,255,255,0.14)", borderRadius: 26, boxShadow: "0 30px 70px rgba(0,0,0,0.5)" };
const GREEN = "#5EE6A8";

/** Big extruded (fake 3D) text that swings in on a perspective hinge. */
const Extruded: React.FC<{ s: number; at: number; text: string; y: number; size: number; color?: string; depth?: number }> = ({ s, at, text, y, size, color = SKY, depth = 22 }) => {
  const a = pop(s, at, 0.7);
  const sh = Array.from({ length: depth }, (_, i) => `${i + 1}px ${i + 1}px 0 ${i < depth - 4 ? "#0B3A57" : "#061a28"}`).join(",");
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, perspective: 1400, textAlign: "center" }}>
      <div style={{ display: "inline-block", fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: 1, color, opacity: clamp01(a * 2), transform: `rotateY(${lerp(-70, -14, clamp01(a)) + 6 * Math.sin(s * 0.8)}deg) rotateX(${8 + 3 * Math.cos(s * 0.6)}deg) scale(${Math.max(0, a)})`, textShadow: `${sh}, 0 0 90px ${color}88` }}>{text}</div>
    </div>
  );
};

/** Glass card that slides in. */
const Card: React.FC<{ s: number; at: number; x: number; y: number; w: number; h: number; children: React.ReactNode; from?: number; border?: string; bg?: string }> = ({ s, at, x, y, w, h, children, from = 0, border, bg }) => {
  const a = on(s, at, 0.5);
  return (
    <div style={{ ...glass, ...(border ? { border: `3px solid ${border}`, boxShadow: `0 0 40px ${border}40, 0 30px 70px rgba(0,0,0,0.5)` } : {}), ...(bg ? { background: bg } : {}), position: "absolute", left: x, top: y, width: w, height: h, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: a, transform: `translate(${lerp(from, 0, a)}px, ${lerp(from ? 0 : 40, 0, a)}px)`, textAlign: "center" }}>{children}</div>
  );
};
const Big: React.FC<{ children: React.ReactNode; size?: number; color?: string }> = ({ children, size = 72, color = "#fff" }) => <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: 1.05, letterSpacing: "-0.02em", color }}>{children}</div>;
const Sub: React.FC<{ children: React.ReactNode; color?: string; size?: number }> = ({ children, color = "rgba(255,255,255,0.72)", size = 26 }) => <div style={{ fontFamily: MONO, fontSize: size, letterSpacing: "0.14em", textTransform: "uppercase", color, marginTop: 10 }}>{children}</div>;

/** Old Parliament House (circular colonnade), line-drawn. */
const Parliament: React.FC<{ s: number; at: number; x: number; y: number; w: number }> = ({ s, at, x, y, w }) => {
  const d = on(s, at, 1.6);
  const cols = Array.from({ length: 27 }, (_, i) => {
    const th = Math.PI * (0.04 + (0.92 * i) / 26);
    return { cx: 400 - 330 * Math.cos(th), cy: 300 + 52 * Math.sin(th) };
  });
  return (
    <svg viewBox="0 0 800 420" style={{ position: "absolute", left: x, top: y, width: w, overflow: "visible", filter: `drop-shadow(0 0 18px ${SKY}88)` }}>
      <ellipse cx={400} cy={372} rx={380} ry={50} fill="none" stroke={SKY} strokeWidth={3} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - d} opacity={0.8} />
      <ellipse cx={400} cy={300} rx={340} ry={56} fill="#0E1C2C" fillOpacity={0.7 * d} stroke={SKY} strokeWidth={3} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - d} />
      <ellipse cx={400} cy={170} rx={340} ry={56} fill="none" stroke={SKY} strokeWidth={4} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - d} />
      {cols.map((c, i) => {
        const k = clamp01(d * 1.4 - (i / 27) * 0.4);
        return <line key={i} x1={c.cx} y1={c.cy} x2={c.cx} y2={c.cy - 130 * k} stroke="#fff" strokeOpacity={0.85} strokeWidth={5} />;
      })}
      <path d="M260 160 Q400 40 540 160" fill="none" stroke={GOLD} strokeWidth={4} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - on(s, at + 0.6, 1.2)} />
      <line x1={400} y1={75} x2={400} y2={40} stroke={GOLD} strokeWidth={4} opacity={on(s, at + 1.4, 0.4)} />
    </svg>
  );
};

/** Hemicycle of seats; `lit` share light up from the left. */
const Hemicycle: React.FC<{ s: number; at: number; x: number; y: number; w: number; share: number }> = ({ s, at, x, y, w, share }) => {
  const seats: { x: number; y: number; a: number }[] = [];
  for (let r = 0; r < 6; r++) {
    const R = 150 + r * 42, n = 16 + r * 5;
    for (let i = 0; i < n; i++) { const th = Math.PI * (i / (n - 1)); seats.push({ x: 400 - R * Math.cos(th), y: 380 - R * Math.sin(th), a: i / (n - 1) }); }
  }
  const g = easeOut((s - at) / 1.4) * share;
  return (
    <svg viewBox="0 0 800 400" style={{ position: "absolute", left: x, top: y, width: w, overflow: "visible" }}>
      {seats.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={13} fill={p.a <= g ? SKY : "#223246"} style={{ filter: p.a <= g ? `drop-shadow(0 0 6px ${SKY})` : undefined }} />)}
      <line x1={400} y1={60} x2={400} y2={395} stroke={GOLD} strokeWidth={3} strokeDasharray="10 8" opacity={on(s, at, 0.4)} />
    </svg>
  );
};

/** India drawn from the region paths, with per-region offset (for the Telangana split). */
const SplitMap: React.FC<{ s: number; x: number; y: number; w: number; split: number; pulse: number; renameAt: number }> = ({ s, x, y, w, split, pulse, renameAt }) => {
  const k = w / INDIA_W;
  const [ox, oy] = statePt("Odisha");
  const rn = on(s, renameAt, 0.5);
  return (
    <svg style={{ position: "absolute", left: x, top: y, width: w, height: INDIA_H * k, overflow: "visible" }} viewBox={`0 0 ${INDIA_W} ${INDIA_H}`}>
      <g transform={`translate(0 ${INDIA_H}) scale(1 -1)`}>
        {STATES.map((st) => {
          const tg = st.name === "Telangana", ap = st.name === "Andhra Pradesh", od = st.name === "Odisha";
          const fill = tg ? GOLD : ap ? "#2C7FB4" : od && rn > 0 ? `rgba(92,200,255,${0.25 + 0.35 * rn})` : "#16202E";
          return <path key={st.name} d={st.d} fill={fill} stroke={pulse > 0 ? SKY : "#fff"} strokeOpacity={0.35 + 0.55 * pulse} strokeWidth={1.2 + 1.6 * pulse} transform={tg ? `translate(${-26 * split} ${26 * split})` : undefined} style={tg ? { filter: `drop-shadow(0 0 ${12 * split}px ${GOLD})` } : undefined} />;
        })}
      </g>
      <g opacity={rn} transform={`translate(${ox + 40} ${oy - 30})`}>
        <rect x={0} y={-36} width={330} height={64} rx={14} fill="rgba(5,8,15,0.85)" stroke={SKY} strokeWidth={2} />
        <text x={18} y={8} fontFamily="Inter" fontWeight={700} fontSize={32} fill="#fff"><tspan fill="rgba(255,255,255,0.55)" textDecoration="line-through">Orissa</tspan> → <tspan fill={SKY}>Odisha</tspan></text>
      </g>
    </svg>
  );
};

/** Isometric 3D build: tiles rise into a new block. */
const Build: React.FC<{ s: number; at: number; y: number }> = ({ s, at, y }) => {
  const N = 6;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, height: 560, perspective: 1600, display: "flex", justifyContent: "center", alignItems: "center" }}>
      <div style={{ position: "relative", width: 480, height: 480, transformStyle: "preserve-3d", transform: `rotateX(58deg) rotateZ(${-38 + 6 * Math.sin(s * 0.5)}deg)` }}>
        <div style={{ position: "absolute", inset: -40, border: `2px dashed ${SKY}66`, borderRadius: 8 }} />
        {Array.from({ length: N * N }, (_, i) => {
          const r = Math.floor(i / N), c = i % N;
          const k = easeOut((s - at - ((r + c) / (2 * N)) * 0.9) / 0.45);
          const h = 30 + ((r * 7 + c * 3) % 5) * 6;
          return (
            <div key={i} style={{ position: "absolute", left: c * 80 + 4, top: r * 80 + 4, width: 72, height: 72, transformStyle: "preserve-3d", transform: `translateZ(${lerp(-200, 0, k)}px)`, opacity: k }}>
              <div style={{ position: "absolute", inset: 0, background: `linear-gradient(135deg, ${SKY}, #1F6E9C)`, transform: `translateZ(${h}px)`, boxShadow: `0 0 20px ${SKY}55` }} />
              <div style={{ position: "absolute", left: 0, top: 72, width: 72, height: h, background: "#134A6B", transformOrigin: "top", transform: `rotateX(-90deg) translateZ(0px)` }} />
              <div style={{ position: "absolute", left: 72, top: 0, width: h, height: 72, background: "#0D3550", transformOrigin: "left", transform: "rotateY(90deg)" }} />
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** "UPSC Unique Ranger" text watermark on every frame: light, top-right. */
const Watermark: React.FC = () => (
  <div style={{ position: "absolute", right: 56, top: 92, fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: "0.03em", color: "rgba(255,255,255,0.55)", textShadow: "0 1px 6px rgba(0,0,0,0.5)" }}>UPSC Unique Ranger</div>
);

const BORDERS = { color: "#FFFFFF", width: 1.1, opacity: 0.55 };
const HOOK_CAM = camAt(80, 23, [0, 40, 30], 32);
const SIKKIM_CAM = camAt(88.45, 27.55, [3, 7.5, 8.5], 30);
const topShade = <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 420, background: "linear-gradient(rgba(5,8,15,0.75), transparent)" }} />;

export const SHOTS: Shot[] = [
  // "Exam lo tricky question — | kotha state ni India lo cherchedi | Article 2 aa, | Article 3 aa?"
  { id: "hook", t: [0, 6.52], render: (s, p) => {
    const q = 1 - on(s, 1.75, 0.35);
    return (
      <>
        <MapShot fast spec={{ cam: move(HOOK_CAM, p, { push: 0.22, orbit: 0.2 }), look: { dimOthers: 0.8 }, outline: { color: "#FFFFFF", width: 1.5, glow: true }, borders: { ...BORDERS, opacity: 0.45 }, fog: [60, 130], clouds: 0.3 }} />
        {topShade}
        <div style={{ position: "absolute", inset: 0, background: SKY, opacity: 0.35 * (1 - on(s, 0, 0.35)) }} />
        <div style={{ opacity: q }}><Kinetic text="TRICKY / *QUESTION*" s={s} at={0.05} times={[0.05, 0, 0.4]} y={330} size={170} /></div>
        <Chip text="New State → India" s={s} at={2.0} y={250} color={GOLD} solid />
        <Card s={s} at={4.1} x={70} y={420} w={440} h={240} from={-120} border={SKY} bg="rgba(5,8,15,0.82)"><Big size={84} color={SKY}>ART. 2</Big><Sub>?</Sub></Card>
        <Card s={s} at={5.2} x={570} y={420} w={440} h={240} from={120} border={GOLD} bg="rgba(5,8,15,0.82)"><Big size={84} color={GOLD}>ART. 3</Big><Sub>?</Sub></Card>
        <div style={{ position: "absolute", left: 490, top: 490, width: 100, height: 100, borderRadius: "50%", background: "#fff", color: INK, fontFamily: SANS, fontWeight: 800, fontSize: 40, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${Math.max(0, pop(s, 5.6, 0.4))})` }}>VS</div>
      </>
    );
  } },
  // "Ee video tho clear avtundi."
  { id: "clear", t: [6.52, 8.31], render: (s) => (
    <>
      <Stage s={s} hue={GREEN} />
      <svg viewBox="0 0 200 200" style={{ position: "absolute", left: 340, top: 300, width: 400, filter: `drop-shadow(0 0 30px ${GREEN})` }}>
        <circle cx={100} cy={100} r={88} fill="none" stroke={GREEN} strokeWidth={8} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - on(s, 6.55, 0.6)} />
        <path d="M58 104 L88 134 L144 72" fill="none" stroke="#fff" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - on(s, 6.95, 0.5)} />
      </svg>
      <Kinetic text="CRYSTAL *CLEAR*" s={s} at={7.1} y={760} size={110} hi={GREEN} />
    </>
  ) },
  // "Article 2 em cheptundi?"
  { id: "art2", t: [8.31, 10.07], render: (s) => (
    <>
      <Stage s={s} glowY={640} />
      {[0, 1, 2].map((i) => {
        const r = ((s - 8.4 + i * 0.5) % 1.5) / 1.5;
        return s > 8.4 ? <div key={i} style={{ position: "absolute", left: 540 - 200 - r * 260, top: 640 - 200 - r * 260, width: 400 + r * 520, height: 400 + r * 520, borderRadius: "50%", border: `3px solid ${SKY}`, opacity: 0.45 * (1 - r) }} /> : null;
      })}
      <div style={{ position: "absolute", left: 0, right: 0, top: 290, textAlign: "center", fontFamily: MONO, fontWeight: 500, fontSize: 64, letterSpacing: "0.5em", color: "#fff", opacity: on(s, 8.33, 0.4) }}>ARTICLE</div>
      <Extruded s={s} at={8.4} text="2" y={360} size={600} />
    </>
  ) },
  // "Parliament may by law admit into the Union, | or establish, new States, | on such terms and conditions as it thinks fit."
  { id: "text", t: [10.07, 17.93], render: (s) => (
    <>
      <Stage s={s} hue={GOLD} />
      <Chip text="Article 2 · text" s={s} at={10.1} y={250} color={GOLD} solid />
      <Paper s={s} at={10.1} x={80} y={370} w={920} rot={-1} drift={3} lines={[
        { text: "2. Admission or establishment of new States.", size: 38, weight: 700, gap: 0, color: "#4A3E2A" },
        { text: "Parliament may by law admit into the Union,", size: 44, gap: 30, hiAt: 10.6 },
        { text: "or establish, new States", size: 44, gap: 8, hiAt: 12.9 },
        { text: "on such terms and conditions as it thinks fit.", size: 44, gap: 8, hiAt: 14.85 },
      ]} />
    </>
  ) },
  // "Ante | Parliament ki rendu powers."
  { id: "powers", t: [17.93, 20.25], render: (s) => (
    <>
      <Stage s={s} />
      <Chip text="Parliament" s={s} at={17.95} y={250} solid />
      <Parliament s={s} at={17.95} x={140} y={360} w={800} />
      <Card s={s} at={18.9} x={70} y={850} w={450} h={150} from={-100}><Big size={56}><span style={{ color: SKY }}>01</span> ADMIT</Big></Card>
      <Card s={s} at={19.3} x={560} y={850} w={450} h={150} from={100}><Big size={56}><span style={{ color: GOLD }}>02</span> ESTABLISH</Big></Card>
    </>
  ) },
  // "Okati — | Admit: | already unna oka state ni Union lopaliki teesukovadam."
  { id: "admit", t: [20.25, 24.94], render: (s) => {
    const m = easeOut((s - 21.9) / 1.6);
    const dock = clamp01((s - 23.4) / 0.4);
    return (
      <>
        <Stage s={s} />
        <Kinetic text="*01* ADMIT" s={s} at={20.3} times={[20.3, 20.87]} y={230} size={130} />
        <IndiaMap x={70} y={440} w={560} s={s} strokeOp={0.4} glow={0.4 + 0.6 * dock * (1 - clamp01((s - 24) / 0.8))} fill={() => "#1B3A57"} />
        <div style={{ position: "absolute", left: 70, top: 1060, width: 560, textAlign: "center", fontFamily: MONO, fontSize: 28, letterSpacing: "0.2em", color: SKY, opacity: on(s, 20.4, 0.4) }}>UNION OF INDIA</div>
        <div style={{ position: "absolute", left: lerp(720, 470, m), top: lerp(560, 640, m), width: 250, height: 200, borderRadius: 30, background: `${GOLD}30`, border: `4px ${dock > 0 ? "solid" : "dashed"} ${GOLD}`, boxShadow: `0 0 ${30 + 40 * dock}px ${GOLD}66`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: on(s, 21.0, 0.4), transform: `rotate(${lerp(8, 0, m)}deg) scale(${lerp(1, 0.8, m)})` }}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, color: "#fff", lineHeight: 1.1, textAlign: "center" }}>EXISTING<br />STATE</div>
        </div>
        <svg style={{ position: "absolute", left: 640, top: 520, width: 300, height: 200, opacity: on(s, 21.7, 0.4) * (1 - dock) }} viewBox="0 0 300 200"><path d="M280 100 L40 100 M80 60 L40 100 L80 140" fill="none" stroke={GOLD} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /></svg>
      </>
    );
  } },
  // "Rendu — | Establish: | kotha state ni create cheyadam."
  { id: "establish", t: [24.94, 28.5], render: (s) => (
    <>
      <Stage s={s} hue={SKY} />
      <Kinetic text="*02* ESTABLISH" s={s} at={24.97} times={[24.97, 25.67]} y={230} size={120} hi={GOLD} />
      <Build s={s} at={26.4} y={430} />
      <Chip text="New State" s={s} at={26.9} y={1010} color={SKY} solid />
    </>
  ) },
  // "Terms and conditions kuda Parliament ishtam. | Parliament ki ela tagithe ala."
  { id: "terms", t: [28.5, 32.81], render: (s) => {
    const box = (at: number) => <span style={{ display: "inline-block", width: 38, height: 38, border: "3px solid #1F1A12", borderRadius: 6, marginRight: 18, verticalAlign: "-6px", background: s > at ? "#0B6FA4" : "transparent", color: "#fff", fontSize: 30, lineHeight: "34px", textAlign: "center" }}>{s > at ? "✓" : ""}</span>;
    return (
      <>
        <Stage s={s} hue={GOLD} />
        <Chip text="Terms & conditions" s={s} at={28.52} y={250} color={GOLD} solid />
        <Paper s={s} at={28.55} x={110} y={370} w={860} rot={1.2} drift={3} lines={[
          { text: "TERMS AND CONDITIONS", mono: true, center: true, size: 30, color: "#6B5A3A", gap: 0 },
          { text: <>{box(29.2)}Representation in Parliament</>, size: 40, gap: 34 },
          { text: <>{box(29.6)}Special provisions</>, size: 40, gap: 18 },
          { text: <>{box(30.0)}Any other condition</>, size: 40, gap: 18 },
        ]} />
        <Stamp text="AS PARLIAMENT THINKS FIT" s={s} at={30.9} x={540} y={930} color={SKY} rot={-6} size={46} />
      </>
    );
  } },
  // "Ikkade exam point: | Article 2 — | India lo bhaagam kaani territories ki matrame."
  { id: "outside", t: [32.81, 38.18], render: (s) => {
    const arrow = on(s, 35.3, 1.0);
    return (
      <>
        <Stage s={s} />
        <Chip text="Exam point" s={s} at={32.83} y={230} color={GOLD} solid />
        <Kinetic text="ARTICLE *2*" s={s} at={34.2} y={320} size={110} />
        <div style={{ position: "absolute", left: 40, top: 500, width: 600, height: 600, borderRadius: "50%", border: `4px dashed ${SKY}`, opacity: on(s, 33.2, 0.5), boxShadow: `inset 0 0 80px ${SKY}22` }} />
        <IndiaMap x={150} y={540} w={380} s={s} strokeOp={0.4} glow={0.4} fill={() => "#1B3A57"} />
        <div style={{ position: "absolute", left: 210, top: 1040, width: 260, textAlign: "center", fontFamily: MONO, fontSize: 26, letterSpacing: "0.2em", color: SKY, opacity: on(s, 33.4, 0.4), background: INK, padding: "4px 0" }}>INDIA</div>
        <div style={{ position: "absolute", left: 720, top: 520, width: 300, height: 220, borderRadius: "46% 54% 40% 60%", border: `4px dashed ${GOLD}`, background: `${GOLD}1F`, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 36, lineHeight: 1.1, color: "#fff", opacity: on(s, 35.3, 0.4), transform: `scale(${lerp(0.8, 1, on(s, 35.3, 0.5))})` }}>OUTSIDE<br />TERRITORY</div>
        <svg viewBox="0 0 400 300" style={{ position: "absolute", left: 560, top: 700, width: 400, height: 300, overflow: "visible" }}>
          <path d="M260 40 Q240 200 40 200" fill="none" stroke={GOLD} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - arrow} />
          <path d="M80 170 L40 200 L82 232" fill="none" stroke={GOLD} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={clamp01((arrow - 0.9) * 10)} />
        </svg>
        <Stamp text="ONLY" s={s} at={36.75} x={800} y={1010} color={CORAL} rot={-8} size={52} />
      </>
    );
  } },
  // "India lo already unna states ni vidagottadam, | peru marchadam, boundaries marchadam — | adi Article 3."
  { id: "art3", t: [38.18, 44.45], render: (s) => (
    <>
      <Stage s={s} hue={GOLD} />
      <Chip text="Inside India" s={s} at={38.2} y={230} />
      <SplitMap s={s} x={200} y={320} w={680} split={easeOut((s - 38.6) / 1.2)} pulse={on(s, 41.9, 0.4) * (1 - on(s, 42.9, 0.4))} renameAt={40.9} />
      <div style={{ position: "absolute", left: 60, top: 900, fontFamily: MONO, fontSize: 26, letterSpacing: "0.14em", color: GOLD, opacity: on(s, 39.3, 0.4) }}>TELANGANA<br /><span style={{ color: "rgba(255,255,255,0.6)" }}>SPLIT · 2014</span></div>
      <Card s={s} at={42.96} x={240} y={420} w={600} h={230} border={GOLD}><Big size={110} color={GOLD}>ARTICLE 3</Big></Card>
    </>
  ) },
  // "Inko point: | Article 2 kinda chese chattam, | Article 368 prakaram constitutional amendment kaadu."
  { id: "a368", t: [44.45, 51.85], render: (s) => {
    const strike = on(s, 50.4, 0.35);
    return (
      <>
        <Stage s={s} />
        <Chip text="Inko point" s={s} at={44.47} y={230} />
        <Card s={s} at={45.4} x={140} y={330} w={800} h={190} border={SKY}><Big size={64}>LAW UNDER <span style={{ color: SKY }}>ART. 2</span></Big><Sub>Parliament</Sub></Card>
        <div style={{ position: "absolute", left: 525, top: 540, width: 30, height: lerp(0, 120, on(s, 47.0, 0.4)), background: `linear-gradient(${SKY}, transparent)`, borderRadius: 15 }} />
        <Card s={s} at={47.4} x={140} y={690} w={800} h={230}>
          <Big size={64} color="rgba(255,255,255,0.9)">ARTICLE 368</Big><Sub>Constitutional amendment</Sub>
          <div style={{ position: "absolute", left: 40, top: 112, height: 8, width: `${strike * 720}px`, background: CORAL, borderRadius: 4, boxShadow: `0 0 20px ${CORAL}`, transform: "rotate(-4deg)" }} />
        </Card>
        <Stamp text="KAADU" s={s} at={50.6} x={830} y={930} rot={-10} size={60} />
      </>
    );
  } },
  // "Article 4 ee vishayam spashtanga cheptundi. | Simple majority chalu."
  { id: "a4", t: [51.85, 56.12], render: (s) => (
    <>
      <Stage s={s} hue={GOLD} />
      <Paper s={s} at={51.87} x={90} y={240} w={900} rot={-0.8} drift={2} pad={44} lines={[
        { text: "ARTICLE 4(2)", mono: true, size: 26, color: "#6B5A3A", gap: 0 },
        { text: "…shall not be deemed to be an amendment of this Constitution for the purposes of article 368.", size: 40, gap: 16, hiAt: 52.7 },
      ]} />
      <Hemicycle s={s} at={54.6} x={190} y={660} w={700} share={0.56} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1060, display: "flex", justifyContent: "center", opacity: on(s, 54.7, 0.4) }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 46, color: SKY, marginTop: -10 }}>SIMPLE MAJORITY ✓</div>
      </div>
    </>
  ) },
  // "Best example — | Sikkim. | Nineteen seventy-four lo,"
  { id: "sikkim3d", t: [56.12, 59.42], render: (s, p) => (
    <>
      <MapShot fast spec={{ cam: move(SIKKIM_CAM, p, { push: 0.3, orbit: 0.25 }), look: { dimOthers: 0.75, tint: { Sikkim: GOLD }, tintAmount: 0.45 }, outline: { color: "#FFFFFF", width: 1.2 }, borders: { ...BORDERS, opacity: 0.4 }, hiBorders: { names: ["Sikkim"], color: GOLD, width: 3.5 }, labels: [{ lon: 88.45, lat: 27.55, text: "Sikkim", size: 60, opacity: on(s, 57.1, 0.5) }], fog: [14, 36], clouds: 0.15 }} />
      {topShade}
      <Chip text="Best example" s={s} at={56.15} y={250} color={GOLD} solid />
      <div style={{ position: "absolute", left: 0, right: 0, top: 340, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 200, color: "#fff", textShadow: "0 8px 60px rgba(0,0,0,0.8)", opacity: on(s, 57.95, 0.35), transform: `translateY(${lerp(40, 0, on(s, 57.95, 0.4))}px)` }}>1974</div>
    </>
  ) },
  // "thirty-fifth amendment | Sikkim ki associate state status ichindi — | Article 2A tho."
  { id: "a35", t: [59.42, 64.68], render: (s) => {
    const tl = on(s, 59.45, 0.8);
    return (
      <>
        <Stage s={s} />
        <div style={{ position: "absolute", left: 140, top: 300, width: 800 * tl, height: 6, background: `linear-gradient(90deg, ${SKY}, ${GOLD})`, borderRadius: 3 }} />
        {[[140, "1974", SKY], [940, "1975", "rgba(255,255,255,0.4)"]].map(([x, y, c]) => (
          <div key={y as string} style={{ position: "absolute", left: (x as number) - 22, top: 281, width: 44, height: 44, borderRadius: "50%", background: c as string, boxShadow: `0 0 24px ${c}`, opacity: tl }}>
            <div style={{ position: "absolute", top: -60, left: -60, width: 164, textAlign: "center", fontFamily: MONO, fontSize: 30, color: "#fff" }}>{y as string}</div>
          </div>
        ))}
        <Card s={s} at={59.45} x={90} y={410} w={900} h={210} border={SKY}><Big size={80}><span style={{ color: SKY }}>35th</span> Amendment</Big><Sub>1974</Sub></Card>
        <div style={{ position: "absolute", left: 0, right: 0, top: 670, display: "flex", justifyContent: "center", opacity: clamp01(pop(s, 61.3, 0.5)), transform: `scale(${Math.max(0, pop(s, 61.3, 0.5))})` }}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 64, color: INK, background: GOLD, borderRadius: 999, padding: "18px 50px", boxShadow: `0 0 50px ${GOLD}88` }}>“ASSOCIATE STATE”</div>
        </div>
        <Chip text="Article 2A" s={s} at={63.2} y={880} color={SKY} size={40} />
      </>
    );
  } },
  // "Nineteen seventy-five referendum lo, dadapu ninety-seven percent prajalu | India lo cheraalani vote chesaaru."
  { id: "referendum", t: [64.68, 70.58], render: (s) => {
    const g = easeOut((s - 66.6) / 1.5) * 0.97;
    const R = 250, C = 2 * Math.PI * R;
    return (
      <>
        <Stage s={s} hue={GREEN} />
        <Chip text="Referendum · 1975" s={s} at={64.7} y={230} color={GREEN} solid />
        <svg viewBox="0 0 600 600" style={{ position: "absolute", left: 240, top: 330, width: 600, transform: "rotate(-90deg)" }}>
          <circle cx={300} cy={300} r={R} fill="none" stroke="#1C2A3A" strokeWidth={46} />
          <circle cx={300} cy={300} r={R} fill="none" stroke={GREEN} strokeWidth={46} strokeLinecap="round" strokeDasharray={`${C * g} ${C}`} style={{ filter: `drop-shadow(0 0 16px ${GREEN})` }} />
        </svg>
        <div style={{ position: "absolute", left: 240, top: 330, width: 600, height: 600, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontFamily: MONO, fontSize: 30, letterSpacing: "0.2em", color: "rgba(255,255,255,0.7)", opacity: on(s, 66.6, 0.3) }}>APPROX.</div>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 190, lineHeight: 1, color: "#fff", opacity: on(s, 66.6, 0.3) }}><Count s={s} at={66.6} dur={1.5} to={97} />%</div>
        </div>
        <Chip text="Join India ✓" s={s} at={68.75} y={980} color={GREEN} size={40} />
      </>
    );
  } },
  // "Thirty-sixth amendment tho, | May sixteen, nineteen seventy-five na, | Sikkim India lo twenty-second state ayyindi."
  { id: "a36", t: [70.58, 77.02], render: (s) => {
    const [cx, cy] = statePt("Sikkim");
    const lit = s > 74.3;
    return (
      <>
        <Stage s={s} hue={GOLD} />
        <Card s={s} at={70.6} x={90} y={230} w={900} h={170} border={GOLD}><Big size={72}><span style={{ color: GOLD }}>36th</span> Amendment</Big></Card>
        <Chip text="16 May 1975" s={s} at={71.97} y={430} color={SKY} solid size={36} />
        <IndiaMap x={90} y={540} w={480} s={s} strokeOp={0.35} glow={0.3} fill={(n) => (n === "Sikkim" && lit ? GOLD : "#1B3A57")}>
          {lit ? <circle cx={cx} cy={cy} r={16 + 26 * ((s * 1.2) % 1)} fill="none" stroke={GOLD} strokeWidth={5} opacity={1 - ((s * 1.2) % 1)} /> : null}
        </IndiaMap>
        <div style={{ position: "absolute", left: 560, top: 600, width: 460, textAlign: "center", opacity: on(s, 74.25, 0.3) }}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 240, lineHeight: 1, color: GOLD, textShadow: `0 0 60px ${GOLD}88` }}><Count s={s} at={75.0} dur={0.6} from={21} to={22} /><span style={{ fontSize: 110 }}>nd</span></div>
          <div style={{ fontFamily: MONO, fontSize: 40, letterSpacing: "0.2em", color: "#fff", marginTop: 10 }}>STATE</div>
          <div style={{ fontFamily: MONO, fontSize: 28, letterSpacing: "0.14em", color: "rgba(255,255,255,0.65)", marginTop: 16 }}>SIKKIM</div>
        </div>
      </>
    );
  } },
  // "Article 2A ni teesesaaru."
  { id: "a2a", t: [77.02, 79.03], render: (s) => {
    const g = clamp01((s - 77.9) / 0.6);
    return (
      <>
        <Stage s={s} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 420, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 150, letterSpacing: "-0.03em", color: "#fff", opacity: on(s, 77.04, 0.3) * (1 - 0.65 * g), filter: `blur(${6 * g}px)`, transform: `translateX(${g > 0 && g < 1 ? Math.sin(s * 90) * 14 : 0}px)` }}>ARTICLE 2A</div>
        <div style={{ position: "absolute", left: 120, top: 515, height: 14, width: 840 * on(s, 77.8, 0.3), background: CORAL, borderRadius: 7, boxShadow: `0 0 30px ${CORAL}`, transform: "rotate(-3deg)" }} />
        <Stamp text="OMITTED · 1975" s={s} at={78.2} x={540} y={850} rot={-6} size={60} />
      </>
    );
  } },
  // "Follow UPSC Unique Ranger | for understanding constitution"
  { id: "follow", t: [79.03, VO_SECONDS], render: (s) => (
    <>
      <Stage s={s} />
      <IndiaMap x={190} y={240} w={700} s={s} draw={on(s, 79.03, 1.6)} base="#0D1521" strokeOp={0.2} glow={0.7} opacity={0.4} />
      <Kinetic text="FOLLOW" s={s} at={79.05} y={330} size={90} spacing="0.2em" weight={600} />
      <Kinetic text="UPSC UNIQUE / *RANGER*" s={s} at={79.4} times={[79.4, 79.5, 0, 79.7]} y={460} size={130} />
      <Chip text="for understanding Constitution" s={s} at={80.45} y={860} color={GOLD} solid size={34} />
    </>
  ) },
];

// Captions: start (s) and text; *…* is sky blue.
export const CAPS: [number, string][] = [
  [0.0, "Exam lo *tricky question* —"],
  [1.89, "kotha state ni India lo cherchedi *Article 2* aa, *Article 3* aa?"],
  [6.52, "Ee video tho *clear* avtundi."],
  [8.31, "*Article 2* em cheptundi?"],
  [10.07, "“Parliament may by law *admit* into the Union,"],
  [12.88, "or *establish*, new States,"],
  [14.79, "on such *terms and conditions* as it thinks fit.”"],
  [17.93, "Ante Parliament ki *rendu powers*."],
  [20.25, "Okati — *Admit*:"],
  [21.69, "already unna oka state ni *Union lopaliki* teesukovadam."],
  [24.94, "Rendu — *Establish*:"],
  [26.69, "*kotha state* ni create cheyadam."],
  [28.5, "*Terms and conditions* kuda Parliament ishtam."],
  [30.83, "Parliament ki *ela tagithe ala*."],
  [32.81, "Ikkade *exam point*:"],
  [34.18, "*Article 2* — India lo bhaagam *kaani* territories ki matrame."],
  [38.18, "India lo already unna states ni *vidagottadam*,"],
  [40.86, "*peru marchadam, boundaries marchadam* —"],
  [42.96, "adi *Article 3*."],
  [44.45, "Inko point: *Article 2* kinda chese chattam,"],
  [47.36, "*Article 368* prakaram constitutional amendment *kaadu*."],
  [51.85, "*Article 4* ee vishayam spashtanga cheptundi."],
  [54.58, "*Simple majority* chalu."],
  [56.12, "Best example — *Sikkim*."],
  [57.94, "*1974* lo,"],
  [59.42, "*35th Amendment* Sikkim ki *“associate state”* status ichindi —"],
  [63.18, "*Article 2A* tho."],
  [64.68, "*1975 referendum* lo, dadapu *97%* prajalu"],
  [68.72, "India lo *cheraalani* vote chesaaru."],
  [70.58, "*36th Amendment* tho, *16 May 1975* na,"],
  [74.23, "Sikkim India lo *22nd state* ayyindi."],
  [77.02, "*Article 2A* ni teesesaaru."],
  [79.03, "Follow *UPSC Unique Ranger*"],
  [80.42, "for understanding *Constitution*"],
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
  if (i < 0) return null;
  const k = clamp01((s - CAPS[i][0]) / 0.1);
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1110, height: 400, background: "linear-gradient(rgba(5,8,15,0), rgba(5,8,15,0.55) 30%, rgba(5,8,15,0.55) 70%, rgba(5,8,15,0))" }} />
      <Caption opacity={k}>{rich(CAPS[i][1])}</Caption>
    </>
  );
};

export const Article2Film: React.FC = () => {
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
