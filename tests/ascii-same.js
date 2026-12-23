// The ASCII version must be the same model as version 2: same seed, same world, year by year.
const G = require('../src/grid_data.js'), REC = require('../src/record_data.js'), R2 = Object.assign({}, REC, { smalls: G.smalls });
function go(dir, seed) { const E = require(dir + 'engine.js'); global.ENGINEREF = E; const C = require(dir + 'ca.js'), sim = E.makeSim(R2, { seed, par: { dt: 1 / 16 }, ca: C.make(G) }), out = [];
  while (sim.S.t < 2060 - 1e-9) { sim.step(); if (Math.abs(sim.S.t - Math.round(sim.S.t)) < 1e-9) out.push([sim.S.t, sim.S.O, Array.from(sim.S.ca.dem).join(''), Array.from(sim.S.ca.watched).join(''), Array.from(sim.S.ca.track).join('')]) } return JSON.stringify(out) }
for (const seed of [1, 2, 3]) { const same = go('../src/game-v2/', seed) === go('../src/game-ascii/', seed); console.log('seed', seed, same ? 'identical' : 'DIFFERENT'); if (!same) process.exitCode = 1 }
