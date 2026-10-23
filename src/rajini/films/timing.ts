// Shared timing for RajiniFilms and scripts/compose-rajini-films.mjs (which mirrors these numbers): Hukum at 136.02 BPM,
// cut in reel bars. See the remix script's header for what the music does in each bar.
export const BPM = 136.02;
export const BEAT = 60 / BPM;
export const BAR = BEAT * 4;
export const rb = (bar: number, beat = 0) => bar * BAR + beat * BEAT;
export const END = rb(13);
