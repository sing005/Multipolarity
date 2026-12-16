import sys, pyreadr, json
df = pyreadr.read_r(sys.argv[1])['vdem']
gcols=[c for c in df.columns if c.startswith('e_gdp') or c.startswith('e_pop') or c in ('e_mipopula',)]
print(gcols)
d=df[(df.year>=1945)&df.v2x_polyarchy.notna()]
for y in [1950,1960,1970,1980,1990,2000,2005,2010,2015,2019,2020,2022,2024,2025]:
    g=d[d.year==y]
    row=[y]
    for w in ['e_gdp','e_pop']:
        if w in g.columns:
            gg=g[g[w].notna()]
            row.append((w,len(gg),round(float((gg.v2x_polyarchy*gg[w]).sum()/gg[w].sum()),3)))
    print(row)
for cid in ['USA','CHN','RUS','IND','JPN','DEU','GBR','FRA']:
    g=df[(df.country_text_id==cid)&(df.year.isin([2021,2022,2023,2024,2025]))][['year','v2x_polyarchy']]
    print(cid, g.values.round(2).tolist())
# GDP shares of powers
for y in [1950,1978,1990,2000,2010,2019]:
    g=d[d.year==y]; tot=g.e_gdp.sum()
    print(y, {c: round(float(g[g.country_text_id==c].e_gdp.sum()/tot),3) for c in ['USA','CHN','RUS','IND','JPN','DEU','GBR','FRA','ITA']})
print(d[d.e_gdp.notna()].year.max())
