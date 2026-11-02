// The worlds of the Leonardo film, each a toon diorama built around the real scans: his Florence workshop (inventions
// that move), the Louvre room (crowd, glass box, the 1911 theft), the Milan refectory (the Last Supper at full size, the
// wall cut open to show the flaking layers, a restorer on scaffold), a gallery, and the 2017 auction room.
import React, { useEffect, useLayoutEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { Ball, Box, Cyl } from "../cyclone2/kit2";
import { L1, SUN, V3 } from "../cyclone2/stage";
import { Character } from "../lift/people";

export type Art = { src: string; aspect: number };
export const SCANS: Record<string, Art> = {
  self: { src: "self", aspect: 0.696 }, mona: { src: "mona", aspect: 0.671 }, supper: { src: "supper", aspect: 1.919 },
  vitruvian: { src: "vitruvian", aspect: 0.735 }, ermine: { src: "ermine", aspect: 0.744 }, salvator: { src: "salvator", aspect: 0.769 },
};
const texCache = new Map<string, Promise<THREE.Texture>>();
const loadTex = (n: string) => {
  if (!texCache.has(n)) texCache.set(n, new THREE.TextureLoader().loadAsync(staticFile(`davinci/${n}.jpg`)).then((t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }));
  return texCache.get(n)!;
};
// a real scan on a canvas; `frame` draws a wood frame with a gilt lip; `opacity` fades it (the theft)
export const Scan: React.FC<{ n: keyof typeof SCANS; p: V3; h: number; ry?: number; rx?: number; frame?: boolean; opacity?: number; tint?: string }> = ({ n, p, h, ry = 0, rx = 0, frame = true, opacity = 1, tint = "#ffffff" }) => {
  const a = SCANS[n], w = h * a.aspect, f = 0.06 + h * 0.03;
  const [handle] = useState(() => delayRender(`scan ${n}`, { timeoutInMilliseconds: 120000 }));
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  const { advance } = useThree();
  useEffect(() => { loadTex(a.src).then(setTex); }, [a.src]);
  // release the frame only after the textured canvas has been committed and drawn
  useLayoutEffect(() => { if (!tex) return; advance(performance.now()); requestAnimationFrame(() => { advance(performance.now()); continueRender(handle); }); }, [tex, advance, handle]);
  return (
    <group position={p} rotation={[rx, ry, 0]}>
      {frame ? <><Box p={[0, 0, -0.03]} s={[w + f * 2, h + f * 2, 0.07]} c="#6B3F22" /><Box p={[0, 0, 0.005]} s={[w + 0.04, h + 0.04, 0.015]} c={opacity < 0.5 ? "#4A3A44" : "#D2A24C"} /></> : null}
      {tex && opacity > 0.01 ? (
        <mesh position={[0, 0, 0.02]}>
          <planeGeometry args={[w, h]} />
          <meshBasicMaterial key={tex.uuid} map={tex} color={tint} transparent opacity={opacity} toneMapped={false} />
        </mesh>
      ) : null}
    </group>
  );
};
export const Lights: React.FC = () => (
  <>
    <ambientLight intensity={1.15} />
    <directionalLight position={[SUN[0] * 20, SUN[1] * 20, SUN[2] * 20]} intensity={1.5} />
  </>
);
const Glow: React.FC<{ p: V3; r: number; c: string; o?: number }> = ({ p, r, c, o = 0.25 }) => (
  <mesh ref={L1} position={p}><circleGeometry args={[r, 40]} /><meshBasicMaterial color={c} transparent opacity={o} toneMapped={false} depthWrite={false} /></mesh>
);
const Floor: React.FC<{ x0: number; x1: number; z0: number; z1: number; a: string; b: string; tile?: number }> = ({ x0, x1, z0, z1, a, b, tile = 1 }) => (
  <>
    <Box p={[(x0 + x1) / 2, -0.06, (z0 + z1) / 2]} s={[x1 - x0, 0.12, z1 - z0]} c={a} />
    {Array.from({ length: Math.floor((x1 - x0) / tile) }, (_, i) => Array.from({ length: Math.floor((z1 - z0) / tile) }, (_, j) => (i + j) % 2 ? <Box key={`${i}-${j}`} p={[x0 + (i + 0.5) * tile, 0.003, z0 + (j + 0.5) * tile]} s={[tile * 0.98, 0.006, tile * 0.98]} c={b} /> : null))}
  </>
);
const Candle: React.FC<{ p: V3; t: number }> = ({ p, t }) => (
  <group position={p}>
    <Cyl p={[0, 0.03, 0]} r0={0.07} h={0.03} c="#8A6A3A" />
    <Cyl p={[0, 0.14, 0]} r0={0.025} h={0.2} c="#F3E6C8" />
    <Ball p={[0, 0.27 + 0.006 * Math.sin(t * 13), 0]} r={0.022} c="#FFC24A" s={[1, 1.6, 1]} emit={1} />
    <Glow p={[0, 0.27, 0.03]} r={0.28} c="#FFB04A" o={0.18} />
  </group>
);
const Gear: React.FC<{ p: V3; r: number; teeth: number; spin: number; c: string; rx?: number }> = ({ p, r, teeth, spin, c, rx = 0 }) => (
  <group position={p} rotation={[rx, 0, spin]}>
    <Cyl p={[0, 0, 0]} r0={r} h={0.05} rot={[Math.PI / 2, 0, 0]} c={c} seg={28} />
    <Cyl p={[0, 0, 0]} r0={r * 0.25} h={0.08} rot={[Math.PI / 2, 0, 0]} c="#3A2A1C" />
    {Array.from({ length: teeth }, (_, k) => { const a = (k / teeth) * Math.PI * 2; return <Box key={k} p={[Math.cos(a) * r, Math.sin(a) * r, 0]} s={[0.05, 0.05, 0.05]} r={[0, 0, a]} c={c} />; })}
  </group>
);

// ---------- 1. Leonardo's workshop, Florence ----------
// back wall at z = -3, the table at the centre, the easel right, inventions all around
export const Workshop: React.FC<{ t: number; easel?: number }> = ({ t, easel = 1 }) => {
  const flap = Math.sin(t * 3.2) * 0.45;
  return (
    <group>
      <Floor x0={-6} x1={6} z0={-3} z1={4} a="#B07A4E" b="#9C6A42" tile={0.8} />
      <Box p={[0, 2.4, -3.1]} s={[12, 4.8, 0.2]} c="#D9B98A" />
      <Box p={[-6.1, 2.4, 0.5]} s={[0.2, 4.8, 7]} c="#CFA977" />
      {[-4.5, -1.5, 1.5, 4.5].map((x) => <Box key={x} p={[x, 4.5, 0.4]} s={[0.25, 0.25, 7]} c="#6B4428" />)}
      <Box p={[0, 4.75, 0.4]} s={[12, 0.15, 7]} c="#7A5233" />
      {/* an arched window with daylight */}
      <Box p={[-3.6, 2.6, -2.98]} s={[1.3, 1.9, 0.04]} c="#9CD3F0" emit={0.7} />
      <Box p={[-3.6, 2.6, -2.95]} s={[0.06, 1.9, 0.04]} c="#6B4428" /><Box p={[-3.6, 2.6, -2.95]} s={[1.3, 0.06, 0.04]} c="#6B4428" />
      <Glow p={[-3.6, 1.6, -2.9]} r={1.6} c="#FFF2C8" o={0.18} />
      {/* shelves of jars and books on the back wall */}
      {[1.6, 2.3].map((y) => <Box key={y} p={[3.6, y, -2.85]} s={[2.4, 0.06, 0.4]} c="#6B4428" />)}
      {Array.from({ length: 9 }, (_, i) => <Box key={i} p={[2.6 + i * 0.24, 1.78, -2.85]} s={[0.16, 0.3 + (i % 3) * 0.05, 0.28]} c={["#9A3B2E", "#2F5F8A", "#C79A3A", "#4E7A3A"][i % 4]} />)}
      {Array.from({ length: 6 }, (_, i) => <Cyl key={i} p={[2.7 + i * 0.36, 2.45, -2.85]} r0={0.08} h={0.22} c={["#7FA8B8", "#C9A24A", "#A85A3A"][i % 3]} />)}
      {/* the big work table: drawings, a notebook, gears turning, candles */}
      <Box p={[0, 0.95, -0.6]} s={[3.2, 0.1, 1.4]} c="#7A5233" />
      {[[-1.5, -1.2], [1.5, -1.2], [-1.5, 0.0], [1.5, 0.0]].map(([x, z]) => <Box key={`${x}${z}`} p={[x, 0.45, z]} s={[0.12, 0.9, 0.12]} c="#5A3A22" />)}
      <Box p={[-0.6, 1.01, -0.5]} s={[0.9, 0.01, 0.6]} c="#EADBB8" r={[0, 0.2, 0]} />
      <Box p={[0.3, 1.02, -0.3]} s={[0.5, 0.03, 0.36]} c="#8A5A2E" r={[0, -0.3, 0]} />
      <Gear p={[0.9, 1.25, -0.9]} r={0.2} teeth={12} spin={t * 0.8} c="#B88A3A" />
      <Gear p={[1.3, 1.17, -0.9]} r={0.12} teeth={8} spin={-t * 1.33 + 0.2} c="#8A6A3A" />
      <Candle p={[-1.2, 1.0, -1.0]} t={t} /><Candle p={[1.35, 1.0, -0.2]} t={t + 1.3} />
      {/* the ornithopter: a bat-winged flying machine hanging from the beams, wings beating */}
      <group position={[-1.2, 3.4, -0.6]} rotation={[0, 0.5, 0]}>
        <Cyl p={[0, 0.6, 0]} r0={0.01} h={1.0} c="#3A2A1C" />
        <Box p={[0, 0, 0]} s={[0.25, 0.12, 1.1]} c="#8A6A3A" />
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.12, 0.04, 0]} rotation={[0, 0, s * flap]}>
            <Box p={[s * 0.9, 0, 0]} s={[1.8, 0.02, 0.06]} c="#5A3A22" />
            {[-0.3, 0, 0.3].map((z) => <Box key={z} p={[s * 0.75, 0, z]} s={[1.4, 0.015, 0.03]} c="#5A3A22" />)}
            <Box p={[s * 0.85, -0.01, 0]} s={[1.65, 0.008, 0.85]} c="#E8D7B0" />
          </group>
        ))}
      </group>
      {/* the aerial screw: a linen spiral on a mast, spinning (his "helicopter") */}
      <group position={[-3.4, 0, -1.4]}>
        <Cyl p={[0, 0.15, 0]} r0={0.8} h={0.3} c="#7A5233" />
        <Cyl p={[0, 1.2, 0]} r0={0.05} h={2.0} c="#5A3A22" />
        <group rotation={[0, t * 1.4, 0]}>
          {Array.from({ length: 16 }, (_, k) => { const a = (k / 16) * Math.PI * 2; return <Box key={k} p={[Math.cos(a) * 0.55, 0.8 + k * 0.07, Math.sin(a) * 0.55]} s={[0.55, 0.012, 0.36]} r={[0, -a, 0.35]} c={k % 2 ? "#EADBB8" : "#E0CFA5"} />; })}
        </group>
      </group>
      {/* a model of his armoured "tank" on the floor, its crank turning */}
      <group position={[2.9, 0, 0.6]} scale={0.8}>
        <Cyl p={[0, 0.35, 0]} r0={0.75} r1={0.15} h={0.6} c="#8A6A3A" seg={12} />
        <Cyl p={[0, 0.06, 0]} r0={0.8} h={0.12} c="#5A3A22" seg={12} />
        <Gear p={[0, 0.2, 0.82]} r={0.14} teeth={8} spin={t} c="#B88A3A" />
      </group>
      {/* his portrait (Francesco Melzi, red chalk) on the back wall above the table */}
      <Scan n="self" p={[0.9, 2.75, -2.95]} h={1.35} />
      <Glow p={[0.9, 2.9, -2.98]} r={1.2} c="#FFE7B8" o={0.16} />
      {/* unfinished canvases leaning on the wall */}
      {[0, 1, 2].map((k) => <Box key={k} p={[-5.6 + k * 0.12, 0.7, -2.4 + k * 0.5]} s={[0.05, 1.3 - k * 0.2, 0.9]} r={[0, 0, 0.18]} c={["#C9B48A", "#B89A6A", "#D8C59A"][k]} />)}
      {/* the easel with the Mona Lisa in progress */}
      <group position={[2.4, 0, -1.6]} rotation={[0, -0.35, 0]}>
        <Box p={[-0.45, 1.1, 0]} s={[0.07, 2.2, 0.07]} r={[-0.12, 0, 0.1]} c="#5A3A22" />
        <Box p={[0.45, 1.1, 0]} s={[0.07, 2.2, 0.07]} r={[-0.12, 0, -0.1]} c="#5A3A22" />
        <Box p={[0, 1.05, -0.35]} s={[0.07, 2.1, 0.07]} r={[0.3, 0, 0]} c="#5A3A22" />
        <Box p={[0, 0.72, 0.1]} s={[1.0, 0.06, 0.14]} c="#5A3A22" />
        <Scan n="mona" p={[0, 1.42, 0.13]} h={1.25} frame={false} opacity={easel} />
        {/* a palette and brushes on a stool */}
        <Cyl p={[0.9, 0.35, 0.5]} r0={0.25} h={0.7} c="#6B4428" seg={10} />
        <Cyl p={[0.9, 0.72, 0.5]} r0={0.2} h={0.02} c="#D9B98A" />
        {["#C0392B", "#2F5F8A", "#C79A3A", "#3E6B3A"].map((c, k) => <Ball key={c} p={[0.8 + k * 0.07, 0.74, 0.45 + (k % 2) * 0.08]} r={0.03} c={c} />)}
      </group>
    </group>
  );
};

