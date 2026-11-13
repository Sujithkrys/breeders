# Dowleswaram film timeline generator (script v15). Every spoken phrase carries its one-line-subtitle text and the
# shots that illustrate it (look id + where in the phrase the shot starts, 0..1). Phrase times come either from an
# estimate (--estimate SPEED) or from the measured voice (--measured times.json: [[start, end], ...] per phrase).
# Writes kathavitu/dowleswaram/src/timeline.gen.ts (SHOTS, PHRASES, CTA_AT, FILM_SECONDS, VO_FILE).
import json, re, sys

# (telugu, subtitle (Tenglish, *orange*), [(look, frac, opts)])
P = [
 ("అసలు రాజమండ్రి దగ్గర గోదావరి నది మీద అంత పొడవైన గోడ ఎలా కట్టారు?", "Asalu *Rajahmundry* daggara Godavari meedha *antha podavaina goda* ela kattaaru?", [("hook-barrage", 0, {})]),
 ("అది కూడా పద్దెనిమిది వందల్లో!", "Adhi kooda *1800s* lo!", [("drawing-table", 0, {})]),
 ("మనం బ్రిడ్జ్ అనుకుంటాం -", "Manam *bridge* anukuntaam -", [("bridge-barrage", 0, {})]),
 ("కానీ ఇది నదికి అడ్డంగా కట్టిన రాతి గోడ, నీళ్ళని ఆపే ఆనకట్ట.", "kaani idhi nadhiki addanga kattina *raathi goda*, neellani aape *aanakatta*.", [("anicut-low", 0, {})]),
 ("ఎందుకు? అప్పట్లో గోదావరి నీళ్ళన్నీ సముద్రంలో కలిసిపోయేవి, డెల్టాలో కరువు.", "Endhuku? Appatlo Godavari neellanni *samudhramlo* kalisipoyevi, deltalo *karuvu*.", [("famine-why", 0, {})]),
 ("నీళ్ళని ఆపి, మట్టం పెంచి, కాలువల్లోకి మళ్ళించాలి - ఇదే ప్లాన్.", "Neellani *aapi*, mattam *penchi*, *kaaluvalloki* mallinchaali - idhe plan.", [("plan-lift", 0, {})]),
 ("ఈ ధవళేశ్వరం ఆనకట్టను ఇంజనీర్ కాటన్ దొర నేతృత్వంలో పద్దెనిమిది వందల నలభై ఏడులో స్టార్ట్ చేశారు.", "Ee *Dhavaleswaram* aanakattanu engineer *Cotton dora* nethruthvamlo *1847* lo start chesaaru.", [("cotton-sheet", 0, {})]),
 ("ఇక్కడ లంకలు గోదావరిని నాలుగు పాయలుగా చీలుస్తాయి -", "Ikkada lankalu Godavari ni *naalugu paayalu* ga cheelusthaayi -", [("arms-map", 0, {})]),
 ("ఒక పాయని మూసి, నదిని మిగతా పాయల్లోకి మళ్ళించి, ఒక్కో పాయలో ఒక్కో గోడ కట్టారు.", "oka paayani *moosi*, nadhini migatha paayalloki *mallinchi*, *okko paayalo okko goda* kattaaru.", []),
 ("కొండ నుంచి రాయి చెక్క పట్టాల మీద వాలుకే జారేది,", "Konda nunchi raayi *chekka pattaala* meedha *vaaluke* jaaredhi,", [("quarry-face", 0, {}), ("railway-wide", 0.45, {})]),
 ("పడవల్లో నది మధ్యకి - రోజుకి నాలుగు వందల టన్నులు.", "*padavallo* nadhi madhyaki - rojuki *400 tonnulu*.", [("boats-stone", 0, {}), ("railway", 0.5, {})]),
 ("బట్టీల్లో సున్నం, పది వేల మంది దాకా పని.", "Battillo *sunnam*, *10,000 mandhi* dhaaka pani.", [("kiln-cut", 0, {}), ("crowd", 0.42, {})]),
 ("మొదట, ఆ భాగం చుట్టూ ఇసుక కట్టలు వేసి,", "Modhata, aa bhaagam chuttu *isuka kattalu* vesi,", [("seq-00", 0, {"t0": 0.5}), ("coffer-chain", 0.5, {})]),
 ("కింద కాలువ తవ్వి, బుట్టలతో లోపలి నీళ్ళు తోడేశారు - ఇసుక బయటపడింది.", "kindha kaaluva thavvi, *buttalatho* lopali neellu thodesaaru - *isuka* bayatapadindhi.", [("coffer-drain", 0, {}), ("seq-01", 0.55, {"t0": 3.5})]),
 ("కానీ ఇసుక మీద గోడ పెడితే కుంగిపోతుంది.", "Kaani isuka meedha goda pedithe *kungipothundhi*.", [("wall-sinks", 0, {})]),
 ("అందుకే ఇసుకలోకి ఆరు అడుగుల బావులు దించి,", "Andhuke isukaloki *6 adugula baavulu* dhinchi,", [("seq-03", 0, {"t0": 9}), ("wells-row", 0.5, {})]),
 ("వాటి మీద ముందు గోడ, వెనక గోడ కట్టారు.", "vaati meedha *mundhu goda, venaka goda* kattaaru.", [("seq-06", 0, {"t0": 16.5}), ("wells-rise", 0.5, {})]),
 ("రెండిటి మధ్య ఇసుక నింపి, సున్నంతో రాతి కట్టడం,", "Renditi madhya *isuka* nimpi, *sunnamtho* raathi kattadam,", [("seq-08", 0, {"t0": 21.5}), ("exploded-apart", 0.5, {})]),
 ("పైన చెక్కిన రాళ్ళు - పందొమ్మిది అడుగుల వెడల్పు.", "paina *chekkina raallu* - *19 adugula* vedalpu.", [("masons-crest", 0, {}), ("seq-10", 0.55, {"t0": 27})]),
 ("పడే నీళ్ళు ఇసుకని తవ్వకుండా, వెనక వాలు, దాని కింద పెద్ద బండరాళ్ళ పరుపు.", "Padde neellu isukani *thavvakunda*, venaka *vaalu*, dhaani kindha *bandaraalla parupu*.", [("boulder-bed", 0, {}), ("seq-12", 0.4, {"t0": 32.5}), ("boulder-fill", 0.72, {})]),
 ("వరదలు కొట్టినా,", "*Varadhalu* kottinaa,", [("flood-hit", 0, {})]),
 ("పద్దెనిమిది వందల యాభైలో చివరి పాయ కూడా మూసి, గట్టు నుంచి గట్టు దాకా గోడ పూర్తయింది.", "*1850* lo chivari paaya kooda moosi, *gattu nunchi gattu* dhaaka goda poorthayindhi.", [("closing", 0, {}), ("seq-13", 0.58, {"t0": 35.5})]),
 ("యాభై రెండులో పనులు పూర్తి - ఖర్చు దాదాపు తొమ్మిది లక్షలు.", "*1852* lo panulu poorthi - kharchu dhaadhapu *9 lakshalu*.", [("anicut-b", 0, {})]),
 ("ఒకప్పటి కరువు జిల్లాలో,", "Okappati *karuvu* jillaalo,", [("famine-1830s", 0, {})]),
 ("నలభై ఏళ్ళలోనే ఆరు లక్షల ఎకరాలకి పైగా నీళ్ళు -", "40 ellalone *6 lakshala ekaraalaki* paiga neellu -", [("delta-canals", 0, {})]),
 ("గోదావరి డెల్టా అన్నపూర్ణ అయింది.", "Godavari delta *annapurna* ayindhi.", []),
 ("వందేళ్ళ తర్వాత కొంచెం పైన కొత్త బ్యారేజ్ కట్టారు.", "Vandhella tharvaatha konchem paina *kotha barrage* kattaaru.", [("today", 0, {})]),
 ("ఇలాంటి ఇన్ఫర్మేషన్ కోసం కథావిటు ని ఫాలో అవ్వండి.", "Ilaanti information kosam *kathavitu* ni *follow* avvandi.", [("delta-wide", 0, {})]),
]
TAIL = 2.6

