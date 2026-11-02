// Cyclone Arnab look frames (Telugu page): 1 the hook from space, 2 Arnab's path over coastal Andhra, 3 the cutaway,
// 4 a city scene (ChatGPT still, animated). Frame i of the composition = look i.
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { CutawayLights, Flows, Sea, Vapour } from "./cutaway";
import { VolumeCyclone } from "./volume";
import { CITIES, RED_COAST, TRACK } from "./data";
import { Cam, Earth, GeoLines, GlobeSwirl, llv, MapPlane, MapSwirl, MapUnderlay, mx, mz, project, Ribbon, Stage, Stars, useRegion, V3 } from "./kit";
import { Chip, INK, ORANGE, PlaceLabel, RED, Rain, SANS, Subtitle, TE, TeluguFont } from "./ui";

export const CYCLONE_LOOKS = { fps: 30, width: 1080, height: 1920, frames: 4 };
const T = 3.0; // a moment a few seconds into each shot

// ---------- 1 · the hook from space ----------
const HOOK_CAM = { pos: llv(3.5, 89.5, 1.78).toArray() as V3, target: llv(16.5, 83.5, 1).toArray() as V3, fov: 38 };
const CYC = { lat: 15.6, lon: 84.6 };
const Hook: React.FC = () => {
  const [sx, sy] = project(HOOK_CAM, llv(CYC.lat, CYC.lon, 1.012).toArray() as V3);
  const [ax, ay] = project(HOOK_CAM, llv(16.4, 80.8, 1).toArray() as V3);
  const [bx, by] = project(HOOK_CAM, llv(13.5, 88.5, 1).toArray() as V3);
  return (
    <AbsoluteFill style={{ background: "#02040a" }}>
      <Stage>
        <Cam {...HOOK_CAM} />
        <Stars />
        <Earth t={T} cycLat={CYC.lat} cycLon={CYC.lon} />
        <GlobeSwirl t={T} lat={CYC.lat} lon={CYC.lon} size={0.13} />
      </Stage>
      <AbsoluteFill style={{ background: "radial-gradient(120% 70% at 50% 100%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.45) 100%)" }} />
      <PlaceLabel x={ax} y={ay} te="ఆంధ్రప్రదేశ్" en="ANDHRA PRADESH" side="left" size={0.9} />
      <div style={{ position: "absolute", left: bx, top: by, transform: "translate(-50%,-50%)", fontFamily: TE, fontWeight: 500, fontSize: 26, color: "rgba(200,225,255,0.85)", letterSpacing: "0.04em", textShadow: "0 2px 8px #000" }}>బంగాళాఖాతం</div>
      {/* the storm's tag */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><line x1={sx} y1={sy - 70} x2={sx + 40} y2={330} stroke={RED} strokeWidth={3} strokeDasharray="8 6" /><circle cx={sx} cy={sy} r={86} fill="none" stroke={RED} strokeWidth={3} opacity={0.85} /></svg>
      <div style={{ position: "absolute", left: 60, right: 60, top: 150, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        <Chip bg={RED} style={{ fontSize: 30, letterSpacing: "0.12em" }}><span style={{ width: 14, height: 14, borderRadius: 7, background: "#fff" }} />CYCLONE ARNAB</Chip>
        <div style={{ fontFamily: TE, fontWeight: 700, fontSize: 96, color: "#fff", textShadow: "0 6px 30px rgba(0,0,0,0.6)", lineHeight: 1.05 }}>అర్నబ్ తుఫాను</div>
        <Chip>OCT 28 · <span style={{ fontFamily: TE, fontWeight: 600 }}>ఆంధ్ర తీరం వైపు</span></Chip>
      </div>
      <Subtitle words="Arnab thuphanu mana Andhra theeram vaipu doosukosthondhi." spoken={5} keyWord="theeram" />
    </AbsoluteFill>
  );
};

// ---------- 2 · Arnab's path over coastal Andhra ----------
const MAP_LABELS: Record<string, { side: "left" | "right"; dy?: number }> = {
  Srikakulam: { side: "right" }, Vizianagaram: { side: "left", dy: -18 }, Visakhapatnam: { side: "right", dy: 8 }, Kakinada: { side: "right" },
  "Amalapuram (Konaseema)": { side: "right", dy: 26 }, Machilipatnam: { side: "left" }, Bapatla: { side: "left" },
};
const MAP_CAM = { pos: [mx(83.6), 6.6, mz(12.2)] as V3, target: [mx(82.2), 0, mz(16.9)] as V3, fov: 48 };
const PathMap: React.FC = () => {
  const region = useRegion();
  const coast = region?.coastline ?? [];
  const redCoast = coast.map((l) => l.filter(([lon, lat]) => lon >= RED_COAST.lonMin && lon <= RED_COAST.lonMax && lat >= RED_COAST.latMin && lat <= RED_COAST.latMax)).filter((l) => l.length > 3);
  const track = TRACK.map((p) => [p.lon, p.lat] as [number, number]);
  const P = (lon: number, lat: number, y = 0) => project(MAP_CAM, [mx(lon), y, mz(lat)]);
  const head = TRACK[4];
  return (
    <AbsoluteFill style={{ background: "#03070d" }}>
      <Stage bg="#03070d">
        <Cam {...MAP_CAM} />
        <MapUnderlay />
        <MapPlane />
        {region ? <>
          <GeoLines lines={region.admin_1_states_provinces_lines} color="#ffffff" opacity={0.28} />
          <GeoLines lines={region.admin_0_boundary_lines_land} color="#ffffff" opacity={0.5} />
          <GeoLines lines={coast} color="#bfe8ff" opacity={0.9} y={0.012} />
        </> : null}
        {redCoast.map((l, i) => <React.Fragment key={i}><Ribbon pts={l} w={0.36} color={RED} opacity={0.28} y={0.015} /><Ribbon pts={l} w={0.09} color="#ff6a5c" y={0.02} /></React.Fragment>)}
        <Ribbon pts={track} w={0.07} color="#ffffff" opacity={0.95} y={0.05} />
        {TRACK.map((p, i) => <mesh key={i} position={[mx(p.lon), 0.06, mz(p.lat)]}><sphereGeometry args={[i >= 3 ? 0.13 : 0.09, 20, 16]} /><meshBasicMaterial color={i >= 3 ? RED : "#ffffff"} toneMapped={false} /></mesh>)}
        <MapSwirl t={T} lat={head.lat} lon={head.lon} size={2.7} y={0.3} />
      </Stage>
      {TRACK.map((p, i) => { const [x, y] = P(p.lon, p.lat, 0.06); return (
        <div key={i} style={{ position: "absolute", left: x + 22, top: y - 14, fontFamily: SANS, fontWeight: 700, fontSize: 22, color: i >= 3 ? "#ffd2cc" : "#fff", textShadow: "0 2px 8px #000", whiteSpace: "nowrap" }}>
          {p.d} <span style={{ fontFamily: TE, fontWeight: 500, opacity: 0.85 }}>{p.te}</span>
        </div>); })}
      {CITIES.filter((c) => MAP_LABELS[c.en]).map((c) => { const [x, y] = P(c.lon, c.lat); const o = MAP_LABELS[c.en]; return <PlaceLabel key={c.en} x={x} y={y + (o.dy ?? 0)} te={c.te} en={c.en} alert={c.alert} side={o.side} size={(c.size ?? 1) * 0.78} />; })}
      <div style={{ position: "absolute", left: 50, right: 50, top: 120, display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ fontFamily: TE, fontWeight: 700, fontSize: 64, color: "#fff", textShadow: "0 4px 20px #000" }}>అర్నబ్ ప్రయాణం</div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <Chip><span style={{ width: 16, height: 16, borderRadius: 8, background: RED }} />RED ALERT</Chip>
          <Chip><span style={{ width: 16, height: 16, borderRadius: 8, background: ORANGE }} />ORANGE ALERT</Chip>
          <Chip style={{ fontSize: 22 }}>FORECAST TRACK · IMD</Chip>
        </div>
      </div>
      <Subtitle words="28na Machilipatnam, Visakhapatnam madhya theeram daate avakaasham undhi." spoken={7} keyWord="daate" />
    </AbsoluteFill>
  );
};

// ---------- 3 · the cutaway ----------
const CUT_CAM = { pos: [2.4, 6.0, 7.4] as V3, target: [0.5, 1.2, -1.6] as V3, fov: 52 };
const Cutaway: React.FC = () => {
  const L = (p: V3) => project(CUT_CAM, p);
  const tag = (p: V3, te: string, en: string, dx: number, dy: number, color = "#fff") => { const [x, y] = L(p); return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><line x1={x} y1={y} x2={x + dx} y2={y + dy} stroke={color} strokeWidth={2.5} /><circle cx={x} cy={y} r={7} fill={color} /></svg>
      <div style={{ position: "absolute", left: x + dx, top: y + dy, transform: `translate(${dx < 0 ? -100 : 0}%, -50%)`, padding: "10px 18px", borderRadius: 16, background: "rgba(8,12,20,0.72)", border: `1.5px solid ${color}`, textAlign: dx < 0 ? "right" : "left" }}>
        <div style={{ fontFamily: TE, fontWeight: 700, fontSize: 32, color: "#fff" }}>{te}</div>
        <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 19, color: "rgba(255,255,255,0.75)" }}>{en}</div>
      </div>
    </>); };
  return (
    <AbsoluteFill style={{ background: "#0b1622" }}>
      <Stage bg="#0b1622">
        <Cam {...CUT_CAM} />
        <CutawayLights />
        <Sea t={T} warm={1} />
        <VolumeCyclone t={T} flash={0.5} />
        <Flows t={T} />
        <Vapour t={T} />
      </Stage>
      {tag([0, 1.7, 0.02], "కన్ను", "Eye · calm, clear", -150, -60)}
      {tag([1.05, 2.9, 0.02], "గోడ", "Eyewall · strongest winds", 130, -140, "#FF6A4A")}
      {tag([3.8, 0.24, -1.4], "గాలి లోపలికి", "Air rushes in", 40, 120, ORANGE)}
      {tag([-3.6, 3.45, 0.02], "పైన బయటకు", "Air spreads out on top", -40, -150, "#5FC8FF")}
      {tag([2.2, 0.0, 2.2], "వెచ్చని సముద్రం 27°C+", "Warm sea = fuel", 0, 150, "#FFB347")}
      <div style={{ position: "absolute", left: 50, top: 120, fontFamily: TE, fontWeight: 700, fontSize: 60, color: "#fff", textShadow: "0 4px 20px #000" }}>తుఫాను లోపల</div>
      <Subtitle words="Thirige meghaala madhyalo prashaanthamaina kannu erpaduthundhi." spoken={4} keyWord="kannu" />
    </AbsoluteFill>
  );
};

