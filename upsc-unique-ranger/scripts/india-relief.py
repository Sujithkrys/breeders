"""Build the India relief data used by every map shot.

Outputs (in public/geo/):
  india-height.png   16-bit greyscale heightmap, metres = value * HSCALE (sea and outside India = 0)
  india-mask.png     8-bit mask, 255 inside India
  india-mesh.png     the same height, MESH_W wide, packed for the browser: R*256+G = value, B = mask
  india-outline.json projected outline rings + grid metadata

Sources (both open data):
  - Boundary: Natural Earth 10m admin-0 countries, India point of view
    (ne_10m_admin_0_countries_ind), public domain. It shows India's external boundary
    as India claims it, including all of Jammu & Kashmir and Ladakh.
    Before publishing, compare the outline against the Survey of India political map.
  - Elevation: AWS Terrain Tiles (Terrarium encoding), zoom 6.
    Attribution is required, see public/geo/CREDITS.md.

Projection: equirectangular around 22N (x = lon * cos 22deg, y = lat), good enough for one country.

Run:  python3 -I scripts/india-relief.py   (from upsc-unique-ranger/)
"""
import io
import json
import math
import os
import sys
import urllib.request

import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "public", "geo")
CACHE = os.path.join("/tmp", "upsc-geo-cache")
os.makedirs(OUT, exist_ok=True)
os.makedirs(CACHE, exist_ok=True)

NE_URL = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_countries_ind.geojson"
TILE_URL = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"
Z = 6
LON0, LON1, LAT0, LAT1 = 67.5, 98.5, 5.5, 37.6
COSL = math.cos(math.radians(22))
W = 2400  # output width in px
HSCALE = 0.2  # metres per 16-bit step (max 13,107 m)
MESH_W = 900  # width of the mesh-ready heightmap


def fetch(url, path):
    if not os.path.exists(path):
        print("get", url)
        with urllib.request.urlopen(url, timeout=120) as r:
            data = r.read()
        with open(path, "wb") as f:
            f.write(data)
    with open(path, "rb") as f:
        return f.read()


def india_rings():
    gj = json.loads(fetch(NE_URL, os.path.join(CACHE, "ne_ind.geojson")))
    feats = [f for f in gj["features"] if f["properties"].get("ADM0_A3") == "IND"]
    if len(feats) != 1:
        sys.exit(f"expected one India feature, got {len(feats)}")
    g = feats[0]["geometry"]
    polys = g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
    return polys  # list of polygons, each [outer, *holes] in lon/lat


def tile_xy(lon, lat, z):
    n = 2**z
    x = (lon + 180) / 360 * n
    y = (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n
    return x, y


def main():
    polys = india_rings()

    # output grid
    H = round(W * (LAT1 - LAT0) / ((LON1 - LON0) * COSL))
    def to_px(lon, lat):
        return ((lon - LON0) / (LON1 - LON0) * W, (LAT1 - lat) / (LAT1 - LAT0) * H)

    # mask
    mask = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(mask)
    for poly in polys:
        d.polygon([to_px(*p) for p in poly[0]], fill=255)
        for hole in poly[1:]:
            d.polygon([to_px(*p) for p in hole], fill=0)
    mask.save(os.path.join(OUT, "india-mask.png"))

    # elevation mosaic in web-mercator tile space
    x0, y0 = tile_xy(LON0, LAT1, Z)
    x1, y1 = tile_xy(LON1, LAT0, Z)
    tx0, ty0, tx1, ty1 = int(x0), int(y0), int(x1), int(y1)
    mos = np.zeros(((ty1 - ty0 + 1) * 256, (tx1 - tx0 + 1) * 256), np.float32)
    for ty in range(ty0, ty1 + 1):
        for tx in range(tx0, tx1 + 1):
            raw = fetch(TILE_URL.format(z=Z, x=tx, y=ty), os.path.join(CACHE, f"t{Z}_{tx}_{ty}.png"))
            a = np.asarray(Image.open(io.BytesIO(raw)).convert("RGB"), np.float32)
            e = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
            mos[(ty - ty0) * 256:(ty - ty0 + 1) * 256, (tx - tx0) * 256:(tx - tx0 + 1) * 256] = e

    # resample to the equirectangular grid (bilinear)
    lons = LON0 + (np.arange(W) + 0.5) / W * (LON1 - LON0)
    lats = LAT1 - (np.arange(H) + 0.5) / H * (LAT1 - LAT0)
    n = 2**Z
    fx = ((lons + 180) / 360 * n - tx0) * 256 - 0.5
    fy = ((1 - np.arcsinh(np.tan(np.radians(lats))) / np.pi) / 2 * n - ty0) * 256 - 0.5
    X, Y = np.meshgrid(fx, fy)
    xi = np.clip(np.floor(X).astype(int), 0, mos.shape[1] - 2)
    yi = np.clip(np.floor(Y).astype(int), 0, mos.shape[0] - 2)
    ax, ay = X - xi, Y - yi
    h = (mos[yi, xi] * (1 - ax) * (1 - ay) + mos[yi, xi + 1] * ax * (1 - ay)
         + mos[yi + 1, xi] * (1 - ax) * ay + mos[yi + 1, xi + 1] * ax * ay)
    m = np.asarray(mask, np.float32) / 255
    h = np.clip(h, 0, None) * m
    Image.fromarray(np.clip(h / HSCALE, 0, 65535).astype(np.uint16)).save(os.path.join(OUT, "india-height.png"))

    # mesh-ready copy: browsers decode PNGs at 8 bits, so pack the height into R (high byte) + G (low byte)
    # and the mask into B, at MESH_W wide (area-averaged)
    mh = round(MESH_W * H / W)
    hs = np.asarray(Image.fromarray(h.astype(np.float32), "F").resize((MESH_W, mh), Image.BOX))
    ms = np.asarray(mask.resize((MESH_W, mh), Image.BOX))
    v = np.clip(hs / HSCALE, 0, 65535).astype(np.uint16)
    rgb = np.stack([(v >> 8).astype(np.uint8), (v & 255).astype(np.uint8), ms.astype(np.uint8)], -1)
    Image.fromarray(rgb, "RGB").save(os.path.join(OUT, "india-mesh.png"))

    # projected outline: x = (lon-LON0)*COSL, y = lat-LAT0  (degrees of latitude as the unit)
    rings = []
    for poly in polys:
        outer = poly[0]
        if len(outer) < 8:
            continue
        rings.append([[round((lo - LON0) * COSL, 4), round(la - LAT0, 4)] for lo, la in outer])
    meta = {
        "grid": {"w": W, "h": H, "lon0": LON0, "lon1": LON1, "lat0": LAT0, "lat1": LAT1, "cosLat": COSL},
        "extent": {"x": (LON1 - LON0) * COSL, "y": LAT1 - LAT0},
        "heightScale": HSCALE,
        "maxHeight": float(h.max()),
        "rings": rings,
    }
    with open(os.path.join(OUT, "india-outline.json"), "w") as f:
        json.dump(meta, f)
    print(f"grid {W}x{H}, max height {h.max():.0f} m, {len(rings)} rings")


if __name__ == "__main__":
    main()
