// The Tower, premium version (after the user's reference): glossy black tiers with glowing gold edge lines, people
// big and waist-up behind one identical black-and-gold name plate each, and an ornate gold throne for the President
// (a gold lotus crest instead of the State Emblem, whose use is restricted). Physically lit with an environment map,
// crisp metal gold with no bloom; tiers follow the Government of India's Table of Precedence.
import { useFrame, useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React, { useEffect, useMemo, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { BokehPass } from "three/examples/jsm/postprocessing/BokehPass.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Cam, CamCfg, V3, VH, VW } from "../../../src/cyclone2/stage";
import { GoldThrone, PEDESTAL_H, SEAT_TOP } from "./Throne";

export type Seat = { id: string; te: string; en: string };
// Table of Precedence: 1 President · 2 VP · 3 PM · 6 CJI, Speaker · 7 Cabinet ministers (cabinet order) and the NSA
// (cabinet rank) · 9A UPSC, CEC, CAG · 11 RBI Governor · 12 CDS and the three Chiefs · 23 ISRO Chairman
export const TIERS: Seat[][] = [
  [{ id: "Droupadi_Murmu", te: "రాష్ట్రపతి", en: "Droupadi Murmu" }],
  [{ id: "C_P_Radhakrishnan", te: "ఉపరాష్ట్రపతి", en: "C. P. Radhakrishnan" }, { id: "Narendra_Modi", te: "ప్రధానమంత్రి", en: "Narendra Modi" }],
  [{ id: "Surya_Kant", te: "భారత ప్రధాన న్యాయమూర్తి", en: "Justice Surya Kant" }, { id: "Om_Birla", te: "లోక్‌సభ స్పీకర్", en: "Om Birla" }],
  [{ id: "Rajnath_Singh", te: "రక్షణ మంత్రి", en: "Rajnath Singh" }, { id: "Amit_Shah", te: "హోం మంత్రి", en: "Amit Shah" },
    { id: "Nitin_Gadkari", te: "రోడ్డు రవాణా మంత్రి", en: "Nitin Gadkari" }, { id: "J_P_Nadda", te: "ఆరోగ్య శాఖ మంత్రి", en: "J. P. Nadda" },
    { id: "Shivraj_Singh_Chouhan", te: "వ్యవసాయ మంత్రి", en: "Shivraj Singh Chouhan" }, { id: "Nirmala_Sitharaman", te: "ఆర్థిక మంత్రి", en: "Nirmala Sitharaman" }],
  [{ id: "S_Jaishankar", te: "విదేశాంగ మంత్రి", en: "S. Jaishankar" }, { id: "Piyush_Goyal", te: "వాణిజ్య, పరిశ్రమల మంత్రి", en: "Piyush Goyal" },
    { id: "Pralhad_Joshi", te: "విద్యా శాఖ మంత్రి", en: "Pralhad Joshi" }, { id: "Ashwini_Vaishnaw", te: "రైల్వే మంత్రి", en: "Ashwini Vaishnaw" },
    { id: "Ajit_Doval", te: "జాతీయ భద్రతా సలహాదారు", en: "Ajit Doval" }],
  [{ id: "Ajay_Kumar_civil_servant", te: "యూపీఎస్సీ చైర్మన్", en: "Dr. Ajay Kumar" }, { id: "Gyanesh_Kumar", te: "ప్రధాన ఎన్నికల కమిషనర్", en: "Gyanesh Kumar" },
    { id: "K_Sanjay_Murthy", te: "కాగ్ (CAG)", en: "K. Sanjay Murthy" }, { id: "Sanjay_Malhotra", te: "ఆర్‌బీఐ గవర్నర్", en: "Sanjay Malhotra" }],
  [{ id: "N_S_Raja_Subramani", te: "చీఫ్ ఆఫ్ డిఫెన్స్ స్టాఫ్", en: "Gen. N. S. Raja Subramani" }, { id: "Dhiraj_Seth", te: "ఆర్మీ చీఫ్", en: "Gen. Dhiraj Seth" },
    { id: "Krishna_Swaminathan", te: "నేవీ చీఫ్", en: "Adm. Krishna Swaminathan" }, { id: "Amar_Preet_Singh", te: "ఎయిర్ ఫోర్స్ చీఫ్", en: "ACM A. P. Singh" }],
  [{ id: "V_Narayanan", te: "ఇస్రో చైర్మన్", en: "Dr. V. Narayanan" }],
];
export const LAST = TIERS.length - 1;
export const RISE = 1.25, DEPTH = 1.7, GAP = 1.62;
const WIDTH = [5.4, 6.2, 7.2, 11.2, 12.0, 12.8, 13.6, 14.4];
export const PS = 2.1;                         // portraits at 2.1x life size (face 0.31 m), the reference's scale
const PLATE_H0 = 0.37, PLATE_W0 = 1.1;         // smaller plates, so the person leads the frame
const PS_PRES = PS * 2.05;                     // the President sits larger than everyone and fills the gold throne
const TS = 0.8;                                // the throne's scale
export const tierY = (i: number) => (LAST + 1 - i) * RISE;
export const tierZ = (i: number) => i * DEPTH;
export const seatPos = (i: number, k: number): V3 => [(k - (TIERS[i].length - 1) / 2) * GAP, tierY(i), tierZ(i) - 0.32];
const L1 = (o: THREE.Object3D | null) => { if (o) o.layers.set(1); };

export const GOLD = "#E2B254";
const gold = () => new THREE.MeshStandardMaterial({ color: "#B9842E", metalness: 1, roughness: 0.34 });
// the steps' edge: a hairline of muted brass, quiet rather than eye-catching (the user found the thick gold too loud)
const goldGlow = () => new THREE.MeshStandardMaterial({ color: "#A9823A", emissive: "#6E4E18", emissiveIntensity: 0.35, metalness: 0.5, roughness: 0.5 });
const black = () => new THREE.MeshPhysicalMaterial({ color: "#0D0E10", roughness: 0.42, metalness: 0.1, clearcoat: 0.35, clearcoatRoughness: 0.3 });
// the steps: black lacquer with a soft sheen (the user preferred black to the wine red)
const lacquer = () => new THREE.MeshPhysicalMaterial({ color: "#08080A", roughness: 0.4, metalness: 0.0, clearcoat: 0.25, clearcoatRoughness: 0.35, envMapIntensity: 0.55 });

// ---------- assets ----------
export type Plate = { tex: THREE.CanvasTexture; set: (n: number) => void };
export type Assets = { faces: Record<string, THREE.Texture>; plates: Record<string, Plate> };
function plate(s: Seat): Plate {
  const c = document.createElement("canvas"); c.width = 2200; c.height = 720;   // 2x, so the text stays sharp in close-ups
  const g = c.getContext("2d")!, tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  let shown = -1;
  const set = (n: number) => {
    const k = Math.max(0, Math.min(s.en.length, Math.floor(n)));
    if (k === shown) return;
    shown = k;
    g.setTransform(2, 0, 0, 2, 0, 0);
    g.fillStyle = "#0C0C0E"; g.fillRect(0, 0, 1100, 360);
    g.strokeStyle = GOLD; g.lineWidth = 12; g.strokeRect(10, 10, 1080, 340);
    g.strokeStyle = "rgba(226,178,84,0.55)"; g.lineWidth = 3; g.strokeRect(30, 30, 1040, 300);
    g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#FFFFFF";
    let fs = 104; g.font = `700 ${fs}px 'Noto Sans Telugu', Geist, Inter, sans-serif`;   // 700, not 800: the heavier weight fills in the Telugu letter shapes
    while (g.measureText(s.te).width > 980 && fs > 44) { fs -= 4; g.font = `700 ${fs}px 'Noto Sans Telugu', Geist, Inter, sans-serif`; }
    // with no name yet, the post sits in the middle; the name types on below it (laid out from the full name so it doesn't drift)
    g.fillText(s.te, 550, k ? 140 : 180);
    if (k) {
      g.font = "600 66px Geist, Inter, sans-serif"; g.fillStyle = "#F1D9A2"; g.textAlign = "left";
      g.fillText(s.en.slice(0, k), 550 - g.measureText(s.en).width / 2, 262);
    }
    tex.needsUpdate = true;
  };
  set(s.en.length);
  return { tex, set };
}
export function usePremiumAssets() {
  const [a, setA] = useState<Assets | null>(null);
  const [h] = useState(() => delayRender("premium tower assets"));
  useEffect(() => {
    const font = new FontFace("Noto Sans Telugu", `url(${staticFile("fonts/telugu/nst-1.woff2")})`, { weight: "100 900" });
    const seats = TIERS.flat(), loader = new THREE.TextureLoader();
    Promise.all([
      font.load().then((f) => { document.fonts.add(f); return document.fonts.load("600 66px Geist"); }),
      ...seats.map((s) => loader.loadAsync(staticFile(`power/people/${s.id}.png`)).then((t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return [s.id, t] as const; })),
    ]).then(([, ...tex]) => setA({ faces: Object.fromEntries(tex as (readonly [string, THREE.Texture])[]), plates: Object.fromEntries(seats.map((s) => [s.id, plate(s)])) }));
  }, []);
  return { a, h };
}
const Ready: React.FC<{ h: number }> = ({ h }) => { useEffect(() => { requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h))); }, [h]); return null; };

