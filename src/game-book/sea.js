/* The sea: marks that drift along the surface currents of an ocean model, in colours taken from satellite measurements.
   CURRENTS: surface velocity of the Parallel Ocean Program (NCAR). Particles travel along it and leave a short trail of characters, at one of three heights in a cell, so that a stream reads as a curve.
   COLOUR: chlorophyll measured by satellite (NASA Aqua MODIS, 2013-2022) placed on the Forel-Ule scale, the scale of 21 water colours in use since 1892 (values as in Wernand and van der Woerd 2010; Novoa et al. 2013).
     Clear ocean is indigo, productive water blue-green, coasts and inland seas green. Only the characters carry colour; the ground stays black.
   MARKS: where no stream passes, the number of marks rises with the chlorophyll: plankton. The step from chlorophyll to the scale, the speeds and the choice of characters are settings. */
const SEA = (() => {
  const A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+-', at = {}; [...A64].forEach((q, i) => at[q] = i);
  const FU = ['2158bc', '316dc5', '327cbb', '4b80a0', '568f96', '6d9298', '698c86', '759e72', '7ba654', '7dae38'].map(h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16))); // 1 to 10 of 21
  /* characters beyond ASCII and characters set higher or lower in their cell: [character, shift as a share of the height] */
  const GLYPHS = [['~', -.27], ['~', .27], ['\u2248', 0], ['\u2248', -.24], ['\u2248', .24], ['-', -.27], ['-', .27], ['\u00b7', 0], ['\u00b7', -.27], ['\u00b7', .27], ['\u00b0', .12], ['\u00b0', .42], ['o', -.02], ['s', -.02], ['\u00b8', -.1], ['\u02d9', .1]], X = 222; // their codes start at 222
  const MID = { slow: X + 7, mid: 126, fast: X + 2 }, TOP = { slow: X + 8, mid: X, fast: X + 3 }, LOW = { slow: X + 9, mid: X + 1, fast: X + 4 };
  function make(O, W, H, isLand, toLab, fromLab, still) { const N = W * H, sea = new Uint8Array(N), lake = new Uint8Array(N), u = new Float32Array(N), v = new Float32Array(N), fu = new Float32Array(N), rich = new Float32Array(N), pace = new Float32Array(N), trail = new Float32Array(N), high = new Uint8Array(N), noise = new Float32Array(N), seaList = [];
    let s = 7; const rnd = () => { s = Math.imul(s ^ s >>> 15, 1 | s); s = s + Math.imul(s ^ s >>> 7, 61 | s) ^ s; return ((s ^ s >>> 14) >>> 0) / 4294967296 }, R = Math.random;
    for (const c of O.lakes) lake[c] = 1;
    const val = (S, y, x) => { const f = (x + .5) * O.W / W - .5, a = Math.floor(f), t = f - a, g = i => at[S[y * O.W + ((i % O.W) + O.W) % O.W]]; return g(a) * (1 - t) + g(a + 1) * t };
    for (let c = 0; c < N; c++) { noise[c] = R(); if (isLand[c]) continue; sea[c] = 1; const y = (c / W) | 0, x = c % W, lat = 89.125 - (y + .5) * 1.875, un = q => { const r = q / 63 * 2 - 1; return Math.sign(r) * r * r * 120 }; // cm/s
      const a = un(val(O.u, y, x)), b = un(val(O.v, y, x)), m = Math.hypot(a, b), k = m > .5 ? 10 * Math.sqrt(m / 120) / m : 0; pace[c] = Math.sqrt(m / 120); u[c] = a * k; v[c] = -b * k / 2; // cells a second: the square root lets slow water be seen to move
      const chl = val(O.chl, y, x) / 63 * 3.3 - 2; fu[c] = Math.max(0, Math.min(9, (chl + 1.72) * 3.3)); rich[c] = Math.max(0, Math.min(1, (chl + 1.75) / 2)); if (lake[c]) { u[c] = v[c] = 0; pace[c] = 0 } else if (m > 1.2) seaList.push(c) }
    /* colours: a step on the scale and eight steps of light */
    const COL = []; for (let i = 0; i <= 36; i++) { const f = i / 4, a = Math.min(8, Math.floor(f)), t = f - a, [L, p, q] = toLab(FU[a].map((c, k) => c + (FU[a + 1][k] - c) * t)), C = i < 8 ? 1.1 : i < 30 ? 1.9 : 1.3; COL.push([.25, .3, .36, .43, .5, .57, .64, .72].map(l => fromLab(l, p * C, q * C))) }
    const M = Math.round(seaList.length * .1), px = new Float32Array(M), py = new Float32Array(M), life = new Float32Array(M);
    const born = i => { const c = seaList[Math.floor(R() * seaList.length)]; px[i] = c % W + R(); py[i] = ((c / W) | 0) + R(); life[i] = 4 + 9 * R() }; for (let i = 0; i < M; i++) { born(i); life[i] *= R() }
    function step(dt) { const f = Math.exp(-dt / 2.2); for (const c of seaList) trail[c] *= f;
      for (let i = 0; i < M; i++) { let c = (py[i] | 0) * W + (px[i] | 0); life[i] -= dt; if (life[i] <= 0) { born(i); continue } px[i] = (px[i] + u[c] * dt + W) % W; py[i] += v[c] * dt; if (py[i] < 0 || py[i] >= H) { born(i); continue } c = (py[i] | 0) * W + Math.min(W - 1, px[i] | 0); if (!sea[c] || lake[c] || !pace[c]) { born(i); continue } trail[c] = Math.min(1, trail[c] + dt * 9); high[c] = Math.min(2, (py[i] % 1) * 3 | 0) } }
    for (let i = 0; i < 90; i++) step(.05);
    /* the character and the colour of a cell of water */
    const o = { g: 32, c: null };
    function look(c, t) { const n = noise[c], F = COL[Math.round(fu[c] * 4)], q = trail[c]; if (lake[c]) { const w = Math.sin(t * .7 + n * 6.3); o.g = w > .35 ? 126 : w > -.3 ? X + 2 : X + 1; o.c = F[w > .35 ? 5 : 4]; return o }
      if (q > .16) { const T = high[c] === 0 ? TOP : high[c] === 1 ? MID : LOW, steep = Math.abs(v[c]) * 2 > 2.2 * Math.abs(u[c]); o.g = steep && pace[c] > .33 ? (u[c] * v[c] > 0 ? 41 : 40) : pace[c] > .5 ? T.fast : pace[c] > .2 ? T.mid : T.slow; o.c = F[Math.min(7, Math.round(.4 + 2.6 * q + 5.2 * pace[c]))]; return o }
      const tw = (n + t * .035) % 1, share = .1 + .6 * rich[c]; if (tw < share) { o.g = rich[c] > .62 ? (n * 7 % 1 < .3 ? X + 12 : X + 10) : rich[c] > .36 ? (n * 7 % 1 < .5 ? X + 10 : X + 7) : X + 7 + (n * 7 % 3 | 0); o.c = F[Math.min(tw, share - tw) < .03 ? 0 : rich[c] > .5 ? 2 : 1] } else { o.g = 32; o.c = F[0] } return o }
    return { step, look, sea, lake, u, v, fu, trail } }
  return { make, GLYPHS, X } })();
if (typeof module !== 'undefined') module.exports = SEA;
