/* The poles. ICE: sea ice in September, how much from the satellite record of each year, where from one day of the record (ice_data.js, tools/ice.py).
   Before 1979 there is no satellite record: the mean of 1979-1988 is used. After the last year the Arctic follows its own trend and the Antarctic stays at the mean of its last ten years.
   ANTARCTICA has no state. Its land is written with the names of the states that claim it, in the colours of their flags; when the Antarctic Treaty comes into force (23 June 1961) the claims are frozen (Article IV) and the letters take the colour of ice.
   ROAD: Ogden's Ice Silk Road (p.77), along the Siberian coast. It can be read only where the sea is open.
   EVENTS are shown where they happened. They are not in the book (except the last) and do not move the arithmetic. */
const POLES = (() => {
  const A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+-', at = {}; [...A64].forEach((q, i) => at[q] = i);
  const LAT0 = 89.125, DEG = 360 / 384, ROW = 2 * DEG, latOf = y => LAT0 - (y + .5) * ROW, lonOf = x => -180 + (x + .5) * DEG, colOf = lon => ((lon + 180) / DEG % 384 + 384) % 384, rowOf = lat => (LAT0 - lat) / ROW;
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  function extent(o, t, south) { const Y0 = 1979, n = o.e.length, i = t - Y0 - .7; if (i <= 0) return mean(o.e.slice(0, 10)); if (i < n - 1) { const a = Math.floor(i), f = i - a; return o.e[a] * (1 - f) + o.e[a + 1] * f }
    if (south) return mean(o.e.slice(-10)); let sx = 0, sy = 0, xx = 0, xy = 0; o.e.forEach((e, k) => { sx += k; sy += e; xx += k * k; xy += k * e }); const b = (n * xy - sx * sy) / (n * xx - sx * sx), m = mean(o.e.slice(-10)); return Math.max(0, m + b * (i - (n - 5.5))) }
  function ice(I, W, H, isWater) { const thr = new Uint8Array(W * H).fill(255); for (const o of [I.north, I.south]) { const s = o.s.replace(/(.)~(\d+);/g, (m, c, n) => c.repeat(+n)); for (let k = 0; k < o.n; k++) for (let x = 0; x < W; x++) { const c = (o.y0 + k) * W + x, q = at[s[k * 192 + (x >> 1)]]; if (q < 63 && isWater(c)) thr[c] = q } }
    let ln = 0, ls = 0; return { thr, year: t => { ln = extent(I.north, t) / I.north.top * 62; ls = extent(I.south, t, 1) / I.south.top * 62 }, depth: c => thr[c] === 255 ? -1 : (c < W * H / 2 ? ln : ls) - thr[c], extents: t => [extent(I.north, t), extent(I.south, t, 1)] } }
  /* limits of the claims in degrees of longitude ("Territories claimed by sovereign states in the Antarctic", Polar Record, 1960, p.163) */
  const CLAIMS = [['NZL', 'new zealand', 160, 210], ['AUS', 'australia', 45, 136], ['AUS', 'australia', 142, 160], ['FRA', 'france', 136, 142], ['NOR', 'norway', -20, 45], ['GBR', 'united kingdom', -80, -20], ['ARG', 'argentina', -74, -25], ['CHL', 'chile', -90, -53]];
  const claims = lon => CLAIMS.filter(q => [lon, lon + 360].some(l => l >= q[2] && l < q[3])), LAW = 1961.47;
  const WAY = [[4, 58], [5, 62], [12, 67], [20, 71.6], [30, 72.4], [45, 71.8], [57, 71.2], [66, 73], [80, 75.6], [95, 77.4], [104, 78.4], [115, 77], [127, 75], [140, 74.4], [155, 72.4], [170, 70.6], [180, 69.8], [187, 67.8], [191, 65.6]];
  const road = []; for (let x = Math.ceil(colOf(4)); x <= (191 + 180) / DEG; x++) { const lon = lonOf(x), i = WAY.findIndex((q, k) => k && lon <= q[0]); if (i < 1) continue; const [a, b] = [WAY[i - 1], WAY[i]], lat = a[1] + (b[1] - a[1]) * (lon - a[0]) / (b[0] - a[0]); road.push(Math.floor(rowOf(lat)) * 384 + x % 384) }
  /* drifting stations: the Soviet ones cross from the Siberian side to the Greenland Sea in about three years; T-3 goes round north of Alaska (Althoff 2007) */
  const STATIONS = [{ s: 'NP', id: ['SOV', 'RUS'], on: [[1950.3, 1951.3], [1954.3, 1991.5], [2003.3, 2013]], path: t => { const f = t / 3 % 1, x = 34 - 46 * f; return x > 0 ? [175 + 6 * Math.sin(t), 90 - x * .42] : [-6, 90 + x * .8] } }, { s: 'T3', id: ['USA', 'USA'], on: [[1952.2, 1954.4], [1957.3, 1974.8]], path: t => { const a = -t * 1.2; return [-142 + 24 * Math.cos(a), 79 + 4 * Math.sin(a)] } }];
  const EVENTS = [
    [1950.3, 180, 77, 'North Pole-2: a secret Soviet station on the ice', 'The Soviet Union sets up a secret station on the drifting ice, North Pole-2 (Althoff 2007)'],
    [1952.2, -165, 84, 'T-3: US Air Force on an ice island', 'The US Air Force occupies an ice island near the North Pole, T-3 (Althoff 2007)'],
    [1957.6, -105, 69, 'DEW Line completed', 'The DEW Line, radar stations across the North American Arctic that watch for Soviet bombers, is completed (Farish and Lackenbauer 2017)'],
    [1958.6, 0, 89, 'Nautilus under the North Pole', 'The US submarine Nautilus crosses the Arctic Ocean under the ice (Leary 1999)'],
    [1959.92, 173, -78, 'Antarctic Treaty signed', 'The Antarctic Treaty is signed by twelve states, the United States and the Soviet Union among them (UN Treaty Series 402)'],
    [1960.5, -61, 77, 'Project Iceworm', 'Project Iceworm: a US Army plan for missiles under the ice of Greenland (Petersen 2008)'],
    [LAW, 173, -78, 'claims to Antarctica frozen', 'The Antarctic Treaty comes into force: no claim to Antarctica can be made or enlarged (Article IV)'],
    [1962.4, -140, 83, 'Project Coldfeet', 'Project Coldfeet: two US officers parachute onto an abandoned Soviet ice station (Leary and LeSchack 1996)'],
    [1987.75, 33, 69, 'Murmansk Initiative', 'Gorbachev proposes disarmament and cooperation in the Arctic, in a speech at Murmansk (\u00c5tland 2008)'],
    [2007.6, 60, 89, 'Russian flag on the seabed', 'A Russian expedition plants a flag on the seabed at the North Pole (Hansen-Magnusson 2019)'],
    [2018.1, 110, 78, 'Ice Silk Road', 'China\u2019s Arctic policy adds an Ice Silk Road to the Belt and Road (Ogden p.77; Lim 2018)', 'bri']].map(([t, lon, lat, short, text, need]) => ({ t, x: Math.floor(colOf(lon)), y: Math.max(0, Math.min(94, Math.floor(rowOf(lat)))), short, text, need }));
  /* a view on a pole: 173 degrees east is below on the north side and above on the south side, as on the map */
  const discCell = (north, dx, dy, k) => { const r = Math.hypot(dx / 2, dy) * k, lon = 173 + Math.atan2(dx / 2, north ? dy : -dy) * 180 / Math.PI, lat = north ? 90 - r : r - 90; return Math.max(0, Math.min(94, Math.floor(rowOf(lat)))) * 384 + Math.floor(colOf(lon)) % 384 };
  const discPos = (north, x, y, k) => { const r = (north ? 90 - latOf(y) : 90 + latOf(y)) / k, a = (lonOf(x) - 173) * Math.PI / 180; return [Math.sin(a) * r * 2, (north ? 1 : -1) * Math.cos(a) * r] };
  return { ice, claims, LAW, road, STATIONS, EVENTS, discCell, discPos, latOf, lonOf, colOf, rowOf } })();
if (typeof module !== 'undefined') module.exports = POLES;
