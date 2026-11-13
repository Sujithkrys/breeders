// Kaleshwaram film timing: the script v7 phrases (Tenglish captions; *word* = orange keyword) and when each starts.
// Until the voice-over is recorded the times are estimated from the words (EST below); kathavitu/scripts/kal-vo.py will write
// timing.gen.ts with the measured times, and the film then follows the voice.
export const PH: string[] = [
  // 1 - the hook
  "Dhaadhapu *lakshannara kotla* project.",
  "Praarambhinchina *naalugunnara ella* lopale,",
  "modati barrage *pillars* bhoomi loki *dhigipoyaayi*.",
  // 2
  "Idhe *Kaleshwaram*.",
  "CAG anchanaa prakaaram dheeni kharchu *lakshannara kotlu* daatuthundhi.",
  "Prapanchamlo *athi pedda* multi-stage lift irrigation project ani",
  "prabhutvam, kattina company *prachaaram* chesaayi.",
  "Asalu ee project *enduku* kattaaru?",
  // 3
  "Medigadda barrage Godavari ni samudra mattaniki *100 metres* ettulo nilipelaa kattaaru.",
  "Kaani neellu cheraalsina athi ettaina reservoir —",
  "*618 metres* ettulo undhi.",
  "Madhyalo *200 kilometres* ki paiga dhooram.",
  // 4
  "Ante nadhi neellani *500 metres* ki paiga ekkinchaali.",
  "Andhuke nadhini *mettla daari* ga maarchaaru.",
  "Modati mettu — *Medigadda barrage*.",
  "Gates moosi, nadhini aapi, neellani *nilava* chesaaru.",
  // 5
  "Akkadi nunchi *pumps* neellani paiki thodi,",
  "paina unna barrage loki posaayi.",
  "Medigadda nunchi *Annaram*,",
  "Annaram nunchi *Sundilla* — moodu barrages.",
  // 6
  "Tharvaatha Yellampalli dhaati,",
  "bhoomi kindha *jantha tunnels* lo —",
  "*cheekati lo* nadhi prayaanam.",
  // 7
  "Aa tunnels chivara, bhoomi lopala oka *bhaari guha*.",
  "Andhulo *'Bahubali'* ani piliche *edu pumps*.",
  "Okka pump ki, *lakshala illaku* saripoye current kaavaali.",
  // 8
  "Chivaraki *2020 May* lo,",
  "618 metres ettulo unna *Kondapochamma Sagar* ki",
  "Godavari neellu *cheraayi*!",
  // 9
  "Kaani ee prayaanam chaala *kharidhu*.",
  "Project ni poorthi sthaayilo nadipisthe,",
  "current bill ye samvatsaraniki *10 vela kotla* paine —",
  "idhi *CAG anchanaa*.",
  // 10
  "Inka *2023 October 21* saayantram,",
  "oka *pedda shabdham*.",
  "Medigadda barrage 7va block lo 20va pillar",
  "*1.25 metres* dhaaka bhoomi loki dhigipoyindhi.",
  "Chuttu unna chaala pillars ki *pagullu* vacchaayi.",
  // 11
  "*Enduku?*",
  "Barrage *isuka nela* meedha undhi.",
  "Kindha nunchi neellu oorukuntu aa *isukani* thosukupoyaayi.",
  "Foundation kindha *khaali* erpadindhi.",
  // 12
  "Dam Safety Authority theerpu —",
  "planning, design, quality, nirvahana lo *lopaalu*.",
  "Moodu barrages ki *repairs* thappanisari.",
  "Debbathinna block ni jaagratthaga *theeseyyaali*,",
  "leda *sthiraparachaali* ani cheppindhi.",
  // 13
  "Ippatiki moodu barrages *gates theriche* unnaayi;",
  "Medigadda nunchi *pumping aagipoyindhi*.",
  "2026 November lo prabhutvam",
  "dhaadhapu *4,193 kotla* repairs ki aamodham thelipindhi;",
  "panulu *December* lo modalavvaali.",
  // 14
  "Ante —",
  "Godavari ni *500 metres* ki paiga ekkinchina project,",
  "*modati mettu* dhaggare debba thinnadhi.",
  "Lakshannara kotla project *malli nilabaduthundha?*",
  "Comments lo cheppandi.",
];
// the times: measured from the recorded voice (timing.gen.ts, written by kathavitu/scripts/kal-vo.py) when it exists,
// otherwise estimated from the words (~0.37 s a word at the film's pace, plus a breath)
import { VT, VO_FILM_SECONDS } from "./timing.gen";
const words = (s: string) => s.replace(/\*/g, "").split(/\s+/).filter((w) => w !== "—").length;
export const HAVE_VO = VT.length === PH.length;
const EST = PH.map((s) => 0.37 * words(s) + (/[.?!;]$/.test(s) ? 0.42 : 0.18));
export const START: number[] = [];
{ let t = 0.6; for (const d of EST) { START.push(t); t += d; } }
export const END = PH.map((_, i) => START[i] + EST[i]);
if (HAVE_VO) VT.forEach(([a, b], i) => { START[i] = a; END[i] = b; });
export const FILM_SECONDS = HAVE_VO ? VO_FILM_SECONDS : Math.ceil(END[END.length - 1] + 2.2);
export const p = (i: number, frac = 0) => START[i] - 0.08 + frac * (END[i] - START[i]);
export const SENT: [number, number, string][] = PH.map((t, i) => [START[i], END[i], t]);
