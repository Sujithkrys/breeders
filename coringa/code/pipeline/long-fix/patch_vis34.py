import re
p = "D:/Breeders/kathavitu/coringa/src/Real.tsx"
s = open(p, encoding="utf-8").read()
# --- treasure: money bags left out on the open plain at night, sepoys lying across them in the rain (Piddington p. 408)
a0 = s.index("const TreasureScene: React.FC<SceneProps> = ({ ka, t }) => {")
a1 = s.index("\n};\n", a0) + 4
s = s[:a0] + r'''const TreasureScene: React.FC<SceneProps> = ({ ka, t }) => {
  const storm = useStorm(ka);
  if (!storm) return null;
  const r = rnd(321);
  const bags = Array.from({ length: 16 }, (_, i) => [-2.4 + (i % 4) * 1.1 + (r() - 0.5) * 0.3, 0.32, -1.2 + Math.floor(i / 4) * 0.8 + (r() - 0.5) * 0.2, r() * 3]);
  return <>
    <KalLight a={storm} at={[0, 0, 0, 0, 0.5, 0]} az={2.4} span={30} sun={0.5} exposure={0.52} minEl={0.9} env={0.45} sky={0.4} />
    <Ground tint="#5A5448" />
    {bags.map(([x, y, z, ry], i) => <mesh key={i} position={[x, y, z]} rotation={[0.1, ry, Math.PI / 2 + 0.15]} castShadow receiveShadow><capsuleGeometry args={[0.3, 0.38, 4, 10]} /><meshStandardMaterial color={["#B7A58A", "#A8977C", "#C2B293"][i % 3]} roughness={1} /></mesh>)}
    {[[-1.8, -0.6, 0.1], [0.4, 0.2, -0.15], [-0.6, 1.1, 0.05]].map(([x, z, ry], i) => <group key={"s" + i} position={[x, 0.66, z]} rotation={[0, Math.PI / 2 + ry, 0]}>
      <group rotation={[-Math.PI / 2, 0, 0]}><Labourer action="idle" p={[0, -0.85, 0]} t={0} seed={i + 21} prop={false} tint={{ dhoti: "#E4DCCB", turban: "#B8452E" }} /></group></group>)}
    {[[-14, -18], [12, -22], [22, -6], [-24, 4]].map(([x, z], i) => <group key={"p" + i} position={[x, 0, z]} rotation={[0, 0, -0.45 - 0.05 * Math.sin(t * 2.5 + i)]}><Model name={["cor_palm1", "cor_palm2", "cor_palm3"][i % 3]} force h={10 + i} /></group>)}
    <Rain c={[0, -2, 4]} n={700} w={24} />
  </>;
};
''' + s[a1:]
s = s.replace('{ id: "b3-treasure", Scene: TreasureScene, cam: [4.2, 2.4, 4.2, -0.6, 0.6, -0.8, 40, 0], t: 1, glow: 0.1,',
              '{ id: "b3-treasure", Scene: TreasureScene, cam: [3.6, 2.2, 4.4, -0.6, 0.5, 0, 40, 0], t: 1, haze: [30, 200], hazeColor: "#3E464A", glow: 0.06,', 1)
# --- the small trading boat found 4-5 miles inland near a temple (Onagalo pagoda) - a white shrine beside it
a = 'const SiltOld: React.FC<SceneProps>'
s = s.replace(a, r'''const InlandBoat: React.FC<SceneProps> = (p) => <>
  <JungleScene {...p} />
  <group position={[-9, 0, -6]}>
    <mesh position={[0, 1.6, 0]} castShadow receiveShadow><boxGeometry args={[3.2, 3.2, 3.2]} /><meshStandardMaterial color="#E8E2D4" roughness={0.9} /></mesh>
    {[0, 1, 2, 3].map((k) => <mesh key={k} position={[0, 3.6 + k * 0.7, 0]} castShadow><boxGeometry args={[2.8 - k * 0.6, 0.7, 2.8 - k * 0.6]} /><meshStandardMaterial color="#EDE7DA" roughness={0.9} /></mesh>)}
    <mesh position={[0, 6.6, 0]}><sphereGeometry args={[0.35, 12, 12]} /><meshStandardMaterial color="#D8C9A0" /></mesh>
    <mesh position={[0, 1.0, 1.62]}><planeGeometry args={[0.9, 1.8]} /><meshStandardMaterial color="#2E2A26" /></mesh>
  </group>
</>;
''' + a, 1)
s = s.replace('wideOf("f38", "b3-inland",', 'wideOf("f38", "b3-inland",', 1)
i = s.index('"b3-inland"'); j = s.index("),", i)
seg = s[i:j]
if "Scene: InlandBoat" not in seg:
    s = s[:j] + s[j:j].replace("", "") + s[j:]
    s = s.replace('{ cam: [-14, 2.2, 22, 2, 3, 0, 36, 0] }),', '{ Scene: InlandBoat, cam: [-2, 2.4, 26, -4, 3, -2, 38, 0] }),', 1)