// ---------- 2. The Louvre room: the Mona Lisa behind glass, a crowd, the 1911 theft ----------
// the painting wall at z = 0 centred on x = 0; visitors stand toward the camera
// `heist` = seconds into the 1911 sequence (overrides `stolen`), in beats: night, the painting tips off its hooks and drops
// away (1.6–2.6 s); a silhouette carries it out through a lit doorway (2.6–4.9); the empty wall with its four hooks and
// a pale dust mark (to 5.6); it slides back (5.6–6.2); daylight and the crowds (from 7.0)
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => { const c = clamp01(x); return c * c * (3 - 2 * c); };
// (the theft itself, up to `out`, is the Flow clip public/davinci/v07-theft.mp4 in Film.tsx; the 3D takes over after it)
export const HEIST = { off: 1.6, gone: 2.6, out: 5.0, back: 5.8, home: 6.3, crowd: 7.2 };
export const Louvre: React.FC<{ t: number; stolen?: number; crowd?: boolean; heist?: number }> = ({ t, stolen = 0, crowd = true, heist }) => {
  const H = heist ?? -1, on = H >= 0, B = HEIST;
  const night = on && H < B.back;
  const off = on ? ease((H - B.off) / (B.gone - B.off)) : 0, back = on ? ease((H - B.back) / (B.home - B.back)) : 1;
  const away = on ? (H < B.off ? 0 : H < B.back ? 1 : 1 - back) : stolen;
  // the painting: tipping forward off the hooks and dropping out of frame, then sliding back up into place
  const monaP: V3 = on && H < B.back ? [0, 1.9 - 1.6 * off * off, 0.08 + 0.7 * off] : on && H < B.home ? [0, 1.9 - 1.4 * (1 - back), 0.08 + 0.4 * (1 - back)] : [0, 1.9, 0.08];
  const monaRx = on && H < B.back ? -0.55 * off : 0;
  const monaO = on && H >= B.gone && H < B.back ? 0 : 1;
  const walk = clamp01((H - B.gone) / (B.out - B.gone));
  const tp: V3 = [1.6 + 5.9 * walk, 0, 2.8 + 1.7 * walk];
  return (
    <group>
      <Floor x0={-8} x1={8} z0={0} z1={10} a="#A87A50" b="#946A44" tile={0.6} />
      <Box p={[0, 3, -0.15]} s={[16, 6, 0.3]} c="#3B5578" />
      <Box p={[0, 1.9, -0.0]} s={[3.6, 3.4, 0.06]} c="#2C3E58" />
      {[-7.9, 7.9].map((x) => <Box key={x} p={[x, 3, 5]} s={[0.2, 6, 10]} c="#4A6488" />)}
      <Box p={[0, 6.0, 5]} s={[16, 0.2, 10]} c="#EDE4D3" />
      {Array.from({ length: 5 }, (_, i) => <Box key={i} p={[0, 5.85, 1 + i * 2]} s={[14, 0.12, 0.5]} c="#F6F0E4" emit={night ? 0 : 0.4} />)}
      {/* tall windows on the left wall; at night, moonlight falls through them in shafts */}
      {[2.5, 6.5].map((z) => <Box key={z} p={[-7.78, 3.0, z]} s={[0.04, 3.2, 1.4]} c={night ? "#7FA6E0" : "#CDE6F5"} emit={0.7} />)}
      {night ? [2.5, 6.5].map((z) => (
        <mesh key={z} ref={L1} position={[-5.6, 1.6, z]} rotation={[0, Math.PI / 2, -0.62]}>
          <planeGeometry args={[1.4, 6.5]} /><meshBasicMaterial color="#9CC0F5" transparent opacity={0.16} toneMapped={false} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      )) : null}
      {/* the doorway on the right wall, lit from the corridor beyond */}
      <Box p={[7.76, 1.45, 4.5]} s={[0.1, 2.9, 1.5]} c={night ? "#FFD79A" : "#1B2436"} emit={night ? 1 : 0} />
      {night ? <Glow p={[7.6, 1.4, 4.5]} r={2.2} c="#FFD79A" o={0.12} /> : null}
      <Scan n="ermine" p={[-5.2, 2.3, 0.05]} h={1.4} /><Scan n="salvator" p={[5.2, 2.3, 0.05]} h={1.4} />
      <Scan n="mona" p={monaP} rx={monaRx} h={1.1} opacity={on ? monaO : 1 - away} />
      {/* once it is off the wall: four bare hooks and the pale rectangle where it hung */}
      {away > 0.02 ? (
        <>
          <Box p={[0, 1.9, 0.035]} s={[0.92, 1.3, 0.005]} c="#3E5476" />
          {[[-0.4, 2.5], [0.4, 2.5], [-0.4, 1.3], [0.4, 1.3]].map(([x, y]) => <Cyl key={`${x}${y}`} p={[x, y, 0.07]} r0={0.028} h={0.1} rot={[Math.PI / 2, 0, 0]} c="#D8B45A" />)}
        </>
      ) : null}
      {!on && away < 0.5 ? <mesh ref={L1} position={[0, 1.9, 0.45]}><boxGeometry args={[1.3, 1.5, 0.7]} /><meshBasicMaterial color="#BFE3F2" transparent opacity={0.12} toneMapped={false} depthWrite={false} /></mesh> : null}
      {!night ? <Glow p={[0, 2.1, 0.02]} r={1.5} c="#FFE7B8" o={0.14} /> : null}
      {on ? null : Array.from({ length: 9 }, (_, i) => { const a = -0.9 + i * 0.225; return <Box key={i} p={[Math.sin(a) * 3, 0.5, 0.6 + Math.cos(a) * 1.6]} s={[0.7, 0.9, 0.12]} r={[0, a, 0]} c="#5A3A22" />; })}
      {crowd || (on && H > B.crowd) ? (
        <>
          <Character toon who="lewis" anim="phone" t={1.0 + t * 0.4} p={[-1.0, 0, 3.4]} ry={Math.PI + 0.15} />
          <Character toon who="megan" anim="idle" t={0.8 + t * 0.4} p={[0.3, 0, 3.7]} ry={Math.PI - 0.1} />
          <Character toon who="josh" anim="lookaround" t={1.5 + t * 0.4} p={[1.4, 0, 3.3]} ry={Math.PI - 0.3} />
          <Character toon who="elizabeth" anim="idle" t={2.0 + t * 0.4} p={[-2.1, 0, 4.0]} ry={Math.PI + 0.3} />
          <Character toon who="pete" anim="idle" t={0.4 + t * 0.4} p={[2.4, 0, 4.2]} ry={Math.PI - 0.5} />
        </>
      ) : null}
      {/* the thief: a black silhouette against the lit doorway, the painting under his arm wrapped in his white smock */}
      {on && H >= B.gone && H < B.out ? (
        <group position={tp} rotation={[0, Math.atan2(5.9, 1.7), 0]}>
          <Character who="lewis" anim="walk" t={H * 1.1} p={[0, 0, 0]} flat="#0B0E18" />
          <Box p={[0.3, 1.02, 0.05]} s={[0.1, 0.8, 0.56]} c="#F2EDE2" />
        </group>
      ) : null}
    </group>
  );
};

