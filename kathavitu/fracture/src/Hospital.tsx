// Fracture film - the hospital: the X-ray room. The patient sits on a stool with the hurt forearm on the hand table (the
// table is placed under his real hand from the pose), the X-ray tube hangs over it from a ceiling arm, the monitor shows
// the X-ray of the broken radius, the doctor stands beside it.
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { createPortal, useFrame, useThree } from "@react-three/fiber";
import { KalLight } from "../../kaleshwaram/src/env";
import { SceneProps } from "../../dowleswaram/src/kit";
import { DOCTOR, PATIENT, SWELL, XRAY, poseMan, reach, useMan } from "./Character";
import { RealBones, RealForearm, useRealBones, xrayBoneMat } from "./RealBones";
import { Model } from "../../steel/src/models";

export const HURT = "L";   // the arm that broke (he lands on his left hand in the fall)
const PCLIPS = {}, PMX = { seated: "fracture/xbot-seated_table.glb" };
const DMX = { idle: "fracture/xbot-stand_idle.glb", point: "fracture/xbot-point_bent.glb", hold: "fracture/xbot-holding_idle.glb", take: "fracture/xbot-taking_item.glb" };


// ---------- the X-ray picture on the monitor (drawn: radius + ulna, wrist and hand bones; broken or set) ----------
export const xrayImage = (broken: number) => {
  const c = document.createElement("canvas"); c.width = 512; c.height = 820; const x = c.getContext("2d")!;
  const bg = x.createRadialGradient(256, 420, 40, 256, 420, 520); bg.addColorStop(0, "#26303A"); bg.addColorStop(1, "#05070A"); x.fillStyle = bg; x.fillRect(0, 0, 512, 820);
  // soft tissue
  x.fillStyle = "rgba(150,170,185,0.16)"; x.beginPath(); x.ellipse(256, 430, 125, 420, 0, 0, Math.PI * 2); x.fill();
  const bone = (pts: [number, number][], w: number) => {
    x.lineCap = "round"; x.lineJoin = "round";
    for (const [lw, col] of [[w + 10, "rgba(220,235,245,0.18)"], [w, "rgba(232,240,246,0.92)"], [w * 0.45, "rgba(255,255,255,0.55)"]] as [number, string][]) {
      x.strokeStyle = col; x.lineWidth = lw; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke();
    }
  };
  // forearm: the ulna (whole) and the radius, broken near the wrist; the wrist piece tilts back when broken
  bone([[300, 815], [296, 520], [292, 330]], 34);
  bone([[212, 815], [218, 560], [222, 400]], 36);
  x.save(); x.translate(222 + 10 * broken, 372 - 4 * broken); x.rotate(-0.28 * broken);
  bone([[0, 0], [-4, -28], [-10, -58]], 44); x.restore();
  if (broken > 0.5) { x.strokeStyle = "rgba(255,80,40,0.9)"; x.lineWidth = 3; x.beginPath(); x.moveTo(196, 392); x.lineTo(214, 384); x.lineTo(226, 396); x.lineTo(248, 386); x.stroke(); }
  // wrist bones and the hand
  const carp: [number, number][] = [[206, 280], [236, 276], [266, 280], [292, 286], [218, 250], [248, 246], [276, 250], [298, 256]];
  carp.forEach(([a, b]) => { x.fillStyle = "rgba(232,240,246,0.88)"; x.beginPath(); x.ellipse(a + 4 * broken, b, 14, 12, 0, 0, Math.PI * 2); x.fill(); });
  [[200, -0.42], [232, -0.12], [262, 0.02], [290, 0.14], [316, 0.3]].forEach(([a, ang], f) => {
    const L = f === 0 ? [70, 52, 40] : [92, 54, 36, 26], dx = Math.sin(ang), dy = -Math.cos(ang); let px = a + 4 * broken, py = f === 0 ? 250 : 232;
    L.forEach((l, j) => { const nx = px + dx * l, ny = py + dy * l; bone([[px, py], [nx, ny]], j === 0 ? 15 : 12 - j * 1.5); px = nx + dx * 6; py = ny + dy * 6; });
  });
  x.fillStyle = "rgba(255,255,255,0.75)"; x.font = "600 26px Inter, Arial"; x.fillText("L", 460, 50); x.font = "500 16px Inter, Arial"; x.fillText("WRIST  PA", 30, 790);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.x = -1; return t;
};

