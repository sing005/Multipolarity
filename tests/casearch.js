const runOne=require('./catest.js'), GRID=require('../src/grid_data.js'), REC=require('../src/record_data.js');
function score(cp,seeds=[1,2]){let e=0,n=0;const rs=seeds.map(s=>runOne(s,{cp},2025.01));
 for(let y=1951;y<=2025;y++){const M=rs.reduce((a,r)=>a+r[y].M,0)/rs.length;e+=(M-GRID.tmean[y-1950])**2;n++;
   if(y<=2019){const O=rs.reduce((a,r)=>a+r[y].O,0)/rs.length;e+=.5*(O-REC.O[y-1950])**2}}
 return Math.sqrt(e/n)}
let rnd=((a)=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296})(7);
const lo={r:.0005,eps:.000005,kNorm:.5,kDemo:.05,kThreat:.4,qAssim:.03,qInt:.03,ants:25,kSil:.3,wb:.3,kWatch:.1};
const hi={r:.01,eps:.0002,kNorm:12,kDemo:.8,kThreat:3,qAssim:.6,qInt:.4,ants:120,kSil:3,wb:.9,kWatch:.9};
let best=null;const t0=Date.now();
for(let k=0;k<80&&Date.now()-t0<520000;k++){const cp={};for(const key in lo)cp[key]=lo[key]*Math.pow(hi[key]/lo[key],rnd());
 if(best&&k>18){for(const key in lo)cp[key]=Math.min(hi[key],Math.max(lo[key],best.cp[key]*Math.exp((rnd()-.5)*.8)))}
 const s=score(cp,[1]);if(!best||s<best.s){best={s,cp};console.log(k,s.toFixed(4),JSON.stringify(Object.fromEntries(Object.entries(cp).map(([a,b])=>[a,+b.toPrecision(3)]))))}}
require('fs').writeFileSync('cabest.json',JSON.stringify(best));
