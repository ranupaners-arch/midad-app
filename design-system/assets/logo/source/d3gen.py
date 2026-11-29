"""Generates the refined D3 'Tubuh ض' marks. Run: python d3gen.py"""
TEAL, GOLD, GOLD_S, CREAM = "#0F766E", "#E9B949", "#B5871A", "#FBF6EC"

# feather: round tip outward, point at the pivot
def feather(w, L): return f"M0-4C0-4-{w}-{L*.62:.0f}-{w}-{L*.82:.0f}A{w} {w} 0 0 1 {w}-{L*.82:.0f}C{w}-{L*.62:.0f} 0-4 0-4Z"

# head in local coords: centre (0,0) r 26, beak to the right
EYE = "M9-14A5 5 0 1 0 9.01-14Z"
HEAD = "M0-26A26 26 0 1 0 0.01-26Z"
BEAK = "M14-12Q46-12 66 18Q44 4 16 6Z"

# body = the loop of ض (tapered: thin on top, heavy at the bottom like a qalam stroke)
BODY = ("M178 112C224 118 238 184 186 204C150 216 104 206 102 174C101 150 134 126 178 112Z"
        "M172 140C200 146 206 176 180 184C156 191 128 187 126 174C125 162 146 150 172 140Z")
# bowl + tooth of ض = the tail, tips cut at 30° like the Nūn logo
BOWL = "M4 140L24 128.5V170A36 34 0 0 0 96 170V150L116 138.5V170A56 56 0 0 1 4 170Z"

def head(cx, cy, s, fill, crest, n=4, w=7, L=50, spread=25, eye=True):
    angs = [14 - i * spread for i in range(n)] if n == 4 else [6, -26, -58]
    fe = "".join(f'<path fill="{crest}" transform="translate(-4 -18) rotate({a})" d="{feather(w, L)}"/>' for a in angs)
    hd = f'<path fill="{fill}" fill-rule="evenodd" d="{HEAD}{EYE if eye else ""}"/><path fill="{fill}" d="{BEAK}"/>'
    return f'<g transform="translate({cx} {cy}) scale({s})">{fe}{hd}</g>'

def mark(body, crest, small=False):
    h = (head(196, 102, 1.0, body, crest, n=3, w=10, L=46) if small
         else head(196, 102, 1.0, body, crest))
    return f'<g transform="translate(8 -2) scale(0.93)"><path fill="{body}" d="{BOWL}"/><path fill="{body}" fill-rule="evenodd" d="{BODY}"/>{h}</g>'

def save(name, body, bg=None):
    rect = f'<rect width="256" height="256" rx="56" fill="{bg}"/>' if bg else ""
    open(name, "w", encoding="utf-8").write(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" role="img"><title>Midad hudhud</title>{rect}{body}</svg>\n')

if __name__ == "__main__":
    save("d3-v2-black.svg", mark("#000", "#000"))
    save("d3-v2-small.svg", mark("#000", "#000", small=True))
    save("d3-v2-color.svg", mark(TEAL, GOLD_S))
    save("d3-v2-tile.svg", f'<g transform="translate(128 128) scale(0.86) translate(-128 -120)">{mark(CREAM, GOLD, small=True)}</g>', bg=TEAL)
    print("ok")
