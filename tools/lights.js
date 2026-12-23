// Bakes the land mask and city weights for the ASCII version: 2 x 3 zones for each character (512 x 150 zones on the 256 x 100 map).
// Land: Natural Earth 1:50m (world-atlas). Cities of 1,000 people and more: GeoNames, through the npm package all-the-cities.
const NM = '/home/claude/dl/npm/node_modules/', fs = require('fs');
const topo = require(NM + 'topojson-client'), iso = require(NM + 'i18n-iso-countries'), cities = require(NM + 'all-the-cities');
const GRID = require('../src/grid_data.js');
const W = GRID.W, H = GRID.H, LAT0 = 83.5, DEG = 360 / W, ZW = W * 2, ZH = H * 1.5, DX = 360 / ZW, DY = DEG * H / ZH;
const world = JSON.parse(fs.readFileSync(NM + 'world-atlas/countries-50m.json', 'utf8')), fc = topo.feature(world, world.objects.countries);
const fix = p => { let a = 999, b = -999; for (const [x] of p[0]) { a = Math.min(a, x); b = Math.max(b, x) } return b - a > 180 ? p.map(r => r.map(([x, y]) => [x < 0 ? x + 360 : x, y])) : p };
const polys = []; for (const f of fc.features) { if (!f.geometry) continue; let a3 = iso.numericToAlpha3(f.id) || (f.properties.name === 'Somaliland' ? 'SOM' : null); for (const q of (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates)) { const p = fix(q); let bb = [999, 999, -999, -999]; for (const [x, y] of p[0]) bb = [Math.min(bb[0], x), Math.min(bb[1], y), Math.max(bb[2], x), Math.max(bb[3], y)]; polys.push({ a3, p, bb }) } }
const inR = (r, x, y) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c } return c };
const at = (lon, lat) => { for (const o of polys) for (const L of [lon, lon + 360]) { if (L < o.bb[0] || L > o.bb[2] || lat < o.bb[1] || lat > o.bb[3]) continue; if (inR(o.p[0], L, lat) && !o.p.slice(1).some(h => inR(h, L, lat))) return o } return null };
// land: a zone is land when at least 2 of its 4 sample points are
const land = new Uint8Array(ZW * ZH);
for (let y = 0; y < ZH; y++) for (let x = 0; x < ZW; x++) { let n = 0; for (const [u, v] of [[.25, .25], [.75, .25], [.25, .75], [.75, .75]]) if (at(-180 + (x + u) * DX, LAT0 - (y + v) * DY)) n++; land[y * ZW + x] = n >= 2 ? 1 : 0 }
// every zone takes its state from the automaton's cell; a cell of land with no land zone (a small island) gets one
const cellOf = (zx, zy) => Math.min(H - 1, Math.floor((zy + .5) / 1.5)) * W + (zx >> 1);
const has = new Set(); for (let y = 0; y < ZH; y++) for (let x = 0; x < ZW; x++) if (land[y * ZW + x]) has.add(cellOf(x, y));
let added = 0; for (let y = 0; y < ZH; y++) for (let x = 0; x < ZW; x++) { const c = cellOf(x, y); if (GRID.cells[c] >= 0 && !has.has(c)) { land[y * ZW + x] = 1; has.add(c); added++ } }
// cities: population to the zone the city is in, or the nearest land zone of the map within 3 zones
const pop = new Float64Array(ZW * ZH); let lost = 0, tot = 0;
for (const c of cities) { const [lon, lat] = c.loc.coordinates, x = Math.floor((lon + 180) / DX) % ZW, y = Math.floor((LAT0 - lat) / DY); tot += c.population; if (y < 0 || y >= ZH) { lost += c.population; continue }
  let best = -1, bd = 99; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const yy = y + j, xx = (x + i + ZW) % ZW; if (yy < 0 || yy >= ZH || !land[yy * ZW + xx]) continue; const d = i * i + j * j * 1.7; if (d < bd) { bd = d; best = yy * ZW + xx } }
  if (best < 0) lost += c.population; else pop[best] += c.population }
// a little spread, so a city is brighter at its centre and fades into its surroundings
const sp = new Float64Array(ZW * ZH); const K = [[0, 0, .6], [1, 0, .07], [-1, 0, .07], [0, 1, .05], [0, -1, .05], [1, 1, .025], [-1, 1, .025], [1, -1, .025], [-1, -1, .025], [2, 0, .03], [-2, 0, .03]];
for (let y = 0; y < ZH; y++) for (let x = 0; x < ZW; x++) { const p = pop[y * ZW + x]; if (!p) continue; for (const [i, j, k] of K) { const yy = y + j; if (yy < 0 || yy >= ZH) continue; const q = yy * ZW + (x + i + ZW) % ZW; if (land[q]) sp[q] += p * k; else sp[y * ZW + x] += p * k } }
// 5-bit log scale from 1,000 to 30 million; a digit in base 32 per land zone, runs of sea as ~n;
const enc = v => v < 1000 ? 0 : Math.min(31, 1 + Math.round(Math.log(v / 1000) / Math.log(30000) * 30));
let s = '', run = 0; for (let i = 0; i < ZW * ZH; i++) { if (!land[i]) { run++; continue } if (run) { s += run < 3 ? '.'.repeat(run) : '~' + run + ';'; run = 0 } s += enc(sp[i]).toString(32) }
fs.writeFileSync(__dirname + '/../src/game-ascii/lights_data.js', `/* Land and city population at 2 x 3 zones per character. Natural Earth 1:50m; GeoNames cities (CC BY 4.0). Built by tools/lights.js */\nconst LIGHTS = { W: ${ZW}, H: ${ZH}, s: ${JSON.stringify(s)} };\n`);
console.log('land zones', land.reduce((a, b) => a + b, 0), 'added', added, 'population placed', ((tot - lost) / tot).toFixed(4), 'bytes', s.length);
