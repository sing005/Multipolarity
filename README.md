# Multipolarity

Simon Ingram, with Claude. December 2026.

Works after Chris Ogden, *The Authoritarian Century: China's Rise and the Demise of the Liberal International Order* (Bristol University Press, 2022). Each piece runs one engine. The engine starts from the world in 1950 as V-Dem records it. History arrives as dated events from the book, and each event acts on the running system. What an event does depends on the state of the world when it arrives, so changing, moving or removing an event gives a different future. After 2026 the rules run alone.

## The pieces

All six are single self-contained HTML files in `play/`. They need no network connection and run in Chromium kiosk mode on a Raspberry Pi.

| File | Version | What it is |
|---|---|---|
| `play/game-v2.html` | game version 2 | The game with three changes to the ants: US covert operations from O'Rourke's dataset, surveillance installed by US ants as well as Chinese ones, and Belt and Road track that raises dependence on China. US operations sit on a second timeline and can be switched off one by one. The map fills the screen (on short, wide screens the year and the timelines lie over the Arctic and the Southern Ocean so the map can use the full height) and the news runs along the bottom as a ticker; history slows while news from the book is waiting, and older news of states is dropped so the ticker keeps up. Scroll down for the notes. Add `#kiosk` to hide the notes, the full-screen button and the hint to turn a phone sideways. |
| `play/game-book.html` | Ogden's words | Every letter is a cell. The land of each state is written in the words that Ogden uses about it, and each letter takes its state from its four nearest neighbours: dark letters are autocratic, bright ones democratic. The text of each state has the colours of its flag and is all in lower case. The words lean in the rule according to how the book uses them, and Langton's ants of six powers walk on the letters and switch them. The two letters of each larger state travel through its land over the text and are reflected at its border. Tap a word to change it, pause, or step one generation at a time. A reader can open their own copy of the book to run its sentences. Buttons on the map switch the labels of the states and an ocean of blue ASCII hatching on black. Add `#kiosk` to hide the notes and buttons, `#ocean` for the blue ocean and `#nolabels` for no labels; they can be joined, as in `#kiosk-ocean-nolabels`. |
| `play/game-ascii.html` | ASCII version | Version 2 of the game drawn in text characters. Democratic land is drawn with curved characters, autocratic land with straight ones and watched land with digits. Brightness is economic output, spread over each state's land by city population. A code window prints the automaton's own source and counts how often each rule has changed a cell. The notes have a button that copies the whole map as plain ASCII text, 256 characters by 50 lines. Add `#kiosk` to hide the notes and the full-screen button. |
| `play/game.html` | v7, game version 1 | Retro pixel game. A world map run as a cellular automaton (von Neumann neighbourhood, Life-style counts), with Langton's ants for six powers. Tap the map to flip cells; tap a coming event on the timeline to change it. Each level replays history with one event altered, and a high-score table records the outcomes. Add `#kiosk` to the URL to hide the notes. |
| `play/ship.html` | v6 | The Ship of Theseus, after Exekias's Dionysus cup. Planks are states, the sail is cut by economic output, the vine is longevity, dolphins are states that changed, and the rim is a timeline with events you can tap. Add `#kiosk` to hide the tap hint. |
| `play/workbench.html` | v5 | Plain test page for the engine: many runs against the V-Dem record, with every event switchable. |

The pixel world of v4 is not in this repository.

## How the system works

Ogden's five themes (pp.15–16) are the update rules.

- **Continuum.** Each state has five links taken from Ogden's list of authoritarian deficiencies (pp.5–7): pluralism, rule of law, civil society, elections, and freedom from control. A state counts as democratic only if every link holds (Schedler's chain, as Ogden applies it, pp.7, 124).
- **Facilitation.** The order is the output-weighted average position of all states (pp.7–8). The same sum on V-Dem data gives the record line: 0.45 in 1950, 0.68 in 2000 and 0.54 in 2019.
- **Assimilation.** States move towards the powers they depend on (pp.72–79, 122–123, 147). During the Cold War the US pull is discounted, because the US backed friendly regimes of any type (pp.13, 38, 105). China takes economic practice from others but not political practice (pp.72–73, 145, 152–153).
- **Normalisation.** States are pulled towards the side that holds most of the world's output. This is my reading of Ogden's "reference point" (p.16).
- **Longevity.** That pull grows the longer one side holds the order (p.16).

