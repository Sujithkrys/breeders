// CycloneFilm: "Cyclone Arnab" — a Telugu 3D explainer for the second page. 22 shots, one per narration line (vo.ts):
// the real storm from space and on a real map, how a cyclone forms in 3D, and our own 3D RK Beach, Konaseema,
// Kakinada harbour, home and street. Every shot starts on its narration line; u = seconds into the shot.
import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { llv, project, V3 } from "./kit";
import { CloudsGrowShot, CutawayShot, Harbour, HOOK, HomeKit, LowPressureShot, MAP_ALERT, MAP_COAST, MAP_WIDE, MapScene, RKBeach, RK_CAM, Shade, SpaceHook, Street, Title, Village, Warn, WarmSeaShot } from "./scenes";
import { Chip, ORANGE, RED, SANS, TE, TeluguFont } from "./ui";
import { CHUNKS, LINES, VO_END } from "./vo";

const FPS = 30;
export const CYCLONE_FILM = { fps: FPS, width: 1080, height: 1920, seconds: Math.ceil(VO_END + 2.2) };
const ease = Easing.bezier(0.65, 0, 0.35, 1), out = Easing.bezier(0.16, 1, 0.3, 1);
const r = (u: number, a: number, b: number, e = out) => interpolate(u, [a, b], [0, 1], { easing: e, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const Pop: React.FC<{ k: number; children: React.ReactNode }> = ({ k, children }) => <div style={{ opacity: k, transform: `translateY(${(1 - k) * 26}px)` }}>{children}</div>;

const shot = (i: number, u: number, len: number): React.ReactNode => {
  const k = Math.min(1, u / len);
  const flash = (Math.sin(u * 13) > 0.97 ? 1 : 0) * 0.5;
  switch (i) {
    case 0: {
      const [sx, sy] = project(HOOK, llv(15.6, 84.6, 1.012).toArray() as V3);
      return (<>
        <SpaceHook t={u} dive={0.12 * ease(k)} grow={0.6 + 0.4 * r(u, 0, 1.2)} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: r(u, 0.6, 1.1) }}><line x1={sx} y1={sy - 70} x2={sx + 40} y2={330} stroke={RED} strokeWidth={3} strokeDasharray="8 6" /><circle cx={sx} cy={sy} r={86 + Math.sin(u * 4) * 6} fill="none" stroke={RED} strokeWidth={3} opacity={0.85} /></svg>
        <div style={{ position: "absolute", left: 60, right: 60, top: 150, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
          <Pop k={r(u, 0.1, 0.6)}><Chip bg={RED} style={{ fontSize: 30, letterSpacing: "0.12em" }}><span style={{ width: 14, height: 14, borderRadius: 7, background: "#fff" }} />CYCLONE ARNAB</Chip></Pop>
          <Pop k={r(u, 0.3, 0.9)}><div style={{ fontFamily: TE, fontWeight: 700, fontSize: 96, color: "#fff", textShadow: "0 6px 30px rgba(0,0,0,0.6)" }}>అర్నబ్ తుఫాను</div></Pop>
          <Pop k={r(u, 0.8, 1.3)}><Chip>OCT 28 · <span style={{ fontFamily: TE, fontWeight: 600 }}>ఆంధ్ర తీరం వైపు</span></Chip></Pop>
        </div></>);
    }
    case 1: return (<><SpaceHook t={u + 3} dive={0.12 + 0.78 * ease(k)} /><Pop k={r(u, 0.4, 1)}><Title te="ఎలా పుడుతుంది?" en="HOW IS A CYCLONE BORN?" top={150} /></Pop></>);
    case 2: return (<><MapScene t={u} cam={MAP_WIDE} draw={0} swirlGrow={0} red={0} orange={0} pulse labels={["Visakhapatnam", "Kakinada", "Machilipatnam"]} /><Pop k={r(u, 0.2, 0.8)}><Title te="అల్పపీడనం" en="OCT 23 · LOW PRESSURE · BAY OF BENGAL" /></Pop></>);
    case 3: return (<><MapScene t={u} cam={MAP_WIDE} draw={0.6 * r(u, 0, len * 0.8, ease)} swirlAt={Math.round(3 * r(u, 0, len * 0.8, ease))} swirlGrow={0.25 + 0.6 * k} red={0} orange={0} labels={["Visakhapatnam", "Kakinada", "Machilipatnam"]} /><Pop k={r(u, 0.2, 0.8)}><Title te="తుఫానుగా మారింది" en="OCT 26 · CYCLONIC STORM · ARNAB" /></Pop></>);
    case 4: return (<><MapScene t={u} cam={{ ...MAP_COAST, pos: [MAP_COAST.pos[0], MAP_COAST.pos[1] + 2 * (1 - ease(k)), MAP_COAST.pos[2] - 1.5 * (1 - ease(k))] }} draw={0.6 + 0.4 * r(u, 0, 2.5, ease)} swirlAt={3 + Math.round(r(u, 0, 2.5))} red={r(u, 1.5, 3)} orange={0} labels={["Visakhapatnam", "Kakinada", "Amalapuram (Konaseema)", "Machilipatnam"]} /><Pop k={r(u, 0.2, 0.8)}><Title te="తీరం దాటే అవకాశం" en="MAY CROSS · MACHILIPATNAM – VISAKHAPATNAM" /></Pop></>);
    case 5: return (<><MapScene t={u} cam={MAP_ALERT} draw={1} swirlAt={4} swirlGrow={0.6} orange={r(u, 2.5, 3.5)} labels={["Srikakulam", "Vizianagaram", "Alluri (Paderu)", "Visakhapatnam", "Anakapalli", "Kakinada", "Amalapuram (Konaseema)", "Machilipatnam", "Bapatla"]} />
      <div style={{ position: "absolute", left: 50, top: 120, display: "flex", gap: 12, flexWrap: "wrap", width: 980 }}><Pop k={r(u, 0.2, 0.7)}><Chip bg={RED}>RED ALERT · విశాఖ – బాపట్ల</Chip></Pop><Pop k={r(u, 2.6, 3.1)}><Chip bg={ORANGE}>ORANGE · శ్రీకాకుళం, విజయనగరం, అల్లూరి</Chip></Pop></div></>);
    case 6: return (<><WarmSeaShot t={u} /><Pop k={r(u, 0.2, 0.8)}><Title te="వెచ్చని సముద్రం" en="WARM SEA · ABOVE 26°C" /></Pop>
      <div style={{ position: "absolute", right: 70, top: 420, width: 120, height: 520, borderRadius: 60, background: "rgba(255,255,255,0.85)", border: "4px solid #fff", display: "flex", alignItems: "flex-end", justifyContent: "center", padding: 14, boxSizing: "border-box", opacity: r(u, 0.5, 1) }}><div style={{ width: 70, height: `${78 * r(u, 0.8, 3, ease)}%`, borderRadius: 35, background: "linear-gradient(180deg,#ff8a1f,#e5432b)" }} /></div>
      <div style={{ position: "absolute", right: 210, top: 470, fontFamily: SANS, fontWeight: 800, fontSize: 110, color: "#fff", textShadow: "0 6px 26px rgba(0,0,0,0.45)", opacity: r(u, 2, 2.6) }}>{Math.round(20 + 7 * r(u, 0.8, 3, ease))}°C</div></>);
    case 7: return (<><WarmSeaShot t={u + 5} vapour={r(u, 0, 1.5)} /><Pop k={r(u, 0.2, 0.8)}><Title te="ఆవిరి పైకి లేస్తుంది" en="WARM, WET AIR RISES" /></Pop></>);
    case 8: return (<><LowPressureShot t={u} /><Pop k={r(u, 0.2, 0.8)}><Title te="అల్పపీడనం · గాలి లోపలికి" en="LOW PRESSURE · AIR RUSHES IN" /></Pop></>);
    case 9: return (<><LowPressureShot t={u + 4} spin={ease(Math.min(1, u / 2.5))} /><Pop k={r(u, 0.2, 0.8)}><Title te="భూమి తిరగడం వల్ల తిరుగుతుంది" en="EARTH'S SPIN TURNS IT · ANTICLOCKWISE" /></Pop></>);
    case 10: return (<><CloudsGrowShot t={u} grow={0.3 + 0.55 * ease(k)} /><Pop k={r(u, 0.2, 0.8)}><Title te="వేడే ఇంధనం" en="CLOUDS RELEASE HEAT · THE STORM'S FUEL" /></Pop></>);
    case 11: return (<><CloudsGrowShot t={u + 6} grow={1} topDown /><Pop k={r(u, 0.2, 0.8)}><Title te="కన్ను ఏర్పడుతుంది" en="THE EYE FORMS" /></Pop></>);
    case 12: return (<><CutawayShot t={u} /><Pop k={r(u, 0.2, 0.8)}><Title te="తుఫాను లోపల" en="INSIDE THE STORM" /></Pop></>);
    case 13: return (<><MapScene t={u} cam={MAP_WIDE} draw={0} swirlGrow={0} red={0} orange={0} sst={r(u, 0.3, 2.5)} labels={["Visakhapatnam", "Kakinada"]} /><Pop k={r(u, 0.2, 0.8)}><Title te="అక్టోబర్–నవంబర్ · వెచ్చని బంగాళాఖాతం" en="OCT–NOV · THE BAY IS AT ITS WARMEST" /></Pop></>);
    case 14: return (<><SpaceHook t={u + 8} dive={0.5} /><AbsoluteFill style={{ background: "rgba(3,5,10,0.45)" }} />
      <div style={{ position: "absolute", left: 90, right: 90, top: 560, padding: "50px 40px", borderRadius: 36, background: "rgba(255,255,255,0.95)", textAlign: "center", opacity: r(u, 0, 0.4), transform: `scale(${0.94 + 0.06 * r(u, 0, 0.5)})` }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 120, letterSpacing: "0.06em", color: "#141312" }}>ARNAB</div>
        <div style={{ fontFamily: TE, fontWeight: 700, fontSize: 70, color: ORANGE, opacity: r(u, 3.5, 4) }}>అర్నబ్ = సముద్రం</div>
        <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 30, color: "rgba(20,19,18,0.6)", marginTop: 14, opacity: r(u, 4, 4.5) }}>"ocean" in Bengali · name from Bangladesh</div>
        <div style={{ display: "inline-flex", marginTop: 22, padding: "10px 22px", borderRadius: 999, background: "#141312", color: "#fff", fontFamily: SANS, fontWeight: 600, fontSize: 26, opacity: r(u, 0.6, 1) }}>Named above 62 km/h</div>
      </div></>);
    case 15: return (<><RKBeach t={u} flash={flash} cam={{ ...RK_CAM, pos: [RK_CAM.pos[0], RK_CAM.pos[1], RK_CAM.pos[2] - 6 * ease(k)] }} /><Shade /><Pop k={r(u, 0.2, 0.8)}><Title te="విశాఖపట్నం · ఆర్కే బీచ్" en="RK BEACH · WIND · RAIN · SURGE" /></Pop>
      <div style={{ position: "absolute", left: 50, top: 290, display: "flex", gap: 12 }}><Pop k={r(u, 1.2, 1.6)}><Chip bg={RED}>గాలులు</Chip></Pop><Pop k={r(u, 2.2, 2.6)}><Chip bg={RED}>వర్షం</Chip></Pop><Pop k={r(u, 3.2, 3.6)}><Chip bg={RED}>సముద్రం ఉప్పొంగడం</Chip></Pop></div></>);
    case 16: return (<><Village t={u} /><Shade /><Pop k={r(u, 0.2, 0.8)}><Title te="కోనసీమ · కాకినాడ · విశాఖ" en="EXTREMELY HEAVY RAIN LIKELY" /></Pop></>);
    case 17: return (<><MapScene t={u} cam={MAP_WIDE} draw={0} swirlGrow={0} red={0} orange={0} history={r(u, 0.3, 3, ease)} labels={["Visakhapatnam", "Narasapuram"]} /><Pop k={r(u, 0.2, 0.8)}><Title te="మనకు గుర్తున్న తుఫానులు" en="WE REMEMBER · HUDHUD 2014 · MONTHA 2025" /></Pop></>);
    case 18: return (<><Harbour t={u} /><Shade /><Pop k={r(u, 0.2, 0.8)}><Title te="కాకినాడ హార్బర్" en="KAKINADA HARBOUR" /></Pop><Pop k={r(u, 0.4, 0.9)}><Warn te="సముద్రంలోకి వెళ్లొద్దు" en="Fishermen: do not go to sea" top={1090} /></Pop></>);
    case 19: return (<><HomeKit t={u} /><Shade top={0.3} bottom={0.5} /><Pop k={r(u, 0.2, 0.8)}><Title te="ముందే సిద్ధంగా ఉండండి" en="CHARGE · WATER · TORCH · MEDICINES" /></Pop></>);
    case 20: return (<><Street t={u} /><Shade /><Pop k={r(u, 0.3, 0.8)}><Warn te="వీటి దగ్గర నిలబడొద్దు" en="Stay away from trees, hoardings, poles" top={300} /></Pop></>);
    default: return (<><SpaceHook t={u + 20} calm dive={0.1 * (1 - k)} /><AbsoluteFill style={{ background: "rgba(3,5,10,0.35)" }} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 600, textAlign: "center" }}>
        <Pop k={r(u, 2.5, 3.1)}><div style={{ fontFamily: TE, fontWeight: 700, fontSize: 92, color: "#fff", textShadow: "0 6px 30px #000" }}>జాగ్రత్తగా ఉండండి</div></Pop>
        <Pop k={r(u, 0.3, 0.8)}><div style={{ display: "flex", gap: 14, justifyContent: "center", marginTop: 26 }}><Chip>IMD</Chip><Chip>APSDMA</Chip></div></Pop>
      </div></>);
  }
};

