"""The flags for the version in Ogden's words: each flag as 24 x 16 cells in at most six colours.
Source: flag-icons (MIT, github.com/lipis/flag-icons), the 4x3 drawings, by ISO 3166-1 code. Present-day flags.
The Soviet flag is not in that set; it is drawn here as a red field with gold in the upper corner at the hoist.
Run: python3 tools/flags.py path/to/flag-icons"""
import io, json, re, sys, pathlib, collections
import cairosvg
from PIL import Image
src, root = pathlib.Path(sys.argv[1]) / "flags/4x3", pathlib.Path(__file__).resolve().parent.parent
js = (root / "src/game-book/letters.js").read_text(encoding="utf-8")
codes = {q[:3]: q[3:] for q in re.search(r"of '([A-Z ]+)'\.split", js).group(1).split()}
W, H, CX, CY = 24, 16, 32, 36  # the drawings are 4:3, so a cell is 32 x 36 pixels of a 768 x 576 picture
out, missing = {}, []
for a3, a2 in codes.items():
    if a3 == "SOV":
        g = [[0] * W for _ in range(H)]
        for y, xs in {1: (4, 5), 2: (3, 4, 5, 6), 3: (3, 5, 6), 4: (3, 4, 5, 6), 5: (4, 5)}.items():
            for x in xs: g[y][x] = 1
        pal, idx = ["cc0000", "ffd700"], [v for r in g for v in r]
    else:
        f = src / (a2.lower() + ".svg")
        if not f.exists(): missing.append(a3); continue
        im = Image.open(io.BytesIO(cairosvg.svg2png(url=str(f), output_width=W * CX, output_height=H * CY))).convert("RGBA")
        bg = Image.new("RGBA", im.size, (255, 255, 255, 255)); bg.alpha_composite(im); im = bg.convert("RGB")
        q = im.quantize(6, method=Image.Quantize.MEDIANCUT, kmeans=3, dither=Image.Dither.NONE); p = q.getpalette()[:18]; px = q.load()
        cols = [tuple(p[i:i + 3]) for i in range(0, len(p), 3)]
        n = collections.Counter(px[x, y] for y in range(im.height) for x in range(im.width))
        # blends at the edges of shapes are not colours of the flag: keep a colour only if it covers 2 per cent and is not close to one kept already
        keep = []
        for i, c in n.most_common():
            if c / (im.width * im.height) < .02 and keep: continue
            if all(sum((a - b) ** 2 for a, b in zip(cols[i], cols[k])) > 45 ** 2 for k in keep): keep.append(i)
        near = {i: min(keep, key=lambda k: sum((a - b) ** 2 for a, b in zip(cols[i], cols[k]))) for i in n}
        idx = [keep.index(collections.Counter(near[px[x * CX + i, y * CY + j]] for j in range(0, CY, 2) for i in range(0, CX, 2)).most_common(1)[0][0]) for y in range(H) for x in range(W)]
        pal = ["%02x%02x%02x" % cols[k] for k in keep]
    s, i = "", 0  # run lengths: a letter for the colour, then the length when it is more than one
    while i < len(idx):
        j = i
        while j < len(idx) and idx[j] == idx[i]: j += 1
        s += "abcdef"[idx[i]] + (str(j - i) if j - i > 1 else ""); i = j
    out[a3] = " ".join(pal) + "|" + s
body = json.dumps(out, separators=(",", ":"))
(root / "src/game-book/flags_data.js").write_text("/* Flags as 24 x 16 cells: colours, then runs. From flag-icons (MIT), built by tools/flags.py */\nconst FLAGS = " + body + ";\nif (typeof module !== 'undefined') module.exports = FLAGS;\n", encoding="utf-8")
print(len(out), "flags, missing", missing, "bytes", len(body))
# a sheet to look at
S = 6; sheet = Image.new("RGB", (16 * (W * S + 10), -(-len(out) // 16) * (H * S + 10)), (0, 0, 0)); 
for k, (a3, v) in enumerate(out.items()):
    pal, s = v.split("|"); pal = [tuple(int(c[i:i + 2], 16) for i in (0, 2, 4)) for c in pal.split()]; im = Image.new("RGB", (W, H)); i = 0
    for m in re.finditer(r"([a-f])(\d*)", s):
        for _ in range(int(m[2] or 1)): im.putpixel((i % W, i // W), pal["abcdef".index(m[1])]); i += 1
    sheet.paste(im.resize((W * S, H * S), 0), ((k % 16) * (W * S + 10), k // 16 * (H * S + 10)))
if len(sys.argv) > 2: sheet.save(sys.argv[2])