The engine has further mechanisms, each with page references in the code: the demonstration effect and a stock of hypocrisy, threat activation (p.156, via Taub 2016 and Stenner 2005), the spread of surveillance and its chilling effect, the political conditions on Chinese lending, China's internal stability, strongmen, and threshold episodes (Granovetter 1978; Kuran 1991).

In the game (`src/engine2.js` and `src/ca.js`) the smaller states are run by the cellular automaton in place of these averaged rules. A cell changes when three of its four neighbours differ from it, and the number needed falls to two, or one, when the world leans that way. The powers' own territories follow the engine and the dated events.

## Evidence and settings

- **From sources:** the 1950 starting positions and the record lines, from V-Dem v16; every mechanism and event, with Ogden page numbers in `src/engine.js`; the two events after the book (Russia's invasion of Ukraine, Trump's return), which are matters of record. The game adds one card that is not from Ogden: the third wave of democratisation, 1974–1990 (Huntington 1991, and the V-Dem record).
- **My settings:** every rate, size, threshold and hazard; each power's reach into each region; growth after 2019; and the 50/50 split between tightening and collapse in a Communist Party crisis. These were fitted so that replays follow the V-Dem record loosely.
- **How close the replays are:**
  - The engine's order runs about 0.04 low between 1990 and 2005.
  - The game follows V-Dem's average of states: 0.22 in 1950, 0.48 in 2000, 0.48 in 2025.
  - The game's output-weighted order runs 0.04 to 0.06 below V-Dem's between 1990 and 2019.
- **Left out, because the book gives no basis:** what follows a war over Taiwan or the South China Sea, and what kind of regime follows a collapse of Communist Party rule.

## Game version 2

Version 2 (`src/game-v2/`) keeps every setting of version 1 and changes three things about the ants.

- **US covert operations.** In version 1 a US ant during the Cold War flipped cells either way at random. In version 2 the US interventions come from Lindsey O'Rourke's dataset in *Covert Regime Change: America's Secret Cold War* (Cornell University Press, 2018), which Ogden cites. The game has the 25 operations she codes as successful, from 1947 to 1989, as Alexander Downes lists them in the supplementary materials to *Catastrophic Success* (Table 1.1A, from O'Rourke 2018, pp.103, 109, 117). Each operation is a card on a second timeline. It sends US ants to its target for the years it ran, and in its last year they move the target's cells towards the V-Dem level for the year after it ended. Operations in France, Italy and Japan show ants but change no cells, because those countries are part of the powers. The 39 operations she codes as failures and the 6 overt ones are not included: her full case list is in replication files on Google Drive that could not be opened from the working session. Ordinary US ants pull cells towards democracy, at a fifth of the strength during the Cold War, which is the engine's own Cold War discount (Ogden pp.13, 38, 105).
- **Surveillance by US ants.** Chinese and US ants both install surveillance once the technology exists. US ants do it at 32/63 of China's rate: Feldstein (2019), the source Ogden cites on pp.135 and 140, found AI surveillance supplied by US firms in 32 countries and by Chinese firms in 63.
- **Belt and Road track.** From the Belt and Road card (2013) Chinese ants lay track on cells they cross. A state's dependence on China rises with its share of track (Ogden pp.75–79), so more Chinese ants go there and the conditions on Chinese lending (p.77) weigh more on it.

In three test runs the replay follows V-Dem's average of states (0.26, 0.42 and 0.52 in 1960, 1990 and 2019, against 0.27, 0.40 and 0.52). The output-weighted order runs 0.06 to 0.08 below V-Dem's from 1990 to 2019. The operations change the world average by about 0.01 but move their targets close to the record: Chile falls from 0.45 in 1972 to 0.09 in 1975 and rises to 0.70 by 1991, and V-Dem records 0.07 for 1974 and 0.72 for 1990. Switching the Belt and Road off makes no difference to the world average that three runs can separate from chance. To check, run `cd tests && node game-v2-test.js`.

