import sys, pyreadr, json
p = sys.argv[1]
r = pyreadr.read_r(p)
k = list(r.keys())[0]; df = r[k]
print(k, df.shape)
cols = [c for c in ['country_name','country_text_id','year','v2x_regime','v2x_polyarchy','v2x_libdem','e_pop'] if c in df.columns]
print(cols)
d = df[cols].dropna(subset=['v2x_regime'])
d = d[(d.year>=1945)]
out={}
for y,g in d.groupby('year'):
    n=len(g); c=g.v2x_regime.value_counts().to_dict()
    out[int(y)]={'n':n,'closed':int(c.get(0,0)),'elect_aut':int(c.get(1,0)),'elect_dem':int(c.get(2,0)),'lib_dem':int(c.get(3,0)),'mean_poly':round(float(g.v2x_polyarchy.mean()),3)}
for y in [1945,1950,1960,1970,1978,1985,1989,1991,1995,2000,2005,2008,2011,2012,2015,2019,2020,2021,2022,2023,2024,2025]:
    if y in out: o=out[y]; print(y,o, 'dem share', round((o['elect_dem']+o['lib_dem'])/o['n'],3))
json.dump(out,open('/home/claude/work/vdem_rows.json','w'))
# great powers
for cid in ['USA','CHN','RUS','IND','JPN','DEU','GBR','FRA','NZL']:
    g=df[(df.country_text_id==cid)&(df.year.isin([1950,1980,2000,2010,2016,2020,2024]))][['year','v2x_polyarchy','v2x_libdem','v2x_regime']]
    print(cid, g.values.round(2).tolist())
