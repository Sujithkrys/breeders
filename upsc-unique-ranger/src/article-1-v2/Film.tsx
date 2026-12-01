// Article 1 (v2): clause-by-clause film, timed to films/article-1-v2/audio/article-1-v2-vo.mp3 (script v6).
// All times are seconds in the recording: phrase starts from the DTW alignment (audio/line-times.json), word cues
// from the pauses inside each phrase (audio/pauses.txt). Every shot is new: motion graphics, real archive images
// (public/archive/CREDITS.md) and two 3D map shots. The logo is on every frame.
import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { MapShot } from "../kit/MapShot";
import { camAt, clamp01, easeOut, lerp, move } from "../kit/motion";
import { Caption, Grain, MONO, O, SANS } from "../kit/ui";
import { Chip, CORAL, Count, GOLD, IndiaMap, INK, Kinetic, Note, on, Paper, Photo, pop, SERIF, SKY, Stage, Stamp, statePt } from "./gfx";

export const FPS = 30;
export const VO_SECONDS = 93.47;

type Shot = { id: string; t: [number, number]; render: (s: number, p: number) => React.ReactNode };

const glass: React.CSSProperties = { background: "rgba(255,255,255,0.05)", border: "2px solid rgba(255,255,255,0.14)", borderRadius: 26, boxShadow: "0 30px 70px rgba(0,0,0,0.5)" };

/** A glass card with a big word, sliding in. */
const WordCard: React.FC<{ s: number; at: number; y: number; text: string; color?: string; size?: number; x?: number; w?: number; h?: number; from?: number; sub?: string }> = ({ s, at, y, text, color = "#fff", size = 84, x = 70, w = 940, h = 220, from = -80, sub }) => {
  const a = on(s, at, 0.5);
  return (
    <div style={{ ...glass, position: "absolute", left: x, top: y, width: w, height: h, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: a, transform: `translateX(${lerp(from, 0, a)}px)` }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: size, letterSpacing: "-0.02em", color, textAlign: "center", lineHeight: 1.05 }}>{text}</div>
      {sub ? <div style={{ fontFamily: MONO, fontSize: 26, letterSpacing: "0.14em", color: "rgba(255,255,255,0.7)", marginTop: 12, textTransform: "uppercase" }}>{sub}</div> : null}
    </div>
  );
};

/** Coloured block in the comparison / clause (3) diagrams. */
const Block: React.FC<{ s: number; at: number; x: number; y: number; w: number; text: string; color: string; dashed?: boolean; h?: number }> = ({ s, at, x, y, w, text, color, dashed, h = 104 }) => {
  const a = pop(s, at, 0.45);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 18, display: "flex", alignItems: "center", justifyContent: "center", border: `3px ${dashed ? "dashed" : "solid"} ${color}`, background: dashed ? "transparent" : `${color}26`, boxShadow: dashed ? "none" : `0 0 36px ${color}40`, opacity: clamp01(a), transform: `scale(${Math.max(0, a)})`, fontFamily: SANS, fontWeight: 700, fontSize: 36, color: "#fff", textAlign: "center", lineHeight: 1.1, padding: "0 12px" }}>{text}</div>
  );
};

const Lock: React.FC<{ s: number; at: number; x: number; y: number }> = ({ s, at, x, y }) => {
  const a = pop(s, at, 0.5);
  return (
    <div style={{ position: "absolute", left: x - 80, top: y - 90, width: 160, height: 180, transform: `scale(${Math.max(0, a)})`, opacity: clamp01(a), filter: `drop-shadow(0 0 30px ${SKY})` }}>
      <div style={{ position: "absolute", left: 32, top: 0, width: 96, height: 110, border: `16px solid ${SKY}`, borderBottom: "none", borderRadius: "60px 60px 0 0" }} />
      <div style={{ position: "absolute", left: 0, top: 80, width: 160, height: 100, background: SKY, borderRadius: 18 }} />
      <div style={{ position: "absolute", left: 70, top: 112, width: 20, height: 40, background: INK, borderRadius: 10 }} />
    </div>
  );
};

