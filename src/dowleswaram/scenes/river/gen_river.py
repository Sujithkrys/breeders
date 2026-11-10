# Paints the Godavari at Dowleswaram as it was in 1847-52, one set per stage of the works, for scenes/river.
# Shape only from the real data: the river-bed outline from public/dowleswaram/geo/river_mask.png (open water + bare
# sand of today's bed), the banks' relief from the Copernicus DEM. Everything else is drawn here: dry-season sand,
# the lankas (islands) as in the 1848-49 works map (Walch I, plate facing p.102 = ref 07), fields, villages, and,
# per stage, where the water actually is and where the works stand (facts.md 3c/3d).
# Output (public/dowleswaram/river/): ground_<s>.jpg, water_<s>.jpg (colour) + watera_<s>.png (alpha),
# hgt_<s>.f32 + wat_<s>.f32 (terrain / water surface, metres ASL, 641x641 over the core box), lay_<s>.json (works),
# far_<dry|flood>.jpg + far_hgt.f32 (the whole 17 km DEM box, coarser), common.json (trees, huts).
# Local metres as scenes/Branches.tsx: x east, z south, origin lon 81.765 lat 16.945. Row 0 of every map = north.
# Run: python -I gen_river.py [stage ...]
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd

GEO = "D:/Breeders/public/dowleswaram/geo"
OUT = "D:/Breeders/public/dowleswaram/river"
os.makedirs(OUT, exist_ok=True)
MLON, MLAT, LONC, LATC = 106487.04, 110574.0, 81.765, 16.945
X0, X1, Z0, Z1 = -6000.0, 6000.0, -4600.0, 7400.0     # core box (12 km square)
NT = 4096                                              # texture px over the core (2.9 m)
NH = 641                                               # height grid vertices over the core (15.6 m)
ll = lambda lon, lat: ((lon - LONC) * MLON, -(lat - LATC) * MLAT)
R = np.random.default_rng(7)

# ---------------------------------------------------------------- geometry (shared with the TS through lay json)
ARMS = {  # west to east, from scenes/Branches.tsx ARMS (lon/lat off Sentinel-2)
    "Vijeswaram": [ll(81.7319, 16.93527), ll(81.7401, 16.93552)],
    "Maddur": [ll(81.7450, 16.93564), ll(81.7493, 16.93564)],
    "Ralli": [ll(81.7547, 16.93618), ll(81.7631, 16.93626)],
    "Dowleswaram": [ll(81.7695, 16.93659), ll(81.7830, 16.93700)],
}
NAMES = list(ARMS)
LINE = [ARMS["Vijeswaram"][0]] + [p for n in NAMES for p in ARMS[n]] + [ARMS["Dowleswaram"][1]]
LX = np.array([p[0] for p in LINE[1:-1]]); LZ = np.array([p[1] for p in LINE[1:-1]])
def zline(x):
    return np.interp(x, LX, LZ)
def arm_pt(n, f):
    a, b = ARMS[n]; return (a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f)

# lankas (islands), 1847: drawn to the works map + today's bed (vegetated, a few metres above the sand)
LANKAS = {
    "Wadava": [(-1500, -4400), (-1250, -3900), (-1100, -3200), (-1050, -2500), (-1150, -1800), (-1400, -1100), (-1650, -700), (-1850, -780), (-2000, -1300), (-2150, -2000), (-2150, -2800), (-1950, -3600), (-1750, -4200)],
    "Maddur": [(-2350, 120), (-2190, 420), (-2120, 800), (-2125, 1080), (-2200, 1500), (-2330, 1900), (-2470, 1720), (-2610, 1300), (-2655, 1040), (-2600, 600)],
    "Bobber": [(-1400, -60), (-1160, 280), (-1090, 700), (-1092, 1060), (-1050, 1600), (-1000, 2500), (-950, 3500), (-1000, 5700), (-1750, 5700), (-1720, 3500), (-1760, 2500), (-1700, 1500), (-1672, 1040), (-1640, 480)],
    "Pichika": [(330, -520), (470, -260), (520, 250), (485, 700), (484, 930), (520, 1300), (430, 1650), (250, 1800), (60, 1500), (-140, 1150), (-205, 970), (-160, 520), (60, 30)],
    "PichikaS": [(1100, 1950), (1500, 2050), (1900, 2400), (2000, 3000), (1950, 3800), (1800, 4600), (1500, 5000), (1200, 4700), (1000, 4000), (950, 3200), (1000, 2500)],
    "WestS": [(-3560, 2450), (-3380, 2600), (-3300, 3100), (-3350, 3650), (-3480, 3700), (-3600, 3200)],
}
HIGH = {"Pichika": [(250, -150), (380, 300), (340, 800)], "Bobber": [(-1380, 400), (-1350, 900)], "PichikaS": [(1500, 3000), (1450, 3800)], "Wadava": [(-1600, -2800), (-1500, -2000)]}
DOWN_BED = [
    [(-3560, 1000), (-3950, 1500), (-4100, 2000), (-4130, 2600), (-4080, 3200), (-3900, 3800), (-3750, 4400), (-3600, 5000), (-3550, 6200), (-3600, 7000), (-2600, 8800), (-2400, 9800), (-1000, 9800), (-1000, 8000), (-1600, 7000), (-2350, 6200), (-2350, 5000), (-2150, 4400), (-2150, 3800), (-2250, 3200), (-2150, 2600), (-1950, 2000), (-1850, 1500), (-1700, 1000)],
    [(-1090, 980), (-1150, 1500), (-1100, 2000), (-800, 2600), (-600, 3000), (-500, 4000), (-200, 5000), (-100, 6200), (1000, 7000), (2500, 8800), (2600, 9800), (4500, 9800), (4000, 8800), (3900, 7000), (2450, 6200), (2500, 5000), (2550, 4000), (2350, 3000), (2400, 2000), (2250, 1500), (2000, 880)],
]
QUARRY = (3400.0, -1900.0)   # Quarry Hill, just east of Dowlaishweram village (ref 07)
VILLAGES = {"Dowleswaram": (2350, 250), "Rajahmundry": (2300, -3600), "Wadapillee": (-3150, -2050), "Vijeswaram": (-4250, 1250), "Bobberlanka": (-1350, 2600), "east2": (3500, 1800), "west2": (-4600, -800), "south": (-4700, 4300), "east3": (3900, -500)}

