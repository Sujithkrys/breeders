// Map shots on NASA's Blue Marble (public domain; the Andhra crop public/cyclone/tex/andhra-bay.jpg covers lon 76-90,
// lat 10-22). 10 units per degree, Polavaram at the origin, north = -z. Rivers from Natural Earth (public domain).
// "intro": the Godavari glowing down to Polavaram; "canals": the right canal to Vijayawada, the left to Visakhapatnam.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { continueRender, delayRender, staticFile } from "remotion";

export const POL = { lon: 81.65, lat: 17.25 };
export const mapXZ = (lon: number, lat: number) => new THREE.Vector3((lon - POL.lon) * 10, 0, -(lat - POL.lat) * 10);
type Rivers = Record<string, [number, number][][]>;
export function useMapAssets() {
  const [a, setA] = useState<{ tex: THREE.Texture; rivers: Rivers } | null>(null);
  const [h] = useState(() => delayRender("polavaram map", { timeoutInMilliseconds: 120000 }));
  useEffect(() => { if (a) requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h))); }, [a, h]);
  useEffect(() => {
    Promise.all([
      new THREE.TextureLoader().loadAsync(staticFile("cyclone/tex/andhra-bay.jpg")),
      fetch(staticFile("polavaram/geo/rivers.json")).then((r) => r.json()),
    ]).then(([tex, rivers]) => { tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; setA({ tex, rivers }); });
  }, []);
  return a;
}
// a text label drawn to a canvas, shown as a sprite that always faces the camera
export function label(text: string, size = 64, color = "#FFFFFF") {
  const c = document.createElement("canvas"), g = c.getContext("2d")!;
  g.font = `700 ${size}px Inter, Geist, sans-serif`;
  const w = Math.ceil(g.measureText(text).width) + 40; c.width = w; c.height = size + 40;
  g.font = `700 ${size}px Inter, Geist, sans-serif`; g.textBaseline = "middle";
  g.shadowColor = "rgba(0,0,0,0.65)"; g.shadowBlur = 14; g.fillStyle = color; g.fillText(text, 20, c.height / 2);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return { tex: t, aspect: w / c.height };
}
const Label: React.FC<{ text: string; p: THREE.Vector3; h: number; color?: string }> = ({ text, p, h, color }) => {
  const l = useMemo(() => label(text, 72, color), [text, color]);
  return <sprite position={p.toArray()} scale={[h * l.aspect, h, 1]}><spriteMaterial map={l.tex} depthTest={false} depthWrite={false} transparent /></sprite>;
};
const Line: React.FC<{ pts: THREE.Vector3[]; r: number; color: string; glow?: number }> = ({ pts, r, color, glow = 1 }) => {
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.max(8, pts.length * 3), r, 8, false), [pts, r]);
  return <mesh geometry={geo}><meshStandardMaterial color={color} emissive={color} emissiveIntensity={glow} roughness={0.5} /></mesh>;
};
const City: React.FC<{ lon: number; lat: number; name: string; h: number; big?: boolean }> = ({ lon, lat, name, h, big }) => {
  const p = mapXZ(lon, lat);
  return (
    <>
      <mesh position={[p.x, 0.12, p.z]}><cylinderGeometry args={[big ? 0.32 : 0.2, big ? 0.32 : 0.2, 0.12, 24]} /><meshBasicMaterial color={big ? "#FF7A1A" : "#FFFFFF"} /></mesh>
      <mesh position={[p.x, 0.1, p.z]}><cylinderGeometry args={[big ? 0.6 : 0.36, big ? 0.6 : 0.36, 0.06, 24]} /><meshBasicMaterial color="#FFFFFF" transparent opacity={0.35} /></mesh>
      <Label text={name} p={new THREE.Vector3(p.x, 0.9 + h * 0.4, p.z - 0.2)} h={h} />
    </>
  );
};
// the first fraction u of a polyline (the canals draw out from Polavaram)
const grow = (pts: THREE.Vector3[], u: number) => {
  const c = new THREE.CatmullRomCurve3(pts), n = 24, e = Math.max(0.04, Math.min(1, u * 1.4));
  return Array.from({ length: n + 1 }, (_, k) => c.getPointAt((k / n) * e));
};
export const MapScene: React.FC<{ mode: "intro" | "canals"; a: { tex: THREE.Texture; rivers: Rivers }; u?: number }> = ({ mode, a, u = 1 }) => {
  const centre = mapXZ(83, 16);
  const rivers = useMemo(() => {
    const keep = (l: [number, number][]) => l.map(([lo, la]) => mapXZ(lo, la).setY(0.06)).filter((v, k, arr) => k === 0 || v.distanceTo(arr[k - 1]) > 0.08);
    return { god: a.rivers.Godavari.map(keep), krishna: (a.rivers.Krishna ?? []).map(keep) };
  }, [a]);
  // the canals (schematic routes): right main canal south-west to the Krishna at Vijayawada, left main canal east along
  // the coast to Visakhapatnam
  const rmc = useMemo(() => [[81.65, 17.25], [81.45, 17.12], [81.2, 16.95], [80.95, 16.72], [80.62, 16.55]].map(([lo, la]) => mapXZ(lo, la).setY(0.1)), []);
  const lmc = useMemo(() => [[81.65, 17.25], [81.95, 17.2], [82.3, 17.22], [82.65, 17.38], [82.95, 17.55], [83.22, 17.69]].map(([lo, la]) => mapXZ(lo, la).setY(0.1)), []);
  return (
    <>
      <mesh position={[centre.x, 0, centre.z]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[140, 120]} />
        <meshBasicMaterial map={a.tex} toneMapped={false} color={new THREE.Color(1.45, 1.45, 1.45)} />
      </mesh>
      {rivers.krishna.map((l, k) => (l.length > 3 ? <Line key={`k${k}`} pts={l} r={0.05} color="#7FC4FF" glow={0.5} /> : null))}
      {rivers.god.map((l, k) => (l.length > 3 ? <Line key={`g${k}`} pts={l} r={mode === "intro" ? 0.11 : 0.07} color="#5EC8FF" glow={1.4} /> : null))}
      {mode === "canals" ? <><Line pts={grow(rmc, u)} r={0.1} color="#FF7A1A" glow={1.6} /><Line pts={grow(lmc, u)} r={0.1} color="#FF7A1A" glow={1.6} /></> : null}
      <City lon={POL.lon} lat={POL.lat} name="Polavaram" h={mode === "intro" ? 1.7 : 2.2} big />
      {mode === "canals" ? <><City lon={80.62} lat={16.51} name="Vijayawada" h={2.0} /><City lon={83.22} lat={17.69} name="Visakhapatnam" h={2.0} /></> : null}
      {mode === "intro" ? <Label text="Godavari" p={mapXZ(80.35, 18.3).setY(1.2)} h={1.5} color="#BFE6FF" /> : null}
    </>
  );
};