/** "UPSC Unique Ranger" text watermark on every frame: light, top-right. */
const Watermark: React.FC = () => (
  <div style={{ position: "absolute", right: 56, top: 92, fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: "0.03em", color: "rgba(255,255,255,0.55)", textShadow: "0 1px 6px rgba(0,0,0,0.5)" }}>UPSC Unique Ranger</div>
);

const BORDERS = { color: "#FFFFFF", width: 1.1, opacity: 0.6 };
const INDIA_CAM = camAt(80, 22, [0, 54, 22], 30);
const PDY_CAM = camAt(79.83, 11.93, [5, 10, 9], 30);

export const SHOTS: Shot[] = [
  // "Exam lo important point"
  { id: "hook", t: [0, 2.04], render: (s) => (
    <>
      <Stage s={s} />
      <IndiaMap x={140} y={250} w={800} s={s} draw={on(s, 0, 1.8)} base="#0D1521" strokeOp={0.15} glow={0.55} opacity={0.55} />
      <div style={{ position: "absolute", inset: 0, background: SKY, opacity: 0.35 * (1 - on(s, 0, 0.35)) }} />
      <Kinetic text="EXAM / *POINT*" s={s} at={0.05} times={[0.05, 0, 0.32]} y={430} size={230} spacing="-0.04em" />
      <Chip text="Article 1" s={s} at={0.7} y={960} />
    </>
  ) },
  // "Union of India ki, | Territory of India ki teda enti?"
  { id: "versus", t: [2.04, 6.1], render: (s) => (
    <>
      <Stage s={s} />
      <WordCard s={s} at={2.08} y={300} text="UNION OF INDIA" color="#fff" />
      <div style={{ position: "absolute", left: 470, top: 560, width: 140, height: 140, borderRadius: "50%", background: SKY, color: INK, fontFamily: SANS, fontWeight: 800, fontSize: 54, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${Math.max(0, pop(s, 3.4, 0.4))})`, boxShadow: `0 0 50px ${SKY}` }}>VS</div>
      <WordCard s={s} at={3.56} y={760} text="TERRITORY OF INDIA" color={SKY} from={80} size={78} />
      <div style={{ position: "absolute", right: 60, top: 520, fontFamily: SANS, fontWeight: 800, fontSize: 220, color: GOLD, opacity: clamp01(pop(s, 4.7, 0.5)), transform: `scale(${Math.max(0, pop(s, 4.7, 0.5))}) rotate(12deg)`, textShadow: `0 0 50px ${GOLD}88` }}>?</div>
    </>
  ) },
  // "Answer Article 1 lone undi."
  { id: "answer", t: [6.1, 8.61], render: (s) => {
    const k = pop(s, 6.86, 0.6);
    return (
      <>
        <Stage s={s} glowY={640} />
        {[0, 1, 2].map((i) => {
          const r = ((s - 6.86 + i * 0.5) % 1.5) / 1.5;
          return s > 6.86 ? <div key={i} style={{ position: "absolute", left: 540 - 200 - r * 260, top: 640 - 200 - r * 260, width: 400 + r * 520, height: 400 + r * 520, borderRadius: "50%", border: `3px solid ${SKY}`, opacity: 0.5 * (1 - r) }} /> : null;
        })}
        <Chip text="Answer" s={s} at={6.12} y={250} solid />
        <div style={{ position: "absolute", left: 0, right: 0, top: 360, textAlign: "center", fontFamily: MONO, fontWeight: 500, fontSize: 64, letterSpacing: "0.5em", color: "#fff", opacity: on(s, 6.86, 0.4) }}>ARTICLE</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 380, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 560, lineHeight: 1.1, color: SKY, opacity: clamp01(k), transform: `scale(${lerp(1.6, 1, clamp01(k)) * (k > 1 ? k : 1)})`, textShadow: `0 0 80px ${SKY}AA` }}>1</div>
      </>
    );
  } },
  // "Constitution lo Part One, | The Union and its Territory."
  { id: "cover", t: [8.61, 12.32], render: (s) => (
    <>
      <Photo src="archive/coi-cover.jpg" s={s} t={[8.61, 12.32]} x={233} y={235} w={613} h={860} zoom={[1.0, 1.12]} pan={[0, 10, 0, -20]} tone="saturate(1.1) contrast(1.05)" />
      <Chip text="Part I" s={s} at={8.7} y={250} color={GOLD} solid />
      <Chip text="The Union and its Territory" s={s} at={10.37} y={985} color={GOLD} size={28} />
      <Note text="The Constitution of India · original" x={70} y={1070} s={s} at={9} />
    </>
  ) },
  // "Andulo modati article, | Article 1."
  { id: "heading", t: [12.32, 15.03], render: (s) => (
    <>
      <Stage s={s} hue={GOLD} />
      <Paper s={s} at={12.34} x={100} y={330} w={880} rot={-1} drift={6} lines={[
        { text: "THE CONSTITUTION OF INDIA", mono: true, center: true, size: 22, color: "#6B5A3A", gap: 0 },
        { text: "PART I", center: true, size: 52, weight: 700, gap: 28 },
        { text: "THE UNION AND ITS TERRITORY", center: true, size: 30, gap: 8 },
        { text: "1. Name and territory of the Union.", size: 50, weight: 700, gap: 54, hiAt: 13.78 },
      ]} />
      <Chip text="Article 1" s={s} at={13.78} y={250} solid />
    </>
  ) },
  // "Clause one: | India, | that is Bharat, | shall be a Union of States."
  { id: "clause1", t: [15.03, 20.01], render: (s) => (
    <>
      <Stage s={s} />
      <Chip text="Clause (1)" s={s} at={15.05} y={260} solid />
      <Kinetic text="“India, *that is Bharat,* shall be a Union of States.”" s={s} at={16.01} times={[16.01, 16.63, 16.85, 17.05, 17.69, 17.95, 18.1, 18.3, 18.75, 18.95]} y={420} size={104} font={SERIF} weight={700} lineHeight={1.15} spacing="-0.01em" />
      <div style={{ position: "absolute", left: 140, right: 140, top: 1010, height: 4, background: SKY, transformOrigin: "left", transform: `scaleX(${on(s, 18.3, 1.2)})`, boxShadow: `0 0 20px ${SKY}` }} />
    </>
  ) },
  // "Ante mana dheshaniki rendu perlu, | India, | Bharat. | Rendu official ey."
  { id: "names", t: [20.01, 25.15], render: (s) => (
    <>
      <Stage s={s} />
      <Chip text="One country · two names" s={s} at={20.57} y={250} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 390, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 200, letterSpacing: "-0.03em", color: "#fff", opacity: on(s, 22.38, 0.35), transform: `translateX(${lerp(-160, 0, on(s, 22.38, 0.45))}px)` }}>INDIA</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 600, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 90, color: GOLD, opacity: on(s, 22.8, 0.3) }}>=</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 690, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 200, letterSpacing: "-0.03em", color: SKY, textShadow: `0 0 60px ${SKY}88`, opacity: on(s, 23.08, 0.35), transform: `translateX(${lerp(160, 0, on(s, 23.08, 0.45))}px)` }}>BHARAT</div>
      <Stamp text="BOTH OFFICIAL" s={s} at={23.87} x={540} y={1000} color={SKY} rot={-6} size={56} />
    </>
  ) },
  // "Nineteen forty-eight draft lo | that is Bharat ledu."
  { id: "draft", t: [25.15, 28.46], render: (s) => {
    const m = on(s, 26.87, 0.4);
    return (
      <>
        <Stage s={s} hue={GOLD} />
        <Chip text="Draft · 1948" s={s} at={25.17} y={250} color={GOLD} solid />
        <Paper s={s} at={25.2} x={90} y={380} w={900} rot={-1.4} drift={5} lines={[
          { text: "DRAFT CONSTITUTION OF INDIA", mono: true, center: true, size: 24, color: "#6B5A3A", gap: 0 },
          { text: "Article 1", size: 50, weight: 700, gap: 36 },
          { text: <>India <span style={{ display: "inline-block", border: `3px dashed ${CORAL}`, borderRadius: 10, padding: "0 12px", margin: "0 4px", color: CORAL, opacity: m, textDecoration: "line-through", transform: `scale(${lerp(0.7, 1, m)})` }}>that is Bharat</span> shall be a Union of States.</>, size: 48, gap: 20 },
        ]} />
        <Stamp text="NOT IN 1948" s={s} at={27.5} x={700} y={900} rot={-8} size={50} />
      </>
    );
  } },
  // "Nineteen forty-nine, September eighteen na, | Constituent Assembly ee line ni pass chesindi."
  { id: "assembly", t: [28.46, 33.67], render: (s) => (
    <>
      <Photo src="archive/assembly.jpg" s={s} t={[28.46, 33.67]} x={50} y={330} w={980} h={640} zoom={[1.08, 1.25]} pan={[-20, 0, 20, -10]} />
      <Chip text="18 September 1949" s={s} at={28.48} y={240} solid />
      <Note text="Archive photo · Constituent Assembly" x={70} y={990} s={s} at={29} />
      <Stamp text="ADOPTED" s={s} at={31.4} x={760} y={830} color={SKY} rot={-10} size={66} />
    </>
  ) },
  // "Bharat ni first pettalani H. V. Kamath garu pettina amendment,"
  { id: "kamath", t: [33.67, 37.34], render: (s) => (
    <>
      <Photo src="archive/cad-report.jpg" s={s} t={[33.67, 37.34]} x={0} y={0} w={0} h={0} frame={false} tone="grayscale(0.4)" />
      <Chip text="H. V. Kamath's amendment" s={s} at={33.7} y={250} solid />
      <Paper s={s} at={33.75} x={90} y={380} w={900} rot={1} drift={4} lines={[
        { text: "CONSTITUENT ASSEMBLY · 18 SEP 1949", mono: true, center: true, size: 22, color: "#6B5A3A", gap: 0 },
        { text: <i>H. V. Kamath : I move</i>, size: 34, gap: 30, color: "#4A3E2A" },
        { text: <>‘(1) <b style={{ color: "#0B6FA4" }}>Bharat</b> or, in the English language, India, shall be a Union of States.’</>, size: 46, gap: 22, hiAt: 34.6 },
      ]} />
    </>
  ) },
  // "thirty-eight ki fifty-one tho odipoyindi."
  { id: "vote", t: [37.34, 39.71], render: (s) => {
    const g = easeOut((s - 37.4) / 1.0);
    const bar = (x: number, n: number, color: string, label: string) => (
      <div style={{ position: "absolute", left: x, top: 320, width: 280, height: 640 }}>
        <div style={{ position: "absolute", bottom: 90, left: 40, width: 200, height: (n / 51) * 470 * g, background: `linear-gradient(${color}, ${color}55)`, borderRadius: "14px 14px 0 0", boxShadow: `0 0 40px ${color}55` }} />
        <div style={{ position: "absolute", bottom: 100 + (n / 51) * 470 * g, left: 0, width: 280, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 110, color: "#fff" }}><Count s={s} at={37.4} dur={1.0} to={n} /></div>
        <div style={{ position: "absolute", bottom: 20, left: 0, width: 280, textAlign: "center", fontFamily: MONO, fontSize: 40, letterSpacing: "0.2em", color }}>{label}</div>
      </div>
    );
    return (
      <>
        <Stage s={s} />
        <Chip text="Show of hands" s={s} at={37.36} y={250} />
        {bar(170, 38, SKY, "AYES")}
        {bar(630, 51, CORAL, "NOES")}
        <Stamp text="NEGATIVED" s={s} at={38.6} x={540} y={1060} rot={-4} size={68} />
      </>
    );
  } },
  // "Union of States, | Federation ani enduku raayaledu?"
  { id: "union-q", t: [39.71, 43.19], render: (s) => (
    <>
      <Stage s={s} />
      <Kinetic text="*UNION*" s={s} at={39.72} y={330} size={240} />
      <Kinetic text="of States" s={s} at={40.1} y={600} size={80} weight={600} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 790, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 130, letterSpacing: "-0.02em", color: "transparent", WebkitTextStroke: "3px rgba(255,255,255,0.85)", opacity: on(s, 41.03, 0.4), transform: `translateY(${lerp(40, 0, on(s, 41.03, 0.5))}px)` }}>FEDERATION<span style={{ color: GOLD, WebkitTextStroke: "0", textShadow: `0 0 40px ${GOLD}` , opacity: clamp01(pop(s, 42.3, 0.4)) }}>?</span></div>
    </>
  ) },
  // "Ambedkar garu cheppaaru, | ee federation, states agreement chesukoni erpadindi kaadu."
  { id: "ambedkar", t: [43.19, 47.94], render: (s) => (
    <>
      <Photo src="archive/ambedkar.jpg" s={s} t={[43.19, 47.94]} x={200} y={300} w={680} h={760} zoom={[1.02, 1.14]} pan={[0, 0, 0, 14]} pos="center 25%" />
      <Chip text="Dr B. R. Ambedkar" s={s} at={43.22} y={230} solid />
      <div style={{ ...glass, position: "absolute", left: 90, right: 90, top: 840, padding: "26px 34px", background: "rgba(5,8,15,0.82)", opacity: on(s, 44.57, 0.5), transform: `translateY(${lerp(30, 0, on(s, 44.57, 0.5))}px)` }}>
        <div style={{ fontFamily: SERIF, fontSize: 40, lineHeight: 1.25, color: "#fff" }}>“…the Federation was <span style={{ color: SKY }}>not the result of an agreement</span> by the States…”</div>
        <div style={{ fontFamily: MONO, fontSize: 20, letterSpacing: "0.14em", color: "rgba(255,255,255,0.6)", marginTop: 12 }}>CONSTITUENT ASSEMBLY · 4 NOV 1948</div>
      </div>
    </>
  ) },
  // "Anduke, e state ki kuda vidipoye hakku ledu."
  { id: "secede", t: [47.94, 50.92], render: (s) => (
    <>
      <Stage s={s} />
      <IndiaMap x={170} y={250} w={740} s={s} draw={1} fill={(_, ut) => (ut ? "#24456A" : "#1B3A57")} strokeOp={0.6} glow={0.5 + 0.5 * on(s, 48.4, 0.5)} />
      <Lock s={s} at={48.53} x={540} y={600} />
      <Chip text="No State has the right to secede" s={s} at={48.6} y={1010} color={SKY} solid size={26} />
    </>
  ) },
  // "Clause two: states, vaati territories | First Schedule lo untaayi."
  { id: "clause2", t: [50.92, 55.13], render: (s, p) => (
    <>
      <MapShot fast spec={{ cam: move(INDIA_CAM, p, { push: 0.16, orbit: 0.14 }), look: { dimOthers: 0.85 }, outline: { color: "#FFFFFF", width: 1.5, glow: true }, borders: { ...BORDERS, opacity: 0.65 * on(s, 51.86, 0.8) }, fog: [60, 120], clouds: 0.25 }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 380, background: "linear-gradient(rgba(5,8,15,0.7), transparent)" }} />
      <Chip text="Clause (2)" s={s} at={50.95} y={250} solid />
      <Chip text="First Schedule" s={s} at={53.64} y={1000} color={GOLD} solid />
    </>
  ) },
  // "Ippudu twenty-eight states, | eight union territories."
  { id: "count", t: [55.13, 58.52], render: (s) => {
    let si = 0, ui = 0;
    const order = new Map<string, number>();
    return (
      <>
        <Stage s={s} />
        <IndiaMap x={230} y={240} w={620} s={s} strokeOp={0.4} glow={0.4} fill={(name, ut) => {
          if (!order.has(name)) order.set(name, ut ? ui++ : si++);
          const r = order.get(name)!;
          if (!ut) return s > 55.2 + r * 0.045 ? "#2C7FB4" : null;
          return s > 56.85 + r * 0.12 ? GOLD : null;
        }} />
        <div style={{ position: "absolute", left: 70, top: 945, width: 450, textAlign: "center", opacity: on(s, 55.15, 0.3) }}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 120, lineHeight: 1, color: SKY }}><Count s={s} at={55.2} dur={1.3} to={28} /></div>
          <div style={{ fontFamily: MONO, fontSize: 30, letterSpacing: "0.2em", color: "#fff" }}>STATES</div>
        </div>
        <div style={{ position: "absolute", left: 560, top: 945, width: 450, textAlign: "center", opacity: on(s, 56.85, 0.3) }}>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 120, lineHeight: 1, color: GOLD }}><Count s={s} at={56.85} dur={1.0} to={8} /></div>
          <div style={{ fontFamily: MONO, fontSize: 30, letterSpacing: "0.2em", color: "#fff" }}>UNION TERRITORIES</div>
        </div>
      </>
    );
  } },
  // "Clause three: Territory of India lo moodu untaayi. | One, states. Two, union territories. | Three, ... acquire chese territories."
  { id: "clause3", t: [58.52, 68.37], render: (s) => {
    const [px, py] = [120, 640];
    return (
      <>
        <Stage s={s} />
        <Chip text="Clause (3)" s={s} at={58.54} y={230} solid />
        <Kinetic text="TERRITORY OF *INDIA*" s={s} at={59.0} y={320} size={74} />
        <IndiaMap x={70} y={450} w={520} s={s} strokeOp={0.45} glow={0.4} fill={(_, ut) => (ut ? (s > 63.15 ? GOLD : null) : s > 61.62 ? "#2C7FB4" : null)}>
          <circle cx={px} cy={py} r={60 + 6 * Math.sin(s * 3)} fill="none" stroke="#fff" strokeWidth={4} strokeDasharray="12 10" opacity={on(s, 64.99, 0.5)} />
          <text x={px} y={py + 12} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={40} fill="#fff" opacity={on(s, 64.99, 0.5)}>?</text>
        </IndiaMap>
        <Block s={s} at={61.62} x={630} y={520} w={380} text="(a) States" color={SKY} />
        <Block s={s} at={63.15} x={630} y={660} w={380} text="(b) Union territories" color={GOLD} />
        <Block s={s} at={64.99} x={630} y={800} w={380} text="(c) Territories acquired" color="#FFFFFF" dashed />
      </>
    );
  } },
  // "Ikkade exam point: | Union of India lo states matrame untaayi. | Territory of India lo | states, union territories, acquired territories — anni untaayi."
  { id: "compare", t: [68.37, 77.92], render: (s) => (
    <>
      <Stage s={s} />
      <Chip text="Exam point" s={s} at={68.39} y={230} color={GOLD} solid />
      <div style={{ position: "absolute", left: 60, top: 340, width: 450, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 52, lineHeight: 1.05, color: "#fff", opacity: on(s, 69.85, 0.4) }}>UNION<br />OF INDIA</div>
      <div style={{ position: "absolute", left: 570, top: 340, width: 450, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 52, lineHeight: 1.05, color: SKY, opacity: on(s, 72.69, 0.4) }}>TERRITORY<br />OF INDIA</div>
      <div style={{ position: "absolute", left: 539, top: 340, width: 3, height: 720, background: "rgba(255,255,255,0.18)", opacity: on(s, 69.85, 0.5) }} />
      <Block s={s} at={70.4} x={85} y={500} w={400} text="States" color={SKY} />
      <div style={{ position: "absolute", left: 60, top: 640, width: 450, textAlign: "center", fontFamily: MONO, fontSize: 30, letterSpacing: "0.2em", color: CORAL, opacity: on(s, 71.0, 0.4) }}>ONLY</div>
      <Block s={s} at={74.66} x={595} y={500} w={400} text="States" color={SKY} />
      <Block s={s} at={75.82} x={595} y={640} w={400} text="Union territories" color={GOLD} />
      <Block s={s} at={77.01} x={595} y={780} w={400} text="Acquired territories" color="#FFFFFF" dashed />
    </>
  ) },
  // "Udaharanaki, French paalanalo unna Puducherry,"
  { id: "puducherry", t: [77.92, 80.8], render: (s, p) => (
    <>
      <MapShot fast spec={{ cam: move(PDY_CAM, p, { push: 0.3, orbit: 0.18 }), look: { dimOthers: 0.85, tint: { Puducherry: SKY }, tintAmount: 0.35 }, outline: { color: "#FFFFFF", width: 1.2 }, borders: { ...BORDERS, opacity: 0.35 }, hiBorders: { names: ["Puducherry"], color: SKY, width: 3 }, labels: [{ lon: 79.83, lat: 11.93, text: "Puducherry", sub: "French rule", size: 52, opacity: on(s, 78.9, 0.5) }], fog: [16, 40], blur: 0.6 }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 380, background: "linear-gradient(rgba(5,8,15,0.7), transparent)" }} />
      <Chip text="Example" s={s} at={77.95} y={250} color={GOLD} solid />
    </>
  ) },
  // "nineteen sixty-two lo legal ga India lo bhaagam ayyindi."
  { id: "y1962", t: [80.8, 84.16], render: (s) => {
    const [cx, cy] = statePt("Puducherry");
    return (
      <>
        <Stage s={s} />
        <IndiaMap x={330} y={630} w={420} s={s} strokeOp={0.3} glow={0.3} opacity={0.6} fill={(n) => (n === "Puducherry" ? SKY : null)}>
          <circle cx={cx} cy={cy} r={18 + 12 * ((s * 1.5) % 1)} fill="none" stroke={SKY} strokeWidth={4} opacity={1 - ((s * 1.5) % 1)} />
        </IndiaMap>
        <div style={{ position: "absolute", left: 0, right: 0, top: 260, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 260, letterSpacing: "-0.04em", color: "#fff", textShadow: `0 0 60px ${SKY}66`, opacity: on(s, 80.82, 0.3) }}><Count s={s} at={80.82} dur={0.9} from={1947} to={1962} /></div>
        <Chip text="Legally part of India" s={s} at={81.9} y={560} color={SKY} solid />
      </>
    );
  } },
  // "Short ga, Article 1 lo moodu vishayalu: | peru, | Union, | territory."
  { id: "recap", t: [84.16, 89.2], render: (s) => {
    const card = (i: number, at: number, num: string, title: string, sub: string, color: string) => {
      const a = on(s, at, 0.4);
      return (
        <div style={{ ...glass, position: "absolute", left: 70, width: 940, top: 500 + i * 180, height: 150, display: "flex", alignItems: "center", gap: 30, padding: "0 36px", opacity: a, transform: `translateX(${lerp(120, 0, a)}px)` }}>
          <div style={{ width: 92, height: 92, borderRadius: "50%", background: color, color: INK, fontFamily: SANS, fontWeight: 800, fontSize: 52, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{num}</div>
          <div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 56, color: "#fff", lineHeight: 1 }}>{title}</div>
            <div style={{ fontFamily: MONO, fontSize: 24, letterSpacing: "0.1em", color: "rgba(255,255,255,0.7)", marginTop: 8 }}>{sub}</div>
          </div>
        </div>
      );
    };
    return (
      <>
        <Stage s={s} />
        <Kinetic text="ARTICLE *1*" s={s} at={84.95} y={240} size={130} />
        <Chip text="3 things" s={s} at={85.6} y={400} color={GOLD} solid />
        {card(0, 86.94, "1", "Name", "INDIA, THAT IS BHARAT", SKY)}
        {card(1, 87.55, "2", "Union", "OF STATES · NO SECESSION", SKY)}
        {card(2, 88.35, "3", "Territory", "STATES + UTs + ACQUIRED", GOLD)}
      </>
    );
  } },
  // "India, that is Bharat, vidadheeyaleni Union. | Gurthupettukondi!"
  { id: "finale", t: [89.2, VO_SECONDS], render: (s) => {
    const end = 0;
    return (
      <>
        <Stage s={s} />
        <IndiaMap x={190} y={260} w={700} s={s} draw={1} strokeOp={0.25} glow={0.8} opacity={0.35 * (1 - end)} />
        <div style={{ opacity: 1 - end }}>
          <Kinetic text="India, that is *Bharat*" s={s} at={89.22} y={360} size={92} font={SERIF} weight={700} hi={GOLD} />
          <Kinetic text="INDESTRUCTIBLE / *UNION*" s={s} at={90.7} times={[90.7, 0, 91.2]} y={560} size={120} />
        </div>
      </>
    );
  } },
];

// Captions: start (s) and text; *…* is sky blue. Starts are the phrase starts in audio/line-times.json.
export const CAPS: [number, string][] = [
  [0.0, "Exam lo *important point*"],
  [2.04, "*Union of India* ki,"],
  [3.56, "*Territory of India* ki teda enti?"],
  [6.1, "Answer *Article 1* lone undi."],
  [8.61, "Constitution lo *Part One*"],
  [10.37, "*The Union and its Territory*"],
  [12.32, "Andulo modati article — *Article 1*"],
  [15.03, "*Clause one:*"],
  [16.01, "“India, *that is Bharat*, shall be a Union of States.”"],
  [20.01, "Ante mana dheshaniki *rendu perlu* —"],
  [22.38, "*India, Bharat.*"],
  [23.87, "Rendu *official* ey."],
  [25.15, "*1948 draft* lo “that is Bharat” ledu."],
  [28.46, "*1949, September 18* na,"],
  [30.97, "Constituent Assembly ee line ni *pass* chesindi."],
  [33.67, "Bharat ni first pettalani *H. V. Kamath* garu pettina amendment,"],
  [37.34, "*38 ki 51* tho odipoyindi."],
  [39.71, "*Union of States* —"],
  [41.03, "*Federation* ani enduku raayaledu?"],
  [43.19, "*Ambedkar* garu cheppaaru —"],
  [44.57, "ee federation, states *agreement* chesukoni erpadindi kaadu."],
  [47.94, "Anduke, e state ki kuda *vidipoye hakku ledu*."],
  [50.92, "*Clause two:* states, vaati territories —"],
  [53.64, "*First Schedule* lo untaayi."],
  [55.13, "Ippudu *28 states, 8 union territories*."],
  [58.52, "*Clause three:* Territory of India lo *moodu* untaayi."],
  [61.62, "One — *states*. Two — *union territories*."],
  [64.99, "Three — India mundu mundu *acquire chese territories*."],
  [68.37, "Ikkade *exam point*:"],
  [69.85, "*Union of India* lo states matrame untaayi."],
  [72.69, "*Territory of India* lo"],
  [74.66, "states, union territories, *acquired territories* — anni untaayi."],
  [77.92, "Udaharanaki, French paalanalo unna *Puducherry*,"],
  [80.8, "*1962* lo legal ga India lo bhaagam ayyindi."],
  [84.16, "Short ga — Article 1 lo *moodu vishayalu*:"],
  [86.94, "*peru, Union, territory.*"],
  [89.2, "India, that is Bharat — *vidadheeyaleni Union*."],
  [92.56, "*Gurthupettukondi!*"],
];

const rich = (t: string) => t.split("*").map((part, i) => (i % 2 ? <O key={i}>{part}</O> : <React.Fragment key={i}>{part}</React.Fragment>));

const fr = (s: number) => Math.round(s * FPS);
export const SHOT_FRAMES = SHOTS.map((s) => ({ id: s.id, from: fr(s.t[0]), dur: fr(s.t[1]) - fr(s.t[0]) }));
export const FILM_FRAMES = fr(VO_SECONDS);

const ShotView: React.FC<{ shot: Shot; dur: number }> = ({ shot, dur }) => {
  const f = useCurrentFrame();
  const p = clamp01(f / Math.max(1, dur - 1));
  const s = shot.t[0] + f / FPS;
  return (
    <AbsoluteFill style={{ background: INK, opacity: clamp01(f / 4 + 0.25) }}>
      {shot.render(s, p)}
    </AbsoluteFill>
  );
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

export const Article1V2Film: React.FC = () => {
  const f = useCurrentFrame();
  const s = f / FPS;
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
