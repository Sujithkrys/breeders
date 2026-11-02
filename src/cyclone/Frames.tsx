// The Cyclone Arnab frames sheet: frame i = shot i of the film (22 shots, one per narration line), with its overlays and
// the subtitle that plays over it. Render: npx remotion render CycloneFrames <dir> --sequence --scale=0.4
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { llv, project, V3 } from "./kit";
import { CloudsGrowShot, CutawayShot, Harbour, HOOK, HomeKit, LowPressureShot, MAP_ALERT, MAP_COAST, MAP_WIDE, MapScene, RKBeach, Shade, SpaceHook, Street, Title, Village, Warn, WarmSeaShot } from "./scenes";
import { Chip, ORANGE, RED, SANS, Subtitle, TE, TeluguFont } from "./ui";

export const CYCLONE_FRAMES = { fps: 30, width: 1080, height: 1920, frames: 22 };
const SUBS: [string, string][] = [
  ["Arnab thuphanu mana Andhra theeram vaipu doosukosthondhi.", "theeram"],
  ["Asalu thuphanu ela puduthundhi? Mana oorlaku em jaragocchu?", "puduthundhi?"],
  ["October 23na Bangalakhathamlo alpapeedanam erpadindhi.", "alpapeedanam"],
  ["26 naatiki adhi thuphanuga maari, mana theeram vaipu kadhuluthondhi.", "thuphanuga"],
  ["28na Machilipatnam, Visakhapatnam madhya theeram daate avakaasham undhi.", "daate"],
  ["Visakha nunchi Bapatla varaku red alert.", "red"],
  ["Thuphanu modhalayyedhi vecchani samudhramlo.", "vecchani"],
  ["Samudhrapu neeru aaviri ai, vedi gaali paiki lesthundhi.", "paiki"],
  ["Chuttu unna gaali aa khaalini nimpadaaniki doosukosthundhi.", "khaalini"],
  ["Bhoomi thiruguthundatam valla, gaali gundranga thiruguthundhi.", "gundranga"],
  ["Aa vede thuphanuki indhanam.", "indhanam."],
  ["Thirige meghaala madhyalo prashaanthamaina kannu erpaduthundhi.", "kannu"],
  ["Kaani dhaani chuttu unde godalone athyantha balamaina gaalulu.", "godalone"],
  ["October, Novemberlo Bangalakhatham chaala vecchaga untundhi.", "vecchaga"],
  ["Gaali vegam gantaku 62 kilometerlu daatithene peru pedathaaru.", "peru"],
  ["Theeram daatetappudu moodu pramaadhaalu.", "pramaadhaalu."],
  ["Konaseema, Kakinada, Visakha jillallo athi bhaari varshaalu.", "athi"],
  ["2014lo Hudhud Visakhanu thaakindhi.", "Hudhud"],
  ["Mathsyakaarulu samudhramloki vellodhu.", "vellodhu."],
  ["Phone charge chesukondi. Thaaguneeru, torch, mandhulu.", "charge"],
  ["Chetlu, hoardinglu, current sthambhaala dhaggara nilabadodhu.", "nilabadodhu."],
  ["Vaathaavarana shaakha hecchharikalu follow avvandi.", "follow"],
];
const T = 3;
const shot = (i: number): React.ReactNode => {
  switch (i) {
    case 0: {
      const [sx, sy] = project(HOOK, llv(15.6, 84.6, 1.012).toArray() as V3);
      return (<>
        <SpaceHook t={T} />
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><line x1={sx} y1={sy - 70} x2={sx + 40} y2={330} stroke={RED} strokeWidth={3} strokeDasharray="8 6" /><circle cx={sx} cy={sy} r={86} fill="none" stroke={RED} strokeWidth={3} opacity={0.85} /></svg>
        <div style={{ position: "absolute", left: 60, right: 60, top: 150, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
          <Chip bg={RED} style={{ fontSize: 30, letterSpacing: "0.12em" }}><span style={{ width: 14, height: 14, borderRadius: 7, background: "#fff" }} />CYCLONE ARNAB</Chip>
          <div style={{ fontFamily: TE, fontWeight: 700, fontSize: 96, color: "#fff", textShadow: "0 6px 30px rgba(0,0,0,0.6)" }}>అర్నబ్ తుఫాను</div>
          <Chip>OCT 28 · <span style={{ fontFamily: TE, fontWeight: 600 }}>ఆంధ్ర తీరం వైపు</span></Chip>
        </div></>);
    }
    case 1: return (<><SpaceHook t={T} dive={0.85} /><Title te="ఎలా పుడుతుంది?" en="HOW IS A CYCLONE BORN?" top={150} /></>);
    case 2: return (<><MapScene t={T} cam={MAP_WIDE} draw={0} swirlGrow={0} red={0} pulse labels={["Visakhapatnam", "Kakinada", "Machilipatnam"]} orange={0} /><Title te="అల్పపీడనం" en="OCT 23 · LOW PRESSURE · BAY OF BENGAL" /></>);
    case 3: return (<><MapScene t={T} cam={MAP_WIDE} draw={0.6} swirlAt={3} swirlGrow={0.8} red={0} orange={0} labels={["Visakhapatnam", "Kakinada", "Machilipatnam"]} /><Title te="తుఫానుగా మారింది" en="OCT 26 · CYCLONIC STORM · ARNAB" /></>);
    case 4: return (<><MapScene t={T} cam={MAP_COAST} draw={1} swirlAt={4} red={0.6} orange={0} labels={["Visakhapatnam", "Kakinada", "Amalapuram (Konaseema)", "Machilipatnam"]} /><Title te="తీరం దాటే అవకాశం" en="MAY CROSS · MACHILIPATNAM – VISAKHAPATNAM" /></>);
    case 5: return (<><MapScene t={T} cam={MAP_ALERT} draw={1} swirlAt={4} swirlGrow={0.6} labels={["Srikakulam", "Vizianagaram", "Alluri (Paderu)", "Visakhapatnam", "Anakapalli", "Kakinada", "Amalapuram (Konaseema)", "Machilipatnam", "Bapatla"]} />
      <div style={{ position: "absolute", left: 50, top: 120, display: "flex", gap: 12, flexWrap: "wrap", width: 980 }}><Chip bg={RED}>RED ALERT · విశాఖ – బాపట్ల</Chip><Chip bg={ORANGE}>ORANGE · శ్రీకాకుళం, విజయనగరం, అల్లూరి</Chip></div></>);
    case 6: return (<><WarmSeaShot t={T} /><Title te="వెచ్చని సముద్రం" en="WARM SEA · ABOVE 26°C" />
      <div style={{ position: "absolute", right: 70, top: 420, width: 120, height: 520, borderRadius: 60, background: "rgba(255,255,255,0.85)", border: "4px solid #fff", display: "flex", alignItems: "flex-end", justifyContent: "center", padding: 14, boxSizing: "border-box" }}><div style={{ width: 70, height: "78%", borderRadius: 35, background: "linear-gradient(180deg,#ff8a1f,#e5432b)" }} /></div>
      <div style={{ position: "absolute", right: 210, top: 470, fontFamily: SANS, fontWeight: 800, fontSize: 110, color: "#fff", textShadow: "0 6px 26px rgba(0,0,0,0.45)" }}>27°C</div></>);
    case 7: return (<><WarmSeaShot t={T} vapour={1} /><Title te="ఆవిరి పైకి లేస్తుంది" en="WARM, WET AIR RISES" /></>);
    case 8: return (<><LowPressureShot t={T} /><Title te="అల్పపీడనం · గాలి లోపలికి" en="LOW PRESSURE · AIR RUSHES IN" /></>);
    case 9: return (<><LowPressureShot t={T} spin={1} /><Title te="భూమి తిరగడం వల్ల తిరుగుతుంది" en="EARTH'S SPIN TURNS IT · ANTICLOCKWISE" /></>);
    case 10: return (<><CloudsGrowShot t={T} grow={0.65} /><Title te="వేడే ఇంధనం" en="CLOUDS RELEASE HEAT · THE STORM'S FUEL" /></>);
    case 11: return (<><CloudsGrowShot t={T} grow={1} topDown /><Title te="కన్ను ఏర్పడుతుంది" en="THE EYE FORMS" /></>);
    case 12: return (<><CutawayShot t={T} /><Title te="తుఫాను లోపల" en="INSIDE THE STORM" /></>);
    case 13: return (<><MapScene t={T} cam={MAP_WIDE} draw={0} swirlGrow={0} red={0} orange={0} sst={1} labels={["Visakhapatnam", "Kakinada"]} /><Title te="అక్టోబర్–నవంబర్ · వెచ్చని బంగాళాఖాతం" en="OCT–NOV · THE BAY IS AT ITS WARMEST" /></>);
    case 14: return (<><SpaceHook t={T} dive={0.5} />
      <AbsoluteFill style={{ background: "rgba(3,5,10,0.45)" }} />
      <div style={{ position: "absolute", left: 90, right: 90, top: 560, padding: "50px 40px", borderRadius: 36, background: "rgba(255,255,255,0.95)", textAlign: "center" }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 120, letterSpacing: "0.06em", color: "#141312" }}>ARNAB</div>
        <div style={{ fontFamily: TE, fontWeight: 700, fontSize: 70, color: ORANGE }}>అర్నబ్ = సముద్రం</div>
        <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 30, color: "rgba(20,19,18,0.6)", marginTop: 14 }}>"ocean" in Bengali · name from Bangladesh</div>
        <div style={{ display: "inline-flex", marginTop: 22, padding: "10px 22px", borderRadius: 999, background: "#141312", color: "#fff", fontFamily: SANS, fontWeight: 600, fontSize: 26 }}>Named above 62 km/h</div>
      </div></>);
    case 15: return (<><RKBeach t={T} flash={0.3} /><Shade /><Title te="విశాఖపట్నం · ఆర్కే బీచ్" en="RK BEACH · WIND · RAIN · SURGE" />
      <div style={{ position: "absolute", left: 50, top: 290, display: "flex", gap: 12 }}><Chip bg={RED}>గాలులు</Chip><Chip bg={RED}>వర్షం</Chip><Chip bg={RED}>సముద్రం ఉప్పొంగడం</Chip></div></>);
    case 16: return (<><Village t={T} /><Shade /><Title te="కోనసీమ" en="KONASEEMA · EXTREMELY HEAVY RAIN" /></>);
    case 17: return (<><MapScene t={T} cam={MAP_WIDE} draw={0} swirlGrow={0} red={0} orange={0} history={1} labels={["Visakhapatnam", "Narasapuram"]} /><Title te="మనకు గుర్తున్న తుఫానులు" en="WE REMEMBER · HUDHUD 2014 · MONTHA 2025" /></>);
    case 18: return (<><Harbour t={T} /><Shade /><Title te="కాకినాడ హార్బర్" en="KAKINADA HARBOUR" /><Warn te="సముద్రంలోకి వెళ్లొద్దు" en="Fishermen: do not go to sea" top={1090} /></>);
    case 19: return (<><HomeKit t={T} /><Shade top={0.3} bottom={0.5} /><Title te="ముందే సిద్ధంగా ఉండండి" en="CHARGE · WATER · TORCH · MEDICINES" /></>);
    case 20: return (<><Street t={T} /><Shade /><Warn te="వీటి దగ్గర నిలబడొద్దు" en="Stay away from trees, hoardings, poles" top={300} /></>);
    default: return (<><SpaceHook t={T} calm /><AbsoluteFill style={{ background: "rgba(3,5,10,0.35)" }} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 600, textAlign: "center" }}>
        <div style={{ fontFamily: TE, fontWeight: 700, fontSize: 92, color: "#fff", textShadow: "0 6px 30px #000" }}>జాగ్రత్తగా ఉండండి</div>
        <div style={{ display: "flex", gap: 14, justifyContent: "center", marginTop: 26 }}><Chip>IMD</Chip><Chip>APSDMA</Chip></div>
      </div></>);
  }
};
export const CycloneFrames: React.FC = () => {
  const f = useCurrentFrame();
  const [words, key] = SUBS[f] ?? SUBS[0];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <TeluguFont />
      {shot(f)}
      <Subtitle words={words} keyWord={key} />
      <div style={{ position: "absolute", left: 30, bottom: 26, fontFamily: SANS, fontWeight: 700, fontSize: 30, color: "rgba(255,255,255,0.55)" }}>{String(f + 1).padStart(2, "0")}</div>
    </AbsoluteFill>
  );
};
