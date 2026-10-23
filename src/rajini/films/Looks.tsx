// Look frames for the RajiniFilms type, on the stills: frame 0 = Billa with the title behind him and the year ticker,
// frame 1 = the silent beat's "ONE MAN.", frame 2 = Jailer on the HUKUM drop.
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { STAGE } from "./RajiniFilms";
import { Hukum, Line, TitleBehind, YearTicker } from "./type";

export const RAJINI_FILMS_LOOKS = { fps: 30, width: 1080, height: 1920, frames: 3 };

const Figure: React.FC<{ still: string }> = ({ still }) => (
  <Img src={staticFile(`rajini/films/matte/${still}.png`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
);

export const RajiniFilmsLooks: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {f === 0 ? (
        <>
          <YearTicker year={1980} t={1} />
          <TitleBehind text="BILLA" t={1} />
          <Figure still="01-billa" />
        </>
      ) : f === 1 ? (
        <>
          <YearTicker year={2016} t={1} />
          <Line text="ONE MAN." t={1} />
        </>
      ) : (
        <>
          <YearTicker year={2023} t={1} />
          <Hukum t={1} second={0.2} />
          <Figure still="10-jailer" />
        </>
      )}
    </AbsoluteFill>
  );
};
