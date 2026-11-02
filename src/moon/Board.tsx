// "Chandrudu maayam aithe?" storyboard v2: what happens, day by day, if the Moon vanished — told through famous places
// of Telangana and Andhra in a premium isometric 3D city style. Every world runs past the frame edges into haze; night
// shots look across to a sky with the Moon at the top; wide shots and zooms alternate. Frame index = shot.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { TeluguFont } from "../cyclone/ui";
import { LTitle, SANS, TE } from "../cyclone2/overlay";
import { V3 } from "../cyclone2/stage";
import { Arrow3D } from "../cyclone2/lab";
import { Charminar, Earth } from "../earthhole3d/World";
import { B, BuddhaIsle, Car, City, CyberTowers, Fire, Hatchling, IsoCam, IsoStage, Lamp, Mangrove, Palm, PAL, Planetarium, Submarine, Tent, TideGauge, Trawler, Tree, Walker, Water } from "./kit";

// the film sets the clock each frame (setT) so traffic, fires and snow move; the boards leave it at 2 s
let t = 2;
export const setT = (v: number) => { t = v; };
export const clock = () => t;
export const Ground: React.FC<{ c?: string; land?: boolean }> = ({ c = PAL.grass2, land }) => land ? <B p={[0, -0.6, -149]} s={[600, 1.2, 300]} c={c} cast={false} /> : <B p={[0, -0.6, 0]} s={[600, 1.2, 600]} c={c} cast={false} />;   // land: stops at the shoreline (z = 1) so the sea shows
export const Hills: React.FC<{ z: number; n?: number; seed?: number; c?: [string, string] }> = ({ z, n = 9, seed = 1, c = ["#6E9E4E", "#5E8F45"] }) => (
  <>{Array.from({ length: n }, (_, i) => { const x = -120 + i * (240 / (n - 1)) + ((i * 37 + seed * 11) % 13), s = 10 + ((i * 7 + seed) % 6) * 3; return <mesh key={i} position={[x, -2, z - ((i * 17) % 20)]} scale={[s * 1.6, s * 0.7, s]} castShadow receiveShadow><icosahedronGeometry args={[1, 1]} /><meshLambertMaterial color={c[i % 2]} flatShading /></mesh>; })}</>
);

