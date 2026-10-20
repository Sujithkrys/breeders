// "Raw vs Claude" reel #1: Elon Musk on AI (The Economist interview, cut to 49.8 s). Vertical 1080×1920, the
// references' template: top panel the raw cut, bottom panel the Claude edit (edit.tsx), playing in sync, each under a
// label — the hook. Sound: the interview, plus scripts/compose-elon.mjs when it exists (public/elon/mix.wav).
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BreedersOutro, OUTRO_LEN } from "../brand/Breeders";
import { ease, ramp } from "../utils";
import { CUT_LEN, Edit, EH, EW } from "./edit";
import { AeCrossed, ClaudeMark, Credit, Hook, EditFrame, FileIcon, Label, PANEL, RawFrame, REEL, SatinBg } from "./reel";

export const ELON = { fps: 30, width: REEL.w, height: REEL.h, seconds: CUT_LEN + OUTRO_LEN };
// the speaker matte (public/elon/fg.webm) is ready
export const HAS_FG = true;
export const HAS_MIX = true;

export const ElonReel: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill>
      {HAS_MIX ? <Audio src={staticFile("elon/mix.wav")} /> : null}
      {t >= CUT_LEN ? <BreedersOutro t={t - CUT_LEN} /> : <Body t={t} />}
    </AbsoluteFill>
  );
};

const Body: React.FC<{ t: number }> = ({ t }) => {
  const k = PANEL.w / EW;
  return (
    <AbsoluteFill>
      <SatinBg t={t} />
      <Hook t={t} />
      <Label y={467} word="Raw footage" pill="interview.mp4" icon={<FileIcon size={36} />} />
      <RawFrame>
        <OffthreadVideo src={staticFile("elon/cut.mp4")} muted={HAS_MIX} style={{ width: PANEL.w, height: PANEL.h }} />
      </RawFrame>
      <Label y={1108} word="Cooked by" pill="Claude" icon={<span style={{ display: "inline-flex", filter: "drop-shadow(0 3px 0 #9A4A30) drop-shadow(0 8px 12px rgba(120,50,20,0.35))" }}><ClaudeMark size={60} /></span>} extra={<AeCrossed size={62} k={ramp(t, [0.4, 0.9], [0, 1], ease.inOut)} />} />
      <EditFrame>
        <div style={{ width: EW, height: EH, transform: `scale(${k})`, transformOrigin: "0 0" }}>
          <Edit t={t} fg={HAS_FG} />
        </div>
      </EditFrame>
      <Credit />
    </AbsoluteFill>
  );
};
