# Subtitles/labels to match the corrected voice (fact-check report, 2026-11-26)
import re
p = "D:/Breeders/kathavitu/coringa/src/Real.tsx"
s = open(p, encoding="utf-8").read()
n0 = 0
def sub(look, new_sub=None, new_top=None, cols=None):
    """replace the sub= / top= of the LCaps in the look with id `look` (first LCaps after the id)"""
    global s, n0
    i = s.index(f'"{look}"')
    j = s.index("<LCaps", i)
    k = s.index("/>", j)
    tag = s[j:k]
    if new_sub is not None:
        tag = re.sub(r'sub="[^"]*"', f'sub="{new_sub}"', tag) if 'sub="' in tag else tag + f' sub="{new_sub}" '
    if new_top is not None:
        tag = re.sub(r'top="[^"]*"', f'top="{new_top}"', tag) if 'top="' in tag else tag.replace("<LCaps", f'<LCaps top="{new_top}"', 1)
    s = s[:j] + tag + s[k:]
    if cols is not None:
        a = s.rfind("<Numbers", i, j); assert a > 0, look
        b = s.index("/>", a)
        s = s[:a] + re.sub(r"cols=\{\[.*\]\}", "cols={" + cols + "}", s[a:b], flags=re.S) + s[b:]
    n0 += 1