// ---------- a person: big waist-up portrait rising from behind the plate (rise 0 = hidden inside the step) ----------
const outBack = (x: number) => { const c1 = 1.5, c3 = c1 + 1, y = Math.max(0, Math.min(1, x)) - 1; return 1 + c3 * y * y * y + c1 * y * y; };
const Person: React.FC<{ s: Seat; a: Assets; p: V3; rise?: number; chars?: number; ps?: number; pk?: number; row?: number }> = ({ s, a, p, rise = 1, chars = 99, ps = PS, pk = 1, row = 0.47 }) => {
  const PLATE_H = PLATE_H0 * pk, PLATE_W = PLATE_W0 * pk;
  const m = useMemo(() => ({ gold: gold(), back: black() }), []);
  const top = PLATE_H + row * ps;                        // this portrait row (470 px by default) sits at the plate's top edge
  const drop = (1 - outBack(rise)) * (top + 0.1);        // fully down, the whole portrait is below the step's surface
  a.plates[s.id].set(chars);
  return (
    <group position={p}>
      <mesh ref={L1} position={[0, top - 0.38 * ps - drop, -0.12]} visible={rise > 0.001}>
        <planeGeometry args={[0.6 * ps, 0.76 * ps]} />
        <meshBasicMaterial map={a.faces[s.id]} transparent alphaTest={0.4} toneMapped={false} />
      </mesh>
      {/* the plate: black panel on a slim gold frame, identical for all */}
      <mesh position={[0, PLATE_H / 2, 0.05]} material={m.back}><boxGeometry args={[PLATE_W, PLATE_H, 0.06]} /></mesh>
      <mesh position={[0, PLATE_H / 2, 0.081]}><planeGeometry args={[PLATE_W - 0.04, PLATE_H - 0.04]} /><meshBasicMaterial map={a.plates[s.id].tex} toneMapped={false} /></mesh>
      <mesh position={[0, PLATE_H + 0.012, 0.05]} material={m.gold}><boxGeometry args={[PLATE_W + 0.04, 0.024, 0.08]} /></mesh>
    </group>
  );
};

