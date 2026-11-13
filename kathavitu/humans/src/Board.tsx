// "Manushulu okkasaariga maayam aithe?" — the full storyboard: every shot of the film in the Three.js diorama, in film
// order, each frame with its time, its stage badge and its line of the script. Frame index = shot. The hero angle
// (from a rooftop opposite, at Charminar's height, looking south over the Char Kaman arch) returns at every stage so
// the viewer watches one place change; between them the camera goes into the lane, the shop, the soil and the stone.
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { TeluguFont } from "../../../src/cyclone/ui";
import { SANS, TE } from "../../../src/cyclone2/overlay";
import { L1, Post, VH, VW } from "../../../src/cyclone2/stage";
import { Builder, pick, rng, V3 } from "./build";
import { Opt, world } from "./city";
import { chaiStall, clockShop, graniteSet, rebarSet, soilSet } from "./sets";

type Look = { sky: [string, string]; fog: [string, number, number]; hemi: [string, string, number]; sun: [string, number, V3]; lit: number; points?: [V3, string, number][] };
const LOOKS: Record<string, Look> = {
  dusk: { sky: ["#1B3A8F", "#F39A63"], fog: ["#E8A88A", 230, 760], hemi: ["#8496DC", "#4A3A44", 0.85], sun: ["#FFB27A", 1.0, [-130, 60, -110]], lit: 1 },
  night: { sky: ["#070D22", "#1C2A52"], fog: ["#141C36", 240, 900], hemi: ["#3A4A80", "#101420", 0.5], sun: ["#9FB4FF", 0.5, [-80, 120, -60]], lit: 0 },
  day: { sky: ["#2F74D0", "#9CC4EC"], fog: ["#B4D0EC", 240, 780], hemi: ["#DCE8FF", "#8A8A6A", 1.0], sun: ["#FFFFFF", 1.7, [70, 120, -90]], lit: 0 },
  storm: { sky: ["#23262F", "#8A5A44"], fog: ["#5A4E4A", 200, 700], hemi: ["#8A8EA0", "#3A3530", 0.7], sun: ["#FFC890", 0.7, [-100, 80, -60]], lit: 0 },
  monsoon: { sky: ["#3E4E5E", "#8A9AA4"], fog: ["#8A98A2", 140, 520], hemi: ["#B8C4CC", "#5A6050", 0.95], sun: ["#E8EEF2", 0.7, [-60, 120, -80]], lit: 0 },
  y25: { sky: ["#3A7CC8", "#C4DCE6"], fog: ["#BCD4DC", 240, 780], hemi: ["#E0ECE8", "#6A7A5A", 1.0], sun: ["#FFF6E6", 1.6, [-70, 110, -90]], lit: 0 },
  y100: { sky: ["#3E86C0", "#C4E0BC"], fog: ["#C2DCBE", 240, 780], hemi: ["#D8F0D8", "#4E6A3A", 1.0], sun: ["#FFF2D6", 1.6, [-70, 110, -90]], lit: 0 },
  y500: { sky: ["#2E7EC4", "#BFE6C8"], fog: ["#B4D8B4", 220, 760], hemi: ["#D8F4D0", "#3E5A2A", 1.0], sun: ["#FFF0C8", 1.7, [-80, 100, -90]], lit: 0 },
  night500: { sky: ["#060C1E", "#1A2A4A"], fog: ["#101830", 120, 600], hemi: ["#5A6EA8", "#0C1018", 0.8], sun: ["#BFD0FF", 1.1, [-40, 90, -100]], lit: 0 },
  golden: { sky: ["#4A86D0", "#FFB25A"], fog: ["#F2C088", 240, 760], hemi: ["#FFE0B0", "#4A5A2A", 0.85], sun: ["#FFC070", 2.0, [-110, 50, -90]], lit: 0 },
  shop: { sky: ["#2A2220", "#2A2220"], fog: ["#2A2220", 50, 100], hemi: ["#FFE6C0", "#5A4030", 0.55], sun: ["#FFD8A0", 0.5, [2, 5, 6]], lit: 1, points: [[[1.3, 3.2, 0.9], "#FFC880", 6]] },
  shopOld: { sky: ["#2A2826", "#2A2826"], fog: ["#2A2826", 50, 100], hemi: ["#A8B0B8", "#2A2826", 0.5], sun: ["#FFF0D8", 1.3, [-6, 3, 5]], lit: 0 },
  lab: { sky: ["#2F5FF5", "#9CC2FF"], fog: ["#9CC2FF", 500, 1000], hemi: ["#FFFFFF", "#8A8A9A", 1.0], sun: ["#FFF6E8", 1.4, [4, 8, 6]], lit: 0 },
  soil: { sky: ["#3E8A5A", "#C8E6B0"], fog: ["#C8E6B0", 500, 1000], hemi: ["#F0F4E8", "#4A3A2A", 1.0], sun: ["#FFF6E0", 1.3, [3, 8, 6]], lit: 0 },
  soilGold: { sky: ["#C86A2A", "#FFD08A"], fog: ["#FFD08A", 500, 1000], hemi: ["#FFE6C0", "#4A3020", 0.9], sun: ["#FFC070", 1.8, [-3, 6, 6]], lit: 0 },
};