# ---------------------------------------------------------------- raster helpers
def grid(n, x0=X0, x1=X1, z0=Z0, z1=Z1, centers=True):
    if centers:
        xs = x0 + (np.arange(n) + 0.5) * (x1 - x0) / n; zs = z0 + (np.arange(n) + 0.5) * (z1 - z0) / n
    else:
        xs = np.linspace(x0, x1, n); zs = np.linspace(z0, z1, n)
    X, Z = np.meshgrid(xs.astype(np.float32), zs.astype(np.float32)); return X, Z
def topx(p, n=NT, x0=X0, x1=X1, z0=Z0, z1=Z1):
    return ((p[0] - x0) / (x1 - x0) * n, (p[1] - z0) / (z1 - z0) * n)
def catmull(pts, k=10):
    pts = [np.array(p, float) for p in pts]
    if len(pts) < 3: return [tuple(p) for p in pts]
    P = [pts[0]] + pts + [pts[-1]]; out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        for t in np.linspace(0, 1, k, endpoint=False):
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    out.append(pts[-1]); return [tuple(p) for p in out]
def poly_mask(polys, n=NT, smooth=True, blur=0, **box):
    im = Image.new("L", (n, n), 0); d = ImageDraw.Draw(im)
    for p in polys:
        q = catmull(p + [p[0], p[1]], 8)[: -8] if smooth else p
        d.polygon([topx(v, n, **box) for v in q], fill=255)
    if blur: im = im.filter(ImageFilter.GaussianBlur(blur))
    return np.asarray(im, np.float32) / 255
def line_mask(lines, n=NT, blur=0, **box):
    """lines: [(points, width_m)] -> 0..1"""
    im = Image.new("L", (n, n), 0); d = ImageDraw.Draw(im); sc = n / ((box.get("x1", X1) - box.get("x0", X0)))
    for pts, w in lines:
        q = [topx(v, n, **box) for v in catmull(pts, 12)]
        d.line(q, fill=255, width=max(1, int(round(w * sc))), joint="curve")
        r = w * sc / 2
        for v in (q[0], q[-1]): d.ellipse([v[0] - r, v[1] - r, v[0] + r, v[1] + r], fill=255)
    if blur: im = im.filter(ImageFilter.GaussianBlur(blur))
    return np.asarray(im, np.float32) / 255
def noise(n, cells, seed, octaves=4, aniso=1.0):
    rng = np.random.default_rng(seed); amp, tot = 1.0, 0
    nb = int(min(n, max(256, cells * 2 ** (octaves - 1) * 6)))
    out = np.zeros((nb, nb), np.float32)
    for o in range(octaves):
        c = int(cells * 2 ** o); cz = max(2, int(c * aniso))
        g = rng.standard_normal((cz + 3, c + 3)).astype(np.float32)
        z = nd.zoom(g, ((nb + 3 * nb / cz) / (cz + 3), (nb + 3 * nb / c) / (c + 3)), order=3)[: nb, : nb]
        out += amp * z[:nb, :nb]; tot += amp; amp *= 0.5
    out /= tot
    return out if nb == n else nd.zoom(out, n / nb, order=1)[:n, :n]
def resize(a, n):
    return nd.zoom(a, n / a.shape[0], order=1)
def sm(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t)

# ---------------------------------------------------------------- base: bed, banks, lankas, relief
def load_site():
    info = json.load(open(f"{GEO}/site_dem.json"))
    dem = np.fromfile(f"{GEO}/site_dem.f32", "<f4").reshape(info["rows"], info["cols"])
    mask = np.asarray(Image.open(f"{GEO}/river_mask.png").convert("L"), np.float32) / 255
    return info, dem, mask
INFO, DEM, MASK = load_site()
SX0, SX1 = (INFO["lon0"] - LONC) * MLON, (INFO["lon1"] - LONC) * MLON
SZ0, SZ1 = -(INFO["lat1"] - LATC) * MLAT, -(INFO["lat0"] - LATC) * MLAT
def sample_site(a, X, Z):
    r = (Z - SZ0) / (SZ1 - SZ0) * (a.shape[0] - 1); c = (X - SX0) / (SX1 - SX0) * (a.shape[1] - 1)
    return nd.map_coordinates(a, [r, c], order=1, mode="nearest")

def bed_site():
    """river bed (1) / land (0) over the whole site box at the mask's resolution: today's water + sand, with the
    barrage strip closed and every island filled (the lankas are drawn back in by hand)."""
    m = MASK > 0.5
    n0 = m.shape[0]; xs = SX0 + (np.arange(n0) + 0.5) * (SX1 - SX0) / n0; zs = SZ0 + (np.arange(n0) + 0.5) * (SZ1 - SZ0) / n0
    XX, ZZ = np.meshgrid(xs, zs)
    strip = (np.abs(ZZ - zline(XX)) < 110) & (XX > -3700) & (XX < 2050)     # the modern barrage + its abutments
    up = ZZ < zline(XX) + 40
    box = dict(x0=SX0, x1=SX1, z0=SZ0, z1=SZ1)
    down = poly_mask(DOWN_BED, n0, **box) > 0.5      # below the line: today's sand is patchy, so drawn by hand
    m = (m & up) | strip | (down & ~up) | (down & (np.abs(ZZ - zline(XX)) < 150))
    m = nd.binary_closing(m, np.ones((7, 7)))
    m = nd.binary_fill_holes(m)
    lab, n = nd.label(m); sizes = nd.sum(m, lab, range(1, n + 1)); m = np.isin(lab, 1 + np.where(sizes > 0.05 * sizes.max())[0])
    f = nd.gaussian_filter(m.astype(np.float32), 3)
    return f
BED_SITE = bed_site()

