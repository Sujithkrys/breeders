// The Site: the real Godavari at Dowleswaram from a high oblique at golden hour. Three islands (lankas) split
// the river into four branches; the four arms of the anicut cross them, each drawn as a glowing orange line.
// Ground: Copernicus GLO-30 elevation ("Copernicus DEM, ESA") draped with EOX Sentinel-2 cloudless 2016 (CC BY 4.0,
// https://s2maps.eu, contains modified Copernicus Sentinel data 2016), fetched by D:/flow/dowleswaram/fetch_geo.py
// (an ~18 km box on the barrage + a coarser ~65 km ring for far views), graded by grade.py; river surface mask from
// river_mask.py (open water + bare sand bars of the bed, so the channels read as water and the islands stay dry).
// Arms: read off the Sentinel image along today's Sir Arthur Cotton Barrage (1970-84), which follows the same four
// branches a little upstream of Cotton's anicut. Lengths are Cotton's (Walch 1896): 4,940 + 2,859 + 1,548 + 2,598 ft
// = 11,945 ft, about 3.6 km. Metres; x east, z south, origin at the box centre (as polavaram/realsite toLocal).
// The whole world is drawn at 1/40 scale (SC): the shared camera is near 0.2 / far 20000, and at full scale an 11 km
// aerial would clip the far ground and z-fight (depth steps of tens of metres). Camera, tags and haze are in scaled units.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { continueRender, delayRender, staticFile } from "remotion";
import { KalA, KalLight } from "../../../kaleshwaram/src/env";
import { EXAG, RealA, levelY } from "../../../polavaram/src/realsite";
import { O } from "../../../polavaram/src/Test";
import type { Tg } from "../../../steel/src/Frames";
import { DowLook, SceneProps } from "../kit";

type P3 = [number, number, number];
// the site box (kathavitu/dowleswaram/public/geo/site_dem.json) - fixed here so tags can be placed before anything loads
const GEO = { lonC: 81.765, latC: 16.945, mLon: 106487.04, mLat: 110574, min: 2.5 };
export const SC = 1 / 40;
const sc = (p: P3): P3 => [p[0] * SC, p[1] * SC, p[2] * SC];
export const ll = (lon: number, lat: number, asl: number): P3 => [(lon - GEO.lonC) * GEO.mLon, (asl - GEO.min) * EXAG, -(lat - GEO.latC) * GEO.mLat];

// the four arms, west bank (Vijjeswaram) to east bank (Dowleswaram), lon/lat read off Sentinel-2 (approx. +-20 m)
export const ARMS: { name: string; ft: number; km: string; pts: [number, number][] }[] = [
  { name: "Vijjeswaram", ft: 2598, km: "0.79", pts: [[81.7319, 16.93527], [81.7401, 16.93552]] },
  { name: "Maddur", ft: 1548, km: "0.47", pts: [[81.7450, 16.93564], [81.7493, 16.93564]] },
  { name: "Ralli", ft: 2859, km: "0.87", pts: [[81.7547, 16.93618], [81.7631, 16.93626]] },
  { name: "Dowleswaram", ft: 4940, km: "1.5", pts: [[81.7695, 16.93659], [81.7830, 16.93700]] },
];
const ARM_ASL = 22;                 // the glowing line floats just above the crest / the water (m above sea level)
const WATER_ASL = 17.5;             // river surface (drawn over the bed wherever the mask says river)
export const armMid = (i: number): P3 => {
  const p = ARMS[i].pts, a = ll(p[0][0], p[0][1], ARM_ASL), b = ll(p[p.length - 1][0], p[p.length - 1][1], ARM_ASL);
  return sc([(a[0] + b[0]) / 2, a[1], (a[2] + b[2]) / 2]);     // scaled units (for tags)
};

