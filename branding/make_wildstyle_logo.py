"""Angular "wildstyle" graffiti Stripey logo.

Letters: Bangers (SIL Open Font License, see branding/fonts/), jumbled with small
rotations/offsets, plus hand-placed blade spikes and arrows.
Look: ivory-to-gold fill, black outline, gold rim, and a dark-gold 3D drop.

Run: python3 branding/make_wildstyle_logo.py   (needs: pip install fonttools)
"""
import math
import os

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, 'svg')
FONT = TTFont(os.path.join(ROOT, 'fonts', 'Bangers_400Regular.ttf'))
GS, CMAP, UPM = FONT.getGlyphSet(), FONT.getBestCmap(), FONT['head'].unitsPerEm

IVORY, GOLD_LIGHT, GOLD, GOLD_DARK, GOLD_DEEP, BLACK = '#FFF8EA', '#F2DDAA', '#D2B275', '#9C7F4A', '#5E4A26', '#0A0A0A'

# Each letter: (char, size, dx, dy, rotate degrees). Tuned by eye for a jumbled, energetic tag.
LETTERS = [
    ('S', 420, 0, 30, -8),
    ('T', 350, 6, -12, 4),
    ('R', 340, 14, 12, -4),
    ('I', 330, 14, -14, 5),
    ('P', 350, 16, 8, -3),
    ('E', 340, 14, -8, 4),
    ('Y', 390, 10, 26, -6),
]
BASELINE = 470
SKEW = -0.18  # forward lean


def glyph(ch, size, x, y, rot):
    g = GS[CMAP[ord(ch)]]
    s = size / UPM
    bp = BoundsPen(GS)
    g.draw(bp)
    x0, y0, x1, y1 = bp.bounds
    cx, cy = (x0 + x1) / 2 * s, -(y0 + y1) / 2 * s  # centre in local SVG units
    a = math.radians(rot)
    ca, sa = math.cos(a), math.sin(a)
    # font units -> scale/flip -> rotate about glyph centre -> translate
    tx = x + cx - (cx * ca - cy * sa)
    ty = y + cy - (cx * sa + cy * ca)
    pen = SVGPathPen(GS)
    g.draw(TransformPen(pen, (s * ca, s * sa, -s * sa, -s * ca, tx, ty)))
    box = (x + x0 * s, y - y1 * s, x + x1 * s, y - y0 * s)
    return pen.getCommands(), g.width * s, box


def letters():
    paths, boxes, x = [], [], 120
    for ch, size, dx, dy, rot in LETTERS:
        x += dx
        d, adv, box = glyph(ch, size, x, BASELINE + dy, rot)
        paths.append(d)
        boxes.append(box)
        x += adv
    return paths, boxes, x


def blade(points):
    return 'M' + ' L'.join(f'{px:.0f} {py:.0f}' for px, py in points) + ' Z'


def blades(b):
    """Spikes and arrows attached to letters. b = list of letter boxes (x0, y0, x1, y1)."""
    S, T, R, I, P, E, Y = b
    out = [
        [  # S: long blade sweeping back-left from the bottom, spike off the top
            blade([(S[0] + 40, S[3] - 70), (S[0] - 90, S[3] + 5), (S[0] + 70, S[3] - 20)]),
            blade([(S[0] + 120, S[1] + 40), (S[0] + 60, S[1] - 70), (S[0] + 170, S[1] + 30)]),
        ],
        [blade([(T[2] - 60, T[1] + 40), (T[2] + 60, T[1] - 40), (T[2] - 10, T[1] + 70)])],  # T: crossbar blade up-right
        [blade([(R[2] - 60, R[3] - 40), (R[2] + 20, R[3] + 50), (R[2] - 10, R[3] - 50)])],  # R: leg kicks into a spike
        [],  # I
        [],  # P
        # E: top arm turns into an arrow pointing right
        [blade([(E[2] - 40, E[1] + 20), (E[2] + 70, E[1] - 30), (E[2] + 30, E[1] + 25), (E[2] + 60, E[1] + 60), (E[2] - 40, E[1] + 70)])],
        # Y: tail becomes a long blade down-left with an arrow tip
        [blade([(Y[0] + 80, Y[3] - 60), (Y[0] - 40, Y[3] + 70), (Y[0] - 70, Y[3] + 40), (Y[0] - 85, Y[3] + 110), (Y[0] + 10, Y[3] + 90), (Y[0] - 10, Y[3] + 70), (Y[0] + 130, Y[3] - 40)])],
    ]
    return out


def sparkle(cx, cy, r):
    k = r * 0.22
    return blade([(cx, cy - r), (cx + k, cy - k), (cx + r, cy), (cx + k, cy + k), (cx, cy + r), (cx - k, cy + k), (cx - r, cy), (cx - k, cy - k)])


