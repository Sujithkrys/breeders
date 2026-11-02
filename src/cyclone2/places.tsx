// The places, as illustrated dioramas under a storm sky: RK Beach (wind, rain, surge), a Konaseema village (extreme
// rain, flooding paddy), Kakinada harbour (boats stay in), a home table (the kit), a street (what not to stand near).
// Each scene takes u = seconds into its shot and returns the 3D world and its 2D labels.
import React from "react";
import * as THREE from "three";
import { AbsoluteFill } from "remotion";
import { Heart, ThoughtBubble, Umbrella } from "./characters";
import { GlbCharacter } from "./glbchar";
import { Ball, Boat, Box, Cyl, Flats, House, Lamp, Palm, Person, RainField, Slab, Splash, tm, ToonSea, Tree } from "./kit2";
import { Callout, Chip, LTitle, ORANGE, RED, SANS, TE } from "./overlay";
import { Cam, CamCfg, keyed, L1, mixHex, Paper, project, ramp, rampOut, Stage, V3 } from "./stage";

const BLUE = "#2F5FF5", TEAL = "#1E9FB4";
const StormSky: React.FC<{ flash?: number; warm?: boolean }> = ({ flash = 0, warm }) => (
  <Paper a={mixHex(warm ? "#3A3F78" : "#27336A", "#7C86C8", flash)} b={mixHex(warm ? "#E59A84" : "#9D93C6", "#E8E4FF", flash)} c={mixHex("#1B2447", "#3A4580", flash)} />
);
const flashAt = (u: number, at: number[]) => at.reduce((m, f) => Math.max(m, Math.exp(-Math.pow((u - f) / 0.05, 2)) + 0.6 * Math.exp(-Math.pow((u - f - 0.15) / 0.04, 2))), 0);
type Scene = { world: React.ReactNode; cam: CamCfg; over: (P: (p: V3) => [number, number, boolean]) => React.ReactNode };
const win = (u: number, a: number, b: number) => rampOut(u, a, a + 0.5) * (1 - ramp(u, b - 0.3, b));
const pin = (P: (p: V3) => [number, number, boolean], key: string, u: number, a: number, b: number, p: V3, dx: number, dy: number, te: string, en: string, color: string, big?: string) => {
  const k = win(u, a, b), [x, y, ok] = P(p);
  return k > 0 && ok ? <Callout key={key} x={x} y={y} dx={dx} dy={dy} te={te} en={en} color={color} k={k} big={big} /> : null;
};

