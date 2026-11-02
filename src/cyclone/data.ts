// Cyclone Arnab explainer (Telugu page): real places, alerts and the forecast track.
// Sources (as of 2026-10-24): IMD Special Message No. 3; Visakhapatnam Cyclone Warning Centre via The Hans India;
// IMD Amaravati via Deccan Chronicle. TRACK points are an approximate forecast drawn from those bulletins
// (low over the SE Bay on Oct 23 → cyclonic storm over the west-central Bay on Oct 26 → Andhra coast on Oct 28).
// Replace them with IMD's fixes from the latest bulletin before the final render.

export type City = { te: string; en: string; lat: number; lon: number; alert?: "red" | "orange"; size?: number };

export const CITIES: City[] = [
  { te: "శ్రీకాకుళం", en: "Srikakulam", lat: 18.3, lon: 83.9, alert: "orange" },
  { te: "విజయనగరం", en: "Vizianagaram", lat: 18.11, lon: 83.4, alert: "orange" },
  { te: "అల్లూరి", en: "Alluri (Paderu)", lat: 18.08, lon: 82.67, alert: "orange" },
  { te: "విశాఖపట్నం", en: "Visakhapatnam", lat: 17.69, lon: 83.22, alert: "red", size: 1.4 },
  { te: "అనకాపల్లి", en: "Anakapalli", lat: 17.69, lon: 83.0, alert: "red" },
  { te: "కాకినాడ", en: "Kakinada", lat: 16.99, lon: 82.25, alert: "red", size: 1.2 },
  { te: "అమలాపురం", en: "Amalapuram (Konaseema)", lat: 16.58, lon: 82.01, alert: "red" },
  { te: "నరసాపురం", en: "Narasapuram", lat: 16.43, lon: 81.7, alert: "red" },
  { te: "మచిలీపట్నం", en: "Machilipatnam", lat: 16.19, lon: 81.14, alert: "red", size: 1.2 },
  { te: "బాపట్ల", en: "Bapatla", lat: 15.9, lon: 80.47, alert: "red" },
  { te: "విజయవాడ", en: "Vijayawada", lat: 16.51, lon: 80.65 },
  { te: "గోపాల్‌పూర్", en: "Gopalpur (Odisha)", lat: 19.26, lon: 84.91 },
];

// forecast track: date, lat, lon, stage
export const TRACK: { d: string; lat: number; lon: number; stage: string; te: string }[] = [
  { d: "OCT 23", lat: 10.8, lon: 88.6, stage: "Low pressure", te: "అల్పపీడనం" },
  { d: "OCT 24", lat: 11.9, lon: 87.6, stage: "Depression", te: "వాయుగుండం" },
  { d: "OCT 25", lat: 13.2, lon: 86.4, stage: "Deep depression", te: "తీవ్ర వాయుగుండం" },
  { d: "OCT 26", lat: 14.6, lon: 85.0, stage: "Cyclonic storm · ARNAB", te: "తుఫాను · అర్నబ్" },
  { d: "OCT 27", lat: 15.8, lon: 83.7, stage: "Intensifying", te: "బలపడుతోంది" },
  { d: "OCT 28", lat: 16.9, lon: 82.5, stage: "Near the coast", te: "తీరం దగ్గర" },
];

// the stretch of coast where it may cross (Machilipatnam – Visakhapatnam) and the red-alert coast (Bapatla – Visakhapatnam)
export const LANDFALL_ZONE = { lonMin: 81.0, lonMax: 83.35, latMin: 15.95, latMax: 17.8 };
export const RED_COAST = { lonMin: 80.3, lonMax: 83.35, latMin: 15.6, latMax: 17.8 };

export const MAP_BOUNDS = { lonMin: 76, lonMax: 90, latMin: 10, latMax: 22 }; // the NASA crop public/cyclone/tex/andhra-bay.jpg
