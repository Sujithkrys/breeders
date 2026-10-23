// Look frames for the lift explainer (Telugu page): six key moments rendered from the 3D kit, each with the
// reference-style caption (white, one word orange) for sign-off before the full build.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Buffers, Building, Cabin, Cam, FLOOR, Hoist, MachineRoom, ORANGE, PIT, Rails, Scene, Sparks, TOP } from "./kit";
import { Character } from "./people";

export const LIFT_LOOKS = { fps: 30, width: 1080, height: 1920, frames: 7 };

// The subtitle, placed like the AiDots films: one line only, centred at y≈1490, Geist Medium. Words sit dim until
// spoken, then fill white; the key word fills orange. A soft dark band behind keeps it readable over any 3D shot.
// `parts`: plain strings, or [word] for the key word. `said` = how many words have been spoken (all, by default).
export const Caption: React.FC<{ parts: (string | [string])[]; said?: number; y?: number }> = ({ parts, said, y = 1490 }) => {
  const words: { w: string; key: boolean }[] = parts.flatMap((p) =>
    typeof p === "string" ? p.split(" ").filter(Boolean).map((w) => ({ w, key: false as boolean })) : p[0].split(" ").map((w) => ({ w, key: true as boolean })),
  );
  const n = said ?? words.length;
  const chars = words.reduce((a, b) => a + b.w.length + 1, 0);
  // one line, always: shrink the size for longer lines so it never wraps inside the 940px measure
  const size = Math.min(54, Math.floor(940 / (chars * 0.5)));
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: y - 120, height: 300, background: "linear-gradient(180deg, rgba(10,10,12,0) 0%, rgba(10,10,12,0.34) 45%, rgba(10,10,12,0.34) 60%, rgba(10,10,12,0) 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", gap: size * 0.28, whiteSpace: "nowrap", fontFamily: "Geist, Inter, sans-serif", fontWeight: 500, fontSize: size, letterSpacing: "-0.02em", lineHeight: 1.2, textShadow: "0 2px 12px rgba(0,0,0,0.35)" }}>
        {words.map((x, i) => (
          <span key={i} style={{ color: i < n ? (x.key ? ORANGE : "#FFFFFF") : "rgba(255,255,255,0.42)" }}>{x.w}</span>
        ))}
      </div>
    </>
  );
};

const Sky: React.FC<{ red?: boolean }> = ({ red }) => (
  <AbsoluteFill style={{ background: red ? "linear-gradient(180deg, #3A1512 0%, #6B2A1F 55%, #2A0F0D 100%)" : "linear-gradient(180deg, #A9CDEA 0%, #DCEAF3 55%, #EFE6D8 100%)" }} />
);


export const LiftLooks: React.FC = () => {
  const f = useCurrentFrame();
  const cabinY = 1 * FLOOR + 1.0;
  return (
    <AbsoluteFill>
      {f === 0 && (
        <>
          <Sky />
          <Scene>
            <Cam pos={[10.5, 6.0, 3.2]} target={[0, 5.4, -0.2]} fov={50} />
            <Building />
            <Rails />
            <Hoist cabinY={cabinY} />
            <MachineRoom />
            <Buffers />
            <Cabin y={cabinY} cut>
              <Character who="josh" anim="idle" t={1.2} p={[-0.3, 0, 0.3]} ry={1.1} />
              <Character who="elizabeth" anim="idle" t={2.0} p={[0.3, 0, -0.25]} ry={1.3} />
            </Cabin>
          </Scene>
          <Caption parts={["Lift", ["cable"], "tegipothe emavuthundhi?"]} said={3} />
        </>
      )}
      {f === 1 && (
        <>
          <Sky />
          <Scene>
            <Cam pos={[2.6, cabinY + 4.2, 3.2]} target={[0, cabinY + 3.4, 0]} fov={38} />
            <Building showFloors={false} />
            <Rails />
            <Hoist cabinY={cabinY} glow={1} />
            <Cabin y={cabinY} />
          </Scene>
          <Caption parts={["Lift", ["okka"], "cable meedha undadhu"]} />
        </>
      )}
      {f === 2 && (
        <>
          <Sky />
          <Scene>
            <Cam pos={[3.2, TOP + 1.9, 2.6]} target={[0.4, TOP + 0.85, 0]} fov={38} />
            <Building showFloors={false} />
            <Rails />
            <Hoist cabinY={TOP - 3.4} />
            <MachineRoom spin={0.6} trip={1} govGlow={1.2} />
          </Scene>
          <Caption parts={["Paina unna", ["governor"], "speed ni choosthundhi"]} said={3} />
        </>
      )}
      {f === 3 && (
        <>
          <Sky />
          <Scene dim={0.75}>
            <Cam pos={[2.4, cabinY - 1.0, 2.2]} target={[0.7, cabinY - 0.25, 0]} fov={40} />
            <Building showFloors={false} />
            <Rails />
            <Cabin y={cabinY} brake={1} />
            <Sparks at={[1.03, cabinY - 0.2, 0.05]} t={0.4} />
            <Sparks at={[-1.03, cabinY - 0.2, 0.05]} t={0.7} />
          </Scene>
          <Caption parts={[["Safety brakes"], "rails ni pattukuntayi"]} />
        </>
      )}
      {f === 4 && (
        <>
          <Sky />
          <Scene>
            <Cam pos={[3.2, PIT + 1.6, 3.6]} target={[0, PIT + 0.9, 0]} fov={42} />
            <Building showFloors={false} />
            <Rails />
            <Buffers squash={0.6} />
            <Cabin y={PIT + 1.18} />
          </Scene>
          <Caption parts={["Kinda", ["buffers"], "smooth ga aaputhayi"]} />
        </>
      )}
      {f === 5 && (
        <>
          <Sky red />
          <Scene dim={0.6}>
            <Cam pos={[0.6, 2 * FLOOR + 1.75, 4.6]} target={[0, 2 * FLOOR + 0.5, 0]} fov={52} />
            <Building doorOpen={(i) => (i === 2 ? 1 : 0)} />
            <Rails />
            <Cabin y={PIT + 1.2} light={0.3} />
            <Buffers />
            <Character who="lewis" anim="phone" t={3.0} p={[0.05, 2 * FLOOR, 1.75]} ry={Math.PI} />
            <pointLight position={[0, 2 * FLOOR + 1.6, 2.6]} intensity={5} distance={6} color="#FF5A3C" />
          </Scene>
          <Caption parts={["Cabin lekunda door", ["open"], "aithe…"]} said={4} />
        </>
      )}
      {f === 6 && (
        <>
          <Sky />
          <Scene>
            <Cam pos={[2.6, 1.9, 4.6]} target={[0, 0.7, 1.2]} fov={44} />
            <Building doorOpen={(i) => (i === 0 ? 1 : 0)} />
            <Rails />
            <Cabin y={FLOOR + 0.6} light={0.6} />
            <Buffers />
            <Character who="pete" anim="idle" t={1.5} p={[0.55, 0, 1.7]} ry={Math.PI + 0.5} />
          </Scene>
          <Caption parts={["Sariga", ["maintenance"], "cheyyakapovadam"]} />
        </>
      )}
    </AbsoluteFill>
  );
};