// ---------- the room: a real X-ray suite ----------
const speckle = (base: string, dots: string, n: number, rep: number) => {
  const c = document.createElement("canvas"); c.width = c.height = 512; const x = c.getContext("2d")!;
  x.fillStyle = base; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < n; i++) { x.fillStyle = dots; x.globalAlpha = 0.08 + (i % 5) * 0.03; x.fillRect((i * 97.3) % 512, (i * 61.7 + i * i * 0.011) % 512, 1 + (i % 3), 1 + (i % 2)); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
export const PAT: [number, number] = [-0.42, -0.02];   // where the patient's stool stands
export const XR = { h: 1.85, p: [0.35, 0, 0.95] as [number, number, number], ry: Math.PI };   // the X-ray machine: height, place, turn
const Room: React.FC<{ t: number; broken: number; hand: THREE.Vector3; beam: number; screen?: THREE.Texture }> = ({ t, broken, hand, beam, screen: live }) => {
  const M = useMemo(() => ({
    floor: new THREE.MeshPhysicalMaterial({ map: speckle("#D3D6D4", "#6E7774", 2600, 10), roughness: 0.22, clearcoat: 0.6, clearcoatRoughness: 0.25 }),
    wall: new THREE.MeshStandardMaterial({ color: "#EEF1EF", roughness: 0.85 }), band: new THREE.MeshStandardMaterial({ color: "#5F9C9A", roughness: 0.6 }),
    rail: new THREE.MeshStandardMaterial({ color: "#C8CFCF", roughness: 0.35, metalness: 0.5 }), panel: new THREE.MeshBasicMaterial({ color: "#FFFFFF", toneMapped: false }),
    glass: new THREE.MeshPhysicalMaterial({ color: "#1C3A4C", roughness: 0.05, metalness: 0.2, emissive: "#0E2C40", emissiveIntensity: 0.8 }),
    frame: new THREE.MeshStandardMaterial({ color: "#B7BEBE", roughness: 0.4, metalness: 0.4 }), dark: new THREE.MeshStandardMaterial({ color: "#1E2328", roughness: 0.4 }),
    pad: new THREE.MeshStandardMaterial({ color: "#2F4651", roughness: 0.6 }), metal: new THREE.MeshStandardMaterial({ color: "#A9B0B4", roughness: 0.3, metalness: 0.7 }),
    light: new THREE.MeshBasicMaterial({ color: "#FFB347", transparent: true, opacity: 0.32, depthWrite: false }),
    cab: new THREE.MeshStandardMaterial({ color: "#F4F5F3", roughness: 0.5 }), handle: new THREE.MeshStandardMaterial({ color: "#8C9396", roughness: 0.3, metalness: 0.8 }),
  }), []);
  M.light.opacity = 0.3 + 0.25 * beam * (0.5 + 0.5 * Math.sin(t * 9));
  const img = useMemo(() => xrayImage(broken), [broken > 0.5]);
  const screen = useMemo(() => new THREE.MeshBasicMaterial({ map: img, toneMapped: false }), [img]);
  if (live && screen.map !== live) { screen.map = live; screen.needsUpdate = true; }
  return <>
    <mesh rotation={[-Math.PI / 2, 0, 0]} material={M.floor} receiveShadow><planeGeometry args={[14, 14]} /></mesh>
    {/* back wall: white above, a teal band and a steel wall rail below; the control-room window */}
    <mesh position={[0, 1.6, -2.6]} material={M.wall} receiveShadow><boxGeometry args={[10, 3.2, 0.12]} /></mesh>
    <mesh position={[0, 0.55, -2.53]} material={M.band}><boxGeometry args={[10, 1.1, 0.02]} /></mesh>
    <mesh position={[0, 1.12, -2.5]} material={M.rail}><boxGeometry args={[10, 0.06, 0.05]} /></mesh>
    <group position={[-1.6, 1.75, -2.53]}><mesh material={M.frame}><boxGeometry args={[1.9, 0.95, 0.04]} /></mesh><mesh material={M.glass} position={[0, 0, 0.025]}><planeGeometry args={[1.78, 0.83]} /></mesh></group>
    {/* side wall with tall cabinets */}
    <mesh position={[-3.3, 1.6, 0]} material={M.wall} receiveShadow><boxGeometry args={[0.12, 3.2, 10]} /></mesh>
    <mesh position={[-3.23, 0.55, 0]} material={M.band}><boxGeometry args={[0.02, 1.1, 10]} /></mesh>
    {[-1.6, -0.9].map((z) => <group key={z} position={[-3.0, 0, z]}><mesh position={[0, 1.0, 0]} material={M.cab} castShadow receiveShadow><boxGeometry args={[0.5, 2.0, 0.66]} /></mesh><mesh position={[0.26, 1.05, 0.2]} material={M.handle}><boxGeometry args={[0.02, 0.3, 0.025]} /></mesh></group>)}
    {/* ceiling light panels (seen in the wide shots) */}
    {[[-1, -0.5], [1, -0.5], [-1, 1.5], [1, 1.5]].map(([x, z], i) => <mesh key={i} position={[x, 3.19, z]} rotation={[Math.PI / 2, 0, 0]} material={M.panel}><planeGeometry args={[1.1, 0.55]} /></mesh>)}
    {/* the X-ray machine (Meshy), the light field on his wrist */}
    <Model name="fx_xray" force h={XR.h} p={XR.p} ry={XR.ry} />
    {/* the collimator's light field on his wrist, and the X-ray beam when it fires */}
    <LightField hand={hand} k={0.75 + 0.25 * beam * (0.5 + 0.5 * Math.sin(t * 9))} />
    {/* the stool */}
    <mesh position={[PAT[0], 0.25, PAT[1]]} material={M.metal} castShadow><cylinderGeometry args={[0.035, 0.05, 0.46, 12]} /></mesh>
    <mesh position={[PAT[0], 0.49, PAT[1]]} material={M.pad} castShadow><cylinderGeometry args={[0.23, 0.23, 0.08, 28]} /></mesh>
    {/* a hospital bed against the side wall */}
    <Model name="h_bed" force L={2.2} p={[-2.55, 0, 1.6]} ry={Math.PI / 2} />
    {/* the monitor on its wall arm, the X-ray picture on it */}
    <group position={[-1.15, 0, -2.3]} rotation={[0, 0.35, 0]}>
      <mesh position={[0, 1.55, -0.16]} material={M.metal}><boxGeometry args={[0.06, 0.06, 0.2]} /></mesh>
      <mesh position={[0, 1.55, 0]} material={M.dark} castShadow><boxGeometry args={[0.62, 0.88, 0.05]} /></mesh>
      <mesh position={[0, 1.55, 0.027]} material={screen}><planeGeometry args={[0.56, 0.82]} /></mesh>
    </group>
  </>;
};

// the collimator's light: an amber beam from the tube head that lights his wrist and the table under it
const LightField: React.FC<{ hand: THREE.Vector3; k: number }> = ({ hand, k }) => {
  const target = useMemo(() => new THREE.Object3D(), []);
  target.position.set(hand.x - 0.03, hand.y, hand.z - 0.05); target.updateMatrixWorld();
  return <><primitive object={target} /><spotLight position={[hand.x - 0.03, hand.y + 0.62, hand.z - 0.05]} target={target} angle={0.27} penumbra={0.18} intensity={14 * k} distance={2} decay={1.4} color="#FFB04A" /></>;
};

// ---------- the hospital shots: one scene, set up per shot ----------
// doc: what the doctor does; xr: the X-ray window on his arm; crack: how far the radius is out of line; cast: the plaster
// (wrap 0..1, then saw / open); mon: the monitor picture; swell: the red puffy wrist; cam: the framing
type Shot = { doc?: "point" | "hold" | "take" | "idle"; xr?: number; crack?: number; healed?: boolean; cast?: { wrap: number; saw?: number; open?: number }; mon?: "broken" | "set" | "healed"; swell?: number; beam?: number; cam: "fixed" | "hand" | "arm" | "monitor" };
export const SHOTS: Record<string, Shot> = {
  "fx-h1": { doc: "point", cam: "fixed" }, "fx-h2": { doc: "point", cam: "fixed" }, "fx-h3": { doc: "point", cam: "fixed" }, "fx-h4": { doc: "point", cam: "fixed" }, "fx-h5": { doc: "point", cam: "fixed" },
  "fx-h6": { doc: "point", beam: 1, cam: "hand" }, "fx-h7": { doc: "point", cam: "fixed" },
  "fx-sw": { doc: "idle", swell: 1, cam: "hand" },                                   // line 4: swollen, red wrist
  "fx-xm": { doc: "point", mon: "broken", cam: "monitor" },                          // line 5: the X-ray on the monitor
  "fx-r1": { doc: "hold", xr: 1, crack: 0.55, cam: "arm" },                         // line 6: reduction, the doctor pulls
  "fx-r2": { doc: "hold", xr: 1, crack: 0.05, cam: "arm" },                         //          and the bone is back in line
  "fx-xh": { doc: "point", mon: "healed", cam: "monitor" },
  "fx-cx": { doc: "point", mon: "set", cam: "monitor" },                             // line 7: the check X-ray
  "fx-k1": { doc: "hold", cast: { wrap: 0.55 }, cam: "arm" },                        // line 8: the cast being wrapped
  "fx-k2": { doc: "idle", cast: { wrap: 1 }, cam: "arm" },                           //          done
  "fx-k3": { doc: "hold", cast: { wrap: 1, saw: 0.6 }, cam: "arm" },                 // line 14: 6 weeks, the cast saw
  "fx-rw": { doc: "hold", xr: 1, crack: 0.55, cam: "fixed" },
  "fx-k4": { doc: "hold", cast: { wrap: 1, open: 1 }, xr: 1, healed: true, cam: "arm" }, //       the cast opens, the bone has knitted
};

// the plaster cast round the forearm (forearm space: elbow at the origin, wrist along +y): gauze bands wrapped from the
// wrist up to `wrap`; a saw line; the two halves swing open
const gauze = () => { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d")!; x.fillStyle = "#F3F1EA"; x.fillRect(0, 0, 256, 256); x.strokeStyle = "rgba(170,165,150,0.35)"; for (let i = 0; i < 256; i += 6) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 256); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(256, i); x.stroke(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 3); t.colorSpace = THREE.SRGBColorSpace; return t; };
const Cast: React.FC<{ len: THREE.Vector3; wrap: number; saw: number; open: number; t: number }> = ({ len, wrap, saw, open, t }) => {
  const L = len.length(), q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), len.clone().normalize()), [len]);
  const M = useMemo(() => ({ cast: new THREE.MeshStandardMaterial({ map: gauze(), roughness: 0.95, side: THREE.DoubleSide }), roll: new THREE.MeshStandardMaterial({ color: "#F6F4EE", roughness: 0.9 }), saw: new THREE.MeshStandardMaterial({ color: "#E06A1C", roughness: 0.5 }), blade: new THREE.MeshStandardMaterial({ color: "#C9CED2", metalness: 0.8, roughness: 0.25 }), line: new THREE.MeshBasicMaterial({ color: "#7A756A" }) }), []);
  const y0 = L * 1.02, y1 = L * 0.22, yw = y0 - (y0 - y1) * Math.min(1, wrap);   // wrapped from the wrist (y0) toward the elbow
  const prof = (k0: number, k1: number) => { const pts: THREE.Vector2[] = []; for (let i = 0; i <= 12; i++) { const y = k0 + (k1 - k0) * (i / 12), u = (y - y1) / (y0 - y1); pts.push(new THREE.Vector2(0.036 + 0.016 * (1 - u) + 0.004 * Math.sin(u * 12), y)); } return pts; };
  const half = (side: number) => <mesh material={M.cast}><latheGeometry args={[prof(yw, y0), 40, side > 0 ? 0 : Math.PI, Math.PI]} /></mesh>;
  return <group quaternion={q}>
    {open > 0 ? <>
      <group position={[0, 0, 0.05 * open]} rotation={[0, 0, 0.12 * open]}>{half(1)}</group>
      <group position={[0, 0, -0.012 * open]}>{half(-1)}</group>
    </> : <>{half(1)}{half(-1)}</>}
    {/* the roll of plaster bandage going round while it is being wrapped */}
    {wrap > 0.02 && wrap < 0.99 ? <mesh material={M.roll} position={[0.055 * Math.cos(t * 6), yw, 0.055 * Math.sin(t * 6)]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.022, 0.022, 0.07, 20]} /></mesh> : null}
    {/* the cast saw running along the top of the cast; its cut line behind it */}
    {saw > 0 ? <>
      <mesh material={M.line} position={[0, y0 - ((y0 - yw) * saw) / 2, 0.052]}><boxGeometry args={[0.004, (y0 - yw) * saw, 0.004]} /></mesh>
      <group position={[0, y0 - (y0 - yw) * saw, 0.075]}><mesh material={M.saw} position={[0, 0, 0.05]} rotation={[0.5, 0, 0]}><cylinderGeometry args={[0.016, 0.019, 0.13, 16]} /></mesh><mesh material={M.saw} position={[0, 0, 0.0]}><boxGeometry args={[0.03, 0.03, 0.03]} /></mesh><mesh material={M.blade} position={[0, 0, -0.022]} rotation={[0.08 * Math.sin(t * 90), 0, Math.PI / 2]}><cylinderGeometry args={[0.022, 0.022, 0.003, 24]} /></mesh></group>
    </> : null}
  </group>;
};