def bed_at(X, Z, n):
    b = sample_site(BED_SITE, X, Z)
    b = b + noise(n, 40, 3, 3) * 0.12 * (X.shape[0] / n)
    return sm(0.42, 0.58, b)

def lanka_masks(n, box={}):
    low = poly_mask(list(LANKAS.values()), n, blur=n / 4096 * 14, **box)
    low = sm(0.3, 0.7, low + noise(n, 70, 13, 3) * 0.35)
    hi = np.zeros_like(low)
    for k, pts in HIGH.items():
        hi = np.maximum(hi, line_mask([(pts, 260)], n, blur=n / 4096 * 30, **box))
    return low, hi * low

BED_ASL = 9.0
def relief(X, Z, n, bed, lk, lkh, smooth_dem=True):
    dem = sample_site(nd.gaussian_filter(DEM, 1.3), X, Z) if smooth_dem else sample_site(DEM, X, Z)
    land = np.maximum(dem, 15.5) + noise(n, 30, 11, 3) * 0.8
    # Quarry Hill: a sandstone hill ~45 m with its worked face to the south-west
    d = np.hypot(X - QUARRY[0], (Z - QUARRY[1]) * 1.25)
    land = np.maximum(land, 16 + 34 * np.exp(-(d / 520) ** 2))
    sand = BED_ASL + noise(n, 22, 5, 4, 0.5) * 0.9 + noise(n, 90, 6, 2, 0.35) * 0.25
    isl = 13.2 + noise(n, 30, 9, 3) * 0.6 + lkh * 5.2
    h = sand * (1 - lk) + isl * lk
    # banks ramp up over ~60 m from the bed edge
    soft = nd.gaussian_filter(bed, n / 4096 * 30)
    ramp = sm(0.0, 0.85, soft)
    h = h * bed + (land - (land - BED_ASL - 1.5) * ramp) * (1 - bed)
    return h

# ---------------------------------------------------------------- colours
def mix(a, b, t):
    t = np.asarray(t, np.float32); t = t[..., None] if np.ndim(t) == 2 else t
    a = np.asarray(a, np.float32)
    return a * (1 - t) + np.asarray(b, np.float32) * t
def C(hexs):
    hexs = hexs.lstrip("#"); return np.array([int(hexs[i:i + 2], 16) for i in (0, 2, 4)], np.float32)

def fields(X, Z, n, seed=1):
    """patchwork of plots (60-140 m) on a slightly rotated grid, dry-season colours, darker bunds"""
    ang = 0.21; u = X * np.cos(ang) + Z * np.sin(ang); v = -X * np.sin(ang) + Z * np.cos(ang)
    w = noise(n, 12, seed + 4, 2) * 40
    cu = np.floor((u + w) / 95.0); cv = np.floor((v - w) / 70.0)
    hsh = (np.sin(cu * 12.9898 + cv * 78.233 + seed) * 43758.5453) % 1.0
    zone = noise(n, 9, seed + 2, 3)                        # broad zones: harvested / stubble / green / fallow
    straw, ochre, green, fallow = C("#B09C68"), C("#9C8659"), C("#77844A"), C("#8F7C5E")
    base = mix(mix(straw, ochre, sm(-0.3, 0.3, noise(n, 14, seed + 3, 2))), green, sm(0.15, 0.55, zone))
    base = mix(base, fallow, sm(-0.25, -0.6, zone) * 0.7)
    jit = (hsh - 0.5)[..., None] * 0.07
    col = base * (1 + jit)
    fu = ((u + w) / 95.0) % 1.0; fv = ((v - w) / 70.0) % 1.0
    bund = (np.minimum(fu, 1 - fu) < 0.025) | (np.minimum(fv, 1 - fv) < 0.03)
    col = mix(col, C("#6E6040"), bund * 0.1)
    hedge = (np.minimum(fv, 1 - fv) < 0.06) & (((np.sin(cu * 3.1 + cv * 1.7) * 999) % 1.0) > 0.8)
    col = mix(col, C("#46502C"), hedge * 0.75)
    col *= (1 + noise(n, 120, seed + 9, 2)[..., None] * 0.05)
    return col

def paint_base(X, Z, n, bed, lk, lkh, h, dry=True):
    sand = mix(C("#E4CDA2"), C("#D2B88C"), sm(-0.4, 0.6, noise(n, 18, 21, 4, 0.45)))
    sand = mix(sand, C("#E2CDA4"), sm(0.2, 0.9, noise(n, 70, 22, 3, 0.3)) * 0.5)
    # ripple streaks along the flow (north-south)
    sand *= (1 + noise(n, 300, 23, 2, 0.12)[..., None] * 0.035)
    ridge = 1 - np.abs(noise(n, 26, 24, 3, 0.3))
    sand = mix(sand, C("#A99474"), sm(0.86, 0.97, ridge) * 0.55)
    ridge2 = 1 - np.abs(noise(n, 60, 25, 2, 0.25))
    sand = mix(sand, C("#E6D3AE"), sm(0.9, 0.98, ridge2) * 0.4)
    # lower sand (near channel level) is damper and darker
    damp = sm(9.4, 8.6, h)
    sand = mix(sand, C("#A48D69"), damp * 0.55)
    scrub = mix(C("#6E6C42"), C("#434C2A"), sm(-0.2, 0.6, noise(n, 60, 31, 3)))
    scrub = mix(scrub, C("#B4A27A"), sm(0.1, 0.7, noise(n, 90, 32, 3)) * 0.45)
    lkedge = sm(0.0, 0.5, lk) * (1 - sm(0.5, 1.0, lk))
    isl = mix(scrub, C("#B9A57A"), lkedge * 0.6)
    land = fields(X, Z, n)
    # bank fringe: scrubby, sandy strip along the river
    fringe = sm(0.0, 0.5, bed) * (1 - sm(0.5, 0.95, bed))
    land = mix(land, C("#7E7650"), sm(0.02, 0.5, nd.gaussian_filter(bed, n / 4096 * 25)) * 0.6)
    col = mix(land, sand, bed)
    col = mix(col, isl, lk)
    col = mix(col, C("#9B8A62"), fringe * 0.3)
    # Quarry Hill: rough pale sandstone on its worked face, scrub on top
    d = np.hypot(X - QUARRY[0], (Z - QUARRY[1]) * 1.25)
    hill = sm(560, 300, d)
    col = mix(col, mix(C("#6C6A44"), C("#8C7F58"), sm(-0.3, 0.4, noise(n, 80, 41, 2))), hill * 0.8)
    face = sm(330, 180, np.hypot(X - (QUARRY[0] - 220), Z - (QUARRY[1] + 170))) * hill
    col = mix(col, mix(C("#C9AE86"), C("#A88C66"), sm(-0.2, 0.4, noise(n, 200, 42, 2))), face * 0.95)
    # villages: packed earth, thatch and tile dots, tree shade
    for name, (vx, vz) in VILLAGES.items():
        r = 260 if name in ("Dowleswaram", "Rajahmundry") else 170
        dv = np.hypot(X - vx, Z - vz) / r + noise(n, 50, sum(map(ord, name)) % 97, 2) * 0.35
        core = sm(1.0, 0.55, dv)
        col = mix(col, C("#8C7556"), core * 0.7)
        dots = (noise(n, 900, sum(map(ord, name)) % 91 + 3, 1) > 0.55) * core
        col = mix(col, C("#5E4A36"), dots * 0.6)
    return col

