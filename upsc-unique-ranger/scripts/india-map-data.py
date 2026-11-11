"""Build the data for the coloured India map (region terrain + satellite colour + states).

Outputs (public/geo/):
  region-height.png   whole region, land AND seafloor, packed for the browser:
                      value = R*256 + G, metres = value * RSCALE - ROFFSET; B = India mask (255 inside)
  region-sat.jpg      NASA Blue Marble Next Generation true colour, same lon/lat box (equirectangular)
  states.json         36 states/UTs (DataMeet, CC BY 4.0), projected, simplified, with type and label point
  india-composite.json  India outline (DataMeet composite, CC BY 4.0), projected

Projection (same as india-relief.py but over a bigger box): x = (lon - LON0) * cos(22°), y = lat - LAT0.

Needs: numpy, Pillow, pyshp  (pip install --target /tmp/upsc-pylib pyshp; PYTHONPATH=/tmp/upsc-pylib)
Run:   python3 scripts/india-map-data.py   (from upsc-unique-ranger/)
"""
import io
import json
import math
import os
import urllib.request

import numpy as np
import shapefile  # pyshp
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "public", "geo")
CACHE = "/tmp/upsc-geo-cache"
DM = os.path.join(CACHE, "datameet")
os.makedirs(DM, exist_ok=True)

LON0, LON1, LAT0, LAT1 = 62.0, 100.0, 2.0, 40.0
COSL = math.cos(math.radians(22))
MESH_W = 1400
SAT_W = 4096
RSCALE, ROFFSET = 0.35, 11000.0
Z = 6
TILE_URL = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"
GIBS = ("https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.3.0"
        "&LAYERS=BlueMarble_NextGeneration&STYLES=&CRS=EPSG:4326&BBOX={lat0},{lon0},{lat1},{lon1}"
        "&WIDTH={w}&HEIGHT={h}&FORMAT=image/jpeg")
DM_RAW = "https://raw.githubusercontent.com/datameet/maps/master/"
UTS = {"Andaman & Nicobar", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Jammu & Kashmir",
       "Ladakh", "Lakshadweep", "Puducherry"}


def fetch(url, path):
    if not os.path.exists(path):
        print("get", url[:100])
        req = urllib.request.Request(url, headers={"User-Agent": "UPSCUniqueRanger-maps/1.0"})
        with urllib.request.urlopen(req, timeout=300) as r:
            data = r.read()
        with open(path, "wb") as f:
            f.write(data)
    with open(path, "rb") as f:
        return f.read()


def proj(lon, lat):
    return [round((lon - LON0) * COSL, 4), round(lat - LAT0, 4)]


def simplify(pts, tol):
    """Douglas-Peucker on a list of [x, y]. Closed rings are split at their farthest point first."""
    if len(pts) < 4:
        return pts
    if pts[0] == pts[-1]:
        a = np.array(pts)
        k = int(np.argmax(np.hypot(*(a - a[0]).T)))
        return _dp(pts[:k + 1], tol)[:-1] + _dp(pts[k:], tol)
    return _dp(pts, tol)


def _dp(pts, tol):
    if len(pts) < 3:
        return [list(p) for p in pts]
    a = np.array(pts)
    keep = np.zeros(len(a), bool); keep[0] = keep[-1] = True
    stack = [(0, len(a) - 1)]
    while stack:
        s, e = stack.pop()
        if e <= s + 1:
            continue
        p, q = a[s], a[e]
        d = q - p; n = math.hypot(*d) or 1e-12
        seg = a[s + 1:e]
        dist = np.abs(d[0] * (seg[:, 1] - p[1]) - d[1] * (seg[:, 0] - p[0])) / n
        i = int(np.argmax(dist))
        if dist[i] > tol:
            k = s + 1 + i; keep[k] = True
            stack += [(s, k), (k, e)]
    return a[keep].round(4).tolist()


def ring_area(r):
    a = np.array(r)
    return 0.5 * abs(np.dot(a[:, 0], np.roll(a[:, 1], 1)) - np.dot(a[:, 1], np.roll(a[:, 0], 1)))


