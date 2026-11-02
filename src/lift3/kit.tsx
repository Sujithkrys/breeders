// The lift explainer rebuilt in the cyclone2 look (toon paint + ink outlines + painted paper sky): a cutaway building
// with the shaft, cabin, steel ropes, counterweight, machine room (sheave, motor, motor brake, overspeed governor),
// guide rails, safety gear and pit buffers. Units are metres; floor i's top is at y = i * FLOOR. All functions of time.
import React from "react";
import { Ball, Box, Cyl, tm } from "../cyclone2/kit2";
import { L1, V3 } from "../cyclone2/stage";

export const FLOOR = 3.2, FLOORS = 4, TOP = FLOORS * FLOOR, PIT = -1.4;
export const C = {
  shaft: "#4A5A88", shaftLite: "#5D6FA2", slab: "#EADBC0", cut: "#B9835A", steel: "#B4C6D8", steelD: "#6C7E96", rail: "#2C3550",
  red: "#E5432B", yellow: "#F5B82E", orange: "#FF5A1F", blue: "#2F5FF5", navy: "#1F2740", wood: "#C98450", rope: "#3A4152", glow: "#FF8A3D",
};
const FLOORC = ["#2FA39A", "#E8735A", "#E6A532", "#7C6CD6"];   // each landing's corridor wall

