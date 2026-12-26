"""Who is a member of which institution, and since when, for chapter 4 of the version in chapters.
World Bank (IBRD), NATO and SCO to 2014: Correlates of War, Intergovernmental Organizations version 3 (Pevehouse, Nordstrom, McManus and Jamison 2020, Journal of Peace Research 57:3,
doi 10.1177/0022343319881175), from the R package igoR on GitHub (dieghernan/igoR, data/state_year_format3.rda).
From Ogden (2022): China in the World Bank from 1980 (p.87; the data count the seat that Taiwan held); India and Pakistan in the SCO in 2017 (p.94); BRICS (p.89, 2010); the AIIB from 2016 with
the members he gives (p.91) and all Asian countries except Japan, Bhutan, North Korea and Turkmenistan (p.102). After 2014 nothing else changes.
Usage: python3 tools/institutions.py path/to/state_year_format3.rda"""
import sys, json, pathlib, pyreadr, country_converter as coco
s = next(iter(pyreadr.read_r(sys.argv[1]).values())); cc = coco.CountryConverter()
codes = sorted(int(c) for c in s.ccode.unique()); iso = dict(zip(codes, cc.convert(codes, src='GWcode', to='ISO3', not_found=None)))
iso.update({255: 'DEU', 260: 'DEU', 265: None, 365: 'RUS', 678: None, 679: 'YEM', 345: 'SRB', 315: 'CZE', 817: None, 816: 'VNM', 713: 'TWN', 710: 'CHN'})
out = {}
for k in ('ibrd', 'nato', 'sco'):
    m = {}
    for c, g in s[(s[k] == 1) & (s.year >= 1945)].groupby('ccode'):
        i = iso.get(int(c)); i = i if isinstance(i, str) and len(i) == 3 else None
        if not i: print(k, 'no code for', c); continue
        a, b = int(g.year.min()), int(g.year.max()); q = m.get(i); m[i] = [min(a, q[0]) if q else a, max(b, q[1]) if q else b]
    out[k] = {i: ([max(1950, a)] if b >= 2014 else [max(1950, a), b + 1]) for i, (a, b) in sorted(m.items())}
out['ibrd']['CHN'] = [1980]
out['sco'].update({'IND': [2017], 'PAK': [2017]})
out['brics'] = {i: [2010] for i in ('BRA', 'RUS', 'IND', 'CHN', 'ZAF')}
asia = sorted({iso[c] for c in codes if 700 <= c <= 860 and isinstance(iso.get(c), str)} - {'JPN', 'BTN', 'PRK', 'TKM', 'TWN'})
out['aiib'] = {i: [2016] for i in sorted(set(asia) | {'FRA', 'DEU', 'ITA', 'GBR', 'RUS', 'KOR', 'AUS', 'IDN'})}
pack = {k: ' '.join(i + ':' + '-'.join(map(str, y)) for i, y in v.items()) for k, v in out.items()}
p = pathlib.Path(__file__).parent / '../src/game-chapters/institutions_data.js'
p.write_text('/* Members of five institutions: code:year of entry (-year after the last). Built by tools/institutions.py, sources there. */\nconst INSTITUTIONS = ' + json.dumps(pack) + ';\nif (typeof module !== "undefined") module.exports = INSTITUTIONS;\n')
print({k: len(v) for k, v in out.items()}); print(pack['aiib']); print(pack['sco'], '|', pack['nato'])
