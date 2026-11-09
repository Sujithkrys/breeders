// Hero frame layout (metres): x along the anicut (the near bank at +x, the anicut runs away toward -x), z downstream
// (+z = downstream, the anicut's upstream face at z = 0), y up from the river bed below the anicut.
// The anicut section follows "Sections of Godavery Annicut as completed" (Madras Engineers Prof. Papers III p.186,
// facsimile in Walch 1896 Vol. I; ref 01): a flat crest 19 ft broad about 12 ft above the bed, then a long concave
// masonry slope ~28 ft to the toe (~6.5 ft lower), a well line under the toe, rough-stone apron below.
// Cast-iron grooved posts every 8 ft along the upstream edge of the crest (Walch; photo ref 04).
// Water ~1 ft 6 in over the crest (Walch's caption to the Maddur photo, ref 06).
const FT = 0.3048;
export const CREST_Y = 12 * FT;               // 3.66
export const CREST_W = 19 * FT;               // 5.79 (crest z 0..CREST_W)
export const SLOPE_L = 28 * FT;               // 8.53
export const DROP = 6.5 * FT;                 // crest to toe (measured off the drawing)
export const TOE_Y = CREST_Y - DROP;          // 1.68
export const CREST_END = CREST_W;
export const TOE_Z = CREST_W + SLOPE_L;       // 14.3
export const APRON_L = 9;                     // rough-stone apron beyond the toe (20-76 ft in the four sections)
export const POND = CREST_Y + 1.5 * FT;       // 4.12
export const TAIL = 1.3;                      // the river below the anicut (over the rough-stone apron)
export const POST_STEP = 8 * FT;              // 2.44

// the concave downstream slope: rounded at the crest edge, steep at first, flattening toward the toe
const SLOPE_K: [number, number][] = [[0, 0], [0.05, 0.02], [0.12, 0.1], [0.25, 0.3], [0.42, 0.55], [0.62, 0.76], [0.82, 0.92], [1, 1]];
export function slopeY(z: number) {
  const u = Math.min(1, Math.max(0, (z - CREST_END) / SLOPE_L));
  let i = 0; while (i < SLOPE_K.length - 2 && SLOPE_K[i + 1][0] < u) i++;
  const [u0, f0] = SLOPE_K[i], [u1, f1] = SLOPE_K[i + 1], k = (u - u0) / (u1 - u0), s = k * k * (3 - 2 * k) * 0.35 + k * 0.65;
  return CREST_Y - DROP * (f0 + (f1 - f0) * s);
}
// top surface of the masonry in (z, y), upstream face to the toe wall
export const PROF: [number, number][] = [[0, CREST_Y], [CREST_END, CREST_Y], ...Array.from({ length: 24 }, (_, i) => { const z = CREST_END + ((i + 1) / 24) * SLOPE_L; return [z, slopeY(z)] as [number, number]; }), [TOE_Z + 0.45, TOE_Y - 0.08]];

// the anicut in code from x = 0 to FAR_X (fading into haze)
export const FAR_X = -1650;
export const NEAR_X = -260;                   // detailed stretch (posts, rough-stone apron, live water) from 0 to here

// the under-sluice block (Meshy, 5 round-arched vents ~6 ft wide, cutwater piers) between the anicut and the near bank
export const US_L = 14, US_X0 = 1.2, US_X1 = US_X0 + US_L, US_K = US_L / 0.946;
export const US_H = 0.394 * US_K;             // ~5.8 m
export const US_D = 0.266 * US_K;             // ~3.9 m deep (z)
export const VENT_X = [-0.333, -0.167, 0, 0.167, 0.333].map((x) => (US_X0 + US_X1) / 2 + x * US_K);
export const VENT_SILL = 0.04 * US_K, VENT_W = 1.83;
export const BANK_X = US_X1 + 2.2;            // training wall's outer face; the near bank beyond
export const BANK_Y = 4.9;
// the near bank's downstream edge: from the end of the training wall it runs away toward +x, a little downstream
export const bankEdge = (x: number) => 8 + Math.max(0, x - BANK_X) * 0.6;
export function bankY(x: number, z: number) {
  const d = bankEdge(x) - z;   // > 0 on the bank
  if (d > 2.6) return BANK_Y;
  if (d < -3.2) return TAIL - 1.6;
  const k = (d + 3.2) / 5.8, s = k * k * (3 - 2 * k);
  return TAIL - 1.6 + (BANK_Y - TAIL + 1.6) * s;
}
