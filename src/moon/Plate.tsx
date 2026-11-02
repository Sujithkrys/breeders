// Clean start/end frames (no titles, badges or subtitles) of the moon film's scenes, for Google Flow's first-frame /
// last-frame mode. Same camera in both so Flow only has to animate the change: `which` comes from the input props.
//   hy-start / hy-end   Hussain Sagar: the Moon over the lake, then gone and the sky dark with stars
//   ka-start / ka-end   Kakinada harbour: boats afloat, then stranded on the mud at low water
import React from "react";
import { AbsoluteFill } from "remotion";
import { Hyderabad, Kakinada, setT } from "./Board";
import { IsoCam, IsoStage, StarDome } from "./kit";

export const MOON_PLATE = { fps: 30, width: 1080, height: 1920, frames: 1 };
const NIGHT: [string, string, string] = ["#0B1030", "#2A3A6A", "#1A2550"], DARK: [string, string, string] = ["#03050F", "#141C3A", "#0B1026"], DAY: [string, string, string] = ["#5C9BE0", "#F2D8B0", "#9DB0A0"];

export const MoonPlate: React.FC<{ which: string }> = ({ which }) => {
  setT(2);
  if (which.startsWith("hy")) {
    const on = which === "hy-start", cam = { target: [1, 1, -6] as [number, number, number], dist: 50, az: 0.12, el: 0.27, fov: 40 };
    return (
      <AbsoluteFill style={{ background: on ? "#1E2A55" : "#0B1026" }}>
        <IsoStage bg={on ? "#1E2A55" : "#0B1026"} night={1} fog={[70, 230]} sky={on ? NIGHT : DARK} span={60}>
          <IsoCam {...cam} />
          <StarDome amount={on ? 0.35 : 1} t={2} />
          <Hyderabad night={1} moonOnLake={on ? 1 : 0} />
        </IsoStage>
        {on ? <div style={{ position: "absolute", right: 120, top: 250, width: 130, height: 130, borderRadius: 65, background: "radial-gradient(circle at 40% 38%, #FFFDF2 0%, #F2E6C2 55%, #D9C99C 100%)", boxShadow: "0 0 90px 36px rgba(255,240,200,0.32)" }} /> : null}
      </AbsoluteFill>
    );
  }
  const low = which === "ka-end", cam = { target: [0, 1, 0] as [number, number, number], dist: 56, az: 0.4, el: 0.26, fov: 36 };
  return (
    <AbsoluteFill style={{ background: "#CFE6F2" }}>
      <IsoStage bg="#CFE6F2" night={0} fog={[80, 240]} sky={DAY} span={60}>
        <IsoCam {...cam} />
        <Kakinada level={low ? -0.5 : 0.3} />
      </IsoStage>
    </AbsoluteFill>
  );
};
