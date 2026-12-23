/* Reads the text of the book and finds the sentences about each state. The build tool uses it to count words; the page uses it when a reader loads their own copy. */
const BOOK = (() => {
  // states: [code, words that refer to it]. Codes as in V-Dem and the map.
  const REFER = {
    USA: "US|USA|United States|America|American|Americans|Washington", CHN: "China|Chinese|Beijing|CCP|PRC|Xi", IND: "India|Indian|Indians|New Delhi|Delhi|BJP|Modi", JPN: "Japan|Japanese|Tokyo", RUS: "Russia|Russian|Russians|Moscow|Putin|Kremlin", SOV: "Soviet|USSR|Soviets",
    GBR: "UK|Britain|British|United Kingdom|Brexit|London", DEU: "Germany|German|Germans|Nazi", FRA: "France|French", ITA: "Italy|Italian|Mussolini", EU: "EU|European Union|Europe|European",
    TWN: "Taiwan|Taiwanese|Taipei", HKG: "Hong Kong", KOR: "South Korea|South Korean|Seoul", PRK: "North Korea|North Korean|Pyongyang", ZAF: "South Africa|South African", SAU: "Saudi Arabia|Saudi", ARE: "United Arab Emirates|UAE|Emirati", NZL: "New Zealand",
    TUR: "Turkey|Turkish|Erdogan|Erdo\\u011fan", CZE: "Czech Republic|Czech|Czechoslovakia|Czechia", COD: "Democratic Republic of Congo|Democratic Republic of the Congo|DRC", BIH: "Bosnia", MKD: "Macedonia", MMR: "Myanmar|Burma|Burmese", CIV: "Ivory Coast|C\\u00f4te d.Ivoire", SWZ: "Eswatini|Swaziland", TLS: "Timor-Leste|East Timor", LAO: "Laos|Laotian", VNM: "Vietnam|Vietnamese", PHL: "Philippines|Philippine|Filipino|Duterte", NLD: "Netherlands|Dutch", CHE: "Switzerland|Swiss", ESP: "Spain|Spanish", PRT: "Portugal|Portuguese", POL: "Poland|Polish", GRC: "Greece|Greek", SWE: "Sweden|Swedish", DNK: "Denmark|Danish", FIN: "Finland|Finnish", HUN: "Hungary|Hungarian|Orb\\u00e1n", IRN: "Iran|Iranian|Tehran", IRQ: "Iraq|Iraqi", AFG: "Afghanistan|Afghan", PAK: "Pakistan|Pakistani", BGD: "Bangladesh|Bangladeshi", LKA: "Sri Lanka|Sri Lankan", NPL: "Nepal|Nepalese", MDV: "Maldives", ISR: "Israel|Israeli", EGY: "Egypt|Egyptian", UKR: "Ukraine|Ukrainian|Crimea", KAZ: "Kazakhstan", BRA: "Brazil|Brazilian|Bolsonaro", VEN: "Venezuela|Venezuelan", CUB: "Cuba|Cuban", MEX: "Mexico|Mexican", CAN: "Canada|Canadian", AUS: "Australia|Australian", IDN: "Indonesia|Indonesian", MYS: "Malaysia|Malaysian", SGP: "Singapore", THA: "Thailand|Thai", KHM: "Cambodia|Cambodian", MNG: "Mongolia|Mongolian", GEO: "Georgia", LBY: "Libya|Libyan", SDN: "Sudan|Sudanese", SYR: "Syria|Syrian", NGA: "Nigeria|Nigerian", KEN: "Kenya|Kenyan", ETH: "Ethiopia|Ethiopian", ZWE: "Zimbabwe", AGO: "Angola|Angolan", GRL: "Greenland" };
  function parse(raw) {
    let s = raw.replace(/\r/g, '').replace(/\f/g, '\n\n'); const a = s.search(/\nIntroduction: *\n/), z = s.search(/\nNotes[ \t]*\n[\s\S]{0,600}?\nIntroduction[ \t]*\n/); s = s.slice(a < 0 ? 0 : a, z < 0 ? s.length : z);
    const pages = []; let p = 1, at = 0; const re = /\n\n(?:[A-Z][A-Z ,:\u2019'\-\u2013]+\n(\d{1,3})\n|(\d{1,3})\n(?:\d\n[^\n]+\n|Conclusion: *\n[^\n]+\n))/g; let m, parts = []; // running heads, and the first pages of chapters
    s = s.replace(/^\s*Introduction: *\n[^\n]+\n/, '');
    while ((m = re.exec(s))) { parts.push([p, s.slice(at, m.index)]); p = +(m[1] || m[2]); at = m.index + m[0].length } parts.push([p, s.slice(at)]);
    let all = ''; const starts = []; for (const [n, t] of parts) { starts.push([all.length, n]); all += t.trim() + ' \n' }
    const seen = new Set(all.replace(/[\u00ad\x02]\s*|-\s*\n\s*/g, ' ').toLowerCase().match(/[a-z]+(?:-[a-z]+)*/g)); // words as printed whole somewhere in the book
    all = all.replace(/([A-Za-z]+)(?:[\u00ad\x02]\s*|-\s*\n\s*)([A-Za-z]+)/g, (q, x, y) => { const a = x.toLowerCase(), b = y.toLowerCase(), hyphen = q.includes('\x02') || seen.has(a + '-' + b) || /^[A-Z]/.test(y) || (!seen.has(a + b) && a.length > 2 && b.length > 2 && seen.has(a) && seen.has(b)), w = x + (hyphen ? '-' : '') + y; return w + ' '.repeat(Math.max(0, q.length - w.length)) }); // words broken over two lines: rejoined, with the hyphen kept in compounds (length kept, so page positions hold)
    const pageOf = i => { let lo = 0, hi = starts.length - 1; while (lo < hi) { const c = (lo + hi + 1) >> 1; if (starts[c][0] <= i) lo = c; else hi = c - 1 } return starts[lo][1] };
    const out = []; const sr = /[^.!?]+(?:[.!?](?!\s*[\u2019'\u201d)]*\d*\s+[A-Z\u2018\u201c(]|\s*$)[^.!?]*)*[.!?]+[\u2019'\u201d)]*\d*/g; let q;
    while ((q = sr.exec(all))) { let t = q[0].replace(/\s+/g, ' ').trim(); t = t.replace(/(\d{4})\.(\d{1,3})$/, '$1.').replace(/([A-Za-z\u2019\u201d)%][.,;:]?[\u2019\u201d]?)(\d{1,3})(?=[\s.,;:)]|$)/g, '$1'); if (t.split(' ').length < 4) continue; out.push({ t, p: pageOf(q.index + (q[0].length - q[0].trimStart().length)) }) }
    return out }
  const rx = w => new RegExp('(?<![A-Za-z])(?:' + w + ')(?![A-Za-z])');
  const about = (sents, words) => { const r = rx(words); return sents.filter(o => r.test(o.t)) };
  const fold = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, '-').replace(/\u2026/g, '...').replace(/[^\x20-\x7e]/g, '');
  /* Leanings, in nearest neighbours: how far a word or a letter leans to democracy (+, lower case) or autocracy (-, capitals).
     Words: log odds of being in a sentence with "democra..." against one with "authoritarian..." or "autocra...", shrunk for rare words.
     Letters: how seldom the letter is a capital in the book. Both are scaled to a standard deviation of 1 over the running text and cut at 2.5. */
  function leanings(sents) {
    const tok = t => fold(t).match(/[A-Za-z]{3,}/g) || [], D = {}, A = {}, n = {}; let nd = 0, na = 0;
    for (const o of sents) { const d = /democra/i.test(o.t), a = /authoritarian|autocra/i.test(o.t); for (const w0 of tok(o.t)) { const w = w0.toLowerCase(); n[w] = (n[w] || 0) + 1; if (d && !a) { D[w] = (D[w] || 0) + 1; nd++ } if (a && !d) { A[w] = (A[w] || 0) + 1; na++ } } }
    const word = {}, k = 4, pd = nd / (nd + na); let m = 0, v = 0, c = 0;
    for (const w in n) word[w] = Math.log(((D[w] || 0) + k * pd) / (nd + k)) - Math.log(((A[w] || 0) + k * (1 - pd)) / (na + k));
    for (const w in n) { m += word[w] * n[w]; c += n[w] } m /= c; for (const w in n) v += (word[w] - m) ** 2 * n[w]; const sd = Math.sqrt(v / c); for (const w in n) word[w] = Math.max(-2.5, Math.min(2.5, (word[w] - m) / sd));
    const up = {}, all = {}; for (const o of sents) for (const q of fold(o.t)) if (/[A-Za-z]/.test(q)) { const l = q.toLowerCase(); all[l] = (all[l] || 0) + 1; if (q !== l) up[l] = (up[l] || 0) + 1 }
    const letter = {}; m = v = c = 0; for (const l in all) { letter[l] = -Math.log(((up[l] || 0) + 1) / (all[l] + 2)); m += letter[l] * all[l]; c += all[l] } m /= c; for (const l in all) v += (letter[l] - m) ** 2 * all[l]; const s2 = Math.sqrt(v / c); for (const l in all) letter[l] = Math.max(-2.5, Math.min(2.5, (letter[l] - m) / s2));
    return { word, letter, capital: Object.fromEntries(Object.keys(all).sort().map(l => [l, (up[l] || 0) / all[l]])) } }
  return { REFER, leanings, parse, about, rx, fold };
})();
if (typeof module !== 'undefined') module.exports = BOOK;
