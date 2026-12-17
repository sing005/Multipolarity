// Replay checks for game v2 against the V-Dem record and against game v1.
global.ENGINEREF = require('../src/game-v2/engine.js');
const E = ENGINEREF, CA = require('../src/game-v2/ca.js'), GRID = require('../src/grid_data.js'), REC = require('../src/record_data.js');
const REC2 = Object.assign({}, REC, { smalls: GRID.smalls });
function runOne(seed, opts = {}, until = 2060) {
  const sim = E.makeSim(REC2, Object.assign({ seed, ca: CA.make(GRID, { cp: opts.cp }) }, opts, { par: Object.assign({ dt: 1 / 16 }, opts.par || {}) })), S = sim.S, out = { ops: {} };
  const watch = { 1: 0, 2: 0, 3: 0 };
  while (S.t < until - 1e-9) { sim.step(); const y = Math.round(S.t * 16) / 16;
    if (Math.abs(y - Math.round(y)) < 1e-9) { let m = 0, n = 0; for (let i = 6; i < S.A.length; i++) if (S.A[i].active) { m += E.pos(S.A[i]); n++ }
      const st = {}; for (const id of ['CHL', 'BRA', 'GTM', 'IRN', 'POL', 'PHL', 'NIC', 'PRT', 'AFG', 'GUY']) { const a = S.A.findIndex(q => q.id === id); st[id] = E.pos(S.A[a]) }
      let w = [0, 0, 0, 0], land = 0, tk = 0; for (let i = 0; i < S.ca.dem.length; i++) if (S.ca.home[i] >= 0 && S.ca.owner[i] >= 6) { land++; w[S.ca.watched[i]]++; tk += S.ca.track[i] }
      out[Math.round(y)] = { O: S.O, M: m / n, st, wCN: w[1] / land, wUS: w[2] / land, wT: w[3] / land, track: tk / land } } }
  out.log = S.log; return out;
}
module.exports = runOne;
if (require.main === module) {
  const offOps = Object.fromEntries(E.DECK.filter(c => c.op).map(c => [c.id, 'off']));
  const cases = { replay: {}, 'no covert ops': { states: offOps }, 'no Belt and Road': { states: { bri: 'off' } }, 'no reform in China': { states: { deng: 'flip' } } };
  for (const [k, o] of Object.entries(cases)) {
    const rs = [1, 2, 3].map(s => runOne(s, o, 2060.01)), f = (y, key) => (rs.reduce((a, r) => a + r[y][key], 0) / rs.length).toFixed(3);
    console.log('==', k);
    for (const y of [1960, 1970, 1980, 1990, 2000, 2010, 2019, 2025, 2040, 2060]) console.log(y, 'O', f(y, 'O'), (REC.O[y - 1950] ?? 0).toFixed(3), 'M', f(y, 'M'), (GRID.tmean[y - 1950] ?? 0).toFixed(3), 'watch CN/US/tech', f(y, 'wCN'), f(y, 'wUS'), f(y, 'wT'), 'track', f(y, 'track'));
    if (k === 'replay') for (const [id, ys] of Object.entries({ IRN: [1952, 1955], GTM: [1952, 1956], BRA: [1963, 1966], CHL: [1961, 1972, 1975, 1983, 1991], AFG: [1978, 1991], GUY: [1960, 1973], PRT: [1973, 1977], POL: [1980, 1991], PHL: [1983, 1988], NIC: [1979, 1991] }))
      console.log(id, ys.map(y => y + ':' + (rs.reduce((a, r) => a + r[y].st[id], 0) / rs.length).toFixed(2)).join(' '));
  }
}