// ---------- 4 · the city, a ChatGPT still animated with rain and wind ----------
const City: React.FC = () => (
  <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
    <Img src={staticFile("cyclone/img/vizag-rk-beach.png")} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", transform: "scale(1.08) translate(-1%, 1%)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,12,20,0.55) 0%, rgba(8,12,20,0) 30%, rgba(8,12,20,0) 62%, rgba(8,12,20,0.6) 100%)" }} />
    <Rain t={T} amount={1.2} />
    <div style={{ position: "absolute", left: 50, top: 120, display: "flex", flexDirection: "column", gap: 14 }}>
      <Chip bg={RED}><span style={{ width: 14, height: 14, borderRadius: 7, background: "#fff" }} />RED ALERT</Chip>
      <div style={{ fontFamily: TE, fontWeight: 700, fontSize: 84, color: "#fff", textShadow: "0 6px 30px rgba(0,0,0,0.7)", lineHeight: 1.05 }}>విశాఖపట్నం</div>
      <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 30, color: "rgba(255,255,255,0.85)", letterSpacing: "0.08em" }}>RK BEACH · VISAKHAPATNAM</div>
    </div>
    <Subtitle words="Theeram daatetappudu moodu pramaadhaalu: gaalulu, varshaalu, samudhram uppongadam." spoken={5} keyWord="uppongadam" />
  </AbsoluteFill>
);

export const CycloneLooks: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <TeluguFont />
      {f === 0 ? <Hook /> : f === 1 ? <PathMap /> : f === 2 ? <Cutaway /> : <City />}
    </AbsoluteFill>
  );
};
