// Map scenes in the cyclone/Polavaram style: the dark NASA map of Andhra with the coast, Vizag pinned, then the ore
// route from Bailadila drawn as a red ribbon down the ghats (the K-K line) with the distance; and the globe with
// the coal route from Australia for the ship line.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Cam, Earth, GeoLines, llv, MapPlane, MapUnderlay, mx, mz, PaintScale, project, Ribbon, Stage, Stars, useRegion, V3 } from "../../../src/cyclone/kit";
import { Chip, ORANGE, PlaceLabel, SANS, TE, TeluguFont } from "../../../src/cyclone/ui";
import * as THREE from "three";

type CamCfg = { pos: V3; target: V3; fov: number };
export const VIZAG = { lon: 83.22, lat: 17.63 }, PLANT = { lon: 83.16, lat: 17.62 };
// Kirandul (Bailadila) → Jagdalpur → Koraput → Araku → Kottavalasa → Vizag: the K-K line, 440 km of rail
const KK: [number, number][] = [[81.26, 18.63], [81.6, 18.9], [82.03, 19.07], [82.45, 18.95], [82.71, 18.81], [82.87, 18.33], [83.05, 18.1], [83.19, 17.98], [83.22, 17.75], [83.17, 17.63]];
const ease = (u: number) => u * u * (3 - 2 * u);
const lerp = (a: CamCfg, b: CamCfg, u: number): CamCfg => ({ pos: a.pos.map((v, i) => v + (b.pos[i] - v) * u) as V3, target: a.target.map((v, i) => v + (b.target[i] - v) * u) as V3, fov: a.fov + (b.fov - a.fov) * u });
const Pulse: React.FC<{ x: number; y: number; t: number; color?: string }> = ({ x, y, t, color = ORANGE }) => (
  <>{[0, 0.6].map((d) => { const p = ((t + d) % 1.2) / 1.2; return <div key={d} style={{ position: "absolute", left: x, top: y, width: 30 + p * 150, height: 30 + p * 150, borderRadius: "50%", border: `3px solid ${color}`, opacity: 1 - p, transform: "translate(-50%, -50%)" }} />; })}</>
);
const Header: React.FC<{ kicker: string; te: string; k?: number }> = ({ kicker, te, k = 1 }) => (
  <div style={{ position: "absolute", left: 56, right: 56, top: 120, opacity: k, transform: `translateY(${(1 - k) * 20}px)` }}>
    <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 24, letterSpacing: "0.14em", color: "rgba(255,255,255,0.72)" }}>— {kicker}</div>
    <div style={{ fontFamily: TE, fontWeight: 800, fontSize: 70, color: "#fff", lineHeight: 1.15, marginTop: 6, textShadow: "0 4px 22px rgba(0,0,0,0.7)" }}>{te}</div>
  </div>
);
const Base: React.FC<{ cam: CamCfg; extra?: React.ReactNode }> = ({ cam, extra }) => {
  const region = useRegion();
  return (
    <PaintScale.Provider value={0}>
      <Stage bg="#03070d">
        <Cam {...cam} />
        <MapUnderlay /><MapPlane dim={0.95} />
        {region ? <><GeoLines lines={region.admin_1_states_provinces_lines} color="#ffffff" opacity={0.26} /><GeoLines lines={region.coastline} color="#bfe8ff" opacity={0.9} y={0.012} /></> : null}
        {extra}
      </Stage>
    </PaintScale.Provider>
  );
};
// ---------- 1: the coast, Vizag and the plant pinned on the shore ----------
const A0: CamCfg = { pos: [mx(83.0), 7.5, mz(13.9)], target: [mx(82.8), 0, mz(17.4)], fov: 46 };
const A1: CamCfg = { pos: [mx(83.25), 2.6, mz(16.3)], target: [mx(83.18), 0, mz(17.6)], fov: 46 };
export const SteelMapIntro: React.FC<{ u: number; t: number; kicker?: string; te?: string; pin?: boolean }> = ({ u, t, kicker = "VISAKHAPATNAM · BAY OF BENGAL", te = "సముద్రం ఒడ్డున ఉక్కు కర్మాగారం", pin = true }) => {
  const cam = lerp(A0, A1, ease(u)), [px, py] = project(cam, [mx(PLANT.lon), 0.03, mz(PLANT.lat)]);
  const k = Math.min(1, Math.max(0, (u - 0.3) * 4));
  return (
    <AbsoluteFill style={{ background: "#03070d" }}>
      <TeluguFont />
      <Base cam={cam} extra={<mesh position={[mx(PLANT.lon), 0.03, mz(PLANT.lat)]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.06, 24]} /><meshBasicMaterial color={ORANGE} toneMapped={false} /></mesh>} />
      <Pulse x={px} y={py} t={t} />
      {pin ? <PlaceLabel x={px} y={py} te="విశాఖ స్టీల్ ప్లాంట్" en="Vizag Steel Plant" alert="orange" size={1.1} k={k} /> : null}
      <Header kicker={kicker} te={te} k={k} />
    </AbsoluteFill>
  );
};
// ---------- 2: the ore route: Bailadila (Chhattisgarh) down the ghats to the plant, 500 km ----------
const B0: CamCfg = { pos: [mx(82.0), 6.5, mz(15.2)], target: [mx(82.3), 0, mz(18.2)], fov: 46 };
export const SteelMapOre: React.FC<{ u: number; t: number }> = ({ u, t }) => {
  const cam = B0, draw = Math.min(1, u * 1.15);
  const [bx, by] = project(cam, [mx(KK[0][0]), 0.03, mz(KK[0][1])]), [vx, vy] = project(cam, [mx(PLANT.lon), 0.03, mz(PLANT.lat)]);
  const mid = KK[5], [mxp, myp] = project(cam, [mx(mid[0]), 0.03, mz(mid[1])]);
  return (
    <AbsoluteFill style={{ background: "#03070d" }}>
      <TeluguFont />
      <Base cam={cam} extra={<>
        <Ribbon pts={KK} w={0.12} color="#FF3B2F" opacity={0.35} y={0.02} draw={draw} />
        <Ribbon pts={KK} w={0.04} color="#FFB3AE" opacity={0.95} y={0.03} draw={draw} />
        <mesh position={[mx(KK[0][0]), 0.03, mz(KK[0][1])]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.07, 24]} /><meshBasicMaterial color="#FF3B2F" toneMapped={false} /></mesh>
        <mesh position={[mx(PLANT.lon), 0.03, mz(PLANT.lat)]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.06, 24]} /><meshBasicMaterial color={ORANGE} toneMapped={false} /></mesh>
      </>} />
      <Pulse x={bx} y={by} t={t} color="#FF3B2F" />
      <PlaceLabel x={bx} y={by} te="బైలాడిలా గనులు" en="Bailadila · Chhattisgarh" alert="red" side="right" size={1} />
      <PlaceLabel x={vx} y={vy} te="విశాఖ స్టీల్" en="Vizag Steel" alert="orange" side="right" size={1} />
      {draw > 0.5 ? <div style={{ position: "absolute", left: mxp - 330, top: myp + 40, fontFamily: SANS, fontWeight: 900, fontSize: 86, color: "#FF3B2F", textShadow: "0 6px 24px rgba(0,0,0,0.7)", opacity: Math.min(1, (draw - 0.5) * 4) }}>500 km</div> : null}
      <Header kicker="IRON ORE · BY RAIL" te="ఇనుప ఖనిజం 500 km దూరం నుంచి" />
    </AbsoluteFill>
  );
};
// ---------- 3: the globe: coal ships from Australia across the Indian Ocean to Vizag ----------
const arc = (a: { lat: number; lon: number }, b: { lat: number; lon: number }, n = 64, lift = 0.12) => { const A = llv(a.lat, a.lon), B = llv(b.lat, b.lon); const pts: THREE.Vector3[] = []; for (let i = 0; i <= n; i++) { const u = i / n, p = A.clone().lerp(B, u).normalize().multiplyScalar(1 + Math.sin(u * Math.PI) * lift); pts.push(p); } return pts; };
export const SteelGlobeCoal: React.FC<{ u: number; t: number }> = ({ u, t }) => {
  const AUS = { lat: -21.1, lon: 149.2 }, pts = arc(AUS, VIZAG), n = Math.max(2, Math.floor(pts.length * Math.min(1, u * 1.2)));
  const cam: CamCfg = { pos: llv(-4, 114, 3.45).toArray() as V3, target: llv(0, 112, 1).toArray() as V3, fov: 40 };
  const [ax, ay] = project(cam, llv(AUS.lat, AUS.lon, 1.02).toArray() as V3), [vx, vy] = project(cam, llv(VIZAG.lat, VIZAG.lon, 1.02).toArray() as V3);
  const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.slice(0, n)), 64, 0.006, 8, false);
  const ship = pts[n - 1];
  return (
    <AbsoluteFill style={{ background: "#02040a" }}>
      <TeluguFont />
      <PaintScale.Provider value={0}><Stage bg="#02040a"><Cam {...cam} /><Stars /><Earth t={t} cycLat={-60} cycLon={0} />
        <mesh geometry={geo}><meshBasicMaterial color="#FF8A1F" toneMapped={false} /></mesh>
        <mesh position={ship.toArray() as V3}><sphereGeometry args={[0.014, 12, 12]} /><meshBasicMaterial color="#fff" toneMapped={false} /></mesh>
      </Stage></PaintScale.Provider>
      <PlaceLabel x={Math.min(ax, 1030)} y={ay} te="ఆస్ట్రేలియా" en="Coking coal" alert="orange" side="left" size={1} />
      <PlaceLabel x={Math.max(vx, 50)} y={vy} te="విశాఖపట్నం" en="Vizag port" side="right" size={1} />
      <Header kicker="COAL · BY SHIP" te="బొగ్గు ఆస్ట్రేలియా నుంచి" />
    </AbsoluteFill>
  );
};
// ---------- 4: cost: the two routes together with the cost bars (the problem beat) ----------
export const SteelMapCost: React.FC<{ u: number; t: number }> = ({ u, t }) => {
  const cam: CamCfg = { pos: [mx(82.6), 8.5, mz(13.0)], target: [mx(82.6), 0, mz(17.6)], fov: 46 };
  const [vx, vy] = project(cam, [mx(PLANT.lon), 0.03, mz(PLANT.lat)]);
  // builds in steps with the line: the rail route (ore), the sea route (coal), then the cost bars
  const c01 = (x: number) => Math.min(1, Math.max(0, x)), dOre = c01((u - 0.16) / 0.2), dSea = c01((u - 0.44) / 0.14), k = c01((u - 0.62) / 0.14);
  const bar = (label: string, w: number, color: string, i: number) => (
    <div key={label} style={{ position: "absolute", left: 80, top: 1440 + i * 120, width: 920, opacity: k }}>
      <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 28, color: "rgba(255,255,255,0.8)", marginBottom: 8 }}>{label}</div>
      <div style={{ height: 36, width: `${w * k * 100}%`, background: color, borderRadius: 8, boxShadow: `0 0 24px ${color}66` }} />
    </div>
  );
  return (
    <AbsoluteFill style={{ background: "#03070d" }}>
      <TeluguFont />
      <Base cam={cam} extra={<>
        <Ribbon pts={KK} w={0.1} color="#FF3B2F" opacity={0.35} y={0.02} draw={dOre} />
        <Ribbon pts={KK} w={0.035} color="#FFB3AE" opacity={0.95} y={0.03} draw={dOre} />
        <Ribbon pts={[[88.5, 10.2], [86.0, 14.0], [83.4, 17.4]]} w={0.1} color="#FF8A1F" opacity={0.35} y={0.02} draw={dSea} />
        <Ribbon pts={[[88.5, 10.2], [86.0, 14.0], [83.4, 17.4]]} w={0.035} color="#FFD3A8" opacity={0.95} y={0.03} draw={dSea} />
        <mesh position={[mx(PLANT.lon), 0.03, mz(PLANT.lat)]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.07, 24]} /><meshBasicMaterial color={ORANGE} toneMapped={false} /></mesh>
      </>} />
      <Pulse x={vx} y={vy} t={t} />
      <PlaceLabel x={vx} y={vy} te="విశాఖ స్టీల్" en="no own mine" alert="red" side="left" size={1} />
      <Header kicker="THE PROBLEM" te="సొంత గని లేదు · ఖర్చు ఎక్కువ" />
      {bar("Own-mine plants · cost per tonne", 0.6, "#5EC8FF", 0)}
      {bar("Vizag Steel · +30%", 0.78, "#FF3B2F", 1)}
    </AbsoluteFill>
  );
};
