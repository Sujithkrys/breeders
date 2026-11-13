// Print each cut's start and mid time (s) of the Kaleshwaram film, from Film.tsx and the phrase timing in timing.ts.
// Usage: node kathavitu/scripts/kal-cuts.js [mid]   (with "mid": only the mid times, space-separated, for kal-stills.sh)
const fs = require('fs');
const src = fs.readFileSync('kathavitu/kaleshwaram/src/timing.ts', 'utf8');
const PH = eval(src.split('export const PH: string[] =')[1].split('];')[0] + ']');
const w = (s) => s.replace(/\*/g, '').split(/\s+/).filter((x) => x !== '—').length;
const EST = PH.map((s) => 0.37 * w(s) + (/[.?!;]$/.test(s) ? 0.42 : 0.18)); const START = []; { let t = 0.6; for (const d of EST) { START.push(t); t += d; } }
let ENDS = START.map((a, i) => a + EST[i]), FILM = Math.ceil(ENDS[ENDS.length - 1] + 2.2);
const gen = fs.existsSync('kathavitu/kaleshwaram/src/timing.gen.ts') ? fs.readFileSync('kathavitu/kaleshwaram/src/timing.gen.ts', 'utf8') : '';
const vt = gen.match(/VT: \[number, number\]\[\] = (\[.*\]);/);
if (vt && JSON.parse(vt[1]).length === PH.length) { const V = JSON.parse(vt[1]); V.forEach(([a, b], i) => { START[i] = a; ENDS[i] = b; }); FILM = +gen.match(/VO_FILM_SECONDS = (\d+)/)[1]; }
const p = (i, f = 0) => START[i] - 0.08 + f * (ENDS[i] - START[i]);
const film = fs.readFileSync('kathavitu/kaleshwaram/src/Film.tsx', 'utf8');
const ats = [...film.matchAll(/^  \{ at: (0|p\([^)]*\)),/gm)].map((m) => eval(m[1]));
const mids = ats.map((a, i) => (a + (i < ats.length - 1 ? ats[i + 1] : FILM)) / 2);
if (process.argv[2] === 'film') { console.log(FILM); process.exit(0); }
if (process.argv[2] === 'mid') console.log(mids.map((m) => m.toFixed(2)).join(' '));
else ats.forEach((a, i) => console.log(i + 1, a.toFixed(2), mids[i].toFixed(2), ((i < ats.length - 1 ? ats[i + 1] : FILM) - a).toFixed(2)));
