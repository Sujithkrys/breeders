// LiftFilm: "Lift cable tegithe emavuthundhi?" — a Telugu 3D explainer for the second page. Every shot starts on a line
// of the narration (vo.ts), so the picture follows the voice. 3D from kit.tsx, Mixamo people from people.tsx,
// subtitles one line at a time (AiDots placement), small info cards for the safety layers, plates and warnings.
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ease, ramp } from "../utils";
import { Buffers, Building, Cabin, Cam, FLOOR, Hoist, MachineRoom, ORANGE, PIT, Rails, Scene, Sparks, TOP } from "./kit";
import { Character } from "./people";
import { CHUNKS, LINES, VO_END } from "./vo";

const FPS = 30;
export const LIFT_FILM = { fps: FPS, width: 1080, height: 1920, seconds: Math.ceil(VO_END + 2.2) };
const SANS = "Geist, Inter, sans-serif";
const INK = "#141312";
type V3 = [number, number, number];
const mix = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
// a camera that drifts from one place to another across the shot
const Move: React.FC<{ u: number; len: number; from: V3; to: V3; at: V3; at2?: V3; fov?: number }> = ({ u, len, from, to, at, at2, fov = 44 }) => {
  const k = ease.inOut(Math.min(1, Math.max(0, u / len)));
  return <Cam pos={mix(from, to, k)} target={at2 ? mix(at, at2, k) : at} fov={fov} />;
};
const Sky: React.FC<{ red?: number }> = ({ red = 0 }) => (
  <>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #A9CDEA 0%, #DCEAF3 55%, #EFE6D8 100%)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #3A1512 0%, #6B2A1F 55%, #2A0F0D 100%)", opacity: red }} />
  </>
);

// ---------- 2D overlays ----------
const Card: React.FC<{ t: number; children: React.ReactNode; y?: number; tone?: "light" | "red" }> = ({ t, children, y = 300, tone = "light" }) => {
  const k = ramp(t, [0, 0.35], [0, 1], ease.out);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: k, transform: `translateY(${(1 - k) * 24}px) scale(${0.96 + 0.04 * k})` }}>
      <div style={{ padding: "26px 34px", borderRadius: 30, background: tone === "red" ? "rgba(70,14,10,0.86)" : "rgba(255,255,255,0.92)", color: tone === "red" ? "#FFE9E2" : INK, boxShadow: "0 18px 50px rgba(0,0,0,0.22)", fontFamily: SANS, backdropFilter: "blur(12px)" }}>
        {children}
      </div>
    </div>
  );
};
// the four safety layers as numbered chips; `broken` cracks one of them red
const LAYERS = ["Ropes", "Governor + brakes", "Buffers", "Motor brake"];
const Layers: React.FC<{ t: number; broken?: number; y?: number }> = ({ t, broken, y = 260 }) => (
  <div style={{ position: "absolute", left: 60, right: 60, top: y, display: "flex", flexDirection: "column", gap: 16, alignItems: "center" }}>
    {LAYERS.map((l, i) => {
      const k = ramp(t, [0.15 + i * 0.22, 0.5 + i * 0.22], [0, 1], ease.out);
      const bad = broken === i ? ramp(t, [1.6, 1.9], [0, 1]) : 0;
      return (
        <div key={l} style={{ display: "flex", alignItems: "center", gap: 18, width: 560, padding: "18px 26px", borderRadius: 22, background: bad > 0.5 ? "rgba(120,20,12,0.9)" : "rgba(255,255,255,0.92)", boxShadow: "0 12px 34px rgba(0,0,0,0.18)", opacity: k * (1 - 0.35 * bad), transform: `translateX(${(1 - k) * -40}px) rotate(${bad * -2.5}deg)`, fontFamily: SANS }}>
          <div style={{ width: 52, height: 52, borderRadius: 26, background: bad > 0.5 ? "#FF6B4A" : ORANGE, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 600, fontSize: 28 }}>{i + 1}</div>
          <div style={{ fontSize: 38, fontWeight: 500, letterSpacing: "-0.02em", color: bad > 0.5 ? "#FFE9E2" : INK, textDecoration: bad > 0.5 ? "line-through" : undefined }}>{l}</div>
          {bad > 0.5 ? <div style={{ marginLeft: "auto", fontSize: 26, fontWeight: 600, color: "#FFB4A3" }}>missing</div> : null}
        </div>
      );
    })}
  </div>
);
const Icon: React.FC<{ kind: "no" | "ok"; size?: number }> = ({ kind, size = 46 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48">
    <circle cx="24" cy="24" r="21" fill={kind === "no" ? "#E5432B" : "#1E9E5A"} />
    {kind === "no" ? <path d="M15 15 L33 33 M33 15 L15 33" stroke="#fff" strokeWidth="5" strokeLinecap="round" /> : <path d="M13 25 L21 33 L35 16" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />}
  </svg>
);
const Row: React.FC<{ kind: "no" | "ok"; text: string }> = ({ kind, text }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 40, fontWeight: 500, letterSpacing: "-0.02em" }}>
    <Icon kind={kind} />
    {text}
  </div>
);

