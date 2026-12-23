/* The letters are the cells. One letter is one cell of a 256 x 50 grid, and its case is its state: lower case democratic, capital autocratic.

   THE RULE, for every letter in every generation, all at once and with nothing random in it:
     add up the four nearest letters (above, right, below, left): +1 for lower case, -1 for a capital
       a neighbour that has just changed counts three times, for three generations; a neighbour across a border counts half
     add the leaning of the word and of the letter itself, both measured in the book, and the leaning of the state
     take away 1 if the land under the letter is watched
     a letter changes when the sum is more than 1.5 against its case; then it rests for a few generations
   ANTS follow Langton's rule on the letters: on lower case turn right, on a capital turn left, switch the case of the letter, move on one cell.
   THE TEXT moves by a neighbour rule too: every few generations each cell takes the letter, with its case, of the next cell of its state.
   A tap switches the letters of a word and sets down an ant there.

   The history enters through the leaning of the state. The engine (Ogden's five themes) says where a state should stand; its leaning rises or falls until
   enough letters have changed, and pulls back when they go too far. The engine's position is drawn in turn towards what the letters have done. Which letters change, when, and how far a change
   runs is decided by the neighbours. A model of this kind (fixed thresholds, nearest neighbours, a slowly rising push) is the random-field Ising model at zero
   temperature: Sethna et al. 1993; for social change, Granovetter 1978 and Bouchaud 2013. */
