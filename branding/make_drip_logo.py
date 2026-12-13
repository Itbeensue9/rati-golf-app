"""Drippy graffiti "Stripey" logo.

Step 1 (`python3 branding/make_drip_logo.py base`) writes the plain lettering as SVG.
Step 2 renders that SVG to PNG (scripts do this with headless Chrome) so we can find
where each letter's strokes end at the bottom.
Step 3 (`python3 branding/make_drip_logo.py final <rendered.png>`) adds paint drips
under those stroke ends and writes the finished SVGs.

Lettering: Sedgwick Ave Display (SIL Open Font License, see branding/fonts/).
"""
import os
import random
import sys

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, 'svg')
FONT = os.path.join(ROOT, 'fonts', 'SedgwickAveDisplay_400Regular.ttf')

GOLD_LIGHT, GOLD, GOLD_DARK, BLACK = '#F2DDAA', '#D2B275', '#A88A55', '#0A0A0A'
W, H = 1600, 760          # logo canvas
SIZE, BASELINE = 360, 440  # font size and baseline y
TEXT = 'Stripey'
S_DRIPS = [(430, 606, 34, 170), (610, 612, 28, 95)]  # app icon drips: x, y, width, length (tuned by eye)

# One gradient across the whole canvas (userSpaceOnUse) so letters and drips shade together.
GRADIENT = f'''<linearGradient id="gold" gradientUnits="userSpaceOnUse" x1="0" y1="120" x2="260" y2="700">
  <stop offset="0" stop-color="{GOLD_LIGHT}"/><stop offset="0.5" stop-color="{GOLD}"/><stop offset="1" stop-color="{GOLD_DARK}"/>
</linearGradient>'''


def text_path(text, size, x_center, baseline):
    f = TTFont(FONT)
    gs, cmap, upm = f.getGlyphSet(), f.getBestCmap(), f['head'].unitsPerEm
    s = size / upm
    width = sum(gs[cmap[ord(c)]].width for c in text) * s
    x = x_center - width / 2
    parts = []
    for c in text:
        g = gs[cmap[ord(c)]]
        pen = SVGPathPen(gs)
        g.draw(TransformPen(pen, (s, 0, 0, -s, x, baseline)))
        parts.append(pen.getCommands())
        x += g.width * s
    return ' '.join(parts)


def doc(w, h, body, bg=None):
    rect = f'<rect width="{w}" height="{h}" fill="{bg}"/>' if bg else ''
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">'
            f'<defs>{GRADIENT}</defs>{rect}{body}</svg>\n')


def find_drip_spots(png_path, count=6, seed=7):
    """Columns where a stroke ends near the bottom of the letters: good places for drips."""
    from PIL import Image
    im = Image.open(png_path).convert('L')
    px, (w, h) = im.load(), im.size
    bottoms = []
    for x in range(w):
        ys = [y for y in range(h) if px[x, y] > 128]
        bottoms.append(max(ys) if ys else None)
    # Group neighbouring columns into stroke ends (a run of columns whose bottoms are close).
    runs, cur = [], []
    for x, y in enumerate(bottoms):
        if y is not None and (not cur or abs(y - cur[-1][1]) < 6):
            cur.append((x, y))
        else:
            if len(cur) >= 14:
                runs.append(cur)
            cur = [(x, y)] if y is not None else []
    if len(cur) >= 14:
        runs.append(cur)
    spots = []
    for r in runs:
        if not BASELINE - 50 < max(y for _, y in r) < BASELINE + 40:  # only stroke ends along the bottom of the word
            continue
        mid = r[len(r) // 2]
        spots.append((mid[0], max(y for _, y in r), len(r)))
    rnd = random.Random(seed)
    rnd.shuffle(spots)
    picked = []
    for sp in spots:  # keep drips at least 110px apart so they don't crowd
        if all(abs(sp[0] - p[0]) > 110 for p in picked):
            picked.append(sp)
    spots = sorted(picked[:count], key=lambda s: s[0])
    return spots


def drip(x, y, width, length):
    """A paint drip hanging from a stroke end at (x, y). It starts inside the letter with a
    wide shoulder, narrows like running paint, then ends in a round drop."""
    w = width / 2
    top = y - 24  # start inside the letter so it looks attached
    n = w * 0.5  # neck half-width
    r = w * 1.1  # drop radius
    cy = y + length
    return (f'<path d="M{x - w * 1.25:.1f} {top:.1f} '
            f'C{x - w * 1.1:.1f} {y - 6:.1f} {x - w:.1f} {y + 4:.1f} {x - w:.1f} {y + length * 0.25:.1f} '
            f'C{x - w:.1f} {y + length * 0.55:.1f} {x - n:.1f} {cy - r * 1.4:.1f} {x - n:.1f} {cy - r * 0.55:.1f} '
            f'A{r:.1f} {r:.1f} 0 1 0 {x + n:.1f} {cy - r * 0.55:.1f} '
            f'C{x + n:.1f} {cy - r * 1.4:.1f} {x + w:.1f} {y + length * 0.55:.1f} {x + w:.1f} {y + length * 0.25:.1f} '
            f'C{x + w:.1f} {y + 4:.1f} {x + w * 1.1:.1f} {y - 6:.1f} {x + w * 1.25:.1f} {top:.1f} Z" fill="url(#gold)"/>')


def main():
    os.makedirs(OUT, exist_ok=True)
    letters = text_path(TEXT, SIZE, W / 2, BASELINE)
    if sys.argv[1] == 'base':
        with open(os.path.join(OUT, '_drip-base.svg'), 'w') as fh:
            fh.write(doc(W, H, f'<path d="{letters}" fill="#fff"/>', BLACK))
        return
    spots = find_drip_spots(sys.argv[2])
    rnd = random.Random(3)
    drips = ''.join(drip(x, y, min(30, max(20, run * 0.4)), rnd.randint(70, 200)) for x, y, run in spots)
    art = f'<path d="{letters}" fill="url(#gold)"/>{drips}'
    with open(os.path.join(OUT, 'stripey-drip-logo.svg'), 'w') as fh:
        fh.write(doc(W, H, art))
    with open(os.path.join(OUT, 'stripey-drip-logo-on-black.svg'), 'w') as fh:
        fh.write(doc(W, H, art, BLACK))
    # App icon: the drippy "S" alone, centered on black.
    s_path = text_path('S', 640, 512, 650)
    s_drips = ''.join(drip(x, y, w, l) for x, y, w, l in S_DRIPS)
    icon = (f'<radialGradient id="glow" cx="0.5" cy="0.35" r="0.8"><stop offset="0" stop-color="#2B2824"/>'
            f'<stop offset="1" stop-color="{BLACK}"/></radialGradient>')
    with open(os.path.join(OUT, 'stripey-drip-app-icon.svg'), 'w') as fh:
        fh.write(doc(1024, 1024, f'<defs>{icon}</defs><rect width="1024" height="1024" fill="url(#glow)"/>'
                                 f'<path d="{s_path}" fill="url(#gold)"/>{s_drips}'))
    print('drips at', spots)


if __name__ == '__main__':
    main()