// one-line subtitle, the lift film's style: spoken words fill white, the key word orange
const Subtitle: React.FC<{ s: number }> = ({ s }) => {
  const c = CHUNKS.find((x) => s >= x.from - 0.05 && s < x.to);
  if (!c) return null;
  const k = r(s, c.from - 0.05, c.from + 0.12);
  const chars = c.words.reduce((a, b) => a + b.w.length + 1, 0), size = Math.min(54, Math.floor(940 / (chars * 0.5)));
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1370, height: 300, background: "linear-gradient(180deg, rgba(5,6,10,0) 0%, rgba(5,6,10,0.4) 45%, rgba(5,6,10,0.4) 60%, rgba(5,6,10,0) 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1490, display: "flex", justifyContent: "center", gap: size * 0.28, whiteSpace: "nowrap", fontFamily: SANS, fontWeight: 500, fontSize: size, letterSpacing: "-0.02em", textShadow: "0 2px 12px rgba(0,0,0,0.45)", opacity: k, transform: `translateY(${(1 - k) * 14}px)` }}>
        {c.words.map((w, i) => <span key={i} style={{ color: s >= w.at ? (w.key ? ORANGE : "#fff") : "rgba(255,255,255,0.42)" }}>{w.w}</span>)}
      </div>
    </>
  );
};

export const CycloneFilm: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = frame / fps;
  const starts = LINES.map((l, i) => (i === 0 ? 0 : l.at[0] - 0.15));
  let i = 0;
  for (let n = 0; n < starts.length; n++) if (s >= starts[n]) i = n;
  const from = starts[i], to = i + 1 < starts.length ? starts[i + 1] : CYCLONE_FILM.seconds;
  const u = s - from;
  const dip = Math.max(i === 0 ? 0 : interpolate(u, [0, 0.12], [0.45, 0], { extrapolateRight: "clamp" }), i + 1 < starts.length ? interpolate(s, [to - 0.08, to], [0, 0.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0);
  const end = interpolate(s, [VO_END + 0.8, VO_END + 2.0], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <TeluguFont />
      <Audio src={staticFile("cyclone/vo/vo.wav")} />
      {shot(i, u, to - from)}
      <AbsoluteFill style={{ background: "#0B0B0C", opacity: dip, pointerEvents: "none" }} />
      <Subtitle s={s} />
      <AbsoluteFill style={{ background: "#0B0B0C", opacity: end }} />
    </AbsoluteFill>
  );
};