const LETTERS = (() => {
  const SET = { // Claude's settings
    fresh: 3, hot: 3, rest: 4, hold: 1.5, border: .5, watch: 1, word: .7, letter: .5,
    back: 10,                        // neighbours by which a state leans back when its letters stand a whole 1.0 away from the engine: without it middle-sized states swing from one extreme to the other
    gain: .22, follow: .25,          // how fast a state's leaning answers the engine (per generation), and the engine answers the letters (per year)
    shift: 3,                        // generations between two moves of the text
    ants: 44.6, most: 40, life: 60,  // as in version 2
    qWatch: .5, usWatch: 32 / 63, qTrack: .1, opCells: 25, // as in version 2
    push: 5, reach: 16,               // a neighbour changed by a tap counts this much, up to this many cells from the tap
    yours: 220                       // generations an ant of the player lives
  };
  /* the map in letters: from the zones of the ASCII version, the state of each character */
  function land(GRID, LIGHTS) { const W = GRID.W, H = GRID.H / 2, ZW = LIGHTS.W, NZ = ZW * LIGHTS.H, zcell = new Int32Array(NZ).fill(-1), zpop = new Float32Array(NZ), isLand = new Uint8Array(W * H), cell = new Int16Array(W * H).fill(-1); let z = 0; const s = LIGHTS.s;
    const put = v => { const y = (z / ZW) | 0, x = z % ZW, cy = Math.min(GRID.H - 1, Math.floor((y + .5) / 1.5)), cx = x >> 1; let c = cy * W + cx;
      if (GRID.cells[c] < 0) { let b = -1, bd = 99; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const yy = cy + j; if (yy < 0 || yy >= GRID.H) continue; const q = yy * W + (cx + i + W) % W, d = i * i + j * j; if (GRID.cells[q] >= 0 && d < bd) { bd = d; b = q } } if (b >= 0) c = b }
      zcell[z] = c; zpop[z] = v ? 1000 * Math.pow(30000, (v - 1) / 30) : 0; isLand[((y / 3) | 0) * W + cx] = 1; z++ };
    for (let i = 0; i < s.length; i++) { const q = s[i]; if (q === '.') z++; else if (q === '~') { const j = s.indexOf(';', i); z += +s.slice(i + 1, j); i = j } else put(parseInt(q, 32)) }
    const got = {}, first = {}; for (let c = 0; c < W * H; c++) { if (!isLand[c]) continue; const v = {}; let bn = 0; for (let k = 0; k < 6; k++) { const q = zcell[(((c / W) | 0) * 3 + (k >> 1)) * ZW + (c % W) * 2 + (k & 1)]; if (q < 0) continue; const e = GRID.cells[q]; v[e] = (v[e] || 0) + 1; first[e] = first[e] ?? c; if (v[e] > bn) { bn = v[e]; cell[c] = e } } got[cell[c]] = (got[cell[c]] || 0) + 1 }
    for (const e in first) if (!got[e]) { const c = first[e]; if (got[cell[c]] > 1) { got[cell[c]]--; cell[c] = +e; got[e] = 1 } } // the smallest states keep one letter
    return { W, H, ZW, NZ, zcell, zpop, isLand, cell } }

  /* the text of each state: endless, from its own words (or its name, when the book does not mention it) */
  function texts(GRID, WORDS, rnd = Math.random) { // rnd: only the choice of words is random
    const lean = {}; for (const q of WORDS.lean.split(' ')) { const [w, v] = q.split(':'); lean[w] = v / 10 }
    const lexOf = s => (s || '').split(' ').filter(Boolean).map(q => { const [w, c, p] = q.split(':'); return { w, c: +c, p: p ? p.split('.') : [] } });
    const ENT = GRID.countries.map(([id]) => ({ id })); ENT.push({ id: 'SOV' });
    ENT.forEach((e, k) => { e.k = k; const b = WORDS.st[e.id]; if (!b) return; e.on = true; e.name = b.name; e.n = b.n; e.L = lexOf(b.w); e.sum = e.L.reduce((s, q) => s + q.c, 0); e.used = []; e.at = 0; e.since = 9; e.queue = [] });
    function nextWord(e) { // [word, 1 if it is the state's name, leaning]
      if (!e.n) return [e.name.toLowerCase(), 0, 0];
      if (e.stream) return e.stream[e.at++ % e.stream.length];
      if (e.since++ > 6 + rnd() * 4 || !e.sum) { e.since = 0; return [e.name.toLowerCase(), 1, 0] }
      let w = null; for (let t = 0; t < 8; t++) { let r = rnd() * e.sum; for (const q of e.L) if ((r -= q.c) <= 0) { w = q.w; break } if (w && !e.used.includes(w)) break }
      w = w || e.L[0].w; e.used.push(w); if (e.used.length > Math.min(14, e.L.length >> 1)) e.used.shift(); return [w, 0, lean[w] || 0] }
    const next = e => { if (!e.queue.length) { const [w, h, v] = nextWord(e); for (const q of w) e.queue.push([q.charCodeAt(0), h, v || 0]); e.queue.push([32, 0, 0]) } return e.queue.shift() };
    return { ENT, next, lean } }

  function make(GRID, LAND, TEXT, letterLean, opts = {}) { const P = Object.assign({}, SET, opts.set || {}), { W, H, cell } = LAND, N = W * H, { ENT, next } = TEXT, SOV = ENT.length - 1;
    const lean26 = new Float32Array(128); for (const l in letterLean) lean26[l.charCodeAt(0)] = letterLean[l] * P.letter;
    return S => { const E = ENGINEREF, A = S.A, R = S.R, NP = 6, X = v => Math.max(.01, Math.min(.99, v));
      const small = {}; for (let a = NP; a < A.length; a++) { small[A[a].id] = a; if (A[a].sov) A[a].wasSov = 1 }
      const KEY = { USA: 0, DEU: 1, GBR: 1, FRA: 1, ITA: 1, JPN: 2, RUS: 3, CHN: 4, IND: 5 }, act = GRID.countries.map(c => KEY[c[0]] ?? small[c[0]] ?? -1);
      const ent = new Int16Array(N).fill(-1), own = new Int16Array(N).fill(-1), ch = new Uint8Array(N), side = new Uint8Array(N), hot = new Uint8Array(N), rest = new Uint8Array(N), name = new Uint8Array(N), mine = new Uint16Array(N), deep = new Uint8Array(N), tint = new Uint8Array(N), tintT = new Uint8Array(N), lw = new Float32Array(N), watched = new Uint8Array(N), track = new Uint8Array(N);
      const nb = new Int32Array(N * 4).fill(-1), bd = new Uint8Array(N * 4), H0 = new Float32Array(ENT.length), gapOf = new Float32Array(ENT.length), list = ENT.map(() => []); let live = [], letters = new Float32Array(A.length), users = 0;
      const ants = [], ops = [], taps = [], ca = { W, H, ent, own, ch, side, hot, name, mine, tint, tintT, watched, track, ants, ops, taps, flips: [], H0, list, nb, bd, P, follow: 1, gen: 0, stats: { flips: 0, rule: 0, ant: 0, tap: 0, gens: 0 }, rate: 1, due: 0 };
      const big = (e, a) => e === SOV ? 3 : a;
      function layout(first) { // whose each cell is; again in 1991, when the Soviet republics become states
        const was = ent.slice(); for (const L of list) L.length = 0; const gap = new Uint8Array(N);
        for (let c = 0; c < N; c++) { const k = cell[c]; ent[c] = own[c] = -1; if (k < 0 || !ENT[k].on || act[k] < 0) continue; const sov = !ca.released && (act[k] === 3 || A[act[k]].sov); ent[c] = sov ? SOV : k; own[c] = sov ? 3 : act[k] }
        for (let c = 0, n = 0; c < N; c++) { const e = ent[c]; n = c % W && ent[c - 1] === e ? n + 1 : 1; if (e < 0) continue; if ((c + 1) % W && ent[c + 1] >= 0 && ent[c + 1] !== e && n > 3) { gap[c] = 1; ch[c] = 32; name[c] = 0; continue } list[e].push(c) } // a gap where two states meet on a line; neighbours are read across it
        for (let c = 0; c < N; c++) { if (ent[c] < 0 || gap[c]) continue; const x = c % W, y = (c / W) | 0, at = [y ? c - W : -1, y * W + (x + 1) % W, y < H - 1 ? c + W : -1, y * W + (x + W - 1) % W]; if (at[1] >= 0 && gap[at[1]]) at[1] = y * W + (x + 2) % W; if (gap[at[3]]) at[3] = y * W + (x + W - 2) % W; for (let q = 0; q < 4; q++) { const j = at[q]; const ok = j >= 0 && ent[j] >= 0 && !gap[j]; nb[c * 4 + q] = ok ? j : -1; bd[c * 4 + q] = ok && ent[j] !== ent[c] ? 1 : 0 } }
        live = []; for (const e of ENT) if (list[e.k].length) live.push(e.k);
        for (const k of live) if (first || list[k].some(c => was[c] !== k)) seed(k) }
      const pull = c => lw[c] + lean26[ch[c]]; // the leaning of the word and of the letter
      function seed(k) { const L = list[k], x = E.pos(A[own[L[0]]]), real = []; for (const c of L) { const [q, h, v] = next(ENT[k]); ch[c] = q; name[c] = h; lw[c] = v * P.word; hot[c] = rest[c] = tintT[c] = 0; mine[c] = 0; if (q > 32) real.push(c) }
        const ph = k * 1.7, val = c => pull(c) + 1.6 * Math.sin((c % W) * .5 + ph) * Math.sin(((c / W) | 0) * .8 + ph * 1.3); const s = real.map(c => [val(c), c]).sort((a, b) => b[0] - a[0]), n = Math.round(x * s.length); s.forEach((q, i) => { side[q[1]] = i < n ? 1 : 0 }); for (const c of L) if (ch[c] <= 32) side[c] = x >= .5 ? 1 : 0; H0[k] = s.length ? -(s[Math.min(s.length - 1, Math.max(0, n - 1))][0]) * .5 : 0 }
      const score = c => { let v = 0; for (let q = 0; q < 4; q++) { const j = nb[c * 4 + q]; if (j < 0 || ch[j] <= 32) continue; v += (side[j] ? 1 : -1) * (hot[j] ? (deep[j] ? P.push : P.fresh) : 1) * (bd[c * 4 + q] ? P.border : 1) } return v + pull(c) + H0[ent[c]] + gapOf[ent[c]] - (watched[c] ? P.watch : 0) };
      ca.score = score; ca.pull = pull;
      function change(c, id, d) { deep[c] = d || 0; side[c] ^= 1; hot[c] = P.hot + 1; rest[c] = P.rest; mine[c] = id; ca.stats.flips++; if (id) { tint[c] = 7; tintT[c] = 50; const t = taps[id - 1], a = own[c], d = (side[c] ? 1 : -1) / Math.max(1, letters[a]); t.n++; t.by[ent[c]] = (t.by[ent[c]] || 0) + 1; t.last = ca.gen; for (let l = 0; l < 4; l++) A[a].L[l] = X(A[a].L[l] + d) } } // what a tap sets off moves the engine's position of the state
      const ready = [];
      function generation() { ca.gen++; ca.stats.gens++; ready.length = 0;
        for (const k of live) for (const c of list[k]) { if (ch[c] <= 32) continue; if (rest[c]) { rest[c]--; continue } const v = score(c); if (side[c] ? v < -P.hold : v > P.hold) ready.push(c) }
        for (let i = 0; i < ready.length; i++) { const c = ready[i]; let id = 0, d = 0; for (let q = 0; q < 4; q++) { const j = nb[c * 4 + q]; if (j >= 0 && hot[j] && mine[j] && side[j] !== side[c]) { id = mine[j]; if (deep[j] > d) d = deep[j] } } ready[i] = [c, id, d ? d - 1 : 0] } // a change set off by a neighbour's change belongs to the same tap
        for (const [c, id, d] of ready) { change(c, id, d); ca.stats.rule++ }
        antsMove();
        for (let c = 0; c < N; c++) { if (hot[c]) hot[c]--; if (tintT[c]) tintT[c]-- }
        if (ca.gen % P.shift === 0) for (const k of live) { const L = list[k], n = L.length, c0 = L[0], s0 = side[c0]; for (let i = 0; i < n - 1; i++) { const a = L[i], b = L[i + 1]; ch[a] = ch[b]; side[a] = side[b]; hot[a] = hot[b]; rest[a] = rest[b]; name[a] = name[b]; mine[a] = mine[b]; deep[a] = deep[b]; tint[a] = tint[b]; tintT[a] = tintT[b]; lw[a] = lw[b] } const z = L[n - 1], [q, h, v] = next(ENT[k]); ch[z] = q; name[z] = h; lw[z] = v * P.word; side[z] = s0; hot[z] = rest[z] = tintT[z] = 0; mine[z] = deep[z] = 0 } // the letter that comes in takes the case of the one that leaves
        letters.fill(0); for (const k of live) { let n = 0, m = 0; for (const c of list[k]) if (ch[c] > 32) { n++; m += side[c] } const a = own[list[k][0]]; letters[a] += n; if (!n) continue; ENT[k].share = m / n; const err = E.pos(A[a]) - m / n; gapOf[k] = Math.max(-6, Math.min(6, P.back * err)); if (Math.abs(err) > .55 / n) H0[k] = Math.max(-7, Math.min(7, H0[k] + P.gain * err)) } }
      const wgt = (a, p) => A[a].D[p] * (S.t < 1989.9 && p <= 2 ? S.P.coldWar * 2.5 : 1);
      function spawn(t) { let tot = 0; for (let a = NP; a < A.length; a++) if (A[a].active && letters[a]) tot += wgt(a, t.p); let r = R() * tot, to = -1; for (let a = NP; a < A.length; a++) { if (!A[a].active || !letters[a]) continue; r -= wgt(a, t.p); if (r <= 0) { to = a; break } } const L = to < 0 ? null : list[live.find(k => own[list[k][0]] === to)]; if (!L) { t.cell = -1; return } t.cell = L[Math.floor(R() * L.length)]; t.dir = Math.floor(R() * 4); t.life = P.life * (.6 + .8 * R()) }
      function antsMove() { const techF = Math.max(0, S.tech - .05) / .85;
        for (let i = ants.length - 1; i >= 0; i--) { const t = ants[i]; if (t.op && S.t >= t.op.until || t.p === 6 && t.life <= 0) { ants.splice(i, 1); continue }
          if (t.life-- <= 0 || t.cell < 0) { if (t.op) { t.cell = t.op.cells[Math.floor(R() * t.op.cells.length)]; t.life = 24 } else { spawn(t); if (t.cell < 0) continue } }
          const c = t.cell; if (ent[c] >= 0 && ch[c] > 32) { t.dir = (t.dir + (side[c] ? 1 : 3)) % 4; change(c, t.p === 6 ? t.id : 0); ca.stats.ant++; tint[c] = t.p; tintT[c] = 14; t.steps = (t.steps || 0) + 1; // Langton: turn by the state of the cell, switch it, move on
            if (own[c] >= NP && !t.op) { const every = r => r > 0 && t.steps % Math.max(1, Math.round(1 / r)) === 0; if (t.p === 4) { if (every(P.qWatch * S.cnReach * techF)) watched[c] = watched[c] || 1; if (S.bri && every(P.qTrack)) track[c] = 1 } if (t.p === 0 && every(P.qWatch * P.usWatch * techF)) watched[c] = watched[c] || 2 } }
          const x = c % W, y = (c / W) | 0, d = t.dir, ny = d === 0 ? y - 1 : d === 2 ? y + 1 : y, j = ny * W + (d === 1 ? (x + 1) % W : d === 3 ? (x + W - 1) % W : x);
          if (ny < 0 || ny >= H || t.op && !t.op.set.has(j)) t.dir = (d + 2) % 4; else t.cell = j } }
      function yearly() { // surveillance passes to nearest neighbours too, once a year: land with enough watched neighbours becomes watched; the better the technology, the fewer it needs
        const need = S.tech < .25 ? 5 : S.tech < .5 ? 3 : S.tech < .87 ? 2 : 1, add = [], off = []; for (const k of live) { if (own[list[k][0]] < NP) continue; for (const c of list[k]) { let n = 0; for (let q = 0; q < 4; q++) { const j = nb[c * 4 + q]; if (j >= 0 && watched[j]) n++ } if (!watched[c]) { if (n >= need) add.push(c) } else if (!n && side[c] && A[own[c]].R > .2) off.push(c) } } for (const c of add) watched[c] = 3; for (const c of off) watched[c] = 0 }
      ca.x = a => E.pos(A[a]);
      ca.startOp = op => { const south = op.code === 'VNM-S', code = south ? 'VNM' : op.code, k = GRID.countries.findIndex(q => q[0] === code); if (k < 0) return; let L = list[k].slice(); if (south) L = L.filter(c => ((c / W) | 0) >= 23); if (!L.length) return; const a = own[L[0]], o = Object.assign({ a, k, cells: L, set: new Set(L), power: a < NP }, op); ops.push(o); for (let n = Math.max(1, Math.min(12, Math.round(L.length * 2 / P.opCells))); n > 0; n--) ants.push({ p: 0, op: o, cell: L[Math.floor(R() * L.length)], dir: Math.floor(R() * 4), life: 24 }) };
      ca.tap = (cells, to, at) => { const t = { id: taps.length + 1, to, at, n: 0, by: {}, last: ca.gen, from: ca.gen, seed: 0, ent: ent[at] }; taps.push(t); for (const c of cells) if (ch[c] > 32 && side[c] !== to) { change(c, t.id, P.reach); hot[c] = P.hot + 3; rest[c] = P.rest + 4 } t.seed = t.n; if (ants.filter(q => q.p === 6).length < 12) ants.push({ p: 6, id: t.id, cell: at, dir: 0, life: P.yours }); ca.stats.tap++; return t };
      ca.generation = generation;
      ca.parts = c => { const o = []; for (let q = 0; q < 4; q++) { const j = nb[c * 4 + q], none = j < 0 || ch[j] <= 32; o.push({ at: ['above', 'right', 'below', 'left'][q], c: none ? -1 : j, v: none ? 0 : (side[j] ? 1 : -1) * (hot[j] ? (deep[j] ? P.push : P.fresh) : 1) * (bd[c * 4 + q] ? P.border : 1), hot: none ? 0 : hot[j], border: bd[c * 4 + q] }) } return { nb: o, word: lw[c], letter: lean26[ch[c]], state: H0[ent[c]] + gapOf[ent[c]], watch: watched[c] ? -P.watch : 0, sum: score(c), rest: rest[c] } }; // the sum of one letter, for the panel
      ca.wordAt = c => { const ok = i => i >= 0 && ((i / W) | 0) === ((c / W) | 0) && ent[i] === ent[c] && ch[i] > 32, o = []; let a = c, b = c; while (ok(a - 1)) a--; while (ok(b + 1)) b++; for (let i = a; i <= b; i++) o.push(i); return o };
      ca.retext = () => { for (const k of live) { ENT[k].queue.length = 0; for (const c of list[k]) { const [q, h, v] = next(ENT[k]); ch[c] = q; name[c] = h; lw[c] = v * P.word } } }; // new words, same cases
      let year = Math.floor(S.t);
      ca.sweep = (S, g) => { if (S.release && !ca.released) { for (let a = NP; a < A.length; a++) { const s = A[a]; if (!s.sov) continue; s.sov = false; s.active = true; s.w = s.g19; for (let l = 0; l < 4; l++) s.L[l] = X(s.x91) } let sw = 0; for (let a = NP; a < A.length; a++) sw += A[a].w; for (let a = NP; a < A.length; a++) A[a].w /= sw || 1; ca.released = 1; layout() }
        for (let p = 0; p < NP; p++) { const want = Math.min(P.most, Math.round(P.ants * A[p].g * (p === 4 ? (S.cnReform ? 1 : 0) : 1) * (p === 3 && S.release ? .4 : 1))), my = ants.filter(t => t.p === p && !t.op); for (let n = my.length; n < want; n++) { const t = { p, cell: -1, dir: 0, life: 0 }; ants.push(t) } for (let n = my.length; n > want; n--) ants.splice(ants.indexOf(my[n - 1]), 1) }
        for (const o of ops) if (!o.power && S.t >= o.until - 1.2 && S.t < o.until) { const s = A[o.a], d = (o.target - E.pos(s)) * Math.min(1, g.dt * 3); for (let l = 0; l < 4; l++) s.L[l] = X(s.L[l] + d) } // an operation's outcome comes in its last year (V-Dem's level the year after)
        ca.due += ca.rate; while (ca.due >= 1) { ca.due--; generation() }
        if (Math.floor(S.t) !== year) { year = Math.floor(S.t); yearly() }
        const m = new Float32Array(A.length), n = new Float32Array(A.length); for (const k of live) { const a = own[list[k][0]]; for (const c of list[k]) if (ch[c] > 32) { n[a]++; m[a] += side[c] } }
        for (let a = 0; a < A.length; a++) { const s = A[a]; if (!s.active && a >= NP || !n[a]) continue; const d = P.follow * g.dt * (m[a] / n[a] - E.pos(s)); if (Math.abs(m[a] / n[a] - E.pos(s)) > .55 / n[a]) for (let l = 0; l < 4; l++) s.L[l] = X(s.L[l] + d); if (a < NP) continue;
          let w = 0, tk = 0, L = list[live.find(k => own[list[k][0]] === a)]; for (const c of L) tk += track[c]; s.track = tk / L.length; const x = E.pos(s); if (s.side2 === undefined) s.side2 = x >= .5 ? 1 : -1; if (s.side2 < 0 && x > .56 || s.side2 > 0 && x < .44) { s.side2 = -s.side2; ca.flips.push([S.t, a, s.side2]) } } };
      layout(true); for (let i = 0; i < 80; i++) generation(); ca.stats.flips = ca.stats.rule = ca.stats.gens = 0; return ca } }
  return { SET, land, texts, make };
})();
if (typeof module !== 'undefined') module.exports = LETTERS;
