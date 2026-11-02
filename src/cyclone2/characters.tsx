// Our two recurring characters, as illustrated toon 3D (same toon material + outline pass as everything else):
// Battu, the cheerful elder in a white shirt and dhoti with red-gold borders, a shawl, bead necklaces and the namam,
// and Chandu, in a green saree with a gold border, puff sleeves, a flower-ringed bun, bindi and bangles.
// Original caricatures built from costume cues (not likenesses); origin at the feet, ~1.1 units tall, facing +z.
import React, { useMemo } from "react";
import * as THREE from "three";
import { Ball, Box, Cyl, tm } from "./kit2";
import { V3 } from "./stage";

const SKIN_B = "#B9784F", SKIN_C = "#C98F69", WHITE = "#F7F4EC", RED = "#D23A2C", GOLD = "#E2AE3A", HAIR = "#1F1A1C";

// a limb from a joint: an upper part, a lower part and a hand; angles in radians (swing forward/back, raise sideways)
const Arm: React.FC<{ at: V3; side: number; raise: number; swing: number; bend: number; sleeve: string; skin: string; bangles?: boolean; children?: React.ReactNode }> = ({ at, side, raise, swing, bend, sleeve, skin, bangles, children }) => (
  <group position={at} rotation={[swing, 0, side * raise]}>
    <Cyl p={[0, -0.08, 0]} r0={0.05} r1={0.055} h={0.16} c={sleeve} />
    <group position={[0, -0.16, 0]} rotation={[bend, 0, 0]}>
      <Cyl p={[0, -0.085, 0]} r0={0.036} r1={0.042} h={0.17} c={skin} />
      {bangles ? <>{[0, 1, 2].map((i) => <mesh key={i} position={[0, -0.13 - i * 0.018, 0]} rotation={[Math.PI / 2, 0, 0]} material={tm(i === 1 ? "#1E9E4A" : GOLD)}><torusGeometry args={[0.042, 0.009, 6, 16]} /></mesh>)}</> : null}
      <Ball p={[0, -0.19, 0]} r={0.045} c={skin} />
      <group position={[0, -0.2, 0]}>{children}</group>
    </group>
  </group>
);

// a smile or a frown: an arc of a torus
const Arc: React.FC<{ p: V3; r: number; tube: number; c: string; flip?: boolean; arc?: number }> = ({ p, r, tube, c, flip, arc = Math.PI * 0.8 }) => (
  <mesh position={p} rotation={[0, 0, flip ? Math.PI / 2 - arc / 2 : -Math.PI / 2 - arc / 2]} material={tm(c)}><torusGeometry args={[r, tube, 6, 20, arc]} /></mesh>
);

export const Umbrella: React.FC<{ inside?: number }> = ({ inside = 0 }) => {
  const k = 1 - 2 * inside;                                   // 1 = open, −1 = blown inside out
  return (
    <group>
      <Cyl p={[0, 0.3, 0]} r0={0.012} h={0.62} c="#3A3F4C" />
      <mesh position={[0, 0.62, 0]} scale={[1, k, 1]} material={tm("#2B2F3B")}><coneGeometry args={[0.42, 0.17, 8, 1, true]} /></mesh>
      <Ball p={[0, 0.62 + 0.09 * k, 0]} r={0.025} c="#3A3F4C" />
      <mesh position={[0.05, 0.0, 0]} rotation={[0, 0, Math.PI]} material={tm("#7A4A2A")}><torusGeometry args={[0.05, 0.014, 6, 12, Math.PI]} /></mesh>
    </group>
  );
};

