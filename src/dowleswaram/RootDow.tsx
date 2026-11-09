// A separate Remotion root for the Dowleswaram anicut film.
import React from "react";
import { Composition } from "remotion";
import { DOW_LOOKS, DowLookComp } from "./Look";
import { DowMotionComp } from "./Motion";

export const RootDow: React.FC = () => (
  <>
    <Composition id="DowLook" component={DowLookComp} durationInFrames={Math.max(60, DOW_LOOKS * 2)} fps={30} width={1080} height={1920} />
    <Composition id="DowMotion" component={DowMotionComp} durationInFrames={150} fps={30} width={1080} height={1920} />
  </>
);
