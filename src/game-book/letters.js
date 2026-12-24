/* Every place on land is a cell of a 384 x 95 grid, from pole to pole. A cell stays where it is and holds from none to five links of Ogden's list on p.6: pluralism, rule of law, a civil society,
   elections, freedom from control. The text of the book moves over the cells, and a letter shows by its brightness how many links the cell under it holds.

   THE RULES. All cells at once, only the four nearest cells (above, right, below, left), nothing random. Each rule comes from an argument in The Authoritarian Century.
   How an argument is turned into something a cell does, and every number, is Claude's.
     1  CONTINUUM (pp.5-6, 15)          a cell moves one link at a time. Each neighbour draws it towards the neighbour's own level.
     2  PLURALISM (pp.6, 31)            the fewer links a cell holds, the more closely it follows its neighbours and the less it hears the words that pass over it.
     3  ALTERNATION (pp.6, 21)          where all five links hold, and only there, a cell takes the next colour of the flag from a neighbour that has it, once a term at most.
     4  FACILITATION (pp.8, 15)         the letters of each great power send out a wave, more often and farther the larger its share of world output. It passes from cell to cell and draws each one towards the power's own level.
                                      People carry it (pp.25, 41): it passes on soon where many live and the politics are alike, late or never in empty land, so it follows the settled land.
     5  ASSIMILATION (pp.15, 79, 140)   a wave weakens with every cell and at every border; on Belt and Road track the Chinese wave loses nothing.
     6  NORMALISATION (pp.4, 16)        a cell keeps a slow average of what its neighbours show, and is drawn back to it.
     7  LONGEVITY (p.16)                the longer a cell has stood unchanged, the more it takes to change it, much more so with few links. A change makes the neighbours younger.
     8  SELF-CENSORSHIP (pp.31, 125, 132-138)  a watched cell that stands higher than is usual there shows its neighbours what is usual.
     9  DISSENT AND ITS SUPPRESSION (pp.19, 25)  a change spreads to neighbours two links or more behind it, once they have stood next to it for a while: soon in cities, late in empty land. In land used to few links, a cell that stands out falls to none unless three neighbours stand as high.
    10  THREAT (pp.3, 156)              while the threat lasts, disagreement among the neighbours counts against democracy.
   A cell adds up what 1, 2, 4, 6, 8, 9 and 10 give, the leaning of the word and the letter on it, and the leaning of its state. It rises or falls one link when the sum is larger than what 7 asks.
   ANTS follow Langton's rule: on a cell with three links or more turn right, with fewer turn left, turn its level round (0 to 5, 1 to 4, 2 to 3), move on one cell.
   THE TEXT fills the land. The land of a state is cut into lines, from border to border; every third generation each cell takes the letter of the cell next to it.
   At one border the text is cut off, at the other the next letter comes in. Neighbouring lines move in opposite directions. The space between two words is a cell too.
   A tap switches the cells under a word and sets down an ant there.
   THE LETTERS OF THE STATES (US, CN, IN ...) are cells of the same grid. They are always capitals and travel in a straight line, in any direction, from cell to cell.
   They overwrite the text they are on, and their neighbours read them in its place, as a cell that stands where the state stands and counts three times. At the border of the state they are reflected: the angle at which they leave equals the angle at which they came.

   The history enters through the leaning of the state. The engine (Ogden's five themes) says where a state should stand; its leaning rises or falls until
   enough letters have changed, and pulls back when they go too far. The engine's position is drawn in turn towards what the letters have done. Which letters change, when, and how far a change
   runs is decided by the neighbours. A model of this kind (fixed thresholds, nearest neighbours, a slowly rising push) is the random-field Ising model at zero
   temperature: Sethna et al. 1993; for social change, Granovetter 1978 and Bouchaud 2013. Here the field comes from the words, so it changes as the text moves. */