// one-line subtitle, AiDots placement; spoken words fill white, the key word fills orange
const Subtitle: React.FC<{ s: number }> = ({ s }) => {
  const c = CHUNKS.find((x) => s >= x.from - 0.05 && s < x.to);
  if (!c) return null;
  const k = ramp(s, [c.from - 0.05, c.from + 0.12], [0, 1], ease.out);
  const chars = c.words.reduce((a, b) => a + b.w.length + 1, 0);
  const size = Math.min(54, Math.floor(940 / (chars * 0.5)));
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1490 - 120, height: 300, background: "linear-gradient(180deg, rgba(10,10,12,0) 0%, rgba(10,10,12,0.34) 45%, rgba(10,10,12,0.34) 60%, rgba(10,10,12,0) 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1490, display: "flex", justifyContent: "center", gap: size * 0.28, whiteSpace: "nowrap", fontFamily: SANS, fontWeight: 500, fontSize: size, letterSpacing: "-0.02em", lineHeight: 1.2, textShadow: "0 2px 12px rgba(0,0,0,0.35)", opacity: k, transform: `translateY(${(1 - k) * 14}px)` }}>
        {c.words.map((w, i) => (
          <span key={i} style={{ color: s >= w.at ? (w.key ? ORANGE : "#FFFFFF") : "rgba(255,255,255,0.42)" }}>{w.w}</span>
        ))}
      </div>
    </>
  );
};

// ---------- the shots ----------
// each shot starts on narration line `line` (0-based); `u` = seconds into the shot, `len` = its length
type Shot = { line: number; view: (u: number, len: number, s: number) => React.ReactNode };
const L = (i: number) => LINES[i].at[0];
const MID = FLOOR + 1.0;
const inCabin = (u: number) => (
  <>
    <Character who="josh" anim="idle" t={u + 1} p={[-0.3, 0, 0.3]} ry={1.1} />
    <Character who="elizabeth" anim="idle" t={u + 2} p={[0.3, 0, -0.25]} ry={1.3} />
  </>
);
const wideFrom: V3 = [10.5, 6.0, 3.2];
const wideTo: V3 = [9.2, 5.4, 4.6];

