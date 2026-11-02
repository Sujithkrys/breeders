// CycloneFilm2: "Cyclone Arnab", the illustrated 3D Telugu explainer (v2). 22 shots on Bunty's narration (vo.ts):
// the real storm from space and on the real map, how a cyclone forms as one continuous illustrated 3D take (lab.tsx),
// and the places as dioramas (places.tsx). Every shot starts on its narration line; u = seconds into the shot.
import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { llv, PaintScale, project as project1, V3 as V31 } from "../cyclone/kit";
import { HOOK, MAP_ALERT, MAP_COAST, MAP_WIDE, MapScene, SpaceHook } from "../cyclone/scenes";
import { TeluguFont } from "../cyclone/ui";
import { LINES, VO_END } from "../cyclone/vo";
import { LabShot } from "./lab";
import { Chip, INK, LTitle, ORANGE, RED, SANS, Subtitle, TE } from "./overlay";
import { PlaceShot } from "./places";
import { ramp, rampOut } from "./stage";

const FPS = 30;
export const CYCLONE_FILM2 = { fps: FPS, width: 1080, height: 1920, seconds: Math.ceil(VO_END + 5) };
const LAB = [6, 7, 8, 9, 10, 11, 12];
const Pop: React.FC<{ k: number; children: React.ReactNode }> = ({ k, children }) => <div style={{ opacity: k, transform: `translateY(${(1 - k) * 24}px)` }}>{children}</div>;
const Warn: React.FC<{ te: string; en: string; top: number; k: number }> = ({ te, en, top, k }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", opacity: k, transform: `scale(${0.9 + 0.1 * k})` }}>
    <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "20px 30px", borderRadius: 28, background: "rgba(255,252,245,0.96)", boxShadow: "0 18px 50px rgba(0,0,0,0.3)" }}>
      <svg width={54} height={54} viewBox="0 0 48 48"><circle cx="24" cy="24" r="21" fill={RED} /><path d="M15 15 L33 33 M33 15 L15 33" stroke="#fff" strokeWidth="5" strokeLinecap="round" /></svg>
      <div><div style={{ fontFamily: TE, fontWeight: 700, fontSize: 40, color: INK }}>{te}</div><div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 20, letterSpacing: "0.08em", color: "rgba(22,24,29,0.55)" }}>{en}</div></div>
    </div>
  </div>
);
const Map: React.FC<React.ComponentProps<typeof MapScene>> = (p) => <PaintScale.Provider value={0}><MapScene {...p} /></PaintScale.Provider>;
const Space: React.FC<React.ComponentProps<typeof SpaceHook>> = (p) => <PaintScale.Provider value={0}><SpaceHook {...p} /></PaintScale.Provider>;
const T = (u: number, te: string, en: string) => <LTitle k={rampOut(u, 0.15, 0.75)} te={te} en={en} dark />;
const ease = (x: number) => ramp(x, 0, 1);

