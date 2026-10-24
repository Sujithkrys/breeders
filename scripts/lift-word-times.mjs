// Word timings for the lift narration (handdrawn/lift/vo.wav) → handdrawn/lift/words.json.
// The line spans come from the pauses (public/lift/vo/lines.json). Inside a line, words are placed by their syllable
// count, then each boundary is snapped to the nearest dip in the loudness, so actions can land on the spoken word.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SPANS = JSON.parse(readFileSync(join(ROOT, "public/lift/vo/lines.json"), "utf8"));
// the subtitle lines of the film (same text as src/lift/vo.ts, key words in *stars*)
const SUBS = [
  "Lift lo meeru unnappudu, *cable* tegipothe emavuthundhi?", "Chaala mandi anukuntaru, lift *kindhaki* paduthundhi ani.",
  "Kaani nijaniki, lift lo *naalugu* safety layers untayi.", "Modhatidhi: lift *okka* cable meedha undadhu.",
  "3 nunchi 8 steel ropes untayi, anni kalisi lift *baruvu* kanna chaala retlu ekkuva mostayi.", "Rendodhi: paina machine room lo unna *governor*.",
  "Idhi lift *speed* ni eppudu choosthune untundhi.", "Lift speed limit kanna *ekkuva* aithe…",
  "Governor thana rope ni *pattukuntundhi*.", "Aa jerk tho, cabin kinda unna *safety brakes* pani chesthayi.",
  "Ivi steel *rails* ni gattiga pattukuni, lift ni aapesthayi.", "Current poyina, ropes anni tegina, idhi *mechanical* ga pani chesthundhi.",
  "Moododhi: shaft kinda unna *buffers*.", "Lift ekkuva kindhaki vellina, ivi *smooth* ga aaputhayi.",
  "Naalugodhi: motor dhaggara unna *brake*.", "Current lekapothe, lift ekkadi kakkada *aagipothundhi*.",
  "Mari… lift *accidents* enduku jaruguthunnayi?", "Endhukante, ee layers lo edho okati *missing*.",
  "Okati: sariga *maintenance* cheyyakapovadam.", "Rendu: license leni, safety gear leni *cheap* lifts.",
  "Moodu: *overload*.", "Naalugu: anni kanna dangerous, door *problems*.",
  "Cabin lekunda door open aithe, shaft lo *padipothaaru*.", "Inka, safety sensors ni *bypass* cheyyadam.",
  "Mari meeru *emi* cheyyali?", "Lift lo *inspection* certificate unda choodandi.",
  "Board meedha unna limit kanna *overload* cheyyakandi.", "Door ni eppudu *force* ga open cheyyakandi.",
  "Fire time lo lift *vaadakandi*, stairs vaadandi.", "Lift lo stuck aithe, *alarm* nokki wait cheyyandi, bayataku ekkakandi.",
  "Correct ga maintain chesina lift, *chaala* safe.",
];

// ---------- read the WAV (PCM 16-bit; skip LIST and other chunks) ----------
const buf = readFileSync(join(ROOT, "handdrawn/lift/vo.wav"));
let p = 12, fmt = null, data = null;
while (p + 8 <= buf.length) {
  const id = buf.toString("ascii", p, p + 4), size = buf.readUInt32LE(p + 4);
  if (id === "fmt ") fmt = { ch: buf.readUInt16LE(p + 10), sr: buf.readUInt32LE(p + 12), bits: buf.readUInt16LE(p + 22) };
  if (id === "data") { data = { at: p + 8, size: Math.min(size, buf.length - p - 8) }; break; }
  p += 8 + size + (size & 1);
}
if (!fmt || !data || fmt.bits !== 16) throw new Error("expected 16-bit PCM WAV");
const n = Math.floor(data.size / (2 * fmt.ch));
const mono = new Float32Array(n);
for (let i = 0; i < n; i++) {
  let s = 0;
  for (let c = 0; c < fmt.ch; c++) s += buf.readInt16LE(data.at + (i * fmt.ch + c) * 2);
  mono[i] = s / fmt.ch / 32768;
}