// ---------- the building and the shaft ----------
// The shaft's inside spans x ±1.2, z ±1.1. It is open at the front (+z) and right so the camera sees in; landings are
// corridors to the left and in front, cut as a section so the slabs read.
const LandingDoor: React.FC<{ y: number; open?: number; i: number }> = ({ y, open = 0, i }) => {
  const sh = 0.62 * open;
  return (
    <group position={[0, y, 1.2]}>
      <Box p={[-0.64, 1.12, 0]} s={[0.1, 2.24, 0.14]} c={C.steelD} />
      <Box p={[0.64, 1.12, 0]} s={[0.1, 2.24, 0.14]} c={C.steelD} />
      <Box p={[0, 2.28, 0]} s={[1.38, 0.12, 0.14]} c={C.steelD} />
      <Box p={[-0.29 - sh, 1.1, 0.05]} s={[0.56, 2.16, 0.04]} c={C.steel} />
      <Box p={[0.29 + sh, 1.1, 0.05]} s={[0.56, 2.16, 0.04]} c={C.steel} />
      {/* floor number over the door and a call button beside it */}
      <Box p={[0, 2.55, 0.06]} s={[0.36, 0.22, 0.03]} c={C.navy} />
      <Box p={[0, 2.55, 0.08]} s={[0.12, 0.12, 0.01]} c={C.orange} emit={0.8} />
      <Box p={[0.86, 1.15, 0.03]} s={[0.1, 0.22, 0.03]} c={C.navy} />
      <Ball p={[0.86, 1.18, 0.06]} r={0.025} c={i % 2 ? C.orange : C.yellow} emit={0.6} />
    </group>
  );
};
const Plant: React.FC<{ p: V3; c?: string }> = ({ p, c = "#2F8F5B" }) => (
  <group position={p}>
    <Cyl p={[0, 0.2, 0]} r0={0.16} r1={0.2} h={0.4} c="#C2532F" />
    <Ball p={[0, 0.62, 0]} r={0.28} c={c} s={[1, 1.25, 1]} />
    <Ball p={[0.14, 0.82, 0.05]} r={0.18} c="#3FA66B" />
  </group>
);
const Bench: React.FC<{ p: V3; c: string }> = ({ p, c }) => (
  <group position={p}>
    <Box p={[0, 0.44, 0]} s={[1.2, 0.08, 0.42]} c={c} />
    <Box p={[0, 0.72, -0.18]} s={[1.2, 0.42, 0.06]} c={c} />
    <Box p={[-0.5, 0.2, 0]} s={[0.06, 0.4, 0.36]} c={C.navy} />
    <Box p={[0.5, 0.2, 0]} s={[0.06, 0.4, 0.36]} c={C.navy} />
  </group>
);
// `cutFront` drops the landing doors and the wall above them, as a section through the shaft front
export const Building: React.FC<{ doorOpen?: (floor: number) => number; corridors?: boolean; cutFront?: boolean }> = ({ doorOpen = () => 0, corridors = true, cutFront }) => {
  const H = TOP - PIT + 2.8, mid = PIT + H / 2;
  return (
    <group>
      {/* shaft back and left walls in deep blue concrete, with faint pour lines; the cut edge as a lighter band */}
      <Box p={[0, mid, -1.32]} s={[2.84, H, 0.24]} c={C.shaft} />
      <Box p={[-1.42, mid, 0]} s={[0.24, H, 2.84]} c={C.shaftLite} />
      {Array.from({ length: 9 }, (_, k) => <Box key={k} p={[0, PIT + 1.8 * k, -1.19]} s={[2.6, 0.02, 0.01]} c="#34405F" />)}
      <Box p={[1.42, mid, -1.25]} s={[0.24, H, 0.38]} c={C.cut} />
      <Box p={[0, PIT - 0.2, 0]} s={[3.1, 0.4, 2.9]} c="#2F3854" />
      {Array.from({ length: FLOORS + 1 }, (_, i) => (
        <group key={i}>
          {/* the floor slab: a cream top and a terracotta cut face */}
          <Box p={[-2.2, i * FLOOR - 0.16, 2.35]} s={[7.2, 0.32, 2.3]} c={C.slab} />
          <Box p={[-2.2, i * FLOOR - 0.16, 3.52]} s={[7.2, 0.34, 0.06]} c={C.cut} />
          <Box p={[-4.15, i * FLOOR - 0.16, -0.05]} s={[3.3, 0.32, 2.6]} c={C.slab} />
          {i < FLOORS ? (
            <>
              {/* the doors and the wall they sit in, then the corridor wall in this floor's colour */}
              {cutFront ? null : (
                <>
                  <LandingDoor y={i * FLOOR} open={doorOpen(i)} i={i} />
                  <Box p={[-1.02, i * FLOOR + 2.74, 1.22]} s={[0.56, 0.94, 0.2]} c={C.shaftLite} />
                  <Box p={[0, i * FLOOR + 2.74, 1.22]} s={[1.5, 0.94, 0.2]} c={C.shaftLite} />
                </>
              )}
              <Box p={[-3.6, i * FLOOR + FLOOR / 2, 1.22]} s={[4.4, FLOOR, 0.2]} c={FLOORC[i]} />
              <Box p={[-3.6, i * FLOOR + 0.07, 1.34]} s={[4.4, 0.14, 0.04]} c={C.navy} />
              {corridors ? (
                <>
                  <Plant p={[-1.55, i * FLOOR, 1.75]} c={i % 2 ? "#2F8F5B" : "#3E9A4E"} />
                  <Bench p={[-3.4, i * FLOOR, 1.7]} c={["#FFFFFF", "#F6E7C8", "#E9EEF8", "#FCE3D6"][i]} />
                  <Box p={[-3.4, i * FLOOR + 1.9, 1.34]} s={[1.3, 0.8, 0.04]} c={["#F5B82E", "#2F5FF5", "#E5432B", "#2FA39A"][i]} />
                  <Box p={[-3.4, i * FLOOR + 1.9, 1.36]} s={[1.1, 0.6, 0.02]} c="#FFF6E6" />
                  <Box p={[-1.0, i * FLOOR + FLOOR - 0.12, 2.3]} s={[0.9, 0.06, 0.24]} c="#FFF4D8" emit={0.9} />
                </>
              ) : null}
            </>
          ) : null}
        </group>
      ))}
      {/* the machine room: back wall, side wall and roof over the top of the shaft */}
      <Box p={[0, TOP + 1.4, -1.32]} s={[2.84, 2.8, 0.24]} c="#566790" />
      <Box p={[-1.42, TOP + 1.4, 0]} s={[0.24, 2.8, 2.84]} c="#62739C" />
      <Box p={[-0.1, TOP + 2.9, -0.1]} s={[3.1, 0.2, 3.0]} c={C.cut} />
      <Box p={[-0.6, TOP + 1.8, -1.18]} s={[0.7, 0.5, 0.04]} c="#9BD2E8" />
      {/* the ground outside, with a strip of grass and a path */}
      <Box p={[-2, -0.36, 5.4]} s={[14, 0.4, 4]} c="#6DB36A" />
      <Box p={[-2, -0.15, 4.2]} s={[14, 0.02, 1.0]} c="#D9C6A2" />
    </group>
  );
};

