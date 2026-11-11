// The India relief model: one plaster model of India (official India-view outline + real elevation),
// reused by every map shot. Data comes from scripts/india-relief.py (see public/geo/CREDITS.md).
//
// World units: 1 unit = 1 degree of latitude (about 111 km). x = east, y = up, z = south.
// The model is centred on the origin; its top (sea level) is at y = 0.
import React, { useMemo } from "react";
import { staticFile } from "remotion";
import * as THREE from "three";
import { loadImage } from "./three";

type Outline = {
  grid: { w: number; h: number; lon0: number; lon1: number; lat0: number; lat1: number; cosLat: number };
  extent: { x: number; y: number };
  heightScale: number;
  maxHeight: number;
  rings: [number, number][][];
};
export type IndiaData = { outline: Outline; height: Float32Array; mask: Uint8Array; w: number; h: number };

export const loadIndia = async (): Promise<IndiaData> => {
  const [outline, img] = await Promise.all([
    fetch(staticFile("geo/india-outline.json")).then((r) => r.json() as Promise<Outline>),
    loadImage(staticFile("geo/india-mesh.png")),
  ]);
  const c = document.createElement("canvas");
  c.width = img.width; c.height = img.height;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0);
  const px = ctx.getImageData(0, 0, img.width, img.height).data;
  const n = img.width * img.height;
  const height = new Float32Array(n);
  const mask = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    height[i] = (px[i * 4] * 256 + px[i * 4 + 1]) * outline.heightScale; // metres
    mask[i] = px[i * 4 + 2];
  }
  return { outline, height, mask, w: img.width, h: img.height };
};

const M_PER_UNIT = 111_000;

/** Lon/lat → world position on the model's sea-level plane. */
export const lonLatToWorld = (d: IndiaData, lon: number, lat: number): [number, number] => {
  const { grid, extent } = d.outline;
  return [(lon - grid.lon0) * grid.cosLat - extent.x / 2, -(lat - grid.lat0) + extent.y / 2];
};

/** Relief surface: a grid over the heightmap, keeping only cells fully inside India. */
export const buildRelief = (d: IndiaData, exag: number, step = 2) => {
  const { extent } = d.outline;
  const cols = Math.floor((d.w - 1) / step) + 1;
  const rows = Math.floor((d.h - 1) / step) + 1;
  const pos = new Float32Array(cols * rows * 3);
  const inside = new Uint8Array(cols * rows);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const sx = Math.min(c * step, d.w - 1), sy = Math.min(r * step, d.h - 1);
      const i = sy * d.w + sx, k = r * cols + c;
      pos[k * 3] = (sx / (d.w - 1)) * extent.x - extent.x / 2;
      pos[k * 3 + 1] = (d.height[i] / M_PER_UNIT) * exag + 0.012; // lifted a hair above the base cap
      pos[k * 3 + 2] = (sy / (d.h - 1)) * extent.y - extent.y / 2;
      inside[k] = d.mask[i] >= 128 ? 1 : 0;
    }
  }
  const idx: number[] = [];
  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < cols - 1; c++) {
      const a = r * cols + c, b = a + 1, e = a + cols, f = e + 1;
      if (inside[a] && inside[b] && inside[e] && inside[f]) idx.push(a, e, b, b, e, f);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

/** The model's base: the outline extruded downward by `depth`, top face at y = 0. */
export const buildBase = (d: IndiaData, depth: number) => {
  const { extent, rings } = d.outline;
  const shapes = rings.map((ring) => new THREE.Shape(ring.map(([x, y]) => new THREE.Vector2(x - extent.x / 2, y - extent.y / 2))));
  const g = new THREE.ExtrudeGeometry(shapes, { depth, bevelEnabled: false, curveSegments: 1 });
  g.rotateX(-Math.PI / 2); // shape plane → ground plane; extrusion now points up
  g.translate(0, -depth, 0);
  g.computeVertexNormals();
  return g;
};

/** Plaster relief model of India: base + relief, in one material. */
export const IndiaModel: React.FC<{ data: IndiaData; exag?: number; depth?: number; color?: string; step?: number }> = ({
  data, exag = 14, depth = 0.45, color = "#E8E3D8", step = 2,
}) => {
  const relief = useMemo(() => buildRelief(data, exag, step), [data, exag, step]);
  const base = useMemo(() => buildBase(data, depth), [data, depth]);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color, roughness: 0.92, metalness: 0 }), [color]);
  return (
    <group>
      <mesh geometry={base} material={mat} castShadow receiveShadow />
      <mesh geometry={relief} material={mat} castShadow receiveShadow />
    </group>
  );
};
