"""Builds the Midad 'Hudhud ض' logo files into design-system/assets/logo. Run from this folder: python kitgen.py"""
import os, re
from d3gen import mark, head, TEAL, GOLD, GOLD_S, CREAM

INK = "#2A211A"
OUT = ".."
os.makedirs(OUT, exist_ok=True)

def wpath(f):
    s = open(os.path.join("..", f), encoding="utf-8").read()
    return re.search(r' d="([^"]+)"', s).group(1)

LAT, LAT_W = wpath("midad-wordmark-latin.svg"), 532
AR, AR_W = wpath("midad-wordmark-arabic.svg"), 284

def svg(name, w, h, body, title="Midad"):
    with open(os.path.join(OUT, name), "w", encoding="utf-8") as f:
        f.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img"><title>{title}</title>{body}</svg>\n')

def wm(path, x, s, fill, base=200):
    return f'<path fill="{fill}" transform="translate({x} {base - 200 * s:.2f}) scale({s})" d="{path}"/>'

def favicon(body, crest):
    # head + crest only: survives 16 px
    return head(111, 174, 1.9, body, crest, n=3, w=8.5, L=54)

# symbols
svg("midad-symbol.svg", 256, 256, mark(TEAL, GOLD_S))
svg("midad-symbol-mono.svg", 256, 256, mark(TEAL, TEAL))
svg("midad-symbol-reversed.svg", 256, 256, mark(CREAM, GOLD))
svg("midad-symbol-small.svg", 256, 256, mark(TEAL, GOLD_S, small=True))
svg("midad-favicon-head.svg", 256, 256, favicon(TEAL, GOLD_S))
svg("midad-favicon-head-mono.svg", 256, 256, favicon(TEAL, TEAL))

# app icon (rounded tile) and maskable (full bleed, mark inside 80 % safe zone)
tile = lambda s, ty: f'<g transform="translate(128 128) scale({s}) translate(-128 {ty})">{mark(CREAM, GOLD, small=True)}</g>'
svg("midad-app-icon.svg", 256, 256, f'<rect width="256" height="256" rx="56" fill="{TEAL}"/>' + tile(0.86, -120))
svg("midad-app-icon-maskable.svg", 256, 256, f'<rect width="256" height="256" fill="{TEAL}"/>' + tile(0.66, -120))
svg("midad-favicon-tile.svg", 256, 256, f'<rect width="256" height="256" rx="56" fill="{TEAL}"/>'
    f'<g transform="translate(128 128) scale(0.82) translate(-128 -128)">{favicon(CREAM, GOLD)}</g>')

# wordmarks
svg("midad-wordmark-latin.svg", LAT_W, 160, wm(LAT, 0, 1, TEAL, base=155))
svg("midad-wordmark-arabic.svg", AR_W, 160, wm(AR, 0, 1, TEAL, base=155))

# lockups (symbol baseline ≈ y 197 on a 256 canvas)
B, s = 197, 0.72
W = round(262 + LAT_W * s + 8)
svg("midad-horizontal.svg", W, 256, mark(TEAL, GOLD_S) + wm(LAT, 262, s, TEAL, base=B))
svg("midad-horizontal-dark.svg", W, 256, mark(CREAM, GOLD) + wm(LAT, 262, s, CREAM, base=B))
sa = 0.95; aw = AR_W * sa
svg("midad-horizontal-ar.svg", round(aw + 24 + 256), 256,
    wm(AR, 4, sa, TEAL, base=B) + f'<g transform="translate({aw + 24:.1f} 0)">{mark(TEAL, GOLD_S)}</g>', "مداد")
SW = 520
st = (f'<g transform="translate({(SW - 256) / 2 - 10} 0)">{mark(TEAL, GOLD_S)}</g>'
      + wm(AR, (SW - AR_W * 0.8) / 2, 0.8, TEAL, base=346)
      + wm(LAT, (SW - LAT_W * 0.44) / 2, 0.44, INK, base=432))
svg("midad-stacked.svg", SW, 456, st, "Midad مداد")
print("ok")