const LETTERS = (() => {
  const SET = { // Claude's settings
    conform: .22, tolerate: .12, fresh: 3, gapTo: 2, hot: 3, rest: 2, hold: .9, border: .5, watch: 1, word: 1, letter: .5,
    old: 3.2, open: .3, age: 90,               // longevity: what a cell needs on top of `hold` once it has stood unchanged for `age` generations
    norm: .25, habit: 150,            // normalisation: how strongly a cell returns to what is usual there, and how many generations it takes for something to become usual
    wave: 3, deep: 6, slow: 6, against: 2.5, by: 1, reach0: 10, reach1: 220, beat: 7, toll: 3, still: 10, // facilitation: what the wave of a power counts, how far it goes (cells, and cells per share of world output), how often it starts, how much longer empty land and a different politics hold it up and what a word is worth to it, what a border costs it, and how long a cell cannot pass on another
    thin: .12, thick: 1.8, mine: .5, wait: 4, long: 10, speak: 2.5,          // people carry a change (pp.25, 41): what a new change counts in empty land and in the most crowded land, the least that a change you set off counts, the generations it can take to be passed on, how much longer yours stays new, and how much faster it persuades
    fear: 3,                         // threat: what the disagreement of the neighbours counts when the threat is 1
    dark: 2.3, above: 1.5, grace: 14, stand: 3, quiet: 14, // suppression: land used to less than `dark` links; a cell `above` that for `grace` generations falls unless `stand` neighbours stand as high; it then rests for `quiet` generations
    mute: .1,                        // censorship: what a word counts on a cell with no link
    slack: .03,                      // how far the letters of a state may stand from the engine before its leaning answers
    term: 36,                        // alternation: generations before a cell can take another colour
    front: 2.5, held: .15,              // the flight: how strong the rule in front is and how strong the others are held, against 1 when no rule is in front
    back: 10,                        // neighbours by which a state leans back when its letters stand a whole 1.0 away from the engine: without it middle-sized states swing from one extreme to the other
    gain: .1, follow: .1,           // how fast a state's leaning answers the engine (per generation), and the engine answers the letters (per year)
    shift: 3, // generations between two moves of the text on a line
    ants: 100, most: 90, life: 90,   // version 2's numbers for a map with 2.25 times as many letters
    qWatch: .5, usWatch: 32 / 63, qTrack: .1, opCells: 25, // as in version 2
    push: 6, reach: 50, least: 20,               // a neighbour changed by a tap counts this much, up to this many cells from the tap; a tap changes at least this many letters
    yours: 220,                      // generations an ant of the player lives
    pace: .9, room: 12, state: 3     // the letters of a state: widths of a letter they move in a generation, the least number of places a smaller state must have for them, and what they count for a neighbour
  };
  const LAT0 = 89.125; // the northern edge of the map, degrees
  const SEP = 46; // the cell between two words is a cell like any other and is written as a full stop
  const CODES = {}; // ISO 3166-1; SU is the former code of the Soviet Union
  for (const q of 'CANCA GRLGL RUSRU NORNO USAUS SWESE FINFI ISLIS ESTEE GBRGB LVALV DNKDK LTULT DEUDE POLPL BLRBY KAZKZ IRLIE NLDNL CHNCN UKRUA MNGMN FRAFR BELBE LUXLU CZECZ SVKSK CHECH AUTAT HUNHU ROURO MDAMD ITAIT SVNSI HRVHR BIHBA SRBRS UZBUZ ESPES MNEME BGRBG GEOGE JPNJP ALBAL MKDMK TKMTM KGZKG PRKKP PRTPT GRCGR TURTR ARMAM AZEAZ TJKTJ IRNIR AFGAF KORKR DZADZ TUNTN MLTMT SYRSY IRQIQ PAKPK MARMA CYPCY INDIN LBNLB MEXMX LBYLY JORJO EGYEG ISRIL SAUSA KWTKW NPLNP BTNBT MMRMM ESHEH MRTMR BHRBH BHSBS QATQA AREAE BGDBD TWNTW MLIML OMNOM CUBCU NERNE TCDTD LAOLA VNMVN SDNSD HTIHT DOMDO THATH BLZBZ JAMJM PRIPR YEMYE PHLPH GTMGT KNAKN ATGAG ERIER HNDHN DMADM CPVCV SENSN SLVSV NICNI LCALC GMBGM BFABF ETHET KHMKH GRDGD BRBBB GNBGW GINGN NGANG CMRCM DJIDJ COLCO VENVE TTOTT BENBJ SSDSS SOMSO CRICR SLESL CIVCI GHAGH TGOTG CAFCF PANPA GUYGY LKALK LBRLR PLWPW FSMFM MHLMH SURSR MYSMY BRABR CODCD KENKE MDVMV IDNID BRNBN COGCG UGAUG KIRKI GNQGQ GABGA SGPSG ECUEC PERPE STPST NRUNR RWARW TZATZ BDIBI PNGPG SYCSC AGOAO ZMBZM TLSTL BOLBO MWIMW SLBSB MOZMZ COMKM AUSAU WSMWS MDGMG VUTVU NAMNA ZWEZW CHLCL BWABW FJIFJ PRYPY MUSMU TONTO NCLNC ARGAR ZAFZA SWZSZ LSOLS URYUY NZLNZ ATFTF FLKFK XKXXK SOVSU'.split(' ')) CODES[q.slice(0, 3)] = q.slice(3);
  /* the map in letters: from the zones of the ASCII version, the state of each character */
  function land(GRID, LIGHTS, lakes = []) { const W = GRID.W, H = GRID.H / 2, ZW = LIGHTS.W, NZ = ZW * LIGHTS.H, zcell = new Int32Array(NZ).fill(-1), zpop = new Float32Array(NZ), isLand = new Uint8Array(W * H), cell = new Int16Array(W * H).fill(-1); let z = 0; const s = LIGHTS.s;
    const put = v => { const y = (z / ZW) | 0, x = z % ZW, cy = Math.min(GRID.H - 1, Math.floor((y + .5) / 1.5)), cx = x >> 1; let c = cy * W + cx;
      if (GRID.cells[c] < 0) { let b = -1, bd = 99; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const yy = cy + j; if (yy < 0 || yy >= GRID.H) continue; const q = yy * W + (cx + i + W) % W, d = i * i + j * j; if (GRID.cells[q] >= 0 && d < bd) { bd = d; b = q } } if (b >= 0) c = b }
      zcell[z] = c; zpop[z] = v ? 1000 * Math.pow(30000, (v - 1) / 30) : 0; isLand[((y / 3) | 0) * W + cx] = 1; z++ };
    for (let i = 0; i < s.length; i++) { const q = s[i]; if (q === '.') z++; else if (q === '~') { const j = s.indexOf(';', i); z += +s.slice(i + 1, j); i = j } else if (q === '=') { const j = s.indexOf(';', i); for (let n = +s.slice(i + 1, j); n; n--) put(0); i = j } else put(parseInt(q, 32)) }
    const got = {}, first = {}; for (let c = 0; c < W * H; c++) { if (!isLand[c]) continue; const v = {}; let bn = 0; for (let k = 0; k < 6; k++) { const q = zcell[(((c / W) | 0) * 3 + (k >> 1)) * ZW + (c % W) * 2 + (k & 1)]; if (q < 0) continue; const e = GRID.cells[q]; v[e] = (v[e] || 0) + 1; first[e] = first[e] ?? c; if (v[e] > bn) { bn = v[e]; cell[c] = e } } got[cell[c]] = (got[cell[c]] || 0) + 1 }
    for (const e in first) if (!got[e]) { const c = first[e]; if (got[cell[c]] > 1) { got[cell[c]]--; cell[c] = +e; got[e] = 1 } } // the smallest states keep one letter
    for (const c of lakes) { isLand[c] = 0; cell[c] = -1 } // the large lakes are water
    return { W, H, ZW, NZ, zcell, zpop, isLand, cell } }

  /* the text of each state: endless, from its own words (or its name, when the book does not mention it) */
  function texts(GRID, WORDS, rnd = Math.random) { // rnd: only the choice of words is random
    const lean = {}; for (const q of WORDS.lean.split(' ')) { const [w, v] = q.split(':'); lean[w] = v / 10 }
    const lexOf = s => (s || '').split(' ').filter(Boolean).map(q => { const [w, c, p] = q.split(':'); return { w, c: +c, p: p ? p.split('.') : [] } });
    const ENT = GRID.countries.map(([id]) => ({ id })); ENT.push({ id: 'SOV' });
    ENT.forEach((e, k) => { e.k = k; const b = WORDS.st[e.id]; if (!b) return; e.on = true; e.code = CODES[e.id]; e.name = b.name; e.n = b.n; e.L = lexOf(b.w); e.sum = e.L.reduce((s, q) => s + q.c, 0); e.used = []; e.at = 0; e.since = 9 });
    function nextWord(e) { // [word, 1 if it is the state's name, leaning]
      if (!e.n) return [e.name.toLowerCase(), 0, 0];
      if (e.stream) return e.stream[e.at++ % e.stream.length];
      if (e.since++ > 6 + rnd() * 4 || !e.sum) { e.since = 0; return [e.name.toLowerCase(), 1, 0] }
      let w = null; for (let t = 0; t < 8; t++) { let r = rnd() * e.sum; for (const q of e.L) if ((r -= q.c) <= 0) { w = q.w; break } if (w && !e.used.includes(w)) break }
      w = w || e.L[0].w; e.used.push(w); if (e.used.length > Math.min(14, e.L.length >> 1)) e.used.shift(); return [w, 0, lean[w] || 0] }
    /* the next word that enters a line: [word, 1 if it is the state's name, leaning]. A line that moves left needs the word that follows, one that moves right the word that comes before */
    function enter(e, o) { const S = e.stream || (e.n ? null : e.parts = e.parts || e.name.toLowerCase().split(' ').map(w => [w, 0, 0])); if (!S) return nextWord(e);
      if (o.lo === undefined) { o.lo = o.hi = e.at || 0; e.at = o.lo + Math.ceil(o.n / 6) } const i = o.dir < 0 ? o.hi++ : --o.lo; return S[((i % S.length) + S.length) % S.length] }
    return { ENT, enter, lean } }

  function make(GRID, LAND, TEXT, letterLean, opts = {}) { const P = Object.assign({}, SET, opts.set || {}), { W, H, cell } = LAND, N = W * H, { ENT, enter } = TEXT, SOV = ENT.length - 1;
    const lean26 = new Float32Array(128); for (const l in letterLean) lean26[l.charCodeAt(0)] = letterLean[l] * P.letter;
    return S => { const E = ENGINEREF, A = S.A, R = S.R, NP = 6, X = v => Math.max(.01, Math.min(.99, v));
      const small = {}; for (let a = NP; a < A.length; a++) { small[A[a].id] = a; if (A[a].sov) A[a].wasSov = 1 }
      const KEY = { USA: 0, DEU: 1, GBR: 1, FRA: 1, ITA: 1, JPN: 2, RUS: 3, CHN: 4, IND: 5 }, act = GRID.countries.map(c => KEY[c[0]] ?? small[c[0]] ?? -1);
      const ent = new Int16Array(N).fill(-1), own = new Int16Array(N).fill(-1), ch = new Uint8Array(N), side = new Uint8Array(N), lev = new Uint8Array(N), dirn = new Int8Array(N), age = new Uint8Array(N), out = new Uint8Array(N), turn = new Uint8Array(N), wF = new Uint8Array(N), wP = new Uint8Array(N), wS = new Float32Array(N), wR = new Uint8Array(N), wC = new Float32Array(N), met = new Float32Array(N), first = new Uint8Array(N), fell = new Uint8Array(N), hot = new Uint8Array(N), rest = new Uint8Array(N), name = new Uint8Array(N), mine = new Uint16Array(N), deep = new Uint8Array(N), tint = new Uint8Array(N), tintT = new Uint8Array(N), ink = new Uint8Array(N), sep = new Uint8Array(N), lw = new Float32Array(N), watched = new Uint8Array(N), track = new Uint8Array(N); let hab = new Float32Array(N), hab2 = new Float32Array(N);
      const nb = new Int32Array(N * 4).fill(-1), bd = new Uint8Array(N * 4), H0 = new Float32Array(ENT.length), gapOf = new Float32Array(ENT.length), list = ENT.map(() => []), lines = ENT.map(() => []); let live = [], letters = new Float32Array(A.length), users = 0;
      const over = new Int16Array(N).fill(-1), room = new Int16Array(N).fill(-1); let states = []; // the letters of the states: which of them is on a cell, and where they have room
      const dens = new Float32Array(N), vert = [.5, 1, .5, 1]; // PEOPLE: how many live around a cell (GeoNames cities), 0 to 1 on a logarithmic scale; and a step up or down is twice as long as a step to the side
      { const pop = new Float64Array(N); for (let y = 0; y < H * 3; y++) for (let x = 0; x < LAND.ZW; x++) pop[((y / 3) | 0) * W + (x >> 1)] += LAND.zpop[y * LAND.ZW + x];
        for (let c = 0; c < N; c++) { if (cell[c] < 0) continue; const x = c % W, y = (c / W) | 0; let m = 0; for (let j = -2; j <= 2; j++) for (let i = -4; i <= 4; i++) { const yy = y + j; if (yy < 0 || yy >= H) continue; m += pop[yy * W + (x + i + W) % W] * Math.exp(-(i * i + 4 * j * j) / 4) } dens[c] = Math.max(0, Math.min(1, (Math.log10(m + 1) - 3.5) / 3.2)) } }
      const carry = c => P.thin + (P.thick - P.thin) * dens[c];
      const ants = [], ops = [], taps = [], ca = { over, room, lines, ink, sep, get states() { return states }, W, H, ent, own, ch, side, lev, wF, wP, wS, wR, met, first, dens, age, get hab() { return hab }, hot, name, mine, tint, tintT, watched, track, ants, ops, taps, flips: [], H0, list, nb, bd, P, follow: 1, labels: true, gen: 0, stats: { flips: 0, moves: 0, crushed: 0, turns: 0, rule: 0, ant: 0, tap: 0, gens: 0, mirror: 0, face: 0 }, rate: 1, due: 0 };
      const big = (e, a) => e === SOV ? 3 : a;
      function layout(first) { // whose each cell is; again in 1991, when the Soviet republics become states
        const was = ent.slice(); for (const L of list) L.length = 0; const old0 = lines.slice(); for (let k = 0; k < lines.length; k++) lines[k] = [];
        for (let c = 0; c < N; c++) { const k = cell[c]; ent[c] = own[c] = -1; if (k < 0 || !ENT[k].on || act[k] < 0) continue; const sov = !ca.released && (act[k] === 3 || A[act[k]].sov); ent[c] = sov ? SOV : k; own[c] = sov ? 3 : act[k] }
        for (let c = 0; c < N; c++) if (ent[c] >= 0) list[ent[c]].push(c); // every cell of land is in the rule: no gaps between words or at borders
        for (let c = 0; c < N; c++) { if (ent[c] < 0) continue; const x = c % W, y = (c / W) | 0, at = [y ? c - W : -1, y * W + (x + 1) % W, y < H - 1 ? c + W : -1, y * W + (x + W - 1) % W]; for (let q = 0; q < 4; q++) { const j = at[q], ok = j >= 0 && ent[j] >= 0; nb[c * 4 + q] = ok ? j : -1; bd[c * 4 + q] = ok && ent[j] !== ent[c] ? 1 : 0 } }
        live = []; for (const e of ENT) if (list[e.k].length) live.push(e.k);
        for (const k of live) { if (!first && !list[k].some(c => was[c] !== k)) { lines[k] = old0[k]; continue } let o = null; for (const c of list[k]) { if (o && c === o.c + o.n && c % W) o.n++; else lines[k].push(o = { c, n: 1, dir: ((c / W | 0) + k) % 2 ? 1 : -1, q: [] }) } seed(k) } // the lines of a state, from border to border; neighbouring lines move in opposite directions
        room.fill(-1); const old = states; states = []; for (const k of live) { const b = settle(k), o = old.find(q => q.k === k); if (b) states.push(o && room[o.cell] === k ? o : b) } write() }
      /* ---- the letters of the states ---- */
      const at = (x, y) => { const cy = Math.round(y); return cy < 0 || cy >= H ? -1 : cy * W + ((Math.round(x) % W) + W) % W };
      function settle(k) { // the largest connected part of the land on which two letters fit side by side; they start in its middle, each state in a direction of its own
        const S0 = new Set(list[k]), right = c => c - c % W + (c + 1) % W, F = new Set(list[k].filter(c => S0.has(right(c)))), seen = new Set(); let best = [];
        for (const c of F) { if (seen.has(c)) continue; const q = [c]; seen.add(c); for (let i = 0; i < q.length; i++) for (let j = -1; j <= 1; j++) for (let d = -1; d <= 1; d++) { const y = ((q[i] / W) | 0) + j, n = y * W + (q[i] % W + d + W) % W; if (y >= 0 && y < H && F.has(n) && !seen.has(n)) { seen.add(n); q.push(n) } } if (q.length > best.length) best = q }
        const a = own[list[k][0]]; if (!ENT[k].code || best.length < (a < NP ? 3 : P.room)) return null; for (const c of best) room[c] = k;
        const deepest = c => { let n = 0; for (let j = -3; j <= 3; j++) for (let d = -6; d <= 6; d++) { const y = ((c / W) | 0) + j; if (y >= 0 && y < H && room[y * W + (c % W + d + W) % W] === k) n++ } return n }; let c = best[0], m = -1; for (const q of best) { const n = deepest(q); if (n > m) { m = n; c = q } }
        const t = .5 + k * 2.399963; return { k, a, code: ENT[k].code, x: c % W, y: (c / W) | 0, dx: Math.cos(t), dy: Math.sin(t), cell: c, side: E.pos(A[a]) >= .5 ? 1 : 0, pos: E.pos(A[a]), beat: k * 7 % 20, hits: 0 } }
      const inland = (b, x, y) => { const c = at(x, y); return c >= 0 && room[c] === b.k };
      function normal(b) { // which way the land lies from here, from the cells around: the direction at right angles to the border. A cell is twice as high as it is wide
        const cx = Math.round(b.x), cy = Math.round(b.y); let nx = 0, ny = 0; for (let j = -2; j <= 2; j++) for (let i = -4; i <= 4; i++) if (inland(b, cx + i, cy + j)) { const w = Math.exp(-(i * i + 4 * j * j) / 8); nx += w * i; ny += w * 2 * j } const l = Math.hypot(nx, ny); return l < .15 ? null : [nx / l, ny / l] }
      function travel(b) { for (let left = P.pace; left > 1e-9; left -= .3) { const s = Math.min(.3, left), free = (dx, dy) => inland(b, b.x + dx * s, b.y + dy * s / 2);
          if (!free(b.dx, b.dy)) { b.hits++; const n = normal(b), d = n ? b.dx * n[0] + b.dy * n[1] : 0;
            if (d < 0) { b.dx -= 2 * d * n[0]; b.dy -= 2 * d * n[1]; ca.stats.mirror++ } // the angle of reflection equals the angle of incidence
            for (let q = 0; n && q < 6 && !free(b.dx, b.dy) && inland(b, b.x + n[0] * .25, b.y + n[1] * .125); q++) { b.x += n[0] * .25; b.y += n[1] * .125 } // clear of the step in the border
            if (!free(b.dx, b.dy)) { const o = [[-b.dx, b.dy], [b.dx, -b.dy], [-b.dx, -b.dy]].find(q => free(q[0], q[1])); if (o) { b.dx = o[0]; b.dy = o[1]; ca.stats.face++ } else break } } // in a corner: reflected by the side of a cell
          b.x = (b.x + b.dx * s + W) % W; b.y += b.dy * s / 2 } b.cell = at(b.x, b.y); const x = b.pos = E.pos(A[b.a]); if (b.side ? x < .47 : x > .53) b.side ^= 1 }
      function write() { over.fill(-1); if (ca.labels) states.forEach((b, i) => { over[b.cell] = i; over[b.cell - b.cell % W + (b.cell + 1) % W] = i }) }
      const pull = c => lw[c] + lean26[ch[c]]; // the leaning of the word and of the letter
      /* ---- the text ---- */
      function dye(e, n) { // each letter of a word takes one of the colours of the flag (e.hues: how much of the text each colour gets); steps of the golden ratio spread the letters evenly over the colours
        const H = e.hues, o = new Array(n).fill(0); if (!H) return o; for (let i = 0; i < n; i++) { let q = ((e.dyed = (e.dyed || 0) + 1) * .618034) % 1, k = 0; while (k < H.length - 1 && q > H[k]) q -= H[k++]; o[i] = k }
        if (n > 1 && H.length > 1 && o.every(q => q === o[0])) o[e.dyed % n] = (o[0] + 1 + e.dyed % (H.length - 1)) % H.length; return o } // a word of two letters or more has at least two colours
      function slide(k, o) { // the text of a line moves one cell; at one border a letter is cut off, at the other the next letter comes in
        if (!o.q.length) { const [w, h, v] = enter(ENT[k], o), ink = dye(ENT[k], w.length + 1), L = [...w].map((l, i) => l === ' ' ? [SEP, 0, 0, ink[i], 1] : [l.charCodeAt(0), h, v * P.word, ink[i], 0]); if (o.dir > 0) L.reverse(); o.q = L; o.q.push([SEP, 0, 0, ink[w.length], 1]) }
        const d = o.dir, a = d < 0 ? o.c : o.c + o.n - 1, z = d < 0 ? o.c + o.n - 1 : o.c; for (let c = a; c !== z; c -= d) { const b = c - d; ch[c] = ch[b]; name[c] = name[b]; lw[c] = lw[b]; ink[c] = ink[b]; sep[c] = sep[b] }
        [ch[z], name[z], lw[z], ink[z], sep[z]] = o.q.shift() }
      function seed(k) { const L = list[k], x = E.pos(A[own[L[0]]]); for (const o of lines[k]) for (let i = 0; i < o.n; i++) slide(k, o); for (const c of L) { hot[c] = rest[c] = tintT[c] = out[c] = wF[c] = wR[c] = 0; mine[c] = 0; age[c] = 40; hab[c] = 5 * x; turn[c] = c * 7 % P.term }
        const ph = k * 1.7, val = c => pull(c) + 1.6 * Math.sin((c % W) * .5 + ph) * Math.sin(((c / W) | 0) * .8 + ph * 1.3); const s = L.map(c => [val(c), c]).sort((a, b) => b[0] - a[0]), n = Math.round(x * s.length); { const lo = Math.floor(5 * x), up = Math.round((5 * x - lo) * s.length); s.forEach((q, i) => { const c = q[1]; lev[c] = Math.min(5, lo + (i < up ? 1 : 0)); side[c] = lev[c] > 2 ? 1 : 0 }) } H0[k] = 0 }
      /* ---- the rules ---- */
      const F = new Float32Array(11).fill(1), goal = new Float32Array(11).fill(1); // the weight of each of the ten rules; the flight puts one in front and holds the others back
      ca.weights = F; ca.apply = r => { for (let i = 1; i < 11; i++) goal[i] = !r ? 1 : i === r ? P.front : P.held };
      const shown = j => watched[j] && lev[j] > hab[j] ? lev[j] + (hab[j] - lev[j]) * Math.min(1, F[8]) : lev[j]; // SELF-CENSORSHIP: a watched cell that stands higher than is usual there shows its neighbours what is usual
      const bond = l => P.conform + (P.tolerate - P.conform) * l / 5; // PLURALISM: how closely a cell follows a neighbour. With no link it conforms, with all five it tolerates difference
      const ripe = c => 1 + P.wait * (1 - dens[c]) + P.wait * .5 * Math.min(1, age[c] / P.age); // PEOPLE: how long a cell has to stand next to a change before it is open to it: longer where few live and where nothing has changed for long
      function meet() { for (const k of live) for (const c of list[k]) { let got = 0; for (let q = 0; q < 4; q++) { const j = nb[c * 4 + q]; if (j >= 0 && hot[j] && over[j] < 0 && (shown(j) - lev[c]) * dirn[j] >= (deep[j] ? 1 : P.gapTo)) got += vert[q] * (deep[j] ? P.speak : 1) } met[c] = got ? met[c] + got : met[c] * .6 } }
      const reads = (c, q) => { const j = nb[c * 4 + q]; if (j < 0) return 0; const w = bd[c * 4 + q] ? P.border : 1; if (over[j] >= 0) return (states[over[j]].pos * 5 - lev[c]) * bond(lev[c]) * P.state * w;
        const u = shown(j) - lev[c]; return (u * bond(lev[c]) * F[1] + (met[c] >= ripe(c) && hot[j] && u * dirn[j] >= (deep[j] ? 1 : P.gapTo) ? dirn[j] * (deep[j] ? P.push * Math.max(P.mine, carry(c)) : P.fresh * carry(c) * F[9]) * (q % 2 ? 1 : .6) : 0)) * w }; // CONTINUUM: a neighbour draws the cell towards its own level, and more when it has just changed to there
      const wavePush = c => wF[c] ? F[4] * P.wave * (E.pos(A[wP[c]]) * 5 - lev[c]) / 2.5 * Math.min(1, wS[c] / 20) : 0; // FACILITATION: the wave draws the cell towards the power's own politics, less the farther it has come
      const usual = c => F[6] * P.norm * (hab[c] - lev[c]); // NORMALISATION
      const fear = c => { const T = Math.min(1, S.threat); if (T < .02) return 0; let lo = 9, hi = -9; for (let q = 0; q < 4; q++) { const j = nb[c * 4 + q]; if (j < 0) continue; const v = shown(j); if (v < lo) lo = v; if (v > hi) hi = v } return hi > lo ? -F[10] * P.fear * T * (hi - lo) / 5 : 0 }; // THREAT
      const holdOf = c => P.hold + F[7] * (P.old + (P.open - P.old) * lev[c] / 5) * Math.min(1, age[c] / P.age); // LONGEVITY
      const heard = c => F[2] * pull(c) * (P.mute + (1 - P.mute) * lev[c] / 5); // CENSORSHIP: the fewer links a cell holds, the less the words on it count
      const score = c => reads(c, 0) + reads(c, 1) + reads(c, 2) + reads(c, 3) + heard(c) + H0[ent[c]] + gapOf[ent[c]] - (watched[c] ? P.watch : 0) + usual(c) + wavePush(c) + fear(c);
      ca.score = score; ca.pull = pull; ca.holdOf = holdOf; ca.shown = shown;
      function change(c, to, id, d) { const from = lev[c]; if (to === from) return; if (id && mine[c] !== id) first[c] = 9; deep[c] = d || 0; dirn[c] = to > from ? 1 : -1; lev[c] = to; hot[c] = P.hot + 1 + (id ? P.long : 0); rest[c] = P.rest; mine[c] = id; age[c] = 0; ca.stats.moves++;
        for (let q = 0; q < 4; q++) { const j = nb[c * 4 + q]; if (j >= 0) age[j] >>= 1 } // LONGEVITY: a change makes its neighbours younger, so that what has stood long can go quickly once it starts
        const s = to > 2 ? 1 : 0, f = s !== side[c]; if (f) { side[c] = s; ca.stats.flips++ } if (id) { tint[c] = 7; tintT[c] = 50; const t = taps[id - 1], a = own[c], d = (to - from) / 5 / Math.max(1, letters[a]); if (f) { t.n++; t.by[ent[c]] = (t.by[ent[c]] || 0) + 1 } t.last = ca.gen; for (let l = 0; l < 4; l++) A[a].L[l] = X(A[a].L[l] + d) } } // what a tap sets off moves the engine's position of the state
      const ready = [], next = [], fresh = [];
      function waves() { // FACILITATION: each power's letters are the source of a wave that passes from cell to cell and loses strength on the way (a cell passes a wave on once, then not again for a while: Greenberg and Hastings 1978)
        next.length = 0; for (const k of live) for (const c of list[k]) { if (wF[c]) continue; if (wR[c]) { wR[c]--; wC[c] = 0; continue } let p = -1, m = 0, got = 0; for (let q = 0; q < 4; q++) { const j = nb[c * 4 + q]; if (j < 0 || !wF[j]) continue; const road = track[c] && wP[j] === 4, v = wS[j] - (road ? 0 : F[5]) - (bd[c * 4 + q] && !road ? P.toll * F[5] : 0); got += vert[q]; if (v > m) { m = v; p = wP[j] } }
          if (p < 0) { wC[c] = 0; continue } wC[c] += got; // the cell is persuaded a little in every generation that a neighbour stands in the wave, and passes it on when it has had enough: soon where many people live and the politics are alike, late or never in empty land
          const to = E.pos(A[p]), need = track[c] && p === 4 ? 1 : 1 + P.slow * (1 - dens[c]) + P.against * Math.abs(lev[c] / 5 - to) - P.by * heard(c) * (to > .5 ? 1 : -1); if (wC[c] >= need) next.push([c, p, m]) } // ASSIMILATION: on Belt and Road track the Chinese wave loses nothing
        for (const k of live) for (const c of list[k]) if (wF[c] && !--wF[c]) wR[c] = P.still
        for (const b of states) { if (b.a >= NP || b.k !== ent[b.cell]) continue; const g = A[b.a].g; if (++b.beat >= P.beat / Math.max(.02, g) * (b.a === 1 ? 2 : 1) / F[4]) { b.beat = 0; next.push([b.cell, b.a, Math.min(250, Math.round(P.reach0 + P.reach1 * g))]) } }
        for (const [c, p, m] of next) { wF[c] = P.deep; wP[c] = p; wS[c] = m; wC[c] = 0 } }
      function generation() { for (let i = 1; i < 11; i++) F[i] += (goal[i] - F[i]) * .12; ca.gen++; ca.stats.gens++; ready.length = 0; fresh.length = 0; waves(); meet();
        for (const k of live) { const hues = ENT[k].hues ? ENT[k].hues.length : 1; for (const c of list[k]) {
          let m = 0, n = 0, alt = 0; for (let q = 0; q < 4; q++) { const j = nb[c * 4 + q]; if (j < 0) continue; n++; m += shown(j); if (ent[j] === k && ink[j] === (ink[c] + 1) % hues) alt = 1 } hab2[c] = n ? hab[c] + (m / n - hab[c]) / P.habit : hab[c]; if (age[c] < 250) age[c]++;
          if (turn[c]) turn[c]--; else if (alt && lev[c] === 5 && !watched[c] && hues > 1) fresh.push(c); // ALTERNATION: only where all five links hold does a cell take the next colour of the flag from a neighbour
          if (over[c] >= 0) continue; const up = hab[c] < P.dark && lev[c] >= hab[c] + P.above; if (!up) out[c] = 0; else if (++out[c] > P.grace / F[9]) { let s = 0; for (let q = 0; q < 4; q++) { const j = nb[c * 4 + q]; if (j >= 0 && lev[j] >= hab[c] + P.above) s++ } if (s < P.stand) { ready.push([c, 0, 1]); continue } } // SUPPRESSION
          if (rest[c]) { rest[c]--; continue } const v = score(c), h = holdOf(c); if (v > h && lev[c] < 5) ready.push([c, lev[c] + 1, 0]); else if (v < -h && lev[c] > 0) ready.push([c, lev[c] - 1, 0]) } }
        for (const o of ready) { const c = o[0], up = o[1] > lev[c] ? 1 : -1; let id = 0, d = 0; if (!o[2]) for (let q = 0; q < 4; q++) { const j = nb[c * 4 + q]; if (j >= 0 && hot[j] && mine[j] && dirn[j] === up) { id = mine[j]; if (deep[j] > d) d = deep[j] } } o[3] = id; o[4] = d ? d - 1 : 0 } // a change set off by a neighbour's change belongs to the same tap
        for (const [c, to, x, id, d] of ready) { change(c, to, id, id ? Math.max(0, d - Math.round(2 * (1 - dens[c]))) : d); ca.stats.rule++; if (x) { ca.stats.crushed++; rest[c] = P.quiet; out[c] = 0; fell[c] = 9 } }
        for (const c of fresh) { const to = (ink[c] + 1) % ENT[ent[c]].hues.length, a = nb[c * 4 + 3], b = nb[c * 4 + 1], in1 = a >= 0 && ent[a] === ent[c] && !sep[a], in2 = b >= 0 && ent[b] === ent[c] && !sep[b]; // a word keeps at least two colours
          if (!sep[c] && (in1 || in2) && !(in1 && ink[a] !== to || in2 && ink[b] !== to)) continue; ink[c] = to; turn[c] = P.term / F[3]; ca.stats.turns++ }
        const h = hab; hab = hab2; hab2 = h;
        antsMove(); if (ca.labels) { for (const b of states) travel(b); write() }
        for (let c = 0; c < N; c++) { if (hot[c]) hot[c]--; if (first[c]) first[c]--; if (fell[c]) fell[c]--; if (tintT[c]) tintT[c]-- }
        for (const k of live) for (const o of lines[k]) if ((ca.gen + ((o.c / W) | 0)) % P.shift === 0) slide(k, o); // a third of the lines at a time
        letters.fill(0); for (const k of live) { let n = 0, m = 0; for (const c of list[k]) { n++; m += lev[c] } const a = own[list[k][0]]; letters[a] += n; if (!n) continue; ENT[k].share = m / n / 5; const off = E.pos(A[a]) - ENT[k].share, err = Math.sign(off) * Math.max(0, Math.abs(off) - P.slack); gapOf[k] = Math.max(-6, Math.min(6, P.back * err)); if (Math.abs(off) > .55 / n) H0[k] = Math.max(-7, Math.min(7, H0[k] + P.gain * off)) } }
      const wgt = (a, p) => A[a].D[p] * (S.t < 1989.9 && p <= 2 ? S.P.coldWar * 2.5 : 1);
      function spawn(t) { let tot = 0; for (let a = NP; a < A.length; a++) if (A[a].active && letters[a]) tot += wgt(a, t.p); let r = R() * tot, to = -1; for (let a = NP; a < A.length; a++) { if (!A[a].active || !letters[a]) continue; r -= wgt(a, t.p); if (r <= 0) { to = a; break } } const L = to < 0 ? null : list[live.find(k => own[list[k][0]] === to)]; if (!L) { t.cell = -1; return } t.cell = L[Math.floor(R() * L.length)]; t.dir = Math.floor(R() * 4); t.life = P.life * (.6 + .8 * R()) }
      function antsMove() { const techF = Math.max(0, S.tech - .05) / .85;
        for (let i = ants.length - 1; i >= 0; i--) { const t = ants[i]; if (t.op && S.t >= t.op.until || t.p === 6 && t.life <= 0) { ants.splice(i, 1); continue }
          if (t.life-- <= 0 || t.cell < 0) { if (t.op) { t.cell = t.op.cells[Math.floor(R() * t.op.cells.length)]; t.life = 24 } else { spawn(t); if (t.cell < 0) continue } }
          const c = t.cell; if (over[c] >= 0) t.dir = (t.dir + (states[over[c]].side ? 1 : 3)) % 4; // an ant turns on the letters of a state but cannot switch them
          else if (ent[c] >= 0) { t.dir = (t.dir + (side[c] ? 1 : 3)) % 4; change(c, 5 - lev[c], t.p === 6 ? t.id : 0); ca.stats.ant++; tint[c] = t.p; tintT[c] = 14; t.steps = (t.steps || 0) + 1; // Langton: turn by the state of the cell, switch it, move on
            if (own[c] >= NP && !t.op) { const every = r => r > 0 && t.steps % Math.max(1, Math.round(1 / r)) === 0; if (t.p === 4) { if (every(P.qWatch * S.cnReach * techF)) watched[c] = watched[c] || 1; if (S.bri && every(P.qTrack)) track[c] = 1 } if (t.p === 0 && every(P.qWatch * P.usWatch * techF)) watched[c] = watched[c] || 2 } }
          const x = c % W, y = (c / W) | 0, d = t.dir, ny = d === 0 ? y - 1 : d === 2 ? y + 1 : y, j = ny * W + (d === 1 ? (x + 1) % W : d === 3 ? (x + W - 1) % W : x);
          if (ent[c] < 0) { tint[c] = t.p; tintT[c] = 14 }
          if (t.op && (ny < 0 || ny >= H || !t.op.set.has(j))) t.dir = (d + 2) % 4; else if (ny < 0 || ny >= H) { t.cell = y * W + (x + W / 2) % W; t.dir = d ? 0 : 2 } else t.cell = j } } // over the pole and down on the other side
      function yearly() { // surveillance passes to nearest neighbours too, once a year: land with enough watched neighbours becomes watched; the better the technology, the fewer it needs
        const need = S.tech < .25 ? 5 : S.tech < .5 ? 3 : S.tech < .87 ? 2 : 1, add = [], off = []; for (const k of live) { if (own[list[k][0]] < NP) continue; for (const c of list[k]) { let n = 0; for (let q = 0; q < 4; q++) { const j = nb[c * 4 + q]; if (j >= 0 && watched[j]) n++ } if (!watched[c]) { if (n >= need) add.push(c) } else if (!n && side[c] && A[own[c]].R > .2) off.push(c) } } for (const c of add) watched[c] = 3; for (const c of off) watched[c] = 0 }
      ca.x = a => E.pos(A[a]);
      ca.startOp = op => { const south = op.code === 'VNM-S', code = south ? 'VNM' : op.code, k = GRID.countries.findIndex(q => q[0] === code); if (k < 0) return; let L = list[k].slice(); if (south) L = L.filter(c => ((c / W) | 0) >= Math.floor((LAT0 - 17) / (720 / W))); if (!L.length) return; const a = own[L[0]], o = Object.assign({ a, k, cells: L, set: new Set(L), power: a < NP }, op); ops.push(o); for (let n = Math.max(1, Math.min(27, Math.round(L.length * 2 / P.opCells))); n > 0; n--) ants.push({ p: 0, op: o, cell: L[Math.floor(R() * L.length)], dir: Math.floor(R() * 4), life: 24 }) };
      ca.tap = (cells, to, at) => { const t = { id: taps.length + 1, to, at, n: 0, by: {}, last: ca.gen, from: ca.gen, seed: 0, ent: ent[at] }; taps.push(t); for (const c of cells) if (lev[c] !== to * 5) { change(c, to * 5, t.id, P.reach); hot[c] = P.hot + 3; rest[c] = P.rest + 4 } t.seed = t.n; if (ants.filter(q => q.p === 6).length < 12) ants.push({ p: 6, id: t.id, cell: at, dir: 0, life: P.yours }); ca.stats.tap++; return t };
      ca.patch = c => { // what a tap on a letter changes: its word, by the case that most of it has, and, when few letters of the word are left to change, its nearest neighbours too
        const L = ca.wordAt(c), to = L.reduce((n, q) => n + side[q], 0) * 2 > L.length || L.length === 1 && side[c] ? 0 : 1, seen = new Set(L); let left = P.least - L.filter(q => side[q] !== to).length;
        for (let k = 0; k < L.length && left > 0; k++) for (let q = 0; q < 4; q++) { const j = nb[L[k] * 4 + q]; if (j >= 0 && !seen.has(j) && ent[j] === ent[c] && left > 0) { seen.add(j); L.push(j); if (side[j] !== to) left-- } } return [L, to] };
      ca.show = v => { ca.labels = v; write() }; // without the letters of the states, the text under them is read again
      ca.generation = generation;
      ca.acts = (r, o) => { let n = 0; for (const k of live) for (const c of list[k]) { let v = 0; // where a rule is at work, 0 to 1, for the flight
          if (r === 1) { let u = 0; for (let q = 0; q < 4; q++) { const j = nb[c * 4 + q]; if (j >= 0) u += (shown(j) - lev[c]) * bond(lev[c]) } v = hot[c] ? 1 : Math.abs(u) / .9 } else if (r === 2) v = Math.abs(heard(c)) / F[2] / 1.6; else if (r === 3) v = lev[c] === 5 ? (turn[c] * F[3] > P.term - 14 ? 1 : .3) : 0;
          else if (r === 4) v = wF[c] / P.deep; else if (r === 5) v = wF[c] ? .3 + .7 * Math.min(1, wS[c] / 40) : track[c] ? .55 : 0; else if (r === 6) v = Math.abs(hab[c] - lev[c]) / 1.6; else if (r === 7) v = (age[c] / 250) ** 1.5;
          else if (r === 8) v = watched[c] ? lev[c] > hab[c] + .3 ? 1 : .3 : 0; else if (r === 9) v = out[c] || fell[c] ? 1 : hot[c] && deep[c] ? .7 : 0; else if (r === 10) v = -fear(c) / F[10] / (P.fear * .3);
          v = v > 1 ? 1 : v < .12 ? 0 : v; o[c] = v; if (v > .5) n++ } return n };
      ca.parts = c => { const o = []; for (let q = 0; q < 4; q++) { const j = nb[c * 4 + q], st = j >= 0 && over[j] >= 0 ? states[over[j]] : null, none = !st && j < 0; o.push({ at: ['above', 'right', 'below', 'left'][q], c: none ? -1 : j, v: reads(c, q), hot: none || st ? 0 : hot[j], border: bd[c * 4 + q], st: st && (st.cell === j ? st.code[0] : st.code[1]), dem: st && st.side, lev: none || st ? 0 : lev[j], held: !none && !st && shown(j) !== lev[j] ? shown(j) : 0 }) } return { nb: o, word: heard(c) - (heard(c) - pull(c) ? lean26[ch[c]] * heard(c) / (pull(c) || 1) : lean26[ch[c]]), letter: pull(c) ? lean26[ch[c]] * heard(c) / pull(c) : 0, state: H0[ent[c]] + gapOf[ent[c]], watch: watched[c] ? -P.watch : 0, usual: usual(c), hab: hab[c], wave: wavePush(c), from: wF[c] ? wP[c] : -1, fear: fear(c), hold: holdOf(c), age: age[c], lev: lev[c], over: out[c] >= P.grace && lev[c] >= hab[c] + P.above && hab[c] < P.dark && o.filter(q => q.c >= 0 && !q.st && q.lev >= hab[c] + P.above).length < P.stand, sum: score(c), rest: rest[c] } }; // the sum of one letter, for the panel
      ca.wordAt = c => { const same = i => i >= 0 && ((i / W) | 0) === ((c / W) | 0) && ent[i] === ent[c], ok = i => same(i) && !sep[i], o = []; if (sep[c]) c = ok(c + 1) ? c + 1 : ok(c - 1) ? c - 1 : c; let a = c, b = c; while (ok(a - 1)) a--; while (ok(b + 1)) b++; for (let i = a; i <= b; i++) o.push(i); return o }; // the word on a cell, as far as it is inside the state
      ca.retext = () => { for (const k of live) for (const o of lines[k]) { o.q = []; o.lo = o.hi = undefined; for (let i = 0; i < o.n; i++) slide(k, o) } }; // new words, same states
      let year = Math.floor(S.t);
      ca.sweep = (S, g) => { if (S.release && !ca.released) { for (let a = NP; a < A.length; a++) { const s = A[a]; if (!s.sov) continue; s.sov = false; s.active = true; s.w = s.g19; for (let l = 0; l < 4; l++) s.L[l] = X(s.x91) } let sw = 0; for (let a = NP; a < A.length; a++) sw += A[a].w; for (let a = NP; a < A.length; a++) A[a].w /= sw || 1; ca.released = 1; layout() }
        for (let p = 0; p < NP; p++) { const want = Math.min(P.most, Math.round(P.ants * A[p].g * (p === 4 ? (S.cnReform ? 1 : 0) : 1) * (p === 3 && S.release ? .4 : 1))), my = ants.filter(t => t.p === p && !t.op); for (let n = my.length; n < want; n++) { const t = { p, cell: -1, dir: 0, life: 0 }; ants.push(t) } for (let n = my.length; n > want; n--) ants.splice(ants.indexOf(my[n - 1]), 1) }
        for (const o of ops) if (!o.power && S.t >= o.until - 1.2 && S.t < o.until) { const s = A[o.a], d = (o.target - E.pos(s)) * Math.min(1, g.dt * 3); for (let l = 0; l < 4; l++) s.L[l] = X(s.L[l] + d) } // an operation's outcome comes in its last year (V-Dem's level the year after)
        ca.due += ca.rate; while (ca.due >= 1) { ca.due--; generation() }
        if (Math.floor(S.t) !== year) { year = Math.floor(S.t); yearly() }
        const m = new Float32Array(A.length), n = new Float32Array(A.length); for (const k of live) { const a = own[list[k][0]]; for (const c of list[k]) { n[a]++; m[a] += lev[c] / 5 } }
        for (let a = 0; a < A.length; a++) { const s = A[a]; if (!s.active && a >= NP || !n[a]) continue; const off = m[a] / n[a] - E.pos(s), d = P.follow * g.dt * Math.sign(off) * Math.max(0, Math.abs(off) - P.slack); if (d) for (let l = 0; l < 4; l++) s.L[l] = X(s.L[l] + d); if (a < NP) continue;
          let w = 0, tk = 0, L = list[live.find(k => own[list[k][0]] === a)]; for (const c of L) tk += track[c]; s.track = tk / L.length; const x = E.pos(s); if (s.side2 === undefined) s.side2 = x >= .5 ? 1 : -1; if (s.side2 < 0 && x > .56 || s.side2 > 0 && x < .44) { s.side2 = -s.side2; ca.flips.push([S.t, a, s.side2]) } } };
      layout(true); for (let i = 0; i < 80; i++) generation(); for (const q in ca.stats) ca.stats[q] = 0; return ca } }
  return { SET, land, texts, make };
})();
if (typeof module !== 'undefined') module.exports = LETTERS;
