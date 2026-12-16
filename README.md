# Multipolarity

Simon Ingram, with Claude. December 2026.

Works after Chris Ogden, *The Authoritarian Century: China's Rise and the Demise of the Liberal International Order* (Bristol University Press, 2022). Each piece runs one engine. The engine starts from the world in 1950 as V-Dem records it. History arrives as dated events from the book, and each event acts on the running system. What an event does depends on the state of the world when it arrives, so changing, moving or removing an event gives a different future. After 2026 the rules run alone.

## The pieces

All three are single self-contained HTML files in `play/`. They need no network connection and run in Chromium kiosk mode on a Raspberry Pi.

| File | Version | What it is |
|---|---|---|
| `play/game.html` | v7 | Retro pixel game. A world map run as a cellular automaton (von Neumann neighbourhood, Life-style counts), with Langton's ants for six powers. Tap the map to flip cells; tap a coming event on the timeline to change it. Each level replays history with one event altered, and a high-score table records the outcomes. Add `#kiosk` to the URL to hide the notes. |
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

## Layout

```
play/    the three runnable pages (built)
src/     engine.js (v5, v6), engine2.js (v7, with automaton hooks), ca.js (automaton and ants),
         record_data.js (V-Dem series), grid_data.js (map grid and states), page templates
tools/   data preparation: V-Dem extraction (Python, pyreadr), Natural Earth rasterising (Node)
tests/   replay checks against the record, perturbation tests, the settings search for the automaton
data/    intermediate JSON from the tools, and the fitted automaton settings (cabest.json)
build.py assembles play/ from src/
```

To rebuild the pages after editing `src/`, run `python3 build.py`. To check a replay, run `cd tests && node test.js`; for the automaton, run `node catest.js`.

The scripts in `tools/` were written in the working session and contain its absolute paths. They need the V-Dem data from the `vdeminstitute/ERT` repository (`data/vdem.RData`), the tile grid from `hrbrmstr/worldtilegrid`, and the npm packages `world-atlas@2`, `topojson-client@3` and `i18n-iso-countries@7`. Change the paths before running them.

## Data and credits

- V-Dem (Varieties of Democracy) dataset version 16, through the R package and data in [vdeminstitute/ERT](https://github.com/vdeminstitute/ERT). Variables: `v2x_polyarchy`, `v2x_regime`, `e_gdp`, `e_regionpol_6C`. Cite V-Dem as its codebook asks, and follow its terms of use.
- Country shapes: Natural Earth 1:50m, through the [world-atlas](https://www.npmjs.com/package/world-atlas) package.
- World tile grid used to match countries: [hrbrmstr/worldtilegrid](https://github.com/hrbrmstr/worldtilegrid).
- Ogden's book is not included.
