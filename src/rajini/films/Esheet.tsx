// The esheet for RajiniFilms type v2: eight key moments on the stills, for sign-off before the full build.
// 0 opening line, 1 Billa, 2 Baasha (behind him and the auto), 3 the Chandramukhi → Sivaji scramble mid-morph,
// 4 the silent beat, 5 the HUKUM drop, 6 a lyric word behind Annamalai, 7 the ending.
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { STAGE } from "./RajiniFilms";
import { BigWord, Label, StageLine } from "./type2";

export const RAJINI_ESHEET = { fps: 30, width: 1080, height: 1920, frames: 8 };

const fill: React.CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" };
// the still, the type, then the cut-out of the still on top so he stands in front of the word
const Shot: React.FC<{ still: string; children: React.ReactNode; label?: string }> = ({ still, children, label }) => (
  <>
    <Img src={staticFile(`rajini/films/stills/${still}.png`)} style={fill} />
    {children}
    <Img src={staticFile(`rajini/films/fg/${still}.png`)} style={fill} />
    {label ? <Label text={label} t={1} /> : null}
  </>
);

export const RajiniEsheet: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {f === 0 && <StageLine text="Since 1975." t={1} />}
      {f === 1 && (
        <Shot still="01-billa" label="1980 — 01 / 10">
          <BigWord text="Billa" t={1} y={830} />
        </Shot>
      )}
      {f === 2 && (
        <Shot still="03-baasha" label="1995 — 03 / 10">
          <BigWord text="Baasha" t={1} y={860} />
        </Shot>
      )}
      {f === 3 && (
        <Shot still="07-sivaji" label="2007 — 07 / 10">
          <BigWord text="Sivaji" mode="scramble" from="Chandramukhi" t={0.1} y={820} />
        </Shot>
      )}
      {f === 4 && <StageLine text="One man." t={1} />}
      {f === 5 && (
        <Shot still="10-jailer">
          <BigWord text="Hukum" t={1} y={950} />
        </Shot>
      )}
      {f === 6 && (
        <Shot still="02-annamalai" label="his walk — a storm">
          <BigWord text="Puyalam" t={1} y={880} />
        </Shot>
      )}
      {f === 7 && (
        <Shot still="10-jailer" label="superstar — since 1975">
          <BigWord text="Rajinikanth" t={1} y={740} />
        </Shot>
      )}
    </AbsoluteFill>
  );
};
