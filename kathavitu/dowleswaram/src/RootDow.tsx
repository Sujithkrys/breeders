// A separate Remotion root for the Dowleswaram anicut film.
import React from "react";
import { Composition } from "remotion";
import { DOW_LOOKS, DowLookComp } from "./Look";
import { DowMotionComp } from "./Motion";
import { DOW_FILM_FRAMES, DowFilm, DowFilmCheck } from "./Film";
import { MOTOR_FILM_FRAMES, MotorFilm } from "../../motor/src/MotorFilm";
import { BRIDGE_FILM_FRAMES, BRIDGE_FPS, BridgeFilm, BridgeFilmCheck } from "../../bridge/src/BridgeFilm";
import { FALL_FPS, FALL_SECONDS, FallTest } from "../../fracture/src/FallTest";

export const RootDow: React.FC = () => (
  <>
    <Composition id="DowLook" component={DowLookComp} durationInFrames={Math.max(60, DOW_LOOKS * 4)} fps={30} width={1080} height={1920} />
    <Composition id="DowFilm" component={DowFilm} durationInFrames={DOW_FILM_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="DowPreview" component={DowFilm} durationInFrames={Math.round(DOW_FILM_FRAMES / 2)} fps={15} width={1080} height={1920} />
    <Composition id="FallTest" component={FallTest} durationInFrames={FALL_SECONDS * FALL_FPS} fps={FALL_FPS} width={1080} height={1920} />
    <Composition id="BridgeFilm" component={BridgeFilm} durationInFrames={BRIDGE_FILM_FRAMES} fps={BRIDGE_FPS} width={1080} height={1920} />
    <Composition id="BridgePreview" component={BridgeFilm} durationInFrames={Math.round(BRIDGE_FILM_FRAMES / 2)} fps={BRIDGE_FPS / 2} width={1080} height={1920} />
    <Composition id="BridgeFilmCheck" component={BridgeFilmCheck} durationInFrames={BRIDGE_FILM_FRAMES} fps={BRIDGE_FPS} width={1080} height={1920} />
    <Composition id="MotorFilm" component={MotorFilm} durationInFrames={MOTOR_FILM_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="MotorPreview" component={MotorFilm} durationInFrames={Math.round(MOTOR_FILM_FRAMES / 2)} fps={15} width={1080} height={1920} />
    <Composition id="DowFilmCheck" component={DowFilmCheck} durationInFrames={DOW_FILM_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="DowMotion" component={DowMotionComp} durationInFrames={150} fps={30} width={1080} height={1920} />
  </>
);
