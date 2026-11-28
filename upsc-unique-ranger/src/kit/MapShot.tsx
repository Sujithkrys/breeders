// One map frame: the coloured map world + optional state tiles, camera, sun, fog, and HTML labels.
import { ThreeCanvas } from "@remotion/three";
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, cancelRender, delayRender, useCurrentFrame, useVideoConfig } from "remotion";
import { Clouds, HORIZON, Sky } from "./atmos";
import * as THREE from "three";
import { Box, buildColour, buildTile, DrapedLines, heightAt, lonLat, Look, MapData, MapWorld, project, toWorld } from "./map";
import { Key, Output, Ready, Rig, Studio } from "./three";
import { loadPageFonts, SANS } from "./ui";
import { loadMap } from "./map";

let mapPromise: Promise<MapData> | null = null;
export const getMap = () => (mapPromise ??= loadMap());

export type Cam = { pos: [number, number, number]; look: [number, number, number]; fov: number };
export type MapLabel = { lon: number; lat: number; text: string; sub?: string; dot?: boolean; size?: number; opacity?: number };
export type TileSpec = {
  /** states/UTs drawn as tiles; others hidden. "all" = every one. */
  which: "all" | "states" | "uts" | string[];
  depth?: number;
  /** per-name lift (world units) and highlight */
  lift?: Record<string, number>;
  liftAll?: number;
  gap?: number; // scale each tile about its own centre (1 = seated)
  highlight?: string[];
  base?: boolean; // dark stone base plate under India
  liftStates?: number; liftUts?: number;
  /** second highlight colour group (warm sides) */
  highlight2?: string[];
  /** stretch tiles taller (1 = normal); the top rises, the base stays */
  scaleY?: number;
  /** per-tile lift, for animation (added to the other lifts) */
  liftFn?: (name: string, ut: boolean, index: number) => number;
  seamOpacity?: number;
  seams?: string; // colour of glowing seams along every state border, on the tile tops
  ghost?: { pos: [number, number, number]; size: [number, number]; opacity?: number }; // empty glass plate, clause 3(c)
};
export type MapShotSpec = {
  cam: Cam;
  look: Look;
  outline?: { color: string; width: number; glow?: boolean };
  borders?: { color: string; width: number; opacity: number; only?: string[] };
  hiBorders?: { names: string[]; color: string; width: number; opacity?: number };
  box?: Box; step?: number;
  sun?: [number, number, number]; sunIntensity?: number; exposure?: number;
  bg?: string; fog?: [number, number];
  hideTerrain?: boolean; water?: boolean;
  /** extra draped line sets (e.g. constituency boundaries), in the same projected coordinates as states.json */
  lines?: { rings: [number, number][][]; color: string; width: number; opacity: number; glow?: boolean }[];
  /** cloud opacity (0 = none); sky = horizon dome (terrain shots) */
  clouds?: number; sky?: boolean;
  tiles?: TileSpec;
  labels?: MapLabel[];
  blur?: number; focusAt?: [number, number, number];
};