def save_rgb(a, path, q=90):
    Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), "RGB").save(path, quality=q)

# ---------------------------------------------------------------- stages
FLOW = {   # low-water channel centrelines (dry season), metres
    "east_up": [(1100, -9500), (1000, -6800), (900, -4700), (800, -3600), (550, -2600), (150, -1500), (-250, -700), (-550, 0), (-650, 600)],
    "west_up": [(-2150, -9500), (-2250, -6800), (-2350, -4700), (-2400, -3800), (-2450, -2800), (-2650, -1800), (-2900, -900), (-3050, -100), (-3150, 600), (-3180, 1060)],
    "cross": [(-550, 0), (-1000, -350), (-1600, -450), (-2200, -350), (-2700, -150), (-3050, -100)],
    "ralli_dn": [(-650, 600), (-640, 980), (-520, 1600), (-250, 2400), (100, 3200), (400, 4200), (600, 5500), (900, 6300), (1800, 7800), (3000, 9800)],
    "vij_dn": [(-3180, 1060), (-3150, 1600), (-3000, 2300), (-2900, 3000), (-3000, 3800), (-3250, 4600), (-3400, 5500), (-3300, 6300), (-2500, 7800), (-1800, 9800)],
    "dow_dn": [(1400, 930), (1500, 1500), (2050, 2400), (2150, 3200), (2100, 4200), (1950, 5500), (2300, 6300), (3000, 7800), (3600, 9800)],
    "dow_up": [(150, -1500), (600, -800), (1000, -100), (1150, 500), (1250, 900), (1400, 930)],
    "mad_up": [(-1000, -350), (-1450, 100), (-1800, 550), (-1900, 1040)],
    "mad_dn": [(-1900, 1040), (-2000, 1600), (-2300, 2200), (-2700, 2700), (-2900, 3000)],
}
def F(name, a=0, b=None):
    return FLOW[name][a:b]

def wall(name, f0, f1, h, state="built"):
    return {"arm": name, "f0": f0, "f1": f1, "h": h, "state": state}

RING_DOW = [(470, 700), (1000, 650), (1600, 640), (1960, 700), (2000, 900), (1960, 1180), (1500, 1230), (1000, 1240), (560, 1200), (470, 950)]
RING_MAD = [(-2140, 800), (-1900, 760), (-1660, 800), (-1650, 1030), (-1660, 1300), (-1900, 1340), (-2140, 1300), (-2145, 1040)]
RING_VIJ = [(-3560, 820), (-3100, 760), (-2650, 790), (-2620, 1050), (-2650, 1320), (-3100, 1370), (-3560, 1330), (-3590, 1070)]
def closed(p):
    return p + [p[0], p[1]]

