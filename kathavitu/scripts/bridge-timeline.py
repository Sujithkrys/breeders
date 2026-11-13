# Sea bridge film timeline (script v4): sentence table -> kathavitu/bridge/src/timeline.gen.ts (estimated or measured voice times).
# Usage: python kathavitu/scripts/bridge-timeline.py --estimate 1.15        (times from the akshara count at that voice speed)
#        python kathavitu/scripts/bridge-timeline.py --measured times.json bridge/vo/vo.mp3   ([[start, end], ...] per sentence)
# Each sentence lists its shots; a shot's start is placed by its share of the sentence (frac).
import json, sys
P = [
 ("సముద్రంలో, అలల మధ్యలో, కిలోమీటర్ల పొడవు బ్రిడ్జ్ ఎలా కడతారు?", "Samudram lo, alala madhyalo, *kilometerla podavu* bridge ela kadataaru?", [["s01a", None]]),
 ("మొదట GPS తో కొలిచి, ప్రతి పిల్లర్ చోటుని బోయ్‌లతో గుర్తు పెడతారు.", "Modhata *GPS* tho kolichi, prathi pillar chotuni *buoys* tho gurthu pedathaaru.", [["s02a", None], ["s02b", "buoys"]]),
 ("ఆ పక్కనే, నీటిలో స్టీల్ కాళ్ళ మీద ఒక తాత్కాలిక ప్లాట్‌ఫామ్ కడతారు. మెషీన్లన్నీ దీని మీదే పని చేస్తాయి.", "Aa pakkane, neetilo steel kaalla meedha oka *thaathkaalika platform* kadataaru. Machines anni dheeni meedhe pani chesthaayi.", [["p-1", None], ["q-1", "Machines"]]),
 ("ఒడ్డున తయారైన పెద్ద స్టీల్ ట్యూబ్‌లను, వైబ్రో హామర్ వణికిస్తూ సముద్రం అడుగులోకి దించుతుంది.", "Odduna tayaaraina pedda *steel tubes* ni, *vibro hammer* vanikisthu samudram adugu loki dhinchuthundhi.", [["q-2", None], ["p-2", "samudram adugu"]]),
 ("డ్రిల్లింగ్ మెషీన్ ట్యూబ్ లోపల మట్టిని తవ్వుతూ, దాదాపు నలభై మీటర్ల లోతులో ఉన్న గట్టి రాయి దాకా వెళ్తుంది.", "*Drilling machine* tube lopala matti ni thavvuthu, dhaadhaapu *nalabhai meetarla* lothulo unna gatti raayi dhaaka velthundhi.", [["q-3", None]]),
 ("గుంత కూలిపోకుండా, బెంటోనైట్ అనే బరువైన బురద నీరు నింపుతారు.", "Guntha koolipokunda, *bentonite* ane baruvaina buradha neeru nimputhaaru.", [["r-3", None]]),
 ("ఆ గుంతలో ఉక్కు పంజరం దించి, కింద నుంచి పైకి కాంక్రీట్ నింపుతారు.", "Aa gunthalo *ukku panjaram* dhinchi, kindha nunchi paiki *concrete* nimputhaaru.", [["q-4", None], ["p-4", "kindha nunchi"]]),
 ("ప్రతి పైల్‌ని సౌండ్‌తో టెస్ట్ చేస్తారు. ఇలా ఒక్క పిల్లర్ కింద ఆరు పైల్స్.", "Prathi pile ni *sound tho test* chesthaaru. Ilaa okka pillar kindha *aaru piles*.", [["q-5", None]]),
 ("ఇప్పుడు అసలు ట్రిక్, కాఫర్‌డ్యామ్. అడుగులో కన్నాలు ఉన్న ఒక పెద్ద స్టీల్ డబ్బా ఇది. క్రేన్ దీన్ని పైల్స్ మీదుగా దించుతుంది.", "Ippudu asalu trick, *cofferdam*. Adugulo *kannaalu* unna oka pedda steel dabba idhi. Crane dheenni piles meedhugaa dhinchuthundhi.", [["q-6", None], ["s10b", "Adugulo"], ["p-6", "Crane"]]),
 ("నీటిలోనే కాఫర్‌డ్యామ్ అడుగును కాంక్రీట్‌తో మూసి, లోపలి నీళ్ళు పంప్ చేస్తే, సముద్రం మధ్యలో ఒక పొడి గది రెడీ.", "Neetilone cofferdam adugunu concrete tho moosi, lopali *neellu pump* chesthe, samudram madhyalo oka *podi gadhi* ready.", [["s11a", None], ["s11b", "lopali"], ["s11c", "podi gadhi"]]),
 ("ఆ గదిలో ఆరు పైల్స్‌ని కలిపే పెద్ద కాంక్రీట్ బ్లాక్ పోస్తారు.", "Aa gadhilo aaru piles ni kalipe pedda *concrete block* posthaaru.", [["q-7", None]]),
 ("దాని మీద పిల్లర్ నీటి నుంచి పైకి లేస్తుంది. అలలు ఇసుకను కోసుకుపోకుండా, చుట్టూ పెద్ద రాళ్ళు వేస్తారు.", "Dhaani meedha *pillar* neeti nunchi paiki lesthundhi. Alalu isukanu kosukupokunda, chuttu *pedda raallu* vesthaaru.", [["s13a", None], ["s13b", "Alalu"]]),
 ("పిల్లర్ పైన బేరింగ్స్ పెడతారు. రోడ్ వీటి మీదే కూర్చుంటుంది.", "Pillar paina *bearings* pedathaaru. Road veeti meedhe koorchuntundhi.", [["s14a", None]]),
 ("ఒడ్డున తయారైన రోడ్ ముక్కలను ఓడలో తెచ్చి, గాంట్రీ క్రేన్ ఒక్కొక్కటిగా ఎత్తి పెడుతుంది.", "Odduna tayaaraina *road mukkalanu* odalo techhi, *gantry crane* okkokkatigaa etthi peduthundhi.", [["s15a", None], ["s15b", "gantry crane"]]),
 ("ముక్కల మధ్య గ్లూ పూసి, లోపలి ఉక్కు తీగలను జాక్‌లతో గట్టిగా లాగితే, అన్నీ కలిసి ఒకే రోడ్‌గా మారిపోతాయి.", "Mukkala madhya *glue* poosi, lopali *ukku theegalanu* jacks tho gattigaa laagithe, annee kalisi *oke road* gaa maaripothaayi.", [["s16a", None], ["s16b", "ukku theegalanu"], ["s16c", "annee kalisi"]]),
 ("తర్వాత గాంట్రీ ముందుకు జరుగుతుంది. మళ్ళీ అదే పని, అవతలి ఒడ్డు చేరే దాకా.", "Tharvaatha gantry *mundhuku* jaruguthundhi. Malli adhe pani, *avathali oddu* chere dhaaka.", [["s17a", None], ["s17b", "Malli adhe"]]),
 ("చివరిగా రోడ్ వేసి, లోడెడ్ లారీలతో టెస్ట్ చేశాకే బ్రిడ్జ్‌ని ఓపెన్ చేస్తారు.", "Chivariga *road* vesi, *loaded lorries* tho test chesaake bridge ni *open* chesthaaru.", [["s18a", None], ["s18b", "loaded lorries"]]),
 ("సముద్రంలో బ్రిడ్జ్‌ని ఇలా కడతారు.", "Samudram lo bridge ni *ilaa kadataaru*.", [["s19a", None]]),
 ("ఇలాంటి టాపిక్స్ కోసం కథవిటుని ఫాలో అవ్వండి.", "Ilaanti topics kosam *kathavitu* ni *follow* avvandi.", [["s20a", None]]),
]
TAIL = 2.6
def aks(t): return sum(1 for i, ch in enumerate(t) if "అ" <= ch <= "హ" and (t[i + 1] if i + 1 < len(t) else "") != "్") + 2 * sum(1 for ch in t if ch.isascii() and ch.isalpha())
def estimate(speed):
    spa = 108 / 530 / speed; t, out = 0.1, []
    for te, _, _ in P:
        d = aks(te) * spa; out.append((round(t, 2), round(t + d, 2)))
        t += d + (0.42 if te.rstrip().endswith(("?", ".")) else 0.22)
    return out
