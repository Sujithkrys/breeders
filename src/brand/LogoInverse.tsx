// The Breeders emblem reversed out: white emblem on Breeders blue, square, for the Instagram profile picture and posts.
// Rendered as a 3840×3840 still (npx remotion still LogoInverse). The emblem sits at 52% of the height, so it stays
// well inside Instagram's circular profile crop.
import React from "react";
import { AbsoluteFill } from "remotion";
import { BLUE, Emblem } from "./Breeders";

export const LOGO_INV = { size: 3840 };

export const LogoInverse: React.FC = () => (
  <AbsoluteFill style={{ background: BLUE, display: "flex", alignItems: "center", justifyContent: "center" }}>
    <Emblem height={LOGO_INV.size * 0.52} color="#ffffff" />
  </AbsoluteFill>
);