# --- subtitles for the new lines
def sub(look, new_sub, cols=None, top=None):
    global s
    i = s.index(f'"{look}"'); j = s.index("<LCaps", i); k = s.index("/>", j); tag = s[j:k]
    tag = re.sub(r'sub="[^"]*"', f'sub="{new_sub}"', tag)
    if top: tag = re.sub(r'top="[^"]*"', f'top="{top}"', tag) if 'top="' in tag else tag.replace("<LCaps", f'<LCaps top="{top}"', 1)
    s = s[:j] + tag + s[k:]
    if cols:
        a = s.rfind("<Numbers", i, j); b = s.index("/>", a)
        s = s[:a] + re.sub(r"cols=\{\[.*\]\}", "cols={" + cols + "}", s[a:b], flags=re.S) + s[b:]
sub("b3-told", "ఆయన రాసిన పుస్తకంలో, ఈ ఊరి గురించి ఒక కథ ఉంది —")
sub("b3-treasure", "ఖజానా బయట మైదానంలో… కాపలా సిపాయిలు పాక్కుంటూ వచ్చి *డబ్బు సంచుల మీద* పడుకున్నారు.", top="SAMALKOT · RS 1,50,000 · 16 NOV 1839")
sub("b3-jungle", "'నదిలో ఉన్న ప్రతి ఓడ… ఒడ్డున, *అడవిలో* పడి ఉంది' అని అక్కడి నుంచి ఒకాయన రాశాడు.")
sub("b4-shelter", "ఈసారి రాష్ట్రమంతా దాదాపు *రెండు లక్షల మందిని* ముందే షెల్టర్లకి తరలించారు.")
sub("b4-shelter2", "చనిపోయింది ముగ్గురు. ప్రాణ నష్టం… వేళ్ల మీద లెక్కపెట్టేంత.", cols='[["~2 లక్షలు", "తరలింపు"], ["3", "ప్రాణ నష్టం"]]')
sub("b4-changed", "సముద్రం మారలేదు. మారింది మనం — హెచ్చరికలు, తరలింపు, *ఈ మడ అడవులు.*")
sub("b4-1787", "1787 లో కోరంగి ప్రజలకి హెచ్చరికలు లేవు, షెల్టర్లు లేవు.")
open(p, "w", encoding="utf-8").write(s)
# --- Montha map: track ends at landfall near Narsapur (IMD), Kakinada marked; caption = the new line
p = "D:/Breeders/kathavitu/districts/src/Looks.tsx"
t = open(p, encoding="utf-8").read()
a = 'const tr = [[86.0, 13.0], [84.7, 14.4], [83.6, 15.7], [82.4, 16.85]].map(([a, b]) => P(a, b));\n    const k = P(82.24, 16.96), sh = "0 3px 14px rgba(0,0,0,0.85)";'
assert a in t
t = t.replace(a, 'const tr = [[85.6, 12.6], [84.4, 14.0], [83.0, 15.4], [81.75, 16.42]].map(([a, b]) => P(a, b));\n    const k = P(81.72, 16.43), kk = P(82.24, 16.96), sh = "0 3px 14px rgba(0,0,0,0.85)";', 1)
a = '<div style={{ position: "absolute", right: W - k.x + 30, top: k.y - 34, fontFamily: FONT, fontWeight: 800, fontSize: 52, color: "#fff", textShadow: sh }}>Kakinada</div>'
assert a in t
t = t.replace(a, '<div style={{ position: "absolute", right: W - k.x + 30, top: k.y - 34, fontFamily: FONT, fontWeight: 800, fontSize: 52, color: "#fff", textShadow: sh }}>Narsapur</div>\n      <div style={{ position: "absolute", left: kk.x - 10, top: kk.y - 10, width: 20, height: 20, borderRadius: 10, background: "#fff" }} />\n      <div style={{ position: "absolute", left: kk.x + 22, top: kk.y - 28, fontFamily: FONT, fontWeight: 700, fontSize: 40, color: "rgba(255,255,255,0.85)", textShadow: sh }}>Kakinada</div>', 1)
a = 'sub="మోంథా తుఫాన్ ఇదే తీరాన్ని తాకింది. పది అడుగుల వరకు ఉప్పెన అని వార్తలు."'
assert a in t
t = t.replace(a, 'sub="2025 అక్టోబర్ లో మోంథా తుఫాన్ ఈ *గోదావరి తీరాన్ని* దాటింది."', 1)
open(p, "w", encoding="utf-8").write(t)
print("ok")
