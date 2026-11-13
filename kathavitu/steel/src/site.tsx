// The real site from the air: Copernicus GLO-30 elevation draped with Sentinel-2 cloudless imagery (EOX, CC BY 4.0),
// a 23 x 22 km box around the plant (kathavitu/steel/public/geo). x east, z south, origin at the centre of the box (the plant).
// Shows what the script says: the plant on dry land between the hills, the sea and Gangavaram port beside it.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { continueRender, delayRender, staticFile } from "remotion";
import { RealA, RealGround, levelY, toLocal } from "../../polavaram/src/realsite";

export function useSite() {
  const [a, setA] = useState<RealA | null>(null);
  const [h] = useState(() => delayRender("steel site terrain", { timeoutInMilliseconds: 180000 }));
  useEffect(() => {
    Promise.all([
      new THREE.TextureLoader().loadAsync(staticFile("steel/geo/site_s2.jpg")),
      fetch(staticFile("steel/geo/site_dem.f32")).then((r) => r.arrayBuffer()),
      fetch(staticFile("steel/geo/site_dem.json")).then((r) => r.json()),
    ]).then(([tex, buf, info]) => { tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 16; setA({ tex, dem: new Float32Array(buf), info }); });
  }, []);
  useEffect(() => { if (a) requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h))); }, [a, h]);
  return a;
}
export const PLANT_LL: [number, number] = [83.194, 17.612], PORT_LL: [number, number] = [83.238, 17.622], SEA_LL: [number, number] = [83.26, 17.57], CITY_LL: [number, number] = [83.20, 17.69];
export const sitePoint = (a: RealA, ll: [number, number], up = 0): [number, number, number] => { const p = toLocal(a, ll[0], ll[1]); return [p.x, levelY(a, 20) + up, p.z]; };
export const SiteAerial: React.FC<{ a: RealA }> = ({ a }) => {
  const sea = useMemo(() => new THREE.MeshStandardMaterial({ color: "#1C5878", roughness: 0.25, metalness: 0.1, transparent: true, opacity: 0.45 }), []);
  const W = (a.info.lon1 - a.info.lon0) * a.info.m_per_deg_lon, H = (a.info.lat1 - a.info.lat0) * a.info.m_per_deg_lat;
  const plant = toLocal(a, PLANT_LL[0], PLANT_LL[1]);
  return (
    <>
      <RealGround a={a} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, levelY(a, 0.4), 0]} material={sea}><planeGeometry args={[W, H]} /></mesh>
      {/* a soft ring around the plant */}
      <mesh position={[plant.x, levelY(a, 60), plant.z]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[1750, 1830, 96]} /><meshBasicMaterial color="#FF7A1A" transparent opacity={0.9} toneMapped={false} depthTest={false} /></mesh>
    </>
  );
};
