const E=require('../src/engine.js'), REC=require('../src/record_data.js');
function stat(opts,n=16){const r=[];for(let s=1;s<=n;s++)r.push(E.run(REC,Object.assign({seed:s},opts)));
 const at=y=>{const i=r[0].t.indexOf(y);const v=r.map(x=>x.O[i]).sort((a,b)=>a-b);return [v[0],v[n>>1],v[n-1]].map(x=>x.toFixed(2)).join('/')};
 const below=r.filter(x=>x.O[x.O.length-1]<.5).length;
 const M=y=>{const i=r[0].t.indexOf(y);return (r.reduce((a,x)=>a+x.mean[i],0)/n).toFixed(2)};
 const sh=(r.reduce((a,x)=>a+x.final.A[4].g,0)/n).toFixed(2);
 return `O2000 ${at(2000)} O2025 ${at(2025)} O2040 ${at(2040)} O2060 ${at(2060)}  M2060 ${M(2060)} CNshare ${sh} below.5: ${below}/${n}`}
const cases={replay:{},
 'deng flip':{states:{deng:'flip'}}, 'tian flip':{states:{tian:'flip'}}, 'wto flip':{states:{wto:'flip'}}, 'ussr flip':{states:{ussr:'flip'}},
 'no gfc':{states:{gfc:'off'}}, 'no covid':{states:{covid:'off'}}, 'no iraq':{states:{iraq:'off'}}, 'no trump x2':{states:{trump:'off',tr24:'off'}}, 'no modi':{states:{modi:'off'}},
 'emerg flip':{states:{emerg:'flip'}},
 'res 2027':{states:{e_res:'on'}}, 'res 2010':{states:{e_res:'on'},years:{e_res:2010}}, 'conf 2027':{states:{e_conf:'on'}}, 'ccp tighten 2029':{states:{e_ccp:'on'}},'ccp collapse 2029':{states:{e_ccp:'flip'}},
 'india helm':{states:{e_ind:'on'}}, 'panopticon':{states:{e_pan:'on'}}, 'dem US':{states:{e_dem:'on'}}, 'depression':{states:{e_shock:'on'}},
 'res+conf+collapse':{states:{e_res:'on',e_conf:'on',e_ccp:'flip'}},
 'gfc 1998':{years:{gfc:1998}}, 'no hazards':{hazards:false}};
for(const [k,o] of Object.entries(cases))console.log(k.padEnd(18),stat(o));
