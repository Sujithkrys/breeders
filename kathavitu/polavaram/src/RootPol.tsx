// A separate Remotion root for the Polavaram film only (its own editor: npm run pol). PolavaramReview plays the latest
// rendered preview video, which runs smoothly; PolavaramFilm is the live 3D cut, for checking single frames.
import React from "react";
import { AbsoluteFill, Composition, OffthreadVideo, staticFile } from "remotion";
import { PolavaramCover } from "./Cover";
import { POL_FILM, PolavaramFilm } from "./Film";
import { POL_F24, PolavaramFrames24 } from "./Frames24";

const Review: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <OffthreadVideo src={staticFile("polavaram-review/latest.mp4")} style={{ width: "100%", height: "100%" }} />
  </AbsoluteFill>
);
export const RootPol: React.FC = () => (
  <>
    <Composition id="PolavaramCover" component={PolavaramCover} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="PolavaramReview" component={Review} durationInFrames={POL_FILM.seconds * 30} fps={30} width={1080} height={1920} />
    <Composition id="PolavaramFilm" component={PolavaramFilm} durationInFrames={POL_FILM.seconds * POL_FILM.fps} fps={POL_FILM.fps} width={1080} height={1920} />
    <Composition id="PolavaramFrames24" component={PolavaramFrames24} durationInFrames={POL_F24} fps={30} width={1080} height={1920} />
  </>
);
