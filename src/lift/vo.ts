// The lift explainer's narration (public/lift/vo/vo.wav: ElevenLabs, Telugu script in public/lift/vo-script.txt) and
// its subtitles. Each script line has its [start, end] in the audio (from the pauses, public/lift/vo/lines.json), and
// the subtitle text in English letters with its key word marked by *stars*. Words inside a line are timed by length.
export const LINES: { at: [number, number]; sub: string }[] = [
  { at: [0.0, 3.41], sub: "Lift lo meeru unnappudu, *cable* tegipothe emavuthundhi?" },
  { at: [4.36, 7.28], sub: "Chaala mandi anukuntaru, lift *kindhaki* paduthundhi ani." },
  { at: [7.98, 11.51], sub: "Kaani nijaniki, lift lo *naalugu* safety layers untayi." },
  { at: [12.2, 15.01], sub: "Modhatidhi: lift *okka* cable meedha undadhu." },
  { at: [15.55, 22.24], sub: "3 nunchi 8 steel ropes untayi, anni kalisi lift *baruvu* kanna chaala retlu ekkuva mostayi." },
  { at: [22.82, 26.0], sub: "Rendodhi: paina machine room lo unna *governor*." },
  { at: [26.57, 29.37], sub: "Idhi lift *speed* ni eppudu choosthune untundhi." },
  { at: [29.88, 32.11], sub: "Lift speed limit kanna *ekkuva* aithe…" },
  { at: [32.51, 34.44], sub: "Governor thana rope ni *pattukuntundhi*." },
  { at: [34.88, 38.24], sub: "Aa jerk tho, cabin kinda unna *safety brakes* pani chesthayi." },
  { at: [38.73, 42.46], sub: "Ivi steel *rails* ni gattiga pattukuni, lift ni aapesthayi." },
  { at: [42.95, 48.26], sub: "Current poyina, ropes anni tegina, idhi *mechanical* ga pani chesthundhi." },
  { at: [48.76, 50.47], sub: "Moododhi: shaft kinda unna *buffers*." },
  { at: [50.93, 54.26], sub: "Lift ekkuva kindhaki vellina, ivi *smooth* ga aaputhayi." },
  { at: [54.7, 57.25], sub: "Naalugodhi: motor dhaggara unna *brake*." },
  { at: [57.69, 60.81], sub: "Current lekapothe, lift ekkadi kakkada *aagipothundhi*." },
  { at: [61.27, 63.96], sub: "Mari… lift *accidents* enduku jaruguthunnayi?" },
  { at: [64.52, 67.74], sub: "Endhukante, ee layers lo edho okati *missing*." },
  { at: [68.21, 70.87], sub: "Okati: sariga *maintenance* cheyyakapovadam." },
  { at: [71.33, 75.36], sub: "Rendu: license leni, safety gear leni *cheap* lifts." },
  { at: [75.74, 77.21], sub: "Moodu: *overload*." },
  { at: [77.62, 81.17], sub: "Naalugu: anni kanna dangerous, door *problems*." },
  { at: [81.61, 84.88], sub: "Cabin lekunda door open aithe, shaft lo *padipothaaru*." },
  { at: [85.3, 87.92], sub: "Inka, safety sensors ni *bypass* cheyyadam." },
  { at: [88.34, 89.72], sub: "Mari meeru *emi* cheyyali?" },
  { at: [90.21, 92.66], sub: "Lift lo *inspection* certificate unda choodandi." },
  { at: [93.07, 95.88], sub: "Board meedha unna limit kanna *overload* cheyyakandi." },
  { at: [96.26, 98.72], sub: "Door ni eppudu *force* ga open cheyyakandi." },
  { at: [99.1, 101.95], sub: "Fire time lo lift *vaadakandi*, stairs vaadandi." },
  { at: [102.35, 106.41], sub: "Lift lo stuck aithe, *alarm* nokki wait cheyyandi, bayataku ekkakandi." },
  { at: [106.81, 109.87], sub: "Correct ga maintain chesina lift, *chaala* safe." },
];
export const VO_END = 109.87;

// a subtitle "chunk" = the words that fit on one line; long lines are split into chunks, each with its own time span
export type Word = { w: string; key: boolean; at: number };
export type Chunk = { words: Word[]; from: number; to: number };
const MAX_CHARS = 34;
export const CHUNKS: Chunk[] = LINES.flatMap(({ at: [a, b], sub }) => {
  // words with key flags: *one* or *two words* mark the key
  const raw: { w: string; key: boolean }[] = [];
  let inKey = false;
  for (const tok of sub.split(" ")) {
    const opens = tok.startsWith("*");
    const closes = tok.replace(/[.,?!…]+$/, "").endsWith("*");
    if (opens) inKey = true;
    raw.push({ w: tok.replace(/\*/g, ""), key: inKey });
    if (closes) inKey = false;
  }
  // time each word by its share of the line's characters
  const total = raw.reduce((s, x) => s + x.w.length + 1, 0);
  let acc = 0;
  const words: Word[] = raw.map((x) => {
    const at = a + ((b - a) * acc) / total;
    acc += x.w.length + 1;
    return { ...x, at };
  });
  // split into one-line chunks, as even as possible
  const n = Math.ceil(total / MAX_CHARS);
  const per = total / n;
  const chunks: Word[][] = [[]];
  let used = 0;
  for (const w of words) {
    if (used + w.w.length > per * chunks.length && chunks[chunks.length - 1].length && chunks.length < n) chunks.push([]);
    chunks[chunks.length - 1].push(w);
    used += w.w.length + 1;
  }
  return chunks.map((c, i) => ({ words: c, from: c[0].at, to: i < chunks.length - 1 ? chunks[i + 1][0].at : b + 0.35 }));
});
