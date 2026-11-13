// Mix the Kaleshwaram soundtrack with ffmpeg from kathavitu/kaleshwaram/src/Film.tsx (the FX list, MUSIC_VOL) and the phrase
// timing (timing.gen.ts from kathavitu/scripts/kal-vo.py), so the mix always matches the cut: the paced voice from 0.6 s, the
// quiet music bed, and each effect at its phrase. Writes D:/render/kal/mix.m4a.  Usage: node kathavitu/scripts/kal-audio.js
const fs = require('fs'), { execFileSync } = require('child_process');
const src = fs.readFileSync('kathavitu/kaleshwaram/src/timing.ts', 'utf8');
const PH = eval(src.split('export const PH: string[] =')[1].split('];')[0] + ']');
const gen = fs.readFileSync(process.env.GEN || 'kathavitu/kaleshwaram/src/timing.gen.ts', 'utf8');
const VT = JSON.parse(gen.match(/VT: \[number, number\]\[\] = (\[.*\]);/)[1]), FILM = +gen.match(/VO_FILM_SECONDS = (\d+)/)[1];
if (VT.length !== PH.length) throw new Error('timing.gen.ts does not match the script');
const p = (i, f = 0) => VT[i][0] - 0.08 + f * (VT[i][1] - VT[i][0]);
const film = fs.readFileSync('kathavitu/kaleshwaram/src/Film.tsx', 'utf8');
const MV = +film.match(/export const MUSIC_VOL = ([\d.]+)/)[1];
const block = film.slice(film.indexOf('export const FX'), film.indexOf('export const MUSIC_VOL'));
const fx = [...block.matchAll(/\["([\w.]+)", ([^,\]]+(?:\([^)]*\))?[^,\]]*), ([\d.]+), ([\d.]+)\]/g)].map((m) => [m[1], Math.max(0, eval(m[2])), +m[3], +m[4]]);
const P = 'D:/Breeders/public';
const VD = +(process.env.VODELAY ?? 600);
const inputs = ['-i', process.env.VOFILE || `${P}/kaleshwaram/vo/vo.mp3`, '-i', `${P}/steel/sfx/music.mp3`];
const chains = [VD ? `[0]adelay=${VD}|${VD},volume=1[vo]` : '[0]volume=1[vo]', `[1]atrim=0:${FILM},volume=${MV},afade=t=in:d=1,afade=t=out:st=${(FILM - 1.6).toFixed(2)}:d=1.5[mu]`];
const labels = ['[vo]', '[mu]'];
fx.forEach(([f, at, dur, vol], k) => {
  const ms = Math.round(at * 1000); inputs.push('-i', `${P}/steel/sfx/${f}`);
  chains.push(`[${k + 2}]atrim=0:${dur},afade=t=in:d=0.06,afade=t=out:st=${Math.max(0.05, dur - 0.35).toFixed(2)}:d=0.35,volume=${vol},adelay=${ms}|${ms}[a${k}]`); labels.push(`[a${k}]`);
});
const graph = chains.join(';') + ';' + labels.join('') + `amix=inputs=${labels.length}:normalize=0:duration=longest,atrim=0:${FILM},alimiter=limit=0.95[out]`;
fs.mkdirSync('D:/render/kal', { recursive: true });
fs.writeFileSync('D:/render/kal/mix-graph.txt', graph);
execFileSync('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex_script', 'D:/render/kal/mix-graph.txt', '-map', '[out]', '-c:a', 'aac', '-b:a', '192k', 'D:/render/kal/mix.m4a'], { stdio: 'inherit' });
console.log('mixed', fx.length, 'effects,', FILM, 's');
