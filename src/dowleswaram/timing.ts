// Dowleswaram film timing: when each of the 17 script lines (script-v11-telugu.txt) starts and how long it runs, in
// seconds of the voice-over vo-v11-take1.mp3 (ElevenLabs "Bunty - Warm and Clear", 106.0 s). Measured from the
// pauses in the take (ffmpeg silencedetect -38 dB / 0.16 s), each boundary checked against the line's own pauses.
export const LINES: [number, number][] = [
  [0.05, 5.58], [6.2, 3.95], [10.86, 5.69], [17.18, 5.81], [23.52, 9.82], [33.87, 4.03], [38.42, 7.55], [46.49, 4.65], [51.69, 5.49],
  [57.71, 4.33], [62.6, 3.87], [66.97, 6.38], [73.89, 6.16], [80.6, 6.38], [87.51, 6.78], [94.84, 4.62], [99.96, 5.85],
];
export const TAIL = 2.6;                                        // the last image holds after the voice ends
export const FILM_SECONDS = LINES[16][0] + LINES[16][1] + TAIL;
export const VO_FILE: string | null = "dowleswaram/vo/vo-v11-take1.mp3";