// the monitor X-ray, rendered from the real bones into a texture each frame
const useXrayScreen = (RB: RealBones | null, crack: number, healed: boolean) => {
  const { gl } = useThree();
  const S = useMemo(() => {
    const rt = new THREE.WebGLRenderTarget(512, 820), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(22, 512 / 820, 0.1, 50);
    rt.texture.colorSpace = THREE.SRGBColorSpace;
    scene.background = new THREE.Color("#06090C"); cam.position.set(0, 0, 17); cam.lookAt(0, 0, 0);
    const tissue = new THREE.Mesh(new THREE.CapsuleGeometry(0.62, 4.4, 8, 24), new THREE.MeshBasicMaterial({ color: "#2A3540", transparent: true, opacity: 0.5 }));
    tissue.scale.set(1, 1, 0.6); scene.add(tissue);
    return { rt, scene, cam, mat: xrayBoneMat(), group: new THREE.Group(), ring: new THREE.MeshBasicMaterial({ color: "#FF4A2A", transparent: true, opacity: 0.9, depthTest: false }) };
  }, []);
  useFrame(() => {
    if (!RB) return;
    S.scene.remove(S.group); S.group = new THREE.Group(); const g = S.group;
    const k = 5.2 / RB.len, m = (geo: THREE.BufferGeometry) => new THREE.Mesh(geo, S.mat);
    const inner = new THREE.Group(); inner.scale.setScalar(k); inner.rotation.set(0, 0.2, Math.PI); g.add(inner);
    inner.add(m(RB.ulna));
    if (healed) inner.add(m(RB.radius));
    else { inner.add(m(RB.radA)); const b = new THREE.Group(); b.position.set(RB.cBreak.x + RB.rBreak * 2.0 * crack, RB.cBreak.y - RB.rBreak * 0.9 * crack, RB.cBreak.z); b.rotation.z = -0.32 * crack; const bi = new THREE.Group(); bi.position.set(-RB.cBreak.x, -RB.cBreak.y, -RB.cBreak.z); bi.add(m(RB.radB)); b.add(bi); inner.add(b); }
    if (!healed && crack > 0.3) { const ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.5, 48), S.ring); const c = RB.cBreak.clone().multiplyScalar(k).applyEuler(inner.rotation); ring.position.set(c.x, c.y, 2); g.add(ring); }
    S.scene.add(g); const prev = gl.getRenderTarget(); gl.setRenderTarget(S.rt); gl.render(S.scene, S.cam); gl.setRenderTarget(prev);
  }, -1);
  return S.rt.texture;
};

