// Turnaround sheet for a generated GLB character on our stage: 0 = front, 1 = three-quarter, 2 = side, 3 = head close-up.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { GlbCharacter } from "./glbchar";
import { Cam, CamCfg, Paper, Stage } from "./stage";

const CHAR = process.env.CHAR_GLB ?? "cyclone/chars/chandu_full_v7.glb";
export const GLB_SHEET = { fps: 30, width: 1080, height: 1920, frames: 8 };
const CAMS: CamCfg[] = [
  { pos: [0, 1.0, 5.2], target: [0, 0.85, 0], fov: 30 },
  { pos: [3.1, 1.25, 4.0], target: [0, 0.85, 0], fov: 30 },
  { pos: [5.2, 1.0, 0], target: [0, 0.85, 0], fov: 30 },
  { pos: [-3.1, 1.25, -4.0], target: [0, 0.85, 0], fov: 30 },
  { pos: [0.0, 1.5, 1.9], target: [0, 1.4, 0], fov: 30 },
  { pos: [1.3, 1.5, 1.4], target: [0, 1.4, 0], fov: 30 },
  { pos: [1.8, 1.5, 0.2], target: [0, 1.4, 0], fov: 30 },
  { pos: [0.0, 1.5, -1.9], target: [0, 1.4, 0], fov: 30 },
];
export const GlbSheet: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#DCE3EE" }}>
      <Stage>
        <Cam {...CAMS[f % 8]} />
        <Paper a="#C9D6EA" b="#F1E6DA" c="#B8C4D8" />
        <mesh rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.6, 48]} /><meshBasicMaterial color="#C3CCD9" /></mesh>
        <GlbCharacter src={CHAR} toon={false} />
        <ambientLight intensity={1.1} /><directionalLight position={[2, 4, 5]} intensity={2.2} /><directionalLight position={[-3, 2, -2]} intensity={0.8} />
      </Stage>
    </AbsoluteFill>
  );
};