const SHOTS: Shot[] = [
  // 1 — the hook: the lift rises with two people in it… and the ropes snap
  {
    line: 0,
    view: (u, len) => {
      const snap = L(0) + 2.1;
      const cut = u >= snap;
      const y = FLOOR * 0.6 + Math.min(u, snap) * 0.35;
      return (
        <>
          <Sky />
          <Scene>
            <Move u={u} len={len} from={wideFrom} to={wideTo} at={[0, 5.0, -0.2]} at2={[0, 5.4, -0.2]} fov={50} />
            <Building />
            <Rails />
            <Hoist cabinY={y} cut={cut} />
            <MachineRoom spin={u * 2} />
            <Buffers />
            <Cabin y={y} cut>{inCabin(u)}</Cabin>
          </Scene>
          <AbsoluteFill style={{ background: "#fff", opacity: u >= snap ? ramp(u, [snap, snap + 0.25], [0.7, 0]) : 0 }} />
        </>
      );
    },
  },
  // 2 — what people think: it falls… then rewind
  {
    line: 1,
    view: (u, len) => {
      const fall = Math.min(u, 1.6);
      const back = ramp(u, [len - 0.9, len], [0, 1], ease.inOut);
      const y = FLOOR * 1.33 - 0.9 * fall * fall * (1 - back);
      return (
        <>
          <Sky />
          <Scene>
            <Cam pos={wideTo} target={[0, y + 1.2, -0.2]} fov={50} />
            <Building />
            <Rails />
            <Hoist cabinY={y} cut />
            <MachineRoom />
            <Buffers />
            <Cabin y={y} cut>{inCabin(u)}</Cabin>
          </Scene>
          <AbsoluteFill style={{ background: "rgba(40,40,48,1)", mixBlendMode: "saturation", opacity: back * 0.8 }} />
        </>
      );
    },
  },
  // 3 — actually: four safety layers
  {
    line: 2,
    view: (u, len) => (
      <>
        <Sky />
        <Scene>
          <Move u={u} len={len} from={wideTo} to={[13, 7.5, 7]} at={[0, 5.4, -0.2]} at2={[0, 6, -0.2]} fov={50} />
          <Building />
          <Rails />
          <Hoist cabinY={MID} />
          <MachineRoom />
          <Buffers />
          <Cabin y={MID} cut>{inCabin(u)}</Cabin>
        </Scene>
        <Layers t={u} />
      </>
    ),
  },
  // 4 — layer 1: not one cable, many ropes
  {
    line: 3,
    view: (u, len) => {
      const n = Math.max(1, Math.min(6, 1 + Math.floor(Math.max(0, u - 2.4) * 2.2)));
      const glow = u > L(4) - L(3) ? 1 : 0;
      return (
        <>
          <Sky />
          <Scene>
            <Move u={u} len={len} from={[2.6, MID + 4.6, 3.6]} to={[2.2, MID + 4.0, 2.8]} at={[0, MID + 3.6, 0]} fov={38} />
            <Building showFloors={false} />
            <Rails />
            <Hoist cabinY={MID} ropes={n} glow={glow} />
            <Cabin y={MID} />
          </Scene>
          {u > L(4) - L(3) + 0.5 ? (
            <Card t={u - (L(4) - L(3) + 0.5)} y={330}>
              <div style={{ fontSize: 44, fontWeight: 600, letterSpacing: "-0.02em" }}>
                3–8 <span style={{ color: ORANGE }}>steel ropes</span>
              </div>
              <div style={{ fontSize: 28, opacity: 0.6, marginTop: 6 }}>together: many times the lift's weight</div>
            </Card>
          ) : null}
        </>
      );
    },
  },
  // 5 — layer 2: the governor watches the speed
  {
    line: 5,
    view: (u, len) => (
      <>
        <Sky />
        <Scene>
          <Move u={u} len={len} from={[3.4, TOP + 2.0, 2.8]} to={[2.8, TOP + 1.7, 2.2]} at={[0.4, TOP + 0.9, 0]} fov={38} />
          <Building showFloors={false} />
          <Rails />
          <Hoist cabinY={TOP - 3.4} />
          <MachineRoom spin={u * 2.4} govGlow={u > 1.2 ? 0.6 : 0} />
        </Scene>
      </>
    ),
  },
  // 6 — if the lift goes too fast…
  {
    line: 7,
    view: (u, len) => {
      const y = FLOOR * 2.6 - u * u * 1.4;
      return (
        <>
          <Sky />
          <Scene>
            <Cam pos={[7.5, y + 1.5, 4.5]} target={[0, y + 1.2, 0]} fov={46} />
            <Building />
            <Rails />
            <Hoist cabinY={y} />
            <Cabin y={y} cut>{inCabin(u)}</Cabin>
          </Scene>
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,255,255,0.0), rgba(255,255,255,0.25))", opacity: ramp(u, [0, len]) }} />
        </>
      );
    },
  },
  // 7 — the governor grabs its rope
  {
    line: 8,
    view: (u) => (
      <>
        <Sky />
        <Scene>
          <Cam pos={[3.0, TOP + 1.8, 2.6]} target={[0.7, TOP + 0.9, 0.2]} fov={38} />
          <Building showFloors={false} />
          <Rails />
          <MachineRoom spin={Math.min(u, 0.4) * 6} trip={ramp(u, [0.2, 0.5], [0, 1], ease.out)} govGlow={ramp(u, [0.2, 0.5], [0, 1.4])} />
        </Scene>
      </>
    ),
  },
  // 8 — the jerk fires the safety brakes onto the rails
  {
    line: 9,
    view: (u, len) => {
      const brake = ramp(u, [1.2, 1.6], [0, 1], ease.out);
      const shake = brake > 0 && u < 2.6 ? Math.sin(u * 70) * 0.03 * (1 - ramp(u, [1.6, 2.6])) : 0;
      return (
        <>
          <Sky />
          <Scene dim={0.8}>
            <Move u={u} len={len} from={[2.4, MID - 1.0 + shake, 2.2]} to={[2.0, MID - 0.8, 1.7]} at={[0.7, MID - 0.25, 0]} fov={40} />
            <Building showFloors={false} />
            <Rails />
            <Cabin y={MID} brake={brake} />
            {brake > 0.5 && u < len - 0.3 ? (
              <>
                <Sparks at={[1.03, MID - 0.2, 0.05]} t={u} />
                <Sparks at={[-1.03, MID - 0.2, 0.05]} t={u + 0.3} />
              </>
            ) : null}
          </Scene>
        </>
      );
    },
  },
  // 9 — even with no power and every rope cut, it holds: mechanical
  {
    line: 11,
    view: (u, len) => {
      const dim = 1 - 0.6 * ramp(u, [0.3, 1.0]);
      return (
        <>
          <Sky />
          <Scene dim={dim}>
            <Move u={u} len={len} from={[8.5, MID + 1.5, 4.5]} to={[7.5, MID + 1.2, 3.8]} at={[0, MID + 1.0, 0]} fov={46} />
            <Building />
            <Rails />
            <Hoist cabinY={MID} cut={u > 1.8} />
            <Cabin y={MID} cut brake={1} light={dim}>{inCabin(u)}</Cabin>
          </Scene>
          <AbsoluteFill style={{ background: "#fff", opacity: u >= 1.8 ? ramp(u, [1.8, 2.0], [0.5, 0]) : 0 }} />
          {u > 2.4 ? (
            <Card t={u - 2.4} y={330}>
              <div style={{ fontSize: 42, fontWeight: 600, letterSpacing: "-0.02em" }}>
                Works <span style={{ color: ORANGE }}>without power</span>
              </div>
            </Card>
          ) : null}
        </>
      );
    },
  },
  // 10 — layer 3: buffers in the pit
  {
    line: 12,
    view: (u, len) => {
      const land = 2.6;
      const y = PIT + 1.18 + Math.max(0, land - u) * 0.9;
      return (
        <>
          <Sky />
          <Scene>
            <Move u={u} len={len} from={[3.4, PIT + 1.8, 3.8]} to={[3.0, PIT + 1.4, 3.2]} at={[0, PIT + 0.9, 0]} fov={42} />
            <Building showFloors={false} />
            <Rails />
            <Buffers squash={ramp(u, [land - 0.1, land + 0.3], [0, 0.6], ease.out)} />
            <Cabin y={y - 0.12 * ramp(u, [land - 0.1, land + 0.3], [0, 1], ease.out)} />
          </Scene>
        </>
      );
    },
  },
  // 11 — layer 4: the motor brake
  {
    line: 14,
    view: (u, len) => {
      const off = u > L(15) - L(14);
      return (
        <>
          <Sky />
          <Scene dim={off ? 0.45 : 1}>
            <Move u={u} len={len} from={[2.2, TOP + 1.3, 1.4]} to={[1.8, TOP + 1.1, 1.0]} at={[0.42, TOP + 0.75, -0.42]} fov={36} />
            <Building showFloors={false} />
            <Rails />
            <Hoist cabinY={TOP - 3.4} />
            <MachineRoom spin={off ? 0 : u * 2} brakeClosed={ramp(u, [1.0, 1.4], [0, 1])} />
          </Scene>
        </>
      );
    },
  },
  // 12 — the twist: then why do accidents happen? one layer is missing
  {
    line: 16,
    view: (u, len) => (
      <>
        <Sky red={ramp(u, [0, 0.6])} />
        <Scene dim={0.55}>
          <Move u={u} len={len} from={[13, 7.5, 7]} to={[11, 6.5, 6]} at={[0, 6, -0.2]} fov={50} />
          <Building />
          <Rails />
          <Hoist cabinY={MID} />
          <MachineRoom />
          <Buffers />
          <Cabin y={MID} cut light={0.6} />
        </Scene>
        {u > L(17) - L(16) ? <Layers t={u - (L(17) - L(16)) + 0.8} broken={1} /> : null}
      </>
    ),
  },
  // 13 — cause 1: no maintenance (rusty ropes, the technician who never came)
  {
    line: 18,
    view: (u, len) => (
      <>
        <Sky />
        <Scene>
          <Move u={u} len={len} from={[2.6, MID + 4.6, 3.6]} to={[2.2, MID + 4.0, 2.8]} at={[0, MID + 3.6, 0]} fov={38} />
          <Building showFloors={false} />
          <Rails />
          <Hoist cabinY={MID} rust />
          <Cabin y={MID} />
        </Scene>
        <Card t={u - 0.4} y={330} tone="red">
          <div style={{ fontSize: 40, fontWeight: 600, letterSpacing: "-0.02em" }}>Rusty ropes · no service</div>
        </Card>
      </>
    ),
  },
  // 14 — cause 2: cheap lifts with no safety gear
  {
    line: 19,
    view: (u, len) => (
      <>
        <Sky />
        <Scene dim={0.85}>
          <Move u={u} len={len} from={[2.4, MID - 1.0, 2.2]} to={[2.0, MID - 0.8, 1.7]} at={[0.7, MID - 0.25, 0]} fov={40} />
          <Building showFloors={false} />
          <Rails />
          <Cabin y={MID} noGear />
        </Scene>
        <Card t={u - 0.5} y={330} tone="red">
          <Row kind="no" text="No safety gear" />
        </Card>
      </>
    ),
  },
  // 15 — cause 3: overload
  {
    line: 20,
    view: (u) => (
      <>
        <Sky />
        <Scene>
          <Cam pos={[4.2, MID + 1.6, 1.6]} target={[0, MID + 1.0, 0]} fov={46} />
          <Building showFloors={false} />
          <Rails />
          <Hoist cabinY={MID} />
          <Cabin y={MID} cut>
            <Character who="josh" anim="idle" t={u + 1} p={[-0.45, 0, 0.45]} ry={1.2} />
            <Character who="elizabeth" anim="idle" t={u + 2} p={[0.35, 0, 0.45]} ry={1.4} />
            <Character who="megan" anim="nervous" t={u + 1} p={[-0.4, 0, -0.35]} ry={1.0} />
            <Character who="lewis" anim="phone" t={u + 2} p={[0.35, 0, -0.35]} ry={1.6} />
            <Character who="pete" anim="idle" t={u + 0.5} p={[0, 0, 0.05]} ry={1.3} />
          </Cabin>
        </Scene>
        <Card t={u - 0.2} y={330} tone="red">
          <div style={{ fontSize: 46, fontWeight: 600, letterSpacing: "-0.02em", opacity: Math.sin(u * 10) > -0.3 ? 1 : 0.4 }}>MAX 4 PERSONS</div>
        </Card>
      </>
    ),
  },
  // 16 — cause 4: doors that open with no cabin behind them
  {
    line: 21,
    view: (u, len) => {
      const tilt = u >= L(22) - L(21) ? ramp(u, [L(22) - L(21), len], [0.001, 1], ease.inOut) : 0;
      return (
        <>
          <Sky red={0.7} />
          <Scene dim={0.6}>
            {tilt > 0 ? (
              // vertigo: from inside the shaft at that floor, straight down to the cabin far below
              <Cam pos={[0.35, 2 * FLOOR + 1.2 - 0.5 * tilt, 0.5]} target={[0, PIT + 0.4, -0.2]} fov={58} />
            ) : (
              <Cam pos={[0.6, 2 * FLOOR + 1.75, 4.6]} target={[0, 2 * FLOOR + 0.5, 0]} fov={52} />
            )}
            <Building doorOpen={(i) => (i === 2 ? 1 : 0)} />
            <Rails />
            <Cabin y={PIT + 1.2} light={0.3} />
            <Buffers />
            <Character who="lewis" anim="phone" t={u + 3} p={[0.05, 2 * FLOOR, 1.75]} ry={Math.PI} />
            <pointLight position={[0, 2 * FLOOR + 1.6, 2.6]} intensity={5} distance={6} color="#FF5A3C" />
          </Scene>
        </>
      );
    },
  },
  // 17 — and sensors that someone bypassed
  {
    line: 23,
    view: (u) => (
      <>
        <Sky red={0.5} />
        <Scene dim={0.7}>
          <Cam pos={[0.9, FLOOR + 2.0, 2.6]} target={[0.62, FLOOR + 2.0, 1.2]} fov={36} />
          <Building />
          <Rails />
          <mesh position={[0.62, FLOOR + 2.0, 1.28]}>
            <boxGeometry args={[0.16, 0.12, 0.08]} />
            <meshStandardMaterial color="#2B2F33" />
          </mesh>
          <Sparks at={[0.62, FLOOR + 2.0, 1.34]} t={u} n={18} />
        </Scene>
        <Card t={u - 0.3} y={330} tone="red">
          <Row kind="no" text="Safety sensor bypassed" />
        </Card>
      </>
    ),
  },
  // 18 — so what should you do?
  {
    line: 24,
    view: (u, len) => (
      <>
        <Sky />
        <Scene>
          <Move u={u} len={len} from={[11, 6.5, 6]} to={wideFrom} at={[0, 5.6, -0.2]} fov={50} />
          <Building />
          <Rails />
          <Hoist cabinY={MID} />
          <MachineRoom />
          <Buffers />
          <Cabin y={MID} cut>{inCabin(u)}</Cabin>
        </Scene>
      </>
    ),
  },
  // 19–23 — five habits, each a card over the lift
  ...([
    [25, "ok", "Check the inspection certificate"],
    [26, "no", "Never overload"],
    [27, "no", "Never force the doors open"],
    [28, "no", "In a fire: stairs, not the lift"],
    [29, "ok", "Stuck? Press alarm and wait"],
  ] as [number, "ok" | "no", string][]).map(
    ([line, kind, text], i): Shot => ({
      line,
      view: (u, len) => (
        <>
          <Sky />
          <Scene>
            <Move u={u} len={len} from={[3.8 - i * 0.2, MID + 1.6, 2.2 + i * 0.3]} to={[3.4 - i * 0.2, MID + 1.5, 1.9 + i * 0.3]} at={[0, MID + 1.1, 0]} fov={44} />
            <Building showFloors={false} />
            <Rails />
            <Hoist cabinY={MID} />
            <Cabin y={MID} cut>
              {i === 2 || i === 3 ? (
                <Character who="megan" anim={i === 3 ? "nervous" : "idle"} t={u + 1} p={[0, 0, 0.1]} ry={1.2} />
              ) : (
                inCabin(u)
              )}
            </Cabin>
          </Scene>
          <Card t={u - 0.25} y={330}>
            <Row kind={kind} text={text} />
          </Card>
        </>
      ),
    }),
  ),
  // 24 — a well-kept lift is safe: a smooth ride up
  {
    line: 30,
    view: (u, len) => {
      const y = MID + ease.inOut(Math.min(1, u / (len + 1))) * FLOOR;
      return (
        <>
          <Sky />
          <Scene>
            <Move u={u} len={len + 2} from={wideTo} to={[12, 8, 7]} at={[0, y + 1, -0.2]} fov={50} />
            <Building />
            <Rails />
            <Hoist cabinY={y} />
            <MachineRoom spin={u * 2} />
            <Buffers />
            <Cabin y={y} cut>{inCabin(u)}</Cabin>
          </Scene>
          <Card t={u - 0.6} y={330}>
            <div style={{ fontSize: 46, fontWeight: 600, letterSpacing: "-0.02em" }}>
              Maintained lift = <span style={{ color: ORANGE }}>safe</span>
            </div>
          </Card>
        </>
      );
    },
  },
];

