// Every shot of the Cyclone Arnab film as a scene component (t = seconds into the shot). Built only from our own 3D:
// the NASA Earth and map (real data), and modelled places: RK Beach, Kakinada harbour, a Konaseema village, a street,
// a home table. The film and the frames sheet both use these.
import React, { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import * as THREE from "three";
import { Block, Hill, House, Lamp, Palm, Pole, Rain3D, Railing, Sea as Ocean, Spray, StormSky, Trawler, Wire } from "./coast";
import { CutawayLights, Flow, Flows, Sea as WarmSea, Vapour } from "./cutaway";
import { CITIES, RED_COAST, TRACK } from "./data";
import { Cam, Earth, GeoLines, GlobeSwirl, llv, MapPlane, MapSwirl, MapUnderlay, mx, mz, project, Ribbon, Stage, Stars, useRegion, V3 } from "./kit";
import { Chip, ORANGE, PlaceLabel, RED, Rain, SANS, TE } from "./ui";
import { VolumeCyclone } from "./volume";

type CamCfg = { pos: V3; target: V3; fov: number };
const Title: React.FC<{ te: string; en?: string; top?: number }> = ({ te, en, top = 120 }) => (
  <div style={{ position: "absolute", left: 50, right: 50, top }}>
    <div style={{ fontFamily: TE, fontWeight: 700, fontSize: 64, color: "#fff", textShadow: "0 4px 22px rgba(0,0,0,0.75)", lineHeight: 1.1 }}>{te}</div>
    {en ? <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 26, color: "rgba(255,255,255,0.82)", letterSpacing: "0.08em", marginTop: 8, textShadow: "0 2px 10px #000" }}>{en}</div> : null}
  </div>
);
const Tag: React.FC<{ cam: CamCfg; p: V3; te: string; en: string; dx: number; dy: number; color?: string }> = ({ cam, p, te, en, dx, dy, color = "#fff" }) => {
  const [x, y] = project(cam, p);
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><line x1={x} y1={y} x2={x + dx} y2={y + dy} stroke={color} strokeWidth={2.5} /><circle cx={x} cy={y} r={7} fill={color} /></svg>
      <div style={{ position: "absolute", left: x + dx, top: y + dy, transform: `translate(${dx < 0 ? -100 : 0}%, -50%)`, padding: "10px 18px", borderRadius: 16, background: "rgba(8,12,20,0.74)", border: `1.5px solid ${color}`, textAlign: dx < 0 ? "right" : "left" }}>
        <div style={{ fontFamily: TE, fontWeight: 700, fontSize: 32, color: "#fff" }}>{te}</div>
        <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 19, color: "rgba(255,255,255,0.78)" }}>{en}</div>
      </div>
    </>
  );
};
const Warn: React.FC<{ te: string; en: string; top?: number; ok?: boolean }> = ({ te, en, top = 330, ok }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "20px 30px", borderRadius: 28, background: ok ? "rgba(255,255,255,0.94)" : "rgba(70,14,10,0.9)", boxShadow: "0 18px 50px rgba(0,0,0,0.35)" }}>
      <svg width={52} height={52} viewBox="0 0 48 48"><circle cx="24" cy="24" r="21" fill={ok ? "#1E9E5A" : "#E5432B"} />{ok ? <path d="M13 25 L21 33 L35 16" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M15 15 L33 33 M33 15 L15 33" stroke="#fff" strokeWidth="5" strokeLinecap="round" />}</svg>
      <div><div style={{ fontFamily: TE, fontWeight: 700, fontSize: 38, color: ok ? "#141312" : "#fff" }}>{te}</div><div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 22, color: ok ? "rgba(20,19,18,0.6)" : "rgba(255,233,226,0.8)" }}>{en}</div></div>
    </div>
  </div>
);
const Shade: React.FC<{ top?: number; bottom?: number }> = ({ top = 0.55, bottom = 0.6 }) => <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(5,7,12,${top}) 0%, rgba(5,7,12,0) 30%, rgba(5,7,12,0) 62%, rgba(5,7,12,${bottom}) 100%)` }} />;
const StormLights: React.FC<{ fog?: string; near?: number; far?: number; dim?: number }> = ({ fog = "#46505b", near = 25, far = 230, dim = 1 }) => (
  <>
    <hemisphereLight args={["#9fb0c0", "#1d2329", 0.75 * dim]} />
    <directionalLight position={[-30, 40, 20]} intensity={0.9 * dim} color="#c9d4de" />
    <fog attach="fog" args={[fog, near, far]} />
  </>
);

// ---------- space and maps ----------
const HOOK_CAM: CamCfg = { pos: llv(3.5, 89.5, 1.78).toArray() as V3, target: llv(16.5, 83.5, 1).toArray() as V3, fov: 38 };
export const SpaceHook: React.FC<{ t: number; dive?: number; grow?: number; calm?: boolean }> = ({ t, dive = 0, grow = 1, calm }) => {
  const cam: CamCfg = { pos: llv(3.5 + dive * 8, 89.5 - dive * 4, 1.78 - dive * 0.5).toArray() as V3, target: llv(16.5, 83.5, 1).toArray() as V3, fov: 38 - dive * 4 };
  return (
    <AbsoluteFill style={{ background: "#02040a" }}>
      <Stage paint={0.55}><Cam {...cam} /><Stars /><Earth t={t} cycLat={15.6} cycLon={84.6} />{calm ? null : <GlobeSwirl t={t} lat={15.6} lon={84.6} size={0.13} grow={grow} />}</Stage>
    </AbsoluteFill>
  );
};
export const HOOK = HOOK_CAM;
type MapOpts = { t: number; cam: CamCfg; draw?: number; swirlAt?: number; swirlGrow?: number; red?: number; orange?: number; labels?: string[]; sst?: number; history?: number; pulse?: boolean };
const SST: React.FC<{ k: number }> = ({ k }) => {
  const mat = useMemo(() => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
    fragmentShader: `uniform float k; varying vec2 vUv; float h(vec2 p){ return fract(sin(dot(p, vec2(12.9,78.2))) * 43758.5); }
    void main(){ vec2 q = vUv - vec2(0.55, 0.45); float d = length(q * vec2(1.0, 1.15)); float w = 0.5 + 0.25 * sin(vUv.x * 11.0 + vUv.y * 7.0) + 0.25 * (1.0 - d * 2.0);
      vec3 c = mix(vec3(1.0, 0.78, 0.25), vec3(0.95, 0.22, 0.1), clamp(w, 0.0, 1.0)); float a = smoothstep(0.5, 0.12, d) * (0.35 + 0.25 * w); gl_FragColor = vec4(c, a * k); }`,
    uniforms: { k: { value: 0 } } }), []);
  mat.uniforms.k.value = k;
  return <mesh rotation={[-Math.PI / 2, 0, 0]} position={[mx(86.5), 0.015, mz(14)]} material={mat}><planeGeometry args={[9, 10]} /></mesh>;
};
const HUDHUD: [number, number][] = [[92, 12.5], [89.5, 14.2], [87, 15.6], [85, 16.8], [83.3, 17.7]];
const MONTHA: [number, number][] = [[86.5, 12.6], [84.8, 14.0], [83.2, 15.2], [82.1, 16.0], [81.7, 16.43]];
export const MapScene: React.FC<MapOpts> = ({ t, cam, draw = 1, swirlAt = 4, swirlGrow = 1, red = 1, orange = 1, labels, sst = 0, history = 0, pulse }) => {
  const region = useRegion();
  const coast = region?.coastline ?? [];
  const redCoast = coast.map((l) => l.filter(([lon, lat]) => lon >= RED_COAST.lonMin && lon <= RED_COAST.lonMax && lat >= RED_COAST.latMin && lat <= RED_COAST.latMax)).filter((l) => l.length > 3);
  const track = TRACK.map((p) => [p.lon, p.lat] as [number, number]);
  const P = (lon: number, lat: number, y = 0) => project(cam, [mx(lon), y, mz(lat)]);
  const shown = Math.ceil(draw * (TRACK.length - 1)) + 1;
  const head = TRACK[Math.min(swirlAt, TRACK.length - 1)];
  const side: Record<string, "left" | "right"> = { Srikakulam: "right", Vizianagaram: "left", Visakhapatnam: "right", Kakinada: "right", "Amalapuram (Konaseema)": "right", Machilipatnam: "left", Bapatla: "left", Narasapuram: "left", Anakapalli: "left", "Alluri (Paderu)": "left", Vijayawada: "left" };
  return (
    <AbsoluteFill style={{ background: "#03070d" }}>
      <Stage bg="#03070d" paint={0.6}>
        <Cam {...cam} />
        <MapUnderlay /><MapPlane />
        {region ? <><GeoLines lines={region.admin_1_states_provinces_lines} color="#ffffff" opacity={0.28} /><GeoLines lines={region.admin_0_boundary_lines_land} color="#ffffff" opacity={0.5} /><GeoLines lines={coast} color="#bfe8ff" opacity={0.9} y={0.012} /></> : null}
        {red > 0 && redCoast.map((l, i) => <React.Fragment key={i}><Ribbon pts={l} w={0.36} color={RED} opacity={0.28 * red} y={0.015} /><Ribbon pts={l} w={0.09} color="#ff6a5c" opacity={red} y={0.02} /></React.Fragment>)}
        {sst > 0 ? <SST k={sst} /> : null}
        {history > 0 ? <><Ribbon pts={HUDHUD} w={0.08} color="#ffd36a" opacity={history} y={0.05} draw={history} /><Ribbon pts={MONTHA} w={0.08} color="#7fd4ff" opacity={history} y={0.05} draw={history} /></> : null}
        {draw > 0 ? <Ribbon pts={track} w={0.07} color="#ffffff" opacity={0.95} y={0.05} draw={draw} /> : null}
        {TRACK.slice(0, shown).map((p, i) => <mesh key={i} position={[mx(p.lon), 0.06, mz(p.lat)]}><sphereGeometry args={[i >= 3 ? 0.13 : 0.09, 20, 16]} /><meshBasicMaterial color={i >= 3 ? RED : "#ffffff"} toneMapped={false} /></mesh>)}
        {pulse ? <mesh position={[mx(TRACK[0].lon), 0.05, mz(TRACK[0].lat)]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.2 + (t % 1.2) * 0.9, 0.3 + (t % 1.2) * 0.9, 48]} /><meshBasicMaterial color="#ffffff" transparent opacity={1 - (t % 1.2) / 1.2} toneMapped={false} /></mesh> : null}
        {swirlGrow > 0 ? <MapSwirl t={t} lat={head.lat} lon={head.lon} size={2.7} grow={swirlGrow} y={0.3} /> : null}
      </Stage>
      {draw > 0 && TRACK.slice(0, shown).map((p, i) => { const [x, y] = P(p.lon, p.lat, 0.06); return (
        <div key={i} style={{ position: "absolute", left: x + 22, top: y - 14, fontFamily: SANS, fontWeight: 700, fontSize: 22, color: i >= 3 ? "#ffd2cc" : "#fff", textShadow: "0 2px 8px #000", whiteSpace: "nowrap" }}>{p.d} <span style={{ fontFamily: TE, fontWeight: 500, opacity: 0.85 }}>{p.te}</span></div>); })}
      {CITIES.filter((c) => (labels ?? []).includes(c.en)).map((c) => { const [x, y] = P(c.lon, c.lat); return <PlaceLabel key={c.en} x={x} y={y} te={c.te} en={c.en} alert={orange > 0 || c.alert === "red" ? c.alert : undefined} side={side[c.en] ?? "right"} size={(c.size ?? 1) * 0.78} />; })}
      {history > 0 ? (() => { const [hx, hy] = P(85.6, 16.4); const [m2x, m2y] = P(83.9, 14.4); return (<>
        <div style={{ position: "absolute", left: hx, top: hy, fontFamily: SANS, fontWeight: 700, fontSize: 30, color: "#ffd36a", textShadow: "0 2px 10px #000" }}>HUDHUD · 2014</div>
        <div style={{ position: "absolute", left: m2x, top: m2y, fontFamily: SANS, fontWeight: 700, fontSize: 30, color: "#7fd4ff", textShadow: "0 2px 10px #000" }}>MONTHA · 2025</div></>); })() : null}
    </AbsoluteFill>
  );
};
export const MAP_WIDE: CamCfg = { pos: [mx(85.6), 11, mz(8.5)], target: [mx(84.2), 0, mz(15.5)], fov: 48 };
export const MAP_COAST: CamCfg = { pos: [mx(83.6), 6.6, mz(12.2)], target: [mx(82.2), 0, mz(16.9)], fov: 48 };
export const MAP_ALERT: CamCfg = { pos: [mx(82.6), 4.6, mz(13.6)], target: [mx(82.3), 0, mz(17.4)], fov: 50 };

// ---------- formation ----------
const SunnySky: React.FC<{ t: number }> = ({ t }) => <StormSky t={t} top="#2f6fb5" horizon="#cfe1ee" />;
export const WarmSeaShot: React.FC<{ t: number; vapour?: number }> = ({ t, vapour = 0 }) => {
  const cam: CamCfg = { pos: [0, 2.4 + t * 0.05, 12], target: [0, 1.4, -20], fov: 50 };
  return (
    <AbsoluteFill>
      <Stage bg="#9ec3e0">
        <Cam {...cam} />
        <hemisphereLight args={["#ffffff", "#2a4a5a", 1.0]} /><directionalLight position={[-20, 30, -40]} intensity={2.2} color="#fff1d6" /><fog attach="fog" args={["#bcd3e3", 40, 260]} />
        <SunnySky t={t} />
        <Ocean t={t} amp={0.5} foam={0.25} deep="#0b4a63" sky="#9cc6e3" sun={[-0.3, 0.5, -1]} />
        {vapour > 0 ? <group position={[0, 0, -6]} scale={2.2}><Vapour t={t} amount={vapour * 2} /></group> : null}
        {vapour > 0 ? [-6, -2, 2, 6].map((x, i) => <Flow key={i} curve={new THREE.CatmullRomCurve3([new THREE.Vector3(x, 0.3, -8 - i), new THREE.Vector3(x + 0.4, 4, -8 - i), new THREE.Vector3(x, 8, -8 - i)])} color="#FF8A2A" t={t + i * 0.3} r={0.09} />) : null}
      </Stage>
    </AbsoluteFill>
  );
};
export const LowPressureShot: React.FC<{ t: number; spin?: number }> = ({ t, spin = 0 }) => {
  const cam: CamCfg = { pos: [0, 26, 14], target: [0, 0, -1], fov: 52 };
  const curves = useMemo(() => Array.from({ length: 8 }, (_, i) => {
    const a0 = (i / 8) * Math.PI * 2;
    return new THREE.CatmullRomCurve3(Array.from({ length: 24 }, (_, k) => { const u = k / 23, R = 16 - 13.5 * u, a = a0 + spin * 1.8 * u * u; return new THREE.Vector3(Math.cos(a) * R, 0.6, Math.sin(a) * R); }));
  }), [spin]);
  return (
    <AbsoluteFill>
      <Stage bg="#5e7c92">
        <Cam {...cam} />
        <hemisphereLight args={["#ffffff", "#2a4a5a", 1.0]} /><directionalLight position={[-20, 30, -10]} intensity={1.8} color="#fff1d6" />
        <Ocean t={t} amp={0.35} foam={0.05} deep="#0b4a63" sky="#88b3d3" />
        {curves.map((c, i) => <Flow key={i} curve={c} color="#FF8A2A" t={t + i * 0.13} r={0.16} speed={0.25} />)}
      </Stage>
      <div style={{ position: "absolute", left: 0, right: 0, top: 860, display: "flex", justifyContent: "center" }}>
        <div style={{ width: 150, height: 150, borderRadius: 75, background: "rgba(229,67,43,0.92)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: 96, color: "#fff", boxShadow: "0 0 0 14px rgba(229,67,43,0.25), 0 20px 50px rgba(0,0,0,0.4)" }}>L</div>
      </div>
    </AbsoluteFill>
  );
};
export const CloudsGrowShot: React.FC<{ t: number; grow?: number; topDown?: boolean }> = ({ t, grow = 0.6, topDown }) => {
  const cam: CamCfg = topDown ? { pos: [3.2, 12.5, 8.5], target: [0, 1.0, -0.6], fov: 46 } : { pos: [0, 2.2, 11], target: [0, 1.8, 0], fov: 50 };
  return (
    <AbsoluteFill style={{ background: "#0b1622" }}>
      <Stage bg="#0b1622">
        <Cam {...cam} />
        <CutawayLights />
        <WarmSea t={t} warm={topDown ? 0.3 : 1} />
        <VolumeCyclone t={t} grow={grow} cut={8} flash={topDown ? 0 : 0.35} />
      </Stage>
    </AbsoluteFill>
  );
};
export const CUT_CAM: CamCfg = { pos: [2.4, 6.0, 7.4], target: [0.5, 1.2, -1.6], fov: 52 };
export const CutawayShot: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: "#0b1622" }}>
    <Stage bg="#0b1622"><Cam {...CUT_CAM} /><CutawayLights /><WarmSea t={t} warm={1} /><VolumeCyclone t={t} flash={0.5} /><Flows t={t} /><Vapour t={t} /></Stage>
    <Tag cam={CUT_CAM} p={[0, 1.9, 0.02]} te="కన్ను" en="Eye · calm, clear" dx={-160} dy={-80} />
    <Tag cam={CUT_CAM} p={[1.05, 2.9, 0.02]} te="గోడ" en="Eyewall · strongest winds" dx={150} dy={-160} color="#FF6A4A" />
  </AbsoluteFill>
);

// ---------- RK Beach, Visakhapatnam ----------
export const RK_CAM: CamCfg = { pos: [1.8, 4.2, 14], target: [6.5, 2.0, -40], fov: 58 };
export const RKBeach: React.FC<{ t: number; cam?: CamCfg; flash?: number }> = ({ t, cam = RK_CAM, flash = 0 }) => (
  <AbsoluteFill>
    <Stage bg="#46505b">
      <Cam {...cam} />
      <StormLights dim={1.5} fog="#56616c" near={35} far={300} />
      <StormSky t={t} flash={flash} />
      <Ocean t={t} amp={1.6} foam={1} pos={[205, -0.4, -100]} />
      {/* road, footpath, sea wall */}
      <mesh position={[-2, 0, -110]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[12, 260]} /><meshStandardMaterial color="#1b1e22" roughness={0.18} metalness={0.25} /></mesh>
      {Array.from({ length: 24 }, (_, i) => <mesh key={i} position={[-2, 0.01, 10 - i * 10]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.18, 3]} /><meshStandardMaterial color="#e8e4da" roughness={0.4} /></mesh>)}
      <mesh position={[3.4, 0.12, -110]}><boxGeometry args={[3.2, 0.24, 260]} /><meshStandardMaterial color="#7a4f45" roughness={0.35} metalness={0.1} /></mesh>
      <mesh position={[5.4, -0.4, -110]}><boxGeometry args={[1, 1.8, 260]} /><meshStandardMaterial color="#9a958c" roughness={0.9} /></mesh>
      <Railing from={[4.9, 0.24, 14]} to={[4.9, 0.24, -230]} n={120} />
      {Array.from({ length: 14 }, (_, i) => <Lamp key={i} p={[3.6, 0.24, 6 - i * 18]} side={-1} />)}
      {Array.from({ length: 16 }, (_, i) => <Palm key={i} p={[-8.6, 0, 8 - i * 15]} h={8 + (i % 3)} lean={1.3} t={t} wind={1.3} seed={i + 1} />)}
      {Array.from({ length: 20 }, (_, i) => <Block key={i} p={[-17 - (i % 3) * 7, 0, 4 - i * 12]} s={[6, 14 + ((i * 7) % 5) * 6, 8]} color={i % 2 ? "#cfc8bd" : "#b9b4ab"} />)}
      <Hill p={[-30, -2, -255]} />
      <Spray t={t} at={[5.6, 0.8, -40]} along={110} />
      <Rain3D t={t} center={[0, 0, -10]} size={[40, 24, 60]} />
    </Stage>
  </AbsoluteFill>
);

// ---------- Kakinada fishing harbour ----------
export const HARBOUR_CAM: CamCfg = { pos: [-9, 4.2, 18], target: [4, 2, -30], fov: 54 };
export const Harbour: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <Stage bg="#4a545c">
      <Cam {...HARBOUR_CAM} />
      <StormLights fog="#56616c" near={24} far={190} dim={1.5} />
      <StormSky t={t} />
      <Ocean t={t} amp={0.45} foam={0.35} deep="#1e2c2a" sky="#5d6a70" />
      <mesh position={[-9, 0.7, -60]}><boxGeometry args={[8, 2, 160]} /><meshStandardMaterial color="#8d8a84" roughness={0.6} metalness={0.1} /></mesh>
      {Array.from({ length: 12 }, (_, i) => <mesh key={i} position={[-5.4, 1.95, 10 - i * 9]}><cylinderGeometry args={[0.28, 0.34, 0.5, 12]} /><meshStandardMaterial color="#2b2b2e" /></mesh>)}
      {Array.from({ length: 6 }, (_, i) => <Lamp key={i} p={[-11, 1.7, 8 - i * 22]} side={1} />)}
      {Array.from({ length: 18 }, (_, i) => <Trawler key={i} p={[0.5 + (i % 3) * 4.2, 0.2, 8 - Math.floor(i / 3) * 12 - (i % 3) * 1.5]} ry={Math.PI / 2 + (i % 2 ? 0.08 : -0.06)} t={t} seed={i + 2} s={0.82} />)}
      {[[-7, 1.7, 4], [-7.8, 1.7, -6], [-6.6, 1.7, -14]].map((p, i) => <group key={i} position={p as V3}><mesh position={[0, 0.8, 0]}><capsuleGeometry args={[0.32, 0.9, 4, 10]} /><meshStandardMaterial color="#f2c230" roughness={0.5} /></mesh><mesh position={[0, 1.7, 0]}><sphereGeometry args={[0.26, 12, 10]} /><meshStandardMaterial color="#f2c230" /></mesh></group>)}
      {Array.from({ length: 8 }, (_, i) => <Palm key={i} p={[-22 - (i % 2) * 4, 0, 10 - i * 18]} h={9} t={t} wind={1.1} seed={i + 40} />)}
      {Array.from({ length: 6 }, (_, i) => <Block key={i} p={[-30, 0, 4 - i * 24]} s={[10, 6 + (i % 3) * 3, 14]} color="#d8cfbf" />)}
      <Rain3D t={t} center={[-4, 0, -6]} size={[40, 24, 60]} />
    </Stage>
  </AbsoluteFill>
);

// ---------- a Konaseema village by a canal ----------
export const VILLAGE_CAM: CamCfg = { pos: [-2, 2.6, 16], target: [1, 2.6, -30], fov: 56 };
export const Village: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <Stage bg="#4c5650">
      <Cam {...VILLAGE_CAM} />
      <StormLights fog="#58625b" near={22} far={170} dim={1.5} />
      <StormSky t={t} top="#1e2523" horizon="#626b64" />
      <mesh position={[0, -0.02, -60]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[200, 200]} /><meshStandardMaterial color="#3d5a2e" roughness={0.95} /></mesh>
      <mesh position={[-1.5, 0.01, -60]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[4.5, 200]} /><meshStandardMaterial color="#3a3026" roughness={0.15} metalness={0.2} /></mesh>
      <Ocean t={t} amp={0.18} foam={0.15} size={200} pos={[106, -0.15, -60]} deep="#4a3b26" sky="#6b6455" />
      <mesh position={[18, 0.05, -60]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[14, 200]} /><meshStandardMaterial color="#4f7a3a" roughness={0.9} /></mesh>
      {Array.from({ length: 22 }, (_, i) => <Palm key={i} p={[i % 2 ? 4.5 + (i % 3) : -6 - (i % 4), 0, 10 - i * 7]} h={9 + (i % 4)} lean={1.4} t={t} wind={1.4} seed={i + 70} />)}
      <House p={[-11, 0, -8]} ry={0.4} /><House p={[-12, 0, -32]} ry={0.25} s={1.1} /><House p={[-10, 0, -58]} ry={0.5} />
      {[0, 1, 2, 3, 4].map((i) => <Pole key={i} p={[-4.2, 0, 4 - i * 22]} t={t} sway={1} />)}
      {[0, 1, 2, 3].map((i) => <Wire key={i} a={[-4.2, 8.75, 4 - i * 22]} b={[-4.2, 8.75, 4 - (i + 1) * 22]} t={t} swing={0.6} />)}
      <Rain3D t={t} center={[0, 0, -8]} size={[40, 24, 60]} n={4200} wind={0.6} />
    </Stage>
  </AbsoluteFill>
);

// ---------- a street in the storm: trees, a hoarding, a pole ----------
export const STREET_CAM: CamCfg = { pos: [0, 2.2, 14], target: [0, 4, -10], fov: 58 };
export const Street: React.FC<{ t: number }> = ({ t }) => {
  const sw = Math.sin(t * 2.4) * 0.12 + Math.sin(t * 5.3) * 0.05;
  return (
    <AbsoluteFill>
      <Stage bg="#3f4850">
        <Cam {...STREET_CAM} />
        <StormLights fog="#3f4850" near={15} far={90} dim={1.6} />
        <Lamp p={[-1.5, 0, -8]} side={1} />
        <StormSky t={t} flash={0.4} />
        <mesh position={[0, 0, -30]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[60, 100]} /><meshStandardMaterial color="#1c1f23" roughness={0.18} metalness={0.25} /></mesh>
        <group position={[-5, 0, -4]} rotation={[0, 0, sw * 1.4]}>
          <mesh position={[0, 3, 0]}><cylinderGeometry args={[0.35, 0.55, 6, 12]} /><meshStandardMaterial color="#4a3b2c" /></mesh>
          {[[0, 7, 0, 3.2], [1.8, 6.4, 0.6, 2.4], [-1.6, 6.2, -0.4, 2.5], [0.6, 8.6, -0.2, 2.2]].map(([x, y, z, r], i) => <mesh key={i} position={[x, y, z]}><icosahedronGeometry args={[r, 2]} /><meshStandardMaterial color={i % 2 ? "#2f5a2b" : "#3b6a33"} roughness={0.9} flatShading /></mesh>)}
        </group>
        <group position={[5, 0, -10]}>
          {[-2.4, 2.4].map((x) => <mesh key={x} position={[x, 4, 0]}><boxGeometry args={[0.3, 8, 0.3]} /><meshStandardMaterial color="#3a3d42" metalness={0.5} /></mesh>)}
          <group position={[0, 8.2, 0]} rotation={[sw * 1.8, 0, sw * 0.6]}><mesh><boxGeometry args={[7.6, 4, 0.25]} /><meshStandardMaterial color="#e8dcc6" emissive="#ffb35a" emissiveIntensity={0.15} /></mesh><mesh position={[0, 0, 0.14]}><boxGeometry args={[6.8, 3.2, 0.02]} /><meshStandardMaterial color="#c43c2c" /></mesh></group>
        </group>
        <Pole p={[1.5, 0, -16]} t={t} sway={3} />
        <Wire a={[1.5, 8.75, -16]} b={[-12, 8.2, -30]} t={t} swing={1.2} />
        <Rain3D t={t} center={[0, 0, -6]} size={[30, 20, 40]} n={3800} wind={0.7} />
      </Stage>
    </AbsoluteFill>
  );
};

// ---------- at home: what to keep ready ----------
export const HOME_CAM: CamCfg = { pos: [0, 2.6, 2.6], target: [0, 0.9, -0.2], fov: 50 };
export const HomeKit: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill>
    <Stage bg="#20180f">
      <Cam {...HOME_CAM} />
      <hemisphereLight args={["#ffe6c4", "#2a1e14", 0.6]} />
      <pointLight position={[1.6, 3.4, 1.4]} intensity={30} distance={10} color="#ffcf8a" />
      <mesh position={[0, 0.8, 0]}><boxGeometry args={[4.6, 0.12, 2.6]} /><meshStandardMaterial color="#7a4e2c" roughness={0.6} /></mesh>
      <mesh position={[0, 2.4, -1.6]}><boxGeometry args={[6, 3.4, 0.1]} /><meshStandardMaterial color="#d9c9ae" roughness={0.9} /></mesh>
      <mesh position={[0.8, 2.5, -1.54]}><boxGeometry args={[1.6, 1.2, 0.02]} /><meshStandardMaterial color="#1b2a38" emissive="#2b4660" emissiveIntensity={0.5 + 0.5 * Math.max(0, Math.sin(t * 7)) * 0.4} /></mesh>
      <group position={[-1.3, 0.9, 0.2]} rotation={[-Math.PI / 2, 0, 0.3]}><mesh><boxGeometry args={[0.42, 0.86, 0.05]} /><meshStandardMaterial color="#111" /></mesh><mesh position={[0, 0, 0.03]}><boxGeometry args={[0.36, 0.78, 0.01]} /><meshStandardMaterial color="#0d2d1a" emissive="#2ecc71" emissiveIntensity={0.6} /></mesh></group>
      {[0, 1, 2].map((i) => <group key={i} position={[-0.1 + i * 0.26, 1.13, -0.45]}><mesh><cylinderGeometry args={[0.1, 0.1, 0.5, 20]} /><meshStandardMaterial color="#8fd0ff" transparent opacity={0.55} roughness={0.05} metalness={0.1} /></mesh><mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.045, 0.06, 0.1, 12]} /><meshStandardMaterial color="#2f6fb0" /></mesh><mesh position={[0, -0.02, 0]}><cylinderGeometry args={[0.102, 0.102, 0.14, 20]} /><meshStandardMaterial color="#e8f2fb" /></mesh></group>)}
      <group position={[1.2, 0.98, 0.3]} rotation={[0, 0, Math.PI / 2]}><mesh><cylinderGeometry args={[0.1, 0.12, 0.7, 14]} /><meshStandardMaterial color="#2b2f35" metalness={0.5} /></mesh><mesh position={[0, 0.4, 0]}><cylinderGeometry args={[0.16, 0.12, 0.18, 14]} /><meshStandardMaterial color="#fff6d8" emissive="#ffe7a0" emissiveIntensity={2} /></mesh></group>
      <group position={[1.4, 1.0, -0.5]}><mesh><boxGeometry args={[0.6, 0.38, 0.4]} /><meshStandardMaterial color="#f4f1ea" /></mesh><mesh position={[0, 0, 0.21]}><boxGeometry args={[0.28, 0.08, 0.01]} /><meshBasicMaterial color="#d8321f" /></mesh><mesh position={[0, 0, 0.21]}><boxGeometry args={[0.08, 0.28, 0.01]} /><meshBasicMaterial color="#d8321f" /></mesh></group>
    </Stage>
    <Rain t={t} amount={0.25} />
  </AbsoluteFill>
);
export { Chip, ORANGE, RED, Title, Tag, Warn, Shade };