const shot = (i: number, u: number, len: number, s: number): React.ReactNode => {
  const k = Math.min(1, u / len);
  if (LAB.includes(i)) return <LabShot s={s} />;
  switch (i) {
    case 0: {
      const [sx, sy] = project1(HOOK, llv(15.6, 84.6, 1.012).toArray() as V31);
      return (<>
        <Space t={u} dive={0.12 * ease(k)} grow={0.6 + 0.4 * ramp(u, 0, 1.2)} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: ramp(u, 0.6, 1.1) }}><circle cx={sx} cy={sy} r={86 + Math.sin(u * 4) * 6} fill="none" stroke={RED} strokeWidth={4} /><circle cx={sx} cy={sy} r={110 + Math.sin(u * 4) * 8} fill="none" stroke={RED} strokeWidth={2} opacity={0.5} /></svg>
        <div style={{ position: "absolute", left: 60, right: 60, top: 130, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
          <Pop k={rampOut(u, 0.1, 0.6)}><Chip bg={RED} style={{ fontSize: 54, letterSpacing: "0.12em", padding: "18px 38px" }}><span style={{ width: 22, height: 22, borderRadius: 11, background: "#fff" }} />CYCLONE ARNAB</Chip></Pop>
          <Pop k={rampOut(u, 0.3, 0.9)}><div style={{ fontFamily: TE, fontWeight: 800, fontSize: 150, lineHeight: 1.15, whiteSpace: "nowrap", color: "#fff", textShadow: "0 8px 36px rgba(0,0,0,0.75)" }}>అర్నబ్ తుఫాను</div></Pop>
          <Pop k={rampOut(u, 0.8, 1.3)}><Chip style={{ fontSize: 50, padding: "16px 36px" }}>OCT 28 · <span style={{ fontFamily: TE, fontWeight: 700 }}>ఆంధ్ర తీరం వైపు</span></Chip></Pop>
        </div></>);
    }
    case 1: return (<><Space t={u + 3} dive={0.12 + 0.78 * ease(k)} />{T(u, "తుఫాను ఎలా పుడుతుంది?", "HOW IS A CYCLONE BORN?")}</>);
    case 2: return (<><Map t={u} cam={MAP_WIDE} draw={0} swirlGrow={0} red={0} orange={0} pulse labels={["Visakhapatnam", "Kakinada", "Machilipatnam"]} />{T(u, "అల్పపీడనం", "OCT 23 · LOW PRESSURE · BAY OF BENGAL")}</>);
    case 3: return (<><Map t={u} cam={MAP_WIDE} draw={0.6 * ramp(u, 0, len * 0.8)} swirlAt={Math.round(3 * ramp(u, 0, len * 0.8))} swirlGrow={0.25 + 0.6 * k} red={0} orange={0} labels={["Visakhapatnam", "Kakinada", "Machilipatnam"]} />{T(u, "తుఫానుగా మారింది", "OCT 26 · CYCLONIC STORM · ARNAB")}</>);
    case 4: return (<><Map t={u} cam={{ ...MAP_COAST, pos: [MAP_COAST.pos[0], MAP_COAST.pos[1] + 2 * (1 - ease(k)), MAP_COAST.pos[2] - 1.5 * (1 - ease(k))] }} draw={0.6 + 0.4 * ramp(u, 0, 2.5)} swirlAt={3 + Math.round(ramp(u, 0, 2.5))} red={ramp(u, 1.5, 3)} orange={0} labels={["Visakhapatnam", "Kakinada", "Amalapuram (Konaseema)", "Machilipatnam"]} />{T(u, "తీరం దాటే అవకాశం", "OCT 28 · MACHILIPATNAM – VISAKHAPATNAM")}</>);
    case 5: return (<><Map t={u} cam={MAP_ALERT} draw={1} swirlAt={4} swirlGrow={0.6} orange={ramp(u, 2.5, 3.5)} labels={["Srikakulam", "Vizianagaram", "Alluri (Paderu)", "Visakhapatnam", "Anakapalli", "Kakinada", "Amalapuram (Konaseema)", "Machilipatnam", "Bapatla"]} />
      <div style={{ position: "absolute", left: 60, top: 140, display: "flex", gap: 12, flexWrap: "wrap", width: 960 }}><Pop k={rampOut(u, 0.2, 0.7)}><Chip bg={RED}>RED ALERT · <span style={{ fontFamily: TE }}>విశాఖ – బాపట్ల</span></Chip></Pop><Pop k={rampOut(u, 2.6, 3.1)}><Chip bg={ORANGE}>ORANGE · <span style={{ fontFamily: TE }}>శ్రీకాకుళం, విజయనగరం, అల్లూరి</span></Chip></Pop></div></>);
    case 13: return (<><Map t={u} cam={MAP_WIDE} draw={0} swirlGrow={0} red={0} orange={0} sst={ramp(u, 0.3, 2.5)} labels={["Visakhapatnam", "Kakinada"]} />{T(u, "అక్టోబర్–నవంబర్ · వెచ్చని సముద్రం", "OCT–NOV · THE BAY IS AT ITS WARMEST")}</>);
    case 14: return (<><Space t={u + 8} dive={0.5} /><AbsoluteFill style={{ background: "rgba(10,12,30,0.5)" }} />
      <div style={{ position: "absolute", left: 90, right: 90, top: 560, padding: "54px 40px", borderRadius: 40, background: "rgba(255,252,245,0.97)", textAlign: "center", opacity: ramp(u, 0, 0.4), transform: `scale(${0.94 + 0.06 * rampOut(u, 0, 0.5)})` }}>
        <div style={{ display: "inline-flex", padding: "10px 22px", borderRadius: 999, background: INK, color: "#fff", fontFamily: SANS, fontWeight: 600, fontSize: 26, opacity: ramp(u, 0.6, 1) }}>NAMED ABOVE 62 KM/H</div>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 132, letterSpacing: "0.04em", color: INK, marginTop: 18 }}>ARNAB</div>
        <div style={{ fontFamily: TE, fontWeight: 700, fontSize: 72, color: ORANGE, opacity: ramp(u, 3.5, 4) }}>అర్నబ్ = సముద్రం</div>
        <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 30, color: "rgba(20,19,18,0.6)", marginTop: 14, opacity: ramp(u, 4, 4.5) }}>"ocean" in Bengali · name given by Bangladesh</div>
      </div></>);
    case 15: return <PlaceShot which="rk" u={u} len={len} title={{ te: "తీరం దాటేటప్పుడు 3 ప్రమాదాలు", en: "RK BEACH, VISAKHAPATNAM" }} />;
    case 16: return (<PlaceShot which="village" u={u} len={len} title={{ te: "అతి భారీ వర్షాలు", en: "KONASEEMA · KAKINADA · ANAKAPALLI · VISAKHA · ALLURI" }} />);
    case 17: return (<><Map t={u} cam={MAP_WIDE} draw={0} swirlGrow={0} red={0} orange={0} history={ramp(u, 0.3, 3)} labels={["Visakhapatnam", "Narasapuram"]} />{T(u, "మనకు గుర్తున్న తుఫానులు", "HUDHUD 2014 · MONTHA 2025")}</>);
    case 18: return (<PlaceShot which="harbour" u={u} len={len} title={{ te: "కాకినాడ హార్బర్", en: "FISHERMEN" }}><Warn te="సముద్రంలోకి వెళ్లొద్దు" en="DO NOT GO TO SEA" top={1180} k={rampOut(u, 0.3, 0.7)} /></PlaceShot>);
    case 19: return <PlaceShot which="home" u={u} len={len} title={{ te: "ముందే సిద్ధంగా ఉండండి", en: "KEEP THESE READY" }} />;
    case 20: return (<PlaceShot which="street" u={u} len={len} title={{ te: "వీటి దగ్గర నిలబడొద్దు", en: "STAY AWAY FROM" }} />);
    default: return (<><Space t={u + 20} calm dive={0.1 * (1 - k)} /><AbsoluteFill style={{ background: "rgba(8,10,24,0.55)" }} />
      <div style={{ position: "absolute", left: 50, right: 50, top: 130, textAlign: "center" }}>
        <Pop k={rampOut(u, 0.2, 0.8)}><div style={{ fontFamily: TE, fontWeight: 800, fontSize: 96, color: "#fff", textShadow: "0 6px 30px #000" }}>జాగ్రత్తగా ఉండండి</div></Pop>
        <Pop k={rampOut(u, 0.5, 1.0)}><div style={{ display: "flex", gap: 14, justifyContent: "center", marginTop: 18 }}><Chip>IMD</Chip><Chip>APSDMA</Chip></div></Pop>
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 440, opacity: ramp(u, 1.6, 2.2), transform: `translateY(${(1 - ramp(u, 1.6, 2.2)) * 30}px)` }}>
        <div style={{ borderRadius: 40, background: "rgba(255,252,245,0.97)", padding: "34px 36px 30px", boxShadow: "0 24px 70px rgba(0,0,0,0.45)" }}>
          <div style={{ fontFamily: TE, fontWeight: 800, fontSize: 52, color: INK, textAlign: "center" }}>అత్యవసర నంబర్లు</div>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 24, letterSpacing: "0.16em", color: RED, textAlign: "center", marginBottom: 20 }}>EMERGENCY NUMBERS</div>
          {([["112", "అత్యవసర సహాయం", "EMERGENCY", RED], ["1070", "విపత్తు నిర్వహణ (APSDMA)", "STATE DISASTER CONTROL", ORANGE], ["1800 425 0101", "టోల్ ఫ్రీ", "APSDMA TOLL FREE", "#2F5FF5"], ["1077", "జిల్లా కంట్రోల్ రూమ్", "DISTRICT CONTROL ROOM", "#16934A"], ["108", "అంబులెన్స్", "AMBULANCE", "#7A4AFF"]] as [string, string, string, string][]).map(([n, te, en, c], i) => (
            <div key={n} style={{ display: "flex", alignItems: "center", gap: 22, padding: "14px 0", borderTop: i ? "1.5px solid rgba(22,24,29,0.1)" : "none", opacity: ramp(u, 1.9 + i * 0.35, 2.4 + i * 0.35) }}>
              <div style={{ minWidth: 330, fontFamily: SANS, fontWeight: 800, fontSize: n.length > 5 ? 52 : 74, lineHeight: 1, letterSpacing: "-0.02em", color: c }}>{n}</div>
              <div><div style={{ fontFamily: TE, fontWeight: 700, fontSize: 34, lineHeight: 1.2, color: INK }}>{te}</div><div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 17, letterSpacing: "0.1em", color: "rgba(22,24,29,0.5)" }}>{en}</div></div>
            </div>))}
        </div>
      </div>
      <div style={{ position: "absolute", left: 50, right: 50, top: 1290, textAlign: "center", opacity: ramp(u, 5.6, 6.2), transform: `translateY(${(1 - ramp(u, 5.6, 6.2)) * 26}px)` }}>
        <div style={{ fontFamily: TE, fontWeight: 800, fontSize: 70, lineHeight: 1.25, color: "#fff", textShadow: "0 6px 30px rgba(0,0,0,0.8)" }}>మీ ఫ్యామిలీ అందరికీ<br />షేర్ చేయండి</div>
        <div style={{ fontFamily: TE, fontWeight: 700, fontSize: 56, marginTop: 16, color: ORANGE, textShadow: "0 4px 24px rgba(0,0,0,0.8)" }}>మీరు జాగ్రత్తగా ఉండండి</div>
      </div></>);
  }
};