// ---------- guide rails (T-section steel) ----------
export const Rails: React.FC = () => {
  const H = TOP - PIT + 0.4, mid = PIT + H / 2;
  return (
    <>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Box p={[s * 1.06, mid, 0.05]} s={[0.05, H, 0.15]} c={C.rail} />
          <Box p={[s * 1.25, mid, 0.05]} s={[0.04, H, 0.24]} c={C.rail} />
          <Box p={[s * 1.16, mid, 0.05]} s={[0.18, H, 0.035]} c={C.rail} />
          {Array.from({ length: 6 }, (_, k) => <Box key={k} p={[s * 1.3, PIT + 0.6 + k * 2.9, 0.05]} s={[0.08, 0.16, 0.34]} c={C.navy} />)}
        </group>
      ))}
    </>
  );
};

// ---------- the cabin ----------
// `y` is the cabin floor. `brake` 0..1 drives the safety wedges onto the rails; `open` drops the right wall for people.
export const Cabin: React.FC<{ y: number; brake?: number; light?: number; open?: boolean; noGear?: boolean; children?: React.ReactNode }> = ({ y, brake = 0, light = 1, open, noGear, children }) => (
  <group position={[0, y, 0]}>
    <Box p={[0, -0.06, 0.05]} s={[1.8, 0.12, 1.5]} c="#2B3142" />
    <Box p={[0, 0.005, 0.05]} s={[1.7, 0.01, 1.4]} c="#8C6A52" />
    {/* warm wood back wall with steel side walls */}
    <Box p={[0, 1.2, -0.7]} s={[1.8, 2.4, 0.06]} c={C.wood} />
    {[-0.45, 0, 0.45].map((x) => <Box key={x} p={[x, 1.2, -0.665]} s={[0.02, 2.3, 0.01]} c="#A86A3E" />)}
    <Box p={[-0.9, 1.2, 0.05]} s={[0.06, 2.4, 1.5]} c={C.steel} />
    {open ? <Box p={[0.9, 1.2, -0.62]} s={[0.06, 2.4, 0.16]} c={C.steel} /> : <Box p={[0.9, 1.2, 0.05]} s={[0.06, 2.4, 1.5]} c={C.steel} />}
    <Box p={[0, 2.43, 0.05]} s={[1.86, 0.06, 1.56]} c={C.steelD} />
    <Box p={[0, 2.39, 0.05]} s={[1.2, 0.02, 0.9]} c="#FFF2D2" emit={light} />
    <Box p={[0, 0.95, -0.63]} s={[1.5, 0.04, 0.05]} c="#E8ECEF" />
    <Box p={[0.62, 1.25, -0.655]} s={[0.22, 0.52, 0.03]} c={C.navy} />
    {[0, 1, 2, 3].map((k) => <Ball key={k} p={[0.62, 1.08 + k * 0.11, -0.635]} r={0.025} c={k === 2 ? C.orange : "#FFD27A"} emit={0.7 * light} />)}
    <Box p={[0.62, 1.58, -0.64]} s={[0.18, 0.08, 0.01]} c="#7CE0B0" emit={0.8 * light} />
    {/* crosshead, rope hitch and guide shoes */}
    <Box p={[0, 2.62, 0.05]} s={[2.0, 0.18, 0.24]} c={C.navy} />
    <Box p={[0, 2.8, 0.05]} s={[0.56, 0.18, 0.32]} c={C.navy} />
    {[-1, 1].map((s) => [2.6, -0.05].map((yy) => <Box key={`${s}${yy}`} p={[s * 1.0, yy, 0.05]} s={[0.12, 0.18, 0.26]} c="#3A4566" />))}
    {/* safety gear: red housings under the floor; yellow wedges ride up into the rails as `brake` goes to 1 */}
    {noGear ? null : [-1, 1].map((s) => (
      <group key={s}>
        <Box p={[s * 0.98, -0.32, 0.05]} s={[0.18, 0.38, 0.32]} c={C.red} />
        <Box p={[s * 1.02, -0.3 + 0.13 * brake, 0.05]} s={[0.06, 0.22, 0.2]} c={brake > 0.6 ? C.glow : C.yellow} emit={brake > 0.6 ? 0.9 : 0} />
      </group>
    ))}
    {noGear ? null : <Box p={[0, -0.22, 0.05]} s={[1.9, 0.05, 0.06]} c={C.red} />}
    {children}
  </group>
);