if sys.argv[1] == "--estimate": times, vo = estimate(float(sys.argv[2])), None
else: times, vo = [tuple(x) for x in json.load(open(sys.argv[2]))], sys.argv[3]
shots, phrases = [], []
for (te, sub, sh), (a, b) in zip(P, times):
    phrases.append((a, b, sub))
    plain = sub.replace("*", "")
    for k, (look, anchor) in enumerate(sh):
        frac = 0 if not anchor else plain.index(anchor) / len(plain)
        shots.append((look, round(a + (b - a) * frac - (0.12 if a > 0.2 else 0), 2)))
shots[0] = (shots[0][0], 0); film = round(times[-1][1] + TAIL, 2)
ts = ["// GENERATED by kathavitu/scripts/bridge-timeline.py", "export type ShotOpt = { fade?: boolean; cam?: string; t0?: number };", "export const SHOTS: [string, number, ShotOpt?][] = ["]
ts += [f'  ["{l}", {t}],' for l, t in shots] + ["];"]
ts += ["export const PHRASES: [number, number, string][] = ["] + [f"  [{a}, {b}, {json.dumps(s, ensure_ascii=False)}]," for a, b, s in phrases] + ["];"]
ts += [f"export const CTA_AT: number | null = {times[-1][0]};", f"export const FILM_SECONDS = {film};", f"export const VO_FILE: string | null = {json.dumps(vo)};", ""]
open("kathavitu/bridge/src/timeline.gen.ts", "w", encoding="utf8").write("\n".join(ts)); print(len(shots), "shots", len(phrases), "phrases, film", film, "s")
