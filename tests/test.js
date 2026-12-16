const E=require('../src/engine.js'), REC=require('../src/record_data.js');
const P=['USA','EUR','JPN','RUS','CHN','IND'];
function summary(opts,label,n=12){
  const runs=[];for(let s=1;s<=n;s++)runs.push(E.run(REC,Object.assign({seed:s},opts)));
  const yi=y=>runs[0].t.indexOf(y);
  const avg=(f)=>runs.reduce((a,r)=>a+f(r),0)/runs.length;
  console.log('==',label);
  let eO=0,eM=0,cnt=0;
  for(const y of [1951,1960,1970,1980,1990,1995,2000,2005,2010,2015,2019,2025,2030,2040,2050,2060]){
    const i=yi(y);if(i<0)continue;
    const O=avg(r=>r.O[i]),M=avg(r=>r.mean[i]);
    const rO=REC.O[y-1950],rM=REC.smean[y-1950];
    if(rO!==undefined){eO+=(O-rO)**2;cnt++} if(rM!==undefined)eM+=(M-rM)**2;
    const pw=P.map((k,p)=>avg(r=>r.P[i][p]).toFixed(2)+(REC.pw[k][y-1950]!==undefined?'/'+REC.pw[k][y-1950].toFixed(2):'')).join(' ');
    console.log(y,'O',O.toFixed(3),rO!==undefined?rO.toFixed(3):'  -  ','M',M.toFixed(3),rM!==undefined?rM.toFixed(3):'  -  ','Lam',avg(r=>r.Lam[i]).toFixed(2),'S',avg(r=>r.Scn[i]).toFixed(2),'|',pw);
  }
  for(const y of [1978,2000,2019,2040,2060]){const i=yi(y);const f=runs[0];}
  const fin=runs.map(r=>r.O[r.O.length-1]);fin.sort();
  console.log('O2060 runs:',fin.map(v=>v.toFixed(2)).join(' '),' share<0.5:',fin.filter(v=>v<.5).length+'/'+fin.length);
  console.log('episodes/yr 1950-2019:',(avg(r=>r.events.filter(e=>e[0]<2019).length)/69).toFixed(2));
  return runs;
}
module.exports=summary;
if(require.main===module){summary({},'replay');}