type Cam = { pos: V3; target: V3; fov: number };
const HERO: Cam = { pos: [4, 46, -165], target: [0, 16, 0], fov: 50 };
const LAAD: Cam = { pos: [-70, 2.6, -1.2], target: [0, 24, 0.6], fov: 52 };
type Set = "chai" | "clock" | "clockOld" | "rebar" | "granite" | "soil500" | "soil1000";
type Shot = { t: string; badge: string; sub: string; hook?: string; Y: number; look: string; cam: Cam; opt?: Opt; set?: Set; withWorld?: boolean; rain?: boolean; stars?: boolean; bolt?: boolean; label?: [string, string] };

// the script, line by line, against the shots (key word in *stars* is drawn in orange)
const SHOTS: Shot[] = [
  { t: "0:00", badge: "NOW", hook: "HOOK 1", sub: "ఈ క్షణం, *ఎనిమిది వందల ఇరవై కోట్ల* మంది ఒక్కసారిగా మాయమైతే?", Y: 0, look: "dusk", set: "chai", withWorld: true, cam: { pos: [-66.3, 1.55, -1.9], target: [-60.5, 0.9, -2.7], fov: 55 } },
  { t: "0:05", badge: "7:42 PM", sub: "ఇదే చార్మినార్. సాయంత్రం *ఏడు గంటల నలభై రెండు* నిమిషాలు.", Y: 0, look: "dusk", cam: HERO },
  { t: "0:09", badge: "0 SEC", sub: "రెప్పపాటులో... *ఒక్క మనిషి కూడా* లేడు.", Y: 0, look: "dusk", cam: HERO, opt: { ghost: true } },
  { t: "0:13", badge: "0 SEC", hook: "OPEN LOOP", sub: "ఒక వస్తువు చార్మినార్ కంటే *ఎక్కువ కాలం* బతుకుతుంది. ఊహించండి.", Y: 0.0001, look: "dusk", cam: LAAD },
  { t: "0:20", badge: "0 SEC", sub: "గడియారం *టిక్ టిక్* అంటూనే ఉంది. వినడానికి ఎవరూ లేరు.", Y: 0, look: "shop", set: "clock", cam: { pos: [0.5, 2.0, 3.3], target: [0.15, 1.95, 0], fov: 48 } },
  { t: "0:27", badge: "1 DAY", sub: "రెండో రాత్రికి, హైదరాబాద్ మొత్తం *చీకటి*.", Y: 0.003, look: "night", cam: HERO, stars: true },
  { t: "0:34", badge: "1 WEEK", sub: "ఆకలితో కుక్కలు వీధుల్లోకి. ఈ నగరం ఇప్పుడు *వాటిది*.", Y: 0.02, look: "day", cam: { pos: [7, 2.2, -66], target: [1.5, 0.3, -44], fov: 52 }, opt: { dogs: true } },
  { t: "0:40", badge: "6 MONTHS", hook: "HOOK 2", sub: "అసలు విధ్వంసం ఇంకా మొదలవ్వలేదు. *ఒక్క పిడుగు* చాలు.", Y: 0.5, look: "storm", cam: { pos: [-170, 48, -84], target: [-70, 14, 0], fov: 46 }, opt: { burn: 1 }, bolt: true },
  { t: "0:46", badge: "6 MONTHS", sub: "మంటలు షాప్ నుంచి షాప్ కి. *ఒక్క ఫైర్ ఇంజిన్* కూడా రాదు.", Y: 0.5, look: "storm", cam: HERO, opt: { burn: 1 } },
  { t: "0:52", badge: "6 MONTHS", sub: "రోజుల తరబడి, లాడ్ బజార్ *కాలుతూనే* ఉంటుంది.", Y: 0.6, look: "day", cam: LAAD, opt: { burn: 2 } },
  { t: "0:57", badge: "1 YEAR", sub: "డ్రైనేజీలు మూసుకుపోయాయి. వీధులు *నదుల్లా* మారిపోతాయి.", Y: 1, look: "monsoon", cam: HERO, opt: { flood: 1.1 }, rain: true },
  { t: "1:04", badge: "1 YEAR", sub: "ఆ గడియారం *ఆగిపోయింది*. మనిషి కాలం ఇక్కడితో ఆగిపోయింది.", Y: 1, look: "shopOld", set: "clockOld", cam: { pos: [0.5, 2.0, 3.3], target: [0.15, 1.95, 0], fov: 48 } },
  { t: "1:10", badge: "25 YEARS", hook: "HOOK 3", sub: "ప్రతి బిల్డింగ్ లోపల ఒక *టైమ్ బాంబ్* టిక్ టిక్ అంటోంది.", Y: 25, look: "y25", cam: HERO },
  { t: "1:16", badge: "25 YEARS", sub: "ఇనుము తుప్పు పట్టి *ఉబ్బుతుంది*. లోపల నుంచే కాంక్రీట్ బద్దలు.", Y: 25, look: "lab", set: "rebar", cam: { pos: [2.6, 2.7, 6.4], target: [0, 1.9, 0], fov: 44 }, label: ["NEW", "+25 YEARS"] },
  { t: "1:24", badge: "70 YEARS", sub: "ఒక వర్షం రాత్రి... *మొదటి బిల్డింగ్* కూలిపోతుంది.", Y: 70, look: "storm", cam: { pos: [-76, 21, -14], target: [-50, 4, 9], fov: 50 }, opt: { collapse: true }, rain: true },
  { t: "1:30", badge: "70 YEARS", hook: "QUESTION", sub: "మరి *చార్మినార్*? అది కూడా కూలిపోతుందా?", Y: 70, look: "storm", cam: { pos: [-16, 2.2, -44], target: [0, 30, 0], fov: 56 } },
  { t: "1:34", badge: "1591", sub: "చార్మినార్ లో *ఒక్క ఇనుప కడ్డీ కూడా* లేదు. గ్రానైట్, సున్నం.", Y: 0, look: "lab", set: "granite", cam: { pos: [2.8, 2.0, 5.6], target: [0, 1.6, 0], fov: 44 }, label: ["GRANITE + LIME", "NO STEEL"] },
  { t: "1:40", badge: "100 YEARS", sub: "వంద సంవత్సరాలు. చౌరస్తాలో *చెట్లు*.", Y: 100, look: "y100", cam: HERO },
  { t: "1:45", badge: "100 YEARS", sub: "మినార్ల మీద *కోతులు*.", Y: 100, look: "y100", cam: { pos: [-17.5, 36.6, -17.5], target: [-12.1, 34.9, -12.1], fov: 42 }, opt: { monkeys: true } },
  { t: "1:49", badge: "500 YEARS", hook: "HOOK 4", sub: "ఐదు వందల సంవత్సరాలు. పాత బస్తీ ఇప్పుడు ఒక *అడవి*.", Y: 500, look: "y500", cam: HERO },
  { t: "1:54", badge: "500 YEARS", sub: "రాత్రి... చార్మినార్ కింద ఒక *చిరుతపులి*.", Y: 500, look: "night500", cam: { pos: [0.8, 1.5, -13.2], target: [1.2, 3.2, 4], fov: 56 }, opt: { leopard: true }, stars: true },
  { t: "1:59", badge: "500 YEARS", sub: "మన ప్లాస్టిక్ బాటిల్స్... *ఇంకా మట్టిలోనే*.", Y: 500, look: "soil", set: "soil500", cam: { pos: [1.4, 1.9, 6.2], target: [0, 1.5, 0], fov: 42 } },
  { t: "2:05", badge: "1,000 YEARS", sub: "కాంక్రీట్ లేదు. రోడ్లు లేవు. కానీ చార్మినార్... *ఇంకా నిలబడే* ఉంది.", Y: 1000, look: "golden", cam: HERO },
  { t: "2:12", badge: "1,000 YEARS", hook: "PAYOFF", sub: "చార్మినార్ కంటే ఎక్కువ కాలం బతికేది... *ఒక గాజు*.", Y: 1000, look: "soilGold", set: "soil1000", cam: { pos: [0.55, 2.75, 2.5], target: [0.2, 2.55, 1.1], fov: 32 } },
  { t: "2:18", badge: "10 LAKH YEARS", sub: "చార్మినార్ మట్టిలో కలిసిపోతుంది. కానీ ఈ గాజు *మెరుస్తూనే* ఉంటుంది.", Y: 1000, look: "golden", cam: { pos: [0, 130, -300], target: [0, 18, 0], fov: 44 } },
  { t: "2:24", badge: "kathavitu", sub: "మన గురించి ఏమనుకుంటారు? *కామెంట్స్‌లో* చెప్పండి.", Y: 1000, look: "golden", cam: { pos: [-48, 40, -74], target: [0, 26, 0], fov: 46 } },
];
export const HUMANS_BOARD = { fps: 30, width: VW, height: VH, frames: SHOTS.length };

