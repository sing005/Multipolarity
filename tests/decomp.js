global.ENGINEREF=require('../src/engine2.js');const E=ENGINEREF,CA=require('../src/ca.js'),GRID=require('../src/grid_data.js'),REC=require('../src/record_data.js');const b=require('../data/cabest.json');
const T=JSON.parse(require('fs').readFileSync(__dirname+'/../data/tiles.json'));const TT={};for(const t of T)TT[t.a]=t;
const sim=E.makeSim(Object.assign({},REC,{smalls:GRID.smalls}),{seed:1,par:{dt:1/16},ca:CA.make(GRID,{cp:b.cp})});const S=sim.S;
while(S.t<2019)sim.step();
let mw=0,mx=0,rw=0,rx=0;const rows=[];
for(let i=6;i<S.A.length;i++){const a=S.A[i];const t=TT[a.id];if(!t||!t.g19||t.x19==null)continue;mw+=t.g19;mx+=t.g19*E.pos(a);rx+=t.g19*t.x19;rows.push([a.id,t.g19,E.pos(a),t.x19,S.ca.lists[i].length])}
console.log('weighted model',(mx/mw).toFixed(3),'record',(rx/mw).toFixed(3));
rows.sort((p,q)=>q[1]-p[1]);console.log(rows.slice(0,22).map(r=>r[0]+' g'+(r[1]*100).toFixed(1)+' m'+r[2].toFixed(2)+' r'+r[3].toFixed(2)+' c'+r[4]).join('\n'));
console.log('powers',S.A.slice(0,6).map(E.pos).map(v=>v.toFixed(2)).join(' '));
