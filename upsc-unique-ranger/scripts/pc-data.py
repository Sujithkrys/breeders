"""Parliamentary constituency boundaries for undivided Andhra Pradesh (today AP 25 + Telangana 17 = 42 PCs),
from DataMeet's maps repo (CC BY 4.0):
  pcs-ap-ts.json    current boundaries (2008 delimitation; docs/data/geojson/pc_14.geojson, ST_NAME "AP")
  pcs-ap-old.json   boundaries before the 2008 delimitation (ECI shapefile eci/PC_Data/States/S01: Bobbili, Tenali,
                    Siddipet, Miryalguda... constituencies abolished in 2008)
Projected like states.json (x = (lon - 62) * cos 22°, y = lat - 2).
Run: PYTHONPATH=/tmp/upsc-pylib python3 scripts/pc-data.py"""
import json, math, os, urllib.request
import shapefile
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "..", "public", "geo")
C = "/tmp/upsc-geo-cache/pc"; os.makedirs(C, exist_ok=True)
for ext in ("shp", "shx", "dbf"):
    p = f"{C}/S01_PC.{ext}"
    if not os.path.exists(p):
        urllib.request.urlretrieve(f"https://raw.githubusercontent.com/datameet/maps/master/eci/PC_Data/States/S01/S01_PC.{ext}", p)
COSL = math.cos(math.radians(22))
r = shapefile.Reader(f"{C}/S01_PC", encoding="latin1", encodingErrors="ignore")
pcs = []
for sr in r.shapeRecords():
    rec = sr.record.as_dict(); sh = sr.shape
    parts = list(sh.parts) + [len(sh.points)]
    rings = []
    for i in range(len(parts) - 1):
        ring = sh.points[parts[i]:parts[i + 1]]
        step = max(1, len(ring) // 400)
        rings.append([[round((lo - 62) * COSL, 4), round(la - 2, 4)] for lo, la in ring[::step]])
    pcs.append({"name": rec["PC_NAME"].strip().title(), "no": rec["PC_NO"], "rings": rings})
json.dump({"source": "ECI via DataMeet (CC BY 4.0), boundaries before the 2008 delimitation", "pcs": pcs}, open(os.path.join(OUT, "pcs-ap-old.json"), "w"), separators=(",", ":"))
print(len(pcs), "old PCs")

# current boundaries
g = f"{C}/pc_14.geojson"
if not os.path.exists(g):
    urllib.request.urlretrieve("https://raw.githubusercontent.com/datameet/maps/master/docs/data/geojson/pc_14.geojson", g)
cur = []
for f in json.load(open(g))["features"]:
    if f["properties"]["ST_NAME"] != "AP":
        continue
    geom = f["geometry"]; polys = geom["coordinates"] if geom["type"] == "MultiPolygon" else [geom["coordinates"]]
    rings = []
    for poly in polys:
        ring = poly[0]; step = max(1, len(ring) // 400)
        rings.append([[round((lo - 62) * COSL, 4), round(la - 2, 4)] for lo, la, *_ in ring[::step]])
    cur.append({"name": f["properties"]["PC_NAME"], "rings": rings})
json.dump({"source": "DataMeet pc_14 (CC BY 4.0), 2008 delimitation boundaries", "pcs": cur}, open(os.path.join(OUT, "pcs-ap-ts.json"), "w"), separators=(",", ":"))
print(len(cur), "current PCs")