def estimate(speed):
    sec_per_char = 106 / 1051 / speed     # measured on the v11 take at 1.0, scaled to this speed
    t, out = 0.1, []
    for te, _, _ in P:
        n = len(re.sub(r"[\s,.!?\-]", "", te)); d = n * sec_per_char
        out.append((round(t, 2), round(t + d, 2)))
        t += d + (0.42 if te.rstrip().endswith(("?", "!", ".")) else 0.22)
    return out

def main():
    if sys.argv[1] == "--estimate": times, vo = estimate(float(sys.argv[2])), None
    else: times, vo = [tuple(x) for x in json.load(open(sys.argv[2]))], sys.argv[3]
    assert len(times) == len(P)
    shots, phrases = [], []
    for (te, sub, sh), (a, b) in zip(P, times):
        phrases.append((a, b, sub))
        for look, frac, o in sh: shots.append((look, round(a + (b - a) * frac - (0.12 if frac == 0 and a > 0.2 else 0), 2), o))
    shots[0] = (shots[0][0], 0, shots[0][2])
    film = round(times[-1][1] + TAIL, 2)
    ts = ["// GENERATED by kathavitu/scripts/dow-timeline.py - do not edit by hand (edit the phrase table there and re-run)",
          "export type ShotOpt = { fade?: boolean; cam?: string; t0?: number };",
          "export const SHOTS: [string, number, ShotOpt?][] = ["]
    ts += [f'  ["{l}", {t}{", " + json.dumps(o) if o else ""}],' for l, t, o in shots] + ["];"]
    ts += ["export const PHRASES: [number, number, string][] = ["] + [f"  [{a}, {b}, {json.dumps(s, ensure_ascii=False)}]," for a, b, s in phrases] + ["];"]
    ts += [f"export const CTA_AT: number | null = {times[-1][0]};", f"export const FILM_SECONDS = {film};", f"export const VO_FILE: string | null = {json.dumps(vo)};", ""]
    open("kathavitu/dowleswaram/src/timeline.gen.ts", "w", encoding="utf8").write("\n".join(ts))
    print(f"{len(shots)} shots, {len(phrases)} phrases, film {film}s")

main()
