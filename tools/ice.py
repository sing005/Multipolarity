# The polar ice of the version in Ogden's words, on the 384 x 95 grid of the map: where the sea is frozen in September of each year.
# python3 -I tools/ice.py monthly.csv folder/with/NSIDC0081_SEAICE_PS_{N,S}25km_20240820_v2.0.nc north/misc south/misc path/to/pop.nc
#   how much: September extent of each year, 1979-2026, NSIDC Sea Ice Index version 4 (Fetterer et al. 2025, doi 10.7265/a98x-0f50), in datasets/sea-ice-extent (GitHub), data/monthly.csv
#   where: ice concentration on 20 August 2024, NSIDC-0081, 25 km, in claraashraf24/sea-ice-concentration-and-thickness (GitHub)
#   grids: latitude, longitude and area of the 25 km cells (NSIDC), in William-gregory/SeaIceExtentForecasting (GitHub)
#   surface temperature: Parallel Ocean Program, NCAR/GeoCAT-datafiles (GitHub), netcdf_files/pop.nc
# Every sea cell gets a number: the extent (million square kilometres) at which it is frozen. The cells farthest inside the pack of 2024 come first; outside it, those nearest to its edge, warm water later.
import sys, csv, os
import numpy as np, netCDF4
from scipy.ndimage import distance_transform_edt as edt, label
from scipy.spatial import cKDTree
W, H, HW = 384, 95, 192; LAT0 = 89.125; ROW = 1.875
A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+-'
xyz = lambda la, lo: np.stack([np.cos(np.radians(la)) * np.cos(np.radians(lo)), np.cos(np.radians(la)) * np.sin(np.radians(lo)), np.sin(np.radians(la))], -1)
rows = [r for r in csv.DictReader(open(sys.argv[1])) if int(r['month']) == 9 and r['extent_mkm2']]; ext = {h: {int(r['year']): float(r['extent_mkm2']) for r in rows if r['hemisphere'] == h} for h in ('north', 'south')}
P = netCDF4.Dataset(sys.argv[5]); T = np.ma.masked_invalid(P['t'][:]); ok = ~np.ma.getmaskarray(T); pop = cKDTree(xyz(np.asarray(P['lat2d'][:])[ok], np.asarray(P['lon2d'][:])[ok])); T = np.asarray(T[ok]); print('surface temperature', T.min().round(1), T.max().round(1))
out = {}
for h, f, p, shape, top, misc in (('north', 'N', 'psn', (448, 304), 8.6, sys.argv[3]), ('south', 'S', 'pss', (332, 316), 20.6, sys.argv[4])):
    rd = lambda n, k: np.fromfile(os.path.join(misc, f'{p}25{n}_v3.dat'), '<i4').reshape(shape) / k
    lat, lon, area = rd('lats', 1e5), rd('lons', 1e5), rd('area', 1e3) / 1e6
    d = netCDF4.Dataset(os.path.join(sys.argv[2], f'NSIDC0081_SEAICE_PS_{f}25km_20240820_v2.0.nc')); c = None
    for k in ('F17_ICECON', 'F18_ICECON', 'F16_ICECON'):
        a = np.ma.filled(d[k][0], 255.); c = a if c is None else np.where(c > 253.5, a, c)
        if np.isclose(c, 255).sum() == 0: break
    ice = ((c >= .15) & (c <= 1)) | (np.abs(c - 251) < .5); land = (c > 252.5); lab, m = label(ice); far = np.zeros(m + 1); np.maximum.at(far, lab.ravel(), np.abs(lat).ravel()); far[0] = 0; ice = far[lab] > (76 if h == 'north' else 66); water = ~ice & ~land; # small groups of cells along the coasts are signals of the land and are left out
    print(h, 'extent on the day', round(area[ice].sum(), 2), '| September 2024', ext[h][2024])
    t = T[pop.query(xyz(lat, lon))[1]]; rank = np.where(ice, -edt(~water) * 25, edt(~ice) * 25 * (1 + .9 * np.clip(t + 1, 0, 8)))
    sea = ~land & (np.abs(lat) > 40); i = np.argsort(rank[sea], kind='stable'); cum = np.empty(i.size); cum[i] = np.cumsum(area[sea][i]); tree = cKDTree(xyz(lat[sea], lon[sea])); lev = []
    for y in range(H):
        la = LAT0 - (y + .5) * ROW
        if (la < 52) if h == 'north' else (la > -40): continue
        D, I = tree.query(xyz(np.full(HW, la), -180 + (np.arange(HW) + .5) * 360 / HW), k=4); w = np.exp(-(D / .006) ** 2) + 1e-9; v = (cum[I] * w).sum(1) / w.sum(1); q = np.ceil(v / top * 62); q[(D[:, 0] > .02) | (q > 62)] = 63; lev.append((y, q.astype(int)))
    s = ''.join(A64[k] for _, q in lev for k in q); r = ''; j = 0
    while j < len(s):
        n = 1
        while j + n < len(s) and s[j + n] == s[j]: n += 1
        r += s[j] * n if n < 4 else f'{s[j]}~{n};'; j += n
    ys = np.array(sorted(ext[h])); e = np.array([ext[h][y] for y in ys]); out[h] = dict(y0=lev[0][0], n=len(lev), top=top, s=r, e=e, fit=np.polyfit(ys, e, 1)); print('   rows', lev[0][0], lev[-1][0], 'bytes', len(r), 'trend a year', out[h]['fit'][0].round(4))
js = lambda o: "{ y0: %d, n: %d, top: %s, e: %s, s: '%s' }" % (o['y0'], o['n'], o['top'], '[' + ','.join('%g' % v for v in o['e']) + ']', o['s'])
o = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../src/game-book/ice_data.js')
open(o, 'w').write('/* Sea ice in September. e: extent of each year 1979-2026 in million square kilometres (NSIDC Sea Ice Index, version 4). s: for every sea cell, 192 across, the extent at which it is frozen, in 62 steps up to top; the last letter is never. Pattern: NSIDC-0081, 20 August 2024. Built by tools/ice.py */\nconst ICE = { north: %s, south: %s };\nif (typeof module !== \'undefined\') module.exports = ICE;\n' % (js(out['north']), js(out['south']))); print(os.path.getsize(o), 'bytes')