def stage_def(s):
    """returns dict: channels [(pts, width, level)], pools [(poly, level)], walls, sand dams, rough dams, misc"""
    d = {"backwater": [], "channels": [], "pools": [], "walls": [], "sand": [], "rough": [], "foam": [], "drain": [], "fill_up": None, "flood": None, "jets": []}
    if s == "1847":
        d["channels"] += [(F("east_up"), 140, 9.45), (F("ralli_dn"), 130, 9.25), (F("west_up"), 90, 9.45), (F("vij_dn"), 90, 9.25),
                          (F("dow_up"), 110, 9.45), (F("dow_dn"), 110, 9.25), (F("cross", 0, 3), 70, 9.45), (F("mad_up"), 70, 9.4), (F("mad_dn"), 70, 9.25)]
        d["pools"] += [([(-3000, 2350), (-2850, 2500), (-2950, 2700), (-3100, 2550)], 9.2), ([(1700, 1700), (1900, 1800), (1850, 2100), (1650, 1950)], 9.2)]
    if s == "1848":
        # Dowleswaram + Maddur arms enclosed by sand dams and dry; Ralli shut by a rough-stone dam; flow -> Vijeswaram
        d["channels"] += [(F("east_up"), 140, 10.2), (F("west_up"), 100, 9.8), (F("cross"), 130, 9.7), (F("vij_dn"), 160, 9.3), (F("ralli_dn", 1), 55, 9.2),
                          ([(150, -1500), (600, -800), (1000, -100), (1150, 450), (1200, 600)], 110, 10.15), ([(-1000, -350), (-1450, 100), (-1750, 500), (-1880, 720)], 80, 9.9)]
        d["backwater"] += [([(-1300, 0), (-700, -300), (100, -200), (-100, 700), (-190, 905), (-1095, 915)], 10.0, 0.0012)]
        d["sand"] += [closed(RING_DOW), closed(RING_MAD)]
        d["rings"] = [RING_DOW, RING_MAD]
        d["rough"] += [{"pts": [(-1100, 912), (-190, 905)], "top": 10.5, "seep": True}]
        d["walls"] += [wall("Dowleswaram", 0.0, 0.62, 0.75), wall("Dowleswaram", 0.62, 0.8, 0.35, "rising"), wall("Maddur", 0.0, 0.7, 0.75), wall("Maddur", 0.7, 0.9, 0.4, "rising")]
        d["drain"] += [[(1250, 1235), (1400, 1600), (1550, 2000)], [(-1900, 1340), (-1980, 1700), (-2100, 2000)]]
    if s == "1849":
        # Wadava head dam + the Vijeswaram sand dam: the whole stream to the eastern branches; Vijeswaram dry
        d["channels"] += [(F("east_up", 0, 7), 160, 12.1), (F("ralli_dn", 1), 150, 9.25), (F("dow_dn"), 130, 9.25), (F("mad_dn"), 100, 9.25), ([(-2150, -9500), (-2250, -6800), (-2400, -4700), (-2420, -4100)], 90, 9.6)]
        d["backwater"] += [([(-1700, -900), (-1100, -2200), (0, -2600), (1500, -2000), (2300, 300), (2000, 1000), (-2130, 1080), (-2250, 300), (-1900, -350)], 11.9, 0.0011)]
        d["spill_arms"] = ["Dowleswaram", "Maddur"]
        d["pools"] += [([(-2700, -1500), (-2500, -1400), (-2550, -1150), (-2750, -1250)], 9.2), ([(-3100, -300), (-2900, -250), (-2950, 0), (-3150, -50)], 9.2)]
        d["sand"] += [[(-2650, -3700), (-2300, -3880), (-1950, -4020), (-1620, -4250)], [(-1720, -740), (-1950, -400), (-2200, -120), (-2350, 130)]]
        d["rough"] += [{"pts": [(-1100, 912), (-190, 905)], "top": 11.6, "seep": False, "over": True}]
        d["walls"] += [wall("Dowleswaram", 0, 1, 0.75), wall("Maddur", 0, 1, 0.75), wall("Vijeswaram", 0.0, 0.55, 0.6), wall("Vijeswaram", 0.55, 0.78, 0.3, "rising")]
        d["drain"] += [[(-3100, 1365), (-3100, 1700), (-3000, 2300)]]
        d["sand"] += [closed(RING_VIJ)]
        d["rings"] = [RING_VIJ]
        d["jets"] += [("Dowleswaram", 0.97)]
    if s == "flood":
        d["flood"] = (16.7, 16.2)
        d["walls"] += [wall("Dowleswaram", 0, 1, 0.75), wall("Maddur", 0, 1, 0.75), wall("Vijeswaram", 0, 0.78, 0.75)]
        d["sand"] += [[(-1720, -740), (-1950, -400), (-2200, -120), (-2350, 130)]]
        d["rough"] += [{"pts": [(-1100, 912), (-190, 905)], "top": 10.45}]
    if s == "1850":
        d["fill_up"] = 11.7
        d["walls"] += [wall("Dowleswaram", 0, 1, 1), wall("Maddur", 0, 1, 1), wall("Vijeswaram", 0, 1, 1), wall("Ralli", 0, 0.44, 0.92), wall("Ralli", 0.53, 1, 0.92)]
        d["rough"] += [{"pts": [(-1100, 900), (-680, 885)], "top": 12.2}, {"pts": [(-600, 884), (-190, 893)], "top": 12.2}]
        d["channels"] += [([(-640, 960), (-600, 1300), (-480, 1800), (-250, 2400), (100, 3200), (400, 4200), (600, 5500), (900, 6300), (1800, 7800), (3000, 9800)], 190, 9.35)]
        d["pools"] += [([(-3000, 2350), (-2850, 2500), (-2950, 2700), (-3100, 2550)], 9.1), ([(1700, 1700), (1900, 1800), (1850, 2100), (1650, 1950)], 9.1), ([(-2050, 1900), (-1950, 2000), (-2050, 2200), (-2150, 2050)], 9.1)]
        d["gap"] = ("Ralli", 0.44, 0.53)
    if s == "1852":
        d["fill_up"] = 12.85
        d["walls"] += [wall(n, 0, 1, 1) for n in NAMES]
        d["channels"] += [(F("ralli_dn", 1), 150, 9.3), (F("vij_dn", 1), 140, 9.3), (F("dow_dn"), 150, 9.3), (F("mad_dn"), 90, 9.3),
                          ([(-650, 1000), (-900, 1080)], 300, 9.3), ([(-3500, 1110), (-2700, 1080)], 260, 9.3), ([(500, 1000), (1900, 960)], 260, 9.3), ([(-2120, 1100), (-1680, 1090)], 220, 9.3)]
        d["spill"] = True
        d["canals"] = [[(2050, 700), (2400, 1000), (2900, 1700), (3500, 2600), (4200, 3600), (4900, 4600)], [(-1380, 1150), (-1380, 2000), (-1330, 3200), (-1300, 4400), (-1320, 5600)], [(-3700, 950), (-4200, 1500), (-4700, 2300), (-5300, 3200)]]
    return d

def braid(pts, w, seed):
    """a low-water channel: the main thread with a wandering width, plus side threads that leave and rejoin"""
    rng = np.random.default_rng(seed)
    P = np.array(catmull(pts, 16)); seg = np.diff(P, axis=0); L = np.hypot(seg[:, 0], seg[:, 1]); s_ = np.concatenate([[0], np.cumsum(L)])
    nrm = np.stack([-seg[:, 1], seg[:, 0]], 1) / np.maximum(L, 1e-6)[:, None]; nrm = np.vstack([nrm, nrm[-1:]])
    out = []
    ph = rng.uniform(0, 6.28, 4)
    wav = np.sin(s_ / 420 + ph[0]) * 0.25 + np.sin(s_ / 170 + ph[1]) * 0.12
    main = P + nrm * (w * 0.35 * np.sin(s_ / 600 + ph[2]))[:, None]
    k = 6
    for i in range(0, len(P) - 1, k):
        j = min(len(P), i + k + 1); out.append(([tuple(q) for q in main[i:j]], w * (0.85 + wav[i])))
    if w > 60:
        for side in (-1, 1):
            off = side * w * (0.55 + 0.5 * np.maximum(0, np.sin(s_ / 520 + ph[3] + side))) 
            q = main + nrm * off[:, None]
            for i in range(0, len(P) - 1, k):
                if np.sin(s_[i] / 380 + ph[3] * side) > 0.1:
                    j = min(len(P), i + k + 1); out.append(([tuple(v) for v in q[i:j]], w * 0.32))
    return out

