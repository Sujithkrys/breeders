import "../../../src/index.css";
import React from "react";
import {Composition, registerRoot} from "remotion";
import {
  POL_DIAPHRAGM_10,
  PolavaramDiaphragm10,
} from "./Diaphragm10";

const PolavaramStudioRoot: React.FC = () => (
  <Composition
    id="PolavaramDiaphragm10"
    component={PolavaramDiaphragm10}
    durationInFrames={POL_DIAPHRAGM_10.frames}
    fps={POL_DIAPHRAGM_10.fps}
    width={POL_DIAPHRAGM_10.width}
    height={POL_DIAPHRAGM_10.height}
  />
);

registerRoot(PolavaramStudioRoot);