# batch 1
sub("lv-cloth", "పక్కనే ఇంజరంలో నేసిన బట్ట గురించి 1727 లో ఒక స్కాటిష్ ఓడ కెప్టెన్ రాశాడు —", "INJERAM CLOTH · 1727")
sub("lv-bales", "తర్వాతి కాలంలో, ఈ జిల్లా బట్టల కోసం కంపెనీ ఏటా దాదాపు *ఏడు లక్షల రూపాయలు* ఖర్చు పెట్టేది.")
sub("lv-wright", "ఒడ్డున నావికులు, పడవ వాళ్లు…")
sub("lv-mud", "ఒడ్డున నావికులు, పడవ వాళ్లు…")
sub("lv-porters", "కూలీలు…")
sub("lv-rice2", "కూలీలు…")
sub("lv-houses", "తాటాకు ఇళ్లు, ఆకాశాన్ని తాకే తాటి చెట్లు…")
sub("lv-may", "1787 మే నెల. ఆ కాలంలో మామూలుగా రాని ఈశాన్య గాలి మొదలైంది.")
sub("lv-wind", "ఒక రోజు… రెండు రోజులు… నాలుగు రోజులు… గాలి రోజు రోజుకీ బలం పెంచుకుంది.")
sub("lv-eve", "కానీ ఊళ్లో ఎవరికీ…")
sub("lv-unaware", "రేపు ఏం రాబోతుందో *తెలియదు.*")
# batch 2
sub("b2-9am", "కాకినాడ దగ్గర, ఉదయం 9 గంటలకే సముద్రం మామూలు పోటు కంటే ఆరు అడుగులు పైకి వచ్చేసింది.", "KAKINADA · 9 AM · +6 FT")
sub("b2-9am2", "కాకినాడ దగ్గర, ఉదయం 9 గంటలకే సముద్రం మామూలు పోటు కంటే ఆరు అడుగులు పైకి వచ్చేసింది.")
sub("b2-10am", "అని ఇంజరం నుంచి రాశాడు హెన్రీ బుకాన్.", "10 AM · INJERAM")
sub("b2-parson", "దాదాపు అదే సమయానికి, ఇంజరంలో విలియం పార్సన్ ఇంటి దగ్గరికి జనం పరిగెత్తుకుంటూ వచ్చారు —")
sub("b2-run", "దాదాపు అదే సమయానికి, ఇంజరంలో విలియం పార్సన్ ఇంటి దగ్గరికి జనం పరిగెత్తుకుంటూ వచ్చారు —")
sub("b2-11am", "బెంగాల్ నదిలో వచ్చే పోటు అల లాగా, సముద్రం చాలా వేగంగా దూసుకొస్తోంది.")
sub("b2-bore", "బెంగాల్ నదిలో వచ్చే పోటు అల లాగా, సముద్రం చాలా వేగంగా దూసుకొస్తోంది.")
sub("b2-roofs", "కోరంగి జనం తమ తాటాకు ఇళ్ల పైకప్పుల మీదకి ఎక్కారు.")
sub("b2-family", "నీళ్లు తగ్గుతాయని ఎదురు చూశారు.")
sub("b2-letter", "బుకాన్ అనే ఇంకొకాయన, *వంద మంది* అని రాశాడు.", "H. BUCHAN · 24 MAY 1787")
sub("b2-receded", "మూడింటికి గాలి దక్షిణం వైపు తిరిగాక… సముద్రం వెనక్కి వెళ్లింది. వెనకాల… *ఏమీ మిగల్లేదు.*", "1–3 PM")
sub("b2-toll", "జగన్నాయకపురం కూడా ధ్వంసమైంది. డెల్టా మొత్తం మీద పది నుంచి ఇరవై వేల మంది పోయారని చెప్పుకున్నారు.", None, '[["10–20 వేలు", "డెల్టా మొత్తం"], ["1 లక్ష", "పశువులు"]]')
sub("b2-why", "అసలు ఇది ఎందుకు జరిగింది? మద్రాస్ లో చాలామంది భూకంపం అనుకున్నారు.")
sub("b2-topping", "కానీ మూడేళ్ల తర్వాత, 1790 లో, మైఖేల్ టాపింగ్ అనే సర్వేయర్ మూడు కారణాలు చెప్పాడు.")
# batch 3
sub("b3-dock", "1802 లో ఎబెనెజర్ రోబక్ అనే ఒక బ్రిటిష్ కాంట్రాక్టర్…")
sub("b3-dock-top", "…ఇక్కడ 155 అడుగుల డాక్ కట్టాడు.")
sub("b3-steam", "రెండు ఆవిరి ఇంజన్లతో నీళ్లు తోడేసే డాక్.")
sub("b3-dockin", "రెండు ఆవిరి ఇంజన్లతో నీళ్లు తోడేసే డాక్.")
sub("b3-lighthouse", "1816 ప్రాంతంలో హోప్ ఐలండ్ మీద ఒక లైట్ వెలిగింది.", "HOPE ISLAND LIGHT · c.1816")
sub("b3-topping", "కానీ ట్విస్ట్ — 1789 డిసెంబర్ లో, పది రోజుల పెద్ద గాలి మధ్యలో, టాపింగ్ *ఇదే బీచ్* మీద నడిచాడు.")
sub("b3-1787", "అంటే ఆ మూడు అలల కథ… దాదాపు కచ్చితంగా *1787 ఉప్పెనే.*")
sub("b3-43", "43 ఏళ్ల తర్వాత, తప్పు నెలతో, తప్పు సంవత్సరంతో గుర్తుంచుకున్నారు.")
sub("b3-inland", "ఒక చిన్న వ్యాపార పడవ నాలుగైదు మైళ్ల లోపల, ఒక గుడి పక్కన నేల మీద దొరికింది.")
sub("b3-collector", "కలెక్టర్ జార్జ్ స్మిత్ అంచనా — కనీసం *ఐదు వేల మంది.*")
# batch 4
sub("b4-mag", "1738 లో లండన్ లోని ఒక పత్రిక, 1737 కలకత్తా తుఫాన్ గురించి రాసింది —")
sub("b4-mag2", "ఇరవై వేల ఓడలు, పడవలు కొట్టుకుపోయాయట. మూడు లక్షల మంది చనిపోయారట. గంగలో నీళ్లు నలభై అడుగులు పెరిగాయట.")
sub("b4-pop", "అప్పుడు కలకత్తా ఒక చిన్న పట్టణం — పది, ఇరవై వేల మంది ఉండేవాళ్లు.", None, '[["10–20 వేలు", "అప్పటి కలకత్తా జనాభా"], ["~3,000", "కంపెనీ లెక్క · మరణాలు"]]')
sub("b4-book", "1976 లో ఒక అమెరికన్ డిజాస్టర్ పుస్తకం… ఆ నంబర్లని *కోరంగి పక్కన* రాసింది.")
sub("b4-chain3", "2014 లో అమెరికా ప్రభుత్వ సంస్థ NOAA కి చెందిన ఒక ల్యాబ్ బ్లాగ్ కూడా అదే రాసింది.")
sub("b4-silt", "మరి కోరంగిని నిజంగా చంపింది ఏంటి? ఒక్క తుఫాన్ కాదు.")
sub("b4-silt2", "ముఖ్యంగా… *గోదావరి తెచ్చిన మట్టి.*")
sub("b4-silt3", "అదే మట్టి నెమ్మదిగా బే ని నింపేసింది. పదేళ్లకి ఒక అడుగు లోతు తగ్గుతోందని అప్పట్లో రాశారు.", "~1 FT EVERY 10 YEARS")
sub("b4-trade", "1877–78 లో ఎనిమిది లక్షల రూపాయల సముద్ర వ్యాపారం. 1884–85 కి, ముప్పై మూడు వేలు.", None, '[["Rs 8,22,000", "1877–78"], ["Rs 33,000", "1884–85"]]')
sub("b4-zero", "1900–01 సంవత్సరంలో… ఒక్క ఓడ కూడా కోరంగికి *రాలేదు.*", None, '[["0", "ఓడలు · 1900–01"]]')
sub("b4-inland", "డెల్టా నేల పెరిగి, లైట్ హౌస్ సముద్రానికి మైళ్ల దూరంలో ఉండిపోయింది. 1902 లో దాన్ని వదిలేశారు.")
sub("b4-kakinada", "కోరంగి పడిపోతుంటే, పక్కనే ఉన్న కాకినాడ ఆ స్థానాన్ని తీసుకుంది.")
sub("b4-mangrove", "పాత రేవు పక్కనే ఉన్న ఈ మడ అడవులు… ఇప్పుడు కోరంగి వన్యప్రాణి అభయారణ్యం.")
sub("b4-mangrove2", "తూర్పు తీరంలోని *అతిపెద్ద మడ అడవుల్లో* ఇదొకటి.")
# the 1976 page: relabel as recreated, Nash's real row headings (fact-check)
a = 'const makeBook = () => (bookTex ??= pageTex(["A 1976 DISASTER BOOK", "list entry, as printed"], ["1737   Calcutta, India      300,000", "", "1839   Coringa, India       300,000", "  Cyclone caused 40-ft. wave which", "  destroyed 20,000 vessels."], [2, 3, 4], 23, "#EFE8D6"));'
assert a in s
s = s.replace(a, 'const makeBook = () => (bookTex ??= pageTex(["A 1976 DISASTER BOOK", "list entries (recreated)"], ["1737  Bay of Bengal, India  300,000", "  Cyclone created monstrous storm wave", "  of 40 ft., 20,000 ships destroyed.", "", "1839  Coringa, India  300,000", "  Cyclone caused 40-ft. wave which", "  destroyed 20,000 vessels and most", "  of the city."], [4, 5, 6, 7], 23, "#EFE8D6"));', 1)
# second half of the population shot: the Company's count
a = '  { id: "b4-book", Scene: BookScene,'
assert a in s
s = s.replace(a, '''  { id: "b4-pop2", Scene: MagScene, cam: [0.16, 1.02, 0.34, 0.0, 0.77, 0.06, 30, 0], t: 1, glow: 0.12, overlay: <><Numbers cols={[["~3,000", "కంపెనీ లెక్క · మరణాలు"]]} size={150} /><LCaps sub="కంపెనీ లెక్క ప్రకారం చనిపోయింది *దాదాపు మూడు వేల మంది.*" /></> },
''' + a, 1)
open(p, "w", encoding="utf-8").write(s)
# opening shot "today" line (LongOpen.tsx)
p2 = "D:/Breeders/kathavitu/coringa/src/LongOpen.tsx"
t = open(p2, encoding="utf-8").read()
a = 'sub: "ఇప్పుడు? ఇదంతా మడ అడవి."'
assert a in t
t = t.replace(a, 'sub: "ఇప్పుడు? కోరంగి ఒక చిన్న పల్లెటూరు… పక్కనే దట్టమైన మడ అడవి."', 1)
open(p2, "w", encoding="utf-8").write(t)
print("ok", n0)
