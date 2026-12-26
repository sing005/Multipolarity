/* The eight parts of The Authoritarian Century. In every part a cell responds to the four cells beside it; from chapter 1 on it also responds to a fifth cell, chosen after the argument of the chapter.
   arg: the argument, shown on the title card. see: what changes on the map. lab: the fifth cell in the panel for one cell. own: the caption for this influence.
   The arguments and page numbers are Ogden's. Turning them into rules for cells is an interpretation, and all numbers are Claude's. */
const CHAPTERS = (() => {
  const LIST = [
    { n: '', t: 'Introduction: Whose International Order?', s: 'Introduction', p: [1, 17], lab: '', arg: 'Democracy and authoritarianism are two ends of a single scale. Countries can move along it in either direction.', see: 'On the map, each cell responds to the cells beside it.', rules: [[1, 'pp.5\u20136, 15'], [2, 'p.6'], [4, 'pp.8, 15'], [6, 'pp.4, 16']] },
    { n: '1', t: 'Controlled Politics', p: [18, 39], lab: 'capital city', arg: 'In China a small group of party leaders makes the decisions. The state decides what may be said in public.', see: 'On the map, cells in authoritarian countries follow their capital city.', rules: [[11], [9, 'pp.19, 25'], [8, 'pp.31\u201332'], [3, 'p.21']],
      own: ['Central control', 'pp.21, 31\u201333', 'Decisions come from the leaders of the party, and the state censors public debate. Cells in authoritarian countries follow their capital. Words connected with democracy are covered.', 'change = (capital \u2212 cell) \u00d7 points missing'] },
    { n: '2', t: 'China\u2019s Worldview', p: [40, 59], lab: 'side nearest Beijing', arg: 'An old Chinese idea of world order puts China at the centre, with other countries ranked below it.', see: 'On the map, all text moves towards Beijing.', rules: [[11], [7, 'p.58'], [5, 'p.48']],
      own: ['All under heaven', 'pp.44\u201348', 'In the idea of tian xia, China is at the centre of the world order. Text moves towards Beijing, and political change spreads outwards from it.', 'change = 3 \u00d7 the neighbour nearest Beijing'] },
    { n: '3', t: 'Economic Ascent', p: [60, 80], lab: 'trading partner', arg: 'Western leaders expected trade to make China more democratic. Ogden argues that other countries are adapting to China instead.', see: 'On the map, countries respond to their trading partners.', rules: [[11], [5, 'p.79'], [4, 'pp.62, 78']],
      own: ['Trade', 'pp.62, 72, 76\u201379', 'Countries move towards the politics of the large economy they trade with. Words travel along the routes between them.', 'change = share of world output \u00d7 (partner \u2212 cell)'] },
    { n: '4', t: 'Competing Institutions', p: [81, 100], lab: 'institution', arg: 'The World Bank and NATO were set up under the leadership of the United States. China now leads institutions of its own, which make no political demands.', see: 'On the map, countries respond to the institutions they belong to.', rules: [[11], [4, 'p.99'], [6, 'p.100']],
      own: ['Membership', 'pp.83\u201385, 91, 95', 'Members of the World Bank (+) and NATO (*) move towards the politics of the United States. Members of institutions led by China (=) stop responding to neighbouring countries.', '+ * change = US \u2212 cell;  = borders closed'] },
    { n: '5', t: 'Asian Behemoth', p: [101, 120], lab: 'opposite coast', arg: 'China wants to be the leading power in East Asia. It claims about 80 per cent of the South China Sea.', see: 'On the map, coasts respond to the coast across the water.', rules: [[11], [5, 'p.119'], [7, 'p.119']],
      own: ['The South China Sea', 'pp.111\u2013113', 'The sea is filled with the words of the countries that claim it. China\u2019s part grows with its economy. The yellow marks are its nine-dash line.', 'change = opposite coast \u2212 cell'] },
    { n: '6', t: 'The Global Stage', p: [121, 142], lab: 'another great power', arg: 'The United States, Russia and India are becoming more like China, above all in their use of surveillance.', see: 'On the map, China, the United States, Russia and India respond to each other.', rules: [[11], [1, 'pp.123\u2013124'], [8, 'pp.132, 138']],
      own: ['Convergence', 'pp.123, 131, 140', 'China, the United States, Russia and India are becoming more alike. Cells lose points when another of the four countries has a lower score.', 'change = technology \u00d7 (lower score \u2212 cell)'] },
    { n: '', t: 'Conclusion: Realities and Eventualities', s: 'Conclusion', p: [143, 161], lab: 'citizens', arg: 'Ogden argues that democracy has to be maintained by citizens who take part in it.', see: 'On the map, democratic cells with too few democratic neighbours lose points. Tap a word to protect it.', rules: [[11], [10, 'pp.156, 161'], [2, 'p.161']],
      own: ['Participation', 'pp.160\u2013161', 'Democracy depends on citizens who take part in it. A democratic cell loses points unless two neighbours score as high or a tap protects it.', 'fewer than 2 such neighbours: score \u2212 1'] }];
  const YEARS = 110 / 8; // how long a chapter is open: the eight fill the century from 1950 to 2060
  /* Chapter 3: the routes. Places from pp.62, 72 and 76-77; the course between them is Claude's. [name, power, condition, [[lon, lat], ...]] */
  const ROUTES = [
    ['Bretton Woods Agreement of 1944', 0, 'us', [[-73, 40], [-50, 45], [-25, 49], [-6, 49], [1, 50.5]]],
    ['Bretton Woods Agreement of 1944', 0, 'us', [[-124, 38], [-150, 44], [180, 44], [155, 40], [142, 36]]],
    ['Bretton Woods Agreement of 1944', 0, 'us', [[-120, 33], [-150, 14], [-175, -10], [170, -24], [153, -32]]],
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