// ---------- loading: site terrain + outer ring + river mask ----------
type Site = { site: RealA; outer: RealA; mask: THREE.Texture };
let siteP: Promise<Site> | null = null;
const realA = (name: string, img: string): Promise<RealA> => Promise.all([
  new THREE.TextureLoader().loadAsync(staticFile(`dowleswaram/geo/${img}`)),
  fetch(staticFile(`dowleswaram/geo/${name}_dem.f32`)).then((r) => r.arrayBuffer()),
  fetch(staticFile(`dowleswaram/geo/${name}_dem.json`)).then((r) => r.json()),
]).then(([tex, buf, info]) => { tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 16; return { tex, dem: new Float32Array(buf), info }; });
function loadSite() {
  if (!siteP) siteP = Promise.all([realA("site", "site_s2g.jpg"), realA("outer", "outer_s2g.jpg"), new THREE.TextureLoader().loadAsync(staticFile("dowleswaram/geo/river_mask.png"))])
    .then(([site, outer, mask]) => ({ site, outer, mask }));
  return siteP;
}
export function useDowSite() {
  const [s, setS] = useState<Site | null>(null);
  const [h] = useState(() => delayRender("dowleswaram terrain", { timeoutInMilliseconds: 180000 }));
  useEffect(() => { loadSite().then(setS).catch((e) => { console.error("dowleswaram terrain", e); continueRender(h); }); }, [h]);
  useEffect(() => { if (s) requestAnimationFrame(() => requestAnimationFrame(() => continueRender(h))); }, [s, h]);
  return s;
}

// real ground: the DEM draped with the graded Sentinel mosaic. Used for the site box and for the wide, coarser ring
// around it (dropped a few metres so the sharp site box always sits on top). Heights from the site's own minimum.
// tint: the sunset sky + warm sun turn the delta terracotta; a slightly green-cool tint keeps the paddy olive.
const TINT = new THREE.Color(0.84, 0.96, 0.96);   // pulls the red-brown cast of the sunset grade toward neutral
const Ground: React.FC<{ a: RealA; min: number; drop?: number; shadows?: boolean }> = ({ a, min, drop = 0, shadows }) => {
  const geo = useMemo(() => {
    const { rows, cols, lon0, lon1, lat0, lat1, m_per_deg_lat, m_per_deg_lon } = a.info;
    const g = new THREE.PlaneGeometry((lon1 - lon0) * m_per_deg_lon, (lat1 - lat0) * m_per_deg_lat, cols - 1, rows - 1); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, (Math.max(a.dem[i], min) - min) * EXAG - drop);
    g.computeVertexNormals(); return g;
  }, [a, min, drop]);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: a.tex, roughness: 0.95, color: TINT }), [a]);
  return <mesh geometry={geo} material={mat} receiveShadow castShadow={shadows} />;
};

// matt river water over the bed, only where the mask says river. Same recipe as kaleshwaram/env RealWater (sky-only
// reflection through two drifting ripple layers, no mirror), plus the mask as alpha so islands and banks stay dry.
const RiverWater: React.FC<{ site: RealA; mask: THREE.Texture; ka: KalA; t: number; color?: string }> = ({ site, mask, ka, t, color = "#2C4A48" }) => {
  const W = (site.info.lon1 - site.info.lon0) * site.info.m_per_deg_lon, H = (site.info.lat1 - site.info.lat0) * site.info.m_per_deg_lat;
  const { mat, n1, n2 } = useMemo(() => {
    const mk = (rep: number) => { const n = ka.normals.clone(); n.wrapS = n.wrapT = THREE.RepeatWrapping; n.repeat.set(W / rep, H / rep); n.needsUpdate = true; return n; };
    const n1 = mk(42), n2 = mk(17);      // fine ripples (metres per tile): from 10 km out coarse ones tile into a weave
    const mat = new THREE.MeshPhysicalMaterial({
      color, roughness: 0.5, metalness: 0, normalMap: n1, normalScale: new THREE.Vector2(0.22, 0.22),
      clearcoat: 0.3, clearcoatRoughness: 0.25, clearcoatNormalMap: n2, clearcoatNormalScale: new THREE.Vector2(0.18, 0.18),
      envMapIntensity: 0.85, specularIntensity: 0.4, alphaMap: mask, transparent: true, depthWrite: false,
    });
    return { mat, n1, n2 };
  }, [ka, mask, W, H, color]);
  n1.offset.set(t * 0.0004, t * 0.003); n2.offset.set(-t * 0.0006, t * 0.005);
  return <mesh position={[0, levelY(site, WATER_ASL), 0]} rotation={[-Math.PI / 2, 0, 0]} material={mat} renderOrder={1}><planeGeometry args={[W, H]} /></mesh>;
};