export type BattuPose = { t: number; dreamy?: number; shock?: number; reach?: number; holdUp?: number; lean?: number; wind?: number; umbrella?: number; inside?: number; push?: number; phone?: number };
export const Battu: React.FC<BattuPose & { p: V3; ry?: number; s?: number }> = ({ p, ry = 0, s = 1, t, dreamy = 1, shock = 0, reach = 0, holdUp = 1, lean = 0, wind = 1, umbrella = 1, inside = 0, push = 0, phone = 0 }) => {
  const flap = Math.sin(t * 9) * 0.12 * wind, sway = Math.sin(t * 1.8) * 0.03;
  const beads = useMemo(() => Array.from({ length: 22 }, (_, i) => i), []);
  return (
    <group position={p} rotation={[0, ry, 0]} scale={s}>
      <group rotation={[lean * 0.35, 0, sway + lean * 0.12]}>
        {/* sandals and feet */}
        {[-0.075, 0.075].map((x, i) => <group key={i}><Box p={[x, 0.012, 0.03]} s={[0.1, 0.024, 0.2]} c="#6B4026" /><Ball p={[x, 0.04, 0.07]} r={0.045} c={SKIN_B} s={[1, 0.6, 1.3]} /></group>)}
        {/* dhoti with its red-gold borders */}
        <Cyl p={[0, 0.31, 0]} r0={0.2} r1={0.165} h={0.54} c={WHITE} seg={24} />
        <Cyl p={[0, 0.075, 0]} r0={0.203} h={0.035} c={RED} seg={24} />
        <Cyl p={[0, 0.1, 0]} r0={0.201} h={0.016} c={GOLD} seg={24} />
        <Box p={[0.02, 0.32, 0.178]} s={[0.035, 0.5, 0.01]} c={RED} r={[-0.06, 0, 0]} />
        <Box p={[0.045, 0.32, 0.176]} s={[0.012, 0.5, 0.01]} c={GOLD} r={[-0.06, 0, 0]} />
        {/* shirt and round belly */}
        <Ball p={[0, 0.66, 0.02]} r={0.2} c={WHITE} s={[1, 1.05, 0.95]} />
        <Cyl p={[0, 0.82, 0]} r0={0.175} r1={0.15} h={0.18} c={WHITE} seg={24} />
        <Box p={[0, 0.84, 0.15]} s={[0.012, 0.12, 0.01]} c="#D9D4C8" />
        {/* shawl: across the chest from the left shoulder, its end flapping in the wind */}
        <Box p={[0.02, 0.72, 0.19]} s={[0.12, 0.5, 0.02]} c={WHITE} r={[0.05, 0, -0.62]} />
        <Box p={[0.075, 0.72, 0.2]} s={[0.022, 0.5, 0.012]} c={RED} r={[0.05, 0, -0.62]} />
        <group position={[0.18, 0.9, -0.02]} rotation={[0.2 + flap, 0, 0.15 + flap * 0.6]}>
          <Box p={[0, -0.22, -0.02]} s={[0.13, 0.44, 0.02]} c={WHITE} />
          <Box p={[0, -0.42, -0.012]} s={[0.13, 0.05, 0.022]} c={RED} />
          <Box p={[0, -0.39, -0.012]} s={[0.13, 0.014, 0.022]} c={GOLD} />
        </group>
        {/* bead necklaces */}
        {beads.map((i) => { const a = (i / 22) * Math.PI * 1.15 - Math.PI * 0.575; return <Ball key={`a${i}`} p={[Math.sin(a) * 0.12, 0.86 - Math.cos(a) * 0.1 + 0.05, 0.13 + Math.cos(a) * 0.04]} r={0.016} c={i % 2 ? "#8B2E22" : "#EAD9B4"} />; })}
        {beads.map((i) => { const a = (i / 22) * Math.PI * 1.15 - Math.PI * 0.575; return <Ball key={`b${i}`} p={[Math.sin(a) * 0.15, 0.82 - Math.cos(a) * 0.17 + 0.08, 0.15 + Math.cos(a) * 0.05]} r={0.014} c={i % 3 ? "#9A3426" : "#EAD9B4"} />; })}
        {/* arms: right holds the umbrella up (or reaches after it), left on the hip */}
        <Arm at={[-0.2, 0.88, 0]} side={-1} raise={0.35 + holdUp * 0.35 + reach * 0.9 - push * 0.45} swing={-holdUp * 1.9 - reach * 1.2 - push * 1.35} bend={-holdUp * 0.5 - reach * 0.1 - push * 0.15} sleeve={WHITE} skin={SKIN_B}>
          {umbrella > 0 ? <group rotation={[holdUp * 1.9, 0, 0]}><Umbrella inside={inside} /></group> : null}
          {phone > 0 ? <group rotation={[holdUp * 1.9, 0, 0]} position={[0, 0.02, 0.03]} scale={phone}><Box p={[0, 0.06, 0]} s={[0.1, 0.19, 0.018]} c="#1D2029" /><Box p={[0, 0.06, 0.011]} s={[0.085, 0.16, 0.004]} c="#2B3A63" emit={0.4} /><Box p={[0, 0.04, 0.014]} s={[0.04, 0.09, 0.004]} c="#3BD07A" emit={0.7} /></group> : null}
        </Arm>
        <Arm at={[0.2, 0.88, 0]} side={1} raise={0.25 + reach * 0.3 - push * 0.15} swing={0.25 - reach * 0.6 - push * 1.75} bend={-1.2 + reach * 0.8 + push * 1.05} sleeve={WHITE} skin={SKIN_B} />
        {/* head */}
        <group position={[0, 1.07, 0.01]} rotation={[-0.05 - dreamy * 0.12, dreamy * 0.25, dreamy * 0.12]}>
          <Cyl p={[0, -0.13, 0]} r0={0.06} h={0.06} c={SKIN_B} />
          <Ball p={[0, 0, 0]} r={0.165} c={SKIN_B} s={[1.05, 1, 1]} />
          <mesh position={[0, 0.02, -0.02]} rotation={[-0.75, 0, 0]} material={tm(HAIR)}><sphereGeometry args={[0.172, 24, 14, 0, Math.PI * 2, 0, 1.25]} /></mesh>
          {[-1, 1].map((x) => <React.Fragment key={x}><Ball p={[0.16 * x, -0.005, -0.01]} r={0.036} c={SKIN_B} /><Ball p={[0.15 * x, 0.04, -0.05]} r={0.05} c={HAIR} s={[0.6, 1, 1]} /></React.Fragment>)}
          {/* namam */}
          <Box p={[-0.022, 0.085, 0.152]} s={[0.014, 0.075, 0.01]} c="#FFFFFF" r={[-0.45, 0, 0.12]} />
          <Box p={[0.022, 0.085, 0.152]} s={[0.014, 0.075, 0.01]} c="#FFFFFF" r={[-0.45, 0, -0.12]} />
          <Box p={[0, 0.082, 0.155]} s={[0.01, 0.065, 0.01]} c="#E5322B" r={[-0.45, 0, 0]} />
          {/* eyes: happy dreaming arcs, or wide open in shock */}
          {shock > 0.5
            ? [-1, 1].map((x) => <React.Fragment key={x}><Ball p={[0.058 * x, 0.025, 0.148]} r={0.03} c="#FFFFFF" /><Ball p={[0.058 * x, 0.025, 0.175]} r={0.014} c="#1A1A22" /><Box p={[0.058 * x, 0.075, 0.15]} s={[0.05, 0.012, 0.01]} c={HAIR} r={[0, 0, -0.3 * x]} /></React.Fragment>)
            : [-1, 1].map((x) => <React.Fragment key={x}><Arc p={[0.058 * x, 0.018, 0.155]} r={0.024} tube={0.007} c="#1A1A22" flip /><Box p={[0.058 * x, 0.07, 0.15]} s={[0.05, 0.012, 0.01]} c={HAIR} r={[0, 0, 0.2 * x]} /></React.Fragment>)}
          <Ball p={[0, -0.02, 0.17]} r={0.032} c="#A9693F" />
          {[-1, 1].map((x) => <Ball key={x} p={[0.1 * x, -0.04, 0.13]} r={0.03} c="#E08A7A" s={[1, 0.6, 0.4]} />)}
          {shock > 0.5
            ? <Ball p={[0, -0.085, 0.15]} r={0.035} c="#5A1E22" s={[0.9, 1.1, 0.5]} />
            : <Arc p={[0, -0.06, 0.148]} r={0.06} tube={0.01} c="#5A1E22" arc={Math.PI * 0.75} />}
        </group>
      </group>
    </group>
  );
};

