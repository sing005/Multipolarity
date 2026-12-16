import sys, pyreadr, json
w=pyreadr.read_r(sys.argv[1]); w=w[list(w.keys())[0]]
df=pyreadr.read_r(sys.argv[2])['vdem']
P={'USA':0,'DEU':1,'GBR':1,'FRA':1,'ITA':1,'JPN':2,'RUS':3,'CHN':4,'IND':5}
SOV=['ARM','AZE','BLR','EST','GEO','KAZ','KGZ','LVA','LTU','MDA','TJK','TKM','UKR','UZB']
YUG={'HRV':'SRB','SVN':'SRB','BIH':'SRB','MKD':'SRB','MNE':'SRB','XKX':'SRB'}
ids=set(df.country_text_id.unique())
def val(c,y,col='v2x_polyarchy'):
    x=df[(df.country_text_id==c)&(df.year==y)][col]
    return None if len(x)==0 or x.iloc[0]!=x.iloc[0] else float(x.iloc[0])
t50=df[df.year==1950].e_gdp.sum(); t19=df[df.year==2019].e_gdp.sum()
rows=[];miss=[]
for _,r in w.iterrows():
    a=r['alpha.3']
    if a=='ATA': continue
    kind='small'; src=a
    if a in P: kind='power'
    elif a in SOV: kind='soviet'
    elif a in YUG and val(a,1950) is None: src=YUG[a]
    x50=val(src,1950)
    if kind=='small' and x50 is None:
        # first available year
        sub=df[(df.country_text_id==a)&df.v2x_polyarchy.notna()]
        if len(sub): x50=float(sub.sort_values('year').v2x_polyarchy.iloc[0]); kind='small'
        else: miss.append(a); kind='none'
    g50=val(src,1950,'e_gdp'); g19=val(a,2019,'e_gdp')
    reg=val(a,2019,'e_regionpol_6C') or val(src,1950,'e_regionpol_6C')
    rows.append({'a':a,'n':r['name'],'x':int(r.x),'y':int(-r.y),'kind':kind,'p':P.get(a,-1),'x50':None if x50 is None else round(x50,3),
      'x91':None if val(a,1991) is None else round(val(a,1991),3),'g50':0 if g50 is None else g50/t50,'g19':0 if g19 is None else g19/t19,
      'reg':int(reg) if reg else 0,'x19':val(a,2019),'x25':val(a,2025)})
print(len(rows),'missing',miss)
json.dump(rows,open('/home/claude/work/tiles.json','w'))
import collections; print(collections.Counter(r['kind'] for r in rows))
# yearly mean polyarchy over CA set (small + soviet after they exist)
setc=[r['a'] for r in rows if r['kind'] in ('small','soviet')]
d=df[df.country_text_id.isin(setc)&(df.year>=1950)]
m=d.groupby('year').v2x_polyarchy.mean()
json.dump({int(k):round(float(v),3) for k,v in m.items()},open('/home/claude/work/tmean.json','w'))
print({y:round(float(m[y]),3) for y in [1950,1970,1990,2000,2010,2019,2025]})
