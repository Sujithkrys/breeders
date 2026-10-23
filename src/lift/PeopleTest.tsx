// A bare test stage for the Mixamo cast: each character on its own, to check scale, textures and animation.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Cam, Scene } from "./kit";
import { Character } from "./people";

export const PEOPLE_TEST = { fps: 30, width: 1080, height: 1920, frames: 2 };
export const PeopleTest: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#DCE6EE" }}>
      <Scene>
        <Cam pos={[0, 1.2, 6]} target={[0, 0.9, 0]} fov={40} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[20, 20]} />
          <meshStandardMaterial color="#E8E1D6" />
        </mesh>
        <Character who="josh" anim={f === 0 ? "idle" : "button"} t={1} p={[-0.9, 0, 0]} />
        <Character who="pete" anim={f === 0 ? "idle" : "inspect"} t={1} p={[0.9, 0, 0]} />
      </Scene>
    </AbsoluteFill>
  );
};