export type ChanduPose = { t: number; turn?: number; huff?: number; pack?: number; point?: number };
export const Chandu: React.FC<ChanduPose & { p: V3; ry?: number; s?: number }> = ({ p, ry = 0, s = 1, t, turn = 0, huff = 0, pack = 0, point = 0 }) => {
  const flowers = useMemo(() => Array.from({ length: 12 }, (_, i) => i), []);
  return (
    <group position={p} rotation={[0, ry + turn * 0.9, 0]} scale={s}>
      {/* saree skirt with pleats and a gold border */}
      <Cyl p={[0, 0.3, 0]} r0={0.19} r1={0.13} h={0.58} c="#17924A" seg={24} />
      <Cyl p={[0, 0.03, 0]} r0={0.192} h={0.04} c={GOLD} seg={24} />
      {[-0.04, 0, 0.04].map((x, i) => <Box key={i} p={[x, 0.3, 0.165 - Math.abs(x) * 0.3]} s={[0.012, 0.52, 0.01]} c="#0F7A3B" r={[-0.07, 0, 0]} />)}
      <Cyl p={[0, 0.61, 0]} r0={0.12} h={0.05} c={SKIN_C} />
      {/* blouse with puff sleeves */}
      <Cyl p={[0, 0.74, 0]} r0={0.13} r1={0.14} h={0.21} c="#157A3D" seg={24} />
      {[-1, 1].map((x) => <Ball key={x} p={[0.155 * x, 0.81, 0]} r={0.068} c="#1E9E4A" />)}
      {/* pallu over the left shoulder, falling behind */}
      <Box p={[0.02, 0.66, 0.15]} s={[0.13, 0.42, 0.02]} c="#1BA052" r={[0.08, 0, 0.55]} />
      <Box p={[-0.03, 0.66, 0.16]} s={[0.018, 0.42, 0.012]} c={GOLD} r={[0.08, 0, 0.55]} />
      <Box p={[0.15, 0.48, -0.14]} s={[0.16, 0.7, 0.02]} c="#1BA052" r={[0.15, 0, 0.05]} />
      {/* arms: crossed in a huff, or relaxed */}
      <Arm at={[-0.16, 0.8, 0]} side={-1} raise={0.15 + point * 1.1} swing={-0.5 * huff - 0.05 - pack * 0.95 - point * 0.6} bend={(-1.5 * huff - 0.2) * (1 - point) - pack * 0.45} sleeve="#1E9E4A" skin={SKIN_C} bangles />
      <Arm at={[0.16, 0.8, 0]} side={1} raise={0.15} swing={-0.45 * huff - 0.05 - pack * 0.95} bend={-1.45 * huff - 0.2 - pack * 0.45} sleeve="#1E9E4A" skin={SKIN_C} bangles />
      {/* necklace */}
      <mesh position={[0, 0.84, 0.06]} rotation={[1.2, 0, 0]} material={tm(GOLD)}><torusGeometry args={[0.07, 0.007, 6, 20, Math.PI]} /></mesh>
      {/* head: chin up and turned away when she's not having it */}
      <group position={[0, 0.99, 0]} rotation={[-0.18 * huff, turn * 0.5, 0.06 * huff]}>
        <Cyl p={[0, -0.12, 0]} r0={0.05} h={0.06} c={SKIN_C} />
        <Ball p={[0, 0, 0]} r={0.14} c={SKIN_C} s={[0.95, 1.05, 1]} />
        <mesh position={[0, 0.02, -0.01]} rotation={[-0.35, 0, 0]} material={tm("#2A1A14")}><sphereGeometry args={[0.148, 24, 14, 0, Math.PI * 2, 0, 1.45]} /></mesh>
        <Ball p={[0, 0.0, -0.15]} r={0.075} c="#2A1A14" />
        {flowers.map((i) => { const a = (i / 12) * Math.PI * 2; return <Ball key={i} p={[Math.cos(a) * 0.075, Math.sin(a) * 0.075, -0.17]} r={0.022} c="#FF7A2E" />; })}
        <Ball p={[0, 0.07, 0.135]} r={0.012} c="#C8202A" />
        {[-1, 1].map((x) => <React.Fragment key={x}>
          <Arc p={[0.05 * x, 0.015, 0.13]} r={0.02} tube={0.006} c="#1A1A22" flip={huff < 0.5} />
          <Box p={[0.05 * x, 0.055, 0.128]} s={[0.04, 0.01, 0.01]} c="#2A1A14" r={[0, 0, (huff > 0.5 ? -0.35 : 0.15) * x]} />
          <Ball p={[0.135 * x, -0.03, 0.0]} r={0.016} c={GOLD} />
        </React.Fragment>)}
        <Ball p={[0, -0.01, 0.14]} r={0.018} c="#B97E5C" />
        {huff > 0.5 ? <Ball p={[0, -0.06, 0.13]} r={0.022} c="#C2455A" s={[1.2, 0.5, 0.5]} /> : <Arc p={[0, -0.045, 0.128]} r={0.03} tube={0.007} c="#C2455A" arc={Math.PI * 0.6} />}
      </group>
    </group>
  );
};

