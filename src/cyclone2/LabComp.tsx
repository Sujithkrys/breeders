// Dev composition for the formation sequence alone (film seconds 30.16 … 65.84), with its subtitles.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { TeluguFont } from "../cyclone/ui";
import { LAB_FROM, LAB_TO, LabShot } from "./lab";
import { Subtitle } from "./overlay";

export const CYCLONE_LAB = { fps: 30, width: 1080, height: 1920, frames: Math.round((LAB_TO - LAB_FROM) * 30) };
export const CycloneLab: React.FC = () => {
  const frame = useCurrentFrame(), { fps } = useVideoConfig();
  const s = LAB_FROM + frame / fps;
  return (
    <AbsoluteFill>
      <TeluguFont />
      <LabShot s={s} />
      <Subtitle s={s} light={false} />
    </AbsoluteFill>
  );
};
