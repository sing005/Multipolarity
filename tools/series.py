import sys, pyreadr, json
df = pyreadr.read_r(sys.argv[1])['vdem']
d=df[(df.year>=1945)&df.v2x_polyarchy.notna()]
EU=['DEU','GBR','FRA','ITA']
out={'O':{}, 'mean':{}, 'libdem':{}, 'pw':{}, 'gdp':{}}
for y,g in d.groupby('year'):
    y=int(y); out['mean'][y]=round(float(g.v2x_polyarchy.mean()),3)
    out['libdem'][y]=int((g.v2x_regime==3).sum())
    gg=g[g.e_gdp.notna()]
    if len(gg)>100:
        tot=gg.e_gdp.sum(); out['O'][y]=round(float((gg.v2x_polyarchy*gg.e_gdp).sum()/tot),3)
        out['gdp'][y]={c: round(float(gg[gg.country_text_id==c].e_gdp.sum()/tot),4) for c in ['USA','CHN','RUS','IND','JPN']}
        e=gg[gg.country_text_id.isin(EU)]; out['gdp'][y]['EUR']=round(float(e.e_gdp.sum()/tot),4)
    pw={}
    for c in ['USA','CHN','RUS','IND','JPN']:
        r=g[g.country_text_id==c]
        if len(r): pw[c]=round(float(r.v2x_polyarchy.iloc[0]),3)
    e=g[g.country_text_id.isin(EU)]
    pw['EUR']=round(float(e.v2x_polyarchy.mean()),3)
    out['pw'][y]=pw
json.dump(out,open('/home/claude/work/record.json','w'))
print({k:len(v) for k,v in out.items()})
print([ (y,out['O'][y]) for y in range(1946,2020,4)])
print(out['pw'][1946], out['pw'][1970])
