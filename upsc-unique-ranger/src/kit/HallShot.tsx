// One frame inside the Constitution Hall: the hall (kit/hall.tsx), daylight from the dome and the high arches,
// a faint haze, depth of field. Props let a frame add objects to a desk, the dais or the officials' table.
import { ThreeCanvas } from "@remotion/three";
import React, { useEffect, useState } from "react";
import { AbsoluteFill, cancelRender, delayRender, useVideoConfig } from "remotion";
import { Hall, HallMats, useHallMats } from "./hall";
import { Key, loadOak, Output, Ready, Rig, Studio, WoodSet } from "./three";
import { loadPageFonts } from "./ui";

export type HallSpec = {
  cam: { pos: [number, number, number]; look: [number, number, number]; fov: number };
  focusAt?: [number, number, number]; blur?: number;
  people?: number; armsUp?: number; exposure?: number;
  extra?: (m: HallMats) => { desk?: (i: number) => React.ReactNode; dais?: React.ReactNode; table?: React.ReactNode; scene?: React.ReactNode };
};

let oakP: Promise<WoodSet> | null = null;

const Inner: React.FC<{ oak: WoodSet; spec: HallSpec; fast?: boolean }> = ({ oak, spec, fast }) => {
  const m = useHallMats(oak);
  const ex = spec.extra?.(m) ?? {};
  return (
    <>
      <Studio bg="#1A1612" env={0.38} exposure={(spec.exposure ?? 1.0) * 1.08} />
      <fog attach="fog" args={["#3A2F25", 16, 50]} />
      {/* daylight through the high arches on the west side, plus the dome */}
      <Key pos={[-14, 22, 6]} target={[0, 0, -3]} intensity={2.6} size={18} color="#FFE9CC" far={80} map={fast ? 2048 : 4096} />
      <pointLight position={[0, 12, -2]} intensity={95} distance={45} decay={1.6} color="#FFE2B8" />
      {/* soft warm fill from the members' side, so faces-less figures and desks are not lost in shadow */}
      <directionalLight position={[4, 9, 18]} intensity={0.75} color="#FFE6C8" />
      <hemisphereLight args={["#F2E6D2", "#4A3828", 0.8]} />
      <Hall m={m} people={spec.people ?? 0.7} armsUp={spec.armsUp ?? 0} deskChild={ex.desk} daisChild={ex.dais} tableChild={ex.table} />
      {ex.scene}
    </>
  );
};

export const HallShot: React.FC<{ spec: HallSpec; fast?: boolean }> = ({ spec, fast }) => {
  const { width, height } = useVideoConfig();
  const [handle] = useState(() => delayRender("hall"));
  const [oak, setOak] = useState<WoodSet | null>(null);
  useEffect(() => { Promise.all([(oakP ??= loadOak(1)), loadPageFonts()]).then(([o]) => setOak(o)).catch((e) => cancelRender(e)); }, []);
  const f = spec.focusAt ?? spec.cam.look;
  const focus = Math.hypot(spec.cam.pos[0] - f[0], spec.cam.pos[1] - f[1], spec.cam.pos[2] - f[2]);
  return (
    <AbsoluteFill style={{ background: "#1A1612" }}>
      {oak ? (
        <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} style={{ position: "absolute", inset: 0 }}>
          <Rig {...spec.cam} />
          <Inner oak={oak} spec={spec} fast={fast} />
          <Output focus={focus} blur={spec.blur ?? 0.6} aoRadius={0.5} ao={!fast} />
          <Ready handle={handle} />
        </ThreeCanvas>
      ) : null}
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 90% 75% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5) 100%)" }} />
    </AbsoluteFill>
  );
};