// ---------- RK Beach, Visakhapatnam ----------
const rk = (u: number, len: number): Scene => {
  const lv = -0.38 + 0.55 * ramp(u, 2.6, 5.2), shore = 0.95 + (-0.15 - lv) / 0.485;
  const fl = flashAt(u, [1.3, 4.4]);
  const [px, py, pz, tx, ty, tz] = keyed([[0, 8.4, 7.6, 13.2, -0.6, 0.2, -0.6], [2.2, 3.4, 2.4, 8.6, -0.5, 1.0, 4.3], [len, 2.6, 1.9, 7.4, -0.4, 1.05, 4.4]], u);
  const cam: CamCfg = { pos: [px, py, pz], target: [tx, ty, tz], fov: 46 };
  // Battu on the footpath, dreaming of Chandu; the wind takes his umbrella and he only notices when the dream pops
  const B: V3 = [-0.3, 0.14, 4.4], REL = 2.3, NOTICE = 5.2;
  const bubbleK = rampOut(u, 0.5, 1.2) * (1 - ramp(u, NOTICE - 0.25, NOTICE));
  const tau = Math.max(0, u - REL), U0: V3 = [-0.6, 1.09, 4.52];
  const umb: V3 = [U0[0] - 0.95 * tau, U0[1] + 0.62 * tau - 0.03 * tau * tau, U0[2] + 0.25 * tau];
  const world = (
    <>
      <StormSky flash={fl * 0.6} />
      <GlbCharacter src="cyclone/chars/battu_full_v6.glb" p={[B[0], B[1], B[2]]} ry={0.6 - 0.35 * ramp(u, NOTICE, NOTICE + 0.4)} s={0.72} />
      {u < REL ? <group position={[B[0] - 0.3, B[1] + 0.95, B[2] + 0.12]} rotation={[0, 0, -0.15 + Math.sin(u * 7) * 0.05]} scale={0.95}><Umbrella inside={ramp(u, 1.9, 2.15)} /></group> : null}
      {u >= REL ? <group position={umb} rotation={[tau * 1.6, tau * 2.4, 0.9 + tau * 1.1]} scale={0.95}><Umbrella inside={1} /></group> : null}
      <ThoughtBubble p={[-1.35, 2.85, 4.6]} ry={0.75} k={bubbleK * 1.05} from={[-0.35, 1.7, 4.45]} t={u}>
        <Heart p={[0, 0, 0.1]} s={0.5 + 0.06 * Math.sin(u * 5)} />
      </ThoughtBubble>
      {/* land, road, footpath, wall */}
      <Slab x0={-6} x1={0.95} z0={-7} z1={7} top="#6DB36A" />
      <Box p={[-1.52, 0.02, 1.4]} s={[1.95, 0.04, 11.2]} c="#3B4150" />
      {Array.from({ length: 8 }, (_, i) => <Box key={i} p={[-1.52, 0.045, -3.4 + i * 1.45]} s={[0.07, 0.01, 0.62]} c="#F2EEE4" />)}
      <Box p={[0.08, 0.07, 1.4]} s={[1.25, 0.14, 11.2]} c="#C9775A" />
      {Array.from({ length: 14 }, (_, i) => <Box key={i} p={[0.08, 0.145, -4.0 + i * 0.8]} s={[1.2, 0.006, 0.03]} c="#A9604A" />)}
      <Box p={[0.82, -0.08, 0]} s={[0.26, 0.86, 14]} c="#BDB6AA" />
      {Array.from({ length: 28 }, (_, i) => <Cyl key={i} p={[0.82, 0.52, -6.75 + i * 0.5]} r0={0.025} h={0.36} c="#F4F1EA" />)}
      <Box p={[0.82, 0.68, 0]} s={[0.04, 0.04, 14]} c="#F4F1EA" />
      <Box p={[0.82, 0.52, 0]} s={[0.03, 0.03, 14]} c="#F4F1EA" />
      {/* the beach slope and the sea */}
      <Box p={[1.71, -0.685, 0]} s={[1.83, 0.3, 14]} c="#E8C987" r={[0, 0, -0.452]} />
      <Box p={[1.78, -1.15, 0]} s={[1.65, 0.9, 14]} c="#C9A66A" />
      <Box p={[4.3, -1.35, 0]} s={[3.4, 0.5, 14]} c="#C9A66A" />
      <ToonSea t={u} x0={0.96} x1={6} z0={-7} z1={7} level={lv} amp={0.32} shore={shore} />
      {/* a surge gauge in the water */}
      <group position={[2.4, -1.1, 3.6]}>
        {Array.from({ length: 10 }, (_, i) => <Cyl key={i} p={[0, i * 0.2 + 0.1, 0]} r0={0.06} h={0.2} c={i % 2 ? "#F4F1EA" : "#E5432B"} />)}
        <Cyl p={[0, 2.08, 0]} r0={0.08} h={0.06} c="#2A2F3A" />
      </group>
      <Splash t={u} at={[0.98, Math.max(lv, -0.2) + 0.35, 0]} along={13} period={1.3} k={ramp(u, 0.6, 1.6) * (0.8 + 0.6 * ramp(u, 2.6, 5))} push={-0.45} up={2.0 + 1.0 * ramp(u, 2.6, 5)} n={150} />
      {/* palms, lamps, verge */}
      <Box p={[-2.95, 0.03, 1.4]} s={[0.9, 0.06, 11.2]} c="#5AA55A" />
      {Array.from({ length: 6 }, (_, i) => <Palm key={i} p={[-2.95, 0.05, -3.4 + i * 2.05]} h={2.5 + (i % 3) * 0.25} t={u} wind={1.25} seed={i + 1} />)}
      {Array.from({ length: 5 }, (_, i) => <Lamp key={i} p={[-0.32, 0.14, -3.0 + i * 2.3]} side={-1} />)}
      {/* the city */}
      {([[-4.7, -2.4, 2.2, 1.9, 2.6, "#E9D8BE"], [-4.7, -0.1, 2.2, 2.0, 3.8, "#D7E1EA"], [-4.7, 2.2, 2.2, 1.9, 2.3, "#EDC7B0"], [-4.7, 4.6, 2.2, 2.2, 3.1, "#E3E6D2"], [-4.7, 6.4, 2.2, 1.0, 1.5, "#D9CDE6"]] as [number, number, number, number, number, string][]).map(([x, z, w, d, h, c], i) =>
        <Flats key={i} p={[x, 0, z]} w={w} d={d} h={h} c={c} seed={i + 4} lit={0.45} />)}
      {/* park at the back: the INS Kursura submarine on its cradles, the Victory at Sea pillar, Kailasagiri hill */}
      <Box p={[-1.3, 0.025, -5.6]} s={[4.2, 0.05, 2.8]} c="#7DC07A" />
      <group position={[-1.3, 0.45, -5.6]}>
        <mesh rotation={[0, 0, Math.PI / 2]} material={tm("#2A2E38")}><capsuleGeometry args={[0.3, 2.4, 8, 20]} /></mesh>
        <mesh position={[0, -0.12, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.82, 1.01, 1.02]} material={tm("#9A3F30")}><capsuleGeometry args={[0.28, 2.3, 8, 20]} /></mesh>
        <Box p={[0.2, 0.42, 0]} s={[0.6, 0.38, 0.2]} c="#2A2E38" />
        <Box p={[0.2, 0.42, 0.105]} s={[0.36, 0.12, 0.01]} c="#F4F1EA" />
        {[-0.9, 0, 0.9].map((x, i) => <Box key={i} p={[x, -0.32, 0]} s={[0.18, 0.26, 0.5]} c="#A6A39C" />)}
      </group>
      <Cyl p={[0.05, 0.9, -6.2]} r0={0.14} r1={0.1} h={1.8} c="#F2EEE6" />
      <Box p={[0.05, 1.86, -6.2]} s={[0.3, 0.12, 0.3]} c="#3A4150" />
      <Ball p={[-4.6, 0, -5.8]} r={1} c="#4F9A5A" s={[1.9, 1.35, 1.6]} />
      <Ball p={[-3.6, 0, -6.4]} r={1} c="#5DAA62" s={[1.1, 0.8, 0.9]} />
      <Cyl p={[-4.6, 1.5, -5.6]} r0={0.12} h={0.3} c="#F4F1EA" />
      <Ball p={[-4.6, 1.75, -5.6]} r={0.13} c="#F4F1EA" />
      <RainField t={u} amt={1} c={[0, 0, 0]} size={[13, 7, 14]} wind={0.45} n={3000} />
    </>
  );
  const over = (P: (p: V3) => [number, number, boolean]) => [
    pin(P, "w", u, 2.7, len, umb, 140, -120, "బలమైన గాలులు", "1 · STRONG WINDS", ORANGE),
    pin(P, "r", u, 3.8, len, [2.2, 2.6, 2.2], 60, -260, "కుండపోత వర్షం", "2 · HEAVY RAIN", BLUE),
    pin(P, "s", u, 4.6, len, [2.4, lv + 0.05, 3.6], 40, 260, "సముద్రం ఉప్పొంగడం", "3 · STORM SURGE · THE SEA RISES", TEAL),
  ];
  return { world, cam, over };
};