// ---------- 3. The refectory of Santa Maria delle Grazie, Milan ----------
// the Last Supper on the end wall at z = 0 at its real size (8.8 m × 4.6 m), the hall running toward the camera;
// `cut` opens the wall beside it into its layers, `flake` drops paint; `restorer` stands on a scaffold
export const Refectory: React.FC<{ t: number; cut?: number; flake?: number; restorer?: boolean }> = ({ t, cut = 0, flake = 0, restorer }) => (
  <group>
    <Floor x0={-6} x1={6} z0={0} z1={22} a="#C2A27A" b="#A88A64" tile={1.0} />
    <Box p={[0, 4, -0.2]} s={[12, 8, 0.4]} c="#E2CFAE" />
    {[-6.1, 6.1].map((x) => <Box key={x} p={[x, 4, 11]} s={[0.2, 8, 22]} c="#D6C19C" />)}
    {/* the vault: ribs across the hall */}
    {Array.from({ length: 7 }, (_, i) => <Box key={i} p={[0, 7.6, 2 + i * 3]} s={[12, 0.35, 0.4]} c="#B89A72" />)}
    <Box p={[0, 7.9, 11]} s={[12, 0.2, 22]} c="#EADBC0" />
    {/* lunettes over the painting and high windows */}
    {[-3, 0, 3].map((x) => <Cyl key={x} p={[x, 6.6, 0.02]} r0={1.2} h={0.05} rot={[Math.PI / 2, 0, 0]} c="#CDB48A" seg={24} />)}
    {[4, 10, 16].map((z) => <Box key={z} p={[-5.98, 5.8, z]} s={[0.04, 1.6, 1.0]} c="#9CD3F0" emit={0.6} />)}
    {/* long monks' tables down both sides */}
    {[-4, 4].map((x) => <group key={x}><Box p={[x, 0.78, 10]} s={[1.0, 0.08, 14]} c="#7A5233" />{[4, 10, 16].map((z) => <Box key={z} p={[x, 0.38, z]} s={[0.8, 0.76, 0.1]} c="#5A3A22" />)}</group>)}
    <Scan n="supper" p={[0, 3.3, 0.02]} h={4.6} frame={false} tint={cut > 0 ? "#E8DCC8" : "#ffffff"} />
    {/* the wall cut open beside the painting: stone, rough plaster, the gesso ground, then thin tempera paint */}
    {cut > 0 ? (
      <group position={[4.9, 3.3, 0]}>
        {([["#8C8579", 0.4, -0.25], ["#D8C8A8", 0.08, 0.0], ["#F4EEE0", 0.03, 0.06], ["#B5543A", 0.012, 0.085]] as [string, number, number][]).map(([c, d, z], k) => (
          <Box key={k} p={[0.1 * k * cut, 0, z + 0.25 * k * cut]} s={[1.6, 2.6, d]} c={c} />
        ))}
        {/* moisture rising through the stone */}
        {Array.from({ length: 5 }, (_, k) => <Ball key={k} p={[-0.6 + k * 0.3, -1.2 + ((t * 0.6 + k * 0.37) % 1) * 2.4, 0.05]} r={0.04} c="#4FA8E0" emit={0.6} />)}
      </group>
    ) : null}
    {/* paint flakes curling off and falling */}
    {flake > 0 ? Array.from({ length: 26 }, (_, k) => {
      const ph = (t * 0.35 + k * 0.137) % 1;
      return <Box key={k} p={[-3.8 + ((k * 2.9) % 7.6), 5.2 - ph * 5.0, 0.15 + ph * 0.6]} s={[0.06, 0.05, 0.005]} r={[ph * 6, k, ph * 4]} c={["#B5543A", "#3E5F8A", "#C9A24A", "#E8DCC8"][k % 4]} />;
    }) : null}
    {restorer ? (
      <group position={[1.2, 0, 1.4]}>
        {/* a scaffold tower with a deck, the restorer on it with a lamp */}
        {[[-0.7, -0.5], [0.7, -0.5], [-0.7, 0.5], [0.7, 0.5]].map(([x, z]) => <Box key={`${x}${z}`} p={[x, 1.1, z]} s={[0.06, 2.2, 0.06]} c="#9AA6B8" />)}
        <Box p={[0, 2.2, 0]} s={[1.6, 0.08, 1.2]} c="#7A5233" />
        <Box p={[0, 1.1, 0.5]} s={[1.4, 0.04, 0.04]} r={[0, 0, 0.7]} c="#9AA6B8" />
        <Character toon who="pete" anim="inspect" t={1.2 + t * 0.3} p={[0, 2.24, -0.1]} ry={Math.PI} />
        <Cyl p={[0.6, 2.7, -0.4]} r0={0.1} r1={0.04} h={0.2} rot={[0.9, 0, 0]} c="#2A2D36" />
        <Glow p={[0.2, 3.4, -1.3]} r={0.9} c="#FFF2C8" o={0.22} />
      </group>
    ) : null}
  </group>
);

