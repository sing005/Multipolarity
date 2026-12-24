# The sea of the version in Ogden's words: surface currents, the colour of the water and the large lakes, on the 384 x 95 grid of the map.
# python3 -I tools/ocean.py path/to/pop.nc path/to/ocean_grid.csv path/to/ne_50m_lakes.geojson
#   currents: surface velocity of the Parallel Ocean Program, NCAR/GeoCAT-datafiles (GitHub), netcdf_files/pop.nc
#   chlorophyll: monthly climatology 2013-2022 on 2 degrees, NASA Aqua MODIS, in graenvao/planktonworld (GitHub, MIT), data/ocean_grid.csv
#   lakes: Natural Earth 1:50m, nvkelso/natural-earth-vector (GitHub, public domain)
import sys, csv, json, math, os
import numpy as np, netCDF4
from scipy.spatial import cKDTree
W, H, HW = 384, 95, 192; DEG = 360 / W; LAT0 = 89.125; ROW = 2 * DEG
A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+-'
lat = LAT0 - (np.arange(H) + .5) * ROW; lon = -180 + (np.arange(HW) + .5) * 360 / HW
LO, LA = np.meshgrid(lon, lat); xyz = lambda la, lo: np.stack([np.cos(np.radians(la)) * np.cos(np.radians(lo)), np.cos(np.radians(la)) * np.sin(np.radians(lo)), np.sin(np.radians(la))], -1)
G = xyz(LA.ravel(), LO.ravel())
d = netCDF4.Dataset(sys.argv[1]); u, v = np.ma.masked_invalid(d['urot'][:]), np.ma.masked_invalid(d['vrot'][:]); ok = ~(np.ma.getmaskarray(u) | np.ma.getmaskarray(v)); U = np.stack([u.filled(0)[ok], v.filled(0)[ok]], -1)
t = cKDTree(xyz(np.asarray(d['lat2d'][:])[ok], np.asarray(d['lon2d'][:])[ok])); D, I = t.query(G, k=8); w = np.exp(-(D / .016) ** 2) + 1e-9; uv = (U[I] * w[..., None]).sum(1) / w.sum(1)[:, None]; far = D[:, 0] > .09; uv[far] = 0 # cm/s
rows = [r for r in csv.DictReader(open(sys.argv[2])) if r['chl_median_mg_m3']]; by = {}
for r in rows: by.setdefault((float(r['lat']), float(r['lon'])), {})[int(r['month'])] = math.log10(max(.01, float(r['chl_median_mg_m3'])))
P, M, C = [], [], []
for k, m in by.items():
    a = np.array([[1, math.cos(2 * math.pi * (q - .5) / 12), math.sin(2 * math.pi * (q - .5) / 12)] for q in m]); y = np.array(list(m.values()))
    f = np.linalg.lstsq(a, y, rcond=None)[0] if len(m) >= 9 else np.array([y.mean(), 0, 0]); P.append(k); M.append(f) # the year's mean and its first harmonic
P, M = np.array(P), np.array(M); t = cKDTree(xyz(P[:, 0], P[:, 1])); D, I = t.query(G, k=6); w = np.exp(-(D / .03) ** 2) + 1e-9; chl = (M[I] * w[..., None]).sum(1) / w.sum(1)[:, None]
q = lambda x, lo, hi: ''.join(A64[int(max(0, min(63, round((c - lo) / (hi - lo) * 63))))] for c in x)
sg = lambda x: np.sign(x) * np.sqrt(np.abs(x) / 120)
out = [q(sg(uv[:, 0]), -1, 1), q(sg(uv[:, 1]), -1, 1), q(chl[:, 0], -2, 1.3)]
# lakes: a cell is a lake when half of it is water; every lake larger than 9,000 square kilometres gets at least the cell that holds most of it
def inside(rings, x, y):
    c = False
    for r in rings:
        j = len(r) - 1
        for i in range(len(r)):
            xi, yi = r[i][:2]; xj, yj = r[j][:2]
            if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi: c = not c
            j = i
    return c
frac, best, names = np.zeros((H, W)), {}, {}
for f in json.load(open(sys.argv[3]))['features']:
    if not f.get('geometry'): continue
    g = f['geometry']; polys = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
    for p in polys:
        xs, ys = [c[0] for c in p[0]], [c[1] for c in p[0]]; area = abs(sum(p[0][i][0] * p[0][i - 1][1] - p[0][i - 1][0] * p[0][i][1] for i in range(len(p[0])))) / 2 * 111.3 ** 2 * math.cos(math.radians(sum(ys) / len(ys)))
        x0, x1 = int((min(xs) + 180) / DEG), int((max(xs) + 180) / DEG); y0, y1 = int((LAT0 - max(ys)) / ROW), int((LAT0 - min(ys)) / ROW); top = (0, None)
        for y in range(max(0, y0), min(H - 1, y1) + 1):
            for x in range(x0, min(W - 1, x1) + 1):
                n = sum(inside(p, -180 + (x + (a + .5) / 8) * DEG, LAT0 - (y + (b + .5) / 8) * ROW) for a in range(8) for b in range(8)) / 64
                if n: frac[y, x] += n; names[(y, x)] = f['properties'].get('name')
                if n > top[0]: top = (n, (y, x))
        if area > 9000 and top[1]: best[top[1]] = (f['properties'].get('name'), round(area))
lake = {k for k in zip(*np.where(frac >= .5))} | set(best); s = ','.join(str(int(y) * W + int(x)) for y, x in sorted(lake))
print('lake cells', len(lake), '| largest', sorted(best.values(), key=lambda v: -v[1])[:24]); print('speed: median', round(float(np.median(np.hypot(*uv.T))), 1), 'max', round(float(np.hypot(*uv.T).max()), 1), 'cm/s; no current data', int(far.sum()), 'of', len(far))
o = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../src/game-book/ocean_data.js')
open(o, 'w').write('/* Surface currents (Parallel Ocean Program, NCAR/GeoCAT-datafiles), chlorophyll (NASA Aqua MODIS 2013-2022, graenvao/planktonworld, MIT) and lakes (Natural Earth 1:50m). 192 x 95. Built by tools/ocean.py */\nconst OCEAN = { W: 192, H: 95, u: "%s", v: "%s", chl: "%s", lakes: [%s] };\nif (typeof module !== "undefined") module.exports = OCEAN;\n' % (*out, s)); print(os.path.getsize(o), 'bytes')
