// Cellular automaton on a pixel world map, plugged into the engine for the smaller states.
// Rule: von Neumann neighbourhood (4 nearest cells), counts as in Conway's Life; powers act through Langton's ants.
const CAMOD = (() => {
const CP = { // settings, fitted loosely to the V-Dem record. SET = Claude's setting.
  r: 0.00284,        // chance per sweep that a cell with enough differing neighbours changes (SET)
  eps: 0.00000653,    // chance of a change with no neighbour support, scaled by the bias (SET)
  wb: 0.305,        // a neighbour across a border counts with this chance (SET)
  kNorm: 1.72,      // weight of normalisation in the bias (p.16)
  kDemo: 0.545,     // weight of the demonstration effect (p.73-74, p.147)
  kThreat: 1.16,   // weight of threat (p.156 via Stenner)
  kWatch: 0.519,    // a watched cell leans to autocracy: the chilling effect (p.132-133, p.138)
  kSil: 0.527,      // dependence on China: political conditions on lending (p.77)
  ants: 44.6,      // ants per unit of world output (SET)
  life: 60,       // steps an ant lives before it is sent somewhere else (SET)
  qInt: 0.0302,       // US ant flips any cell during the Cold War: interventions both ways (p.13, p.38, p.105)
  qAssim: 0.03,    // other ants flip cells towards their own power's side (p.15-16, p.147)
  qWatch: .5,     // Chinese ants install surveillance rather than change regimes (p.78, p.141, p.160)
  wave: 0.8,       // third wave of democratisation 1974-1990 among western-tied states (Huntington 1991; not in Ogden)
  tech: .02       // spread of surveillance per sweep, scaled by technology (p.130-142)
};
function make(GRIDDATA, opts = {}) {
  const P = Object.assign({}, CP, opts.cp || {});
  const { W, H, cells, countries } = GRIDDATA; // cells: country index per cell, -1 sea
  const N = W * H;
  return S => {
    const E = ENGINEREF, R = S.R, A = S.A, NP = 6;
    // map countries to actors
    const smallIdx = {}; for (let i = NP; i < A.length; i++) smallIdx[A[i].id] = i;
    const PKEY = { USA: 0, DEU: 1, GBR: 1, FRA: 1, ITA: 1, JPN: 2, RUS: 3, CHN: 4, IND: 5 };
    const cAct = countries.map(c => PKEY[c[0]] ?? smallIdx[c[0]] ?? -1);
    const owner = new Int16Array(N).fill(-1), home = new Int16Array(N).fill(-1);
    for (let a = NP; a < A.length; a++) if (A[a].sov) A[a].wasSov = 1;
    for (let i = 0; i < N; i++) { const ci = cells[i]; if (ci < 0) continue; const a = cAct[ci]; if (a < 0) continue; home[i] = a; owner[i] = A[a].sov ? 3 : a }
    // von Neumann neighbours (land only), with a flag for neighbours across a border
    const nb = new Int32Array(N * 4).fill(-1), cross = new Uint8Array(N * 4);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (home[i] < 0) continue; const ns = [y > 0 ? i - W : -1, x < W - 1 ? i + 1 : y * W, y < H - 1 ? i + W : -1, x > 0 ? i - 1 : y * W + W - 1];
      ns.forEach((j, k) => { if (j >= 0 && home[j] >= 0) { nb[i * 4 + k] = j; cross[i * 4 + k] = cells[j] !== cells[i] ? 1 : 0 } }) }
    // cells per actor
    const lists = A.map(() => []); for (let i = 0; i < N; i++) if (home[i] >= 0) lists[home[i]].push(i);
    const ownList = () => { const L = A.map(() => []); for (let i = 0; i < N; i++) if (owner[i] >= 0) L[owner[i]].push(i); return L };
    let olist = ownList();
    // smooth noise so starting democracies form patches rather than speckle
    const noise = new Float32Array(N); { const ph = [R() * 6, R() * 6, R() * 6, R() * 6]; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) noise[y * W + x] = Math.sin(x * .21 + ph[0]) * Math.sin(y * .23 + ph[1]) + .6 * Math.sin(x * .53 + y * .31 + ph[2]) + .4 * Math.sin(x * .07 - y * .41 + ph[3]) + .5 * R() }
    const dem = new Uint8Array(N), watched = new Uint8Array(N), age = new Uint16Array(N);
    function fillTo(list, frac) { const s = [...list].sort((a, b) => noise[b] - noise[a]), n = Math.round(frac * s.length); s.forEach((i, k) => dem[i] = k < n ? 1 : 0) }
    for (let a = 0; a < A.length; a++) if (olist[a].length) fillTo(olist[a], E.pos(A[a]));
    // ants
    const ants = [];
    const ca = { dem, watched, owner, home, ants, W, H, flips: [], lists, P,
      x: a => { const L = olist[a]; if (!L || !L.length) return E.pos(A[a]); let d = 0; for (const i of L) d += dem[i]; return d / L.length } };
    function release() { // the Soviet republics become states of their own (p.12)
      for (let a = NP; a < A.length; a++) { const s = A[a]; if (!s.sov) continue; s.sov = false; s.active = true; s.w = s.g19; for (const i of lists[a]) owner[i] = a }
      let sw = 0; for (let a = NP; a < A.length; a++) sw += A[a].w; for (let a = NP; a < A.length; a++) A[a].w /= sw || 1;
      olist = ownList();
      for (let a = NP; a < A.length; a++) if (A[a].x91 != null && A[a].wasSov) fillTo(olist[a], A[a].x91);
    }
    function spawn(ant) {
      const p = ant.p, cw = S.t < 1989.9 && p <= 2 ? S.P.coldWar * 2.5 : 1; let tot = 0;
      const wgt = a => A[a].D[p] * cw;
      for (let a = NP; a < A.length; a++) if (A[a].active && olist[a].length) tot += wgt(a);
      let r = R() * tot, tgt = -1; for (let a = NP; a < A.length; a++) { if (!A[a].active || !olist[a].length) continue; r -= wgt(a); if (r <= 0) { tgt = a; break } }
      const L = tgt >= 0 ? olist[tgt] : olist[p]; if (!L || !L.length) { ant.cell = -1; return }
      ant.cell = L[Math.floor(R() * L.length)]; ant.dir = Math.floor(R() * 4); ant.life = P.life * (.6 + .8 * R()); ant.tgt = tgt;
    }
    function antKind(p) { if (p === 4) return S.cnReform ? 'watch' : 'none'; if (p === 0 && S.t < 1989.9) return 'langton'; return 'assim' }
    ca.sweep = (S, g) => {
      if (S.release && !ca.released) { release(); ca.released = 1 }
      const { nref, nuT, thr, dt } = g, Lam = S.Lam;
      // powers: their territory follows the engine (their domestic politics come from the record)
      for (let p = 0; p < NP; p++) { const L = olist[p]; if (!L.length) continue; const tgtN = Math.round(E.pos(A[p]) * L.length); let cur = 0; for (const i of L) cur += dem[i];
        let guard = 0; while (cur !== tgtN && guard++ < 400) { const want = cur < tgtN ? 1 : 0; let best = -1, bs = -1;
          for (let k = 0; k < 12; k++) { const i = L[Math.floor(R() * L.length)]; if (dem[i] === want) continue; let sc = R() * .5; for (let q = 0; q < 4; q++) { const j = nb[i * 4 + q]; if (j >= 0 && dem[j] === want) sc++ } if (sc > bs) { bs = sc; best = i } }
          if (best < 0) break; dem[best] = want; cur += want ? 1 : -1 } }
      // bias per actor
      const bias = new Float32Array(A.length);
      for (let a = NP; a < A.length; a++) { const s = A[a]; if (!s.active) continue;
        bias[a] = P.kNorm * nuT * (nref - .5) * 2 + P.kDemo * Lam - P.kThreat * thr * s.a - P.kSil * S.P.silence * 60 * s.D[4]
          + (S.wave && S.t < S.wave ? P.wave * Math.min(1, (s.D[0] + s.D[1]) / .4) : 0) }
      // the automaton: synchronous update of every small state's cells
      const next = dem.slice();
      for (let a = NP; a < A.length; a++) { const s = A[a]; if (!s.active) continue; const b = bias[a], Rr = s.R;
        const ar = Math.min(6, Math.sqrt(Math.max(1, olist[a].length) / 20)), rr = Math.min(.5, P.r * ar), ee = P.eps * ar; // larger states update faster per cell, so a state's pace does not depend on its area (SET)
        for (const i of olist[a]) {
          let nd = 0, nn = 0; for (let q = 0; q < 4; q++) { const j = nb[i * 4 + q]; if (j < 0) continue; if (cross[i * 4 + q] && R() > P.wb) continue; nn++; nd += dem[j] }
          const bw = b - (watched[i] ? P.kWatch : 0);
          if (dem[i] === 0) { const need = Math.max(1, 3 - (bw > .35) - (bw > 1.1) + (bw < -.35)); if ((nd >= need && R() < rr) || R() < ee * Math.max(0, bw)) next[i] = 1 }
          else { const na = nn - nd, need = Math.max(1, 3 - (bw < -.35) - (bw < -1.1) + (bw > .35)); if ((na >= need && R() < rr * (1 - Rr)) || R() < ee * Math.max(0, -bw) * (1 - Rr)) next[i] = 0 }
        } }
      dem.set(next);
      // Langton's ants: number follows each power's share of world output (p.60, p.154)
      for (let p = 0; p < NP; p++) { const want = Math.min(40, Math.round(P.ants * A[p].g * (p === 4 ? (S.cnReform ? 1 : 0) : 1) * (p === 3 && S.release ? .4 : 1)));
        const mine = ants.filter(t => t.p === p); while (mine.length < want) { const t = { p, cell: -1, dir: 0, life: 0, trail: [] }; spawn(t); ants.push(t); mine.push(t) }
        while (mine.length > want) { const t = mine.pop(); ants.splice(ants.indexOf(t), 1) } }
      for (const t of ants) {
        for (let k = 0; k < 4; k++) {
          if (t.cell < 0 || t.life <= 0) { spawn(t); if (t.cell < 0) break }
          const i = t.cell, kind = antKind(t.p), land = home[i] >= 0, own = land ? dem[i] : 0;
          // Langton's rule: turn right on a democratic cell, left on an autocratic one, then act and move
          if (land) t.dir = (t.dir + (own ? 1 : 3)) % 4;
          if (land && owner[i] >= NP) {
            const side = E.pos(A[t.p]) >= .5 ? 1 : 0;
            if (kind === 'langton') { if (R() < P.qInt) dem[i] ^= 1 }
            else if (kind === 'assim') { const pull = Math.max(0, side ? .35 + S.Lam : .35 - S.Lam); // attraction follows the legitimacy of the power's model (p.13, p.150)
              if (dem[i] !== side && R() < P.qAssim * pull * (1 - (side ? 0 : A[owner[i]].R))) dem[i] = side }
            else if (kind === 'watch') { if (R() < P.qWatch * S.cnReach) watched[i] = 1 }
          }
          const x = i % W, y = (i / W) | 0, d = t.dir;
          const nx = d === 1 ? (x + 1) % W : d === 3 ? (x + W - 1) % W : x, ny = d === 0 ? y - 1 : d === 2 ? y + 1 : y;
          if (ny < 0 || ny >= H) { t.dir = (t.dir + 2) % 4; continue }
          t.cell = ny * W + nx; t.life--; t.trail.push(t.cell); if (t.trail.length > 10) t.trail.shift();
        } }
      // surveillance spreads with technology (p.130-142); watched cells clear slowly where institutions resist
      const pt = P.tech * S.tech * dt * 4;
      for (let a = NP; a < A.length; a++) { const s = A[a]; if (!s.active) continue;
        for (const i of olist[a]) { if (!watched[i]) { if (R() < pt * (dem[i] ? .35 : 1)) watched[i] = 1 } else if (dem[i] && R() < .004 * s.R) watched[i] = 0 } }
      // read the states' positions back into the engine
      for (let a = NP; a < A.length; a++) { const s = A[a]; if (!s.active) continue; const L = olist[a]; if (!L.length) continue;
        let d = 0, w = 0; for (const i of L) { d += dem[i]; w += watched[i] } const x = d / L.length, prev = E.pos(s);
        s.L[0] = s.L[1] = s.L[2] = s.L[3] = Math.min(.99, Math.max(.01, x)); s.c = .1 + .8 * w / L.length;
        if (s.side2 === undefined) s.side2 = x >= .5 ? 1 : -1;
        if (s.side2 < 0 && x > .56 || s.side2 > 0 && x < .44) { s.side2 = -s.side2; ca.flips.push([S.t, a, s.side2]) } }
    };
    return ca;
  };
}
return { make, CP };
})();
if (typeof module !== 'undefined') module.exports = CAMOD;