// ---------- a Konaseema village: coconut groves, paddy, a canal; extreme rain and flooding ----------
const village = (u: number, len: number): Scene => {
  const flood = ramp(u, 1.8, 5.5), lvC = -0.35 + 0.42 * flood, fill = 0.15 + 0.8 * ramp(u, 0.4, 5.2);
  const [px, py, pz, tx, ty, tz] = keyed([[0, 9.4, 9.8, 15.2, -0.6, 0.2, -0.6], [len, 8.2, 8.2, 13.0, -0.5, 0.3, -0.4]], u);
  const cam: CamCfg = { pos: [px, py, pz], target: [tx, ty, tz], fov: 46 };
  const plots: React.ReactNode[] = [];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) {
    const x = -5.0 + i * 2.15, z = -5.4 + j * 3.1;
    plots.push(<Box key={`p${i}${j}`} p={[x, 0.02, z]} s={[1.9, 0.04, 2.8]} c={(i + j) % 2 ? "#8CCB5C" : "#7BBE52"} />);
    for (let k = 0; k < 7; k++) plots.push(<Box key={`r${i}${j}${k}`} p={[x, 0.07, z - 1.2 + k * 0.4]} s={[1.75, 0.06, 0.08]} c="#5FA845" />);
    plots.push(<Box key={`b${i}${j}`} p={[x, 0.05, z + 1.45]} s={[2.0, 0.1, 0.1]} c="#9A7A55" />);
  }
  const world = (
    <>
      <StormSky />
      <Slab x0={-6} x1={1.6} z0={-7} z1={7} top="#6FAF5C" />
      <Slab x0={3.4} x1={6} z0={-7} z1={7} top="#79B565" />
      <Box p={[2.5, -1.2, 0]} s={[1.8, 0.8, 14]} c="#8C6446" />
      <ToonSea t={u * 0.4} x0={1.6} x1={3.4} z0={-7} z1={7} level={lvC} amp={0.05} a="#4C8FA8" b="#5FA3B8" floor={-0.8} />
      {plots}
      {/* flood water spreading over the fields */}
      <mesh ref={L1} position={[-2.85, -0.05 + 0.2 * flood, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[6.3, 14]} /><meshBasicMaterial color="#5FA8C8" transparent opacity={0.72 * flood} depthWrite={false} /></mesh>
      <Box p={[4.7, 0.02, 0]} s={[0.9, 0.04, 14]} c="#B79C78" />
      {[[5.4, -5.2, 0], [5.4, -2.4, 0.2], [5.4, 0.6, -0.1], [5.4, 3.6, 0], [3.95, 5.6, Math.PI / 2]].map(([x, z, r], i) =>
        <House key={i} p={[x, 0, z]} ry={-Math.PI / 2 + r} wall={["#F1E3C6", "#F3D7C4", "#E3EBD8", "#F2E2B8", "#E8DDF0"][i]} roof={i % 2 ? "#B9472B" : "#C9603A"} />)}
      {Array.from({ length: 16 }, (_, i) => { const z = -6.4 + (i % 8) * 1.75 + (i > 7 ? 0.8 : 0); const x = i > 7 ? 1.25 : 3.8; return <Palm key={i} p={[x, 0, z]} h={2.6 + (i % 3) * 0.3} t={u} wind={1.1} seed={i + 11} />; })}
      {Array.from({ length: 5 }, (_, i) => <Palm key={`b${i}`} p={[5.9, 0, -6 + i * 3]} h={2.4} t={u} wind={1.1} seed={i + 40} />)}
      <Boat p={[2.5, lvC + 0.05, 1.5]} ry={Math.PI / 2} hull="#E06A2C" stripe="#F4F1EA" t={u} s={0.55} />
      {/* rain gauge */}
      <group position={[-0.5, 0, 5.6]}>
        <Cyl p={[0, 0.9, 0]} r0={0.3} h={1.8} c="#E8F1F8" />
        <Cyl p={[0, 0.06 + 0.84 * fill, 0.0]} r0={0.24} h={1.68 * fill} c="#2F7FD6" />
        <Cyl p={[0, 1.86, 0]} r0={0.42} r1={0.3} h={0.14} c="#B9C3CF" />
        {Array.from({ length: 8 }, (_, i) => <Box key={i} p={[0, 0.25 + i * 0.2, 0.3]} s={[0.16, 0.02, 0.02]} c="#2A2F3A" />)}
      </group>
      <RainField t={u} amt={1} c={[0, 0, 0]} size={[13, 7, 14]} wind={0.35} n={3600} />
    </>
  );
  const over = (P: (p: V3) => [number, number, boolean]) => [
    pin(P, "g", u, 0.5, len, [-0.5, 2.0, 5.6], -150, -280, "అతి భారీ వర్షం", "EXTREMELY HEAVY RAIN", BLUE, `${Math.round(40 + 180 * ramp(u, 0.4, 5.2))} mm`),
    pin(P, "f", u, 2.6, len, [-3.6, 0.2, 1.0], 120, -330, "పొలాల్లోకి నీరు", "FIELDS AND ROADS MAY FLOOD", TEAL),
  ];
  return { world, cam, over };
};

