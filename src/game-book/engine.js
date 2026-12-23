// Engine: Ogden's five themes as update rules; history as dated perturbations.
// Every page reference is to Ogden (2022) The Authoritarian Century. Every number marked SET is Claude's setting.
const ENGINE = (() => {
const US = 0, EU = 1, JP = 2, RU = 3, CN = 4, IN = 5, NP = 6;
const PNAME = ['United States', 'Europe', 'Japan', 'USSR / Russia', 'China', 'India'];
const PRESENT = 2026, T0 = 1950, T1 = 2060; let DT = 0.25;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
function rng(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }

// Reach of each power into each V-Dem region (1 E.Europe/C.Asia, 2 Latin America, 3 MENA, 4 Sub-Saharan Africa, 5 W.Europe/N.America, 6 Asia-Pacific). SET.
const REACH = [
  [0, .5, 1, .6, .5, 1, .8],   // US
  [0, .3, .3, .8, .9, 1, .4],   // Europe (colonial ties to Africa, MENA)
  [0, .05, .1, .1, .1, .2, .6],  // Japan
  [0, 1, .1, .25, .2, .05, .2], // USSR
  [0, .4, .3, .3, .4, .15, 1],  // China (scaled by openness and BRI)
  [0, .05, .05, .2, .25, .05, .3] // India
];
// Starting dependence in 1950 by region (colonial and post-war ties). SET.
const D50 = {1: [.1, .1, 0, .6, 0, 0], 2: [.6, .15, 0, 0, 0, 0], 3: [.25, .4, 0, .05, 0, 0], 4: [.05, .65, 0, 0, 0, 0], 5: [.45, .35, 0, 0, 0, 0], 6: [.3, .25, .05, .05, .05, .02]};

const PAR = { // global settings, fitted loosely to the V-Dem record 1950-2025. SET.
  alpha: 0.03,   // assimilation rate (p.15-16, p.147)
  nu: 0.006,      // normalisation rate (p.16)
  nuPow: 0.25,    // powers feel normalisation at this fraction
  width: 0.08,    // how sharply the reference point follows the order (reading of p.16)
  delta: 0.01,   // demonstration effect (p.73-74, p.122, p.147)
  theta: 0.03,    // threat activation (p.156 via Taub/Stenner; p.129; p.161)
  silence: 0.01,  chill: 0.02,  // chilling effect of surveillance (p.132-133, p.138)
  // political conditions on Chinese lending (p.77, p.122-123)
  epRate: 0.9,    // episode hazard scale (Granovetter/Kuran thresholds; V-Dem ERT episodes)
  epHalf: 0.012,
  wave3: 0.014,   // third wave: pressure on states tied to the US and Europe
  depRate: 0.06,  // how fast dependence follows reach and size
  coldWar: 0.2,   // Cold War discount on the US-led pull (p.13, p.38, p.105)
  kTrack: 6,      // v2: how far Belt and Road track raises a state's dependence on China (SET; pp.75-79)
  asianValues: 1  // Ogden p.103-104: higher predisposition in Asia-Pacific (contested; switchable)
};

// Base real growth by power and era (per year), fitted to V-Dem e_gdp shares 1950-2019; after 2019 SET.
function baseGrowth(p, t) {
  switch (p) {
    case US: return t < 1973 ? .036 : t < 2000 ? .032 : t < 2020 ? .028 : .02;
    case EU: return t < 1973 ? .047 : t < 2000 ? .021 : t < 2020 ? .023 : .013;
    case JP: return t < 1973 ? .085 : t < 1991 ? .04 : t < 2020 ? .015 : .007;
    case RU: return t < 1973 ? .044 : t < 1990 ? .012 : t < 2009 ? .055 : t < 2020 ? .025 : .012;
    case CN: return t < 2020 ? .046 : t < 2030 ? .035 : .028;   // reform boost added separately
    case IN: return t < 1980 ? .033 : t < 2000 ? .053 : t < 2020 ? .062 : .058;
  }
}
const ROWG = t => t < 1980 ? .048 : t < 2000 ? .03 : t < 2020 ? .042 : .035;

function init(REC, seed, par) {
  if (par && par.dt) DT = par.dt;
  const R = rng(seed), P = Object.assign({}, PAR, par || {});
  const A = [];
  const pw50 = ['USA', 'EUR', 'JPN', 'RUS', 'CHN', 'IND'].map(k => REC.pw[k][0]);
  const g50 = ['USA', 'EUR', 'JPN', 'RUS', 'CHN', 'IND'].map(k => REC.gdp[k][0]);
  for (let p = 0; p < NP; p++) {
    const x = pw50[p];
    A.push({ p: true, id: PNAME[p], reg: 0, L: [x, x, x, x], c: .1 + .55 * (1 - x), cOff: 0, a: .4, R: [.45, .4, .3, .1, .1, .15][p], D: new Float32Array(NP), g: g50[p], prog: [], ep: null });
  }
  let rowShare = 1 - g50.reduce((s, v) => s + v, 0), sg = 0;
  for (const s of REC.smalls) if (s[5] !== 'soviet') sg += s[4];
  for (const s of REC.smalls) {
    const [id, name, reg, x50r, g, kind, g19, x91] = s, j = () => (R() - .5) * .04, sov = kind === 'soviet', x50 = sov ? pw50[RU] : x50r;
    const d0 = D50[reg] || [.2, .2, 0, 0, 0, 0];
    A.push({ p: false, id, name, reg, L: [x50 + j(), x50 + j(), x50 + j(), x50 + j()].map(v => clamp(v, .01, .99)), c: .1 + .5 * (1 - x50), cOff: 0,
      a: .4 + (R() - .5) * .2 + (reg === 6 ? .1 * P.asianValues : 0), R: .15 + R() * .15, D: Float32Array.from(d0.map(v => v * (.8 + .4 * R()))),
      w: sov ? 0 : sg > 0 ? g / sg : 0, g50w: sov ? 0 : g || 0, thr: .5 + R(), prog: [], ep: null, x50, sov, g19: g19 || 0, x91: x91 == null ? x50 : x91, active: !sov });
  }
  return { t: T0, R, P, A, rowShare, Lam: .45, hyp: 0, threat: .1, tech: .05, techOff: 0,
    cnReform: 0, access: .85, cnReach: .6, bri: 0, Scn: .6, kcn: 0, Ecn: 0, shockG: new Float32Array(NP + 1), shockUntil: new Float32Array(NP + 1),
    growthEMA: { dem: .03, aut: .03 }, O: .45, side: 1, T: 5, log: [], deck: null, events: [], seed };
}

const pos = a => (a.L[0] + a.L[1] + a.L[2] + a.L[3]) / 4;
const schedler = a => Math.min(a.L[0], a.L[1], a.L[2], a.L[3], 1 - a.c) >= .5; // p.7, p.124: one broken link is enough

// programmes: ongoing domestic pressure in one actor, e.g. a reform or a strongman's term
// trade and political ties between powers: blocs during the Cold War, China's ties grow with access (p.72, p.123). SET.
function tie(S, p, q) {
  const t = S.t, west = k => k === US || k === EU || k === JP || k === IN;
  if (p === CN || q === CN) return S.cnReform ? .1 + .9 * S.access * Math.min(1, (t - 1978) / 25) : .1;
  if (west(p) !== west(q)) return t < 1991 ? .1 : .6;
  return 1;
}
function addProg(S, i, kind, amt, yrs, opt = {}) { S.A[i].prog.push(Object.assign({ kind, amt, yrs, from: S.t, until: S.t + yrs, comp: 1, links: [1, 1, 1, 1] }, opt)) }

function step(S) {
  const { A, P, R } = S, t = S.t, dt = DT;
  // ---- economy: shares by growth (p.60: economic dominance is the core factor)
  const cnBoost = S.cnReform * (.036 * S.access) * (.4 + .6 * S.Scn) * (t < 2011 ? 1 : t < 2020 ? .75 : t < 2030 ? .3 : 0);
  let tot = 0;
  const gr = new Float32Array(NP);
  for (let p = 0; p < NP; p++) {
    let r = baseGrowth(p, t) + (p === CN ? cnBoost : 0) + (t < S.shockUntil[p] ? S.shockG[p] : 0);
    gr[p] = r; A[p].g *= Math.exp(r * dt); tot += A[p].g;
  }
  const rg = ROWG(t) + (t < S.shockUntil[NP] ? S.shockG[NP] : 0);
  S.rowShare *= Math.exp(rg * dt); tot += S.rowShare; S.world = (S.world || 1) * tot; // world output, 1950 = 1
  for (let p = 0; p < NP; p++) A[p].g /= tot; S.rowShare /= tot;
  // ---- facilitation: the order is the output-weighted position of all actors (p.7-8)
  let O = 0; for (let p = 0; p < NP; p++) O += A[p].g * pos(A[p]);
  { // output weights of the smaller states move from their 1950 to their 2019 shares (V-Dem e_gdp)
    const k = Math.min(1, Math.max(0, (t - 1950) / 69)); let sw = 0;
    for (let i = NP; i < A.length; i++) { const a = A[i]; a.wt = a.active === false ? 0 : (a.g50w ?? a.w) * (1 - k) + (a.g19 || 0) * k; sw += a.wt }
    for (let i = NP; i < A.length; i++) O += S.rowShare * (A[i].wt / (sw || 1)) * pos(A[i]); }
  S.O = O;
  // ---- longevity: the reference point's pull grows the longer one pole holds (p.16)
  const side = O >= .5 ? 1 : -1; if (side !== S.side) { S.side = side; S.T = 0 } else S.T += dt;
  const nref = .5 + .5 * Math.tanh((O - .5) / P.width), nuT = P.nu * (.5 + Math.min(S.T, 50) / 50);
  // ---- demonstration effect: performance of the largest regimes on each side (p.73-74, p.122, p.147)
  let gd = 0, wd = 0, ga = 0, wa = 0;
  for (let p = 0; p < NP; p++) { const w = A[p].g; if (pos(A[p]) >= .5) { gd += w * gr[p]; wd += w } else { ga += w * gr[p]; wa += w } }
  const k = 1 - Math.exp(-dt / 8);
  S.growthEMA.dem += k * ((wd ? gd / wd : .02) - S.growthEMA.dem); S.growthEMA.aut += k * ((wa ? ga / wa : .02) - S.growthEMA.aut);
  const autSize = wa / (wa + wd + 1e-9);
  const lamT = clamp(.55 - 9 * (S.growthEMA.aut - S.growthEMA.dem) * (.4 + autSize) - S.hyp, -1, 1);
  S.Lam += (1 - Math.exp(-dt / 6)) * (lamT - S.Lam);
  S.hyp *= Math.exp(-dt / 15);
  // ---- threat: shocks decay; loss of confidence adds a standing threat (Stenner via Ogden p.156)
  S.threat *= Math.exp(-dt / 3);
  const thr = S.threat + .3 * Math.max(0, .35 - S.Lam);
  // ---- surveillance technology spreads everywhere (p.130-142)
  S.tech = clamp(.05 + .85 / (1 + Math.exp(-(t - 2012) / 7)) + S.techOff, 0, 1);
  // ---- China's internal stability (p.19-20, p.155)
  if (t >= 1950) {
    const perf = (gr[CN] - .05) * 3, pressure = S.cnReform * Math.min(.25, (t - 1978) * .006);
    S.Ecn += dt * (.05 * S.kcn - .08 * S.Ecn);
    S.Scn = clamp(S.Scn + dt * .12 * (perf + .25 * A[CN].c - pressure - .5 * S.Ecn + .05), 0, 1);
  }
  // ---- dependence follows size, reach and openness (p.72, p.75-77, p.122-123)
  for (let i = NP; i < A.length; i++) {
    const a = A[i]; let s = 0; const tgt = new Float32Array(NP);
    for (let p = 0; p < NP; p++) {
      let reach = REACH[p][a.reg];
      if (p === CN) reach *= S.cnReach * (1 + S.bri * (a.reg === 5 ? .2 : 1)) * (1 + P.kTrack * (a.track || 0)); // v2: track raises dependence (pp.75-79)
      if (p === RU && S.ruReach !== undefined) reach *= S.ruReach;
      tgt[p] = Math.pow(A[p].g, .8) * reach; s += tgt[p];
    }
    for (let p = 0; p < NP; p++) a.D[p] += dt * P.depRate * (.8 * tgt[p] / (s || 1) - a.D[p]);
  }
  // ---- regime drift
  for (let i = 0; i < A.length; i++) {
    const a = A[i], x = pos(a);
    if (S.ca && !S.ca.follow && !a.p) continue; // with letters as cells the engine says where a state should stand, and the letters answer
    let assim = 0;
    if (a.p) { for (let q = 0; q < NP; q++) if (q !== i) assim += A[q].g * tie(S, i, q) * (pos(A[q]) - x); assim *= .6 * P.alpha }
    else { const cw = t < 1989.9 ? P.coldWar : 1; // Cold War: the US backed friendly regimes of any type (p.13, p.38, p.105)
      for (let p = 0; p < NP; p++) assim += a.D[p] * (pos(A[p]) - x) * (p <= JP ? cw : 1); assim *= P.alpha }
    const norm = nuT * (a.p ? P.nuPow : 1) * (nref - x);
    const demo = P.delta * S.Lam * (a.p ? .3 : 1);
    const act = -P.theta * thr * a.a;
    const wave = !a.p && S.wave && t < S.wave ? P.wave3 * Math.min(1, (a.D[0] + a.D[1]) / .4) : 0; // third wave, 1974-1990 (Huntington 1991)
    let net = assim + norm + demo + act + wave;
    if (net < 0) net *= (1 - a.R);
    else net *= (1 - a.c) * (1 - a.c) * (i === CN ? .15 : 1); // a control apparatus limits change (p.6); China takes economic practices, not political ones (p.72-73, p.145, p.152-153)
    // smooth part
    for (let l = 0; l < 4; l++) a.L[l] += dt * net * .5;
    if (!a.p) a.L[0] -= dt * P.silence * a.D[CN] * (1 - a.R);
    // surveillance chills speech and association: self-censorship (p.132-133, p.138)
    const chill = P.chill * Math.max(0, a.c - .35) * (1 - a.R);
    a.L[0] -= dt * chill; a.L[2] -= dt * chill;
    // threshold episodes for small states (Granovetter 1978; Kuran 1991; V-Dem ERT)
    if (!a.p) {
      if (a.ep) { for (let l = 0; l < 4; l++) a.L[l] += a.ep.dir * a.ep.rate * dt; if (t > a.ep.until) a.ep = null }
      else { const pr = P.epRate * Math.abs(net) / (Math.abs(net) + P.epHalf) * .06 * (1 / a.thr);
        if (R() < pr * dt) { const dir = Math.sign(net) || 1, yrs = 2 + R() * 4, size = .1 + R() * .22;
          if (!(dir > 0 && x > .85) && !(dir < 0 && x < .08)) { a.ep = { dir, rate: size / yrs, until: t + yrs }; S.events.push([t, i, dir]) } } }
    }
    // programmes (domestic events from the deck, and post-present hazards)
    for (const g of a.prog) {
      if (t < g.from || t > g.until) continue;
      let d;
      if (g.kind === 'reform') d = g.amt / g.yrs;
      else d = -.06 * g.comp * (1 - a.R) * (.5 + thr) * Math.max(0, x - .3); // strongman: erosion towards electoral autocracy (p.5, p.124-130, p.156-157)
      for (let l = 0; l < 4; l++) a.L[l] += dt * d * g.links[l];
      if (g.kind === 'strong') a.cOff += dt * .01 * g.comp;
    }
    a.prog = a.prog.filter(g => t <= g.until);
    // control and surveillance (p.6, p.130-142)
    const cT = clamp(S.tech * (.4 + .6 * (1 - x)) + .25 * (1 - x) + .35 * thr * a.a + a.cOff, 0, 1);
    a.c += dt * .12 * (cT - a.c);
    for (let l = 0; l < 4; l++) a.L[l] = clamp(a.L[l], .01, .99);
  }
  if (S.ca) S.ca.sweep(S, { nref, nuT, thr, dt });
  // ---- hazards after the present: elections of strongmen, CCP crises, shocks
  if (t >= PRESENT && S.hazards) {
    for (const p of [US, EU, JP, IN]) {
      const a = A[p]; if (a.prog.some(g => g.kind === 'strong')) continue;
      const h = .05 * (.3 + thr) * a.a / .4 * (1 - a.R) * (1 + Math.max(0, -S.Lam));
      if (R() < h * dt) { addProg(S, p, 'strong', 0, p === US ? 4 : 5, { comp: .6 + R() * 1.6 }); S.log.push([t, PNAME[p] + ': a strongman wins office']) }
    }
    // renewal: a reforming government restores what was eroded (Ogden's 'virtuous leaders', p.161). SET.
    for (const p of [US, EU, JP, IN]) {
      const a = A[p], x = pos(a); if (x > .8 || a.prog.some(g => g.kind === 'strong')) continue;
      const h = .04 * Math.max(0, 1 - thr) * Math.max(0, .5 + S.Lam) * a.R / .3;
      if (R() < h * dt) { addProg(S, p, 'reform', Math.min(.15, .82 - x), 5); a.cOff = Math.max(0, a.cOff - .05); S.log.push([t, PNAME[p] + ': a reforming government']) }
    }
    if (S.Scn < .3 && R() < (.3 - S.Scn) * 1.5 * dt) ccpCrisis(S, R() < S.P.tighten);
    if (R() < .06 * dt) { S.threat += .3; for (let q = 0; q <= NP; q++) { S.shockG[q] = -.02; S.shockUntil[q] = t + 1.5 } S.log.push([t, 'a global shock']) }
  }
  S.t += dt;
}

function ccpCrisis(S, tighten) {
  const c = S.A[CN];
  if (tighten) { c.cOff += .15; for (let l = 0; l < 4; l++) c.L[l] -= .03; S.Scn = .55; S.shockG[CN] = -.02; S.shockUntil[CN] = S.t + 3; S.log.push([S.t, 'CCP crisis: tightening']) }
  else { S.shockG[CN] = -.08; S.shockUntil[CN] = S.t + 4; S.Scn = .6; S.kcn = 0; S.Ecn = 0; S.cnReach *= .5; S.log.push([S.t, 'CCP crisis: collapse of party rule']) }
}

// v2: the 25 US covert regime changes that O'Rourke (2018) codes as successful, 1947-1989,
// as listed in Downes, Catastrophic Success, supplementary Table 1.1A (data from O'Rourke 2018, pp.103, 109, 117).
// [code, name, start, end, type, tactics, V-Dem polyarchy the year before, V-Dem polyarchy the year after]
const OPS = [
  ["FRA", "France", 1947, 1952, "Preventive", "Election interference", 0.362, 0.748],
  ["ITA", "Italy", 1947, 1952, "Preventive", "Election interference", 0.429, 0.684],
  ["ITA", "Italy", 1972, 1973, "Preventive", "Election interference", 0.741, 0.748],
  ["IRN", "Iran", 1952, 1953, "Preventive", "Coup", 0.185, 0.058],
  ["JPN", "Japan", 1952, 1968, "Preventive", "Election interference", 0.376, 0.83],
  ["GTM", "Guatemala", 1952, 1954, "Hegemonic", "Coup; dissidents", 0.381, 0.079],
  ["LBN", "Lebanon", 1957, 1958, "Preventive", "Election interference", 0.385, 0.342],
  ["COD", "Congo", 1960, 1960, "Preventive", "Assassination; coup", 0.033, 0.28],
  ["DOM", "Dominican Republic", 1960, 1961, "Hegemonic", "Coup", 0.152, 0.169],
  ["GUY", "British Guiana", 1961, 1971, "Hegemonic", "Coup; election interference", 0.299, 0.315],
  ["DOM", "Dominican Republic", 1961, 1962, "Preventive", "Election interference", 0.147, 0.369],
  ["CHL", "Chile", 1962, 1973, "Hegemonic", "Coup; election interference", 0.543, 0.071],
  ["BOL", "Bolivia", 1963, 1966, "Preventive", "Election interference", 0.258, 0.183],
  ["VNM-S", "South Vietnam", 1963, 1963, "Preventive", "Coup", 0.295, 0.162],
  ["BRA", "Brazil", 1964, 1964, "Hegemonic", "Coup", 0.405, 0.145],
  ["DOM", "Dominican Republic", 1965, 1968, "Preventive", "Election interference", 0.154, 0.262],
  ["VNM-S", "South Vietnam", 1967, 1971, "Preventive", "Election interference", 0.173, 0.316],
  ["BOL", "Bolivia", 1971, 1971, "Hegemonic", "Coup", 0.108, 0.09],
  ["PRT", "Portugal", 1974, 1975, "Preventive", "Election interference", 0.151, 0.513],
  ["AFG", "Afghanistan", 1979, 1989, "Offensive", "Dissidents", 0.087, 0.094],
  ["NIC", "Nicaragua", 1980, 1989, "Offensive", "Dissidents; democracy promotion", 0.147, 0.631],
  ["TCD", "Chad", 1981, 1982, "Preventive", "Dissidents", 0.09, 0.08],
  ["POL", "Poland", 1981, 1989, "Offensive", "Democracy promotion", 0.209, 0.74],
  ["PHL", "Philippines", 1984, 1986, "Preventive", "Democracy promotion", 0.177, 0.431],
  ["CHL", "Chile", 1984, 1989, "Hegemonic", "Democracy promotion", 0.075, 0.721]
];
// ---------------- the deck: history as perturbations ----------------
// state: 'on' (as happened), 'off', 'flip' (the other choice, where there is one). Eventualities default 'off'.
const DECK = [
 { id: 'in50', yr: 1950.1, label: 'India: constitution and first general election', pg: 'p.151', apply: (S, m) => m === 'on' && addProg(S, IN, 'reform', .34, 2.2) },
 { id: 'kor', yr: 1950.5, label: 'Korean War', pg: 'p.12', apply: (S, m) => m === 'on' && (S.threat += .25) },
 { id: 'jp52', yr: 1951, label: 'Japan: 1947 constitution, occupation ends', pg: 'p.151', apply: (S, m) => m === 'on' && addProg(S, JP, 'reform', .44, 7) },
 { id: 'cointel', yr: 1956, label: 'US: COINTELPRO surveillance', pg: 'p.132', apply: (S, m) => m === 'on' && (S.A[US].cOff += .08) },
 { id: 'glf', yr: 1958.5, label: 'China: Great Leap Forward', pg: 'p.69', apply: (S, m) => { if (m === 'on') { S.shockG[CN] = -.09; S.shockUntil[CN] = S.t + 3; S.Scn -= .15 } } },
 { id: 'vra', yr: 1965.5, label: 'US: Voting Rights Act', pg: 'p.151', apply: (S, m) => m === 'on' && addProg(S, US, 'reform', .24, 9, { links: [.6, .8, .8, 1.8] }) },
 { id: 'cr', yr: 1966.4, label: 'China: Cultural Revolution', pg: 'p.69', apply: (S, m) => { if (m === 'on') { S.shockG[CN] = -.03; S.shockUntil[CN] = S.t + 4; S.Scn -= .2 } } },
 { id: 'un71', yr: 1971.8, label: 'PRC takes China’s UN seat', pg: 'p.96', apply: (S, m) => m === 'on' && (S.cnReach *= 1.15) },
 { id: 'oil', yr: 1973.8, label: 'Oil crisis and stagflation', pg: 'p.65', apply: (S, m) => { if (m === 'on') { S.threat += .25; for (const q of [US, EU, JP]) { S.shockG[q] = -.025; S.shockUntil[q] = S.t + 2 } } } },
 { id: 'emerg', yr: 1975.5, label: 'India: the Emergency', pg: 'p.129', alt: 'the Emergency is not lifted', apply: (S, m) => {
     if (m === 'off') return; const a = S.A[IN]; for (let l = 0; l < 4; l++) a.L[l] -= .3; a.cOff += .1;
     if (m === 'on') { a.prog.push({ kind: 'reform', amt: .3, yrs: .6, from: 1977.2, until: 1977.8, comp: 1, links: [1, 1, 1, 1] }); S.pendingCoff = 1 }
     else addProg(S, IN, 'strong', 0, 40, { comp: .8 }) } },
 { id: 'deng', yr: 1978.9, label: 'China: Deng’s reforms and opening', pg: 'p.69-70', alt: 'no reform', apply: (S, m) => { if (m === 'on') { S.cnReform = 1; S.cnReach *= 1.4 } } },
 { id: 'neolib', yr: 1980, label: 'Neoliberal turn; Washington Consensus', pg: 'p.65-66', apply: (S, m) => { if (m === 'on') { addProg(S, US, 'reform', -.04, 20, { links: [0, 0, 1, 0] }); addProg(S, EU, 'reform', -.03, 20, { links: [0, 0, 1, 0] }); S.P.alpha *= 1.15 } } },
 { id: 'tian', yr: 1989.4, label: 'Tiananmen; the West does not sanction', pg: 'p.72', alt: 'the West imposes sanctions', apply: (S, m) => { if (m === 'off') return; const c = S.A[CN]; for (let l = 0; l < 4; l++) c.L[l] -= .02; if (m === 'flip') { S.access = .5; S.sanctions = 1 } } },
 { id: 'ussr', yr: 1990.9, label: 'Soviet collapse; ‘end of history’', pg: 'p.12, p.152', alt: 'the Soviet Union reforms and survives', apply: (S, m) => {
     if (m === 'off') return;
     if (m === 'on') { S.shockG[RU] = -.13; S.shockUntil[RU] = S.t + 7; S.ruReach = .25; addProg(S, RU, 'reform', .3, 4.5); S.Lam += .3; S.release = S.t }
     else { addProg(S, RU, 'reform', .12, 6); S.Lam += .1 } } },
 { id: 'wave', yr: 1974.3, label: 'Third wave of democratisation, 1974–1990', pg: 'not in the book: Huntington (1991); V-Dem record', after: 1, apply: (S, m) => { if (m === 'on') S.wave = 1990.9 } },
 { id: 'afc', yr: 1997.6, label: 'Asian financial crisis; China holds its currency', pg: 'p.110', apply: (S, m) => { if (m === 'on') { S.cnReach *= 1.1; S.Lam -= .05; S.threat += .1 } } },
 { id: 'putin', yr: 2000, label: 'Russia: Putin; rule extended to 2036', pg: 'p.125-126', apply: (S, m) => m === 'on' && addProg(S, RU, 'strong', 0, 60, { comp: 1.5 }) },
 { id: 'wto', yr: 2001.9, label: 'China joins the WTO', pg: 'p.72, p.88', alt: 'China is kept out', apply: (S, m) => { if (m === 'on') { S.access = S.sanctions ? .85 : 1; S.cnReach *= 1.25 } } },
 { id: 'nine', yr: 2001.7, label: '9/11 and the Patriot Act', pg: 'p.13, p.132-133', apply: (S, m) => { if (m === 'on') { S.threat += .5; S.A[US].cOff += .15; S.A[EU].cOff += .05 } } },
 { id: 'iraq', yr: 2003.2, label: 'Iraq invasion outside the UN', pg: 'p.13, p.86', apply: (S, m) => m === 'on' && (S.hyp += .25) },
 { id: 'gfc', yr: 2008.7, label: 'Financial crisis; China keeps growing', pg: 'p.13, p.67, p.73', apply: (S, m) => { if (m === 'on') { for (const q of [US, EU, JP]) { S.shockG[q] = -.045; S.shockUntil[q] = S.t + 1.5 } S.shockG[NP] = -.02; S.shockUntil[NP] = S.t + 1; S.hyp += .1; S.threat += .3 } } },
 { id: 'imf', yr: 2010.9, label: 'US Congress blocks IMF reform', pg: 'p.90', alt: 'the IMF reform passes', apply: (S, m) => { if (m === 'on') S.cnReach *= 1.1; S.imfReform = m === 'flip' } },
 { id: 'cms', yr: 2011, label: 'India: Central Monitoring System', pg: 'p.137', apply: (S, m) => m === 'on' && (S.A[IN].cOff += .1) },
 { id: 'ruNet', yr: 2012, label: 'Russia: internet and media laws', pg: 'p.135-136', apply: (S, m) => m === 'on' && (S.A[RU].cOff += .2) },
 { id: 'xi', yr: 2012.9, label: 'China: Xi Jinping; term limit removed 2018', pg: 'p.55-57', apply: (S, m) => { if (m === 'on') S.kcn = .8 } },
 { id: 'bri', yr: 2013.7, label: 'Belt and Road Initiative', pg: 'p.75-77', apply: (S, m) => { if (m === 'on') { S.bri = .5; S.P.silence *= 1.5 } } },
 { id: 'snow', yr: 2013.4, label: 'Snowden revelations', pg: 'p.133-134', apply: (S, m) => m === 'on' && (S.hyp += .12) },
 { id: 'modi', yr: 2014.4, label: 'India: Modi elected (re-elected 2019, 2024)', pg: 'p.125-130', apply: (S, m) => m === 'on' && addProg(S, IN, 'strong', 0, 12, { comp: 2.5 }) },
 { id: 'aiib', yr: 2015.5, label: 'AIIB founded; European states join', pg: 'p.90-93', apply: (S, m) => { if (m === 'on') { S.cnReach *= S.imfReform ? 1.05 : 1.12; S.A[EU].D[CN] += .03 } } },
 { id: 'trump', yr: 2017, label: 'US: Trump; UK: Brexit vote', pg: 'p.2, p.124-131', apply: (S, m) => { if (m === 'on') { addProg(S, US, 'strong', 0, 4, { comp: 1 }); S.threat += .15 } } },
 { id: 'covid', yr: 2020.2, label: 'COVID-19: ‘hyper-crisis’; social credit launched', pg: 'p.35-36, p.147-149', apply: (S, m) => { if (m === 'on') { S.threat += .6; S.Lam -= .1; S.A[CN].cOff += .1; for (const q of [US, EU, JP, IN]) { S.shockG[q] = -.04; S.shockUntil[q] = S.t + 1 } } } },
 { id: 'cap', yr: 2021, label: 'US Capitol stormed; Afghanistan withdrawal', pg: 'p.3, p.13, p.127', apply: (S, m) => m === 'on' && (S.hyp += .15) },
 { id: 'ukr', yr: 2022.15, label: 'Russia invades Ukraine', pg: 'after the book', after: 1, apply: (S, m) => { if (m === 'on') { S.threat += .3; const r = S.A[RU]; for (let l = 0; l < 4; l++) r.L[l] -= .06; r.cOff += .1; S.shockG[RU] = -.03; S.shockUntil[RU] = S.t + 1 } } },
 { id: 'tr24', yr: 2025.05, label: 'US: Trump returns', pg: 'after the book; Ogden’s ‘competent demagogue’ p.156-157', after: 1, apply: (S, m) => m === 'on' && addProg(S, US, 'strong', 0, 4, { comp: 3 }) },
 // ---- Ogden's eventualities (Conclusion), off until switched on
 { id: 'e_ccp', yr: 2029, ev: 1, label: 'CCP crisis', pg: 'p.155', alt: 'the crisis brings collapse', apply: (S, m) => { if (m !== 'off') ccpCrisis(S, m === 'on') } },
 { id: 'e_dem', yr: 2027, ev: 1, label: 'A competent demagogue dismantles US democracy', pg: 'p.156-157', apply: (S, m) => m === 'on' && addProg(S, US, 'strong', 0, 25, { comp: 3 }) },
 { id: 'e_pan', yr: 2030, ev: 1, label: 'Global panopticon', pg: 'p.157-159', apply: (S, m) => { if (m === 'on') { S.techOff += .3; for (const a of S.A) a.cOff += .08 } } },
 { id: 'e_ind', yr: 2028, ev: 1, label: 'India takes the helm of the Asian century', pg: 'p.155-156', apply: (S, m) => { if (m === 'on') { S.shockG[IN] = .02; S.shockUntil[IN] = 2060 } } },
 { id: 'e_shock', yr: 2031, ev: 1, label: 'US stock market collapse; global depression', pg: 'p.155, p.161', apply: (S, m) => { if (m === 'on') { S.threat += .7; for (let q = 0; q <= NP; q++) { S.shockG[q] = q === CN ? -.03 : -.06; S.shockUntil[q] = S.t + 2 } S.hyp += .1 } } },
 { id: 'e_conf', yr: 2027, ev: 1, label: 'Democracies confront China and reduce dependence', pg: 'p.160', apply: (S, m) => { if (m === 'on') { S.cnReach *= .7; S.access *= .8 } } },
 { id: 'e_res', yr: 2027, ev: 1, label: 'Resistance and re-learning: civic education, virtuous leaders', pg: 'p.160-161', apply: (S, m) => { if (m === 'on') { for (const a of S.A) if (pos(a) >= .5) a.R = Math.min(.85, a.R + .4); S.hyp = Math.max(0, S.hyp - .3); S.Lam += .15; for (const p of [US, EU, JP, IN]) S.A[p].prog = S.A[p].prog.filter(g => g.kind !== 'strong') } } },
];
for (const o of OPS) { const [code, name, s0, e0, type, tac, xb, xa] = o, id = 'op_' + code + s0;
  DECK.push({ id, op: 1, yr: Math.max(1950.05, s0 + .3), label: 'US covert operation in ' + name + ', ' + s0 + (e0 > s0 ? '\u2013' + String(e0).slice(2) : '') + ': ' + tac.toLowerCase(), pg: "O'Rourke 2018, " + type.toLowerCase() + ', coded successful',
    apply: (S, m) => { if (m === 'on' && S.ca && S.ca.startOp) S.ca.startOp({ code, name, until: e0 + 1, target: xa }) } }) }

function run(REC, opts = {}) {
  const S = init(REC, opts.seed || 1, opts.par);
  S.P.tighten = opts.tighten ?? .5;
  S.hazards = opts.hazards !== false;
  const states = opts.states || {}, years = opts.years || {};
  const deck = DECK.map(c => ({ c, yr: years[c.id] ?? c.yr, m: states[c.id] ?? (c.ev ? 'off' : 'on') })).sort((a, b) => a.yr - b.yr);
  let di = 0; const out = { t: [], O: [], mean: [], P: [], sched: [], Lam: [], Scn: [], dem: [], X: [], C: [], G: [], T: [], side: [], thr: [], log: S.log, events: S.events };
  while (S.t < (opts.until || T1) - 1e-9) {
    while (di < deck.length && deck[di].yr <= S.t + 1e-9) { const d = deck[di++]; if (d.m !== 'off') { d.c.apply(S, d.m); S.log.push([S.t, d.m === 'flip' ? 'Instead: ' + d.c.alt : d.c.label, d.c.pg, d.c.id]) } }
    if (S.pendingCoff && S.t > 1977.8) { S.A[IN].cOff -= .1; S.pendingCoff = 0 }
    step(S);
    if (Math.abs(S.t * 4 - Math.round(S.t * 4)) < 1e-6 && Math.abs(S.t - Math.round(S.t)) < 1e-6) {
      let m = 0, n = 0, dc = 0; for (let i = NP; i < S.A.length; i++) { m += pos(S.A[i]); n++; if (schedler(S.A[i])) dc++ }
      out.t.push(Math.round(S.t)); out.O.push(S.O); out.mean.push(m / n); out.P.push(S.A.slice(0, NP).map(pos)); out.sched.push(dc); out.Lam.push(S.Lam); out.Scn.push(S.Scn);
      out.dem.push(S.A.slice(0, NP).map(schedler));
      if (opts.full) { out.X.push(Float32Array.from(S.A, pos)); out.C.push(Float32Array.from(S.A, a => a.c)); out.G.push(Float32Array.from([...S.A.slice(0, NP).map(a => a.g), S.rowShare]));
        out.T.push(S.T); out.side.push(S.side); out.thr.push(S.threat + .3 * Math.max(0, .35 - S.Lam)) }
    }
  }
  out.final = S; return out;
}
function makeSim(REC, opts = {}) {
  const S = init(REC, opts.seed || 1, opts.par); S.P.tighten = opts.tighten ?? .5; S.hazards = opts.hazards !== false;
  if (opts.ca) S.ca = opts.ca(S);
  const states = opts.states || {}, years = opts.years || {};
  const sim = { S, states, years, fired: new Set(),
    mode: id => states[id] ?? (DECK.find(c => c.id === id).ev ? 'off' : 'on'), yr: id => years[id] ?? DECK.find(c => c.id === id).yr,
    step() { for (const c of DECK) { if (sim.fired.has(c.id) || sim.yr(c.id) > S.t + 1e-9) continue; sim.fired.add(c.id); const m = sim.mode(c.id); if (m !== 'off') { c.apply(S, m); S.log.push([S.t, m === 'flip' ? 'Instead: ' + c.alt : c.label, c.pg, c.id]) } }
      if (S.pendingCoff && S.t > 1977.8) { S.A[IN].cOff -= .1; S.pendingCoff = 0 } step(S) } };
  return sim;
}
return { run, makeSim, OPS, DECK, PNAME, PAR, PRESENT, T0, T1, pos, schedler, US, EU, JP, RU, CN, IN, NP };
})();
if (typeof module !== 'undefined') module.exports = ENGINE;