// ---------- the tower ----------
// rise(id) 0..1: the person's entrance; chars(id): how much of the name is typed on the plate
export const THRONE_Z = -1.45;
export type TowerProps = { a: Assets; t?: number; rise?: (id: string) => number; chars?: (id: string) => number; extra?: React.ReactNode };
export const PremiumTower: React.FC<TowerProps> = ({ a, rise = () => 1, chars = () => 99, extra }) => {
  const m = useMemo(() => ({ steps: lacquer(), lines: TIERS.map(() => goldGlow()) }), []);
  const blocks = useMemo(() => TIERS.map((_, i) => {
    const y = tierY(i), z = tierZ(i), back = -3.4, d = z - back + 0.5;
    return { w: WIDTH[i], y, z, d, back, geo: new RoundedBoxGeometry(WIDTH[i], y, d, 3, 0.06) };
  }), []);
  return (
    <>
      {blocks.map((b, i) => (
        <group key={i}>
          <mesh position={[0, b.y / 2, b.back + b.d / 2]} geometry={b.geo} material={m.steps} />
          <mesh ref={L1} position={[0, b.y + 0.01, b.z + 0.5 - 0.04]} material={m.lines[i]}><boxGeometry args={[b.w - 0.1, 0.018, 0.02]} /></mesh>
        </group>
      ))}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 6]}><planeGeometry args={[120, 80]} /><meshPhysicalMaterial color="#030304" roughness={0.6} metalness={0} clearcoat={0.1} /></mesh>
      <group position={[0, tierY(0), THRONE_Z]} scale={TS}><GoldThrone /></group>
      {TIERS.map((row, i) => row.map((s, k) => <Person key={s.id} s={s} a={a} rise={rise(s.id)} chars={chars(s.id)}
        p={i === 0 ? [0, tierY(0) + (PEDESTAL_H + SEAT_TOP) * TS, THRONE_Z + 0.62 * TS] : seatPos(i, k)} ps={i === 0 ? PS_PRES : PS} pk={i === 0 ? 1.5 : 1} row={i === 0 ? 0.425 : 0.47} />))}
      {extra}
    </>
  );
};

