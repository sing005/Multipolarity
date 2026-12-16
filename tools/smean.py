import sys, pyreadr, json
df = pyreadr.read_r(sys.argv[1])['vdem']
ids=[s[0] for s in json.load(open('/home/claude/work/smalls.json')) for s in [ (s['id'],) ]]
d=df[df.country_text_id.isin(ids)&(df.year>=1950)]
m=d.groupby('year').v2x_polyarchy.mean().round(3)
print(len(ids)); print(m.loc[[1950,1960,1970,1980,1990,1995,2000,2010,2019,2025]].to_dict())
json.dump({int(k):float(v) for k,v in m.items()},open('/home/claude/work/smean.json','w'))