// ---------- 4. A gallery wall (Vitruvian Man, Lady with an Ermine) with visitors ----------
export const Gallery: React.FC<{ t: number; ring?: number }> = ({ t, ring = 0 }) => (
  <group>
    <Floor x0={-8} x1={8} z0={0} z1={8} a="#B9875A" b="#A47650" tile={0.7} />
    <Box p={[-3, 2.5, -0.15]} s={[6, 5, 0.3]} c="#3B3F86" />
    <Box p={[3, 2.5, -0.15]} s={[6, 5, 0.3]} c="#5C3A72" />
    <Box p={[0, 2.5, 0]} s={[0.4, 5, 0.12]} c="#F1E9DA" />
    <Box p={[0, 5.0, 4]} s={[16, 0.12, 8]} c="#EDE4D3" />
    <Scan n="vitruvian" p={[-3, 2.0, 0.05]} h={1.7} /><Glow p={[-3, 2.3, 0.0]} r={1.5} c="#FFE7B8" o={0.12} />
    <Scan n="ermine" p={[3, 2.0, 0.05]} h={1.7} /><Glow p={[3, 2.3, 0.0]} r={1.5} c="#FFE7B8" o={0.12} />
    {/* the circle and square lifting off the drawing into the room */}
    {ring > 0 ? (
      <group position={[-3, 1.98, 0.1 + ring * 0.5]} rotation={[0, ring * 0.5 * Math.sin(t * 0.8), 0]}>
        <mesh ref={L1}><torusGeometry args={[0.47, 0.02, 10, 80]} /><meshBasicMaterial color="#FF5A1F" toneMapped={false} /></mesh>
        {[[0, 0.36, 0.82, 0.03], [0, -0.43, 0.82, 0.03], [-0.41, -0.035, 0.03, 0.82], [0.41, -0.035, 0.03, 0.82]].map(([x, y, w, h], k) => (
          <mesh key={k} ref={L1} position={[x, y, 0]}><boxGeometry args={[w, h, 0.03]} /><meshBasicMaterial color="#2F9BFF" toneMapped={false} /></mesh>
        ))}
      </group>
    ) : null}
    <Box p={[3, 0.45, 2.6]} s={[1.8, 0.1, 0.6]} c="#3B2A20" />
    <Character toon who="megan" anim="idle" t={0.6 + t * 0.4} p={[2.4, 0, 2.2]} ry={Math.PI - 0.2} />
    <Character toon who="josh" anim="lookaround" t={1.2 + t * 0.4} p={[-2.2, 0, 2.6]} ry={Math.PI + 0.3} />
  </group>
);

