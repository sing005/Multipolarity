global.ENGINEREF=require('../src/engine2.js'); const E=ENGINEREF, CA=require('../src/ca.js'), GRID=require('../src/grid_data.js'), REC=require('../src/record_data.js');
const REC2=Object.assign({},REC,{smalls:GRID.smalls});
function runOne(seed,opts={},until=2060){const sim=E.makeSim(REC2,Object.assign({seed,par:Object.assign({dt:1/16},opts.par||{}),ca:CA.make(GRID,{cp:opts.cp})},opts,{par:Object.assign({dt:1/16},opts.par||{})}));const S=sim.S;const out={};
 while(S.t<until-1e-9){sim.step();const y=Math.round(S.t*16)/16;if(Math.abs(y-Math.round(y))<1e-9){let m=0,n=0;for(let i=6;i<S.A.length;i++)if(S.A[i].active){m+=E.pos(S.A[i]);n++}out[Math.round(y)]={O:S.O,M:m/n,P:S.A.slice(0,6).map(E.pos)}}}
 out.flips=S.ca.flips.length;out.log=S.log;return out}
module.exports=runOne;
if(require.main===module){const t0=Date.now();const runs=[1,2,3].map(s=>runOne(s));console.log('ms/run',(Date.now()-t0)/3);
 for(const y of [1951,1960,1970,1980,1990,1995,2000,2005,2010,2015,2019,2025,2030,2040,2050,2060]){const a=k=>runs.reduce((s,r)=>s+r[y][k],0)/runs.length;
  console.log(y,'O',a('O').toFixed(3),REC.O[y-1950]!==undefined?REC.O[y-1950].toFixed(3):' -   ','M',a('M').toFixed(3),GRID.tmean[y-1950]!==undefined?GRID.tmean[y-1950].toFixed(3):' -')}
 console.log('flips',runs.map(r=>r.flips))}
