// Polavaram captions timed to the voiceover (vo115.mp3, the 1.15x take). Sentence times were measured with whisper
// (word timestamps, read in Hindi mode, which handles this Telugu VO; segment ends snapped to the pauses). Each
// sentence is shown in short chunks like the reference reels; *word* marks the orange keyword.
import React from "react";

// [start, end, Tenglish sentence] in seconds of vo115.mp3
export const SENT: [number, number, string][] = [
  [0.0, 4.86, "*Polavaram* dam ni, intha pedda Godavari meedha ela *kadutunnaro*, eppudaina aalochinchaaraa?"],
  [5.2, 6.12, "Ippudu *telusukundhaam*."],
  [6.12, 9.04, "Paaruthunna neellalo dam kattadam *saadhyam kaadhu*."],
  [9.04, 12.04, "Andhuke mundhuga, *nadhine* pakkaki thippaali."],
  [12.04, 16.18, "Dhaani kosam, nadhi pakkana *podi nela* meedha, *48 gates* tho"],
  [16.18, 18.24, "oka pedda *concrete* nirmaanam kattaaru."],
  [18.24, 20.16, "Dheenne *spillway* antaaru."],
  [20.16, 23.66, "Aa tharvaatha nadhiki *addanga*, paina okati, kindha okati,"],
  [23.66, 25.3, "rendu *cofferdams* vesaaru."],
  [25.3, 28.94, "Dhaantho Godavari thana daari vadhili, *spillway* lonchi vellindhi."],
  [28.94, 31.16, "Madhyalo nadhi nela *bayatapadindhi*."],
  [31.16, 33.76, "Kaani aa nela kindha *gatti raayi* ledhu."],
  [33.76, 36.02, "Chaala lothu varaku *isuke* undhi."],
  [36.02, 40.24, "Ikkada dam kadithe, paina neellu aagina, kindha isuka lonchi *leak* avuthaayi."],
  [40.24, 43.1, "Andhuke nela lopale oka *goda* kattaaru."],
  [43.1, 46.78, "*Trench cutter* ane machine, raayi varaku sannani gunta thavvuthundhi."],
  [46.78, 50.46, "Adhi koolipokunda *buradha* tho nimpi, tharvaatha *concrete* posthaaru."],
  [50.46, 52.88, "Ee godane *diaphragm wall* antaaru."],
  [52.88, 58.04, "Kaani *2020* varadallo, pai cofferdam kottukupoyi, paatha goda *dhebbathindhi*."],
  [58.04, 60.44, "Andhuke *kotha* godanu malli kattaalsi vachindhi."],
  [60.44, 63.04, "Ippudu aa goda meedha, *asalu dam* kadutunnaru."],
  [63.04, 65.6, "Madhyalo *matti* neellani aaputhundhi."],
  [65.6, 68.22, "Dhaani chuttu *isuka*, bayata pedda *raallu*."],
  [68.22, 70.54, "*Trucks* posthaayi, *rollers* thokkuthaayi."],
  [70.54, 71.62, "Pora meedha *pora*."],
  [71.62, 73.38, "Mari pedda *varada* vasthe?"],
  [73.38, 76.52, "*Hydraulic cylinders* gates ni paiki laaguthaayi."],
  [76.52, 80.1, "Varada neellu, dam ni *thaakakunda*, spillway lonchi bayataki vellipothaayi."],
  [80.36, 85.88, "Aagina neellu, kudi kaaluvalo *Vijayawada* vaipu, edama kaaluvalo *Visakhapatnam* vaipu velthaayi."],
  [85.88, 87.2, "Ikkade *current* kudaa thayaaravuthundhi."],
  [87.2, 89.82, "Ippatiki *90 shaatham* pani poorthayindhi."],
  [89.82, 92.78, "*2027* lo dam poorthavvaalani target."],
  [92.78, 96.86, "Ilaanti vishayaalani simple ga thelusukovadaaniki, *kathavitu* ni follow avvandi."],
];

// split a sentence into 2-4 word chunks, timed in proportion to their length
type Chunk = { a: number; b: number; words: string[] };
const CHUNKS: Chunk[] = SENT.flatMap(([a, b, text]) => {
  const words = text.split(" "), groups: string[][] = [];
  let cur: string[] = [];
  for (const w of words) {
    cur.push(w);
    const len = cur.join(" ").replace(/\*/g, "").length;
    if (cur.length >= 4 || len >= 22 || /[,.?]$/.test(w)) { groups.push(cur); cur = []; }
  }
  if (cur.length) groups.push(cur);
  const total = groups.reduce((s, g) => s + g.join(" ").length, 0);
  let t = a;
  return groups.map((g) => { const d = ((b - a) * g.join(" ").length) / total, c = { a: t, b: t + d, words: g }; t += d; return c; });
});

// the caption at time s: white words, *keyword* orange; holds the last chunk briefly across short pauses
export const TimedCaption: React.FC<{ s: number }> = ({ s }) => {
  let c: Chunk | null = null;
  for (const k of CHUNKS) if (s >= k.a - 0.03 && s < k.b + 0.25) c = k;
  if (!c) return null;
  let on = false;
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: 1180, textAlign: "center", fontFamily: "Inter, Geist, sans-serif", fontWeight: 700, fontSize: 68, lineHeight: 1.2, color: "#fff", textShadow: "0 2px 18px rgba(0,0,0,0.5), 0 1px 3px rgba(0,0,0,0.6)" }}>
      {c.words.map((w, i) => {
        const startsKey = w.startsWith("*"), endsKey = w.replace(/[,.?]$/, "").endsWith("*");
        if (startsKey) on = true;
        const span = <span key={i} style={{ color: on ? "#FF7A1A" : "#fff" }}>{w.replace(/\*/g, "")}{i < c!.words.length - 1 ? " " : ""}</span>;
        if (endsKey) on = false;
        return span;
      })}
    </div>
  );
};
