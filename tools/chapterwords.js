// Counts the words of The Authoritarian Century (Ogden 2022) in the sentences about each state, chapter by chapter, for the version of the game in chapters.
// The book is not in this repository. Usage: node tools/chapterwords.js path/to/book.txt
// What it writes is an index: single words and how often each occurs in the sentences of a chapter that mention a state, with the first pages for the most frequent. It holds no sentences and no word order.
const fs = require('fs'), B = require('../src/game-book/book.js'), W = require('../src/game-book/words_data.js'), src = fs.readFileSync(__dirname + '/bookwords.js', 'utf8');
const S = B.parse(fs.readFileSync(process.argv[2], 'utf8')), STOP = new Set(/new Set\(`([^`]+)`/.exec(src)[1].split(/\s+/)), PAGES = [[1, 17], [18, 39], [40, 59], [60, 80], [81, 100], [101, 120], [121, 142], [143, 161]];
const words = t => (B.fold(t).toLowerCase().match(/[a-z]{3,}/g) || []).filter(w => !STOP.has(w));
const base = {}; let nb = 0; for (const o of S) for (const w of words(o.t)) { base[w] = (base[w] || 0) + 1; nb++ }
const NAMES = Object.fromEntries([...Object.entries(W.st).map(([id, q]) => [id, q.name]), ['TWN', 'Taiwan']]), out = { sentences: S.length, ch: PAGES.map(([a, b]) => ({ p: [a, b], s: S.filter(o => o.p >= a && o.p <= b).length, st: 0 })), st: {} }, used = new Set();
for (const id in NAMES) { const refer = B.REFER[id] || NAMES[id], ss = B.about(S, refer), own = new Set(refer.replace(/\\u[0-9a-f]{4}/g, '').toLowerCase().split(/[| ]/)), n = [], w = [];
  PAGES.forEach(([a, b], k) => { const q = ss.filter(o => o.p >= a && o.p <= b); n.push(q.length); if (!q.length) { w.push(''); return } out.ch[k].st++; const c = {}, pg = {}; let m = 0; for (const o of q) for (const x of words(o.t)) { c[x] = (c[x] || 0) + 1; m++; (pg[x] = pg[x] || new Set()).add(o.p) }
    const L = Object.keys(c).filter(x => !own.has(x) && c[x] / m > base[x] / nb).sort((x, y) => c[y] - c[x] || (x < y ? -1 : 1)).slice(0, id === 'CHN' ? 260 : 120); for (const x of L) used.add(x); w.push(L.map((x, i) => i < 14 ? `${x}:${c[x]}:${[...pg[x]].slice(0, 4).join('.')}` : c[x] > 1 ? `${x}:${c[x]}` : x).join(' ')) });
  out.st[id] = { name: NAMES[id], n: ss.length, c: n, w } }
const LE = B.leanings(S); out.lean = [...used].sort().map(w => [w, Math.round((LE.word[w] || 0) * 10)]).filter(q => q[1]).map(q => q.join(':')).join(' ');
out.letter = Object.fromEntries(Object.entries(LE.letter).sort().map(([l, v]) => [l, Math.round(v * 10) / 10]));
fs.writeFileSync(__dirname + '/../src/game-chapters/words_data.js', '/* Index of words in the chapters of Ogden, The Authoritarian Century (Bristol University Press, 2022), main text: word:count:first pages (1 when no count is given). Built by tools/chapterwords.js. */\nconst BOOKWORDS = ' + JSON.stringify(out) + ';\nif (typeof module !== "undefined") module.exports = BOOKWORDS;\n');
console.log(out.ch.map((c, k) => k + ': ' + c.s + ' sentences, ' + c.st + ' states').join('\n')); console.log('bytes', fs.statSync(__dirname + '/../src/game-chapters/words_data.js').size);
for (const k of [0, 1, 2, 3, 4, 5, 6, 7]) console.log(k, 'CHN', out.st.CHN.w[k].split(' ').slice(0, 16).map(q => q.split(':')[0]).join(' ')); console.log('TWN 5', out.st.TWN && out.st.TWN.w[5].slice(0, 200)); const first = Object.values(out.st).filter(s => s.n).length; console.log('states mentioned', first, 'of', Object.keys(out.st).length)