def wall_pts(w):
    a = arm_pt(w["arm"], w["f0"]); b = arm_pt(w["arm"], w["f1"]); return a, b

_FAR = None
def far_base():
    global _FAR
    if _FAR is None:
        NF = 2048
        XF, ZF = grid(NF, SX0, SX1, SZ0, SZ1)
        bedF = sm(0.42, 0.58, sample_site(BED_SITE, XF, ZF) + noise(NF, 80, 3, 3) * 0.1)
        lkF, lkhF = lanka_masks(NF, dict(x0=SX0, x1=SX1, z0=SZ0, z1=SZ1)); lkF *= bedF; lkhF *= bedF
        hF = relief(XF, ZF, NF, bedF, lkF, lkhF)
        colF = np.clip(paint_base(XF, ZF, NF, bedF, lkF, lkhF, hF), 0, 255).astype(np.uint8)
        _FAR = dict(X=XF, Z=ZF, bed=bedF, lk=lkF, lkh=lkhF, h=hF, col=colF)
    return _FAR

_BASE = None
def base():
    global _BASE
    if _BASE is None:
        X, Z = grid(NT)
        bed = bed_at(X, Z, NT)
        lk, lkh = lanka_masks(NT); lk *= bed; lkh *= bed
        h0 = relief(X, Z, NT, bed, lk, lkh)
        col0 = np.clip(paint_base(X, Z, NT, bed, lk, lkh, h0), 0, 255).astype(np.uint8)
        _BASE = (X, Z, bed, lk, lkh, h0, col0)
        print("base done")
    return _BASE

