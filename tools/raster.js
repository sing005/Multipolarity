const NM='/home/claude/dl/npm/node_modules/';
const topo=require(NM+'topojson-client'), iso=require(NM+'i18n-iso-countries');
const world=JSON.parse(require('fs').readFileSync(NM+'world-atlas/countries-50m.json','utf8'));
const fc=topo.feature(world, world.objects.countries);
const W=256,H=100,LAT0=83.5,DEG=360/W;
const fixPoly=p=>{let mn=999,mx=-999;for(const [x] of p[0]){mn=Math.min(mn,x);mx=Math.max(mx,x)}return mx-mn>180?p.map(r=>r.map(([x,y])=>[x<0?x+360:x,y])):p};
const feats=fc.features.map(f=>{const a3=iso.numericToAlpha3(f.id)||null;const polys=(f.geometry?(f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates):[]).map(fixPoly);
  let bb=[180,90,-180,-90];for(const p of polys)for(const [x,y] of p[0]){bb[0]=Math.min(bb[0],x);bb[1]=Math.min(bb[1],y);bb[2]=Math.max(bb[2],x);bb[3]=Math.max(bb[3],y)}
  let area=0;for(const p of polys){const r=p[0];for(let i=0,j=r.length-1;i<r.length;j=i++)area+=(r[j][0]-r[i][0])*(r[j][1]+r[i][1])}
  return {a3,name:f.properties.name,polys,bb,area:Math.abs(area/2)}});
function inRing(r,x,y){let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const [xi,yi]=r[i],[xj,yj]=r[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c}
function inPoly(p,x,y){if(!inRing(p[0],x,y))return false;for(let k=1;k<p.length;k++)if(inRing(p[k],x,y))return false;return true}
const grid=new Array(W*H).fill(null);
for(let r=0;r<H;r++)for(let c=0;c<W;c++){const lon=-180+(c+.5)*DEG,lat=LAT0-(r+.5)*DEG;
  for(const f of feats){let hit=false;for(const L of [lon,lon+360]){if(L<f.bb[0]||L>f.bb[2]||lat<f.bb[1]||lat>f.bb[3])continue;if(f.polys.some(p=>inPoly(p,L,lat))){hit=true;break}}if(hit){grid[r*W+c]=f.a3||('X:'+f.name);break}}}
// tiny countries: claim the cell nearest the centroid of their largest polygon
const want=new Set(JSON.parse(require('fs').readFileSync('/home/claude/work/tiles.json','utf8')).map(t=>t.a));
const counts={};for(const g of grid)if(g)counts[g]=(counts[g]||0)+1;
const added=[];
for(const f of feats){if(!f.a3||!want.has(f.a3)||counts[f.a3])continue;
  let best=null,ba=-1;for(const p of f.polys){let a=0;const r=p[0];for(let i=0,j=r.length-1;i<r.length;j=i++)a+=(r[j][0]-r[i][0])*(r[j][1]+r[i][1]);if(Math.abs(a)>ba){ba=Math.abs(a);best=r}}
  if(!best)continue;let cx=0,cy=0;for(const [x,y] of best){cx+=x;cy+=y}cx/=best.length;cy/=best.length;
  const c=Math.max(0,Math.min(W-1,Math.floor((cx+180)/DEG))),r=Math.max(0,Math.min(H-1,Math.floor((LAT0-cy)/DEG)));
  grid[r*W+c]=f.a3;counts[f.a3]=1;added.push(f.a3)}
const missingWanted=[...want].filter(a=>!counts[a]);
console.log('countries on grid',Object.keys(counts).length,'added tiny',added.length,'missing',missingWanted.join(' '));
require('fs').writeFileSync('/home/claude/work/grid.json',JSON.stringify({W,H,LAT0,DEG,grid}));
// ascii preview
let s='';for(let r=0;r<H;r+=2){let l='';for(let c=0;c<W;c+=2){const g=grid[r*W+c];l+=g?(g==='RUS'?'R':g==='CHN'?'C':g==='USA'?'U':g==='IND'?'I':'#'):'.'}s+=l+'\n'}console.log(s);
