// What decides? For every change that the rule makes: which parts of the sum could not be left out? A part decides when the change would not have happened without it. By kind of land.
const T = require('./letters-test.js'), KIND = {}, PART = ['neighbours', 'words', 'state', 'usual', 'wave', 'threat', 'watched'];
for (const seed of [1, 2]) for (const y of [1958, 1974, 1990, 2003, 2015, 2021, 2035]) { const s = T.make(seed), ca = s.S.ca; while (s.S.t < y) s.step();
  const kind = ca.list.map(L => { if (!L.length) return ''; let m = 0; for (const c of L) m += ca.lev[c] / 5 / L.length; return m > .66 ? 'democratic' : m < .33 ? 'autocratic' : 'hybrid' });
  for (let g = 0; g < 40; g++) { for (const L of ca.list) for (const c of L) { if (ca.over[c] >= 0) continue; const p = ca.parts(c); if (p.rest) continue; const v = p.sum, d = v > 0 ? 1 : -1; if (v * d <= p.hold || (d > 0 ? p.lev === 5 : p.lev === 0)) continue;
      const o = KIND[kind[ca.ent[c]]] ??= { n: 0, age: 0, by: PART.map(_ => 0) }, val = [p.nb.reduce((a, q) => a + q.v, 0), p.word + p.letter, p.state, p.usual, p.wave, p.fear, p.watch]; o.n++; val.forEach((u, i) => { if ((v - u) * d <= p.hold) o.by[i]++ }); if (p.hold > ca.P.hold * 2) o.age++ }
    ca.generation() } }
for (const k in KIND) { const o = KIND[k]; console.log(k.padEnd(11), String(o.n).padStart(6), 'changes | would not have happened without:', PART.map((q, i) => q + ' ' + (o.by[i] / o.n * 100).toFixed(0) + '%').join(', ')) }
