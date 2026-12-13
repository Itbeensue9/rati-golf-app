"""Flowing graffiti "Stripey" (semi-wildstyle / throwie look).

Fat, flowing letters that overlap, a thick white outline around the whole word,
a 3D shade, white highlight streaks, long drips and accent dots.
Makes a gold version and a red version.

Letters: Sedgwick Ave Display (SIL Open Font License, see branding/fonts/).
Run: python3 branding/make_throwie_logo.py   (needs: pip install fonttools)
"""
import math
import os

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, 'svg')
FONT = TTFont(os.path.join(ROOT, 'fonts', 'SedgwickAveDisplay_400Regular.ttf'))
GS, CMAP, UPM = FONT.getGlyphSet(), FONT.getBestCmap(), FONT['head'].unitsPerEm

W, H = 1500, 820
BASELINE = 520
WHITE, BLACK = '#FFFDF8', '#0A0A0A'

PALETTES = {
    # name: (light, main, dark, shade)
    'gold': ('#F6E2B3', '#D2B275', '#A88A55', '#4E3D1F'),
    'red': ('#FF6B5E', '#E0241B', '#A3120D', '#4A0805'),
}

# (char, size, dx, dy, rotate): overlapping, bouncing letters
LETTERS = [
    ('S', 400, 0, 30, -8),
    ('t', 330, 6, -4, 6),
    ('r', 310, 14, 14, -5),
    ('i', 320, 18, -10, 5),
    ('p', 330, 14, 8, -4),
    ('e', 320, 18, -6, 6),
    ('y', 350, 14, 18, -6),
]
PAD = 70  # room for the white outline, the 3D shade and the dots


def glyph(ch, size, x, y, rot):
    g = GS[CMAP[ord(ch)]]
    s = size / UPM
    bp = BoundsPen(GS)
    g.draw(bp)
    x0, y0, x1, y1 = bp.bounds
    cx, cy = (x0 + x1) / 2 * s, -(y0 + y1) / 2 * s
    a = math.radians(rot)
    ca, sa = math.cos(a), math.sin(a)
    tx = x + cx - (cx * ca - cy * sa)
    ty = y + cy - (cx * sa + cy * ca)
    m = (s * ca, s * sa, -s * sa, -s * ca, tx, ty)
    pen, tb = SVGPathPen(GS), BoundsPen(GS)
    g.draw(TransformPen(pen, m))
    g.draw(TransformPen(tb, m))
    return pen.getCommands(), g.width * s, tb.bounds


def letters():
    paths, boxes, x = [], [], 0
    for ch, size, dx, dy, rot in LETTERS:
        x += dx
        d, adv, box = glyph(ch, size, x, BASELINE + dy, rot)
        paths.append(d)
        boxes.append(box)
        x += adv
    # centre horizontally
    x0, x1 = min(b[0] for b in boxes), max(b[2] for b in boxes)
    return paths, boxes, (W - (x1 - x0)) / 2 - x0


def drip(x, y, width, length):
    w, n, r = width / 2, width * 0.3, width * 0.55
    cy = y + length
    return (f'M{x - w * 1.4:.0f} {y - 40:.0f} C{x - w:.0f} {y:.0f} {x - w:.0f} {y + length * 0.3:.0f} {x - n:.0f} {cy - r:.0f} '
            f'A{r:.0f} {r:.0f} 0 1 0 {x + n:.0f} {cy - r:.0f} C{x + w:.0f} {y + length * 0.3:.0f} {x + w:.0f} {y:.0f} {x + w * 1.4:.0f} {y - 40:.0f} Z')