export const XrayRoom: React.FC<SceneProps> = ({ ka, t, L: look }) => {
  const sh = SHOTS[look.id] ?? { cam: "fixed", doc: "point" };
  const pat = useMan(PCLIPS, PMX, PATIENT), doc = useMan({}, DMX, DOCTOR), RB = useRealBones();
  const hand = useMemo(() => new THREE.Vector3(0.25, 0.75, 0.45), []), elbow = useMemo(() => new THREE.Vector3(), []);
  if (pat) {
    poseMan(pat, "seated", 1 + t * 0.5, { brows: 0.3, wince: (sh.swell ?? 0) * 0.5 + 0.2 }); pat.root.position.set(PAT[0], 0, PAT[1]); pat.root.rotation.set(0, 0, 0); pat.root.updateMatrixWorld(true);
    pat.bones[`Bip01_${HURT}_Hand`].getWorldPosition(hand); pat.bones[`Bip01_${HURT}_Forearm`].getWorldPosition(elbow);
    XRAY.a.value.copy(elbow); XRAY.b.value.copy(hand); pat.bones[`Bip01_${HURT}_Finger22`].getWorldPosition(XRAY.c.value); XRAY.k.value = sh.xr ?? 0;
    SWELL.c.value.copy(elbow).lerp(hand, 0.85); SWELL.r.value = 0.09; SWELL.k.value = sh.swell ?? 0;
  }
  if (doc) {
    const clip = sh.doc ?? "point"; poseMan(doc, clip, 0.6 + t * 0.4, { brows: 0.2 });
    if (clip === "hold") {   // she stands at the table end, bent over his wrist, holding it
      // she stands at his left side, facing his hand, bent forward from the waist: her left hand holds his hand (and pulls it
      // along the arm), her right hand steadies his forearm
      doc.root.position.set(hand.x + 0.5, 0, hand.z + 0.02); doc.root.rotation.set(0, -Math.PI / 2, 0);
      for (const [n, a] of [["Bip01_Spine", 0.18], ["Bip01_Spine1", 0.24], ["Bip01_Spine2", 0.2]] as [string, number][]) doc.bones[n]?.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, a)));
      doc.root.updateMatrixWorld(true);
      const along = new THREE.Vector3().subVectors(hand, elbow).normalize(), pull = 0.025 * Math.sin(Math.min(1, t * 0.5) * Math.PI);
      reach(doc, "L", hand.clone().addScaledVector(along, 0.01 + pull).add(new THREE.Vector3(0, 0.035, 0)), hand.clone().add(new THREE.Vector3(0.1, -0.35, 0.4)));
      reach(doc, "R", elbow.clone().lerp(hand, 0.45).add(new THREE.Vector3(0, 0.045, 0)), elbow.clone().add(new THREE.Vector3(0.1, -0.35, -0.4)));
    } else { doc.root.position.set(-1.7, 0, -1.55); doc.root.rotation.set(0, 0.55, 0); }
    doc.root.updateMatrixWorld(true);
  }
  const screen = useXrayScreen(RB, sh.crack ?? (sh.mon === "set" ? 0 : 1), sh.mon === "healed");
  const len = useMemo(() => (pat ? pat.bones[`Bip01_${HURT}_Hand`].position.clone() : new THREE.Vector3(0, 0.25, 0)), [pat]);
  const M = useMemo(() => ({ bone: new THREE.MeshStandardMaterial({ color: "#F3EDDF", emissive: "#BFD8FF", emissiveIntensity: 0.25, roughness: 0.55, transparent: true, depthTest: false }), cap: new THREE.MeshStandardMaterial({ color: "#C9A983", roughness: 0.9, depthTest: false, transparent: true }) }), []);
  M.bone.opacity = sh.xr ?? 0; M.cap.opacity = sh.xr ?? 0;
  const { camera } = useThree();
  const apply = () => {
    const pc = camera as THREE.PerspectiveCamera; let cm = look.cam;
    if (sh.cam === "hand") cm = [hand.x + 0.42, hand.y + 0.42, hand.z + 0.62, hand.x - 0.02, hand.y + 0.02, hand.z - 0.04, 34];
    if (sh.cam === "arm") { const c = elbow.clone().lerp(hand, 0.55); cm = [c.x + 0.55, c.y + 0.55, c.z + 0.75, c.x, c.y, c.z, 36]; }
    if (sh.cam === "monitor") cm = [-0.35, 1.45, -0.6, -1.3, 1.45, -2.2, 38];
    pc.position.set(cm[0], cm[1], cm[2]); pc.lookAt(cm[3], cm[4], cm[5]); pc.fov = cm[6]; pc.updateProjectionMatrix();
  };
  useLayoutEffect(apply); useFrame(apply);
  return <>
    <KalLight a={ka} at={[0, 1, 0, 0, 1, 0]} az={2.6} span={6} sun={0.9} exposure={0.95} minEl={0.9} env={1.0} />
    <rectAreaLight position={[0, 3.1, 0.5]} rotation={[-Math.PI / 2, 0, 0]} width={2.6} height={1.6} intensity={4} color="#FFF8EE" />
    <pointLight position={[1.8, 2.2, 2.4]} intensity={9} distance={9} color="#FFF1E0" />
    <pointLight position={[-2.2, 1.8, -1.6]} intensity={5} distance={7} color="#9CC8FF" />
    <Room t={t} broken={1} hand={hand} beam={sh.beam ?? 0} screen={screen} />
    {pat ? <primitive object={pat.root} /> : null}
    {pat && RB && (sh.xr ?? 0) > 0.01 ? createPortal(<RealForearm RB={RB} len={len} crack={sh.crack ?? 0} mat={M.bone} cap={M.cap} healed={sh.healed} />, pat.bones[`Bip01_${HURT}_Forearm`]) : null}
    {pat && sh.cast ? createPortal(<Cast len={len} wrap={sh.cast.wrap} saw={sh.cast.saw ?? 0} open={sh.cast.open ?? 0} t={t} />, pat.bones[`Bip01_${HURT}_Forearm`]) : null}
    {doc ? <primitive object={doc.root} /> : null}
  </>;
};
