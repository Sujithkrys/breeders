// Polavaram map shots in the Cyclone Arnab film's style (the user's favourite): the real Earth from space, then the dark
// NASA satellite map of Andhra with the coast traced, glowing ribbons that draw on, Telugu + English place labels,
// a small header kicker and a Telugu title. Built from the cyclone kit (src/cyclone), rendered crisp (no watercolour).
import React, { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile } from "remotion";
import { Cam, Earth, GeoLines, llv, MapPlane, MapUnderlay, mx, mz, PaintScale, project, Ribbon, Stage, Stars, useRegion, V3 } from "../../../src/cyclone/kit";
import { Chip, ORANGE, PlaceLabel, SANS, TE, TeluguFont } from "../../../src/cyclone/ui";

type CamCfg = { pos: V3; target: V3; fov: number };
const POL = { lon: 81.65, lat: 17.25 };
const BLUE = "#5EC8FF";
// the real Godavari (Natural Earth), loaded once
let RIVERS: Record<string, [number, number][][]> | null = null;
function useRivers() {
  const [r, setR] = useState(RIVERS);
  const [h] = useState(() => (RIVERS ? null : delayRender("polavaram rivers")));
  useEffect(() => {
    if (RIVERS) return;
    fetch(staticFile("polavaram/geo/rivers.json")).then((x) => x.json()).then((j) => { RIVERS = j; setR(j); if (h !== null) continueRender(h); });
  }, [h]);
  return r;
}
const lerpCam = (a: CamCfg, b: CamCfg, u: number): CamCfg => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * u) as V3, target: a.target.map((v, i) => v + (b.target[i] - v) * u) as V3, fov: a.fov + (b.fov - a.fov) * u,
});
const ease = (u: number) => u * u * (3 - 2 * u);
// header like the cyclone film: a small kicker line and the Telugu title
const Header: React.FC<{ kicker: string; te: string; k?: number }> = ({ kicker, te, k = 1 }) => (
  <div style={{ position: "absolute", left: 56, right: 56, top: 120, opacity: k, transform: `translateY(${(1 - k) * 20}px)` }}>
    <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 24, letterSpacing: "0.14em", color: "rgba(255,255,255,0.72)" }}>— {kicker}</div>
    <div style={{ fontFamily: TE, fontWeight: 800, fontSize: 70, color: "#fff", lineHeight: 1.15, marginTop: 6, textShadow: "0 4px 22px rgba(0,0,0,0.7)" }}>{te}</div>
  </div>
);
const Pulse: React.FC<{ x: number; y: number; t: number; color?: string }> = ({ x, y, t, color = ORANGE }) => (
  <>{[0, 0.6].map((d) => { const p = ((t + d) % 1.2) / 1.2; return <div key={d} style={{ position: "absolute", left: x, top: y, width: 30 + p * 150, height: 30 + p * 150, borderRadius: "50%", border: `3px solid ${color}`, opacity: 1 - p, transform: "translate(-50%, -50%)" }} />; })}</>
);
const godavariOn = (rivers: Record<string, [number, number][][]>) => rivers.Godavari.filter((l) => l.length > 3).map((l) => l.filter(([lon]) => lon > 77.5));

// ---------- 1: from space, diving to the Godavari ----------
export const PolHook: React.FC<{ u: number; t: number }> = ({ u, t }) => {
  const d = ease(u);
  const cam: CamCfg = { pos: llv(8 + d * 7, 86.5 - d * 3.5, 1.9 - d * 0.55).toArray() as V3, target: llv(17.4, 81.8, 1).toArray() as V3, fov: 36 - d * 6 };
  const k = Math.min(1, u * 3);
  return (
    <AbsoluteFill style={{ background: "#02040a" }}>
      <TeluguFont />
      <PaintScale.Provider value={0}><Stage bg="#02040a"><Cam {...cam} /><Stars /><Earth t={t} cycLat={-60} cycLon={0} /></Stage></PaintScale.Provider>
      <div style={{ position: "absolute", left: 56, top: 120, opacity: k, transform: `translateY(${(1 - k) * 24}px)` }}>
        <Chip bg="#E8501F" style={{ fontWeight: 800, letterSpacing: "0.1em" }}>● POLAVARAM PROJECT</Chip>
        <div style={{ fontFamily: TE, fontWeight: 800, fontSize: 104, color: "#fff", lineHeight: 1.15, marginTop: 18, textShadow: "0 6px 30px rgba(0,0,0,0.7)" }}>పోలవరం డ్యామ్</div>
        <Chip style={{ marginTop: 10, fontSize: 28 }}>గోదావరి · Andhra Pradesh</Chip>
      </div>
    </AbsoluteFill>
  );
};

// the dark Andhra map with the Godavari ribbon; `draw` reveals the river, children add graphics
const MapBase: React.FC<{ cam: CamCfg; draw: number; extra?: React.ReactNode }> = ({ cam, draw, extra }) => {
  const region = useRegion(), rivers = useRivers();
  return (
    <PaintScale.Provider value={0}>
      <Stage bg="#03070d">
        <Cam {...cam} />
        <MapUnderlay /><MapPlane dim={0.95} />
        {region ? <><GeoLines lines={region.admin_1_states_provinces_lines} color="#ffffff" opacity={0.26} /><GeoLines lines={region.coastline} color="#bfe8ff" opacity={0.9} y={0.012} /></> : null}
        {rivers ? godavariOn(rivers).map((l, i) => <React.Fragment key={i}><Ribbon pts={l} w={0.15} color={BLUE} opacity={0.28} y={0.02} draw={draw} /><Ribbon pts={l} w={0.045} color="#BFEAFF" opacity={0.95} y={0.03} draw={draw} /></React.Fragment>) : null}
        {extra}
      </Stage>
    </PaintScale.Provider>
  );
};

