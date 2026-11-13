// The water motor taken apart (the "anatomy" view, in our premium 3D, kathavitu template): 11 assemblies stacked
// along the shaft axis (vertical), one highlighted and the rest ghosted to clean white silhouettes. Clarity comes from
// a warm-white studio, real materials, and a thin dark outline on every part edge (light grey on the ghosts).
// Units: decimetres (1 = 10 cm). A typical 0.5-1 HP single-phase home monoblock.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { KalLight } from "../../kaleshwaram/src/env";
import { DowLook, SceneProps } from "../../dowleswaram/src/kit";
import { MotorMats as M, voluteOutline } from "./MotorLooks";
import { Bearing as BearingD, ClosedImpeller, EndShield, Stator as StatorD, useParts } from "./Parts";

const GHOST = new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.7, transparent: true, opacity: 0.3, depthWrite: false });
const GHOST_D = new THREE.MeshStandardMaterial({ color: "#8FA3BC", roughness: 0.3, metalness: 0.2, transparent: true, opacity: 0.12, depthWrite: false });
const EDGE_GD = new THREE.LineBasicMaterial({ color: "#5D6B7C", transparent: true, opacity: 0.55 });
const DARK = { on: false };
const std = (c: string, r = 0.5, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const BLUE = std("#2E63B8", 0.38, 0.2), BLUE_D = std("#234E92", 0.45, 0.2), PLASTIC = std("#232528", 0.5), CARBON = std("#151515", 0.4);
const CAP = std("#F1EFEA", 0.35), BAND = std("#C23B2E", 0.5), STEEL = std("#C3C8CE", 0.22, 0.95), ALU = std("#D5D9DD", 0.3, 0.8);
const BRASS = std("#D2A04A", 0.28, 0.9), COPPER = std("#D07A3C", 0.28, 0.9), CORE = std("#4E545B", 0.45, 0.7), BOLT = std("#9EA4AA", 0.3, 0.9);
const EDGE = new THREE.LineBasicMaterial({ color: "#14161A", transparent: true, opacity: 0.6 });
const EDGE_G = new THREE.LineBasicMaterial({ color: "#B4ADA2", transparent: true, opacity: 0.7 });
export const PARTS = ["Fan cover", "Cooling fan", "Rear bearing", "Stator", "Rotor + shaft", "Capacitor", "Front bearing", "Mechanical seal", "Impeller", "Volute casing", "Foot valve"];
// assembled positions along the axis (y, dm, bottom = fan end) and the extra lift each part gets when exploded
const Y0 = [-2.3, -1.95, -1.55, 0, 0, 0.2, 1.45, 1.75, 2.15, 2.15, 4.2];
const EX = [-4.6, -3.7, -2.8, -1.0, 0.9, 0, 2.4, 3.2, 4.1, 5.2, 7.4];

type G = (m: THREE.Material) => THREE.Material;
// every mesh under a part gets its outline once (dark on solid parts, light grey on ghosts)
const Part: React.FC<{ i: number; e: number; focus: number | null; children: (g: G) => React.ReactNode; x?: number }> = ({ i, e, focus, children, x = 0 }) => {
  const ghost = focus !== null && focus !== i, g: G = (m) => (ghost ? (DARK.on ? GHOST_D : GHOST) : m), ref = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    ref.current?.traverse((o) => {
      const m = o as THREE.Mesh; if (!m.isMesh || m.userData.edged) return; m.userData.edged = true;
      const l = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 28), ghost ? (DARK.on ? EDGE_GD : EDGE_G) : EDGE); l.raycast = () => {}; m.add(l);
    });
  });
  return <group ref={ref} position={[x, Y0[i] + EX[i] * e, 0]}>{children(g)}</group>;
};
const Bolts: React.FC<{ g: G; r: number; y: number; n?: number; s?: number }> = ({ g, r, y, n = 4, s = 0.07 }) => <>{Array.from({ length: n }, (_, k) => { const a = (k / n) * Math.PI * 2 + 0.4; return <mesh key={k} material={g(BOLT)} position={[Math.cos(a) * r, y, Math.sin(a) * r]}><cylinderGeometry args={[s, s, 0.08, 6]} /></mesh>; })}</>;
// a ball bearing: outer race, inner race, balls between
const Bearing: React.FC<{ g: G; y: number }> = ({ g, y }) => <group position={[0, y, 0]}>
  <mesh material={g(STEEL)} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.3, 0.05, 10, 40]} /></mesh>
  <mesh material={g(STEEL)} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.17, 0.04, 10, 40]} /></mesh>
  {Array.from({ length: 9 }, (_, k) => { const a = (k / 9) * Math.PI * 2; return <mesh key={k} material={g(STEEL)} position={[Math.cos(a) * 0.235, 0, Math.sin(a) * 0.235]}><sphereGeometry args={[0.05, 12, 8]} /></mesh>; })}