// ---------- ropes, counterweight, machine room ----------
export const SHEAVE: V3 = [0, TOP + 0.78, -0.42];
const SHEAVE_R = 0.46;
const ropeX = (i: number, n: number) => (i - (n - 1) / 2) * 0.075;
const Rope: React.FC<{ a: V3; b: V3; glow?: number; rust?: boolean; r?: number }> = ({ a, b, glow = 0, rust, r = 0.022 }) => {
  const mid: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  return <Cyl p={mid} r0={r} h={len} seg={8} c={glow > 0 ? C.glow : rust ? "#9A4E2A" : C.rope} emit={glow} />;
};
export const Hoist: React.FC<{ cabinY: number; ropes?: number; glow?: number; cut?: boolean; rust?: boolean }> = ({ cabinY, ropes = 6, glow = 0, cut, rust }) => {
  const top = cabinY + 2.9, cwY = TOP - 1.0 - (cabinY - PIT) * 0.85;
  return (
    <group>
      {Array.from({ length: ropes }, (_, i) => {
        const x = ropeX(i, ropes);
        return (
          <group key={i}>
            <Rope a={[x, cut ? top + 1.4 : top, 0.05]} b={[x, SHEAVE[1], 0.04]} glow={glow} rust={rust} />
            <Rope a={[x, SHEAVE[1], -0.88]} b={[x, cwY + 2.0, -0.88]} glow={glow} rust={rust} />
          </group>
        );
      })}
      {/* counterweight: plates in a navy frame on its own rails at the back */}
      <Box p={[0, cwY + 1.0, -0.92]} s={[0.96, 2.04, 0.24]} c={C.navy} />
      {Array.from({ length: 8 }, (_, k) => <Box key={k} p={[0, cwY + 0.17 + k * 0.23, -0.79]} s={[0.84, 0.19, 0.04]} c={k % 2 ? "#5B6A8E" : "#4A587A"} />)}
    </group>
  );
};
export const MachineRoom: React.FC<{ spin?: number; trip?: number; brakeClosed?: number; govGlow?: number }> = ({ spin = 0, trip = 0, brakeClosed = 1, govGlow = 0 }) => (
  <group>
    <Box p={[0, TOP + 0.1, -0.5]} s={[2.84, 0.2, 1.7]} c="#C9B79A" />
    {/* traction sheave with grooves and spokes */}
    <group position={SHEAVE} rotation={[spin, 0, 0]}>
      <Cyl p={[0, 0, 0]} r0={SHEAVE_R} h={0.38} rot={[0, 0, Math.PI / 2]} c="#7A8AA3" seg={40} />
      {[-0.12, -0.04, 0.04, 0.12].map((x) => <Cyl key={x} p={[x, 0, 0]} r0={SHEAVE_R + 0.008} h={0.025} rot={[0, 0, Math.PI / 2]} c={C.rope} seg={40} />)}
      {[0, 1, 2, 3, 4, 5].map((k) => <Box key={k} p={[0.2, 0, 0]} s={[0.03, SHEAVE_R * 1.9, 0.06]} r={[(k * Math.PI) / 6, 0, 0]} c={C.navy} />)}
      <Cyl p={[0.2, 0, 0]} r0={0.1} h={0.06} rot={[0, 0, Math.PI / 2]} c={C.yellow} />
    </group>
    {/* motor (blue, finned) on a base */}
    <Cyl p={[-0.68, SHEAVE[1], SHEAVE[2]]} r0={0.38} h={0.78} rot={[0, 0, Math.PI / 2]} c={C.blue} seg={32} />
    {Array.from({ length: 7 }, (_, k) => <Cyl key={k} p={[-0.98 + k * 0.1, SHEAVE[1], SHEAVE[2]]} r0={0.4} h={0.03} rot={[0, 0, Math.PI / 2]} c="#2348C2" seg={32} />)}
    <Box p={[-0.68, TOP + 0.36, SHEAVE[2]]} s={[0.86, 0.32, 0.74]} c={C.navy} />
    <Box p={[-0.68, SHEAVE[1] + 0.42, SHEAVE[2]]} s={[0.3, 0.14, 0.24]} c="#1C2238" />
    {/* motor brake: a drum gripped by two red shoes */}
    <Cyl p={[0.44, SHEAVE[1], SHEAVE[2]]} r0={0.25} h={0.17} rot={[0, 0, Math.PI / 2]} c="#C4CFDB" seg={32} />
    {[-1, 1].map((s) => <Box key={s} p={[0.44, SHEAVE[1] + s * (0.3 + 0.07 * (1 - brakeClosed)), SHEAVE[2]]} s={[0.22, 0.09, 0.36]} c={C.red} />)}
    <Box p={[0.44, SHEAVE[1], SHEAVE[2] + 0.26]} s={[0.06, 0.74, 0.06]} c={C.red} />
    {/* overspeed governor: a yellow wheel on a stand, red flyweights, its own thin rope down the shaft */}
    <Box p={[0.92, TOP + 0.58, 0.4]} s={[0.14, 0.76, 0.32]} c={C.navy} />
    <group position={[0.92, TOP + 1.04, 0.4]} rotation={[spin * 1.6, 0, 0]}>
      <Cyl p={[0, 0, 0]} r0={0.23} h={0.09} rot={[0, 0, Math.PI / 2]} c={govGlow > 0 ? C.glow : C.yellow} emit={govGlow} seg={32} />
      {[0, 1].map((k) => (
        <group key={k} rotation={[k * Math.PI, 0, 0]}>
          <Box p={[0.08, 0.09 + 0.07 * trip, 0]} s={[0.05, 0.11, 0.08]} c={C.red} />
        </group>
      ))}
    </group>
    <Rope a={[0.92, TOP + 1.04, 0.63]} b={[0.92, PIT + 0.4, 0.63]} glow={govGlow} r={0.012} />
    <Rope a={[0.92, TOP + 1.04, 0.17]} b={[0.92, PIT + 0.4, 0.17]} glow={govGlow} r={0.012} />
    {/* a control cabinet with status lights */}
    <Box p={[-1.0, TOP + 0.95, -1.0]} s={[0.5, 1.5, 0.36]} c="#E8E2D4" />
    {[0, 1, 2].map((k) => <Ball key={k} p={[-0.88 - k * 0.1, TOP + 1.5, -0.81]} r={0.025} c={["#7CE0B0", C.yellow, C.red][k]} emit={0.8} />)}
  </group>
);

