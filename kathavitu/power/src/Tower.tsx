// "Mana deshanni nadipisthunnadhi evaru?" — the Tower: six cream-sandstone tiers, one identical walnut desk and ivory
// plaque per post (no colour-coding: every post gets the same seat), real official portraits seated behind the desks
// (cut out, normalised to the same face size in kathavitu/power/public/people), the Tricolour waving above the summit.
import { ThreeCanvas } from "@remotion/three";
import React, { useEffect, useMemo, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import * as THREE from "three";
import { CamCfg, Cam, Post, V3, VH, VW } from "../../../src/cyclone2/stage";

export type Seat = { id: string; te: string; en: string };
// tier 0 is the summit; ministers in the official cabinet order (Council of Ministers list, Cabinet Secretariat); each
// tier is read left to right in the order the VO names them
export const TIERS: Seat[][] = [
  [{ id: "Droupadi_Murmu", te: "రాష్ట్రపతి", en: "Droupadi Murmu" }],
  [{ id: "C_P_Radhakrishnan", te: "ఉపరాష్ట్రపతి", en: "C. P. Radhakrishnan" }, { id: "Narendra_Modi", te: "ప్రధానమంత్రి", en: "Narendra Modi" }],
  [{ id: "Om_Birla", te: "లోక్‌సభ స్పీకర్", en: "Om Birla" }, { id: "Surya_Kant", te: "భారత ప్రధాన న్యాయమూర్తి", en: "Justice Surya Kant" }],
  [{ id: "Rajnath_Singh", te: "రక్షణ మంత్రి", en: "Rajnath Singh" }, { id: "Amit_Shah", te: "హోం మంత్రి", en: "Amit Shah" },
    { id: "Nitin_Gadkari", te: "రోడ్డు రవాణా మంత్రి", en: "Nitin Gadkari" }, { id: "J_P_Nadda", te: "ఆరోగ్య శాఖ మంత్రి", en: "J. P. Nadda" },
    { id: "Shivraj_Singh_Chouhan", te: "వ్యవసాయ మంత్రి", en: "Shivraj Singh Chouhan" }],
  [{ id: "Nirmala_Sitharaman", te: "ఆర్థిక మంత్రి", en: "Nirmala Sitharaman" }, { id: "S_Jaishankar", te: "విదేశాంగ మంత్రి", en: "S. Jaishankar" },
    { id: "Piyush_Goyal", te: "వాణిజ్య, పరిశ్రమల మంత్రి", en: "Piyush Goyal" }, { id: "Pralhad_Joshi", te: "విద్యా శాఖ మంత్రి", en: "Pralhad Joshi" },
    { id: "Ashwini_Vaishnaw", te: "రైల్వే మంత్రి", en: "Ashwini Vaishnaw" }],
  [{ id: "N_S_Raja_Subramani", te: "చీఫ్ ఆఫ్ డిఫెన్స్ స్టాఫ్", en: "Gen. N. S. Raja Subramani" }, { id: "Dhiraj_Seth", te: "ఆర్మీ చీఫ్", en: "Gen. Dhiraj Seth" },
    { id: "Krishna_Swaminathan", te: "నేవీ చీఫ్", en: "Adm. Krishna Swaminathan" }, { id: "Amar_Preet_Singh", te: "ఎయిర్ ఫోర్స్ చీఫ్", en: "ACM A. P. Singh" },
    { id: "Ajit_Doval", te: "జాతీయ భద్రతా సలహాదారు", en: "Ajit Doval" }],
  [{ id: "Gyanesh_Kumar", te: "ప్రధాన ఎన్నికల కమిషనర్", en: "Gyanesh Kumar" }, { id: "K_Sanjay_Murthy", te: "కాగ్ (CAG)", en: "K. Sanjay Murthy" },
    { id: "Sanjay_Malhotra", te: "ఆర్‌బీఐ గవర్నర్", en: "Sanjay Malhotra" }, { id: "Ajay_Kumar_civil_servant", te: "యూపీఎస్సీ చైర్మన్", en: "Dr. Ajay Kumar" },
    { id: "V_Narayanan", te: "ఇస్రో చైర్మన్", en: "Dr. V. Narayanan" }],
];
export const RISE = 1.05, DEPTH = 1.7, GAP = 1.25;
const WIDTH = [3.8, 5.0, 5.8, 8.0, 8.8, 9.6, 10.4];
export const LAST = 6;
// people stand in at 1.55x life size against low news-desks, so faces lead every frame
const PS = 1.55, DESK = 0.55;
export const tierY = (i: number) => (TIERS.length - i) * RISE;    // floor height of tier i
export const tierZ = (i: number) => i * DEPTH;                      // front edge of tier i
// where seat k of tier i sits (desk centre on the floor)
export const seatPos = (i: number, k: number): V3 => [(k - (TIERS[i].length - 1) / 2) * GAP, tierY(i), tierZ(i) - 0.45];

export const STONE = "#E8DAC0", STONE_D = "#CDBB9C", WALNUT = "#5A3A26", WALNUT_TOP = "#6E4A31", IVORY = "#F3EBDD", LIGHT = "#FFE2B0";
const L1 = (o: THREE.Object3D | null) => { if (o) o.layers.set(1); };   // not ink-outlined (photos, glows, sky)

// ---------- assets: every portrait texture + the plaque textures (drawn once the Telugu font is in) ----------
export type Assets = { faces: Record<string, THREE.Texture>; plaques: Record<string, THREE.Texture>; chakra: THREE.Texture };
function plaque(s: Seat) {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = IVORY; g.fillRect(0, 0, 1024, 256);
  g.strokeStyle = "#B89F7A"; g.lineWidth = 6; g.strokeRect(10, 10, 1004, 236);
  g.fillStyle = "#1E1A14"; g.textAlign = "center"; g.textBaseline = "middle";
  let fs = 92; g.font = `800 ${fs}px 'Noto Sans Telugu'`;
  while (g.measureText(s.te).width > 940 && fs > 40) { fs -= 4; g.font = `800 ${fs}px 'Noto Sans Telugu'`; }
  g.fillText(s.te, 512, 104);
  g.fillStyle = "#5A4A38"; g.font = "600 56px Geist, Inter, sans-serif"; g.fillText(s.en, 512, 190);
  // the same thin tricolour hairline on every plaque
  [["#FF9933", 0], ["#FFFFFF", 1], ["#138808", 2]].forEach(([col, j]) => { g.fillStyle = col as string; g.fillRect(392 + (j as number) * 80, 228, 80, 8); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function chakra() {
  const c = document.createElement("canvas"); c.width = 900; c.height = 600;
  const g = c.getContext("2d")!;
  [["#FF9933", 0], ["#FFFFFF", 200], ["#138808", 400]].forEach(([col, y]) => { g.fillStyle = col as string; g.fillRect(0, y as number, 900, 200); });
  g.strokeStyle = "#000080"; g.fillStyle = "#000080"; g.lineWidth = 7;
  g.beginPath(); g.arc(450, 300, 86, 0, Math.PI * 2); g.stroke();
  for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2; g.beginPath(); g.moveTo(450, 300); g.lineTo(450 + Math.cos(a) * 86, 300 + Math.sin(a) * 86); g.lineWidth = 3; g.stroke(); }
  g.beginPath(); g.arc(450, 300, 16, 0, Math.PI * 2); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function useTowerAssets() {
  const [a, setA] = useState<Assets | null>(null);
  const [h] = useState(() => delayRender("tower assets"));
  useEffect(() => {
    const font = new FontFace("Noto Sans Telugu", `url(${staticFile("fonts/telugu/nst-1.woff2")})`, { weight: "100 900" });
    const seats = TIERS.flat(), loader = new THREE.TextureLoader();
    Promise.all([
      font.load().then((f) => { document.fonts.add(f); return document.fonts.load("600 56px Geist"); }),
      ...seats.map((s) => loader.loadAsync(staticFile(`power/people/${s.id}.png`)).then((t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return [s.id, t] as const; })),
    ]).then(([, ...tex]) => {
      const faces = Object.fromEntries(tex as (readonly [string, THREE.Texture])[]);
      setA({ faces, plaques: Object.fromEntries(seats.map((s) => [s.id, plaque(s)])), chakra: chakra() });
    });
  }, []);
  return { a, h };
}
// released from inside the canvas once it has mounted with everything
export const Ready: React.FC<{ h: number }> = ({ h }) => { useEffect(() => { requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h))); }, [h]); return null; };

// ---------- pieces ----------
const toon = (c: string) => new THREE.MeshToonMaterial({ color: c });
const Seated: React.FC<{ s: Seat; a: Assets; p: V3; lit: number }> = ({ s, a, p, lit }) => {
  const mats = useMemo(() => ({ walnut: toon(WALNUT), top: toon(WALNUT_TOP) }), []);
  return (
    <group position={p}>
      {/* the person: photo plane, its row 430 px level with the desk top */}
      <mesh ref={L1} position={[0, DESK + 0.43 * PS - 0.38 * PS, -0.22]}>
        <planeGeometry args={[0.6 * PS, 0.76 * PS]} />
        <meshBasicMaterial map={a.faces[s.id]} transparent alphaTest={0.4} toneMapped={false} color={new THREE.Color(1, 0.97, 0.93).multiplyScalar(0.55 + 0.45 * lit)} />
      </mesh>
      {/* the desk, identical for every post */}
      <mesh position={[0, DESK / 2, 0]} material={mats.walnut}><boxGeometry args={[1.02, DESK, 0.44]} /></mesh>
      <mesh position={[0, DESK + 0.02, 0.01]} material={mats.top}><boxGeometry args={[1.08, 0.04, 0.5]} /></mesh>
      <mesh position={[0, DESK * 0.55, 0.225]}><planeGeometry args={[0.92, 0.23]} /><meshToonMaterial map={a.plaques[s.id]} /></mesh>
    </group>
  );
};


// the President's summit: a sandstone chhatri (domed canopy, after the Rashtrapati Bhavan dome) over the seat, a
// maroon carpet down the summit steps and a brass lamp on either side; the State Emblem is deliberately not used
const Summit: React.FC<{ t: number }> = ({ t }) => {
  const m = useMemo(() => ({ cream: toon("#EFE3CB"), red: toon("#B4654A"), copper: toon("#A2623C"), carpet: toon("#7A1F24"), brass: toon("#B98B3E"),
    flame: new THREE.MeshBasicMaterial({ color: "#FFB347", toneMapped: false }) }), []);
  const y = tierY(0), z = seatPos(0, 0)[2] - 0.15, W2 = 0.98, D2 = 0.72, H = 2.15;
  const flick = (k: number) => 1 + 0.12 * Math.sin(t * 13 + k * 2) + 0.06 * Math.sin(t * 29 + k);
  return (
    <group>
      {/* the canopy: four slim columns, a red-sandstone band, drum, onion-free dome and finial */}
      <group position={[0, y, z]}>
        {[[-W2, -D2], [W2, -D2], [-W2, D2], [W2, D2]].map(([x, zz], k) => (
          <group key={k} position={[x, 0, zz]}>
            <mesh position={[0, 0.08, 0]} material={m.red}><boxGeometry args={[0.24, 0.16, 0.24]} /></mesh>
            <mesh position={[0, H / 2, 0]} material={m.cream}><cylinderGeometry args={[0.07, 0.085, H, 14]} /></mesh>
            <mesh position={[0, H - 0.05, 0]} material={m.cream}><boxGeometry args={[0.2, 0.1, 0.2]} /></mesh>
          </group>
        ))}
        <mesh position={[0, H + 0.08, 0]} material={m.red}><boxGeometry args={[2 * W2 + 0.34, 0.16, 2 * D2 + 0.34]} /></mesh>
        <mesh position={[0, H + 0.2, 0]} material={m.cream}><boxGeometry args={[2 * W2 + 0.44, 0.08, 2 * D2 + 0.44]} /></mesh>
        <mesh position={[0, H + 0.36, 0]} material={m.cream}><cylinderGeometry args={[0.72, 0.76, 0.26, 32]} /></mesh>
        <mesh position={[0, H + 0.49, 0]} scale={[1, 0.82, 1]} material={m.copper}><sphereGeometry args={[0.74, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
        <mesh position={[0, H + 1.12, 0]} material={m.brass}><cylinderGeometry args={[0.03, 0.05, 0.22, 10]} /></mesh>
        <mesh position={[0, H + 1.26, 0]} material={m.brass}><sphereGeometry args={[0.06, 12, 8]} /></mesh>
      </group>
      {/* maroon carpet down the summit riser */}
      <mesh position={[0, y / 2 + 0.3, tierZ(0) + 0.612]} material={m.carpet}><boxGeometry args={[1.1, y - 0.6 + 0.01, 0.012]} /></mesh>
      <mesh position={[0, y + 0.006, tierZ(0) + 0.33]} material={m.carpet}><boxGeometry args={[1.1, 0.012, 0.56]} /></mesh>
      {/* brass lamps */}
      {[-1.55, 1.55].map((x, k) => (
        <group key={k} position={[x, y, tierZ(0) + 0.25]}>
          <mesh position={[0, 0.06, 0]} material={m.brass}><cylinderGeometry args={[0.16, 0.2, 0.12, 16]} /></mesh>
          <mesh position={[0, 0.55, 0]} material={m.brass}><cylinderGeometry args={[0.035, 0.05, 0.9, 10]} /></mesh>
          <mesh position={[0, 1.02, 0]} material={m.brass}><cylinderGeometry args={[0.2, 0.08, 0.08, 16]} /></mesh>
          <mesh ref={L1} position={[0, 1.12, 0]} scale={[1, flick(k), 1]} material={m.flame}><coneGeometry args={[0.045, 0.16, 10]} /></mesh>
          <pointLight position={[0, 1.2, 0.1]} color="#FFB060" intensity={2.2 * flick(k)} distance={4} decay={2} />
        </group>
      ))}
    </group>
  );
};

// the Tricolour on a pole above the summit, rippling as a function of time
const Flag: React.FC<{ t: number; tex: THREE.Texture; at: V3; pole?: number }> = ({ t, tex, at, pole = 4.2 }) => {
  const geo = useMemo(() => new THREE.PlaneGeometry(2.4, 1.6, 36, 18), []);
  const base = useMemo(() => Float32Array.from(geo.attributes.position.array), [geo]);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let k = 0; k < pos.count; k++) {
    const x = base[k * 3], y = base[k * 3 + 1], u = (x + 1.2) / 2.4;
    pos.setXYZ(k, x - 0.05 * u * u, y - 0.04 * u * Math.sin(t * 2.1 + x * 2), 0.16 * u * Math.sin(x * 3.1 - t * 4.2) + 0.05 * u * Math.sin(y * 4 + t * 3));
  }
  pos.needsUpdate = true; geo.computeVertexNormals();
  return (
    <group position={at}>
      <mesh position={[0, pole / 2, 0]} material={toon("#9A8A72")}><cylinderGeometry args={[0.035, 0.05, pole, 12]} /></mesh>
      <mesh position={[1.24, pole - 0.8, 0]} geometry={geo}><meshToonMaterial map={tex} side={THREE.DoubleSide} /></mesh>
    </group>
  );
};

// a sky dome: deep night blue above, warm haze at the horizon
const Sky: React.FC = () => {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "varying vec3 vP; void main(){ float h = clamp(vP.y * 1.6 + 0.12, 0.0, 1.0); vec3 lo = vec3(0.36, 0.25, 0.22), mid = vec3(0.10, 0.12, 0.24), hi = vec3(0.03, 0.04, 0.10); vec3 c = mix(lo, mid, smoothstep(0.0, 0.35, h)); c = mix(c, hi, smoothstep(0.35, 1.0, h)); gl_FragColor = vec4(c, 1.0); }",
  }), []);
  return <mesh ref={L1} material={mat} renderOrder={-1}><sphereGeometry args={[180, 32, 16]} /></mesh>;
};

