// the letters of the states: do they stay in their land, is the angle of reflection the angle of incidence, how much of the land do they reach?
const T = require('./letters-test.js'), E = T.E, L = require('../src/game-book/letters.js');
const a = T.make(1), ca = a.S.ca, W = ca.W, visits = {}, first = {}; let out = 0, steps = 0, far = 0;
const land = () => { const o = {}; for (let c = 0; c < ca.room.length; c++) if (ca.room[c] >= 0) o[ca.room[c]] = (o[ca.room[c]] || 0) + 1; return o };
while (a.S.t < 2059.9) { const was = ca.states.map(b => [b, b.cell]); a.step(); for (const b of ca.states) { steps++; const c2 = b.cell - b.cell % W + (b.cell + 1) % W; if (ca.ent[b.cell] !== b.k || ca.ent[c2] !== b.k) out++; (visits[b.code] ??= new Set()).add(b.cell) } }
const R = land(), n = ca.states.length, sh = ca.states.map(b => [b.code, R[b.k], visits[b.code].size / R[b.k], b.hits]);
console.log('states with letters', n, '| steps', steps, '| outside their own land', out, '| reflected at the border', ca.stats.mirror, '| by the side of a cell', ca.stats.face);
console.log('share of its room each has been on, 1950-2060:', sh.sort((p, q) => q[1] - p[1]).map(q => q[0] + ' ' + Math.round(q[2] * 100) + '%').join(', '));
const g = ca.states.map(b => [b.code, Math.round(Math.atan2(b.dy, b.dx) * 180 / Math.PI)]); console.log('directions in 2060, degrees:', g.slice(0, 16).map(q => q.join(' ')).join(', '));