// ---------- Kakinada fishing harbour: boats tied up, the danger flag ----------
const harbour = (u: number, len: number): Scene => {
  const [px, py, pz] = keyed([[0, 6.4, 5.0, 9.6], [len, 5.8, 4.5, 8.8]], u);
  const cam: CamCfg = { pos: [px, py, pz], target: [-1.4, 0.6, 1.2], fov: 46 };
  const cols: [string, string][] = [["#2F6FD6", "#F2C230"], ["#E5432B", "#F4F1EA"], ["#1E9FB4", "#F2C230"], ["#F2A33A", "#2F5FF5"], ["#6C63FF", "#F4F1EA"], ["#2F9E6B", "#F2C230"]];
  const world = (
    <>
      <StormSky />
      <Slab x0={-6} x1={-1.2} z0={-7} z1={7} top="#B9B3A8" side="#7F7A72" />
      <ToonSea t={u} x0={-1.2} x1={6} z0={-7} z1={7} level={-0.5} amp={0.18} a="#1D7F9E" b="#2A9AB4" />
      {Array.from({ length: 12 }, (_, i) => <Cyl key={i} p={[-1.45, 0.12, -6 + i * 1.1]} r0={0.1} h={0.24} c="#2A2F3A" />)}
      {Array.from({ length: 9 }, (_, i) => <Boat key={i} p={[-0.1 + (i % 3) * 1.15, -0.5, -4.6 + Math.floor(i / 3) * 3.1 + (i % 3) * 0.3]} ry={Math.PI / 2 + (i % 2 ? 0.06 : -0.05)} hull={cols[i % 6][0]} stripe={cols[i % 6][1]} t={u} seed={i + 2} s={0.62} />)}
      {/* storm-warning mast with the red flags */}
      <group position={[-3.2, 0, 3.2]}>
        <Cyl p={[0, 1.6, 0]} r0={0.06} h={3.2} c="#E9E4DA" />
        <Box p={[0, 3.1, 0]} s={[0.9, 0.05, 0.05]} c="#E9E4DA" />
        {[-0.35, 0.35].map((x, i) => <mesh key={i} position={[x + 0.22, 2.75 + Math.sin(u * 8 + i) * 0.02, 0]} rotation={[0, Math.sin(u * 6 + i) * 0.25, 0]} material={tm("#E5432B")}><boxGeometry args={[0.44, 0.3, 0.02]} /></mesh>)}
      </group>
      <Person p={[-3.9, 0, -0.6]} c="#2F5FF5" ry={1.6} s={1.1} />
      {/* Battu tries to push a boat out; Chandu, by the danger flag, sends him back */}
      <Boat p={[-0.45, -0.5, 1.5]} ry={Math.PI / 2 + 0.25} hull="#E5432B" stripe="#F4F1EA" t={u} seed={9} s={0.55} />
      <GlbCharacter src="cyclone/chars/battu_full_v6.glb" p={[-1.62, 0, 1.25]} ry={Math.PI / 2 - 0.15 + 2.6 * ramp(u, 1.25, 1.6)} s={0.72} />
      <GlbCharacter src="cyclone/chars/chandu_full_v7.glb" p={[-2.75, 0, 2.7]} ry={1.0 + 0.5 * ramp(u, 1.5, 1.8)} s={0.7} />
      {([[-4.6, -4.2, 1.4, 2.4, 1.3, "#E9D8BE"], [-4.6, -1.4, 1.4, 2.0, 1.0, "#D7E1EA"]] as [number, number, number, number, number, string][]).map(([x, z, w, d, h, c], i) => <Flats key={i} p={[x, 0, z]} w={w} d={d} h={h} c={c} seed={i + 30} />)}
      <RainField t={u} amt={0.9} c={[0, 0, 0]} size={[13, 7, 14]} wind={0.45} n={2600} />
    </>
  );
  const over = (P: (p: V3) => [number, number, boolean]) => [
    pin(P, "f", u, 0.3, len + 1, [-3.0, 3.0, 3.2], -60, -280, "ప్రమాద హెచ్చరిక", "DANGER SIGNAL · STORM AT SEA", RED),
  ];
  return { world, cam, over };
};

