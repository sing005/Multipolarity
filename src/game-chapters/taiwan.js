/* Taiwan, which earlier versions left out of the model: electoral democracy (V-Dem version 16, v2x_polyarchy: 0.074 in 1950, 0.265 in 1991) and output (e_gdp, set by its ratio to South Korea's in the same data).
   The map takes no position on its status: V-Dem, Ogden's chapter 5 and the map of cities all give it a record of its own. */
const withTaiwan = GRID => { const c = GRID.countries.find(q => q[0] === 'TWN'); if (c[2] === 'none') { c[1] = 'Taiwan'; c[2] = 'small'; GRID.smalls = [...GRID.smalls, ['TWN', 'Taiwan', 6, .074, .001415, 'small', .008774, .265]] } return GRID };
if (typeof module !== 'undefined') module.exports = withTaiwan;
