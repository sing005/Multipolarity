"""Assemble the three self-contained pages in play/ from the templates and modules in src/."""
from pathlib import Path
S = Path(__file__).parent / "src"
P = Path(__file__).parent / "play"
r = lambda n: (S / n).read_text(encoding="utf-8")
P.joinpath("workbench.html").write_text(r("workbench_template.html").replace("/*__DATA__*/", r("record_data.js")).replace("/*__ENGINE__*/", r("engine.js")), encoding="utf-8")
P.joinpath("ship.html").write_text(r("ship_template.html").replace("/*__DATA__*/", r("record_data.js")).replace("/*__ENGINE__*/", r("engine.js")), encoding="utf-8")
P.joinpath("game.html").write_text(r("game_template.html").replace("/*__DATA__*/", r("record_data.js")).replace("/*__GRID__*/", r("grid_data.js")).replace("/*__ENGINE__*/", r("engine2.js")).replace("/*__CA__*/", r("ca.js")), encoding="utf-8")
print("built play/workbench.html, play/ship.html, play/game.html")
V2 = S / "game-v2"
P.joinpath("game-v2.html").write_text((V2 / "template.html").read_text(encoding="utf-8").replace("/*__DATA__*/", r("record_data.js")).replace("/*__GRID__*/", r("grid_data.js")).replace("/*__ENGINE__*/", (V2 / "engine.js").read_text(encoding="utf-8")).replace("/*__CA__*/", (V2 / "ca.js").read_text(encoding="utf-8")), encoding="utf-8")
print("built play/game-v2.html")
A = S / "game-ascii"  # engine.js and ca.js here are made from version 2's by tools/ascii_rules.js
a = lambda n: (A / n).read_text(encoding="utf-8")
P.joinpath("game-ascii.html").write_text(a("template.html").replace("/*__DATA__*/", r("record_data.js")).replace("/*__GRID__*/", r("grid_data.js")).replace("/*__LIGHTS__*/", a("lights_data.js")).replace("/*__ENGINE__*/", a("engine.js")).replace("/*__CA__*/", a("ca.js")), encoding="utf-8")
print("built play/game-ascii.html")
B = S / "game-book"  # one letter is one cell: its own automaton (letters.js) and engine, a finer map made by tools/finemap.js, and the word index made by tools/bookwords.js
b = lambda n: (B / n).read_text(encoding="utf-8")
P.joinpath("game-book.html").write_text(b("template.html").replace("/*__STAMP__*/", __import__("datetime").datetime.now(__import__("zoneinfo").ZoneInfo("Pacific/Auckland")).strftime("%-d %B %Y, %H:%M")).replace("/*__DATA__*/", r("record_data.js")).replace("/*__GRID__*/", r("grid_data.js")).replace("/*__MAP__*/", b("map_data.js")).replace("/*__FLAGS__*/", b("flags_data.js")).replace("/*__SEA__*/", b("ocean_data.js") + b("sea.js") + b("ice_data.js") + b("poles.js")).replace("/*__WORDS__*/", b("words_data.js")).replace("/*__BOOK__*/", b("book.js")).replace("/*__ENGINE__*/", b("engine.js")).replace("/*__LETTERS__*/", b("letters.js")), encoding="utf-8")
print("built play/game-book.html")
C = S / "game-chapters"  # the eight parts of the book: words by chapter, a fifth neighbour for every cell (letters.js, chapters.js); map, engine, sea, poles and flags are those of game-book
c = lambda n: (C / n).read_text(encoding="utf-8")
P.joinpath("game-chapters.html").write_text(c("template.html").replace("/*__STAMP__*/", __import__("datetime").datetime.now(__import__("zoneinfo").ZoneInfo("Pacific/Auckland")).strftime("%-d %B %Y, %H:%M")).replace("/*__DATA__*/", r("record_data.js")).replace("/*__GRID__*/", r("grid_data.js")).replace("/*__MAP__*/", b("map_data.js")).replace("/*__FLAGS__*/", b("flags_data.js")).replace("/*__SEA__*/", b("ocean_data.js") + b("sea.js") + b("ice_data.js") + b("poles.js")).replace("/*__WORDS__*/", c("words_data.js")).replace("/*__BOOK__*/", b("book.js")).replace("/*__ENGINE__*/", b("engine.js")).replace("/*__LETTERS__*/", c("letters.js")).replace("/*__CHAPTERS__*/", c("chapters.js") + c("places_data.js") + c("institutions_data.js") + c("taiwan.js")), encoding="utf-8")
print("built play/game-chapters.html")
