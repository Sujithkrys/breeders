// Turnaround sheet for Battu and Chandu: frame 0 = both, front; 1 = both, three-quarter; 2 = Battu face; 3 = Chandu face.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Battu, Chandu } from "./people";
import { Cam, CamCfg, Paper, Stage } from "./stage";

export const CHAR_SHEET = { fps: 30, width: 1080, height: 1920, frames: 4 };
const CAMS: CamCfg[] = [
  { pos: [0, 1.05, 4.4], target: [0, 0.85, 0], fov: 30 },
  { pos: [2.6, 1.3, 3.4], target: [0, 0.85, 0], fov: 30 },
  { pos: [-0.45, 1.42, 0.85], target: [-0.45, 1.4, 0], fov: 30 },
  { pos: [0.62, 1.5, 0.65], target: [0.45, 1.47, 0], fov: 30 },
];
export const CharSheet: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#DCE3EE" }}>
      <Stage>
        <Cam {...CAMS[f % 4]} />
        <Paper a="#C9D6EA" b="#F1E6DA" c="#B8C4D8" />
        <mesh rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.6, 48]} /><meshBasicMaterial color="#C3CCD9" /></mesh>
        <Battu p={[-0.45, 0, 0]} t={0} lids={0.3} />
        <Chandu p={[0.45, 0, 0]} t={0} />
      </Stage>
    </AbsoluteFill>
  );
};