const Tiles: React.FC<{ d: MapData; spec: TileSpec; look: Look }> = ({ d, spec, look }) => {
  const tex = useMemo(() => buildColour(d, { ...look, dimOthers: 0 }), [d, JSON.stringify(look)]);
  const top = useMemo(() => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }), [tex]);
  const side = useMemo(() => new THREE.MeshStandardMaterial({ color: "#E6DFD0", roughness: 0.8 }), []);
  const hiSide = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5CC8FF", roughness: 0.6, emissive: "#1C6C99", emissiveIntensity: 0.6 }), []);
  const hiSide2 = useMemo(() => new THREE.MeshStandardMaterial({ color: "#FFB35C", roughness: 0.6, emissive: "#995A1C", emissiveIntensity: 0.6 }), []);
  const depth = spec.depth ?? 0.4;
  const list = d.meta.states.filter((s) => spec.which === "all" ? true : spec.which === "states" ? !s.ut : spec.which === "uts" ? s.ut : spec.which.includes(s.name));
  const geos = useMemo(() => list.map((s) => {
    const g = buildTile(d, s, depth);
    // ExtrudeGeometry groups: 0 = caps, 1 = sides
    return { s, g };
  }), [d, list.map((s) => s.name).join(), depth]);
  const baseGeo = useMemo(() => {
    if (!spec.base) return null;
    const { extent } = d.meta;
    const shapes = d.outline.map((r) => new THREE.Shape(r.map(([x, y]) => new THREE.Vector2(x, y))));
    const g = new THREE.ExtrudeGeometry(shapes, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.35, bevelSegments: 2, curveSegments: 1 });
    g.rotateX(-Math.PI / 2); g.translate(-extent.x / 2, -depth - 0.52, extent.y / 2); g.computeVertexNormals();
    return g;
  }, [d, spec.base, depth]);
  const stone = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2A2B2F", roughness: 0.55, metalness: 0.05 }), []);
  return (
    <>
      {baseGeo ? <mesh geometry={baseGeo} material={stone} receiveShadow castShadow /> : null}
      {/* cool rim light from behind: tile edges catch a bright line */}
      <directionalLight position={[0, 14, -40]} intensity={1.6} color="#CFE3FF" />
      {spec.base ? (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -depth - 1.1, 0]} receiveShadow>
          <planeGeometry args={[400, 400]} />
          <meshStandardMaterial color="#20252D" roughness={0.85} />
        </mesh>
      ) : null}
      {spec.seams ? <DrapedSeams d={d} color={spec.seams} opacity={spec.seamOpacity ?? 1} /> : null}
      {geos.map(({ s, g }, i) => {
        const lift = (spec.lift?.[s.name] ?? 0) + (spec.liftAll ?? 0) + (s.ut ? spec.liftUts ?? 0 : spec.liftStates ?? 0) + (spec.liftFn?.(s.name, s.ut, i) ?? 0);
        const hi = spec.highlight?.includes(s.name), hi2 = spec.highlight2?.includes(s.name);
        const [cx, cz] = toWorld(d, s.label);
        const k = spec.gap ?? 0.972; // small gaps so every state reads as its own tile
        const sy = spec.scaleY ?? 1;
        return (
          <group key={s.name} position={[cx * (1 - k), lift + depth * (sy - 1), cz * (1 - k)]} scale={[k, sy, k]}>
            <mesh geometry={g} material={[top, hi ? hiSide : hi2 ? hiSide2 : side]} castShadow receiveShadow />
          </group>
        );
      })}
    </>
  );
};

/** Glowing seams on the tile tops (all state borders at y = 0). */
const DrapedSeams: React.FC<{ d: MapData; color: string; opacity: number }> = ({ d, color, opacity }) => {
  const { width, height } = useVideoConfig();
  const flat = useMemo(() => ({ ...d, h: new Float32Array(d.h.length) }), [d]); // flat: tiles have no relief
  const rings = useMemo(() => d.meta.states.flatMap((s) => s.rings), [d]);
  return (
    <>
      <DrapedLines d={flat} rings={rings} color={color} width={5} opacity={0.3 * opacity} lift={0.03} res={[width, height]} />
      <DrapedLines d={flat} rings={rings} color="#FFFFFF" width={1.4} opacity={0.9 * opacity} lift={0.035} res={[width, height]} />
    </>
  );
};

/** An empty glass plate with a dashed sky-blue rim: "such other territories as may be acquired". */
const Ghost: React.FC<{ pos: [number, number, number]; size: [number, number]; opacity?: number }> = ({ pos, size, opacity = 1 }) => {
  const rim = useMemo(() => {
    const [w, h] = size, pts: THREE.Vector3[] = [];
    const c: [number, number][] = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2], [-w / 2, -h / 2]];
    c.forEach(([x, z]) => pts.push(new THREE.Vector3(x, 0.21, z)));
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    const l = new THREE.Line(g, new THREE.LineDashedMaterial({ color: "#5CC8FF", dashSize: 0.35, gapSize: 0.22 }));
    l.computeLineDistances();
    return l;
  }, [size.join()]);
  return (
    <group position={pos}>
      <mesh castShadow>
        <boxGeometry args={[size[0], 0.4, size[1]]} />
        <meshStandardMaterial color="#9FD8F5" transparent opacity={0.16 * opacity} roughness={0.05} metalness={0.2} depthWrite={false} />
      </mesh>
      <primitive object={rim} visible={opacity > 0.05} />
    </group>
  );
};