// ---------- the stage ----------
const SKY = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, toneMapped: false, fog: false,
  uniforms: { uA: { value: new THREE.Color() }, uB: { value: new THREE.Color() } },
  vertexShader: `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `uniform vec3 uA; uniform vec3 uB; varying vec3 vP; void main(){ float y = normalize(vP).y; gl_FragColor = vec4(mix(uB, uA, pow(smoothstep(-0.02, 0.75, y), 0.8)), 1.0);
  #include <colorspace_fragment>
  }` });
const Sky: React.FC<{ a: string; b: string }> = ({ a, b }) => {
  const { camera } = useThree();
  SKY.uniforms.uA.value.set(a); SKY.uniforms.uB.value.set(b);
  return <mesh ref={L1} material={SKY} position={camera.position.clone()} renderOrder={-10} frustumCulled={false}><sphereGeometry args={[2500, 64, 32]} /></mesh>;
};
const GL: React.FC<{ fog: Look["fog"] }> = ({ fog }) => {
  const { gl, scene } = useThree();
  gl.toneMapping = THREE.NoToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
  scene.fog = new THREE.Fog(fog[0], fog[1], fog[2]);
  return null;
};
const CamSet: React.FC<Cam> = ({ pos, target, fov }) => {
  const { camera } = useThree(); const c = camera as THREE.PerspectiveCamera;
  const dist = Math.hypot(pos[0] - target[0], pos[1] - target[1], pos[2] - target[2]);
  c.fov = fov; c.near = dist < 8 ? 0.05 : pos[1] < 5 ? 0.3 : 1; c.far = 3000; c.layers.enableAll();
  c.position.set(...pos); c.lookAt(...target); c.updateProjectionMatrix();
  return null;
};
const SOLID = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
const GLOW = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: false });

// lightning, rain and stars, built like everything else
function bolt(b: Builder, top: V3, bottom: V3) {
  const r = rng(66), n = 12; let p = top;
  for (let i = 1; i <= n; i++) {
    const k = i / n, q: V3 = [top[0] + (bottom[0] - top[0]) * k + (i < n ? (r() - 0.5) * 9 : 0), top[1] + (bottom[1] - top[1]) * k, top[2] + (bottom[2] - top[2]) * k + (i < n ? (r() - 0.5) * 6 : 0)];
    b.rod(p, q, 0.9, "#F4F8FF", "glow");
    if (i % 4 === 2) { let a = q; for (let j = 0; j < 3; j++) { const c: V3 = [a[0] + 4 + r() * 5, a[1] - 6 - r() * 5, a[2] + (r() - 0.5) * 5]; b.rod(a, c, 0.4, "#DCE6FF", "glow"); a = c; } }
    p = q;
  }
  b.ball(bottom, 3, "#FFF6D8", 1, undefined, "glow");
}
function rain(b: Builder, cam: Cam) {
  const r = rng(99), [px, py, pz] = cam.pos, [tx, ty, tz] = cam.target, d = Math.hypot(tx - px, ty - py, tz - pz), f: V3 = [(tx - px) / d, (ty - py) / d, (tz - pz) / d];
  for (let i = 0; i < 1100; i++) {
    const s = 3 + Math.pow(r(), 1.5) * 90, x = px + f[0] * s + (r() - 0.5) * s * 0.9, y = py + f[1] * s + (r() - 0.5) * s * 1.6, z = pz + f[2] * s + (r() - 0.5) * s * 0.9, L = 0.6 + s * 0.02;
    b.rod([x, y, z], [x + L * 0.15, y - L, z], 0.004 + s * 0.0004, "#AEBCCA", "glow");
  }
}
function stars(b: Builder) {
  const r = rng(7);
  for (let i = 0; i < 700; i++) { const a = r() * Math.PI * 2, e = Math.asin(0.08 + r() * 0.9), R = 1600; b.ball([Math.cos(a) * Math.cos(e) * R, Math.sin(e) * R, Math.sin(a) * Math.cos(e) * R], 1.2 + r() * 2.6, pick(["#FFFFFF", "#DDE6FF", "#FFF2D8"], r), 0, undefined, "glow"); }
}

const Scene: React.FC<{ s: Shot; look: Look }> = ({ s, look }) => {
  const geos = useMemo(() => {
    const b = new Builder();
    if (!s.set || s.withWorld) world(b, s.Y, look.lit, s.opt);
    if (s.set === "chai") chaiStall(b, [-64.6, 0.12, -2.4], -Math.PI / 2, s.Y, look.lit);
    if (s.set === "clock" || s.set === "clockOld") clockShop(b, s.set === "clockOld");
    if (s.set === "rebar") rebarSet(b);
    if (s.set === "granite") graniteSet(b);
    if (s.set === "soil500") soilSet(b, 500);
    if (s.set === "soil1000") soilSet(b, 1000);
    if (s.bolt) bolt(b, [-62, 86, 34], [-95, 13, 12]);
    if (s.rain) rain(b, s.cam);
    if (s.stars) stars(b);
    return b.finish();
  }, [s, look.lit]);
  const [sc, si, sp] = look.sun;
  return (
    <>
      <Sky a={look.sky[0]} b={look.sky[1]} />
      <hemisphereLight args={[look.hemi[0], look.hemi[1], look.hemi[2]]} />
      <directionalLight position={sp} intensity={si} color={sc} castShadow shadow-mapSize={[4096, 4096]} shadow-camera-left={-210} shadow-camera-right={210}
        shadow-camera-top={210} shadow-camera-bottom={-210} shadow-camera-near={1} shadow-camera-far={700} shadow-bias={-0.0005} shadow-normalBias={0.05} />
      {look.lit && !s.set ? [[-17, -17], [17, -17], [-17, 17], [17, 17]].map(([x, z]) => <pointLight key={`${x}${z}`} position={[x, 5, z]} color="#FFB060" intensity={900} decay={2} />) : null}
      {look.lit && !s.set ? <pointLight position={[-12, 40, 0]} color="#FFC890" intensity={1400} decay={2} /> : null}
      {s.opt?.burn === 1 ? [[-60, 14, 12], [-100, 14, -12], [-140, 14, 12]].map(([x, y, z]) => <pointLight key={x} position={[x, y, z]} color="#FF7A2A" intensity={4000} decay={2} />) : null}
      {s.set === "chai" ? <pointLight position={[-64.4, 2.0, -2.0]} color="#FFC878" intensity={14} decay={2} /> : null}
      {(look.points ?? []).map(([p, c, i], k) => <pointLight key={k} position={p} color={c} intensity={i} decay={2} />)}
      {geos.solid ? <mesh geometry={geos.solid} material={SOLID} castShadow receiveShadow /> : null}
      {geos.glow ? <mesh ref={L1} geometry={geos.glow} material={GLOW} /> : null}
    </>
  );
};

// ---------- the frame: badge, time, hook tag, the line of script ----------
const Sub: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: "absolute", left: 60, right: 60, bottom: 230, textAlign: "center", fontFamily: TE, fontWeight: 700, fontSize: 46, lineHeight: 1.45, color: "#FFFFFF", textShadow: "0 3px 18px rgba(0,0,0,0.75), 0 0 2px rgba(0,0,0,0.9)" }}>
    {text.split("*").map((p, i) => <span key={i} style={{ color: i % 2 ? "#FF7A3A" : "#FFFFFF" }}>{p}</span>)}
  </div>
);
export const HumansBoard: React.FC = () => {
  const f = useCurrentFrame(), s = SHOTS[Math.min(f, SHOTS.length - 1)], look = LOOKS[s.look];
  return (
    <AbsoluteFill style={{ background: look.sky[0] }}>
      <TeluguFont />
      <ThreeCanvas width={VW} height={VH} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} style={{ position: "absolute", inset: 0 }}>
        <GL fog={look.fog} />
        <CamSet {...s.cam} />
        <Scene s={s} look={look} />
        <Post strength={1} ink={0.55} fade={s.set && !s.withWorld ? undefined : [200, 420]} />
      </ThreeCanvas>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, rgba(0,0,0,0) 62%, rgba(0,0,0,0.45) 100%)" }} />
      <div style={{ position: "absolute", left: 60, top: 110, fontFamily: SANS, fontWeight: 800, fontSize: 70, letterSpacing: -1.5, color: "#FF5A1F", textShadow: "0 4px 24px rgba(0,0,0,0.35)" }}>{s.badge}</div>
      <div style={{ position: "absolute", right: 60, top: 126, fontFamily: SANS, fontWeight: 600, fontSize: 30, color: "#FFFFFF", opacity: 0.85, textShadow: "0 2px 10px rgba(0,0,0,0.5)" }}>{String(f + 1).padStart(2, "0")} · {s.t}</div>
      {s.hook ? <div style={{ position: "absolute", left: 62, top: 200, fontFamily: SANS, fontWeight: 700, fontSize: 26, letterSpacing: 3, color: "#16181D", background: "#FFD23A", padding: "6px 14px", borderRadius: 6 }}>{s.hook}</div> : null}
      {s.label ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "space-around", fontFamily: SANS, fontWeight: 800, fontSize: 38, color: "#FFFFFF", textShadow: "0 3px 14px rgba(0,0,0,0.5)" }}>
          <span>{s.label[0]}</span><span style={{ color: "#FFD23A" }}>{s.label[1]}</span>
        </div>
      ) : null}
      <Sub text={s.sub} />
    </AbsoluteFill>
  );
};
