// The present-day barrage as repeated bays (instanced): concrete piers with rounded noses, steel vertical-lift gates
// between them, hoist columns and girders over the upstream half, a road deck over the downstream half with parapets,
// lamps and a few vehicles, yellow gantry cranes, and white water below the few gates that stand open.
import React, { useMemo } from "react";
import * as THREE from "three";
import { rnd } from "../../../../steel/src/kit";
import { canvasTex } from "./common";
import { ARMS, HOIST, LAND, PH, PL, POOL, PW, STEP, TAIL, armEnd } from "./wide";

const std = (color: string, roughness = 0.85, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });
// items: [x, y, z, sx, sy, sz, ry?]
export function inst(g: THREE.BufferGeometry, m: THREE.Material, items: number[][], cols?: string[], shadow = true) {
  const r = new THREE.InstancedMesh(g, m, items.length), o = new THREE.Object3D(), c = new THREE.Color();
  items.forEach((it, i) => { o.position.set(it[0], it[1], it[2]); o.scale.set(it[3], it[4], it[5]); o.rotation.set(0, it[6] ?? 0, 0); o.updateMatrix(); r.setMatrixAt(i, o.matrix); if (cols) r.setColorAt(i, c.set(cols[i % cols.length])); });
  r.castShadow = shadow; r.receiveShadow = true; r.instanceMatrix.needsUpdate = true; if (r.instanceColor) r.instanceColor.needsUpdate = true; r.computeBoundingSphere(); return r;
}
const run = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
// open bays per arm: the whole near stretch of the Dowleswaram arm is passing water (gates lifted, white water below)
export const OPEN: number[][] = [run(44, 69), run(0, 18), [8, 9, 10, 11, 12], run(10, 16)];
const VEH: [number, number, string, number][] = [[-1190, 4, "#B8402E", 10], [-1232, 8.6, "#F0ECE2", 4.2], [-1262, 4, "#E0B020", 2.8], [-1305, 4, "#2F5FA8", 4.2], [-1338, 8.6, "#C2742E", 8], [-1392, 8.6, "#E0B020", 2.8], [-1420, 4, "#F0ECE2", 4.2],
  [-1520, 4, "#C9302A", 4.2], [-1610, 8.6, "#B8402E", 10], [-1700, 4, "#E0B020", 2.8], [-1790, 8.6, "#F0ECE2", 4.2], [-1960, 4, "#C2742E", 8], [-2090, 8.6, "#2F5FA8", 4.2], [-2240, 4, "#F0ECE2", 4.2], [-2420, 8.6, "#B8402E", 10], [-2650, 4, "#E0B020", 2.8], [-2900, 8.6, "#C2742E", 8]];