def build(palette, bg=None):
    light, main, dark, shade = PALETTES[palette]
    paths, b, shift = letters()
    S, t, r, i, p, e, y = b
    # drips belong to a letter so they are drawn with it: (letter index, path)
    drips = [
        (0, drip(S[0] + (S[2] - S[0]) * 0.45, S[3] - 30, 30, 140)),
        (4, drip(p[0] + 45, p[3] - 30, 24, 90)),
        (6, drip(y[0] + (y[2] - y[0]) * 0.3, y[3] - 30, 28, 150)),
    ]
    groups = [[d] + [dd for k, dd in drips if k == n] for n, d in enumerate(paths)]
    shapes = [d for g in groups for d in g]
    dots = [(S[0] - 30, S[1] + 50, 14), (y[2] + 30, y[1] + 10, 16), (e[2] - 20, e[3] + 55, 10), (t[0] + 10, t[1] - 40, 9)]

    def each(ds, attrs, extra=''):
        return ''.join(f'<path d="{d}" {attrs}{extra}/>' for d in ds)

    L = []
    # 3D shade under everything, then one fat white outline around the whole word
    for k in range(12, 0, -1):
        L.append(each(shapes, f'fill="{shade}" stroke="{shade}" stroke-width="78" stroke-linejoin="round"', f' transform="translate({k * 1.4:.1f} {k * 1.8:.1f})"'))
    L.append(each(shapes, f'fill="{WHITE}" stroke="{WHITE}" stroke-width="64" stroke-linejoin="round"'))
    # then each letter in turn (dark inline, gradient fill, its own highlight) so overlaps keep a visible edge
    clips = []
    for n, (g, (x0, y0, x1, y1)) in enumerate(zip(groups, b)):
        w, h = x1 - x0, y1 - y0
        L.append(each(g, f'fill="{dark}" stroke="{dark}" stroke-width="30" stroke-linejoin="round"'))
        L.append(each(g, f'fill="url(#{palette}-fill)" stroke="url(#{palette}-fill)" stroke-width="18" stroke-linejoin="round"'))
        shine = (f'<path d="M{x0 + w * 0.2:.0f} {y0 + h * 0.6:.0f} Q{x0 + w * 0.22:.0f} {y0 + h * 0.2:.0f} {x0 + w * 0.6:.0f} {y0 + h * 0.15:.0f}" '
                 f'stroke="{WHITE}" stroke-width="10" fill="none" stroke-linecap="round" opacity="0.9"/>')
        if n % 2 == 0:
            shine += f'<circle cx="{x0 + w * 0.72:.0f}" cy="{y0 + h * 0.14:.0f}" r="6" fill="{WHITE}" opacity="0.9"/>'
        clips.append(f'<clipPath id="{palette}-l{n}">{"".join(f"<path d=\"{d}\"/>" for d in g)}</clipPath>')
        L.append(f'<g clip-path="url(#{palette}-l{n})">{shine}</g>')
    clip = ''.join(clips)
    for cx, cy, rr in dots:
        L.append(f'<circle cx="{cx:.0f}" cy="{cy:.0f}" r="{rr + 9}" fill="{WHITE}"/><circle cx="{cx:.0f}" cy="{cy:.0f}" r="{rr}" fill="{main}"/>')
    defs = (f'<defs><linearGradient id="{palette}-fill" gradientUnits="userSpaceOnUse" x1="0" y1="{BASELINE - 330}" x2="120" y2="{BASELINE + 120}">'
            f'<stop offset="0" stop-color="{light}"/><stop offset="0.45" stop-color="{main}"/><stop offset="1" stop-color="{dark}"/></linearGradient>'
            f'{clip}</defs>')
    drip_bottom = max(S[3] + 140, y[3] + 150, p[3] + 90) + 15
    bx0 = min(min(q[0] for q in b), S[0] - 50) - PAD
    bx1 = max(max(q[2] for q in b), y[2] + 55) + PAD
    by0 = min(min(q[1] for q in b), t[1] - 55) - PAD
    by1 = drip_bottom + PAD
    # fixed 2:1 canvas so every export lines up; content centred inside it
    cw = max(bx1 - bx0, (by1 - by0) * 2)
    ch = cw / 2
    vx, vy = (bx0 + bx1 - cw) / 2, (by0 + by1 - ch) / 2
    rect = f'<rect x="{vx:.0f}" y="{vy:.0f}" width="{cw:.0f}" height="{ch:.0f}" fill="{bg}"/>' if bg else ''
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vx:.0f} {vy:.0f} {cw:.0f} {ch:.0f}" width="1500" height="750">{defs}{rect}'
            f'<g>{"".join(L)}</g></svg>\n')


