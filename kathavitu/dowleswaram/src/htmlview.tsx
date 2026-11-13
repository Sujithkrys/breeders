// A plain HTML page that plays the Dowleswaram film live from the code (no Remotion Studio): the film, the voice,
// subtitles, controls and a shot list to jump to. Built by kathavitu/scripts/dow-html.sh into D:/render/dow/pubslim/film.html.
import React, { useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Player, PlayerRef } from "@remotion/player";
import { CUTS, DOW_FILM_FRAMES, DowFilm } from "./Film";

const App: React.FC = () => {
  const ref = useRef<PlayerRef>(null);
  const [h] = useState(() => Math.min(window.innerHeight - 40, 900));
  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  return (
    <div style={{ display: "flex", gap: 24, padding: 20, background: "#0E1013", minHeight: "100vh", boxSizing: "border-box", fontFamily: "Inter, system-ui, sans-serif", color: "#E8E6E1" }}>
      <Player ref={ref} component={DowFilm} durationInFrames={DOW_FILM_FRAMES} fps={30} compositionWidth={1080} compositionHeight={1920}
        style={{ height: h, width: (h * 9) / 16, borderRadius: 12, overflow: "hidden", boxShadow: "0 10px 40px rgba(0,0,0,0.5)" }}
        controls clickToPlay doubleClickToFullscreen allowFullscreen showVolumeControls bufferStateDelayInMilliseconds={300} />
      <div style={{ overflowY: "auto", maxHeight: h, minWidth: 260 }}>
        <div style={{ fontWeight: 800, fontSize: 20, marginBottom: 6 }}>Dowleswaram - kathavitu</div>
        <div style={{ fontSize: 13, opacity: 0.6, marginBottom: 14 }}>Live from the code. Space = play/pause. Click a shot to jump.</div>
        {CUTS.map((c, i) => (
          <div key={i} onClick={() => { ref.current?.seekTo(Math.round(c.at * 30)); ref.current?.play(); }}
            style={{ cursor: "pointer", padding: "7px 10px", borderRadius: 8, marginBottom: 4, background: "#1A1D22", fontSize: 14, display: "flex", gap: 10 }}>
            <span style={{ color: "#FF7A1A", fontWeight: 700, width: 26 }}>{i + 1}</span>
            <span style={{ opacity: 0.6, width: 40 }}>{fmt(c.at)}</span>
            <span>{c.L.label ?? c.L.id}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
createRoot(document.getElementById("root")!).render(<App />);