export const CycloneFilm2: React.FC = () => {
  const frame = useCurrentFrame(), { fps } = useVideoConfig();
  const s = frame / fps;
  const starts = LINES.map((l, i) => (i === 0 ? 0 : l.at[0] - 0.15));
  let i = 0;
  for (let n = 0; n < starts.length; n++) if (s >= starts[n]) i = n;
  const from = starts[i], to = i + 1 < starts.length ? starts[i + 1] : CYCLONE_FILM2.seconds;
  const u = s - from;
  const cont = (a: number, b: number) => LAB.includes(a) && LAB.includes(b);           // the formation is one take: no dips inside it
  const dipIn = i === 0 || cont(i - 1, i) ? 0 : interpolate(u, [0, 0.12], [0.45, 0], { extrapolateRight: "clamp" });
  const dipOut = i + 1 < starts.length && !cont(i, i + 1) ? interpolate(s, [to - 0.08, to], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  const end = interpolate(s, [VO_END + 3.6, VO_END + 4.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <TeluguFont />
      <Audio src={staticFile("cyclone/vo/vo.wav")} />
      {shot(i, u, to - from, s)}
      <AbsoluteFill style={{ background: "#0B0B14", opacity: Math.max(dipIn, dipOut), pointerEvents: "none" }} />
      <Subtitle s={s} light={false} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 56, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: "0.14em", color: "rgba(255,255,255,0.82)", textShadow: "0 1px 8px rgba(0,0,0,0.7)", pointerEvents: "none" }}>kathavithu</div>
      <AbsoluteFill style={{ background: "#0B0B14", opacity: end }} />
    </AbsoluteFill>
  );
};