def build_stage(s):
    print("stage", s)
    D = stage_def(s)
    X, Z, bed, lk, lkh, h0, col0 = base()
    up = Z < (zline(X) - 25)
    # ---- water alpha + water level (texture resolution)
    wa = np.zeros((NT, NT), np.float32); wl = np.full((NT, NT), 9.3, np.float32)
    for ci, (pts, w, lev) in enumerate(D["channels"]):
        m = line_mask(braid(pts, w * 1.7, ci + len(s)), blur=5)
        m *= (1 - sm(0.5, 0.9, lk))
        wl = np.where(m > wa, lev, wl); wa = np.maximum(wa, m)
    for pts, lev in D["pools"]:
        m = poly_mask([pts], blur=3) * bed * (1 - sm(0.5, 0.9, lk))
        wl = np.where(m > 0.02, lev, wl); wa = np.maximum(wa, m)
    for pts, lev, taper in D.get("backwater", []):
        reg = poly_mask([pts], blur=20)
        eff = lev - np.clip(zline(X) - Z, 0, None) * taper
        m = nd.gaussian_filter((bed * up * (h0 < eff) * (1 - sm(0.3, 0.7, lk))).astype(np.float32), 2) * reg
        wl = np.where(m > 0.05, lev, wl); wa = np.maximum(wa, m)
    ring_in = poly_mask(D.get("rings", []), blur=2) if D.get("rings") else np.zeros((NT, NT), np.float32)
    wa *= (1 - ring_in)
    for pts in D["drain"]:
        m = line_mask([(pts, 14)], blur=1) * 0.9
        wl = np.where(m > wa, 9.0, wl); wa = np.maximum(wa, m)
    if D.get("fill_up"):
        lev = D["fill_up"]
        m = bed * up * (h0 < lev - 0.15) * (1 - sm(0.3, 0.7, lk))
        m = nd.gaussian_filter(m.astype(np.float32), 1.5)
        wl = np.where(m > 0.05, lev, wl); wa = np.maximum(wa, m)
    if D.get("flood"):
        lu, ldn = D["flood"]
        lev = np.where(up, lu, ldn)
        lev = lu + (ldn - lu) * sm(-200, 600, Z - zline(X))
        m = nd.gaussian_filter((bed * (h0 < lev - 0.3)).astype(np.float32), 2)
        wl = lev.astype(np.float32); wa = np.maximum(wa, m)
    if s == "1852":
        for pts in D["canals"]:
            m = line_mask([(pts, 26)], blur=1)
            wl = np.where(m > wa, 12.4, wl); wa = np.maximum(wa, m)
    for n in (NAMES if D.get("spill") else D.get("spill_arms", [])):
        a, b = ARMS[n]; m = line_mask([([(a[0], a[1] + 30), (b[0], b[1] + 30)], 70)], blur=2)
        wa = np.maximum(wa, m); wl = np.where(m > 0.3, np.maximum(wl, 9.6), wl)
    # ---- flat, dry footing under the masonry lines and temporary dams (so the low works sit cleanly on the sand)
    fp = np.zeros((NT, NT), np.float32)
    for w in D["walls"]:
        a_, b_ = wall_pts(w); fp = np.maximum(fp, line_mask([([(a_[0], a_[1] + 22), (b_[0], b_[1] + 22)], 80)], blur=2))
    for r in D["rough"]:
        fp = np.maximum(fp, line_mask([(r["pts"], 50)], blur=2))
    for pts in D["sand"]:
        fp = np.maximum(fp, line_mask([(pts, 40)], blur=2))
    h0 = np.where(fp > 0.3, np.minimum(h0, BED_ASL - 0.25), h0)
    # ---- terrain: carve below the water wherever it is drawn
    depth = np.where(D.get("flood") is not None, 0, 1.1)
    h = np.where(wa > 0.02, np.minimum(h0, wl - 0.25 - wa * depth), h0)
    # flat dry work floors along built / rising walls, and along the sand dams' foot
    # ---- colours
    col = col0.astype(np.float32)
    # sand wet near water (a damp fringe) and the lower carved beds
    near = nd.gaussian_filter(wa, 8)
    col = mix(col, C("#9E8865"), np.clip(near * 1.4, 0, 1) * bed * 0.6)
    # trampled works ground along the line where the stage has works
    if s != "1852":
        tr = np.zeros((NT, NT), np.float32)
        for w in D["walls"]:
            a, b = wall_pts(w); tr = np.maximum(tr, line_mask([([a, b], 140)], blur=12))
        if s == "1847":
            for n in ["Dowleswaram", "Maddur"]:
                tr = np.maximum(tr, line_mask([([arm_pt(n, 0.05), arm_pt(n, 0.95)], 70)], blur=10))
        tr *= noise(NT, 120, 51, 2) * 0.5 + 0.8
        col = mix(col, C("#B19A74"), np.clip(tr, 0, 1) * (1 - wa) * 0.6)
    if D.get("rings"):
        col = mix(col, C("#A58C68"), ring_in * 0.75)                                # drained, wet sand
        col = mix(col, C("#7C7458"), ring_in * sm(0.6, 0.9, noise(NT, 400, 71, 2)) * 0.6)   # seep puddles
    if s == "flood":
        col = mix(col, C("#8F7B5C"), bed * 0.5)   # silt-wet everything
    save_rgb(col, f"{OUT}/ground_{s}.jpg")
    # ---- water colour: matt green-brown, browner and lighter at the edges, foam where it spills
    if D.get("flood"):
        wc = mix(C("#937454"), C("#A4865F"), sm(-0.5, 0.5, noise(NT, 40, 61, 3)))     # opaque cafe-au-lait (ref 32)
        streak = sm(0.4, 0.95, noise(NT, 380, 62, 2, 0.1))
        wc = mix(wc, C("#D2C4A8"), streak * 0.45)                                           # foam lines drawn out downstream
    else:
        deep = sm(0.3, 1.0, wa) * sm(0, 1.8, (wl - h))
        wc = mix(C("#9A9474"), C("#557472"), deep)
        wc = mix(wc, C("#6A7660"), sm(-0.4, 0.6, noise(NT, 50, 63, 3)) * 0.3)
        wc = mix(wc, C("#B4BCAE"), sm(0.55, 0.95, noise(NT, 500, 67, 2, 0.1)) * 0.28)      # flow streaks, along the stream
    foam = np.zeros((NT, NT), np.float32)
    def foam_line(pts, w, k=1.0, blur=3):
        nonlocal foam
        foam = np.maximum(foam, line_mask([(pts, w)], blur=blur) * k)
    if D.get("flood"):
        for w in D["walls"]:
            a, b = wall_pts(w); a2 = (a[0], a[1] + 60); b2 = (b[0], b[1] + 60)
            foam_line([a2, b2], 70, 0.9, 10)
        for r in D["rough"]:
            p = [(x, z + 60) for x, z in r["pts"]]; foam_line(p, 60, 0.8, 10)
        foam *= sm(-0.2, 0.5, noise(NT, 260, 64, 2, 0.4))
    for n in D.get("spill_arms", []):
        a, b = ARMS[n]; foam_line([(a[0], a[1] + 18), (b[0], b[1] + 18)], 22, 0.8, 1.5)
        foam_line([(a[0], a[1] + 45), (b[0], b[1] + 45)], 50, 0.35, 8)
    if D.get("spill"):
        for n in NAMES:
            a, b = ARMS[n]; foam_line([(a[0], a[1] + 22), (b[0], b[1] + 22)], 26, 0.9, 1.5)
            foam_line([(a[0], a[1] + 55), (b[0], b[1] + 55)], 60, 0.45, 8)
    for r in D["rough"]:
        if r.get("seep") or r.get("over"):
            p = [(x, z + 35) for x, z in r["pts"]]; foam_line(p, 40 if r.get("over") else 18, 0.85 if r.get("over") else 0.5, 3)
    if D.get("gap"):
        n, f0, f1 = D["gap"]; a = arm_pt(n, (f0 + f1) / 2)
        foam_line([(a[0], a[1] - 30), (a[0] + 5, a[1] + 120), (a[0] + 30, a[1] + 420), (a[0] + 80, a[1] + 800)], 70, 1.0, 6)
        foam *= np.where(Z > zline(X) - 40, 1, 1)
        wake = line_mask([([(a[0], a[1]), (a[0] + 30, a[1] + 500), (a[0] + 110, a[1] + 1200)], 200)], blur=20)
        foam = np.maximum(foam, wake * sm(0.0, 0.8, noise(NT, 300, 65, 2, 0.3)) * 0.8)
    for n, f in D["jets"]:
        a = arm_pt(n, f); foam_line([(a[0], a[1] + 20), (a[0] - 30, a[1] + 220)], 40, 0.9, 5)
    foam = np.clip(foam, 0, 1) * (wa > 0.05)
    wc = mix(wc, C("#E8E4D8"), foam * (0.55 + 0.45 * sm(-0.3, 0.6, noise(NT, 500, 66, 2, 0.5))))
    save_rgb(wc, f"{OUT}/water_{s}.jpg", 88)
    Image.fromarray((np.clip(wa, 0, 1) * 255).astype(np.uint8), "L").save(f"{OUT}/watera_{s}.png", optimize=True)
    # ---- grids (vertices over the box edges)
    def to_grid(a):
        return nd.zoom(a, (NH / NT), order=1)[:NH, :NH]
    # sample terrain properly at vertex positions: min-pool the carved height so thin channels stay below water
    hv = nd.minimum_filter(h, size=7)
    hg = to_grid(np.where(wa > 0.02, hv, h)).astype("<f4")
    wg = to_grid(nd.grey_dilation(np.where(wa > 0.02, wl, 0), size=9)).astype("<f4")
    hg.tofile(f"{OUT}/hgt_{s}.f32"); wg.tofile(f"{OUT}/wat_{s}.f32")
    # ---- far ground for this stage (the whole DEM box): base far painting + this stage's channels / flood
    fb = far_base(); colF = fb["col"].astype(np.float32)
    box = dict(x0=SX0, x1=SX1, z0=SZ0, z1=SZ1); NF = colF.shape[0]
    if D.get("flood"):
        colF = mix(colF, mix(C("#8A6A48"), C("#9C7C58"), sm(-0.5, 0.5, noise(NF, 40, 61, 3))), fb["bed"] * (fb["h"] < 16.3) * (1 - fb["lkh"]))
    else:
        mF = np.zeros((NF, NF), np.float32)
        for ci, (pts, w, lev) in enumerate(D["channels"]):
            mF = np.maximum(mF, line_mask(braid(pts, w * 1.7, ci + len(s)), NF, blur=2, **box))
        if D.get("fill_up"):
            mF = np.maximum(mF, fb["bed"] * (fb["Z"] < zline(fb["X"]) - 25) * (1 - sm(0.3, 0.7, fb["lk"])))
        colF = mix(colF, C("#6E7052"), np.clip(mF, 0, 1) * 0.9)
    save_rgb(colF, f"{OUT}/far_{s}.jpg", 86)
    # ---- layout for the 3D works
    lay = {k: D[k] for k in ("walls", "sand", "rough", "jets") if D.get(k)}
    for k in ("gap", "canals", "spill", "flood", "fill_up"):
        if D.get(k) is not None: lay[k] = D[k]
    lay["arms"] = {n: ARMS[n] for n in NAMES}
    json.dump(lay, open(f"{OUT}/lay_{s}.json", "w"))
    # quick look
    prev = Image.fromarray(np.clip(mix(col, wc, wa), 0, 255).astype(np.uint8)).resize((1200, 1200))
    prev.save(f"D:/render/riv/prev_{s}.jpg", quality=85)