// ---------- worlds ----------
export const Hyderabad: React.FC<{ night: number; moonOnLake?: number }> = ({ night, moonOnLake = 0 }) => (
  <group>
    <Ground />
    <Water p={[0, 0, 0]} s={[38, 26]} level={0.02} c={night ? "#2E4E74" : PAL.water} />
    <BuddhaIsle p={[3, 0, 1]} night={night} />
    {/* Tank Bund along the far shore, with its lamps and traffic */}
    <B p={[0, 0.05, -14]} s={[60, 0.1, 2]} c={PAL.road} cast={false} />
    {Array.from({ length: 16 }, (_, i) => <Lamp key={i} p={[-22 + i * 2.9, 0.1, -12.8]} night={night} />)}
    {Array.from({ length: 10 }, (_, i) => <Car key={i} p={[-24 + ((i * 5.3 + t * 3) % 48), 0.1, -14 + (i % 2 ? 0.45 : -0.45)]} ry={i % 2 ? 0 : Math.PI} seed={i} kind={i % 3 ? "car" : i % 2 ? "bus" : "auto"} night={night} />)}
    <City nx={11} nz={6} seed={11} night={night} t={t} x0={-43} z0={-64} tall={0.3} focus={[0, -25]} near={20} />
    <City nx={3} nz={4} seed={12} night={night} t={t} x0={-45} z0={-10} tall={0.15} focus={[0, 0]} near={0} traffic={false} />
    <City nx={3} nz={4} seed={13} night={night} t={t} x0={28} z0={-10} tall={0.15} focus={[0, 0]} near={0} traffic={false} />
    <B p={[0, 0.08, 20]} s={[90, 0.1, 14]} c={PAL.grass} cast={false} />
    {Array.from({ length: 26 }, (_, i) => <Tree key={`lp${i}`} p={[-40 + ((i * 7.3) % 80), 0.1, 15 + ((i * 3.1) % 10)]} s={1.4} seed={i + 60} />)}
    {moonOnLake > 0 ? Array.from({ length: 9 }, (_, i) => <B key={i} p={[4 + i * 0.35, 0.05, 11 - i * 1.6]} s={[2.2 - i * 0.16, 0.01, 0.22]} c="#FFF6D8" emit={1.2 * moonOnLake} cast={false} />) : null}
    {[[-15, 10], [-12, 12], [15, 11], [17, 7], [-17, 5], [14, -9], [-14, -9]].map(([x, z], i) => <Tree key={i} p={[x, 0, z]} s={1.3} seed={i + 3} />)}
  </group>
);
export const OldCity: React.FC<{ night: number; snow?: boolean; crowd?: boolean }> = ({ night, snow, crowd }) => (
  <group>
    <Ground c={snow ? "#EEF2F5" : PAL.grass2} />
    <City nx={9} nz={9} seed={21} night={night} t={t} x0={-34.4} z0={-34.4} skipCells={(i, j) => i === 4 && j === 4} tall={0.04} focus={[0, 0]} near={16} ground={snow ? "#F4F6F8" : undefined} />
    <B p={[0, 0.06, 0]} s={[8.6, 0.12, 8.6]} c={snow ? "#FFFFFF" : "#D9C6A2"} cast={false} />
    <Charminar p={[0, 0.1, 0]} s={0.95} />
    {crowd ? Array.from({ length: 46 }, (_, i) => { const x = -4 + ((i * 2.71) % 8), z = -4 + ((i * 1.93) % 8); const inside = Math.abs(x) < 2.1 && Math.abs(z) < 2.1; return <Walker key={i} p={[x, 0.12, inside ? z + 4.2 * Math.sign(z || 1) : z]} seed={i} ry={i * 1.3} />; }) : null}
    {/* snow: thick caps on Charminar's roofs, ledges, arch tops and minaret domes, and drifts round its base */}
    {snow ? <group scale={0.95} position={[0, 0.1, 0]}>
      <B p={[0, 3.4, 0]} s={[3.3, 0.22, 3.3]} c="#FFFFFF" cast={false} />
      <B p={[0, 3.98, 0]} s={[2.7, 0.2, 2.7]} c="#FFFFFF" cast={false} />
      <B p={[0, 0.34, 0]} s={[3.8, 0.2, 3.8]} c="#FFFFFF" cast={false} />
      <B p={[0, 2.98, 0]} s={[3.1, 0.1, 3.1]} c="#F4F8FC" cast={false} />
      {[0, 1, 2, 3].map((k) => <group key={k} rotation={[0, (k * Math.PI) / 2, 0]}>
        <mesh position={[0, 2.5, 1.53]} scale={[1.1, 0.5, 0.4]}><sphereGeometry args={[0.75, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshLambertMaterial color="#FFFFFF" /></mesh>
        {Array.from({ length: 7 }, (_, n) => <mesh key={n} position={[-1.2 + n * 0.4, 3.2, 1.5]} scale={[1, 0.6, 1]}><sphereGeometry args={[0.14, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshLambertMaterial color="#FFFFFF" /></mesh>)}
      </group>)}
      {[[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]].map(([x, z]) => <group key={`${x}${z}`} position={[x, 0.24, z]}>
        <mesh position={[0, 5.1, 0]} scale={[1.1, 0.95, 1.1]}><sphereGeometry args={[0.29, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshLambertMaterial color="#FFFFFF" /></mesh>
        {[1.9, 3.0, 4.0].map((y) => <mesh key={y} position={[0, y + 0.04, 0]}><cylinderGeometry args={[0.45, 0.45, 0.12, 16]} /><meshLambertMaterial color="#FFFFFF" /></mesh>)}
        <mesh position={[0, 0.1, 0]} scale={[1, 0.4, 1]}><sphereGeometry args={[0.7, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshLambertMaterial color="#FFFFFF" /></mesh>
      </group>)}
      {Array.from({ length: 14 }, (_, i) => <mesh key={i} position={[Math.cos(i * 0.9) * 2.6, 0.06, Math.sin(i * 0.9) * 2.6]} scale={[1, 0.4, 1]}><sphereGeometry args={[0.5 + (i % 3) * 0.15, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshLambertMaterial color="#FFFFFF" /></mesh>)}
    </group> : null}
    {snow ? Array.from({ length: 900 }, (_, i) => { const fall = (i * 3.7 + 80 - t * (1.1 + (i % 4) * 0.25)) % 9; return <mesh key={i} position={[((i * 7.31) % 50) - 25 + Math.sin(t * 0.8 + i) * 0.5, ((fall % 9) + 9) % 9, ((i * 5.17) % 50) - 25]}><sphereGeometry args={[0.045 + (i % 3) * 0.018, 5, 4]} /><meshBasicMaterial color="#FFFFFF" fog={false} /></mesh>; }) : null}
  </group>
);
// RK Beach: land at z < 0, the sea runs to the horizon at z > 0
export const RKBeach: React.FC<{ tide: number; night?: number; turtles?: boolean; heat?: boolean }> = ({ tide, night = 0, turtles, heat }) => (
  <group>
    <Ground c={heat ? "#C9A86A" : PAL.grass2} land />
    <B p={[0, -0.25, 6]} s={[300, 0.5, 10]} r={[0.05, 0, 0]} c={heat ? "#E8C98A" : PAL.sand} cast={false} />
    <B p={[0, -0.03, 8.4]} s={[300, 0.02, 1.4]} c="#C9AE78" cast={false} />
    <Water p={[0, 0, 110]} s={[400, 200]} level={-0.45 + 0.4 * tide} c={night ? "#26446A" : heat ? "#7FB0C4" : PAL.water} />
    <B p={[0, 0.05, 0.4]} s={[300, 0.1, 1.8]} c={PAL.road} cast={false} />
    {Array.from({ length: 30 }, (_, i) => <Palm key={i} p={[-44 + i * 3, 0.1, 1.9]} s={0.9} seed={i} />)}
    {Array.from({ length: 24 }, (_, i) => <Lamp key={i} p={[-42 + i * 3.6, 0.1, -0.7]} night={night} />)}
    <Submarine p={[6, 0.05, 4.6]} ry={0.15} />
    <City nx={11} nz={5} seed={31} night={night} t={t} x0={-43} z0={-40.4} tall={0.3} focus={[0, -6]} near={18} />
    <Hills z={-60} seed={3} />
    {turtles ? Array.from({ length: 22 }, (_, i) => <Hatchling key={i} p={[-5 + (i % 8) * 1.3 + ((i * 7) % 3) * 0.2, 0.1, 7.5 - Math.floor(i / 8) * 1.6 - (i % 3) * 0.4 - ((t * (0.25 + (i % 4) * 0.05)) % 3)]} ry={Math.PI + 0.35 * Math.sin(i * 1.7)} />) : null}
  </group>
);
export const Kakinada: React.FC<{ level: number }> = ({ level }) => (
  <group>
    <Ground land />
    <B p={[0, -0.95, 60]} s={[400, 0.5, 120]} c="#9C8A6A" cast={false} />
    <Water p={[0, -0.6, 60]} s={[400, 120]} level={level} c={PAL.water} />
    <B p={[0, 0.0, -1.2]} s={[80, 0.6, 3]} c="#B8AD98" />
    {[-18, -10, -3, 4, 11, 18].map((x, i) => <group key={x}><B p={[x, 1.0, -4.5]} s={[5.5, 1.4, 3]} c={i % 2 ? "#D9C6A6" : "#C9D6E8"} /><B p={[x, 1.85, -4.5]} s={[5.9, 0.12, 3.4]} r={[0.12, 0, 0]} c={i % 2 ? "#B8613C" : "#5E636D"} /></group>)}
    {Array.from({ length: 24 }, (_, i) => <Trawler key={i} p={[-22 + (i % 12) * 3.8, -0.6 + Math.max(level, -0.5) + (level < -0.4 ? 0.05 : 0.25), 3 + Math.floor(i / 12) * 3.6 + (i % 2) * 0.8]} ry={1.5 + (i % 3) * 0.1} seed={i} tilt={level < -0.4 ? 0.18 * (i % 2 ? 1 : -1) : 0} />)}
    {Array.from({ length: 16 }, (_, i) => <Walker key={i} p={[-16 + i * 2.1, 0.3, -1.4 + (i % 2) * 0.6]} seed={i + 50} ry={i} s={1.4} />)}
    <City nx={11} nz={5} seed={41} night={0} t={t} x0={-43} z0={-49.4} tall={0.08} focus={[0, -12]} near={14} />
  </group>
);
export const Coringa: React.FC<{ level: number; dead?: number }> = ({ level, dead = 0 }) => (
  <group>
    <B p={[0, -0.9, 0]} s={[600, 0.6, 600]} c="#8C7A5A" cast={false} />
    <Water p={[0, -0.6, 0]} s={[600, 600]} level={level} c="#6E9A8A" />
    {Array.from({ length: 30 }, (_, i) => <B key={`ch${i}`} p={[-40 + i * 2.8, -0.56, Math.sin(i * 0.45) * 6]} s={[3.2, 0.02, 2.2]} r={[0, Math.cos(i * 0.45) * 0.5, 0]} c="#7FA9A0" cast={false} />)}
    {Array.from({ length: 360 }, (_, i) => { const x = ((i * 7.31) % 100) - 50, z = ((i * 11.7) % 90) - 45; if (Math.abs(z - Math.sin((x + 40) / 2.8 * 0.45) * 6) < 2.5 || (Math.abs(x + z * 0.4) < 1.6 && z < 10)) return null; return <Mangrove key={i} p={[x, -0.6, z]} s={1 + (i % 3) * 0.3} seed={i} dead={dead} />; })}
    {Array.from({ length: 30 }, (_, i) => <B key={i} p={[-8 + i * 0.64, 0.2, -32 + i * 1.4]} s={[1.2, 0.08, 1.4]} r={[0, -0.4, 0]} c="#9A6A42" />)}
    {Array.from({ length: 14 }, (_, i) => <mesh key={`b${i}`} position={[-12 + i * 2.2, 3 + (i % 3) * 0.6, -8 + (i % 4) * 2.4]} scale={[0.3, 0.08, 0.14]}><sphereGeometry args={[1, 8, 6]} /><meshLambertMaterial color="#F2EEE4" /></mesh>)}
    {Array.from({ length: 30 }, (_, i) => <B key={`cr${i}`} p={[-6 + ((i * 3.3) % 14), -0.55, -2 + ((i * 2.1) % 8)]} s={[0.18, 0.06, 0.12]} c="#C2391E" cast={false} />)}
  </group>
);
export const Araku: React.FC = () => (
  <group>
    <Ground c="#3E5A36" />
    <Hills z={-40} n={11} seed={5} c={["#2E4A2C", "#36552F"]} />
    <Hills z={-80} n={9} seed={8} c={["#283F28", "#2E4A2C"]} />
    {Array.from({ length: 12 }, (_, r) => Array.from({ length: 30 }, (_, i) => <mesh key={`${r}-${i}`} position={[-30 + i * 2, 0.3, -14 - r * 1.6]} castShadow><icosahedronGeometry args={[0.45, 0]} /><meshLambertMaterial color={r % 2 ? "#3F6A3A" : "#4A7A42"} flatShading /></mesh>))}
    <Tent p={[-3, 0, 2]} c="#E6A532" ry={0.3} /><Tent p={[2.5, 0, 0.5]} c="#2F6FD6" ry={-0.4} /><Tent p={[6, 0, 3]} c="#E5432B" ry={0.1} />
    <Fire p={[1, 0, 4.5]} t={t} />
    {[[-0.6, 5.6], [2.4, 5.8], [1.1, 6.4], [-0.2, 3.4]].map(([x, z], i) => <Walker key={i} p={[x, 0, z]} seed={i + 20} ry={Math.atan2(1 - x, 4.5 - z)} s={1.3} />)}
    {Array.from({ length: 8 }, (_, i) => <Tree key={i} p={[-12 + i * 3.4, 0, 8 + (i % 2) * 2]} s={1.4} seed={i + 30} c="#2F4A2C" />)}
  </group>
);
export const HitechCity: React.FC<{ night: number }> = ({ night }) => (
  <group>
    <Ground />
    <CyberTowers p={[0, 0, -2]} night={night} />
    <City nx={11} nz={9} seed={61} night={night} t={t} x0={-43} z0={-38} tall={0.55} focus={[0, -6]} near={18} skipCells={(i, j) => i >= 4 && i <= 6 && j >= 3 && j <= 5} />
  </group>
);
export const Naubat: React.FC = () => (
  <group>
    <Ground />
    <mesh position={[0, -2, 0]} scale={[16, 4.2, 14]} castShadow receiveShadow><icosahedronGeometry args={[1, 1]} /><meshLambertMaterial color="#8C8579" flatShading /></mesh>
    <Planetarium p={[0, 2.1, 0]} />
    <City nx={11} nz={11} seed={71} night={0} t={t} x0={-43} z0={-43} tall={0.2} focus={[0, 0]} near={20} skipCells={(i, j) => i >= 4 && i <= 6 && j >= 4 && j <= 6} />
  </group>
);

// ---------- shots ----------
type Shot = { bg: string; night: number; cam: { target: V3; dist?: number; az?: number; el?: number; fov?: number }; world: React.ReactNode; over: React.ReactNode; moon?: boolean; stars?: number; milky?: boolean; fog?: [number, number]; sky?: [string, string, string]; tint?: string };
const NIGHT_SKY: [string, string, string] = ["#0B1030", "#2A3A6A", "#1A2550"];
const DARK_SKY: [string, string, string] = ["#03050F", "#141C3A", "#0B1026"];
const DAY_SKY: [string, string, string] = ["#5C9BE0", "#F2D8B0", "#9DB0A0"];
const Day: React.FC<{ n: string }> = ({ n }) => (
  <div style={{ position: "absolute", left: 64, top: 64, padding: "10px 22px", borderRadius: 999, background: "rgba(255,90,31,0.95)", color: "#fff", fontFamily: SANS, fontWeight: 800, fontSize: 30, letterSpacing: "0.08em" }}>{n}</div>
);
const T = (te: string, en: string) => <LTitle te={te} en={en} k={1} dark top={140} />;
const Note: React.FC<{ te: string; en: string; top?: number }> = ({ te, en, top = 1400 }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center" }}>
    <div style={{ padding: "18px 30px", borderRadius: 24, background: "rgba(255,252,245,0.95)", boxShadow: "0 14px 40px rgba(0,0,0,0.25)", textAlign: "center", maxWidth: 940 }}>
      <div style={{ fontFamily: TE, fontWeight: 700, fontSize: 38, color: "#16181D" }}>{te}</div>
      <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 19, letterSpacing: "0.1em", color: "rgba(22,24,29,0.55)", marginTop: 4 }}>{en}</div>
    </div>
  </div>
);
const SKYLINE = { target: [1, 1, -6] as V3, dist: 50, az: 0.12, el: 0.27, fov: 40 };
const SHOTS: Shot[] = [
  { bg: "#1E2A55", night: 1, moon: true, stars: 0.4, fog: [70, 230], sky: NIGHT_SKY, cam: SKYLINE, world: <Hyderabad night={1} moonOnLake={1} />,
    over: <>{T("చంద్రుడు మాయమైతే?", "WHAT IF THE MOON DISAPPEARED TONIGHT?")}<Note te="హుస్సేన్ సాగర్, హైదరాబాద్" en="HUSSAIN SAGAR · HYDERABAD" /></> },
  { bg: "#1E2A55", night: 1, moon: true, stars: 0.3, fog: [40, 160], sky: NIGHT_SKY, cam: { target: [3, 2.4, 1], dist: 8, az: 0.4, el: 0.1, fov: 34 }, world: <Hyderabad night={1} moonOnLake={1} />,
    over: <>{T("వెన్నెల్లో బుద్ధ విగ్రహం", "THE BUDDHA STATUE IN MOONLIGHT")}</> },
  { bg: "#0B1026", night: 1, stars: 1, fog: [70, 230], sky: DARK_SKY, cam: SKYLINE, world: <Hyderabad night={1} />,
    over: <><Day n="DAY 1 · NIGHT" />{T("రాత్రి చిమ్మచీకటి", "NIGHTS GET MUCH DARKER")}<Note te="వెన్నెల లేదు — నక్షత్రాలు ఎక్కువ కనిపిస్తాయి" en="NO MOONLIGHT · FAR MORE STARS" /></> },
  { bg: "#0A0F22", night: 1, stars: 1, milky: true, fog: [40, 180], sky: ["#02040C", "#101830", "#0A0F22"], cam: { target: [1, 2, 0], dist: 30, az: 0.1, el: 0.16, fov: 40 }, world: <Araku />,
    over: <><Day n="DAY 1 · NIGHT" />{T("అరకులో పాలపుంత", "ARAKU: THE MILKY WAY, BRIGHTER THAN EVER")}</> },
  { bg: "#0B1026", night: 1, stars: 0.8, fog: [40, 160], sky: DARK_SKY, cam: { target: [0, 3, 0], dist: 34, az: 0.35, el: 0.22, fov: 34 }, world: <OldCity night={1} crowd />,
    over: <><Day n="DAY 1 · NIGHT" />{T("చార్మినార్ దగ్గర వీధి దీపాలే దిక్కు", "AT CHARMINAR, ONLY STREETLIGHTS")}</> },
  { bg: "#0B1026", night: 1, stars: 0.6, fog: [50, 200], sky: DARK_SKY, cam: { target: [0, 5, -4], dist: 60, az: 0.4, el: 0.22, fov: 34 }, world: <HitechCity night={1} />,
    over: <><Day n="DAY 1 · NIGHT" />{T("హైటెక్ సిటీ వెలుగులు", "HITECH CITY: OUR LIGHTS STILL SHINE")}</> },
  { bg: "#CFE6F2", night: 0, fog: [90, 260], sky: DAY_SKY, cam: { target: [0, 2, 0], dist: 70, az: 0.35, el: 0.24, fov: 36 }, world: <RKBeach tide={0.2} />,
    over: <><Day n="DAY 1" />{T("అలలు తగ్గిపోతాయి", "THE TIDES SHRINK")}<Note te="RK బీచ్: పోటు దాదాపు మూడో వంతుకే" en="RK BEACH, VIZAG · TIDES ABOUT ⅓ AS BIG" /></> },
  { bg: "#CFE6F2", night: 0, fog: [40, 160], sky: DAY_SKY, cam: { target: [2, 1, 7], dist: 11, az: 0.7, el: 0.14, fov: 34 }, world: <><RKBeach tide={0.2} /><TideGauge p={[2, -0.6, 8]} h={3} /></>,
    over: <><Day n="DAY 1" />{T("ఇంతకు ముందు నీళ్ళు ఇక్కడి వరకు", "THE WATER USED TO REACH THIS MARK")}</> },
  { bg: "#CFE6F2", night: 0, fog: [80, 240], sky: DAY_SKY, cam: { target: [0, 1, 0], dist: 62, az: 0.3, el: 0.28, fov: 36 }, world: <Kakinada level={-0.5} />,
    over: <><Day n="DAY 10" />{T("జాలర్ల పడవలు బురదలో", "FISHING BOATS STUCK IN THE MUD")}<Note te="కాకినాడ ఫిషింగ్ హార్బర్" en="KAKINADA FISHING HARBOUR" /></> },
  { bg: "#CFE6F2", night: 0, fog: [30, 120], sky: DAY_SKY, cam: { target: [-6, 0.4, 4], dist: 13, az: 0.6, el: 0.2, fov: 34 }, world: <Kakinada level={-0.5} />,
    over: <><Day n="DAY 10" />{T("సముద్రం దూరం అయిపోయింది", "THE SEA PULLED FURTHER OUT")}</> },
  { bg: "#D6E8E2", night: 0, fog: [60, 220], sky: DAY_SKY, cam: { target: [0, 0, 0], dist: 70, az: 0.6, el: 0.4, fov: 34 }, world: <Coringa level={-0.38} />,
    over: <><Day n="DAY 100" />{T("మడ అడవులు ఎండిపోతాయి", "THE MANGROVES DRY OUT")}<Note te="కోరింగ: పోటు నీళ్ళే వీటికి ప్రాణం" en="CORINGA, GODAVARI DELTA · THEY LIVE ON THE TIDES" /></> },
  { bg: "#0B1026", night: 1, stars: 0.8, fog: [30, 140], sky: DARK_SKY, cam: { target: [-1, 0.4, 5], dist: 13, az: 0.25, el: 0.32, fov: 40 }, world: <RKBeach tide={0.2} night={1} turtles />,
    over: <><Day n="DAY 100 · NIGHT" />{T("తాబేలు పిల్లలు దారి తప్పుతాయి", "TURTLE HATCHLINGS GET LOST")}<Note te="వెన్నెల సముద్రం లేక, వీధి లైట్ల వైపు వెళ్తాయి" en="NO MOONLIT SEA — THEY CRAWL TOWARD THE STREETLIGHTS" /></> },
  { bg: "#CFE6F2", night: 0, fog: [80, 240], sky: DAY_SKY, cam: { target: [0, 3, 0], dist: 60, az: 0.6, el: 0.3, fov: 34 }, world: <Naubat />,
    over: <><Day n="YEAR 1" />{T("గ్రహణాలు ఇక లేవు", "NO MORE ECLIPSES")}<Note te="బిర్లా ప్లానెటేరియం, హైదరాబాద్" en="BIRLA PLANETARIUM · HYDERABAD" /></> },
  { bg: "#CFE6F2", night: 0, fog: [40, 160], sky: DAY_SKY, cam: { target: [0, 3, 0], dist: 34, az: 0.35, el: 0.22, fov: 34 }, world: <OldCity night={0} crowd />,
    over: <><Day n="YEAR 1" />{T("పౌర్ణమి, అమావాస్య ఉండవు", "NO FULL MOON, NO NEW MOON")}<Note te="చంద్రమానం క్యాలెండర్ మారిపోతుంది" en="LUNAR CALENDARS LOSE THEIR CLOCK" /></> },
  { bg: "#10183A", night: 0, stars: 1, cam: { target: [0, 0, 0], dist: 40, az: 0, el: 0.1, fov: 22 }, world: <group rotation={[0, 0, 0.6]}><Earth t={t} r={4} india="front" /><Arrow3D t={t} color="#FF5A1F" r={0.08} pts={[[0, -6, 0], [0, 0, 0], [0, 6, 0]]} /></group>,
    over: <><Day n="10,000+ YEARS" />{T("భూమి అక్షం ఊగుతుంది", "EARTH'S TILT STARTS TO WOBBLE")}<Note te="చంద్రుడే భూమి వాలును స్థిరంగా ఉంచుతాడు" en="THE MOON KEEPS EARTH'S TILT STEADY" /></> },
  { bg: "#E2EAF2", night: 0, fog: [40, 150], sky: ["#B8C8DC", "#EEF2F6", "#DDE6EE"], cam: { target: [0, 3, 0], dist: 36, az: 0.6, el: 0.3, fov: 34 }, world: <OldCity night={0} snow />,
    over: <><Day n="MILLIONS OF YEARS" />{T("చార్మినార్ మీద మంచు?!", "WILD CLIMATE SWINGS: SNOW…")}</> },
  { bg: "#F2B07A", night: 0, fog: [60, 200], sky: ["#E2703A", "#F7C08A", "#C9A86A"], tint: "rgba(255,120,40,0.12)", cam: { target: [0, 2, 0], dist: 70, az: 0.35, el: 0.24, fov: 36 }, world: <RKBeach tide={0.2} heat />,
    over: <><Day n="MILLIONS OF YEARS" />{T("…లేదా విశాఖలో భయంకరమైన ఎండలు", "…OR SCORCHING HEAT IN VIZAG")}<Note te="మన చంద్రుడు ఎంత ముఖ్యమో ఇప్పుడు అర్థమైందా?" en="NOW YOU KNOW WHY THE MOON MATTERS" /></> },
];
export const MOON_BOARD = { fps: 30, width: 1080, height: 1920, frames: SHOTS.length };

export const MoonBoard: React.FC = () => {
  const f = Math.min(useCurrentFrame(), SHOTS.length - 1), S = SHOTS[f];
  return (
    <AbsoluteFill style={{ background: S.bg }}>
      <TeluguFont />
      <IsoStage bg={S.bg} night={S.night} fog={S.fog} sky={S.sky} span={60}>
        <IsoCam {...S.cam} />
        {S.world}
      </IsoStage>
      {S.stars ? <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {S.milky ? <ellipse cx={560} cy={420} rx={760} ry={130} transform="rotate(-24 560 420)" fill="rgba(200,210,255,0.13)" /> : null}
        {Array.from({ length: Math.round(320 * S.stars) }, (_, i) => <circle key={i} cx={(i * 211.7) % 1080} cy={(i * 137.3) % 760} r={0.8 + (i % 4) * 0.6} fill="#FFFFFF" opacity={0.35 + (i % 5) * 0.13} />)}
      </svg> : null}
      {S.moon ? <div style={{ position: "absolute", right: 110, top: 300, width: 140, height: 140, borderRadius: 70, background: "radial-gradient(circle at 40% 38%, #FFFDF2 0%, #F2E6C2 55%, #D9C99C 100%)", boxShadow: "0 0 90px 36px rgba(255,240,200,0.32)" }} /> : null}
      {S.tint ? <AbsoluteFill style={{ background: S.tint }} /> : null}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,8,14,0.45) 0%, rgba(8,8,14,0) 18%, rgba(8,8,14,0) 78%, rgba(8,8,14,0.3) 100%)" }} />
      {S.over}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 56, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 30, letterSpacing: "0.14em", color: "rgba(255,255,255,0.85)", textShadow: "0 1px 8px rgba(0,0,0,0.7)" }}>kathavitu</div>
    </AbsoluteFill>
  );
};