export const LiftFilm: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = frame / fps;
  // the shot whose narration line has started (shots begin a touch early so the cut lands as the word does)
  const starts = SHOTS.map((x) => (x.line === 0 ? 0 : L(x.line) - 0.15));
  let i = 0;
  for (let k = 0; k < SHOTS.length; k++) if (s >= starts[k]) i = k;
  const from = starts[i];
  const to = i + 1 < SHOTS.length ? starts[i + 1] : LIFT_FILM.seconds;
  const u = s - from;
  // a short dip between shots so cuts feel deliberate
  const dip = Math.max(ramp(u, [0, 0.12], [0.5, 0]), i + 1 < SHOTS.length ? ramp(s, [to - 0.08, to], [0, 0.3]) : 0);
  const end = ramp(s, [VO_END + 0.8, VO_END + 2.0], [0, 1]);
  return (
    <AbsoluteFill style={{ background: "#EFE6D8" }}>
      <Audio src={staticFile("lift/vo/vo.wav")} />
      {SHOTS[i].view(u, to - from, s)}
      <AbsoluteFill style={{ background: "#0B0B0C", opacity: dip, pointerEvents: "none" }} />
      <Subtitle s={s} />
      <AbsoluteFill style={{ background: "#0B0B0C", opacity: end }} />
    </AbsoluteFill>
  );
};
