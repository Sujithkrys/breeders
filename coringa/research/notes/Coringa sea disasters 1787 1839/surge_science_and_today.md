# Coringa / Kakinada: why the sea hits here, the word "cyclone", and Coringa today

Researched 2026-11-24. Builds on D:/research/coringa/facts.md: 1787 surge about 15 ft (Parsons); 1839 storm on 16 Nov, not 25 Nov; "300,000 dead" is unsupported. Several web sources below still repeat the 25 Nov / 300,000 errors, so do not take those figures from them.

## 1. Surge physics on the Coringa / Kakinada coast

### Takeaway
The Bay of Bengal is one of the world's worst surge basins. It has a convergent (funnel) shape, a shallow shelf with high bottom friction, large tides, and inlets and estuaries that let water travel inland. Kakinada Bay adds a local trap: a concave, semi-enclosed bay behind a long sand spit (Godavari Point and Hope Island). Topping's 1789 explanation has all the main ingredients a modern surge model uses: a long onshore wind, a spring tide, and a cul-de-sac bay. One caveat for the film: the spit and Hope Island were still growing in the 18th and 19th centuries, so the bay in 1787 was not the shape it is today.

### Cited Findings
- **INCOIS training lecture.** It lists these factors behind damaging Bay of Bengal surges: the bay's convergent geometry, large bottom friction, shallow water that "retards return undercurrent", high astronomical tides, local coastal configuration, and inlets and estuaries — [INCOIS lecture L6](https://incois.gov.in/documents/ITCOocean/mops0921/PPTS/L6.pdf) (seen via search snippet only; I did not read the full slides).
- **Concave coasts.** A peer-reviewed study (Ocean Science, 2025) says concave coastlines "focus and funnel [surge] waters into a narrower channel, amplifying surge heights". It also finds high maximum surge "in narrow bays when a TC strikes" — [Ocean Science 21, 381 (2025)](https://os.copernicus.org/articles/21/381/2025/).
- **Other controlling factors.** The same literature lists the width and slope of the continental shelf, coastline orientation, coastal bathymetry, radius of maximum winds, and the angle at which the cyclone crosses the coast (citing Poulose et al. 2017 and Zhang 2012) — [egusphere-2024-2985 preprint](https://egusphere.copernicus.org/preprints/2024/egusphere-2024-2985/egusphere-2024-2985.pdf).
- **IMD storm-surge primer.** The IMD regional centre publishes a storm-surge primer — [IMD RSMC New Delhi, storm_surge.pdf](https://rsmcnewdelhi.imd.gov.in/images/storm_surge.pdf). I found it in search but did not read it.
- **INCOIS east-coast surge model.** INCOIS researchers built a finite-element surge model for India's east coast. It uses shelf bathymetry digitised from hydrographic charts and about 50 years of cyclones, and covers the Sri Lanka–Paradip shelf, which includes Andhra — [INCOIS research paper RP01](https://incois.gov.in/documents/ResearchPapers/RP01.pdf).
- **Kakinada hindcast (Natural Hazards, 2011, vol. 56, pp. 347–358).**
  - Method: cyclones from 1949 to 1998 were hindcast around Kakinada and the south Andhra coast with a Rankine vortex model and Bretschneider wind stress; the 1977 cyclone was then run in MIKE-21.
  - 1-in-100-year surge: 2.0 m.
  - 1977 simulated surge: about 0.75 m south of Kakinada, 1.0 m at Krishnapatnam and 1.5 m at Nizampatnam.
  - Source: [RePEc / Springer, DOI 10.1007/s11069-010-9573-y](https://ideas.repec.org/a/spr/nathaz/v56y2011i1p347-358.html)
  - Note: these modelled surges are far below the 15 ft (about 4.6 m) Parsons estimated for 1787. That gap is a point to handle carefully in the script.
- **Andhra coast surge prediction (Mausam).** Surges were simulated for severe cyclones from 1891 to 1996 and compared with post-storm survey reports, with "reasonably good" agreement on peak surge and its location — [Mausam, "Storm surge prediction and frequency analysis for Andhra coast of India"](https://mausamjournal.imd.gov.in/index.php/MAUSAM/article/view/4322).
- **ADCIRC studies of the Andhra coast.**
  - A 2013 Natural Hazards study computed run-up and water levels, including for the 1996 cyclone near Kakinada — [EconPapers, Nat Hazards 66(3):1431–1441](https://econpapers.repec.org/RePEc:spr:nathaz:v:66:y:2013:i:3:p:1431-1441).
  - A 2017 AGU abstract maps statewide surge inundation and velocity hazard for the cyclones of 1977–2014 — [ADS 2017AGUFMOS23B1407B](https://ui.adsabs.harvard.edu/abs/2017AGUFMOS23B1407B).
- **The bay's geometry changed over time.**
  - Bay-estuary areas and Hope Island "emerged fairly rapidly until the 1930s, at about 15–20 ha/year", fed by sediment from the Gautami Godavari. Today the whole area is in an erosion phase except at the Nilarevu mouth (de Solan, Muthusankar et al., 2001) — [openpolar / HAL hal-04103404](https://openpolar.no/Record/ftccsdartic:oai:HAL:hal-04103404v1).
  - The Kakinada spit was fully grown, about 17 km long, by 1889 (15 map and image datasets, 1851–2008) — [ACRS 2011 paper P_677](https://a-a-r-s.org/proceeding/ACRS2011/Session/Paper/P_677_9-5-14.pdf).
- **Primary-source physics for 1787 and 1839** (from facts.md): a NE gale for several days before 20 May 1787; the 1839 inundation was salt water, "a wave, or rise, forced in over a low country" (Piddington, JASB 1840).

### Inferences
- **What Topping (1789) got right.**
  - A NE gale lasting six days is a long onshore wind stress over a shallow shelf. Wind setup scales with fetch, duration and the inverse of depth, which is the core of every modern surge model.
  - "Spring tide of the new moon": the surge rode on the highest astronomical tide, and INCOIS lists high astronomical tides as a key factor.
  - "Recess or cul-de-sac of a bay": this is the concave, semi-enclosed bay effect in the 2025 Ocean Science paper.
  - What Topping lacked: the rotating-storm concept (Redfield and Reid in the 1830s, Piddington in the 1840s) and the inverse-barometer rise of about 1 cm per hPa. In 1839 the barometer at Samalkot dropped about an inch (facts.md), roughly 34 hPa, which by itself adds about 0.3 m of rise.
- **The spit is a double-edged sword.** It shelters Kakinada port from waves. But a surge driven into the bay by winds from the open (NE/E) side has no exit, so the water piles up against the low delta shore where Coringa sits.
- **Script caution.** Modern modelled 100-year surges at Kakinada (about 2 m) are far smaller than the 1787 eyewitness figure of 15 ft. The film can present 15 ft as Parsons's estimate, which may include wave run-up, rather than as a measured surge.

### Gaps
- **Elevation near Coringa.** I found no published DEM or survey figure, so the brief's "a few metres" is unverified. SRTM or Cartosat data, or a Survey of India toposheet, would settle it.
- **Named papers not located.** I did not find the Dube, Chittibabu or Sinha papers that analyse Kakinada Bay specifically. Dube et al. wrote broadly on Bay of Bengal surges (Mausam, Natural Hazards), but I did not retrieve one about Kakinada.
- **Shelf width and slope off Kakinada.** I found no figure in km or as a gradient.
- **Topping's 1789 text.** I did not retrieve it in this session; the quoted phrases come from the brief.
- **Bay shape in 1787.** Hope Island existed by 1839 (there was a lighthouse), but its 1787 extent is unknown.

## 2. The word "cyclone"

### Takeaway
Henry Piddington, President of the Marine Courts at Calcutta, proposed the word. The first securely dated printed proposal is *The Sailor's Horn-Book for the Law of Storms* (1848), where he takes it from Greek κύκλος, "which signifies, amongst other things, the coil of a snake". He did not coin it in the 1840 Coringa memoir: that memoir uses "circular storm" and "whirlwind", never "cyclone". But the Coringa storm was one of the cases his memoirs studied before he proposed the word. A claim that he used it in a 1844 Calcutta Horn-Book is not verified.

### Cited Findings
- **1848 first edition.** *The Sailor's Horn-Book for the Law of Storms*, New York: John Wiley, 1848, p. 8: "I suggest, however, that we might perhaps for all this last class, of circular or highly curved winds, adopt the term 'Cyclone' from the Greek Κυκλως (which signifies amongst other things the coil of a snake)… we shall get rid of all this ambiguity, and use the same word to express the same thing in all cases." — [Wordorigins.org, "cyclone"](https://www.wordorigins.org/big-list-entries/cyclone) (citing the OED Online entry and a HathiTrust copy).
- **Later edition (local copy D:/research/coringa/src/hornbook.txt, Part I §20, "Words: new term proposed").**
  - The proposal: "I suggested, in the former editions that we might perhaps for all this last class, of circular or highly curved winds, adopt the term 'Cyclone' from the Greek Κυκλος (which signifies, amongst other things, the coil of a snake,) as neither affirming the circle to be a true one, though the circuit may be complete, yet expressing sufficiently the tendency to circular motion in these meteors."
  - Its first appearance: "In the first edition of this work I ventured so far to propose the new word as to add it in a parenthesis wherever I wished to express a wind blowing in a circuit, whether a circle, or an ellipse, or a wind describing a spiral".
  - Why one word: he wanted a single term that says nothing about strength, so that "breeze, gale, storm, tempest, hurricane, tyfoon" stay free to describe intensity.
  - Footnote date: "[October 1846]".
- **The Greek is wrong.** Κύκλος (kuklos) means "circle"; the snake-coil sense would need κύκλωμα (kukloma), and some Victorian writers spelled the word "cyclome" — [Wordorigins.org](https://www.wordorigins.org/big-list-entries/cyclone).
- **Not in the 1840 Coringa memoir.** Piddington's "Second Memoir on Indian Tempests", JASB vol. 9 (1840), which covers the 1839 Coringa storm, never uses "cyclone". It uses "circular storm" (line 1707) and "whirlwinds" (line 1450) — local source D:/research/coringa/src/q.txt (Zenodo 16435010).
- **Dating disputes.**
  - Wikipedia says he uses "cyclone" from his eighteenth memoir onward, and that the term was introduced in 1848 — [Wikipedia: Henry Piddington](https://en.wikipedia.org/wiki/Henry_Piddington).
  - Banglapedia dates the coinage to his 1844 *Horn-book for the Law of Storms* (Calcutta) — [Banglapedia: Piddington, Henry](https://en.banglapedia.org/index.php/Piddington,_Henry).
  - Another source says "sometime around 1840" — [hurricanescience.org, 1839](https://hurricanescience.org/history/storms/pre1900s/1839/).
- **Popular links to Coringa.** The Wire Science and NOAA AOML ("175th Anniversary of the Coringa cyclone") connect Piddington's Coringa study with the word — [The Wire Science](https://science.thewire.in/?p=441063); [NOAA AOML blog](https://www.aoml.noaa.gov/hurricane_blog/175th-anniversary-of-the-coringa-cyclone/) (403, not read).

### Inferences
- **Safe film wording.** "Studying storms like the one that drowned Coringa, Piddington needed a new word. In 1848 he proposed 'cyclone', from the Greek for the coil of a snake."
- **Avoid two claims:** that he coined it "for the Coringa storm", and that he coined it "in 1840".
- **The 1844 claim may still be true.** The later edition's phrase "In the first edition of this work…" refers to the *Sailor's Horn-Book* first edition, which is 1848 by the Wiley imprint. Banglapedia's 1844 date would need the 1844 Calcutta *Horn-Book of Storms for the Indian and China Seas* checked for the word.

### Gaps
- **OED first quotation.** I could not see the OED's earliest citation and date directly (paywalled); Wordorigins cites OED but does not reproduce it.
- **R. R. Kelkar.** I found no Kelkar or IMD article on the coinage in search.
- **archive.org copy.** "sailorshornbook00piddgoog" was not re-fetched; the local hornbook.txt was used instead. Its edition year is unconfirmed, probably the 2nd (1851) or a later one.
- **The 1844 Calcutta Horn-Book** was not checked for the word.

## 3. Coringa Wildlife Sanctuary today

### Takeaway
- **Status:** declared by Government Order on 5 July 1978.
- **Area:** 235.7 km².
- **Setting:** part of a Godavari mangrove system of about 316–333 km².
- **Ranking:** the Godavari estuary is generally called the second-largest contiguous mangrove area on India's east coast after the Sundarbans.
- **Trend:** mangrove cover in the region increased about 16% between 2000 and 2019.

### Cited Findings
- **Notification and area.** Year 1978, area 235.7 km² — [MoEF national PA list / Wikipedia](https://en.wikipedia.org/wiki/Coringa_Wildlife_Sanctuary). It was declared by a government order dated 5 July 1978 "to conserve the mangrove vegetation of the estuary", about 235 km² — [AP Forest Dept, sanctuaries](https://forests.ap.gov.in/sanctuaries.php). Also given as about 23,570 ha, proclaimed July 1978 — [Ethnobiology & Ethnomedicine 2006, 2:24](https://ethnobiomed.biomedcentral.com/articles/10.1186/1746-4269-2-24).
- **Species counts** (they vary with the counting method):
  - 16 true mangrove species and 19 associate species — [CIFOR-ICRAF CWS infosheet](https://cifor-icraf.org/publications/pdf/Infosheets/CWS_Infosheet.pdf).
  - "Thirty-five plant species belonging to twenty-four families" — [East Godavari district site](https://eastgodavari.ap.gov.in/tourist-place/coringa-sanctuary/).
  - "24 mangrove tree species" — Wikipedia, a weaker source.
- **Wildlife.**
  - Birds: 245 species according to CIFOR, against 120+ according to Wikipedia — [CIFOR infosheet](https://cifor-icraf.org/publications/pdf/Infosheets/CWS_Infosheet.pdf).
  - An 18-km sand spit where olive ridley turtles nest — [Wikipedia](https://en.wikipedia.org/wiki/Coringa_Wildlife_Sanctuary).
- **Ranking.**
  - The East Godavari River Estuarine Ecosystem is the "second largest contiguous mangrove region along the eastern coast of India, after the famous Sunderbans" — [Ethnobiology & Ethnomedicine 2006, 2:24](https://link.springer.com/doi/10.1186/1746-4269-2-24).
  - The Godavari delta has about 320 km² of mangroves and is called "second-largest in the country after the Sundarbans" — [roundglasssustain](https://roundglasssustain.com/habitats/mangroves-coastal-superheroes) (popular source).
- **Area of the whole Godavari mangrove system.**
  - 316 km² of total wetland according to the AP Forest Department, of which 235.7 km² is in the sanctuary — [Mangroves of Andhra Pradesh, Just Agriculture 2023](https://justagriculture.in/files/newsletter/2023/july/35.%20Mangroves%20of%20Andhra%20Pradesh.pdf).
  - 33,263 ha — [Ethnobiology & Ethnomedicine 2006](https://link.springer.com/doi/10.1186/1746-4269-2-24).
- **Kakinada district, 2021 (FSI-based figures).** 112.77 km² of mangrove: 79.17 km² moderately dense plus 33.60 km² open — [Deccan Chronicle](https://www.deccanchronicle.com/southern-states/andhra-pradesh/notable-increase-in-aps-mangrove-cover-1849873).
- **Andhra Pradesh statewide.** 421.43 km² in the latest assessment, up from 408.42 km² in 2021 — [Deccan Chronicle](https://www.deccanchronicle.com/southern-states/andhra-pradesh/notable-increase-in-aps-mangrove-cover-1849873). The article notes that the new raster method may not be comparable with the old one.
- **India total.** ISFR 2023 gives India's mangrove cover as 4,991.68 km², down 7.43 km² in two years — [Wikipedia: Mangroves in India](https://en.wikipedia.org/wiki/Mangroves_in_India).
- **Recovery.** Mangrove cover in the Godavari region increased 15.95% from 2000 to 2019, attributed to protection and regeneration (remote-sensing study) — [J. Indian Soc. Remote Sensing 2023, DOI 10.1007/s12524-023-01698-w](https://link.springer.com/article/10.1007/s12524-023-01698-w).
- **Role in reducing surges.** Mangrove specialist Ravishankar Thupalli (2 Nov 2025):
  - the Godavari mangroves (316 km²) "effectively subdued wave impact during the 1996 cyclone in Coringa"
  - the belt from Hope Island to the southern end of East Godavari forms "a critical coastal defence line"
  - cover has grown through Forest Department and MSSRF community restoration
  - Source: [Deccan Chronicle](https://www.deccanchronicle.com/southern-states/andhra-pradesh/mangroves-vital-to-mitigating-cyclone-impact-expert-1914370). This is expert opinion in the press, not a peer-reviewed measurement.
- **Monitoring.** CIFOR-ICRAF runs on-ground mangrove monitoring in Coringa — [CIFOR Forests News](https://forestsnews.cifor.org/embed-post/89131).

### Inferences
- **"Second largest" claims.** "Second-largest mangrove forest on India's east coast after the Sundarbans" is defensible for the whole Godavari estuary (about 316–333 km²). The sanctuary alone is 235.7 km².
- **Bhitarkanika.** Its mangrove area is reported around 145–200 km² depending on the boundary used, but I did not verify that in this session. "Second largest in India" overall also has to reckon with the Andaman & Nicobar mangroves (ISFR puts these at roughly 600+ km²), so the east-coast qualifier matters.

### Gaps
- **ISFR 2023 district figure** for Kakinada and Konaseema: not retrieved. The annexure is at fsi.nic.in.
- **1970s–1990s loss figures:** I did not find a number for Godavari mangrove loss since the 1970s (aquaculture clearing is commonly cited but unsourced here).
- **Peer-reviewed surge attenuation on this coast:** not found. Badola & Hussain (2005, Environmental Conservation) on the 1999 Odisha super cyclone in Bhitarkanika is the classic Indian evidence that mangroves reduce damage, but I did not retrieve it in this session.

## 4. Modern cyclones on this coast

### Takeaway
- **1977 and 1996:** the 1977 Divi Seema cyclone killed at least 10,000 people (official figure), and the 6 November 1996 Konaseema/Kakinada cyclone killed between about 1,000 and 3,000, depending on the source, with a 2–4 m surge.
- **Since then:** storms that hit this exact coast have killed a handful of people. These are Phethai (2018), which crossed about 40 km south of Kakinada, and Montha (28 Oct 2025), which crossed near Kakinada with 1 to 4 reported deaths after about 76,000 people were evacuated.
- **The contrast:** this is the warning-and-evacuation story of the film's "today" chapter.

### Cited Findings
- **1977 Andhra (Divi Seema).**
  - Landfall near Chirala around 11:00 UTC on 19 Nov 1977, with 1-minute winds of 195 km/h.
  - Official deaths about 10,000; the Janata Party claimed 50,000; other figures run 10,000–15,000.
  - Surge cited variously as 6 m or 7 m.
  - Source: [Wikipedia: 1977 Andhra Pradesh cyclone](https://en.wikipedia.org/wiki/1977_Andhra_Pradesh_cyclone).
  - Aftermath: early-warning meteorological stations were set up on the AP coast — same source.
- **1996 Konaseema / Kakinada cyclone, 6 Nov 1996.**
  - Track: tracked by the Cyclone Detection Radar at Visakhapatnam until landfall — [Mausam, "Structure of the Kakinada cyclone of 6 November 1996"](https://mausamjournal.imd.gov.in/index.php/MAUSAM/article/view/1816).
  - Landfall: about 50 km south of Kakinada at 16:00 UTC — [Wikipedia: 1996 Andhra Pradesh cyclone](https://en.wikipedia.org/wiki/1996_Andhra_Pradesh_cyclone).
  - Surge: 2 m reaching 5 km inland according to Wikipedia; 3–4 m according to the NCRMP hazard table — [NCRMP](https://www.ncrmp.gov.in/?p=6750).
  - Deaths:
    - 1,077 confirmed plus many missing — [Wikipedia](https://en.wikipedia.org/wiki/1996_Andhra_Pradesh_cyclone)
    - 2,000 killed and 900 missing — [NCRMP](https://www.ncrmp.gov.in/?p=6750)
    - "approximately 3,000" — [FAO/BOBP](https://www.fao.org/3/bo712e/bo712e.pdf)
    - a fisheries study gives 726 fishermen lost at sea while trawling, plus 176 killed by tidal waves and wind — [core.ac.uk](https://core.ac.uk/download/33014961.pdf)
- **Phethai, 17 Dec 2018 (IMD report).**
  - Crossed near 16.55°N, 82.25°E, "close to south of Yanam and 40 km south of Kakinada", between 13:30 and 14:30 IST.
  - Strength: a cyclonic storm, 75–85 km/h gusting to 95.
  - Source: [IMD RSMC Phethai report](https://rsmcnewdelhi.imd.gov.in/uploads/report/26/26_963896_phethai.pdf).
  - Press placed landfall at Katrenikona and reported 1–2 deaths — [Down To Earth](https://www.downtoearth.org.in/news/cyclone-phethai-makes-landfall-three-hours-early-kills-1-62512); [The News Minute](https://www.thenewsminute.com/article/cyclone-phethai-claims-two-lives-andhra-weakens-after-making-landfall-93541).
- **Montha, 28 Oct 2025 (severe cyclonic storm).**
  - Landfall: near Kakinada on the evening of 28 Oct (around 19:30), with winds of about 90–100 km/h gusting to 110 km/h, over 3–4 hours — [All India Radio News](https://www.newsonair.gov.in/cyclone-montha-makes-landfall-in-andhra-pradesh-causes-widespread-damage-and-flooding); [Gulf News](https://gulfnews.com/world/asia/india/cyclone-monthas-landfall-continues-near-kakinada-with-up-to-110-kmh-wind-speed-1.500324985).
  - Surge: forecast at about 1 m above the astronomical tide. AP (via KSAT) later reported a surge "up to 10 feet (3 m)" in Kakinada and nearby areas — [KSAT/AP](https://www.ksat.com/news/world/2025/10/29/cyclone-montha-weakens-after-battering-indias-eastern-coast-with-rain-and-wind/).
  - Evacuation: 75,802 people in 1,204 relief camps statewide — [The Logical Indian](https://thelogicalindian.com/cyclone-montha-slams-andhra-pradesh-1-dead-76000-evacuated-as-storm-hit-east-godavari-and-krishna-hard/). 35,114 people evacuated in Kakinada district alone — [Deccan Chronicle](https://www.deccanchronicle.com/southern-states/andhra-pradesh/cyclone-montha-batters-ap-coastline-kills-4-1913251).
  - Deaths: 1 (a tree fall in Konaseema) to 4 (Deccan Chronicle headline) — same sources.
- **The 1996 storm as a benchmark.** Konaseema residents compared Montha with the 1996 storm — [Deccan Chronicle](https://www.deccanchronicle.com/southern-states/andhra-pradesh/montha-hit-konaseema-relieved-vis-vis-1996-severe-cyclonic-storm-1913494).

### Inferences
- **Death-toll arc for the film:**
  - 1787: about 4,000 out of 4,000 at Coringa village level (Parsons)
  - 1839: about 5,000 (Collector) to 20,000 (rumour)
  - 1977: 10,000+
  - 1996: about 1,000–3,000, many of them fishermen at sea without warning
  - 2018 and 2025: single digits
- **Cause of the improvement:** radar tracking, IMD/INCOIS surge forecasts, cyclone shelters and mass evacuation. The improvement rests on warnings and evacuation, not on smaller storms; Montha still reportedly produced up to a 3 m surge.

### Gaps
- **Not researched in this session:**
  - Hudhud (2014): landfall at Visakhapatnam on 12 Oct 2014, about 150 km NE of Kakinada (from background knowledge)
  - Helen (2013): near Machilipatnam, 22 Nov 2013 (from background knowledge)
  - Michaung (2023): near Bapatla, 5 Dec 2023 (from background knowledge)

  All three need confirmation from IMD reports before use. None of them hit Coringa directly.
- **No IMD casualty figures** for 1996 or Montha; the IMD final report on Montha was not retrieved.
- **Shelter numbers:** no source found for the number of NCRMP or IMD cyclone shelters in Kakinada district.

## 5. Population and sea-level / erosion threats

### Takeaway
- **Population (Census 2011):** Koringa village (Tallarevu mandal) had 12,495 people and Kakinada Municipal Corporation had 312,538, with the urban agglomeration at about 384,000–443,000. No newer census exists; India's next census was scheduled for 2026–27.
- **Erosion:** Hope Island and the Kakinada spit grew until about the 1930s and are now in an erosion phase. Port dredging and harbour works are blamed for erosion on the island and the mainland, and Uppada beach is retreating about 1.23 m a year.

### Cited Findings
- **Koringa village.** 12,495 people (6,186 male, 6,309 female) in 2011 — [census2011.co.in](https://census2011.co.in/data/village/587732-koringa-andhra-pradesh.html). One site gives 3,282 people in 870 households, which conflicts — [censusindia2011.com](https://www.censusindia2011.com/andhra-pradesh/east-godavari/thallarevu/koringa-population.html). Tallarevu mandal had 82,799 people in 2011 — [citypopulation.de](https://citypopulation.de/en/india/andhrapradesh/admin/kakinada/04930__thallarevu/).
- **Kakinada.**
  - Municipal Corporation: 312,538 people over 30.51 km² in 2011 — [Wikipedia: Kakinada Municipal Corporation](https://en.wikipedia.org/wiki/Kakinada_Municipal_Corporation).
  - Corporation plus outgrowths: 384,182 — [citypopulation.de](https://Citypopulation.de/en/india/andhrapradesh/east_godavari/2841410000__kakinada/).
  - Urban agglomeration: 443,028 — [census2011.co.in](https://www.census2011.co.in/data/town/802955-kakinada-andhra-pradesh.html).
- **Hope Island erosion (remote sensing).** IRS-1D LISS-III imagery showed erosion at one section of the island (Tripathi & Rao, Int. J. Remote Sensing 22(5), 2001) — [Ingenta](https://www.ingentaconnect.com/content/tandf/tres/2001/00000022/00000005/art00015).
- **Erosion phase.** The whole Gautami-Godavari bay-estuary area is now eroding except at the Nilarevu mouth (2001) — [HAL hal-04103404](https://openpolar.no/Record/ftccsdartic:oai:HAL:hal-04103404v1).
- **Spit history.** A 17-km spit had formed by 1889, and the northern Kakinada coast eroded in 1864–1878 — [ACRS 2011](https://a-a-r-s.org/proceeding/ACRS2011/Session/Paper/P_677_9-5-14.pdf).
- **Causes cited.** A 1992 CWPRS Pune study blamed the island for continuing erosion (it blocks wave movement), along with the Vakalapudi fishing harbour and the deep-water port berths. About 600 acres of Kakinada land were eroded by the sea (news clipping, undated) — [India Environment Portal](https://indiaenvironmentportal.org.in/news-clippings/600-acre-land-in-kakinada-eroded-by-sea).
- **Uppada.** Uppada beach is receding 1.23 m a year since 1989, attributed to Hope Island's growth (Lok Sabha answer) — [eparlib.sansad.in](https://eparlib.sansad.in/bitstream/123456789/2991728/1/3394.pdf).
- **Dredging.** Kakinada port dredging is said to have aggravated erosion on Hope Island — [Wikipedia: Hope Island (India)](https://en.wikipedia.org/wiki/Hope_Island_(India)).

### Inferences
- **Contested causes.** Hope Island both shelters Kakinada port and, by blocking alongshore sediment and waves, feeds erosion to the north (Uppada). The film should present that as a tension, not a single cause.
- **Sea-level rise.** Any rise compounds surge risk because surges ride on a higher base. I did not find a Kakinada-specific projection.

### Gaps
- **Sea-level rise figures:** no Kakinada-specific projection or tide-gauge trend found (e.g. PSMSL Visakhapatnam/Kakinada trend, or an IPCC AR6 regional value). INCOIS coastal vulnerability index maps exist but were not retrieved.
- **Recent shoreline studies:** none from the 2020s for Hope Island or the spit; most quantitative work dates to 2001–2011.
- **Population after 2011:** only projections exist, and none were retrieved.
