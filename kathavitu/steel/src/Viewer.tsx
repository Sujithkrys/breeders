// A look at the downloaded Meshy models in the film's light, one per frame (frame i = i-th model in MODEL_LIST).
import { ThreeCanvas } from "@remotion/three";
import React, { useMemo } from "react";
import { AbsoluteFill, getInputProps, useCurrentFrame, useVideoConfig } from "remotion";
import { Output, Ready } from "../../polavaram/src/Test";
import { Rig } from "../../polavaram/src/Frames";
import { makeMats } from "./kit";
import { Day, Ground } from "./world";
import { HAVE, Model } from "./models";
import { useSteelAssets } from "./Frames";
import { Character } from "../../../src/lift/people";
import { Walker } from "./life";

export const MODEL_LIST = (getInputProps() as { models?: string[] }).models ?? ["worker1", "worker2", "worker3", "sitter1", "sitter2", "tree1", "tree2", "tree3"];
void HAVE;
export const SteelModels: React.FC = () => {
  const f = useCurrentFrame(), { width, height } = useVideoConfig(), name = MODEL_LIST[Math.min(f, MODEL_LIST.length - 1)];
  const { a, h } = useSteelAssets();
  const m = useMemo(() => (a ? makeMats(a) : null), [a]);
  const small = /worker|man|sitter|walk/.test(name), cam = name === "ship" ? [50, 26, 70, 0, 6, 0, 40, 0] : small ? [2.6, 1.5, 4.2, 1.2, 0.9, 0.6, 40, 0] : name === "torpedo" || name === "converter" ? [16, 8, 25, 0, 3.5, 0, 40, 0] : [11, 6, 15, 0, 3.6, 0, 40, 0];
  return (
    <AbsoluteFill style={{ background: "#B9B3AC" }}>
      {a && m ? (
        <ThreeCanvas width={width} height={height} shadows gl={{ antialias: true, preserveDrawingBuffer: true }} style={{ position: "absolute", inset: 0 }}>
          <Day a={a} at={cam} span={40} />
          <Ground m={m} apron={[0, 0, 60, 60]} />
          {name === "walk" ? <><Walker who="worker3" from={[-1.5, 0.17, 1]} to={[2.5, 0.17, 1]} t={1.3} /><Walker who="man1" from={[3, 0.17, -1]} to={[-1, 0.17, -1]} t={1.6} /><Walker who="man4" from={[0, 0.17, -2.5]} to={[0, 0.17, 3]} t={0.9} /></> : null}
          {name === "walk" ? null : <Model key={name} name={name} force {...(name === "ship" ? { L: 60 } : { h: name === "truck" ? 3.2 : name === "forklift" ? 2.3 : name === "tent" ? 3.2 : /worker|man|sitter/.test(name) ? (name.startsWith("sitter") ? 1.0 : 1.75) : /tree/.test(name) ? 9 : name === "torpedo" ? 6.6 : name === "converter" ? 10.2 : 8 })} along={name === "torpedo" || name === "truck" || name === "forklift"} />}
          <Character who="pete" anim="idle" t={1} p={small ? [2.4, 0.17, 0.6] : [4.5, 0.17, 3]} ry={0.6} />
          <Rig cam={cam} near={0.3} far={4000} />
          <Output focus={18} blur={0} />
          <Ready h={h} />
        </ThreeCanvas>
      ) : null}
      <div style={{ position: "absolute", left: 0, right: 0, top: 120, textAlign: "center", fontFamily: "Inter, sans-serif", fontWeight: 800, fontSize: 60, color: "#fff", textShadow: "0 2px 12px rgba(0,0,0,0.5)" }}>{name}.glb</div>
    </AbsoluteFill>
  );
};
