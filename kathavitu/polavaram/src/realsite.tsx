// The real Polavaram valley: Copernicus GLO-30 elevation draped with Sentinel-2 cloudless 2016 imagery (EOX, CC BY 4.0),
// an ~11 km box centred on the dam line (kathavitu/polavaram/public/geo/dam_*). Metres; x east, z south, origin on the dam line.
// Heights are exaggerated a little so the Papikonda hills read in a phone frame. Optional: the reservoir filled to
// FRL +45.72 m upstream of the dam, the dam itself, flow arrows and a place tag.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { continueRender, delayRender, staticFile } from "remotion";
import { label } from "./map";

export type RealA = { tex: THREE.Texture; dem: Float32Array; info: { lon0: number; lon1: number; lat0: number; lat1: number; rows: number; cols: number; min: number; max: number; m_per_deg_lat: number; m_per_deg_lon: number } };
export function useRealAssets(need: boolean) {
  const [a, setA] = useState<RealA | null>(null);
  const [h] = useState(() => (need ? delayRender("polavaram real terrain", { timeoutInMilliseconds: 180000 }) : null));
  useEffect(() => {
    if (!need) return;
    Promise.all([
      new THREE.TextureLoader().loadAsync(staticFile("polavaram/geo/dam_s2.jpg")),
      fetch(staticFile("polavaram/geo/dam_dem.f32")).then((r) => r.arrayBuffer()),
      fetch(staticFile("polavaram/geo/dam_dem.json")).then((r) => r.json()),
    ]).then(([tex, buf, info]) => { tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 16; setA({ tex, dem: new Float32Array(buf), info }); })
      .catch(() => { if (h !== null) continueRender(h); });      // terrain not prepared yet: render the other frames anyway
  }, [need, h]);
  useEffect(() => { if (a && h !== null) requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h))); }, [a, h]);
  return a;
}
export const EXAG = 1.5;
export const toLocal = (a: RealA, lon: number, lat: number) => {
  const cl = (a.info.lon0 + a.info.lon1) / 2, ct = (a.info.lat0 + a.info.lat1) / 2;
  return new THREE.Vector3((lon - cl) * a.info.m_per_deg_lon, 0, -(lat - ct) * a.info.m_per_deg_lat);
};
export const heightAt = (a: RealA, x: number, z: number) => {
  const W = (a.info.lon1 - a.info.lon0) * a.info.m_per_deg_lon, H = (a.info.lat1 - a.info.lat0) * a.info.m_per_deg_lat;
  const c = Math.max(0, Math.min(a.info.cols - 1, Math.round((x / W + 0.5) * (a.info.cols - 1)))), r = Math.max(0, Math.min(a.info.rows - 1, Math.round((z / H + 0.5) * (a.info.rows - 1))));
  return (a.dem[r * a.info.cols + c] - a.info.min) * EXAG;
};
export const levelY = (a: RealA, metresAsl: number) => (metresAsl - a.info.min) * EXAG;

export const RealGround: React.FC<{ a: RealA; warm?: number }> = ({ a, warm = 0 }) => {
  const geo = useMemo(() => {
    const { rows, cols, lon0, lon1, lat0, lat1, m_per_deg_lat, m_per_deg_lon, min } = a.info;
    const W = (lon1 - lon0) * m_per_deg_lon, H = (lat1 - lat0) * m_per_deg_lat;
    const g = new THREE.PlaneGeometry(W, H, cols - 1, rows - 1); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, (a.dem[i] - min) * EXAG);
    g.computeVertexNormals(); return g;
  }, [a]);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: a.tex, roughness: 0.95, color: new THREE.Color(1.0 + warm * 0.1, 0.98 + warm * 0.02, 0.94 - warm * 0.08) }), [a, warm]);
  return <mesh geometry={geo} material={mat} receiveShadow castShadow />;
};
// a flat water body at a real level, clipped to z < zMax (upstream of the dam line) by its extent
export const RealWater: React.FC<{ a: RealA; asl: number; zMax: number; color?: string; tex: THREE.Texture }> = ({ a, asl, zMax, color = "#2C5A66", tex }) => {
  const { geo, mat } = useMemo(() => {
    const W = (a.info.lon1 - a.info.lon0) * a.info.m_per_deg_lon, H = (a.info.lat1 - a.info.lat0) * a.info.m_per_deg_lat;
    const g = new THREE.PlaneGeometry(W, zMax + H / 2); g.rotateX(-Math.PI / 2); g.translate(0, levelY(a, asl), (zMax - H / 2) / 2);
    const n = tex.clone(); n.repeat.set(40, 40); n.needsUpdate = true;
    return { geo: g, mat: new THREE.MeshStandardMaterial({ color, roughness: 0.05, metalness: 0.15, normalMap: n, normalScale: new THREE.Vector2(0.4, 0.4) }) };
  }, [a, asl, zMax, color, tex]);
  return <mesh geometry={geo} material={mat} receiveShadow />;
};
export const Tag: React.FC<{ text: string; p: THREE.Vector3; h: number; color?: string }> = ({ text, p, h, color }) => {
  const l = useMemo(() => label(text, 72, color), [text, color]);
  return (
    <>
      <mesh position={[p.x, p.y + h * 0.9, p.z]}><cylinderGeometry args={[h * 0.02, h * 0.02, h * 1.8, 8]} /><meshBasicMaterial color="#FFFFFF" /></mesh>
      <sprite position={[p.x, p.y + h * 2.1, p.z]} scale={[h * l.aspect, h, 1]}><spriteMaterial map={l.tex} depthTest={false} depthWrite={false} transparent /></sprite>
    </>
  );
};