def icon(palette):
    """The S on its own, for the app icon."""
    global LETTERS, BASELINE, W, H
    saved = LETTERS, BASELINE, W, H
    LETTERS, BASELINE, W, H = [('S', 640, 0, 0, -8)], 0, 1024, 1024
    light, main, dark, shade = PALETTES[palette]
    paths, b, _ = letters()
    S = b[0]
    shapes = paths + [drip((S[0] + S[2]) / 2, S[3] - 40, 44, 150)]
    # centre the S plus its drip in the square
    gx = 512 - (S[0] + S[2]) / 2 - 10
    gy = 512 - (S[1] + S[3] + 150) / 2 - 10
    LETTERS, BASELINE, W, H = saved

    def each(attrs, extra=''):
        return ''.join(f'<path d="{d}" {attrs}{extra}/>' for d in shapes)
    L = [each(f'fill="{shade}" stroke="{shade}" stroke-width="96" stroke-linejoin="round"', f' transform="translate({k * 1.8:.1f} {k * 2.2:.1f})"') for k in range(12, 0, -1)]
    L += [each(f'fill="{WHITE}" stroke="{WHITE}" stroke-width="80" stroke-linejoin="round"'),
          each(f'fill="{dark}" stroke="{dark}" stroke-width="38" stroke-linejoin="round"'),
          each(f'fill="url(#{palette}-fill)" stroke="url(#{palette}-fill)" stroke-width="22" stroke-linejoin="round"')]
    x0, y0, x1, y1 = S
    w, h = x1 - x0, y1 - y0
    L.append(f'<clipPath id="{palette}-s">{"".join(f"<path d=\"{d}\"/>" for d in shapes)}</clipPath><g clip-path="url(#{palette}-s)">'
             f'<path d="M{x0 + w * 0.3:.0f} {y0 + h * 0.36:.0f} Q{x0 + w * 0.3:.0f} {y0 + h * 0.16:.0f} {x0 + w * 0.62:.0f} {y0 + h * 0.1:.0f}" '
             f'stroke="{WHITE}" stroke-width="16" fill="none" stroke-linecap="round" opacity="0.9"/>'
             f'<circle cx="{x0 + w * 0.75:.0f}" cy="{y0 + h * 0.09:.0f}" r="9" fill="{WHITE}" opacity="0.9"/></g>')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024"><defs>'
            f'<radialGradient id="{palette}-glow" cx="0.5" cy="0.4" r="0.8"><stop offset="0" stop-color="#2B2824"/><stop offset="1" stop-color="{BLACK}"/></radialGradient>'
            f'<linearGradient id="{palette}-fill" gradientUnits="userSpaceOnUse" x1="0" y1="{S[1] - 60:.0f}" x2="150" y2="{S[3] + 120:.0f}"><stop offset="0" stop-color="{light}"/>'
            f'<stop offset="0.45" stop-color="{main}"/><stop offset="1" stop-color="{dark}"/></linearGradient></defs>'
            f'<rect width="1024" height="1024" fill="url(#{palette}-glow)"/><g transform="translate({gx:.0f} {gy:.0f})">{"".join(L)}</g></svg>\n')


os.makedirs(OUT, exist_ok=True)
for pal in PALETTES:
    for name, data in {f'stripey-flow-{pal}-logo.svg': build(pal), f'stripey-flow-{pal}-logo-on-black.svg': build(pal, BLACK),
                       f'stripey-flow-{pal}-app-icon.svg': icon(pal)}.items():
        with open(os.path.join(OUT, name), 'w') as fh:
            fh.write(data)
        print('wrote', name)
