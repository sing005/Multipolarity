const fs=require('fs');const g=JSON.parse(fs.readFileSync('grid.json'));const tiles=JSON.parse(fs.readFileSync('tiles.json'));
const T={};for(const t of tiles)T[t.a]=t;
const codes=[...new Set(g.grid.filter(Boolean).map(c=>c==='X:Somaliland'?'SOM':c))].filter(c=>!c.startsWith('X:'));
const countries=codes.map(c=>{const t=T[c];return [c,t?t.n:c,t?t.kind:'none']});
const idx={};countries.forEach((c,i)=>idx[c[0]]=i);
const cells=g.grid.map(c=>{if(!c)return -1;if(c==='X:Somaliland')c='SOM';const i=idx[c];return i===undefined||countries[i][2]==='none'?-1:i});
// smalls for the engine: tile rows of kind small or soviet that have cells
const has=new Set(cells.filter(i=>i>=0).map(i=>countries[i][0]));
const smalls=tiles.filter(t=>(t.kind==='small'||t.kind==='soviet')&&has.has(t.a)).map(t=>[t.a,t.n,t.reg,t.x50??0.1,t.g50||0,t.kind,t.g19||0,t.x91]);
const tm=JSON.parse(fs.readFileSync('tmean.json'));
const out={W:g.W,H:g.H,cellsStr:cells.map(i=>String.fromCharCode(i<0?46:192+i)).join(''),countries,smalls,tmean:Array.from({length:76},(_,k)=>tm[1950+k])};
fs.writeFileSync('grid_data.js','const GRID='+JSON.stringify(out)+';\nGRID.cells=Int16Array.from(GRID.cellsStr,ch=>ch==="."?-1:ch.charCodeAt(0)-192);\nif(typeof module!=="undefined")module.exports=GRID;\n');
console.log('countries',countries.length,'smalls',smalls.length,'bytes',fs.statSync('grid_data.js').size, 'maxidx', countries.length+48);
