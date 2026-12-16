import sys, pyreadr, json
df = pyreadr.read_r(sys.argv[1])['vdem']
P=['USA','CHN','RUS','IND','JPN','DEU','GBR','FRA','ITA']
print('region col' , [c for c in df.columns if 'region' in c][:10])
d=df[df.year.isin([1950,2019,2025])]
rows=[]
base=df[df.year==1950]; tot=base.e_gdp.sum()
for _,r in base.iterrows():
    c=r.country_text_id
    if c in P or r.v2x_polyarchy!=r.v2x_polyarchy: continue
    def v(y,col='v2x_polyarchy'):
        x=df[(df.country_text_id==c)&(df.year==y)][col]
        return None if len(x)==0 or x.iloc[0]!=x.iloc[0] else round(float(x.iloc[0]),3)
    g=r.e_gdp
    rows.append({'id':c,'name':r.country_name,'reg':int(r.e_regionpol_6C) if r.e_regionpol_6C==r.e_regionpol_6C else 0,
      'x50':round(float(r.v2x_polyarchy),3),'g50':round(float(g/tot),5) if g==g else 0,'x19':v(2019),'x25':v(2025),'g19':None})
t19=df[df.year==2019].e_gdp.sum()
for row in rows:
    x=df[(df.country_text_id==row['id'])&(df.year==2019)].e_gdp
    row['g19']=round(float(x.iloc[0]/t19),5) if len(x) and x.iloc[0]==x.iloc[0] else 0
json.dump(rows,open('/home/claude/work/smalls.json','w'))
print(len(rows)); import collections; print(collections.Counter(r['reg'] for r in rows))
print([ (r['id'],r['reg'],r['x50'],r['x25']) for r in rows if r['id'] in ('NZL','AUS','TWN','KOR','POL','NGA','BRA','ZAF','IDN','PAK','HUN','TUR')])
for y in [1950,1960,1970,1978,1990,2000,2010,2019]:
    print(y, json.load(open('/home/claude/work/record.json'))['gdp'][str(y)])
pw=json.load(open('/home/claude/work/record.json'))['pw']
for y in ['1946','1950','1952','1960','1966','1970','1980','1991','1995','2000','2008','2014','2016','2019','2021','2025']: print(y,pw[y])
