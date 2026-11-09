// Vizag Steel captions timed to the voice-over (phrase times in timing.ts). Each phrase is shown in short chunks like
// the reference reels; *word* marks the orange keyword. Same look as the Polavaram film.
import React from "react";
import { SENT } from "./timing";

// split a phrase into 2-4 word chunks, timed in proportion to their length; the keyword flag is worked out over the
// whole phrase first, so a keyword of several words stays orange when it runs across two chunks
type W = { w: string; key: boolean };
type Chunk = { a: number; b: number; words: W[] };
const CHUNKS: Chunk[] = SENT.flatMap(([a, b, text]) => {
  let on = false;
  const words: W[] = text.split(" ").map((raw) => {
    if (raw.startsWith("*")) on = true;
    const w = { w: raw.replace(/\*/g, ""), key: on };
    if (/\*[,.?]?$/.test(raw)) on = false;
    return w;
  });
  const groups: W[][] = [];
  let cur: W[] = [];
  for (const w of words) {
    cur.push(w);
    const len = cur.map((x) => x.w).join(" ").length;
    if (cur.length >= 4 || len >= 22 || /[,.?]$/.test(w.w)) { groups.push(cur); cur = []; }
  }
  if (cur.length) { if (cur.length === 1 && cur[0].w === "—" && groups.length) groups[groups.length - 1].push(cur[0]); else groups.push(cur); }
  const size = (g: W[]) => g.map((x) => x.w).join(" ").length, total = groups.reduce((n, g) => n + size(g), 0);
  let t = a;
  return groups.map((g) => { const d = ((b - a) * size(g)) / total, c = { a: t, b: t + d, words: g }; t += d; return c; });
});

// the caption at time s: white words, keywords orange; holds the last chunk briefly across short pauses
export const TimedCaption: React.FC<{ s: number }> = ({ s }) => {
  let c: Chunk | null = null;
  for (const k of CHUNKS) if (s >= k.a - 0.03 && s < k.b + 0.2) c = k;
  if (!c) return null;
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: 1180, textAlign: "center", fontFamily: "Inter, Geist, sans-serif", fontWeight: 700, fontSize: 68, lineHeight: 1.2, color: "#fff", textShadow: "0 2px 18px rgba(0,0,0,0.5), 0 1px 3px rgba(0,0,0,0.6)" }}>
      {c.words.map((w, i) => <span key={i} style={{ color: w.key ? "#FF7A1A" : "#fff" }}>{w.w}{i < c!.words.length - 1 ? " " : ""}</span>)}
    </div>
  );
};