The settings new in version 2 are mine: the chance that an operation ant moves a cell (0.5), one operation ant for every 25 cells of the target, the chance that a Chinese ant lays track (0.1), and how far track raises dependence (6).

## ASCII version

`src/game-ascii/` uses version 2's engine and automaton. `tools/ascii_rules.js` makes its `engine.js` and `ca.js` from version 2's files. It adds counters for the code window and a running total of world output, and it lays the automaton's source out in short lines, because the page prints the source it runs. `tests/ascii-same.js` checks that both versions give the same results from the same seed.

- **Land.** Natural Earth 1:50m, sampled at 2 x 3 zones for each character. The page measures the ink of each character in the same six zones and picks the character whose shape fits the light best.
- **Brightness.** Each state's share of world output comes from the engine and is multiplied by total world output (1950 = 1). It is spread over the state's zones by the population of the GeoNames cities in them, on a logarithmic scale. The engine's world output grows 14.3 times by 2020, and V-Dem's `e_gdp` sums to 13.2 times by 2019.
- **City populations are present-day** and are used for every year, because GeoNames holds no history.
- **Settings of mine:** the ends of the brightness scale, and the 5 per cent of each state's output given evenly to all its land so that land without cities stays visible.
- **The powers.** The automaton holds surveillance for the smaller states only. For the six powers, the share of land drawn in digits is the engine's level of control for that power multiplied by how far the technology has spread.

## Ogden's words

`src/game-book/`. The map is a grid of 384 x 75 cells with a letter on each (`map_data.js`, built by `tools/finemap.js`), and the level of a cell, from no link to five, is shown by the brightness of its letter. The letters of a word take the colours of its state's flag, mixed letter by letter with at least two colours in a word (`flags_data.js`, built by `tools/flags.py` from flag-icons 7.9.0, MIT; present-day flags, and Soviet red and gold until 1991). Economic output, which used to be shown by brightness, is now shown by bold letters. (Until commit c7e838b the state was shown by capitals, and until 4e6dbe8 by pale and pink.) This version has its own automaton (`letters.js`) and its results differ from version 2.

- **The rules.** Every place on land is a cell with a fixed position, the spaces between words (written as full stops) included; the text moves over the cells. A cell holds from none to five links of Ogden's list on p.6 (pluralism, rule of law, a civil society, elections, freedom from control). All cells at once, only the four nearest cells, no chance in the rules. Each rule comes from an argument in the book; the step from the argument to the cell, and the numbers, are Claude's (`SET` in `letters.js`).
  1. Continuum (pp.5-6, 15): a cell moves one link at a time; each neighbour draws it towards the neighbour's own level.
  2. Pluralism (pp.6, 31): the fewer links, the more closely a cell follows its neighbours and the less it hears the words on it.
  3. Alternation (pp.6, 21): where all five links hold, and only there, a cell takes the next colour of the flag from a neighbour that has it, at most once in 36 generations (a cyclic cellular automaton: Fisch 1990, Physica D 45, 19-25).
  4. Facilitation (pp.8, 15): the letters of each great power send out waves, more often and farther the larger its share of world output, that draw cells towards the power's own level. People carry them (pp.25, 41): a cell passes a wave on after it has stood next to it for a time that depends on how many people live around it (GeoNames), how far its politics are from the power's, and the word on it. So the waves follow the settled land and have no regular shape (an excitable medium: Greenberg and Hastings 1978, SIAM J. Appl. Math. 34, 515-523).
  5. Assimilation (pp.15, 79, 140): a wave weakens with every cell and at every border; on Belt and Road track the Chinese wave does not.
  6. Normalisation (pp.4, 16): a cell keeps a slow average of what its neighbours show and is drawn back to it.
  7. Longevity (p.16): the longer a cell has stood unchanged, the more it takes to change it, above all with few links; a change halves the age of the neighbours.
  8. Self-censorship (pp.31, 125, 132-138): a watched cell that stands higher than is usual there shows its neighbours what is usual.
  9. Dissent and its suppression (pp.19, 25): a change spreads to neighbours two links or more behind it, after a time that is short in cities and long in empty land; in land used to few links, a cell that has stood out for 14 generations falls to none unless three neighbours stand as high.
  10. Threat (pp.3, 156): while the threat lasts, disagreement among the neighbours counts against democracy.

  Not in a strict cellular automaton: the leaning of a state is the same for all its cells and follows the history; the words come from the book; ants and taps change cells from outside. The rule until commit e4ae2b2 had two states for each cell and one sum.
