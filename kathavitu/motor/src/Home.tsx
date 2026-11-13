// The home, premium (the Steel / Dowleswaram world): a Telugu house yard in warm low sun - real gravel ground, textured
// cream plaster with grime and rain streaks, skirting band, grilled window, wooden door, brick compound wall with a
// gate, neighbours and palms in the haze; the stone-faced sump with its lid open, the tap and a blue bucket, potted
// plants, the blue monoblock on its plinth, PVC pipes clamped up the wall to the black rooftop tank.
import React, { useMemo } from "react";
import * as THREE from "three";
import { rnd } from "../../steel/src/kit";
import { KalLight, groundMat, useGround } from "../../kaleshwaram/src/env";
import { SceneProps, triMat } from "../../dowleswaram/src/kit";
import { Grass, Grove, ShapeWater, useSiteMats } from "../../dowleswaram/src/scenes/site/common";
import { Palmyras } from "../../dowleswaram/src/scenes/hero/palms";
import { Monoblock, MotorMats, Pipe } from "./MotorLooks";

let plasterTex: THREE.CanvasTexture | null = null;
function plasterTexture() {
  if (plasterTex) return plasterTex;
  const c = document.createElement("canvas"); c.width = 512; c.height = 512; const g = c.getContext("2d")!, R = rnd(31);
  g.fillStyle = "#E6D3B0"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) { const v = 200 + R() * 40; g.fillStyle = `rgba(${v},${v - 18},${v - 50},0.18)`; g.fillRect(R() * 512, R() * 512, 1 + R() * 3, 1 + R() * 3); }
  for (let i = 0; i < 26; i++) { const x = R() * 512, w = 6 + R() * 24, gr = g.createLinearGradient(0, 0, 0, 180 + R() * 160); gr.addColorStop(0, "rgba(90,74,52,0.32)"); gr.addColorStop(1, "rgba(90,74,52,0)"); g.fillStyle = gr; g.fillRect(x, 0, w, 360); }
  const gb = g.createLinearGradient(0, 512, 0, 380); gb.addColorStop(0, "rgba(80,66,48,0.5)"); gb.addColorStop(1, "rgba(80,66,48,0)"); g.fillStyle = gb; g.fillRect(0, 380, 512, 132);
  plasterTex = new THREE.CanvasTexture(c); plasterTex.colorSpace = THREE.SRGBColorSpace; plasterTex.wrapS = plasterTex.wrapT = THREE.RepeatWrapping; return plasterTex;
}
const wallMat = (w: number, h: number, tint = "#FFFFFF") => { const t = plasterTexture().clone(); t.repeat.set(w / 4, h / 3.2); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: t, color: tint, roughness: 0.95 }); };
const std = (color: string, roughness = 0.6, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });

export const HomeScene: React.FC<SceneProps> = ({ sa, ka, dt, t }) => {
  const gr = useGround(), sm0 = useSiteMats(sa, dt), M = MotorMats;
  const m = useMemo(() => ({
    wall: wallMat(6, 3.4), skirt: std("#8C7458", 0.9), slab: wallMat(6, 0.3, "#E8DBC0"),
    brick: triMat(dt, "brick", 1.6, "#C9A080", 1), cap: wallMat(10, 0.2, "#EDE1C8"), wood: triMat(dt, "planks", 1.2, "#7A5032", 1),
    yard: gr ? groundMat(gr, "gravel", 40, 40, 2.4, "#E6DCC8") : std("#9E968A", 1),
    wet: new THREE.MeshStandardMaterial({ color: "#4F483E", roughness: 0.18, transparent: true, opacity: 0.6 }),
    sump: triMat(dt, "rubble", 2, "#B8AFA2", 0.6), pot: std("#A8553A", 0.85), bucket: std("#2D6FB3", 0.45), grill: std("#2B2B2B", 0.5, 0.5), tap: std("#C9CDD2", 0.25, 0.9),
    nb: [std("#D8C8B0", 0.95), std("#C9D2C4", 0.95), std("#E3C7B2", 0.95)],
  }), [dt, gr]);
  const potGrass = useMemo(() => { const R = rnd(8), out: number[][] = []; for (const [x, z] of [[1.4, -0.75], [1.9, -0.75], [-2.6, -0.75]]) for (let i = 0; i < 14; i++) out.push([x + (R() - 0.5) * 0.25, 0.34, z + (R() - 0.5) * 0.25, 0.35 + R() * 0.35]); return out; }, []);
  const palms = useMemo<[number, number, number, number][]>(() => [[-5, 0, -9, 11], [4.5, 0, -11, 13], [7.5, 0, -7, 10], [-8, 0, -13, 12], [1.5, 0, -16, 14]], []);
  const trees = useMemo<[number, number, number, number][]>(() => [[-6.5, 0, -6.5, 7], [6, 0, -5, 6], [-1, 0, -12, 8]], []);
  return (
    <>
      <KalLight a={ka} at={[0, 0, 0, 0, 1.5, -1]} az={2.1} span={14} sun={3.8} exposure={0.62} minEl={0.18} env={0.55} />
      {/* the yard: gravel ground, the wet patch round the sump and the tap */}
      <mesh material={m.yard} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[40, 40]} /></mesh>
      <mesh material={m.wet} rotation={[-Math.PI / 2, 0, 0]} position={[-1.6, 0.003, 0.4]} scale={[0.9, 0.7, 1]}><circleGeometry args={[1, 40]} /></mesh>
      {/* the house: plastered wall, skirting band, roof slab + parapet, grilled window, wooden door */}
      <mesh material={m.wall} position={[0.6, 1.7, -1.2]} castShadow receiveShadow><boxGeometry args={[6, 3.4, 0.25]} /></mesh>
      <mesh material={m.skirt} position={[0.6, 0.18, -1.06]} receiveShadow><boxGeometry args={[6, 0.36, 0.04]} /></mesh>
      <mesh material={m.slab} position={[0.6, 3.48, -2.4]} castShadow receiveShadow><boxGeometry args={[6.4, 0.2, 2.8]} /></mesh>
      <mesh material={m.slab} position={[0.6, 3.82, -1.08]} castShadow><boxGeometry args={[6.4, 0.5, 0.14]} /></mesh>
      <mesh material={m.grill} position={[2.0, 1.85, -1.06]}><boxGeometry args={[1.0, 1.15, 0.03]} /></mesh>
      {Array.from({ length: 7 }, (_, i) => <mesh key={i} material={m.tap} position={[1.58 + i * 0.14, 1.85, -1.03]}><boxGeometry args={[0.015, 1.1, 0.015]} /></mesh>)}
      <mesh material={m.wood} position={[3.0, 1.05, -1.06]} castShadow><boxGeometry args={[0.95, 2.1, 0.06]} /></mesh>
      {/* the compound wall (brick, plastered cap) and an iron gate */}
      <mesh material={m.brick} position={[-3.3, 0.7, 1.2]} castShadow receiveShadow><boxGeometry args={[0.22, 1.4, 4.8]} /></mesh>
      <mesh material={m.cap} position={[-3.3, 1.43, 1.2]} castShadow><boxGeometry args={[0.3, 0.08, 4.9]} /></mesh>
      {Array.from({ length: 9 }, (_, i) => <mesh key={i} material={m.grill} position={[-3.3, 0.75, 3.8 + i * 0.13]}><boxGeometry args={[0.02, 1.5, 0.02]} /></mesh>)}
      {/* neighbours and trees behind, in the haze */}
      {[[-6, 2.2, -6, 3.6, 4.4], [5.8, 2.6, -7, 4.2, 5.2], [0.5, 3.2, -10, 6, 6.4]].map(([x, y, z, w, h], i) => <mesh key={i} material={m.nb[i]} position={[x, y, z]} castShadow receiveShadow><boxGeometry args={[w, h, 3]} /></mesh>)}
      <Palmyras at={palms} shadow />
      <Grove at={trees} />
      {/* the rooftop tank (black, ribbed) */}
      <mesh material={M.tank} position={[-0.7, 4.67, -1.9]} castShadow><cylinderGeometry args={[0.55, 0.6, 1.15, 48]} /></mesh>
      {Array.from({ length: 4 }, (_, i) => <mesh key={i} material={M.tank} position={[-0.7, 4.22 + i * 0.28, -1.9]}><torusGeometry args={[0.6, 0.018, 8, 48]} /></mesh>)}
      <mesh material={M.tank} position={[-0.7, 5.29, -1.9]}><cylinderGeometry args={[0.2, 0.2, 0.08, 24]} /></mesh>
      {/* the sump: stone-faced box in the ground, lid hinged open, water inside */}
      <mesh material={m.sump} position={[-1.6, 0.07, 0.6]} castShadow receiveShadow><boxGeometry args={[1.3, 0.14, 1.1]} /></mesh>
      <mesh material={m.sump} position={[-1.6, 0.17, 0.86]} rotation={[-0.95, 0, 0]} castShadow><boxGeometry args={[0.7, 0.05, 0.5]} /></mesh>
      <ShapeWater a={ka} y={0.05} outline={[[-2.05, 0.25], [-1.15, 0.25], [-1.15, 0.95], [-2.05, 0.95]]} t={t} color="#3F6F7C" distortion={0.4} size={0.4} speed={0.2} env={0.9} rough={0.15} />
      {/* the tap on its pipe, a blue bucket under it, a steel mug (for priming) on the plinth */}
      <Pipe a={[-2.5, 0, -0.6]} b={[-2.5, 0.75, -0.6]} r={0.018} m={M.pvc} />
      <mesh material={m.tap} position={[-2.5, 0.78, -0.53]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.014, 0.012, 0.12, 12]} /></mesh>
      <mesh material={m.bucket} position={[-2.5, 0.16, -0.4]} castShadow><cylinderGeometry args={[0.17, 0.13, 0.32, 32]} /></mesh>
      <mesh material={m.tap} position={[0.0, 0.29, 0.92]} castShadow><cylinderGeometry args={[0.045, 0.04, 0.1, 24]} /></mesh>
      {/* potted plants along the wall */}
      {[[1.4, -0.75], [1.9, -0.75], [-2.6, -0.75]].map(([x, z], i) => <mesh key={i} material={m.pot} position={[x, 0.17, z]} castShadow><cylinderGeometry args={[0.16, 0.11, 0.34, 24]} /></mesh>)}
      <Grass at={potGrass} m={sm0.grass} />
      {/* the motor on its plinth, beside the sump */}
      <mesh material={m.sump} position={[-0.3, 0.12, 0.7]} castShadow receiveShadow><boxGeometry args={[0.6, 0.24, 0.5]} /></mesh>
      <Monoblock p={[-0.3, 0.36, 0.76]} ry={-Math.PI / 2} />
      {/* suction pipe into the sump; delivery pipe up the wall (clamped) to the tank */}
      <Pipe a={[-0.4, 0.36, 0.76]} b={[-1.45, 0.36, 0.76]} r={0.03} m={M.pvc} />
      <Pipe a={[-1.45, 0.36, 0.76]} b={[-1.45, -0.6, 0.76]} r={0.03} m={M.pvc} />
      <Pipe a={[-0.3, 0.5, 0.79]} b={[-0.3, 0.9, 0.79]} r={0.022} m={M.pvc} />
      <Pipe a={[-0.3, 0.9, 0.79]} b={[-0.3, 0.9, -1.0]} r={0.022} m={M.pvc} />
      <Pipe a={[-0.3, 0.9, -1.0]} b={[-0.3, 4.05, -1.0]} r={0.022} m={M.pvc} />
      {[1.4, 2.2, 3.0].map((y) => <mesh key={y} material={m.grill} position={[-0.3, y, -1.03]}><boxGeometry args={[0.07, 0.03, 0.03]} /></mesh>)}
      <Pipe a={[-0.3, 4.05, -1.0]} b={[-0.3, 4.05, -1.9]} r={0.022} m={M.pvc} />
      <Pipe a={[-0.3, 4.05, -1.9]} b={[-0.55, 5.25, -1.9]} r={0.022} m={M.pvc} />
      {/* the switch board + cable */}
      <mesh material={M.pvc} position={[0.7, 1.3, -1.06]}><boxGeometry args={[0.2, 0.26, 0.04]} /></mesh>
      <Pipe a={[0.7, 1.17, -1.04]} b={[0.7, 0.02, -1.04]} r={0.008} m={M.cable} />
      <Pipe a={[0.7, 0.02, -1.04]} b={[0.05, 0.02, 0.62]} r={0.008} m={M.cable} />
      <Pipe a={[0.05, 0.02, 0.62]} b={[-0.25, 0.42, 0.62]} r={0.008} m={M.cable} />
    </>
  );
};