</group>;

export const explodedScene = (o: { e: number | ((t: number) => number); focus: number | null; rpm?: number; dark?: boolean }): React.FC<SceneProps> => ({ ka, t }) => {
  DARK.on = o.dark !== false; const P = useParts();
  const geo = useMemo(() => {
    const vol = new THREE.ExtrudeGeometry(voluteOutline(0.9, 0.42), { depth: 0.55, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 }); vol.rotateX(-Math.PI / 2); vol.translate(0, -0.27, 0);
    const spring = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 60 }, (_, i) => new THREE.Vector3(Math.cos(i * 0.6) * 0.22, i * 0.005, Math.sin(i * 0.6) * 0.22))), 120, 0.018, 6, false);
    return { vol, spring };
  }, []);
  const spin = ((o.rpm ?? 0) / 60) * Math.PI * 2 * t * 0.004;   // shown slowed so the parts read
  const e = typeof o.e === "function" ? o.e(t) : o.e, f = o.focus;
  return (
    <>
      {o.dark !== false ? <>
        <KalLight a={ka} at={[0, 0, 0, 0, 0.5, 0]} az={2.0} span={12} sun={2.0} exposure={0.8} minEl={0.62} env={0.55} sky={0} />
        <directionalLight position={[-10, 5, -12]} intensity={4.5} color="#9CC4FF" />
        <directionalLight position={[12, 3, -8]} intensity={2.6} color="#FFD2A6" />
        <mesh><sphereGeometry args={[90, 32, 16]} /><meshBasicMaterial color="#14171C" side={THREE.BackSide} /></mesh>
      </> : <>
        <KalLight a={ka} at={[0, 0, 0, 0, 0.5, 0]} az={2.0} span={12} sun={2.8} exposure={0.78} minEl={0.62} env={0.9} sky={0} />
        <directionalLight position={[-12, 6, -10]} intensity={1.4} color="#DCE8FF" />
        <mesh><sphereGeometry args={[90, 32, 16]} /><meshBasicMaterial color="#F4F1EB" side={THREE.BackSide} /></mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -7.4, 0]} receiveShadow><circleGeometry args={[30, 64]} /><shadowMaterial opacity={0.16} /></mesh>
      </>}
      {/* 1 fan cover: a grille cup (rings + spokes) */}
      <Part i={0} e={e} focus={f}>{(g) => <>
        <mesh material={g(P.paint)} castShadow><cylinderGeometry args={[1.02, 1.02, 0.42, 56, 1, true]} /></mesh>
        {[0.2, 0.36, 0.52, 0.68, 0.84].map((r) => <mesh key={r} material={g(P.paint)} position={[0, -0.21, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[r, 0.022, 6, 48]} /></mesh>)}
        {Array.from({ length: 8 }, (_, k) => <mesh key={k} material={g(P.paint)} position={[0, -0.21, 0]} rotation={[0, (k * Math.PI) / 8, 0]}><boxGeometry args={[2.0, 0.03, 0.04]} /></mesh>)}
      </>}</Part>
      {/* 2 cooling fan: hub + 8 swept blades */}
      <Part i={1} e={e} focus={f}>{(g) => <group rotation={[0, spin * 2, 0]}>
        <mesh material={g(PLASTIC)}><cylinderGeometry args={[0.24, 0.24, 0.26, 24]} /></mesh>
        {Array.from({ length: 8 }, (_, k) => <mesh key={k} material={g(PLASTIC)} position={[Math.cos(k * 0.785) * 0.58, 0, Math.sin(k * 0.785) * 0.58]} rotation={[0, -k * 0.785, 0.45]} castShadow><boxGeometry args={[0.66, 0.24, 0.035]} /></mesh>)}
      </group>}</Part>
      {/* 3 rear end shield (cast) + its ball bearing */}
      <Part i={2} e={e} focus={f}>{(g) => <><group scale={[1, 1, 1]}>{g(P.paint) === P.paint ? <EndShield m={P} /> : <mesh material={g(P.paint)}><cylinderGeometry args={[1.1, 1.1, 0.3, 48]} /></mesh>}</group>
        <group position={[0, 0.6, 0]}>{g(P.steel) === P.steel ? <BearingD m={P} /> : null}</group></>}</Part>
      {/* 4 stator: the detailed slotted core, copper end windings, finned frame (quarter cut), nameplate, terminal box */}
      <Part i={3} e={e} focus={f}>{(g) => g(P.paint) === P.paint ? <StatorD m={P} /> : <mesh material={g(P.paint)}><cylinderGeometry args={[1.12, 1.12, 2.4, 48]} /></mesh>}</Part>
      {/* 5 rotor + shaft: laminated drum with skewed bars, aluminium end rings with cooling fins, keyed shaft (spins) */}
      <Part i={4} e={e} focus={f}>{(g) => <group rotation={[0, spin, 0]}>
        <mesh material={g(P.lam)} castShadow><cylinderGeometry args={[0.6, 0.6, 2.0, 48]} /></mesh>
        {Array.from({ length: 24 }, (_, k) => { const a = (k / 24) * Math.PI * 2; return <mesh key={k} material={g(P.zinc)} position={[Math.cos(a) * 0.605, 0, Math.sin(a) * 0.605]} rotation={[0.2, -a, 0]}><boxGeometry args={[0.04, 2.0, 0.06]} /></mesh>; })}
        {[-1.04, 1.04].map((y) => <React.Fragment key={y}><mesh material={g(P.zinc)} position={[0, y, 0]}><cylinderGeometry args={[0.62, 0.62, 0.1, 48]} /></mesh>
          {Array.from({ length: 10 }, (_, k) => <mesh key={k} material={g(P.zinc)} position={[Math.cos(k * 0.628) * 0.45, y + Math.sign(y) * 0.12, Math.sin(k * 0.628) * 0.45]} rotation={[0, -k * 0.628, 0]}><boxGeometry args={[0.03, 0.16, 0.22]} /></mesh>)}</React.Fragment>)}
        <mesh material={g(P.steel)}><cylinderGeometry args={[0.12, 0.12, 4.6, 24]} /></mesh>
        <mesh material={g(P.steel)} position={[0.12, 2.0, 0]}><boxGeometry args={[0.04, 0.4, 0.06]} /></mesh>
      </group>}</Part>
      {/* 6 capacitor: can, red band, terminals, cable gland */}
      <Part i={5} e={e} focus={f} x={1.55 + 1.6 * e}>{(g) => <>
        <mesh material={g(CAP)} castShadow><cylinderGeometry args={[0.3, 0.3, 0.9, 32]} /></mesh>
        <mesh material={g(BAND)} position={[0, 0.15, 0]}><cylinderGeometry args={[0.305, 0.305, 0.14, 32]} /></mesh>
        <mesh material={g(PLASTIC)} position={[0, 0.5, 0]}><cylinderGeometry args={[0.31, 0.31, 0.1, 32]} /></mesh>
        {[-0.11, 0.11].map((x) => <mesh key={x} material={g(P.copper)} position={[x, 0.61, 0]}><boxGeometry args={[0.05, 0.14, 0.05]} /></mesh>)}
      </>}</Part>
      {/* 7 front end shield (cast, flipped) + ball bearing */}
      <Part i={6} e={e} focus={f}>{(g) => <>{g(P.paint) === P.paint ? <EndShield m={P} flip /> : <mesh material={g(P.paint)}><cylinderGeometry args={[1.1, 1.1, 0.3, 48]} /></mesh>}
        <group position={[0, -0.6, 0]}>{g(P.steel) === P.steel ? <BearingD m={P} /> : null}</group></>}</Part>
      {/* 8 mechanical seal: carbon face + steel face + spring */}
      <Part i={7} e={e} focus={f}>{(g) => <>
        <mesh material={g(CARBON)} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.22, 0.06, 12, 32]} /></mesh>
        <mesh material={g(P.steel)} position={[0, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.24, 0.05, 12, 32]} /></mesh>
        <mesh geometry={geo.spring} material={g(P.steel)} position={[0, 0.14, 0]} />
      </>}</Part>
      {/* 9 closed impeller (spins) */}
      <Part i={8} e={e} focus={f}>{(g) => <group rotation={[0, spin, 0]}>{g(P.brass) === P.brass ? <ClosedImpeller m={P} /> : <mesh material={g(P.brass)}><cylinderGeometry args={[0.78, 0.78, 0.3, 48]} /></mesh>}</group>}</Part>
      {/* 10 volute casing + bolted delivery flange */}
      <Part i={9} e={e} focus={f}>{(g) => <>
        <mesh geometry={geo.vol} material={g(P.paint)} castShadow receiveShadow />
        <mesh material={g(P.paint)} position={[1.18, 0, 0.6]} rotation={[0, 0, 0]}><cylinderGeometry args={[0.32, 0.32, 0.12, 32]} /></mesh>
        <mesh material={g(P.steel)} position={[0, 0.34, 0]}><cylinderGeometry args={[0.36, 0.36, 0.06, 32]} /></mesh>
        <Bolts g={g} r={0.3} y={0.38} s={0.04} />
      </>}</Part>
      {/* 11 foot valve: strainer body + slots + brass flap */}
      <Part i={10} e={e} focus={f}>{(g) => <>
        <mesh material={g(M.iron)} castShadow><cylinderGeometry args={[0.38, 0.38, 0.7, 32]} /></mesh>
        {Array.from({ length: 4 }, (_, k) => <mesh key={k} material={g(PLASTIC)} position={[0, -0.22 + k * 0.12, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.385, 0.014, 4, 40]} /></mesh>)}
        <mesh material={g(P.brass)} position={[0, 0.42, 0]}><cylinderGeometry args={[0.3, 0.3, 0.05, 32]} /></mesh>
      </>}</Part>
    </>
  );
};