export const Barrage: React.FC = () => {
  const o = useMemo(() => {
    const box = new THREE.BoxGeometry(1, 1, 1);
    const r = PW / 2, hl = PL / 2 - r, s = new THREE.Shape();
    s.moveTo(-r, -hl); s.lineTo(-r, hl); s.absarc(0, hl, r, Math.PI, 0, true); s.lineTo(r, -hl); s.absarc(0, -hl, r, 0, Math.PI, true);
    const pierG = new THREE.ExtrudeGeometry(s, { depth: PH + 4, bevelEnabled: false, curveSegments: 8 }); pierG.rotateX(-Math.PI / 2); pierG.translate(0, -4, 0);
    const piers: number[][] = [], wet: number[][] = [], gates: number[][] = [], ribs: number[][] = [], cols: number[][] = [], mach: number[][] = [], lamps: number[][] = [], foam: number[][] = [], long: { p: number[]; s: number[]; m: string }[] = [];
    ARMS.forEach((a, ai) => {
      const x1 = armEnd(a), len = a.x0 - x1, xc = (a.x0 + x1) / 2;
      for (let i = 0; i <= a.n; i++) {
        const x = a.x0 - i * STEP; piers.push([x, 0, 0, 1, 1, 1]);
        cols.push([x, PH + 2.75, -10, 1.5, 5.5, 1.5], [x, PH + 2.75, -4, 1.5, 5.5, 1.5]); wet.push([x, POOL - 0.3, 0, 1.03, 0.075, 1.006]);
        if (i % 2 === 0) lamps.push([x, PH + 4.5, 11.5, 0.3, 8, 0.3], [x, PH + 8.4, 10.5, 0.25, 0.25, 2.2]);
        if (i === a.n) break;
        const bx = x - STEP / 2, up = OPEN[ai].includes(i) ? 6.6 : 0;
        gates.push([bx, 5.25 + up, -7, STEP - PW, 12.5, 0.9]);
        for (const y of [4.2, 6.2, 8.9, 9.9, 10.9]) ribs.push([bx, y + up, -7.55, STEP - PW, 0.32, 0.5]);
        mach.push([bx, HOIST + 2.75, -7, 6, 1.7, 2.8]);
        if (up) foam.push([bx, TAIL + 0.2, 74, STEP - PW + 1, 1, 134]);
      }
      long.push(
        { p: [xc, HOIST + 0.8, -10], s: [len, 1.7, 1.6], m: "gird" }, { p: [xc, HOIST + 0.8, -4], s: [len, 1.7, 1.6], m: "gird" }, { p: [xc, HOIST + 1.75, -7], s: [len, 0.3, 7.8], m: "plate" },
        { p: [xc, PH - 0.2, 6], s: [len + 8, 1.4, 10.6], m: "road" }, { p: [xc, PH + 1.0, 0.9], s: [len + 8, 1.0, 0.4], m: "para" }, { p: [xc, PH + 1.0, 11.1], s: [len + 8, 1.0, 0.4], m: "para" },
        { p: [xc, PH + 1.25, 0.9], s: [len + 8, 0.3, 0.44], m: "red" }, { p: [xc, PH + 1.25, 11.1], s: [len + 8, 0.3, 0.44], m: "red" }, { p: [xc, PH + 0.52, 6], s: [len + 8, 0.04, 0.3], m: "para" },
        { p: [a.x0 + 6, 5, 0], s: [16, PH + 9, 44], m: "conc" }, { p: [x1 - 6, 5, 0], s: [16, PH + 9, 44], m: "conc" },
      );
    });
    const R = rnd(3), ft = canvasTex(128, 512, (g) => {
      g.clearRect(0, 0, 128, 512);
      const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "rgba(255,255,255,0.95)"); gr.addColorStop(0.12, "rgba(255,255,255,0.7)"); gr.addColorStop(0.3, "rgba(255,255,255,0.12)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 512);
      for (let i = 0; i < 260; i++) { const x = R() * 128, y = Math.pow(R(), 1.6) * 480, l = 20 + R() * 90, a = (1 - y / 512) * (0.15 + R() * 0.45); g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = 1 + R() * 2.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - 0.5) * 10, y + l); g.stroke(); }
      const ed = g.createLinearGradient(0, 0, 128, 0); ed.addColorStop(0, "rgba(0,0,0,0)"); ed.addColorStop(0.16, "rgba(0,0,0,1)"); ed.addColorStop(0.84, "rgba(0,0,0,1)"); ed.addColorStop(1, "rgba(0,0,0,0)"); g.globalCompositeOperation = "destination-in"; g.fillStyle = ed; g.fillRect(0, 0, 128, 512);
    });
    const fg = new THREE.PlaneGeometry(1, 1); fg.rotateX(-Math.PI / 2);
    const m: Record<string, THREE.Material> = { conc: std("#DDD7CB", 0.9), gird: std("#8E9AA2", 0.6), plate: std("#6F7A82", 0.7), road: std("#4A4843", 0.9), para: std("#E6DFD0", 0.8), red: std("#A8483C", 0.8) };
    return {
      box, m, long,
      piers: inst(pierG, m.conc, piers), wet: inst(pierG, std("#7F7A6E", 0.6), wet, undefined, false), gates: inst(box, std("#5E4A3C", 0.7, { metalness: 0.2 }), gates), ribs: inst(box, std("#86705A", 0.7), ribs, undefined, false),
      cols: inst(box, std("#CFC9BC", 0.9), cols), mach: inst(box, std("#4F6C7C", 0.6), mach), lamps: inst(box, std("#C9C4B8", 0.7), lamps, undefined, false),
      foam: inst(fg, new THREE.MeshStandardMaterial({ map: ft, transparent: true, roughness: 0.8, depthWrite: false }), foam, undefined, false),
      veh: inst(box, std("#FFFFFF", 0.6), VEH.map(([x, z, , l]) => [x, (x < armEnd(ARMS[0]) && x > ARMS[1].x0 ? LAND + 0.2 : PH + 0.5) + (l > 7 ? 1.5 : 0.85), z, l, l > 7 ? 3.0 : 1.7, l > 7 ? 2.6 : 1.8]), VEH.map((v) => v[2])),
    };
  }, []);
  const gm = useMemo(() => std("#DBA82C", 0.6), []);
  return (
    <>
      <primitive object={o.piers} /><primitive object={o.wet} /><primitive object={o.gates} /><primitive object={o.ribs} /><primitive object={o.cols} /><primitive object={o.mach} /><primitive object={o.lamps} /><primitive object={o.veh} />
      <primitive object={o.foam} renderOrder={4} />
      {o.long.map((l, i) => <mesh key={i} position={l.p as [number, number, number]} scale={l.s as [number, number, number]} geometry={o.box} material={o.m[l.m]} castShadow receiveShadow />)}
      {[-1352, -2010, -4300].map((x) => (
        <group key={x} position={[x, HOIST + 1.9, -7]}>
          {[[-3, -3], [3, -3], [-3, 3], [3, 3]].map(([dx, dz], i) => <mesh key={i} position={[dx, 4.5, dz]} scale={[0.9, 9, 0.9]} geometry={o.box} material={gm} castShadow />)}
          <mesh position={[0, 9.8, 0]} scale={[7.5, 1.8, 8.4]} geometry={o.box} material={gm} castShadow />
          <mesh position={[0, 7.6, 0]} scale={[3, 2.4, 3]} geometry={o.box} material={o.m.plate} castShadow />
        </group>
      ))}
    </>
  );
};
