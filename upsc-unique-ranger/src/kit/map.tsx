// The coloured map world for UPSC Unique Ranger: real terrain AND seafloor, NASA Blue Marble colour, India in full
// colour with its neighbours dimmed, a glowing India outline, state borders draped on the land, translucent sea,
// and extruded state tiles for "Union of States" shots. Data: scripts/india-map-data.py (see public/geo/CREDITS.md).
//
// World units: 1 unit = 1 degree of latitude. x = east, y = up, z = south. Sea level is y = 0.
import React, { useMemo } from "react";
import { staticFile } from "remotion";
import * as THREE from "three";
import { Line2 } from "three/examples/jsm/lines/Line2.js";
import { LineGeometry } from "three/examples/jsm/lines/LineGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { loadImage } from "./three";

type XY = [number, number];
export type StateRec = { name: string; ut: boolean; rings: XY[][]; label: XY };
type StatesFile = {
  grid: { w: number; h: number; lon0: number; lon1: number; lat0: number; lat1: number; cosLat: number };
  extent: { x: number; y: number }; rscale: number; roffset: number; states: StateRec[];
};
export type MapData = {
  meta: StatesFile; outline: XY[][];
  h: Float32Array; mask: Uint8Array; w: number; hh: number; // metres, mask 0..255, grid size
  sat: HTMLImageElement;
};

export const LAND_EXAG = 16;
export const SEA_EXAG = 5;
const M = 111_000;

export const loadMap = async (): Promise<MapData> => {
  const [meta, outline, img, sat] = await Promise.all([
    fetch(staticFile("geo/states.json")).then((r) => r.json() as Promise<StatesFile>),
    fetch(staticFile("geo/india-composite.json")).then((r) => r.json() as Promise<{ rings: XY[][] }>),
    loadImage(staticFile("geo/region-height.png")),
    loadImage(staticFile("geo/region-sat.jpg")),
  ]);
  const c = document.createElement("canvas");
  c.width = img.width; c.height = img.height;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(img, 0, 0);
  const px = g.getImageData(0, 0, img.width, img.height).data;
  const n = img.width * img.height;
  const h = new Float32Array(n), mask = new Uint8Array(n);
  for (let i = 0; i < n; i++) { h[i] = (px[i * 4] * 256 + px[i * 4 + 1]) * meta.rscale - meta.roffset; mask[i] = px[i * 4 + 2]; }
  return { meta, outline: outline.rings, h, mask, w: img.width, hh: img.height, sat };
};

/** Projected [x, y] (as stored in the JSON) → world x, z. */
export const toWorld = (d: MapData, p: XY): [number, number] => [p[0] - d.meta.extent.x / 2, -(p[1] - d.meta.extent.y / 2)];
export const lonLat = (d: MapData, lon: number, lat: number): XY => [(lon - d.meta.grid.lon0) * d.meta.grid.cosLat, lat - d.meta.grid.lat0];

/** Terrain height (world y) at world x, z (bilinear). */
export const heightAt = (d: MapData, x: number, z: number) => {
  const { extent } = d.meta;
  const fx = ((x + extent.x / 2) / extent.x) * (d.w - 1), fz = ((z + extent.y / 2) / extent.y) * (d.hh - 1);
  const i = Math.max(0, Math.min(d.w - 2, Math.floor(fx))), j = Math.max(0, Math.min(d.hh - 2, Math.floor(fz)));
  const a = fx - i, b = fz - j;
  const s = (ii: number, jj: number) => d.h[jj * d.w + ii];
  const m = s(i, j) * (1 - a) * (1 - b) + s(i + 1, j) * a * (1 - b) + s(i, j + 1) * (1 - a) * b + s(i + 1, j + 1) * a * b;
  return m > 0 ? (m / M) * LAND_EXAG : (m / M) * SEA_EXAG;
};

// ---------- colour: satellite on land, depth-tinted seafloor, India in full colour, neighbours dimmed ----------
export type Look = { dimOthers: number; tint?: Record<string, string>; tintAmount?: number };
const SHALLOW = [38, 120, 150], DEEP = [8, 30, 58];