// ---------- loudness envelope: 10 ms hop, 25 ms window, smoothed, in dB ----------
const HOP = 0.01, hop = Math.round(fmt.sr * HOP), win = Math.round(fmt.sr * 0.025);
const F = Math.floor(n / hop), env = new Float32Array(F);
for (let f = 0; f < F; f++) {
  let s = 0; const a = f * hop;
  for (let i = a; i < Math.min(n, a + win); i++) s += mono[i] * mono[i];
  env[f] = Math.sqrt(s / win);
}
const db = new Float32Array(F);
for (let f = 0; f < F; f++) {
  let s = 0, k = 0;
  for (let j = f - 2; j <= f + 2; j++) if (j >= 0 && j < F) { s += env[j]; k++; }
  db[f] = 20 * Math.log10(s / k + 1e-5);
}

// ---------- syllables: vowel groups in the transliteration; digits are spoken in Telugu ----------
const SPOKEN = { "3": "moodu", "8": "enimidi" };
const syll = (w) => Math.max(1, ((SPOKEN[w] ?? w).toLowerCase().match(/[aeiou]+/g) || []).length);

// ---------- speech chunks: stretches of sound between pauses of at least 70 ms ----------
const SILENT = -42;
function chunks(a, b) {
  const out = []; let s = null, quiet = 0;
  for (let f = Math.floor(a / HOP); f <= Math.ceil(b / HOP); f++) {
    const loud = db[f] > SILENT;
    if (loud) { if (s === null) s = f; quiet = 0; }
    else if (s !== null && ++quiet >= 7) { out.push([s * HOP, (f - quiet + 1) * HOP]); s = null; quiet = 0; }
  }
  if (s !== null) out.push([s * HOP, Math.min(b, (Math.ceil(b / HOP) - quiet) * HOP)]);
  return out.filter(([x, y]) => y - x > 0.04);
}

// ---------- place words inside one stretch of speech: syllable shares, snapped to loudness dips ----------
function place(a, b, syl) {
  const total = syl.reduce((s, x) => s + x, 0);
  // expected boundaries (between words) by syllable share
  const exp = []; let acc = 0;
  for (let i = 0; i < syl.length - 1; i++) { acc += syl[i]; exp.push(a + ((b - a) * acc) / total); }
  // candidate dips: local minima of the envelope inside the line, scored by how deep they are
  const f0 = Math.ceil(a / HOP) + 4, f1 = Math.floor(b / HOP) - 4, cand = [];
  for (let f = f0; f <= f1; f++) {
    if (!(db[f] <= db[f - 1] && db[f] <= db[f + 1])) continue;
    let L = -Infinity, R = -Infinity;
    for (let j = Math.max(f0 - 4, f - 15); j < f; j++) L = Math.max(L, db[j]);
    for (let j = f + 1; j <= Math.min(f1 + 4, f + 15); j++) R = Math.max(R, db[j]);
    const depth = Math.min(L, R) - db[f];
    if (depth > 1.5) cand.push({ t: f * HOP, depth: Math.min(depth, 18) });
  }
  // dynamic programme: pick one candidate per boundary (or the expected time itself), in order, at least 90 ms apart
  const K = exp.length, SIG = Math.max(0.12, ((b - a) / total) * 0.9);
  const opts = exp.map((e) => [...cand.filter((c) => Math.abs(c.t - e) < 3 * SIG), { t: e, depth: 0 }]);
  // a dip pulls a boundary only a little way: double consonants (the "kk" in okka) make dips inside words too
  const cost = (k, c) => -0.8 * Math.min(c.depth, 10) + 10 * ((c.t - exp[k]) / SIG) ** 2;
  const best = opts.map((o) => o.map(() => ({ v: Infinity, from: -1 })));
  for (let k = 0; k < K; k++) opts[k].forEach((c, j) => {
    if (k === 0) { best[0][j] = { v: cost(0, c), from: -1 }; return; }
    opts[k - 1].forEach((pc, i) => {
      if (c.t - pc.t < 0.09) return;
      const v = best[k - 1][i].v + cost(k, c);
      if (v < best[k][j].v) best[k][j] = { v, from: i };
    });
  });
  const cuts = [];
  if (K) {
    let j = best[K - 1].reduce((m, x, i, arr) => (x.v < arr[m].v ? i : m), 0);
    for (let k = K - 1; k >= 0; k--) { cuts[k] = opts[k][j].t; j = best[k][j].from; }
  }
  return [a, ...cuts];
}

