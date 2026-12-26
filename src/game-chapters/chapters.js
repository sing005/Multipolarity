/* The eight parts of The Authoritarian Century as eight ideas of a neighbour. In every chapter a cell has the four cells beside it; from chapter 1 on it has a fifth neighbour, and the argument of the chapter says which.
   The arguments and page numbers are Ogden's. The step from an argument to a neighbour is an interpretation, and so are all numbers. */
const CHAPTERS = (() => {
  const LIST = [
    { n: '', t: 'Introduction: Whose International Order?', s: 'Introduction', p: [1, 17], nb: 'the place beside', rules: [[1, 'pp.5\u20136, 15'], [2, 'p.6'], [4, 'pp.8, 15'], [6, 'pp.4, 16']] },
    { n: '1', t: 'Controlled Politics', p: [18, 39], nb: 'the capital', rules: [[11], [9, 'pp.19, 25'], [8, 'pp.31\u201332'], [3, 'p.21']],
      own: ['The capital', 'pp.25, 32\u201333', 'Control comes down from the centre. The fewer links a place holds, the more it follows its capital. In China, and where land is watched, words that lean towards democracy are struck out.', 'push = (capital \u2212 place) \u00d7 links lost'] },
    { n: '2', t: 'China\u2019s Worldview', p: [40, 59], nb: 'the side that faces Beijing', rules: [[11], [7, 'p.58'], [5, 'p.48']],
      own: ['All under heaven', 'pp.44\u201348', 'An order with China at its centre. The neighbour on the side of Beijing counts three times and the one on the far side not at all. The text of every land runs towards Beijing.', 'push = 3 \u00d7 near side + 0 \u00d7 far side'] },
    { n: '3', t: 'Economic Ascent', p: [60, 80], nb: 'the other end of a trade route', rules: [[11], [5, 'p.79'], [4, 'pp.62, 78']],
      own: ['Trade routes', 'pp.62, 72, 75\u201379', 'Trade makes distant places neighbours. A state on a route answers to the power at the other end, by that power\u2019s share of world output. Words travel along the routes.', 'push = share of output \u00d7 (far end \u2212 place)'] },
    { n: '4', t: 'Competing Institutions', p: [81, 100], nb: 'a fellow member', rules: [[11], [4, 'p.99'], [6, 'p.100']],
      own: ['Membership', 'pp.83\u201386, 91\u201395', 'Members of the World Bank (+) and NATO (*) are drawn towards the United States. China\u2019s institutions (=) set no such conditions: their members stop answering to places across their borders.', '+ * push = US \u2212 place;  = border closed'] },
    { n: '5', t: 'Asian Behemoth', p: [101, 120], nb: 'the opposite shore', rules: [[11], [5, 'p.119'], [7, 'p.119']],
      own: ['The opposite shore', 'pp.110\u2013114', 'On the coasts of Asia a place answers to the land across the water. The South China Sea is written by the states that claim it, and China writes more of it as its output grows.', 'push = opposite shore \u2212 place'] },
    { n: '6', t: 'The Global Stage', p: [121, 142], nb: 'another great power', rules: [[11], [1, 'pp.123\u2013124'], [8, 'pp.132, 138']],
      own: ['Convergence', 'pp.123\u2013124, 131, 140', 'China, the United States, Russia and India grow alike. A place in one follows a place in another that holds fewer links, and one word appears in all of them at once.', 'push = technology \u00d7 min(0, other power \u2212 place)'] },
    { n: '', t: 'Conclusion: Realities and Eventualities', s: 'Conclusion', p: [143, 161], nb: 'the citizen', rules: [[11], [10, 'p.156'], [2, 'p.161']],
      own: ['The citizen', 'pp.160\u2013161', 'Links that nobody tends fall one by one. A tap on a word tends the land under it, and the care passes on to its neighbours.', 'untended: push < 0;  tended: held'] }];
  const YEARS = 110 / 8; // how long a chapter is open: the eight fill the century from 1950 to 2060
  /* Chapter 3: the routes. Places from pp.62, 72 and 76-77; the course between them is Claude's. [name, power, condition, [[lon, lat], ...]] */
  const ROUTES = [
    ['Bretton Woods', 0, 'us', [[-73, 40], [-50, 45], [-25, 49], [-6, 49], [1, 50.5]]],
    ['Bretton Woods', 0, 'us', [[-124, 38], [-150, 44], [180, 44], [155, 40], [142, 36]]],
    ['Bretton Woods', 0, 'us', [[-120, 33], [-150, 14], [-175, -10], [170, -24], [153, -32]]],
    ['trade between China and the United States', 4, 'reform', [[122.5, 30], [130, 29.5], [142, 30], [165, 34], [-165, 36], [-140, 36], [-122, 34]]],
    ['Maritime Silk Road', 4, 'bri', [[119, 24.5], [114, 17], [110, 9], [105.5, 3], [104, 1], [99, 4.5], [94, 6], [80.5, 5], [65, 9], [52, 13], [44, 12], [41, 16], [37, 22], [33.5, 28], [32.4, 31], [28, 34], [23.5, 37.5]]],
    ['Maritime Silk Road', 4, 'bri', [[23.5, 37.5], [21.5, 42], [19, 47], [14.5, 50], [9, 54]]],
    ['Maritime Silk Road', 4, 'bri', [[80.5, 5], [62, 1], [50, -2], [41, -4.5]]],
    ['Maritime Silk Road', 4, 'bri', [[114, 17], [118.5, 8.5], [122, 3], [127, 0], [133, -8], [142, -10.5], [155, -13], [177, -18]]],
    ['North Belt', 4, 'bri', [[116.4, 40], [100, 43], [87.6, 43.8], [77, 44], [66, 50], [52, 53], [37.6, 55.7], [27.5, 54], [21, 52.2], [13.4, 52.5]]],
    ['Central Belt', 4, 'bri', [[109, 34.3], [95, 40], [76, 39.5], [69.2, 41.3], [59, 37], [51.4, 35.7], [44, 36.5], [35, 36.6]]],
    ['South Belt', 4, 'bri', [[102.7, 25], [102, 18], [100.5, 14], [98, 18], [93, 22], [90.4, 23], [89.5, 20]]]];
  const NOTBRI = ['USA', 'CAN', 'GBR', 'JPN', 'IND', 'AUS', 'PRK', 'BTN', 'TKM', 'TWN']; // pp.76, 102
  /* Chapter 6: the four great powers, and the other states in which it finds leaders of the same kind (p.122) */
  const GREAT = ['CHN', 'USA', 'RUS', 'IND'], ALIKE = ['HUN', 'TUR', 'BRA', 'PHL'];
  const members = (I, k, t) => { const o = new Set(); for (const q of I[k].split(' ')) { const [id, y] = q.split(':'), [a, b] = y.split('-').map(Number); if (t >= a && (!b || t < b)) o.add(id) } return o };
  return { LIST, YEARS, ROUTES, NOTBRI, GREAT, ALIKE, members };
})();
if (typeof module !== 'undefined') module.exports = CHAPTERS;
