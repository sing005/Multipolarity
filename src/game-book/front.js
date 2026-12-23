/* What happens when someone taps the map. The land under the word changes regime, and the change is then passed from cell to nearest neighbour (von Neumann's four).
   A changed cell can pass the change on for `tau` sweeps. The chance that it reaches a given neighbour in that time is T. On a square lattice such a process
   dies out locally when T is below 1/2 and can run on when it is above (bond percolation: Kesten 1980; the link to epidemics: Grassberger 1983).
   T is set near 1/2, so the state of the world decides how far a tap goes. It has its own random numbers and does nothing until someone taps. */
const FRONT = (() => {
  const SET = { tau: 6, T0: .68, lean: .2, resist: .22, reach: 28 }; // SET (Claude): sweeps, base chance, weight of the world's leaning, weight of the state's resistance, cells after which the chance has fallen to 37%
  function make(S, ca, cells, seen) { // seen: called with each cell that a tap changes
    const { W, H, dem, owner, home, watched, P } = ca, N = W * H, fronts = [], X = v => Math.max(.01, Math.min(.99, v)); let size = null, sizeAt = null;
    const powerSize = p => { if (!size || sizeAt !== ca.released) { size = [0, 0, 0, 0, 0, 0]; for (let i = 0; i < N; i++) if (owner[i] >= 0 && owner[i] < 6) size[owner[i]]++; sizeAt = ca.released } return size[p] };
    function flip(f, i) { dem[i] = f.to; f.n++; if (seen) seen(i); const a = owner[i]; f.by[a] = (f.by[a] || 0) + 1; if (a < 6) { const d = (f.to ? 1 : -1) / powerSize(a), L = S.A[a].L; for (let l = 0; l < 4; l++) L[l] = X(L[l] + d) } } // a power's position moves with its land, so the engine carries the change on
    function chance(f, i, j, g) { const s = S.A[owner[j]], E = S.P, nref = .5 + .5 * Math.tanh((S.O - .5) / E.width), nu = E.nu * (.5 + Math.min(S.T, 50) / 50), thr = S.threat + .3 * Math.max(0, .35 - S.Lam);
      const b = P.kNorm * nu * (nref - .5) * 2 + P.kDemo * S.Lam - P.kThreat * thr * s.a - (owner[j] < 6 ? 0 : P.kSil * E.silence * 60 * s.D[4]) - (watched[j] ? P.kWatch : 0); // the leaning of the automaton's own rule
      const T = Math.max(.15, Math.min(.85, SET.T0 + SET.lean * Math.tanh(b * 1.5) * (f.to ? 1 : -1) - SET.resist * (f.to ? s.c : s.R))) * Math.exp(-g / SET.reach); // control resists democracy (p.6), institutions resist autocracy (p.15)
      return (1 - Math.pow(1 - T, 1 / SET.tau)) * (cells[i] !== cells[j] ? P.wb * 2 : 1) } // a border passes less, as in the automaton
    return { fronts, SET,
      start(list, to, at) { const f = { to, at, lit: [], n: 0, by: {}, done: false }; for (const i of list) if (home[i] >= 0 && dem[i] !== to) { flip(f, i); f.lit.push([i, 0, SET.tau]) } f.seed = f.n; fronts.push(f); return f },
      step() { for (const f of fronts) { if (f.done) continue; const next = [];
          for (const c of f.lit) { const [i, g] = c, x = i % W, y = (i / W) | 0; for (const j of [y > 0 ? i - W : -1, x < W - 1 ? i + 1 : i - W + 1, y < H - 1 ? i + W : -1, x > 0 ? i - 1 : i + W - 1]) { if (j < 0 || home[j] < 0 || dem[j] === f.to) continue; if (Math.random() < chance(f, i, j, g)) { flip(f, j); next.push([j, g + 1, SET.tau]) } } if (--c[2] > 0) next.push(c) }
          f.lit = next; if (!next.length) f.done = true } } } }
  return { make, SET };
})();
if (typeof module !== 'undefined') module.exports = FRONT;