def build_common():
    """trees, huts and the far ground (whole site box) - stage independent except dry/flood far colour"""
    X, Z = grid(1024)
    bed = bed_at(X, Z, 1024); lk, lkh = lanka_masks(1024); lk *= bed; lkh *= bed
    rng = np.random.default_rng(5)
    trees = []
    # lankas: dense scrub trees and palms
    def scatter(prob, n, kinds, hmin, hmax):
        p = prob / prob.sum(); idx = rng.choice(prob.size, n, p=p.ravel())
        r, c = np.unravel_index(idx, prob.shape); s = (X1 - X0) / 1024
        for rr, cc in zip(r, c):
            x = X[rr, cc] + rng.uniform(-s / 2, s / 2); z = Z[rr, cc] + rng.uniform(-s / 2, s / 2)
            trees.append([round(float(x), 1), round(float(z), 1), round(float(rng.uniform(hmin, hmax)), 1), int(rng.choice(kinds))])
    nz = noise(1024, 25, 77, 3)
    isl = np.clip(lk - 0.3, 0, 1) * (0.3 + sm(-0.4, 0.4, nz))
    scatter(isl, 5500, [0, 1, 1, 1], 6, 13)
    # banks: groves near villages and along the river, scattered palmyras in fields
    near_river = sm(0.0, 0.45, nd.gaussian_filter(bed, 18)) * (1 - bed)
    vil = np.zeros_like(bed)
    for name, (vx, vz) in VILLAGES.items():
        vil = np.maximum(vil, sm(700, 150, np.hypot(X - vx, Z - vz)))
    qh = sm(450, 250, np.hypot(X - QUARRY[0], (Z - QUARRY[1]) * 1.25))
    land = (1 - bed) * (0.04 + near_river * 1.2 + vil * 1.5) * (0.4 + sm(-0.3, 0.5, nz)) * (1 - qh)
    scatter(land, 9000, [0, 0, 1, 2], 8, 16)
    huts = []
    for name, (vx, vz) in VILLAGES.items():
        n = 140 if name in ("Dowleswaram", "Rajahmundry") else 60
        r = 230 if n > 100 else 150
        for i in range(n):
            a = rng.uniform(0, 2 * np.pi); d = r * np.sqrt(rng.uniform(0, 1))
            huts.append([round(vx + d * np.cos(a), 1), round(vz + d * np.sin(a), 1), round(float(rng.uniform(0, 3.14)), 2), int(rng.integers(0, 3))])
    json.dump({"trees": trees, "huts": huts, "quarry": QUARRY, "villages": VILLAGES, "lankas": {k: v for k, v in LANKAS.items()}}, open(f"{OUT}/common.json", "w"))
    print("trees", len(trees), "huts", len(huts))
    # far ground over the whole DEM box at 2048 (8.6 m): same painting, flat bed
    NF = 2048
    XF, ZF = grid(NF, SX0, SX1, SZ0, SZ1)
    bedF = sm(0.42, 0.58, sample_site(BED_SITE, XF, ZF) + noise(NF, 80, 3, 3) * 0.1)
    lkF, lkhF = lanka_masks(NF, dict(x0=SX0, x1=SX1, z0=SZ0, z1=SZ1)); lkF *= bedF; lkhF *= bedF
    hF = relief(XF, ZF, NF, bedF, lkF, lkhF)
    colF = paint_base(XF, ZF, NF, bedF, lkF, lkhF, hF)
    save_rgb(colF, f"{OUT}/far_dry.jpg", 86)
    colFl = mix(colF, mix(C("#8A6A48"), C("#9C7C58"), sm(-0.5, 0.5, noise(NF, 40, 61, 3))), bedF * (hF < 16.3) * (1 - lkhF))
    save_rgb(colFl, f"{OUT}/far_flood.jpg", 86)
    hg = nd.zoom(hF, 400 / NF, order=1)[:400, :400].astype("<f4"); hg.tofile(f"{OUT}/far_hgt.f32")
    json.dump({"x0": SX0, "x1": SX1, "z0": SZ0, "z1": SZ1, "n": 400, "core": [X0, X1, Z0, Z1], "nh": NH}, open(f"{OUT}/info.json", "w"))

if __name__ == "__main__":
    which = sys.argv[1:] or ["common", "1847", "1848", "1849", "flood", "1850", "1852"]
    for s in which:
        build_common() if s == "common" else build_stage(s)
