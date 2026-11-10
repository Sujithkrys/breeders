// The thin low-water spill over the finished crest (refs 03, 31): with the river held just over the crest, only a
// thin film tips over the downstream edge as a bright white line, thinning to a few wet streaks down the slope, so the
// cut-stone crest and slope stones still read as masonry. Built over the section in layout.ts. Pure function of t.
import React, { useMemo } from "react";
import * as THREE from "three";
import { CREST_END, CREST_Y, SLOPE_L, slopeY } from "./layout";

export const ThinSpill: React.FC<{ x0: number; x1: number; t: number; dx?: number }> = ({ x0, x1, t, dx = 1 }) => {
  const { geo, mat } = useMemo(() => {
    const NX = Math.max(1, Math.round((x1 - x0) / dx)), NZ = 36, pos: number[] = [], col: number[] = [], idx: number[] = [];
    for (let i = 0; i <= NX; i++) for (let j = 0; j <= NZ; j++) {
      const x = x0 + (i / NX) * (x1 - x0), u = j / NZ, z = CREST_END - 1.0 + u * (SLOPE_L + 1.4), y = (z < CREST_END ? CREST_Y : slopeY(z)) + 0.03;
      pos.push(x, y, z);
      const edge = Math.exp(-Math.pow((z - CREST_END - 0.3) / 0.7, 2)), streak = 0.5 + 0.5 * Math.sin(x * 2.3) * Math.sin(x * 0.61 + 1.3);
      const run = z > CREST_END ? Math.max(0, 1 - (z - CREST_END) / SLOPE_L) * Math.pow(streak, 3) : 0;
      col.push(1, 1, 1, Math.min(0.95, edge * (0.8 + 0.2 * streak) + 0.35 * run));
    }
    for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) { const a = i * (NZ + 1) + j, b = a + NZ + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 4)); g.setIndex(idx); g.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({ color: "#FFFFFF", emissive: "#4A4642", vertexColors: true, transparent: true, depthWrite: false, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    return { geo: g, mat };
  }, [x0, x1, dx]);
  void t;
  return <mesh geometry={geo} material={mat} renderOrder={3} />;
};