- **How the land behaves** (`tests/letters-pattern-test.js`, `letters-kinds-test.js`, `letters-cause-test.js`; each takes the path of another `letters.js` to compare, except the last). Share of the rule's changes that the words decide: 70 per cent in democratic land, 43 in hybrid, 25 in autocratic (13, 11 and 12 under the old rule); the neighbours, 42 to 46 per cent (86 and 87). Cells unchanged for three years: 44, 35 and 80 per cent (78, 40 and 74). Put down by rule 9, per 10,000 cells and generation: 1, 34 and 10. The waves decide 4 per cent of all changes, and half of those they pass over. How much states differ in the amount of movement: standard deviation over mean 1.01 (0.88).
- **Leanings from the book.** `leanings()` in `book.js`. Words: log odds of being in a sentence with "democra..." (172 sentences) against one with "authoritarian..." or "autocra..." (234). Letters: how seldom the letter is a capital in the book. Both are scaled to a standard deviation of 1, then weighted 1 and 0.5.
- **Ants.** Langton's rule: right on a cell with three links or more, left on one with fewer, turn its level round (0 to 5, 1 to 4, 2 to 3), move on. Chinese and US ants also leave surveillance behind, and Chinese ants lay track, at the rates of version 2. There are 2.25 times as many ants as in version 2, for a map with about that many times more letters. Watched land spreads to nearest neighbours once a year.
- **The names of the states.** Capitals in the cells of the same grid, on the black ground of the map, in the colours of the flag of their state. The Labels button goes through four versions: the full name (two letters where the name does not fit in the land), two letters in flag colours, two white letters, none. (Until commit 7ec0605: two letters on a block of the complementary colour of the flag, which was cyan for every red flag.) They move at 0.9 letter widths a generation in a straight line, in any direction, and overwrite the text they are on. At the border they are reflected about its normal, which is estimated from the cells around that point (a cell counts as twice as high as it is wide), so the angle of reflection equals the angle of incidence. In tight corners, about one time in sixteen, they are reflected by the side of a cell instead. Neighbours read them in place of the text, as a cell that stands where the state stands and counts three times. The text under them is held until they have moved on, and ants turn on them but cannot switch them. States with fewer than twelve places for two letters have none: 70 states have letters before 1991 and 75 after. The four powers of Europe have their own (DE, FR, GB, IT). Test: `tests/letters-state-test.js`.
- **The view.** The map is centred on Aotearoa New Zealand (173 degrees east), and its edges meet in the Atlantic at 25 degrees west. A screen wider than the world would show its edges twice; land that is already on the map is covered with water there (`rim`). The buttons - and + change the size by 25 per cent of the first size at a time and repeat when held (keys - and +). "Full screen" uses the browser's own full screen where there is one. Where there is none, as on an iPhone, the map takes the whole page, and the line at the foot goes after five seconds and comes back at a touch (Esc or "Exit" to leave). In low, wide layouts the year and the order stand on one line with the running text; the level and the number of democratic states run in that text every five years. Before commit f6b02c0 the map was centred on 0 degrees and these figures had a block of their own.
- **The flight.** The camera goes from rule to rule, and the caption gives the rule's title, pages, sentence, formula and what it is doing at that moment. Each rule has a weight in the automaton (`F` in `letters.js`). During the flight the rule shown runs at 2.5 and the other nine at 0.15, eased over some generations; without the flight all run at 1. The camera rises for two seconds while the rule begins to act, goes to the part of the map where it acts on most cells, and stays nine seconds. Cells the rule is acting on stay lit and other land is dimmed (`ca.acts`). A rule with nothing to act on in that year is passed over. The path between two views is the smooth zoom and pan of van Wijk and Nuij (2003, IEEE Symposium on Information Visualization, doi 10.1109/INFVIS.2003.1249004). Over three runs from 1960 to 2019 the gap to V-Dem is 0.028 for the states and 0.053 for the order with the flight, and 0.023 and 0.052 without it (`tests/letters-flight-test.js`). The two weights and the times are settings of Claude's. The flight does not start by itself when the browser asks for reduced motion, or with `#nofly`.
- **The water.** `sea.js`, with data in `ocean_data.js` (built by `tools/ocean.py`). Particles drift along the surface currents of the Parallel Ocean Program, an ocean model of NCAR, and leave trails: `~` for slow and `≈` for fast flow, at three heights in the cell, brackets where a fast current runs north or south, and dots, rings and small marks for plankton. The colour comes from chlorophyll measured by NASA's Aqua MODIS satellite (monthly means, 2013 to 2022, 2 degrees), put on the Forel-Ule scale of water colours, from indigo to green. The hex values of the scale are those of Novoa et al. (2013) as used in LakeReflectanceRepo. Which amount of chlorophyll gets which step of the scale, the speed on the screen and the characters are settings of Claude's. Lakes are Natural Earth 1:50m: 36 cells of land became water.
- **Text.** The land of a state is cut into lines from border to border, and every line is full. Every third generation each cell takes the letter of the cell next to it; at one border the text is cut off and at the other the next letter comes in. Neighbouring lines move in opposite directions. Each state has only its own words (or its name, when the book does not mention it). Test: `tests/letters-text-test.js`. (From commit c7e838b to b80c3cd a line held only whole words, with empty cells between them.)
- **History.** The engine (`engine.js`, version 2's with its equations for the smaller states switched back on and a term for the third wave) says where a state should stand. The leaning of the state rises or falls until the average level of its cells is there. Within three points the cells are left alone; beyond that the state pulls back. The engine moves slowly towards what the cells have done.
- **Fit to V-Dem.** Root mean square gap at 1960, 1970, 1980, 1990, 2000, 2010 and 2019, mean of three runs: 0.02 for the average of the states, 0.05 for the output-weighted order (`tests/letters-test.js`), and 0.03 to 0.10 for each of the six powers.
- **Taps.** A tap sets a word, or at least 20 cells, to five links or to none and sets down an ant. Against an untouched twin five years later, the median tap moves the average level of its state by 0.08 to 0.33 on a scale of 0 to 1, depending on the year and direction, and takes 247 to 862 more cells across the middle. In one run from 1950 to 2060 the rules make 89 per cent of all changes and the ants 11 per cent (`tests/letters-tap-test.js`).
- **Shape of a spread.** Until commit 13e8d85 a change moved one cell a generation in every direction, which draws a diamond on a grid with four neighbours. Now every cell has a waiting time of its own, and a step up or down counts as twice as long as one to the side, because a cell is twice as high as it is wide. A wave is drawn as light behind the letters, on land only.
- **Literature.** Thresholds that differ from cell to cell: Granovetter (1978) and Bouchaud (2013, J. Stat. Phys. 151, 567-606).
- **The book is not in this repository.** `tools/bookwords.js` reads a plain-text copy (`node tools/bookwords.js path/to/book.txt`) and writes `src/game-book/words_data.js`: single words, how often each occurs, the first pages it is on, and the leanings. It holds no sentences and no word order.
- **Which words.** `book.js` splits the main text (pp.1-161) into 1,698 sentences and finds those that mention each state. A state's list holds the words that are more frequent in those sentences than in the whole book, without common words. China is in 923 sentences and the United States in 312. The main text does not mention 95 of the 172 states on the map, and only their own name runs through their land.
- **Opening the book.** The page reads the file in the browser and runs the sentences about each state through its land. The text is kept in that browser's local storage until the reader closes the book. PDFs are read with PDF.js 3.11.174 from cdnjs.
- **Settings of mine:** `SET` in `letters.js`, `REFER` in `book.js`, and `STOP` in `tools/bookwords.js`.

## Layout

```
play/    the four runnable pages (built)
src/     engine.js (v5, v6), engine2.js (v7, with automaton hooks), ca.js (automaton and ants),
         record_data.js (V-Dem series), grid_data.js (map grid and states), page templates
         game-v2/ engine, automaton and template for game version 2
         game-ascii/ template and data for the ASCII version; its engine and automaton are made from version 2's
         game-book/ template, automaton, water, book reader and word index for the version in Ogden's words
tools/   data preparation: V-Dem extraction (Python, pyreadr), Natural Earth rasterising (Node)
tests/   replay checks against the record, perturbation tests, the settings search for the automaton
data/    intermediate JSON from the tools, and the fitted automaton settings (cabest.json)
build.py assembles play/ from src/
```

To rebuild the pages after editing `src/`, run `python3 build.py`. Version 1 of the game is also at commit `dbd6633`. To check a replay, run `cd tests && node test.js`; for the automaton, run `node catest.js`.

The scripts in `tools/` were written in the working session and contain its absolute paths. They need the V-Dem data from the `vdeminstitute/ERT` repository (`data/vdem.RData`), the tile grid from `hrbrmstr/worldtilegrid`, and the npm packages `world-atlas@2`, `topojson-client@3`, `i18n-iso-countries@7`, `all-the-cities@3` and `prettier@3`. Change the paths before running them.

## Data and credits

- V-Dem (Varieties of Democracy) dataset version 16, through the R package and data in [vdeminstitute/ERT](https://github.com/vdeminstitute/ERT). Variables: `v2x_polyarchy`, `v2x_regime`, `e_gdp`, `e_regionpol_6C`. Cite V-Dem as its codebook asks, and follow its terms of use.
- Country shapes: Natural Earth 1:50m, through the [world-atlas](https://www.npmjs.com/package/world-atlas) package.
- Lakes: Natural Earth 1:50m, from [nvkelso/natural-earth-vector](https://github.com/nvkelso/natural-earth-vector) (public domain).
- Ocean currents: Parallel Ocean Program output `pop.nc` in [NCAR/GeoCAT-datafiles](https://github.com/NCAR/GeoCAT-datafiles).
- Chlorophyll: NASA Aqua MODIS, gridded in [graenvao/planktonworld](https://github.com/graenvao/planktonworld) (MIT).
- Water colours: Forel-Ule scale, Novoa, S., Wernand, M.R. and van der Woerd, H.J. (2013) "The Forel-Ule scale revisited spectrally: preparation protocol, transmission measurements and chromaticity", *Journal of the European Optical Society - Rapid Publications* 8, 13057, doi 10.2971/jeos.2013.13057; hex values from [GlobalHydrologyLab/LakeReflectanceRepo](https://github.com/GlobalHydrologyLab/LakeReflectanceRepo).
- City populations: [GeoNames](https://www.geonames.org/) cities of 1,000 people or more, CC BY 4.0, through the [all-the-cities](https://www.npmjs.com/package/all-the-cities) package.
- World tile grid used to match countries: [hrbrmstr/worldtilegrid](https://github.com/hrbrmstr/worldtilegrid).
- US covert operations: O'Rourke, L.A. (2018) *Covert Regime Change: America's Secret Cold War*, Cornell University Press; case list as given in Downes, A.B., *Catastrophic Success: Why Foreign-Imposed Regime Change Goes Wrong* (Cornell University Press, 2021), supplementary materials, Table 1.1A.
- Surveillance supply: Feldstein, S. (2019) *The Global Expansion of AI Surveillance*, Carnegie Endowment for International Peace.
- Ogden's book is not included.