// ---------- 2: the Godavari draws down to Polavaram, the camera closes in ----------
const MAP_A: CamCfg = { pos: [mx(81.4), 9.5, mz(13.2)], target: [mx(81.1), 0, mz(17.6)], fov: 46 };
const MAP_B: CamCfg = { pos: [mx(81.75), 3.6, mz(15.6)], target: [mx(81.65), 0, mz(17.35)], fov: 46 };
export const PolMap: React.FC<{ u: number; t: number }> = ({ u, t }) => {
  const cam = lerpCam(MAP_A, MAP_B, ease(u)), [px, py] = project(cam, [mx(POL.lon), 0.03, mz(POL.lat)]);
  const k = Math.min(1, Math.max(0, (u - 0.35) * 4));
  return (
    <AbsoluteFill style={{ background: "#03070d" }}>
      <TeluguFont />
      <MapBase cam={cam} draw={Math.min(1, 0.25 + u * 1.2)} />
      {k > 0 ? <><Pulse x={px} y={py} t={t} /><PlaceLabel x={px} y={py} te="పోలవరం" en="Polavaram · Eluru district" alert="orange" side="right" size={1.25} k={k} /></> : null}
      <Header kicker="GODAVARI RIVER · ANDHRA PRADESH" te="గోదావరి పై పోలవరం" k={Math.min(1, u * 4)} />
    </AbsoluteFill>
  );
};

// ---------- 23: the two canals draw out to Vijayawada and Visakhapatnam ----------
const RMC: [number, number][] = [[81.65, 17.25], [81.45, 17.12], [81.2, 16.95], [80.95, 16.72], [80.62, 16.55]];
const LMC: [number, number][] = [[81.65, 17.25], [81.95, 17.2], [82.3, 17.22], [82.65, 17.38], [82.95, 17.55], [83.22, 17.69]];
const MAP_C: CamCfg = { pos: [mx(81.95), 7.2, mz(13.4)], target: [mx(81.95), 0, mz(17.0)], fov: 48 };
export const PolCanals: React.FC<{ u: number; t: number }> = ({ u, t }) => {
  const cam = lerpCam(MAP_C, { ...MAP_C, pos: [mx(81.95), 6.6, mz(13.8)] }, u), d = Math.min(1, u * 1.5);
  const P = (lon: number, lat: number) => project(cam, [mx(lon), 0.03, mz(lat)]);
  const [px, py] = P(POL.lon, POL.lat), [vx, vy] = P(80.62, 16.51), [sx, sy] = P(83.22, 17.69);
  const kv = Math.min(1, Math.max(0, (d - 0.85) * 8));
  return (
    <AbsoluteFill style={{ background: "#03070d" }}>
      <TeluguFont />
      <MapBase cam={cam} draw={1} extra={<>
        <Ribbon pts={RMC} w={0.22} color={ORANGE} opacity={0.3} y={0.04} draw={d} /><Ribbon pts={RMC} w={0.06} color="#FFD2A8" opacity={1} y={0.05} draw={d} />
        <Ribbon pts={LMC} w={0.22} color={ORANGE} opacity={0.3} y={0.04} draw={d} /><Ribbon pts={LMC} w={0.06} color="#FFD2A8" opacity={1} y={0.05} draw={d} />
      </>} />
      <Pulse x={px} y={py} t={t} />
      <PlaceLabel x={px} y={py} te="పోలవరం" en="Polavaram" alert="orange" side="right" size={1.05} />
      <PlaceLabel x={vx} y={vy} te="విజయవాడ" en="Vijayawada · right canal" side="right" size={0.95} k={kv} />
      <PlaceLabel x={sx} y={sy} te="విశాఖపట్నం" en="Visakhapatnam · left canal" side="left" size={0.95} k={kv} />
      <Header kicker="RIGHT & LEFT MAIN CANALS" te="రెండు కాలువలు" k={Math.min(1, u * 4)} />
    </AbsoluteFill>
  );
};

// ---------- 24: the status over the map, as a header (no card) ----------
export const PolStatus: React.FC<{ u: number; t: number }> = ({ u, t }) => {
  const cam = lerpCam({ ...MAP_B, pos: [mx(81.75), 2.9, mz(16.0)] }, MAP_B, ease(u)), [px, py] = project(cam, [mx(POL.lon), 0.03, mz(POL.lat)]);
  return (
    <AbsoluteFill style={{ background: "#03070d" }}>
      <TeluguFont />
      <MapBase cam={cam} draw={1} />
      <Pulse x={px} y={py} t={t} />
      <PlaceLabel x={px} y={py} te="పోలవరం" en="Polavaram" alert="orange" side="right" size={1.25} />
      <Header kicker="PROJECT STATUS · OCT 2026" te="90% పని పూర్తి · టార్గెట్ 2027" k={Math.min(1, u * 4)} />
    </AbsoluteFill>
  );
};
