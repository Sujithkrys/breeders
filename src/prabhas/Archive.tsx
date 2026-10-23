// PrabhasArchive: a 47th-birthday tribute (23 Oct 2026). Kalki is the frame: Bujji (BU-JZ-1) searches its archive for
// one hero, and each record it opens is a realistic shot from a different film, animated in 2.5D (shot.tsx).
// Stills: ChatGPT with a per-film reference sheet of his look in that film (D:/flow/prabhas). Music comes later.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ease, ramp } from "../utils";
import { Finish, Shot, type ShotSpec } from "./shot";

const MONO = "'Geist Mono', monospace";

export const RECORDS: (ShotSpec & { film: string; year: number })[] = [
  { id: "01-varsham", film: "Varsham", year: 2004, word: "Varsham", wordY: 720, weather: "rain", rays: "rgba(255,206,140,0.9)", push: 1.06, pan: 30 },
];

// Bujji's archive marks over every record: corner brackets, the record number, the film and year, a scan line on entry
export const ArchiveHUD: React.FC<{ t: number; n: number; total: number; film: string; year: number }> = ({ t, n, total, film, year }) => {
  const k = ramp(t, [0, 0.35], [0, 1], ease.out);
  const scan = ramp(t, [0.05, 0.7], [0, 1], ease.inOut);
  const c = "rgba(255,248,236,0.9)";
  const corner = (x: number, y: number, rot: number) => (
    <div style={{ position: "absolute", left: x, top: y, width: 54, height: 54, borderLeft: `3px solid ${c}`, borderTop: `3px solid ${c}`, transform: `rotate(${rot}deg) scale(${1.3 - 0.3 * k})`, opacity: k }} />
  );
  const label: React.CSSProperties = { position: "absolute", fontFamily: MONO, fontSize: 26, letterSpacing: "0.08em", color: c, opacity: k, textShadow: "0 1px 10px rgba(0,0,0,0.5)" };
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {corner(60, 120, 0)}
      {corner(1080 - 60 - 54, 120, 90)}
      {corner(1080 - 60 - 54, 1920 - 120 - 54, 180)}
      {corner(60, 1920 - 120 - 54, 270)}
      <div style={{ ...label, left: 70, top: 196 }}>BU-JZ-1 · ARCHIVE</div>
      <div style={{ ...label, right: 70, top: 196, display: "flex", alignItems: "center", gap: 12 }}>
        <span style={{ width: 14, height: 14, borderRadius: 7, background: "#FF4A3D", opacity: Math.sin(t * 8) > 0 ? 1 : 0.25 }} />
        REC {String(n).padStart(2, "0")} / {String(total).padStart(2, "0")}
      </div>
      <div style={{ ...label, left: 70, bottom: 196 }}>{film.toUpperCase()}</div>
      <div style={{ ...label, right: 70, bottom: 196 }}>{year}</div>
      {/* the scan line that sweeps down as the record opens */}
      {scan < 1 ? <div style={{ position: "absolute", left: 0, right: 0, top: scan * 1920, height: 3, background: c, boxShadow: `0 0 24px ${c}`, opacity: 0.8 * (1 - scan) }} /> : null}
    </AbsoluteFill>
  );
};

// for now one record, so the 2.5D look can be judged before all eight are built
export const PRABHAS_TEST = { fps: 30, width: 1080, height: 1920, seconds: 5 };
export const PrabhasTest: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const r = RECORDS[0];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Shot spec={r} t={t} len={PRABHAS_TEST.seconds} />
      <Finish frame={frame} />
      <ArchiveHUD t={t} n={1} total={8} film={r.film} year={r.year} />
    </AbsoluteFill>
  );
};