/** fast: film mode (no AO, smaller shadow map, lighter terrain) so a 90 s film renders in reasonable time. */
export const MapShot: React.FC<{ spec: MapShotSpec; children?: React.ReactNode; fast?: boolean }> = ({ spec, children, fast }) => {
  const { width, height } = useVideoConfig();
  const [handle] = useState(() => delayRender("map"));
  const [d, setD] = useState<MapData | null>(null);
  useEffect(() => { Promise.all([getMap(), loadPageFonts()]).then(([m]) => setD(m)).catch((e) => cancelRender(e)); }, []);
  const bg = spec.bg ?? "#0D1B2C";
  const frame = useCurrentFrame();
  const useSky = spec.sky ?? !spec.hideTerrain; // deep blue haze: the far land fades into it like atmosphere
  const focus = spec.focusAt ? Math.hypot(...(spec.cam.pos.map((v, i) => v - spec.focusAt![i]) as [number, number, number])) : Math.hypot(...(spec.cam.pos.map((v, i) => v - spec.cam.look[i]) as [number, number, number]));
  const hiNames = spec.hiBorders?.names.join() ?? "";
  const hiRings = React.useMemo(() => (d && spec.hiBorders ? d.meta.states.filter((s) => spec.hiBorders!.names.includes(s.name)).flatMap((s) => s.rings) : []), [d, hiNames]);
  const labels = d && spec.labels ? spec.labels.map((l) => {
    const [x, z] = toWorld(d, lonLat(d, l.lon, l.lat));
    const y = Math.max(0, heightAt(d, x, z)) + (spec.tiles ? (spec.tiles.depth ?? 0.4) * 0 : 0.05);
    return { ...l, ...project([x, y, z], spec.cam, width, height) };
  }) : [];
  return (
    <AbsoluteFill style={{ background: bg }}>
      {d ? (
        <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} style={{ position: "absolute", inset: 0 }}>
          <Rig {...spec.cam} />
          <Studio bg={bg} env={0.35} exposure={spec.exposure ?? 1.05} />
          <fog attach="fog" args={[useSky ? HORIZON : bg, spec.fog?.[0] ?? 45, spec.fog?.[1] ?? 95]} />
          {useSky ? <Sky /> : null}
          {spec.clouds ? <Clouds t={frame / 30} opacity={spec.clouds} /> : null}
          <Key pos={spec.sun ?? [-40, 38, -30]} intensity={spec.sunIntensity ?? 3.2} size={30} color="#FFF3E2" far={300} map={fast ? 2048 : 4096} />
          <hemisphereLight args={["#BFD3EA", "#1E1A16", 0.55]} />
          {spec.hideTerrain ? null : <MapWorld d={d} look={spec.look} step={fast ? Math.max(3, spec.step ?? 2) : spec.step ?? 2} box={spec.box} outline={spec.outline} borders={spec.borders} water={spec.water ?? true} res={[width, height]} />}
          {spec.tiles ? <Tiles d={d} spec={spec.tiles} look={spec.look} /> : null}
          {spec.hiBorders && !spec.hideTerrain ? (
            <>
              <DrapedLines d={d} rings={hiRings} color={spec.hiBorders.color} width={spec.hiBorders.width * 3.2} opacity={0.25 * (spec.hiBorders.opacity ?? 1)} lift={0.05} res={[width, height]} />
              <DrapedLines d={d} rings={hiRings} color="#FFFFFF" width={spec.hiBorders.width} opacity={spec.hiBorders.opacity ?? 1} lift={0.055} res={[width, height]} />
            </>
          ) : null}
          {spec.tiles?.ghost ? <Ghost {...spec.tiles.ghost} /> : null}
          {(spec.lines ?? []).map((l, i) => (
            <React.Fragment key={i}>
              {l.glow ? <DrapedLines d={d} rings={l.rings} color={l.color} width={l.width * 3} opacity={0.25 * l.opacity} lift={0.045} res={[width, height]} /> : null}
              <DrapedLines d={d} rings={l.rings} color={l.color} width={l.width} opacity={l.opacity} lift={0.05} res={[width, height]} />
            </React.Fragment>
          ))}
          <Output focus={focus} blur={spec.blur ?? 0.25} aoRadius={0.6} ao={!fast} skipDof={fast && !spec.tiles} />
          <Ready handle={handle} />
        </ThreeCanvas>
      ) : null}
      {/* soft vignette: keeps the eye in the middle and hides the edge of the world */}
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 85% 70% at 50% 42%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
      {labels.map((l, i) => (
        <div key={i} style={{ position: "absolute", left: l.x, top: l.y, opacity: l.opacity ?? 1, transform: `translate(-50%, ${-100 + (1 - (l.opacity ?? 1)) * 20}%)`, textAlign: "center", fontFamily: SANS, color: "#fff", textShadow: "0 2px 10px rgba(0,0,0,0.7)" }}>
          <div style={{ fontWeight: 600, fontSize: l.size ?? 34, whiteSpace: "nowrap" }}>{l.text}</div>
          {l.sub ? <div style={{ fontWeight: 500, fontSize: (l.size ?? 34) * 0.62, opacity: 0.85, whiteSpace: "nowrap" }}>{l.sub}</div> : null}
          {l.dot !== false ? <div style={{ width: 14, height: 14, borderRadius: 7, background: "#5CC8FF", border: "3px solid #fff", margin: "8px auto 0", boxShadow: "0 0 14px rgba(92,200,255,0.9)" }} /> : null}
        </div>
      ))}
      {children}
    </AbsoluteFill>
  );
};