// ---------- the home kit on a table ----------
const home = (u: number, len: number): Scene => {
  const [px, py, pz] = keyed([[0, 3.3, 3.3, 6.6], [len, 2.9, 2.9, 5.8]], u);
  const cam: CamCfg = { pos: [px, py, pz], target: [-0.25, 0.85, -0.2], fov: 44 };
  const snub = ramp(u, 1.4, 1.8);
  const pop = (a: number) => { const k = rampOut(u, a, a + 0.45); return k * (1 + 0.12 * Math.sin(Math.min(1, (u - a) / 0.45) * Math.PI)); };
  const kP = pop(0.1), kW = pop(1.35), kT = pop(2.0), kM = pop(2.6), batt = ramp(u, 0.5, 2.6);
  const world = (
    <>
      <Paper a="#E7B98E" b="#F2D3AE" c="#C98E68" />
      <Box p={[0, 0.3, -1.6]} s={[7, 4, 0.1]} c="#F0D2A8" />
      <Box p={[1.3, 1.6, -1.54]} s={[1.3, 1.0, 0.04]} c="#3A4A7A" />
      <Box p={[1.3, 1.6, -1.52]} s={[0.05, 1.0, 0.03]} c="#E9E4DA" />
      <Box p={[1.3, 1.6, -1.52]} s={[1.3, 0.05, 0.03]} c="#E9E4DA" />
      <Box p={[0, -0.6, 0]} s={[7, 0.1, 5]} c="#B98A63" />
      
      <GlbCharacter src="cyclone/chars/chandu_full_v7.glb" p={[1.9, -0.55, -2.2]} ry={-0.25 + 0.7 * snub} s={0.6} />
      {[0, 1, 2].map((i) => { const ph = ((u - 0.6) * 0.7 + i / 3) % 1; return u > 0.6 && u < 3.1 ? <Heart key={i} p={[-1.55 + i * 0.2, 1.75 + ph * 0.8, 0.6]} s={0.07 * Math.sin(Math.PI * ph)} /> : null; })}
      {/* the table */}
      <Box p={[0, 0.6, 0]} s={[2.6, 0.08, 1.5]} c="#C48A55" />
      {[[-1.15, -0.62], [1.15, -0.62], [-1.15, 0.62], [1.15, 0.62]].map(([x, z], i) => <Box key={i} p={[x, 0.0, z]} s={[0.08, 1.2, 0.08]} c="#9B6A3E" />)}
      {/* phone on charge, with a power bank */}
      <group position={[-0.75, 0.66, 0.15]} scale={kP} rotation={[0, 0.2, 0]}>
        <Box p={[0, 0.02, 0]} s={[0.36, 0.04, 0.7]} c="#1D2029" />
        <Box p={[0, 0.045, 0]} s={[0.3, 0.01, 0.6]} c="#2B3A63" emit={0.3} />
        <Box p={[0, 0.052, 0.27 - 0.27 * batt]} s={[0.12, 0.012, 0.54 * batt + 0.01]} c="#3BD07A" emit={0.6} />
        <Box p={[0.5, 0.05, -0.1]} s={[0.3, 0.1, 0.5]} c="#2F5FF5" />
        <Box p={[0.5, 0.105, -0.28]} s={[0.12, 0.01, 0.04]} c="#9EE6B8" emit={0.6} />
        <mesh material={tm("#E9E4DA")}><tubeGeometry args={[new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.03, -0.36), new THREE.Vector3(0.15, 0.03, -0.5), new THREE.Vector3(0.45, 0.06, -0.42), new THREE.Vector3(0.5, 0.06, -0.35)]), 20, 0.012, 6, false]} /></mesh>
      </group>
      {/* drinking water */}
      <group position={[0.05, 0.64, -0.3]} scale={kW}>
        {[0, 0.26, 0.52].map((x, i) => <group key={i} position={[x, 0, (i % 2) * 0.08]}><Cyl p={[0, 0.3, 0]} r0={0.1} h={0.6} c="#8FD0F0" /><Cyl p={[0, 0.25, 0]} r0={0.102} h={0.22} c="#2F7FD6" /><Cyl p={[0, 0.64, 0]} r0={0.05} h={0.08} c="#2F5FF5" /></group>)}
      </group>
      {/* torch, switched on */}
      <group position={[0.35, 0.72, 0.35]} scale={kT} rotation={[0, -0.5, Math.PI / 2]}>
        <Cyl p={[0, 0, 0]} r0={0.07} h={0.42} c="#F2A33A" />
        <Cyl p={[0, 0.26, 0]} r0={0.07} r1={0.11} h={0.12} c="#3A3F4C" />
        <Cyl p={[0, 0.325, 0]} r0={0.1} h={0.01} c="#FFF3C4" emit={1} />
        <mesh ref={L1} position={[0, 0.9, 0]}><coneGeometry args={[0.45, 1.1, 24, 1, true]} /><meshBasicMaterial color="#FFE9A8" transparent opacity={0.28 * kT} depthWrite={false} side={2} /></mesh>
      </group>
      {/* medicine box */}
      <group position={[0.95, 0.64, -0.2]} scale={kM} rotation={[0, -0.35, 0]}>
        <Box p={[0, 0.14, 0]} s={[0.5, 0.28, 0.36]} c="#F7F4EE" />
        <Box p={[0, 0.14, 0.181]} s={[0.16, 0.05, 0.01]} c="#E5432B" />
        <Box p={[0, 0.14, 0.181]} s={[0.05, 0.16, 0.01]} c="#E5432B" />
        <Box p={[0, 0.3, 0]} s={[0.16, 0.04, 0.06]} c="#C9C2B6" />
      </group>
    </>
  );
  const over = (P: (p: V3) => [number, number, boolean]) => [
    pin(P, "p", u, 0.3, len + 1, [-0.75, 0.75, 0.15], -60, -300, "ఫోన్ ఛార్జ్", "CHARGE YOUR PHONE", "#2FAE66"),
    pin(P, "w", u, 1.5, len + 1, [0.3, 1.35, -0.3], 40, -380, "తాగునీరు", "DRINKING WATER", BLUE),
    pin(P, "t", u, 2.15, len + 1, [0.3, 0.75, 0.4], -200, 230, "టార్చ్", "TORCH", ORANGE),
    pin(P, "m", u, 2.75, len + 1, [0.95, 0.95, -0.2], 60, 260, "మందులు", "MEDICINES", RED),
  ];
  return { world, cam, over };
};