// ---------- canvas: environment light, a studio glow behind, no bloom (the user wants crisp gold, not glowing) ----------
const Env: React.FC = () => {
  const { gl, scene } = useThree();
  useMemo(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05;
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.3;
    scene.background = new THREE.Color("#050507");
  }, [gl, scene]);
  return null;
};
// a soft grey-gold glow behind the tower, like a studio cyclorama
const Backdrop: React.FC = () => {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    depthWrite: false, transparent: true,
    vertexShader: "varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "varying vec2 vU; void main(){ vec2 d = (vU - vec2(0.5, 0.42)) * vec2(1.0, 1.4); float g = exp(-dot(d, d) * 9.0); gl_FragColor = vec4(mix(vec3(0.006), vec3(0.05, 0.042, 0.034), g), 1.0); }",
  }), []);
  return <mesh ref={L1} position={[0, 9, -12]} material={mat}><planeGeometry args={[90, 50]} /></mesh>;
};
// render: a 4x multisampled composer (antialiased), a depth-of-field pass focused at `focus` metres (blur 0 = sharp)
const Output: React.FC<{ focus: number; blur: number }> = ({ focus, blur }) => {
  const { gl, scene, camera, size } = useThree();
  const { composer, bokeh } = useMemo(() => {
    const pr = gl.getPixelRatio();
    const c = new EffectComposer(gl, new THREE.WebGLRenderTarget(Math.max(4, size.width * pr), Math.max(4, size.height * pr), { samples: 4, type: THREE.HalfFloatType }));
    c.addPass(new RenderPass(scene, camera));
    const b = new BokehPass(scene, camera, { focus: 5, aperture: 0, maxblur: 0.006 });
    c.addPass(b);
    c.addPass(new OutputPass());
    return { composer: c, bokeh: b };
  }, [gl, scene, camera]);
  useEffect(() => { composer.setPixelRatio(gl.getPixelRatio()); composer.setSize(size.width, size.height); }, [composer, gl, size]);
  useFrame(() => {
    // keep the buffers at the canvas size every frame (a still can be captured before any resize effect runs)
    const pr = gl.getPixelRatio(), W = Math.round(size.width * pr), H = Math.round(size.height * pr);
    if (composer.renderTarget1.width !== W || composer.renderTarget1.height !== H) { composer.setPixelRatio(pr); composer.setSize(size.width, size.height); }
    const cam = camera as THREE.PerspectiveCamera, u = bokeh.uniforms as Record<string, { value: number }>;
    u.nearClip.value = cam.near; u.farClip.value = cam.far;
    u.focus.value = focus; u.aperture.value = 0.05 * blur; u.maxblur.value = 0.022 * blur;
    bokeh.enabled = blur > 0.01;
    composer.render();
  }, 1);
  return null;
};
export const PremiumCanvas: React.FC<{ c: CamCfg; children: React.ReactNode; h: number; focus?: number; blur?: number }> = ({ c, children, h, focus = 5, blur = 0 }) => (
  <ThreeCanvas width={VW} height={VH} gl={{ antialias: true, preserveDrawingBuffer: true }} style={{ position: "absolute", inset: 0 }}>
    <Env />
    <Cam {...c} />
    <Backdrop />
    <hemisphereLight args={["#E8E4FF", "#1A1410", 0.35]} />
    <spotLight position={[0, 26, 22]} angle={0.5} penumbra={0.8} intensity={420} color="#FFF1DA" decay={2} />
    <spotLight position={[-14, 10, 16]} angle={0.6} penumbra={1} intensity={120} color="#FFD9A8" decay={2} />
    {children}
    <Output focus={focus} blur={blur} />
    <Ready h={h} />
  </ThreeCanvas>
);