// ---------- the pit ----------
export const Buffers: React.FC<{ squash?: number; pulley?: boolean }> = ({ squash = 0, pulley = true }) => (
  <group>
    {[-0.45, 0.45].map((x) => (
      <group key={x} position={[x, PIT, 0.05]}>
        <Cyl p={[0, 0.06, 0]} r0={0.2} h={0.12} c={C.navy} />
        {/* the spring coil, compressing with `squash` */}
        {Array.from({ length: 7 }, (_, k) => (
          <mesh key={k} position={[0, 0.16 + k * (0.085 - 0.03 * squash), 0]} rotation={[Math.PI / 2, 0, 0]} material={tm(k % 2 ? "#F5B82E" : "#E8A51F")}>
            <torusGeometry args={[0.13, 0.022, 8, 24]} />
          </mesh>
        ))}
        <Cyl p={[0, 0.78 - 0.2 * squash, 0]} r0={0.17} h={0.08} c="#1C2238" />
      </group>
    ))}
    {/* hazard stripes on the pit floor and a ladder on the wall */}
    {Array.from({ length: 6 }, (_, k) => <Box key={k} p={[-1.0 + k * 0.4, PIT + 0.005, 0.95]} s={[0.2, 0.01, 0.12]} c={k % 2 ? C.navy : C.yellow} r={[0, 0.6, 0]} />)}
    {pulley ? <Cyl p={[0.92, PIT + 0.4, 0.4]} r0={0.21} h={0.07} rot={[0, 0, Math.PI / 2]} c={C.yellow} /> : null}
    {[-1.22, -1.0].map((z) => <Box key={z} p={[-1.25, PIT + 1.1, z + 0.7]} s={[0.04, 2.2, 0.04]} c="#9AA6B8" />)}
    {Array.from({ length: 6 }, (_, k) => <Box key={k} p={[-1.25, PIT + 0.25 + k * 0.35, -0.41]} s={[0.04, 0.03, 0.26]} c="#9AA6B8" />)}
  </group>
);

// sparks where the wedges bite the rails (not outlined)
export const Sparks: React.FC<{ at: V3; t: number; n?: number }> = ({ at, t, n = 30 }) => (
  <group position={at}>
    {Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2 + i * 1.7, v = 0.4 + ((i * 37) % 10) / 10, u = (t * 2.2 + i * 0.13) % 1;
      return (
        <mesh key={i} ref={L1} position={[Math.cos(a) * u * v * 0.6, -u * u * 0.9 + Math.sin(a) * 0.15 * u, Math.sin(a) * u * v * 0.6]}>
          <sphereGeometry args={[0.016 * (1 - u) + 0.006, 6, 6]} />
          <meshBasicMaterial color={i % 3 ? "#FFD27A" : "#FF8A3D"} />
        </mesh>
      );
    })}
  </group>
);