export type TowerProps = { a: Assets; t: number; lit?: (i: number, k: number) => number; extra?: React.ReactNode };
export const Tower: React.FC<TowerProps> = ({ a, t, lit = () => 1, extra }) => {
  const stone = useMemo(() => toon(STONE), []), stoneD = useMemo(() => toon(STONE_D), []);
  const glow = useMemo(() => new THREE.MeshBasicMaterial({ color: LIGHT, toneMapped: false }), []);
  return (
    <>
      {/* plinth and the six tiers, each a solid block reaching back into the dark */}
      <mesh position={[0, RISE / 2, tierZ(LAST) / 2 - 2.2]} material={stoneD}><boxGeometry args={[WIDTH[LAST] + 2.4, RISE, tierZ(LAST) + 1.9 + 4.4]} /></mesh>
      {TIERS.map((_, i) => {
        const y = tierY(i), z = tierZ(i), back = -3.2, d = z - back + 0.6;
        return (
          <group key={i}>
            <mesh position={[0, y / 2, back + d / 2]} material={stone}><boxGeometry args={[WIDTH[i], y, d]} /></mesh>
            {/* sandstone courses on the riser */}
            {[0.35, 0.7].map((h) => <mesh key={h} position={[0, y - h, z + 0.601]} material={stoneD}><boxGeometry args={[WIDTH[i] - 0.02, 0.03, 0.01]} /></mesh>)}
            {/* the warm light line along the step edge */}
            <mesh ref={L1} position={[0, y + 0.012, z + 0.6]} material={glow}><boxGeometry args={[WIDTH[i], 0.035, 0.05]} /></mesh>
          </group>
        );
      })}
      {TIERS.map((row, i) => row.map((s, k) => <Seated key={s.id} s={s} a={a} p={seatPos(i, k)} lit={lit(i, k)} />))}
      <Summit t={t} />
      <Flag t={t} tex={a.chakra} at={[-0.05, tierY(0), -2.6]} pole={5.6} />
      {extra}
    </>
  );
};

export const Lights: React.FC = () => (
  <>
    <hemisphereLight args={["#AFC0FF", "#6A4A34", 1.25]} />
    <directionalLight position={[-6, 14, 18]} intensity={2.9} color="#FFE2B8" />
    <directionalLight position={[10, 6, -6]} intensity={0.8} color="#9DB2FF" />
  </>
);

export const TowerCanvas: React.FC<{ c: CamCfg; children: React.ReactNode; h: number }> = ({ c, children, h }) => (
  <ThreeCanvas width={VW} height={VH} gl={{ antialias: true, preserveDrawingBuffer: true }} style={{ position: "absolute", inset: 0 }}>
    <fog attach="fog" args={["#141A30", 40, 140]} />
    <Cam {...c} />
    <Sky />
    <Lights />
    {children}
    <Post strength={1} ink={0.45} fade={[30, 90]} />
    <Ready h={h} />
  </ThreeCanvas>
);
