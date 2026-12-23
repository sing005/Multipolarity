// Makes the ASCII version's engine and automaton from version 2's, so the two stay the same model.
// It adds counters that the code window shows (they change no outcome), keeps a running total of world output, and lays the automaton's
// source out in lines of about 62 characters, because the page prints the source it is running.
const fs = require('fs'), path = require('path'), prettier = require(process.env.PRETTIER || '/home/claude/dl/npm/node_modules/prettier');
const V2 = path.join(__dirname, '../src/game-v2/'), OUT = path.join(__dirname, '../src/game-ascii/');
const edit = (s, pairs) => { for (const [a, b] of pairs) { if (s.split(a).length !== 2) throw new Error('expected once: ' + a); s = s.replace(a, () => b) } return s };
(async () => {
  let e = fs.readFileSync(V2 + 'engine.js', 'utf8');
  e = edit(e, [['S.rowShare *= Math.exp(rg * dt); tot += S.rowShare;', 'S.rowShare *= Math.exp(rg * dt); tot += S.rowShare; S.world = (S.world || 1) * tot; // world output, 1950 = 1']]);
  fs.writeFileSync(OUT + 'engine.js', e);
  let c = fs.readFileSync(V2 + 'ca.js', 'utf8');
  c = edit(c, [
    ['flips: [], lists, P,', 'flips: [], lists, P, count: { toDem: 0, toAut: 0, pull: 0, cnWatch: 0, usWatch: 0, spread: 0, track: 0, op: 0 },'],
    ['R() < ee * Math.max(0, bw)) next[i] = 1 }', 'R() < ee * Math.max(0, bw)) { next[i] = 1; ca.count.toDem++ } }'],
    ['R() < ee * Math.max(0, -bw) * (1 - Rr)) next[i] = 0 }', 'R() < ee * Math.max(0, -bw) * (1 - Rr)) { next[i] = 0; ca.count.toAut++ } }'],
    ['* (1 - (side ? 0 : A[owner[i]].R))) dem[i] = side }', '* (1 - (side ? 0 : A[owner[i]].R))) { dem[i] = side; ca.count.pull++ } }'],
    ['* S.cnReach * techF()) watched[i] = 1;', '* S.cnReach * techF()) { watched[i] = 1; ca.count.cnWatch++ }'],
    ['R() < P.qTrack) track[i] = 1 }', 'R() < P.qTrack) { track[i] = 1; ca.count.track++ } }'],
    ['* P.usWatch * techF()) watched[i] = 2;', '* P.usWatch * techF()) { watched[i] = 2; ca.count.usWatch++ }'],
    ['* (dem[i] ? .35 : 1)) watched[i] = 3 }', '* (dem[i] ? .35 : 1)) { watched[i] = 3; ca.count.spread++ } }'],
    ['{ dem[i] = want; o.x +=', '{ dem[i] = want; ca.count.op++; o.x +='],
  ]);
  c = c.replace(/ \/\/ ([^\n]*)$/gm, (m, t) => '\n// ' + t); // comments on their own lines, wrapped below
  c = await prettier.format(c, { parser: 'babel', printWidth: 62, singleQuote: true, arrowParens: 'avoid' });
  c = c.split('\n').flatMap(l => { const m = /^(\s*)\/\/ (.*)$/.exec(l); if (!m || l.length <= 64) return [l]; const out = []; let cur = ''; for (const w of m[2].split(' ')) { if ((m[1] + '// ' + cur + ' ' + w).length > 64 && cur) { out.push(cur); cur = w } else cur = cur ? cur + ' ' + w : w } out.push(cur); return out.map(t => m[1] + '// ' + t) }).join('\n');
  fs.writeFileSync(OUT + 'ca.js', c);
  console.log('engine.js', e.length, 'ca.js', c.length, 'lines', c.split('\n').length);
})();
