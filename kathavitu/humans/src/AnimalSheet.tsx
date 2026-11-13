// A look sheet for the film's animals on a plain stage: street dogs in five poses, pigeons pecking and flying,
// macaques, the leopard. Frame index = sheet.
import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Post, VH, VW } from "../../../src/cyclone2/stage";
import { bird, dog, DogPose, leopard, macaque, pigeon } from "./animals";
import { Builder } from "./build";
import { CamSet, GL, Lights, LOOKS, Meshes } from "./stage";

const SHEETS = [
  { cam: { pos: [0.6, 1.4, 4.6], target: [0.6, 0.45, 0], fov: 40 } as const, draw: (b: Builder) => (["walk", "trot", "sit", "sniff", "lie"] as DogPose[]).forEach((p, i) => dog(b, [-1.6 + (i % 3) * 1.6, 0, i < 3 ? -0.6 : 0.9], -0.5 + i * 0.25, 0.3 + i, i + 1, p)) },
  { cam: { pos: [0.3, 0.6, 1.6], target: [0.2, 0.2, 0], fov: 40 } as const, draw: (b: Builder) => { for (let i = 0; i < 5; i++) pigeon(b, [-0.5 + i * 0.28, 0, (i % 2) * 0.25 - 0.1], i * 1.1, i * 0.4, i); pigeon(b, [0.0, 0.7, -0.3], 0.3, 0.1, 9, 1); pigeon(b, [0.6, 0.85, -0.5], -0.4, 0.3, 11, 1); } },
  { cam: { pos: [0.4, 0.9, 2.6], target: [0.3, 0.4, 0], fov: 40 } as const, draw: (b: Builder) => { b.box([0.3, -0.1, 0], [3, 0.2, 1.4], "#D9C8A8"); for (let i = 0; i < 3; i++) macaque(b, [-0.5 + i * 0.75, 0, (i % 2) * 0.3], 1.2 - i * 0.5, i * 2, i); } },
  { cam: { pos: [1.2, 1.3, 4.4], target: [0, 0.6, 0], fov: 40 } as const, draw: (b: Builder) => { leopard(b, [0, 0, 0], 0.25, 0.6); bird(b, [1.2, 2.0, -1], 0.3, 0.2, 1, 0.6); } },
];
export const HUMANS_ANIMALS = { fps: 30, width: VW, height: VH, frames: SHEETS.length };

export const HumansAnimals: React.FC = () => {
  const f = useCurrentFrame(), s = SHEETS[Math.min(f, SHEETS.length - 1)], look = LOOKS.day;
  const g = useMemo(() => { const b = new Builder(); b.box([0, -0.05, 0], [30, 0.1, 30], "#C8B48E"); s.draw(b); return b.finish(); }, [s]);
  return (
    <AbsoluteFill style={{ background: look.sky[0] }}>
      <ThreeCanvas width={VW} height={VH} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} style={{ position: "absolute", inset: 0 }}>
        <GL fog={["#9CC4EC", 500, 1000]} />
        <CamSet pos={[...s.cam.pos]} target={[...s.cam.target]} fov={s.cam.fov} />
        <Lights look={{ ...look, sun: ["#FFF4E0", 1.5, [3, 6, 4]] }} />
        <Meshes g={g} />
        <Post strength={1} ink={0.55} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
