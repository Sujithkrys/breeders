// Cyclone Arnab narration (public/cyclone/vo/vo.wav: ElevenLabs Eleven v4, Bunty, take 1 of 2026-10-24) and its subtitles.
// Line times come from the pauses in the audio (public/cyclone/vo/lines.json); *word* marks the key word.
export const LINES: { at: [number, number]; sub: string }[] = [
  { at: [0, 3.16], sub: "Arnab thuphanu mana Andhra *theeram* vaipu doosukosthondhi." },
  { at: [3.8, 7.51], sub: "Asalu thuphanu ela *puduthundhi*? Mana oorlaku em jaragocchu?" },
  { at: [8.35, 12.17], sub: "October 23na Bangalakhathamlo *alpapeedanam* erpadindhi." },
  { at: [12.67, 16.8], sub: "26 naatiki adhi *thuphanuga* maari, mana theeram vaipu kadhuluthondhi." },
  { at: [17.29, 22.12], sub: "28na Machilipatnam, Visakhapatnam madhya theeram *daate* avakaasham undhi." },
  { at: [22.65, 29.49], sub: "Visakha nunchi Bapatla varaku *red alert*. Srikakulam, Vizianagaram, Alluri jillalaku orange alert." },
  { at: [30.31, 35.93], sub: "Thuphanu modhalayyedhi *vecchani* samudhramlo. Neeru 26 degreela kanna vediga undaali." },
  { at: [36.35, 39.52], sub: "Samudhrapu neeru aaviri ai, vedi gaali *paiki* lesthundhi." },
  { at: [39.92, 46.5], sub: "Kindha gaali thaggi alpapeedanam erpaduthundhi. Chuttu unna gaali aa *khaalini* nimpadaaniki doosukosthundhi." },
  { at: [46.91, 50.95], sub: "Bhoomi thiruguthundatam valla, aa gaali *gundranga* thiragadam modhalavuthundhi." },
  { at: [51.45, 57.43], sub: "Paiki vellina aaviri meghaaluga maari vedini vadhuluthundhi. Aa vede thuphanuki *indhanam*." },
  { at: [57.92, 61.17], sub: "Thirige meghaala madhyalo prashaanthamaina *kannu* erpaduthundhi." },
  { at: [61.59, 65.69], sub: "Kaani dhaani chuttu unde *godalone* athyantha balamaina gaalulu, kundapotha vaana." },
  { at: [65.99, 73.99], sub: "October, Novemberlo Bangalakhatham chaala *vecchaga* untundhi. Andhuke ee seasonlo thuphanulu ekkuva." },
  { at: [74.46, 82.56], sub: "Gaali vegam gantaku 62 kilometerlu daatithene *peru* pedathaaru. Arnab peru Bangladesh icchindhi — artham, samudhram." },
  { at: [83.2, 89.56], sub: "Theeram daatetappudu moodu pramaadhaalu: gaalulu, varshaalu, samudhram *uppongadam*." },
  { at: [90.07, 96.69], sub: "Konaseema, Kakinada, Anakapalli, Visakha, Alluri jillallo *athi bhaari* varshaalu pade avakaasham undhi." },
  { at: [97.11, 103.67], sub: "2014lo *Hudhud* Visakhanu thaakindhi. Gatha edaadhi Montha Narasapuram dhaggara theeram daatindhi." },
  { at: [104.15, 106.18], sub: "Mathsyakaarulu samudhramloki *vellodhu*." },
  { at: [106.58, 110.93], sub: "Phone *charge* chesukondi. Thaaguneeru, torch, mandhulu dhaggara pettukondi." },
  { at: [111.34, 114.63], sub: "Chetlu, hoardinglu, current sthambhaala dhaggara *nilabadodhu*." },
  { at: [115.04, 120.76], sub: "Vaathaavarana shaakha, APSDMA hecchharikalu follow avvandi. *Jaagratthaga* undandi." },
];
export const VO_END = 120.76;

export type Word = { w: string; key: boolean; at: number };
export type Chunk = { words: Word[]; from: number; to: number };
const MAX_CHARS = 34;
export const CHUNKS: Chunk[] = LINES.flatMap(({ at: [a, b], sub }) => {
  const raw: { w: string; key: boolean }[] = [];
  let inKey = false;
  for (const tok of sub.split(" ")) {
    const opens = tok.startsWith("*"), closes = tok.replace(/[.,?!…:—]+$/, "").endsWith("*");
    if (opens) inKey = true;
    raw.push({ w: tok.replace(/\*/g, ""), key: inKey });
    if (closes) inKey = false;
  }
  const total = raw.reduce((s, x) => s + x.w.length + 1, 0);
  let acc = 0;
  const words: Word[] = raw.map((x) => { const at = a + ((b - a) * acc) / total; acc += x.w.length + 1; return { ...x, at }; });
  const n = Math.ceil(total / MAX_CHARS), per = total / n, chunks: Word[][] = [[]];
  let used = 0;
  for (const w of words) { if (used + w.w.length > per * chunks.length && chunks[chunks.length - 1].length && chunks.length < n) chunks.push([]); chunks[chunks.length - 1].push(w); used += w.w.length + 1; }
  return chunks.map((c, i) => ({ words: c, from: c[0].at, to: i < chunks.length - 1 ? chunks[i + 1][0].at : b + 0.35 }));
});