def stack(groups, sx, sy, drop_w, rim_w, line_w):
    """groups: one list of path strings per letter (the letter plus its blades).
    First a 3D drop under everything, then each letter in turn (rim, black outline, fill, shine)
    so every letter keeps its own outline where it overlaps the one before, like a painted piece."""
    shapes = [d for g in groups for d in g]
    def each(ds, attrs, extra=''):
        return ''.join(f'<path d="{d}" {attrs}{extra}/>' for d in ds)
    out = []
    for i in range(14, 0, -1):
        out.append(each(shapes, f'fill="{GOLD_DEEP}" stroke="{GOLD_DEEP}" stroke-width="{drop_w}" stroke-linejoin="round"',
                        f' transform="translate({i * sx:.1f} {i * sy:.1f})"'))
    for g in groups:
        out.append(each(g, f'fill="none" stroke="{GOLD}" stroke-width="{rim_w}" stroke-miterlimit="6"'))
        out.append(each(g, f'fill="none" stroke="{BLACK}" stroke-width="{line_w}" stroke-miterlimit="6"'))
        out.append(each(g, 'fill="url(#fill)"'))
        out.append(each(g, 'fill="url(#shine)"'))
    return out


def build(bg=None, w=1500, h=760):
    paths, boxes, end = letters()
    groups = [[p] + bl for p, bl in zip(paths, blades(boxes))]
    # Centre the piece horizontally.
    x0, x1 = min(b[0] for b in boxes) - 170, max(b[2] for b in boxes) + 110
    shift = (w - (x1 - x0)) / 2 - x0
    sparks = sparkle(boxes[3][2] + 30, boxes[3][1] - 40, 34) + ' ' + sparkle(boxes[0][0] + 10, boxes[0][1] + 60, 22)
    skew = f'translate({shift:.1f} 0) matrix(1 0 {SKEW} 1 {-SKEW * BASELINE:.1f} 0)'
    layers = stack(groups, 1.6, 1.9, 22, 34, 18)
    layers += [f'<path d="{sparks}" fill="{IVORY}"/>']
    defs = f'''<defs>
  <linearGradient id="fill" gradientUnits="userSpaceOnUse" x1="0" y1="{BASELINE - 380}" x2="0" y2="{BASELINE + 120}">
    <stop offset="0" stop-color="{IVORY}"/><stop offset="0.55" stop-color="{GOLD_LIGHT}"/><stop offset="1" stop-color="{GOLD}"/>
  </linearGradient>
  <linearGradient id="shine" gradientUnits="userSpaceOnUse" x1="0" y1="{BASELINE - 200}" x2="0" y2="{BASELINE - 150}">
    <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
  </linearGradient>
</defs>'''
    rect = f'<rect width="{w}" height="{h}" fill="{bg}"/>' if bg else ''
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">{defs}{rect}'
            f'<g transform="{skew}">{"".join(layers)}</g></svg>\n')


def icon():
    """App icon: the S with its blades, centred on black."""
    global LETTERS, BASELINE
    saved = LETTERS, BASELINE
    LETTERS, BASELINE = [('S', 620, 0, 0, -8)], 760
    paths, boxes, _ = letters()
    S = boxes[0]
    shapes = [paths[0], blade([(S[0] + 50, S[3] - 90), (S[0] - 120, S[3] + 10), (S[0] + 90, S[3] - 30)]),
              blade([(S[0] + 160, S[1] + 50), (S[0] + 80, S[1] - 90), (S[0] + 230, S[1] + 40)])]
    LETTERS, BASELINE = saved
    layers = stack([shapes], 2, 2.4, 26, 40, 22)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024"><defs>'
            f'<radialGradient id="glow" cx="0.5" cy="0.4" r="0.8"><stop offset="0" stop-color="#2B2824"/><stop offset="1" stop-color="{BLACK}"/></radialGradient>'
            f'<linearGradient id="fill" gradientUnits="userSpaceOnUse" x1="0" y1="250" x2="0" y2="800"><stop offset="0" stop-color="{IVORY}"/>'
            f'<stop offset="0.55" stop-color="{GOLD_LIGHT}"/><stop offset="1" stop-color="{GOLD}"/></linearGradient>'
            f'<linearGradient id="shine"><stop offset="0" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>'
            f'<rect width="1024" height="1024" fill="url(#glow)"/><g transform="translate(120 -10)">{"".join(layers)}</g></svg>\n')


os.makedirs(OUT, exist_ok=True)
for name, data in {'stripey-logo.svg': build(), 'stripey-logo-on-black.svg': build(BLACK), 'stripey-app-icon.svg': icon()}.items():
    with open(os.path.join(OUT, name), 'w') as fh:
        fh.write(data)
    print('wrote', name)