// ---------- align one line: share the words out over the speech chunks, then place them inside each ----------
function align([a, b], sub) {
  const toks = sub.split(" ");
  const words = toks.map((w) => w.replace(/\*/g, "").replace(/[.,?!:…]+$/, ""));
  const pause = toks.map((w) => /[,:…?.]$/.test(w.replace(/\*/g, "")));   // punctuation: a pause is likely after it
  const key = toks.map((w) => w.includes("*"));
  const syl = words.map(syll), C = chunks(a, b), m = C.length, nW = words.length;
  const speech = C.reduce((s, [x, y]) => s + y - x, 0), rate = speech / syl.reduce((s, x) => s + x, 0);
  // DP over (words used, chunks used): a group of consecutive words takes a run of consecutive chunks
  const best = [...Array(nW + 1)].map(() => Array(m + 1).fill(null));
  best[0][0] = { v: 0 };
  for (let i = 0; i < nW; i++) for (let j = 0; j < m; j++) {
    if (!best[i][j]) continue;
    for (let i2 = i + 1; i2 <= nW; i2++) for (let j2 = j + 1; j2 <= m; j2++) {
      const dur = C[j2 - 1][1] - C[j][0], gaps = dur - C.slice(j, j2).reduce((s, [x, y]) => s + y - x, 0);
      const want = syl.slice(i, i2).reduce((s, x) => s + x, 0) * rate;
      let v = best[i][j].v + 3 * Math.log((dur - gaps) / want) ** 2 + 6 * gaps;   // a pause inside a group is costly
      if (j2 < m) v += pause[i2 - 1] ? -0.6 : 0.4;                                   // groups like to end on punctuation
      if (!best[i2][j2] || v < best[i2][j2].v) best[i2][j2] = { v, i, j };
    }
  }
  if (!best[nW][m]) return words.map((w, i) => ({ w, at: a, end: b, key: key[i] }));
  const groups = [];
  for (let i = nW, j = m; i > 0;) { const s = best[i][j]; groups.unshift([s.i, i, s.j, j]); i = s.i; j = s.j; }
  const at = [], end = [];
  for (const [i0, i1, j0, j1] of groups) {
    const s = C[j0][0], e = C[j1 - 1][1], st = place(s, e, syl.slice(i0, i1));
    st.forEach((t, k) => { at[i0 + k] = t; end[i0 + k] = k + 1 < st.length ? st[k + 1] : e; });
  }
  return words.map((w, i) => ({ w, at: +at[i].toFixed(3), end: +end[i].toFixed(3), key: key[i] }));
}

const out = SPANS.map((span, i) => ({ at: span, words: align(span, SUBS[i]) }));
const file = join(ROOT, "handdrawn/lift/words.json");
writeFileSync(file, JSON.stringify(out));
// also an envelope dump for the debug view (every 10 ms, rounded)
writeFileSync(join(ROOT, "handdrawn/lift/env.json"), JSON.stringify({ hop: HOP, db: Array.from(db, (v) => Math.round(v * 10) / 10) }));
for (const l of out) console.log(l.words.map((w) => `${w.w}@${w.at.toFixed(2)}`).join(" "));
console.log(`wrote ${file}`);