export const buildColour = (d: MapData, look: Look) => {
  const W = d.sat.width, H = d.sat.height;
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d")!;
  // neighbours: the satellite image desaturated and darkened
  g.filter = `grayscale(${0.75 * look.dimOthers}) brightness(${1 - 0.5 * look.dimOthers})`;
  g.drawImage(d.sat, 0, 0);
  g.filter = "none";
  // India: full colour, masked by the India mask
  const mk = document.createElement("canvas"); mk.width = d.w; mk.height = d.hh;
  const mg = mk.getContext("2d")!;
  const md = mg.createImageData(d.w, d.hh);
  for (let i = 0; i < d.w * d.hh; i++) { md.data[i * 4 + 3] = d.mask[i]; }
  mg.putImageData(md, 0, 0);
  const india = document.createElement("canvas"); india.width = W; india.height = H;
  const ig = india.getContext("2d")!;
  ig.filter = "saturate(1.15) brightness(1.06)";
  ig.drawImage(d.sat, 0, 0);
  ig.filter = "none";
  ig.globalCompositeOperation = "destination-in";
  ig.imageSmoothingEnabled = true;
  ig.drawImage(mk, 0, 0, W, H);
  g.drawImage(india, 0, 0);
  // sea: depth tint (shelf turquoise → deep navy), only where the terrain is below sea level
  const sea = document.createElement("canvas"); sea.width = d.w; sea.height = d.hh;
  const sg = sea.getContext("2d")!;
  const sd = sg.createImageData(d.w, d.hh);
  for (let i = 0; i < d.w * d.hh; i++) {
    const z = d.h[i];
    if (z < 0) {
      const t = Math.min(1, Math.pow(-z / 3800, 0.45));
      sd.data[i * 4] = SHALLOW[0] + (DEEP[0] - SHALLOW[0]) * t;
      sd.data[i * 4 + 1] = SHALLOW[1] + (DEEP[1] - SHALLOW[1]) * t;
      sd.data[i * 4 + 2] = SHALLOW[2] + (DEEP[2] - SHALLOW[2]) * t;
      sd.data[i * 4 + 3] = z < -12 ? 235 : 90;
    }
  }
  sg.putImageData(sd, 0, 0);
  g.imageSmoothingEnabled = true;
  g.drawImage(sea, 0, 0, W, H);
  // optional per-state tint (a highlighted state)
  if (look.tint) {
    const { extent } = d.meta;
    for (const s of d.meta.states) {
      const col = look.tint[s.name];
      if (!col) continue;
      g.globalAlpha = look.tintAmount ?? 0.35;
      g.fillStyle = col;
      for (const r of s.rings) {
        g.beginPath();
        r.forEach(([x, y], k) => { const X = (x / extent.x) * W, Y = (1 - y / extent.y) * H; if (k) g.lineTo(X, Y); else g.moveTo(X, Y); });
        g.closePath(); g.fill();
      }
      g.globalAlpha = 1;
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
};

// ---------- terrain mesh (land + seafloor), optionally cropped to a world-space box for close-ups ----------
export type Box = { x0: number; x1: number; z0: number; z1: number };
export const buildTerrain = (d: MapData, step: number, box?: Box) => {
  const { extent } = d.meta;
  const cx = (x: number) => Math.round(((x + extent.x / 2) / extent.x) * (d.w - 1));
  const cz = (z: number) => Math.round(((z + extent.y / 2) / extent.y) * (d.hh - 1));
  const i0 = box ? Math.max(0, cx(box.x0)) : 0, i1 = box ? Math.min(d.w - 1, cx(box.x1)) : d.w - 1;
  const j0 = box ? Math.max(0, cz(box.z0)) : 0, j1 = box ? Math.min(d.hh - 1, cz(box.z1)) : d.hh - 1;
  const cols = Math.floor((i1 - i0) / step) + 1, rows = Math.floor((j1 - j0) / step) + 1;
  const pos = new Float32Array(cols * rows * 3), uv = new Float32Array(cols * rows * 2);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = i0 + c * step, j = j0 + r * step, k = r * cols + c, z = d.h[j * d.w + i];
    pos[k * 3] = (i / (d.w - 1)) * extent.x - extent.x / 2;
    pos[k * 3 + 1] = z > 0 ? (z / M) * LAND_EXAG : (z / M) * SEA_EXAG;
    pos[k * 3 + 2] = (j / (d.hh - 1)) * extent.y - extent.y / 2;
    uv[k * 2] = i / (d.w - 1); uv[k * 2 + 1] = 1 - j / (d.hh - 1);
  }
  const idx: number[] = [];
  for (let r = 0; r < rows - 1; r++) for (let c = 0; c < cols - 1; c++) {
    const a = r * cols + c, b = a + 1, e = a + cols, f = e + 1; idx.push(a, e, b, b, e, f);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
};

/** A line draped over the terrain (world-space polyline), as a fat screen-space line. */
const drape = (d: MapData, ring: XY[], lift: number, maxSeg = 0.06) => {
  const out: number[] = [];
  for (let k = 0; k < ring.length; k++) {
    const a = toWorld(d, ring[k]), b = toWorld(d, ring[(k + 1) % ring.length]);
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / maxSeg));
    for (let s = 0; s < n; s++) {
      const x = a[0] + ((b[0] - a[0]) * s) / n, z = a[1] + ((b[1] - a[1]) * s) / n;
      out.push(x, Math.max(0, heightAt(d, x, z)) + lift, z);
    }
  }
  out.push(out[0], out[1], out[2]);
  return out;
};