// a puffy heart
const heartGeo = (() => {
  let g: THREE.ExtrudeGeometry | null = null;
  return () => {
    if (g) return g;
    const s = new THREE.Shape(); s.moveTo(0, -0.5); s.bezierCurveTo(-0.6, -0.05, -0.55, 0.45, -0.25, 0.45); s.bezierCurveTo(-0.05, 0.45, 0, 0.25, 0, 0.18);
    s.bezierCurveTo(0, 0.25, 0.05, 0.45, 0.25, 0.45); s.bezierCurveTo(0.55, 0.45, 0.6, -0.05, 0, -0.5);
    g = new THREE.ExtrudeGeometry(s, { depth: 0.18, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 3, curveSegments: 16 }); g.translate(0, 0, -0.09); return g;
  };
})();
export const Heart: React.FC<{ p: V3; s: number; c?: string; rz?: number }> = ({ p, s, c = "#FF4F86", rz = 0 }) => s > 0 ? <mesh geometry={heartGeo()} position={p} scale={s} rotation={[0, 0, rz]} material={tm(c)} /> : null;

// a cartoon thought bubble facing the camera: a puffy cloud ring around a pink dream, with trailing bubbles
export const ThoughtBubble: React.FC<{ p: V3; ry: number; k: number; from: V3; t: number; children?: React.ReactNode }> = ({ p, ry, k, from, t, children }) => {
  if (k <= 0) return null;
  const ring = Array.from({ length: 13 }, (_, i) => i);
  return (
    <>
      {[0.25, 0.5, 0.72].map((f, i) => {
        const q: V3 = [from[0] + (p[0] - from[0]) * f * 0.8, from[1] + (p[1] - 0.75 - from[1]) * f, from[2] + (p[2] - from[2]) * f * 0.8];
        return <Ball key={i} p={q} r={(0.045 + i * 0.03) * Math.min(1, k * 3 - i * 0.4)} c="#FFFFFF" />;
      })}
      <group position={p} rotation={[0, ry, 0]} scale={k}>
        <mesh position={[0, 0, -0.08]} material={tm("#FFE1EA")}><circleGeometry args={[0.72, 40]} /></mesh>
        {ring.map((i) => { const a = (i / 13) * Math.PI * 2; return <Ball key={i} p={[Math.cos(a) * 0.74, Math.sin(a) * 0.68, -0.05]} r={0.2 + 0.04 * Math.sin(i * 2.3)} c="#FFFFFF" />; })}
        {children}
        {[0, 1, 2].map((i) => { const ph = (t * 0.6 + i / 3) % 1; return <Heart key={i} p={[-0.45 + i * 0.42, -0.2 + ph * 0.9, 0.12]} s={0.09 * Math.sin(Math.PI * ph)} rz={Math.sin(t * 2 + i) * 0.3} />; })}
      </group>
    </>
  );
};