const CAM: number[] = [21.5, 9.0, 28.5, 0, -1.6, 0, 40, 0.0], CAM_RUN: number[] = [11.4, 3.4, 14.8, 0, -1.7, 0, 40, 0.0];
// where each part sits (exploded by e), for our red callout tags
const at = (i: number, e: number): [number, number, number] => [i === 5 ? 1.55 + 1.6 * e : 0.9, Y0[i] + EX[i] * e, 0];
type Tg = NonNullable<DowLook["tags"]>[number];
const look = (id: string, e: number, label: string, tags: Tg[], cap: React.ReactNode, rpm = 0, focus: number | null = null, dark = true): DowLook =>
  ({ id, Scene: explodedScene({ e, focus, rpm, dark }), cam: e > 0.3 ? CAM : CAM_RUN, t: 3, glow: 0.05, label, tags, cap });
const O: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: "#FF7A1A" }}>{children}</span>;
const E = 0.7;
export const EXPLODED_LOOKS: DowLook[] = [
  look("x-apart", E, "Inside the motor", [
    { t: "Impeller", at: at(8, E), dx: 140, dy: -40 }, { t: "Stator", at: at(3, E), dx: -170, dy: -60 },
    { t: "Rotor", at: at(4, E), dx: 160, dy: -80 }, { t: "Capacitor", at: at(5, E), dx: 60, dy: 120 }, { t: "Fan", at: at(1, E), dx: 160, dy: 0 },
  ], <>Dheenni <O>vidadheesi</O> chuddhaam</>),
  look("x-stator", E, "Stator", [
    { t: "Stator", at: at(3, E), dx: -170, dy: -110 }, { t: "50 Hz in, field turns 3,000 rpm", at: at(3, E), k: "note", dx: -170, dy: -40 },
  ], <>Thirige <O>ayaskaantha kshethram</O></>, 0, 3),
  look("x-impeller", E, "Impeller", [
    { t: "Impeller", at: at(8, E), dx: 150, dy: -110 }, { t: "tip speed about 18 m/s", at: at(8, E), k: "note", dx: 150, dy: -40 },
  ], <>Ancchu <O>sekanuki 18 meetarlu</O></>, 0, 8),
  { ...look("x-stator-close", E, "Stator", [{ t: "Copper windings", at: [0.78, -1.9, 0.3], dx: -150, dy: 150 }, { t: "Iron core (laminated)", at: [0.7, -0.4, 0.6], dx: 170, dy: -120 }, { t: "Cooling fins", at: [1.1, 0.4, 0.2], dx: 160, dy: 60 }], <>Raagi theegala <O>stator</O></>, 0, 3), cam: [3.9, 0.9, 4.9, 0, -0.75, 0, 40, 0.0] },
  { ...look("x-impeller-close", E, "Impeller", [{ t: "Curved vanes", at: [0.5, 5.0, 0.3], dx: 150, dy: -140 }, { t: "Shroud ring", at: [-0.6, 5.1, 0.2], dx: -150, dy: -90 }, { t: "water leaves at ~18 m/s", at: [0.7, 5.0, 0], k: "note", dx: 150, dy: -70 }], <>Ancchu <O>sekanuki 18 meetarlu</O></>, 2880, 8), cam: [2.3, 5.55, 2.9, 0, 4.95, 0, 40, 0.0] },
  { ...look("x-bearing-close", E, "Front bearing", [{ t: "Ball bearing", at: [0.24, 2.53, 0.1], dx: 160, dy: -150 }, { t: "holds the shaft at 2,880 rpm", at: [0.24, 2.53, 0.1], k: "note", dx: 160, dy: -80 }], <>Shaft ni <O>pattukune bearing</O></>, 0, 6), cam: [1.7, 1.5, 2.5, 0, 2.6, 0, 40, 0.0] },
  { ...look("x-fan-close", E, "Cooling fan", [{ t: "Cooling fan", at: [0.6, -4.54, 0.3], dx: 160, dy: -120 }, { t: "blows air over the fins", at: [0.6, -4.54, 0.3], k: "note", dx: 160, dy: -50 }], <>Motor <O>vedekkakunda</O> gaali</>, 2880, 1), cam: [2.6, -3.3, 3.2, 0, -4.4, 0, 40, 0.0] },
  { ...look("x-cap-close", E, "Capacitor", [{ t: "Capacitor", at: [2.67, 0.4, 0.3], dx: 150, dy: -120 }, { t: "makes one-phase current turn a field", at: [2.67, 0.4, 0.3], k: "note", dx: 0, dy: 210 }], <>Ee <O>capacitor</O> saayamtho</>, 0, 5), cam: [4.6, 1.3, 2.6, 2.67, 0.3, 0, 40, 0.0] },
  { ...look("x-rotor-close", E, "Rotor", [{ t: "Field: 3,000 rpm", at: [0, 1.6, 0.6], dx: -150, dy: -120 }, { t: "Rotor: 2,880 rpm", at: [0.6, 0.4, 0.3], dx: 150, dy: 60 }, { t: "always a little behind (slip)", at: [0.6, 0.4, 0.3], k: "note", dx: 150, dy: 130 }], <>Rotor <O>konchem venakey</O></>, 2880, 4), cam: [4.2, 1.6, 5.2, 0, 0.6, 0, 40, 0.0] },
  { ...look("x-seal-close", E, "Mechanical seal", [{ t: "Mechanical seal", at: [0.24, 4.0, 0.1], dx: 160, dy: -120 }, { t: "keeps water out of the motor", at: [0.24, 4.0, 0.1], k: "note", dx: 160, dy: -50 }], <>Ee <O>seal</O> neellani raanivvadhu</>, 0, 7), cam: [1.0, 4.55, 1.3, 0, 4.0, 0, 40, 0.0] },
  { ...look("x-volute-close", E, "Volute casing", [{ t: "Volute: speed to pressure", at: [0.9, 5.8, 0.4], dx: 160, dy: -120 }, { t: "about 20 m of lift", at: [0.9, 5.8, 0.4], k: "note", dx: 160, dy: -50 }], <>Vegaanni <O>ottidiga</O> maarusthundhi</>, 0, 9), cam: [3.0, 7.4, 3.8, 0, 5.8, 0, 40, 0.0] },
  { ...look("x-foot-close", E, "Foot valve", [{ t: "Foot valve", at: [0.38, 9.4, 0.1], dx: 160, dy: -120 }, { t: "a flap: water up, never down", at: [0.38, 9.4, 0.1], k: "note", dx: 160, dy: -50 }], <>Neellu <O>kindhiki jaaranivvadhu</O></>, 0, 10), cam: [1.8, 10.4, 2.3, 0, 9.35, 0, 40, 0.0] },
  { ...look("d-apart", E, "Inside the motor", [{ t: "Impeller", at: at(8, E), dx: 140, dy: -40 }, { t: "Stator", at: at(3, E), dx: -170, dy: -60 }, { t: "Rotor", at: at(4, E), dx: 160, dy: -80 }, { t: "Capacitor", at: at(5, E), dx: 60, dy: 120 }, { t: "Fan", at: at(1, E), dx: 160, dy: 0 }], <>Dheenni <O>vidadheesi</O> chuddhaam</>, 0, null, true) },
  { ...look("d-stator", E, "Stator", [{ t: "Copper windings", at: [0.78, -1.9, 0.3], dx: -150, dy: 150 }, { t: "Iron core (laminated)", at: [0.7, -0.4, 0.6], dx: 170, dy: -120 }, { t: "Cooling fins", at: [1.1, 0.4, 0.2], dx: 160, dy: 60 }], <>Raagi theegala <O>stator</O></>, 0, 3, true), cam: [3.9, 0.9, 4.9, 0, -0.75, 0, 40, 0.0] },
  { ...look("d-impeller", E, "Impeller", [{ t: "Curved vanes", at: [0.5, 5.0, 0.3], dx: 150, dy: -140 }, { t: "Shroud ring", at: [-0.6, 5.1, 0.2], dx: -150, dy: -90 }], <>Ancchu <O>sekanuki 18 meetarlu</O></>, 2880, 8, true), cam: [2.3, 5.55, 2.9, 0, 4.95, 0, 40, 0.0] },
  // the opening of the anatomy: the motor separates while the camera pulls back (a LOCAL shot: clock from 0)
  { ...look("x-apart-anim", E, "Inside the motor", [], <></>), Scene: explodedScene({ e: (t) => E * Math.min(1, Math.max(0, (t - 0.4) / 2.6)) ** 0.8, focus: null }),
    camFn: (t: number) => { const u = Math.min(1, t / 3.2), k = u * u * (3 - 2 * u); return CAM_RUN.map((v, i) => (i < 6 ? v + (CAM[i] - v) * k : v)); },
    tagsFn: (t: number) => t > 2.6 ? [{ t: "Impeller", at: at(8, E), dx: 140, dy: -40 }, { t: "Stator", at: at(3, E), dx: -170, dy: -60 }, { t: "Rotor", at: at(4, E), dx: 160, dy: -80 }, { t: "Capacitor", at: at(5, E), dx: 60, dy: 120 }, { t: "Fan", at: at(1, E), dx: 160, dy: 0 }] : [] },
  // the end: the motor whole again, spinning up - the rpm counts up live
  { ...look("x-spinup", 0, "Running", [], <></>, 2880), camFn: (t: number) => { const a = 0.35 + t * 0.06; return [Math.sin(a) * 18.7, 3.4, Math.cos(a) * 18.7, 0, -1.7, 0, 40, 0]; },
    tagsFn: (t: number) => [{ t: `${Math.round(Math.min(2880, 2880 * (1 - Math.exp(-t * 0.9)))).toLocaleString("en-IN")} rpm`, at: [0, 3.6, 0], k: "big", size: 110, dy: -120 }] },
  look("x-running", 0, "Running", [
    { t: "2,880 rpm", at: [0, 3.6, 0], k: "big", size: 110, dy: -120 }, { t: "about 20 m lift - 1,000 L tank in 30 min", at: [0, 3.6, 0], k: "note", dy: -30 },
  ], <>Nimishaaniki <O>2,880 saarlu</O></>, 2880),
];