// the four arms: thin tubes, brighter than white so the glow pass blooms them, with a bright cap at each abutment
const Arms: React.FC<{ r?: number; heat?: number }> = ({ r = 9, heat = 16 }) => {
  const { geos, caps, mat, capMat } = useMemo(() => {
    const geos = ARMS.map((a) => {
      const path = new THREE.CurvePath<THREE.Vector3>(), v = a.pts.map(([lo, la]) => new THREE.Vector3(...ll(lo, la, ARM_ASL)));
      for (let i = 0; i < v.length - 1; i++) path.add(new THREE.LineCurve3(v[i], v[i + 1]));
      return new THREE.TubeGeometry(path, 24, r, 12, false);
    });
    const caps = ARMS.flatMap((a) => [a.pts[0], a.pts[a.pts.length - 1]].map(([lo, la]) => ll(lo, la, ARM_ASL)));
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#FF5A1F").multiplyScalar(heat), fog: false });
    const capMat = new THREE.MeshBasicMaterial({ color: new THREE.Color("#FF7A3A").multiplyScalar(heat * 1.2), fog: false });
    return { geos, caps, mat, capMat };
  }, [r, heat]);
  return (
    <group renderOrder={2}>
      {geos.map((g, i) => <mesh key={i} geometry={g} material={mat} />)}
      {caps.map((p, i) => <mesh key={`c${i}`} position={p} material={capMat}><sphereGeometry args={[r * 1.9, 16, 12]} /></mesh>)}
    </group>
  );
};

const branchesScene = (arms: boolean): React.FC<SceneProps> => ({ ka, cam, t, L }) => {
  const s = useDowSite();
  return (
    <>
      <KalLight a={ka} at={cam} az={L.az ?? 2.75} span={9000 * SC} sun={4.4} env={0.5} exposure={L.exposure ?? 0.82} minEl={0.32} />
      {s ? (
        <group scale={SC}>
          <Ground a={s.site} min={s.site.info.min} shadows />
          <Ground a={s.outer} min={s.site.info.min} drop={10} />
          <RiverWater site={s.site} mask={s.mask} ka={ka} t={t} />
          {arms ? <Arms /> : null}
        </group>
      ) : null}
    </>
  );
};

// the three lankas between the arms (centres read off Sentinel-2 just upstream of the line), and the arms' names as
// the film says them
const LANKAS: [number, number][] = [[81.7428, 16.9395], [81.7522, 16.9405], [81.7664, 16.9410]];
const lanka = (i: number): P3 => sc(ll(LANKAS[i][0], LANKAS[i][1], 20));
const NAMES = ["Vijeswaram", "Maddur", "Ralli", "Dowleswaram"];
const nameTag = (i: number, dx: number, dy: number): Tg => ({ t: NAMES[i], at: armMid(i), dx, dy });
const CAM = [...sc([6437, 6240, 6159]), ...sc([515, 0, 1660]), 40, 0];     // from ~10 km out, south-east of the barrage
const Rivers = branchesScene(false), Walls = branchesScene(true);
export const BRANCH_LOOKS: DowLook[] = [
  {
    id: "branches", Scene: Rivers, cam: CAM, az: 2.75, exposure: 0.86, glow: 0.3, haze: [6000 * SC, 42000 * SC], hazeColor: "#C2B29C", t: 3,
    label: "The Site",
    tags: [{ t: "Lanka", at: lanka(0), dx: -150, dy: -120 }, { t: "Lanka", at: lanka(1), dx: 110, dy: -210 }, { t: "Lanka", at: lanka(2), dx: 140, dy: -130 }],
    cap: <>Naalugu paayalu - <O>okko paaya ki okko goda</O></>,
  },
  {
    id: "branches-lanka", Scene: Rivers, cam: [...sc([-1384 + 1500, 2300, 995 + 2600]), ...sc([-1384, 0, 700]), 42, 0], az: 2.4, exposure: 0.86, glow: 0.3, haze: [3000 * SC, 30000 * SC], hazeColor: "#C2B29C", t: 3,
    tags: [{ t: "Lanka", at: lanka(1), dx: 30, dy: -200 }, { t: "paaya", at: armMid(1), dx: -140, dy: 120 }, { t: "paaya", at: armMid(2), dx: 140, dy: 140 }],
    cap: <>Naalugu <O>paayalu</O></>,
  },
  {
    id: "branches-walls", Scene: Walls, cam: [...sc([-8200, 3600, -2600]), ...sc([-300, 0, 1200]), 36, 0], az: 2.2, exposure: 0.86, glow: 0.9, haze: [6000 * SC, 42000 * SC], hazeColor: "#C2B29C", t: 3,
    tags: [nameTag(0, 160, -140), nameTag(1, -150, 150), nameTag(2, 170, -150), nameTag(3, -120, 150),
      { t: "≈3.6 km of masonry", at: armMid(3), dx: 120, dy: -330 }],
    cap: <>Naalugu paayalu - <O>okko paaya ki okko goda</O></>,
  },
];