// ---------- a street: trees, hoardings and power poles in the wind ----------
const street = (u: number, len: number): Scene => {
  const [px, py, pz] = keyed([[0, 6.4, 5.4, 9.6], [len, 5.6, 4.8, 8.6]], u);
  const cam: CamCfg = { pos: [px, py, pz], target: [-0.6, 1.0, -0.6], fov: 46 };
  const tilt = 0.06 + 0.05 * Math.sin(u * 3.1), swing = Math.sin(u * 4.2) * 0.18, spark = Math.max(0, Math.sin(u * 17) * Math.sin(u * 5.3)) > 0.82 ? 1 : 0;
  const ring = (p: V3, r: number, k: number) => <mesh position={[p[0], 0.06, p[2]]} rotation={[-Math.PI / 2, 0, 0]} material={tm("#E5432B", 0.6)}><ringGeometry args={[r * k - 0.08, r * k, 48]} /></mesh>;
  const kR = ramp(u, 0.8, 1.4);
  const world = (
    <>
      <StormSky warm />
      <Slab x0={-6} x1={6} z0={-6} z1={6} top="#B5AFA4" side="#7F7A72" />
      <Box p={[1.6, 0.025, 0]} s={[3.2, 0.05, 12]} c="#3B4150" />
      {Array.from({ length: 6 }, (_, i) => <Box key={i} p={[1.6, 0.055, -5 + i * 2]} s={[0.08, 0.01, 0.9]} c="#F2EEE4" />)}
      <Box p={[-0.6, 0.08, 0]} s={[1.2, 0.16, 12]} c="#CFC7B8" />
      <Tree p={[-1.9, 0, -2.4]} t={u} s={1.6} wind={1.3} seed={3} />
      {/* hoarding on two legs, leaning in the wind */}
      <group position={[-2.2, 0, 1.6]} rotation={[0, 0.5, tilt]}>
        <Box p={[-0.7, 1.1, 0]} s={[0.08, 2.2, 0.08]} c="#5B6070" />
        <Box p={[0.7, 1.1, 0]} s={[0.08, 2.2, 0.08]} c="#5B6070" />
        <Box p={[0, 2.35, 0]} s={[2.3, 1.2, 0.08]} c="#2F5FF5" />
        <Box p={[-0.4, 2.45, 0.045]} s={[1.2, 0.3, 0.01]} c="#F4F1EA" />
        <Box p={[-0.6, 2.1, 0.045]} s={[0.8, 0.12, 0.01]} c="#FF8A3D" />
        <Ball p={[0.65, 2.3, 0.05]} r={0.32} c="#FFC24A" s={[1, 1, 0.1]} />
      </group>
      {/* power poles and swinging wires, sparking */}
      {[[0.15, -4.2], [0.15, 0.4], [0.15, 5]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <Cyl p={[0, 1.5, 0]} r0={0.07} r1={0.05} h={3} c="#C9C2B6" />
          <Box p={[0, 2.85, 0]} s={[0.9, 0.06, 0.06]} c="#5B6070" />
          {[-0.35, 0, 0.35].map((dx, j) => <Cyl key={j} p={[dx, 2.95, 0]} r0={0.03} h={0.1} c="#7FB4FF" />)}
        </group>
      ))}
      {[-0.35, 0, 0.35].flatMap((dx, j) => [[-4.2, 0.4], [0.4, 5]].map(([z0, z1], k) => {
        const mid = (z0 + z1) / 2, sag = 0.45;
        const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0.15 + dx, 2.98, z0), new THREE.Vector3(0.15 + dx + swing * (1 + j * 0.2), 2.98 - sag * 2, mid), new THREE.Vector3(0.15 + dx, 2.98, z1));
        return <mesh key={`${j}${k}`} material={tm("#20232C")}><tubeGeometry args={[curve, 24, 0.012, 5, false]} /></mesh>;
      }))}
      {spark ? <Ball p={[0.5, 2.95, 0.4]} r={0.12} c="#FFE07A" emit={1} /> : null}
      {ring([-1.9, 0, -2.4], 1.4, kR)}{ring([-2.2, 0, 1.6], 1.5, kR)}{ring([0.15, 0, 0.4], 0.9, kR)}
      <Person p={[3.6, 0.05, 2.6]} c="#2FAE66" ry={-0.6} s={1.1} />
      <RainField t={u} amt={1} c={[0, 0, 0]} size={[12, 7, 12]} wind={0.5} n={2600} />
    </>
  );
  const over = (P: (p: V3) => [number, number, boolean]) => [
    pin(P, "t", u, 0.4, len + 1, [-1.9, 3.0, -2.4], 140, -260, "చెట్లు", "TREES", RED),
    pin(P, "h", u, 0.8, len + 1, [-2.4, 2.9, 1.6], -40, -300, "హోర్డింగులు", "HOARDINGS", RED),
    pin(P, "p", u, 1.2, len + 1, [0.15, 2.9, 0.4], 200, -200, "కరెంటు స్తంభాలు", "POWER POLES", RED),
  ];
  return { world, cam, over };
};

export const PLACES = { rk, village, harbour, home, street };
export const PlaceShot: React.FC<{ which: keyof typeof PLACES; u: number; len: number; title?: { te: string; en: string }; children?: React.ReactNode }> = ({ which, u, len, title, children }) => {
  const sc = PLACES[which](u, len), P = (p: V3) => project(sc.cam, p);
  return (
    <AbsoluteFill style={{ background: "#27336A" }}>
      <Stage><Cam {...sc.cam} />{sc.world}</Stage>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(12,14,30,0.45) 0%, rgba(12,14,30,0) 22%)" }} />
      {title ? <LTitle k={rampOut(u, 0.15, 0.7)} te={title.te} en={title.en} dark /> : null}
      <AbsoluteFill style={{ pointerEvents: "none" }}>{sc.over(P)}</AbsoluteFill>
      {children}
    </AbsoluteFill>
  );
};
export { Chip, SANS, TE };
