"""The flags for the version in Ogden's words: the colours of each flag, at most six, with the share of the flag that each covers (per cent).
Source: flag-icons (MIT, github.com/lipis/flag-icons), the 4x3 drawings, by ISO 3166-1 code. Present-day flags.
The Soviet flag is not in that set; its red and gold are entered here by hand.
Run: python3 tools/flags.py path/to/flag-icons"""
import io, json, re, sys, pathlib, collections
import cairosvg
from PIL import Image
src, root = pathlib.Path(sys.argv[1]) / "flags/4x3", pathlib.Path(__file__).resolve().parent.parent
js = (root / "src/game-book/letters.js").read_text(encoding="utf-8")
codes = {q[:3]: q[3:] for q in re.search(r"of '([A-Z ]+)'\.split", js).group(1).split()}
out, missing = {}, []
for a3, a2 in codes.items():
    if a3 == "SOV": out[a3] = "cc0000:97 ffd700:3"; continue
    f = src / (a2.lower() + ".svg")
    if not f.exists(): missing.append(a3); continue
    im = Image.open(io.BytesIO(cairosvg.svg2png(url=str(f), output_width=640, output_height=480))).convert("RGBA")
    bg = Image.new("RGBA", im.size, (255, 255, 255, 255)); bg.alpha_composite(im); im = bg.convert("RGB")
    q = im.quantize(6, method=Image.Quantize.MEDIANCUT, kmeans=3, dither=Image.Dither.NONE); pal = q.getpalette()[:18]
    cols, n = [tuple(pal[i:i + 3]) for i in range(0, len(pal), 3)], collections.Counter(q.tobytes()); total = im.width * im.height
    # blends at the edges of shapes are not colours of the flag: a colour is kept if it covers 2 per cent and is not close to one kept already
    keep, far = {}, lambda a, b: sum((x - y) ** 2 for x, y in zip(cols[a], cols[b]))
    for i, c in n.most_common():
        near = min(keep, key=lambda k: far(i, k), default=None)
        if near is None or c / total >= .02 and far(i, near) > 45 ** 2: keep[i] = c
        else: keep[near] += c
    out[a3] = " ".join("%02x%02x%02x:%d" % (*cols[i], max(1, round(100 * c / total))) for i, c in sorted(keep.items(), key=lambda kv: -kv[1]))
body = json.dumps(out, separators=(",", ":"))
(root / "src/game-book/flags_data.js").write_text("/* The colours of each flag and the share of the flag that each covers, in per cent. From flag-icons (MIT), built by tools/flags.py */\nconst FLAGS = " + body + ";\nif (typeof module !== 'undefined') module.exports = FLAGS;\n", encoding="utf-8")
print(len(out), "flags, missing", missing, "bytes", len(body))
