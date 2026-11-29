// UPSC Unique Ranger: an archival portrait print (photo + name + role) laid over a shot.
// Photos are real, sourced portraits (public/people/CREDITS.md); with no verified photo the card shows initials
// and says so, never a stand-in face.
import React from "react";
import { Img, staticFile } from "remotion";
import { ACCENT, MONO, SANS } from "./ui";
import { clamp01, easeOut, lerp } from "./motion";

export type PortraitProps = {
  photo?: string; // file in public/people, or none
  name: string; role?: string;
  x: number; y: number; w: number; rot?: number;
  appear: number; // 0 → 1 entry
  hi?: number; // 0 → 1 sky-blue highlight (the person being named)
  dim?: number; // 0 → 1 fade back
  zoom?: number; // 0 → 1 slow push inside the print
};

const initials = (n: string) => n.split(/[\s.]+/).filter((p) => p.length > 1).slice(0, 2).map((p) => p[0]).join("");

export const Portrait: React.FC<PortraitProps> = ({ photo, name, role, x, y, w, rot = 0, appear, hi = 0, dim = 0, zoom = 0 }) => {
  const a = easeOut(appear), h = clamp01(hi);
  const ph = Math.round(w * 1.25), pad = Math.round(w * 0.05);
  return (
    <div style={{
      position: "absolute", left: x, top: y, width: w + pad * 2, padding: pad, paddingBottom: pad * 0.6, background: "#F3EEE4", borderRadius: 4,
      opacity: a * (1 - 0.5 * clamp01(dim)),
      transform: `translateY(${lerp(40, 0, a)}px) rotate(${rot}deg) scale(${lerp(0.9, 1, a) * (1 + 0.07 * h)})`,
      boxShadow: `0 18px 40px rgba(0,0,0,0.55), 0 0 0 ${lerp(0, 5, h)}px ${ACCENT}, 0 0 ${lerp(0, 40, h)}px rgba(92,200,255,${0.6 * h})`,
    }}>
      <div style={{ width: w, height: ph, overflow: "hidden", background: "#2A2C30", position: "relative" }}>
        {photo ? (
          <Img src={staticFile(`people/${photo}`)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.08 - 0.08 * clamp01(zoom)})`, filter: "grayscale(1) sepia(0.18) contrast(1.06)" }} />
        ) : (
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "linear-gradient(#3A3D44, #24262B)" }}>
            <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: w * 0.3, color: "rgba(255,255,255,0.75)" }}>{initials(name)}</div>
            <div style={{ fontFamily: MONO, fontSize: Math.max(12, w * 0.06), color: "rgba(255,255,255,0.5)", marginTop: 8, letterSpacing: "0.05em" }}>NO VERIFIED PHOTO</div>
          </div>
        )}
      </div>
      <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: Math.round(w * 0.095), lineHeight: 1.15, color: h > 0.5 ? "#0B6FA4" : "#1C1D20", marginTop: pad * 0.9, minHeight: Math.round(w * 0.22) }}>{name}</div>
      {role ? <div style={{ fontFamily: SANS, fontWeight: 400, fontSize: Math.round(w * 0.072), lineHeight: 1.2, color: "#5A5A5A", marginTop: 4 }}>{role}</div> : null}
    </div>
  );
};

/** Photo credits line (CC BY-SA portraits must be credited). */
export const PhotoCredit: React.FC<{ text: string; opacity?: number }> = ({ text, opacity = 1 }) => (
  <div style={{ position: "absolute", left: 60, right: 60, top: 1830, textAlign: "center", fontFamily: SANS, fontSize: 17, color: "rgba(255,255,255,0.6)", opacity }}>{text}</div>
);
