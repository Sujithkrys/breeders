// USA, Civil War (L11): the lower 48 as stone tiles; the 11 Confederate states pulled away along a crack.
// Borders are today's (public/geo/us-states.json, Natural Earth): the frame's tag says so.
import { ThreeCanvas } from "@remotion/three";
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, cancelRender, delayRender, staticFile, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Key, Output, Ready, Rig, Studio } from "./three";
import { loadPageFonts } from "./ui";

type US = { extent: { x: number; y: number }; states: { name: string; csa: boolean; rings: [number, number][][] }[] };

const Scene: React.FC<{ us: US; split: number; hi?: string[]; hiLift?: number }> = ({ us, split, hi, hiLift = 0 }) => {
  const gold = useMemo(() => new THREE.MeshStandardMaterial({ color: "#E9C46A", roughness: 0.45, emissive: "#7A5A10", emissiveIntensity: 0.55 }), []);
  const union = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8FA3B8", roughness: 0.6 }), []);
  const south = useMemo(() => new THREE.MeshStandardMaterial({ color: "#C9A27A", roughness: 0.6 }), []);
  const base = useMemo(() => new THREE.MeshStandardMaterial({ color: "#1B1D22", roughness: 0.5 }), []);
  const tiles = useMemo(() => us.states.map((s) => {
    const shapes = s.rings.map((r) => new THREE.Shape(r.map(([x, y]) => new THREE.Vector2(x, y))));
    const g = new THREE.ExtrudeGeometry(shapes, { depth: 0.8, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.06, bevelSegments: 1, curveSegments: 1 });
    g.rotateX(-Math.PI / 2); g.translate(-us.extent.x / 2, 0, us.extent.y / 2); g.computeVertexNormals();
    // shrink a little about its own centre so each state reads as its own tile
    g.computeBoundingBox(); const c = new THREE.Vector3(); g.boundingBox!.getCenter(c);
    g.translate(-c.x, 0, -c.z); g.scale(0.985, 1, 0.985); g.translate(c.x, 0, c.z);
    return { s, g };
  }), [us]);
  return (
    <>
      <Studio bg="#0E1116" env={0.4} exposure={1.05} />
      <Key pos={[-30, 40, -20]} intensity={3} size={34} />
      <hemisphereLight args={["#C9D6E6", "#221E1A", 0.5]} />
      <mesh position={[0, -0.55, 0]} material={base} receiveShadow><boxGeometry args={[us.extent.x + 6, 1, us.extent.y + 6]} /></mesh>
      {tiles.map(({ s, g }) => (
        // the South slides away (down and to the south-east) and drops: the crack of 1861
        hi ? (
          // plain mode: every state the same stone, the named ones gold and lifted
          <mesh key={s.name} geometry={g} material={hi.includes(s.name) ? gold : union} position={hi.includes(s.name) ? [0, hiLift, 0] : [0, 0, 0]} castShadow receiveShadow />
        ) : (
          <mesh key={s.name} geometry={g} material={s.csa ? south : union} position={s.csa ? [1.0 * split, -0.25 * split, 1.4 * split] : [0, 0, 0]} castShadow receiveShadow />
        )
      ))}
    </>
  );
};

export type USCam = { pos: [number, number, number]; look: [number, number, number]; fov: number };
export const US_CAM: USCam = { pos: [3, 92, 70], look: [2, 0, 2], fov: 40 };

export const USShot: React.FC<{ split?: number; cam?: USCam; fast?: boolean; hi?: string[]; hiLift?: number }> = ({ split = 1, cam: camIn, fast, hi, hiLift }) => {
  const { width, height } = useVideoConfig();
  const [handle] = useState(() => delayRender("us"));
  const [us, setUs] = useState<US | null>(null);
  useEffect(() => {
    Promise.all([fetch(staticFile("geo/us-states.json")).then((r) => r.json() as Promise<US>), loadPageFonts()]).then(([u]) => setUs(u)).catch((e) => cancelRender(e));
  }, []);
  const cam = camIn ?? US_CAM;
  return (
    <AbsoluteFill style={{ background: "#0E1116" }}>
      {us ? (
        <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} style={{ position: "absolute", inset: 0 }}>
          <Rig {...cam} />
          <Scene us={us} split={split} hi={hi} hiLift={hiLift} />
          <Output focus={Math.hypot(cam.pos[0] - cam.look[0], cam.pos[1] - cam.look[1], cam.pos[2] - cam.look[2])} blur={0.3} aoRadius={0.6} ao={!fast} />
          <Ready handle={handle} />
        </ThreeCanvas>
      ) : null}
    </AbsoluteFill>
  );
};