export const DrapedLines: React.FC<{ d: MapData; rings: XY[][]; color: string; width: number; opacity?: number; lift?: number; res: [number, number] }> = ({
  d, rings, color, width, opacity = 1, lift = 0.03, res,
}) => {
  const lines = useMemo(() => rings.map((r) => {
    const g = new LineGeometry(); g.setPositions(drape(d, r, lift));
    const m = new LineMaterial({ color: new THREE.Color(color).getHex(), linewidth: width, transparent: true, opacity, depthWrite: false });
    m.resolution.set(res[0], res[1]);
    const l = new Line2(g, m); l.computeLineDistances(); l.renderOrder = 5;
    return l;
  }), [d, rings, color, width, lift, res[0], res[1]]);
  // opacity animates without rebuilding the lines
  lines.forEach((l) => { (l.material as LineMaterial).opacity = opacity; l.visible = opacity > 0.002; });
  return <>{lines.map((l, i) => <primitive key={i} object={l} />)}</>;
};

// ---------- the map world ----------
export type MapWorldProps = {
  d: MapData; look: Look; step?: number; box?: Box;
  outline?: { color: string; width: number; glow?: boolean; opacity?: number };
  borders?: { color: string; width: number; opacity: number; only?: string[] };
  water?: boolean; res: [number, number];
};
export const MapWorld: React.FC<MapWorldProps> = ({ d, look, step = 2, box, outline, borders, water = true, res }) => {
  const tex = useMemo(() => buildColour(d, look), [d, JSON.stringify(look)]);
  const geo = useMemo(() => buildTerrain(d, step, box), [d, step, JSON.stringify(box)]);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, metalness: 0 }), [tex]);
  // matte water: a glossy sea blows out at grazing angles
  const waterMat = useMemo(() => new THREE.MeshLambertMaterial({ color: "#0B3A5E", transparent: true, opacity: 0.3, depthWrite: false }), []);
  const ex = d.meta.extent;
  const borderRings = useMemo(() => {
    if (!borders) return [] as XY[][];
    return d.meta.states.filter((s) => !borders.only || borders.only.includes(s.name)).flatMap((s) => s.rings);
  }, [d, borders?.only?.join()]);
  return (
    <>
      <mesh geometry={geo} material={mat} receiveShadow castShadow />
      {/* the open sea beyond the data box, so the world never ends in a hard edge */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.35, 0]} receiveShadow>
        <planeGeometry args={[600, 600]} />
        <meshStandardMaterial color="#081E38" roughness={0.9} />
      </mesh>
      {water ? (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.004, 0]} material={waterMat} renderOrder={2}>
          <planeGeometry args={[600, 600]} />
        </mesh>
      ) : null}
      {borders ? <DrapedLines d={d} rings={borderRings} color={borders.color} width={borders.width} opacity={borders.opacity} res={res} /> : null}
      {outline ? (
        <>
          {outline.glow ? <DrapedLines d={d} rings={d.outline} color="#5CC8FF" width={outline.width * 3.2} opacity={0.22 * (outline.opacity ?? 1)} lift={0.035} res={res} /> : null}
          <DrapedLines d={d} rings={d.outline} color={outline.color} width={outline.width} opacity={outline.opacity ?? 1} lift={0.04} res={res} />
        </>
      ) : null}
    </>
  );
};

// ---------- state tiles: each state/UT as a slab with the satellite colour on top ----------
export const buildTile = (d: MapData, s: StateRec, depth: number) => {
  const { extent } = d.meta;
  const shapes = s.rings.map((r) => new THREE.Shape(r.map(([x, y]) => new THREE.Vector2(x, y))));
  const g = new THREE.ExtrudeGeometry(shapes, { depth, bevelEnabled: true, bevelThickness: depth * 0.12, bevelSize: 0.025, bevelSegments: 1, curveSegments: 1 });
  // shape (x, y) → world: x - ex/2, z = -(y - ey/2); extrude axis → up
  g.rotateX(-Math.PI / 2);
  g.translate(-extent.x / 2, -depth, extent.y / 2);
  // UVs from world position so the top face shows the satellite image in place
  const p = g.attributes.position as THREE.BufferAttribute;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) + extent.x / 2) / extent.x; uv[i * 2 + 1] = 1 - (p.getZ(i) + extent.y / 2) / extent.y; }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
};

/** Screen position of a world point for HTML labels. */
export const project = (p: [number, number, number], cam: { pos: [number, number, number]; look: [number, number, number]; fov: number }, w: number, h: number) => {
  const c = new THREE.PerspectiveCamera(cam.fov, w / h, 0.1, 1000);
  c.position.set(...cam.pos); c.lookAt(...cam.look); c.updateMatrixWorld(); c.updateProjectionMatrix();
  const v = new THREE.Vector3(...p).project(c);
  return { x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h };
};