def main():
    W = MESH_W
    H = round(W * (LAT1 - LAT0) / ((LON1 - LON0) * COSL))
    to_px = lambda lon, lat: ((lon - LON0) / (LON1 - LON0) * W, (LAT1 - lat) / (LAT1 - LAT0) * H)

    # --- India outline (DataMeet composite) and mask
    comp = json.loads(fetch(DM_RAW + "Country/india-composite.geojson", os.path.join(DM, "india-composite.geojson")))
    polys = []
    for f in comp["features"]:
        g = f["geometry"]
        polys += g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
    mask = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(mask)
    out_rings = []
    for poly in polys:
        d.polygon([to_px(*p[:2]) for p in poly[0]], fill=255)
        for hole in poly[1:]:
            d.polygon([to_px(*p[:2]) for p in hole], fill=0)
        r = simplify([proj(*p[:2]) for p in poly[0]], 0.004)
        if len(r) >= 4 and ring_area(r) > 0.0004:
            out_rings.append(r)
    with open(os.path.join(OUT, "india-composite.json"), "w") as f:
        json.dump({"rings": out_rings}, f)

    # --- terrain incl. seafloor
    def txy(lon, lat):
        n = 2**Z
        return (lon + 180) / 360 * n, (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n
    x0, y0 = txy(LON0, LAT1); x1, y1 = txy(LON1, LAT0)
    tx0, ty0, tx1, ty1 = int(x0), int(y0), int(x1), int(y1)
    mos = np.zeros(((ty1 - ty0 + 1) * 256, (tx1 - tx0 + 1) * 256), np.float32)
    for ty in range(ty0, ty1 + 1):
        for tx in range(tx0, tx1 + 1):
            raw = fetch(TILE_URL.format(z=Z, x=tx, y=ty), os.path.join(CACHE, f"t{Z}_{tx}_{ty}.png"))
            a = np.asarray(Image.open(io.BytesIO(raw)).convert("RGB"), np.float32)
            mos[(ty - ty0) * 256:(ty - ty0 + 1) * 256, (tx - tx0) * 256:(tx - tx0 + 1) * 256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
    lons = LON0 + (np.arange(W) + 0.5) / W * (LON1 - LON0)
    lats = LAT1 - (np.arange(H) + 0.5) / H * (LAT1 - LAT0)
    n = 2**Z
    fx = ((lons + 180) / 360 * n - tx0) * 256 - 0.5
    fy = ((1 - np.arcsinh(np.tan(np.radians(lats))) / np.pi) / 2 * n - ty0) * 256 - 0.5
    X, Y = np.meshgrid(fx, fy)
    xi = np.clip(np.floor(X).astype(int), 0, mos.shape[1] - 2); yi = np.clip(np.floor(Y).astype(int), 0, mos.shape[0] - 2)
    ax, ay = X - xi, Y - yi
    h = (mos[yi, xi] * (1 - ax) * (1 - ay) + mos[yi, xi + 1] * ax * (1 - ay) + mos[yi + 1, xi] * (1 - ax) * ay + mos[yi + 1, xi + 1] * ax * ay)
    v = np.clip((h + ROFFSET) / RSCALE, 0, 65535).astype(np.uint16)
    m = np.asarray(mask)
    Image.fromarray(np.stack([(v >> 8).astype(np.uint8), (v & 255).astype(np.uint8), m], -1), "RGB").save(os.path.join(OUT, "region-height.png"))

    # --- satellite colour
    sh = round(SAT_W * (LAT1 - LAT0) / (LON1 - LON0))
    raw = fetch(GIBS.format(lat0=LAT0, lon0=LON0, lat1=LAT1, lon1=LON1, w=SAT_W, h=sh), os.path.join(CACHE, f"bm_{SAT_W}.jpg"))
    Image.open(io.BytesIO(raw)).convert("RGB").save(os.path.join(OUT, "region-sat.jpg"), quality=90)

    # --- states
    for ext in ("shp", "shx", "dbf", "prj"):
        fetch(DM_RAW + f"States/Admin2.{ext}", os.path.join(DM, f"Admin2.{ext}"))
    r = shapefile.Reader(os.path.join(DM, "Admin2"))
    states = []
    for sr in r.shapeRecords():
        name = sr.record[0]
        shp = sr.shape
        parts = list(shp.parts) + [len(shp.points)]
        rings = [shp.points[parts[i]:parts[i + 1]] for i in range(len(parts) - 1)]
        out = []
        for ring in rings:
            pr = simplify([proj(*p) for p in ring], 0.003)
            if len(pr) >= 4 and ring_area(pr) > 0.0002:
                out.append(pr)
        # label point: centroid of the largest ring
        big = max(out, key=ring_area)
        a = np.array(big)
        states.append({"name": name, "ut": name in UTS, "rings": out, "label": a.mean(0).round(3).tolist()})
    meta = {"grid": {"w": W, "h": H, "lon0": LON0, "lon1": LON1, "lat0": LAT0, "lat1": LAT1, "cosLat": COSL},
            "extent": {"x": (LON1 - LON0) * COSL, "y": LAT1 - LAT0}, "rscale": RSCALE, "roffset": ROFFSET, "states": states}
    with open(os.path.join(OUT, "states.json"), "w") as f:
        json.dump(meta, f, separators=(",", ":"))
    print(f"region {W}x{H}, height {h.min():.0f}..{h.max():.0f} m, {len(states)} states/UTs ({sum(s['ut'] for s in states)} UTs), {len(out_rings)} outline rings")


CONFEDERACY = {"South Carolina", "Mississippi", "Florida", "Alabama", "Georgia", "Louisiana", "Texas", "Virginia",
               "Arkansas", "North Carolina", "Tennessee"}


def us_states():
    """Lower-48 US states (Natural Earth 1:50m, public domain) with the 11 Confederate states marked.
    Borders are TODAY's: West Virginia was part of Virginia in 1861, and the West was mostly territories."""
    url = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_1_states_provinces.geojson"
    gj = json.loads(fetch(url, os.path.join(CACHE, "ne_50m_admin1.geojson")))
    lon0, lat0, cosl = -125.0, 24.0, math.cos(math.radians(37))
    out = []
    for f in gj["features"]:
        pr = f["properties"]
        if pr.get("adm0_a3") != "USA" or pr.get("name") in ("Alaska", "Hawaii"):
            continue
        g = f["geometry"]
        polys = g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
        rings = []
        for poly in polys:
            r = simplify([[round((lo - lon0) * cosl, 4), round(la - lat0, 4)] for lo, la in poly[0]], 0.02)
            if len(r) >= 4 and ring_area(r) > 0.02:
                rings.append(r)
        if rings:
            out.append({"name": pr["name"], "csa": pr["name"] in CONFEDERACY, "rings": rings})
    with open(os.path.join(OUT, "us-states.json"), "w") as f:
        json.dump({"extent": {"x": 59 * cosl, "y": 26}, "states": out}, f, separators=(",", ":"))
    print(f"US: {len(out)} states, {sum(s['csa'] for s in out)} Confederate")


if __name__ == "__main__":
    us_states()
    main()