// ---------- 5. The auction room, New York 2017 ----------
export const Auction: React.FC<{ t: number }> = ({ t }) => (
  <group>
    <Floor x0={-7} x1={7} z0={-1} z1={10} a="#5A2E3A" b="#4E2832" tile={1.2} />
    <Box p={[0, 3, -1.15]} s={[14, 6, 0.3]} c="#1E2A44" />
    <Box p={[0, 5.9, 4.5]} s={[14, 0.2, 11]} c="#E9E2D6" />
    {Array.from({ length: 6 }, (_, i) => <Cyl key={i} p={[-5 + i * 2, 5.7, 3]} r0={0.25} h={0.2} c="#F6F0E4" emit={0.6} />)}
    {/* the painting on a velvet easel, the rostrum, the price board */}
    <Box p={[-1.6, 1.0, -0.6]} s={[1.9, 2.0, 0.3]} c="#7A2E3A" />
    <Scan n="salvator" p={[-1.6, 2.35, -0.35]} h={1.6} /><Glow p={[-1.6, 2.5, -0.5]} r={1.6} c="#FFE7B8" o={0.16} />
    <Box p={[1.8, 0.6, -0.2]} s={[1.1, 1.2, 0.7]} c="#3B2A20" />
    <Box p={[1.8, 1.25, -0.2]} s={[1.2, 0.08, 0.8]} c="#5A3A22" />
    <Character toon who="josh" anim="button" t={0.8 + t * 0.4} p={[1.8, 0, -0.75]} />
    <Box p={[4.3, 3.2, -0.95]} s={[2.6, 1.3, 0.1]} c="#101722" />
    {/* rows of bidders' chairs, some bidders standing with paddles and phones */}
    {Array.from({ length: 4 }, (_, r) => Array.from({ length: 6 }, (_, c) => (
      <group key={`${r}${c}`} position={[-3.75 + c * 1.5, 0, 3 + r * 1.4]}>
        <Box p={[0, 0.45, 0]} s={[0.5, 0.06, 0.5]} c="#7A2E3A" /><Box p={[0, 0.75, 0.24]} s={[0.5, 0.6, 0.06]} c="#7A2E3A" />
        <Box p={[0, 0.22, 0]} s={[0.04, 0.44, 0.04]} c="#C9A24A" />
      </group>
    )))}
    <Character toon who="lewis" anim="phone" t={1.0 + t * 0.4} p={[-3.0, 0, 2.2]} ry={Math.PI - 0.3} />
    <Character toon who="elizabeth" anim="idle" t={0.4 + t * 0.4} p={[0.2, 0, 2.4]} ry={Math.PI} />
    <Character toon who="megan" anim="nervous" t={0.9 + t * 0.4} p={[3.2, 0, 2.3]} ry={Math.PI + 0.3} />
  </group>
);
