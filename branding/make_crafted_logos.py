"""Crafted Stripey Society logos: bolder, tighter, a little rough, so they feel made by hand.

1. Clubhouse: heavy, tightly kerned lowercase serif "stripey" with a golf ball for the dot of the i.
2. Signature: a coach's-signature script "Stripey" with an underline that finishes as a ball flight.
3. Patch: condensed STRIPEY in a stitched badge, like a woven hat or bag patch.

A soft print texture (slightly uneven edges and tiny ink gaps) is added with SVG filters.
Fonts (SIL Open Font License, in branding/fonts/): Fraunces, Yellowtail, Anton, Oswald.
Run from the project root:  python3 branding/make_crafted_logos.py   (needs: pip install fonttools)
"""
import os

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, 'svg')
IVORY, GOLD, BLACK, CREAM = '#F2EBDD', '#C9A96E', '#0A0A0A', '#EFE7D6'


class Font:
    def __init__(self, name):
        f = TTFont(os.path.join(ROOT, 'fonts', name))
        self.g, self.cmap, self.upm = f.getGlyphSet(), f.getBestCmap(), f['head'].unitsPerEm
        self.kern = {}

    def glyph(self, ch):
        return self.g[self.cmap[ch if isinstance(ch, int) else ord(ch)]]

    def layout(self, text, size, tracking=0.0, kerns=None):
        """Returns [(char, x)] and total width. kerns: {index: extra x before that letter, in em}."""
        x, out = 0.0, []
        for n, c in enumerate(text):
            x += (kerns or {}).get(n, 0) * size
            out.append((c, x))
            x += self.glyph(c).width * size / self.upm + tracking * size
        return out, x - tracking * size

    def path(self, ch, x, y, size, skew=0.0):
        s = size / self.upm
        pen = SVGPathPen(self.g)
        self.glyph(ch).draw(TransformPen(pen, (s, 0, -skew * s, -s, x, y)))
        return pen.getCommands()

    def bounds(self, ch, size):
        bp = BoundsPen(self.g)
        self.glyph(ch).draw(bp)
        s = size / self.upm
        x0, y0, x1, y1 = bp.bounds
        return x0 * s, -y1 * s, x1 * s, -y0 * s

    def text(self, text, cx, y, size, tracking=0.0, kerns=None, skew=0.0):
        items, w = self.layout(text, size, tracking, kerns)
        x0 = cx - w / 2
        return ' '.join(self.path(c, x0 + x, y, size, skew) for c, x in items if c != ' '), x0, w, items


FRAUNCES = Font('Fraunces_900Black.ttf')
SCRIPT = Font('Yellowtail_400Regular.ttf')
ANTON = Font('Anton_400Regular.ttf')
OSWALD = Font('Oswald_600SemiBold.ttf')

# Print texture: wobble the edges a touch, then knock out tiny specks of ink.
FILTER = '''<filter id="{id}" x="-5%" y="-5%" width="110%" height="110%">
<feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="{seed}" result="warp"/>
<feDisplacementMap in="SourceGraphic" in2="warp" scale="{wobble}" xChannelSelector="R" yChannelSelector="G" result="wobbled"/>
<feTurbulence type="fractalNoise" baseFrequency="0.45" numOctaves="3" seed="{seed2}" result="grain"/>
<feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -9 {cut}" result="specks"/>
<feComposite in="wobbled" in2="specks" operator="in"/>
</filter>'''


def defs(id_, wobble=4, cut=6.2, seed=7):
    return FILTER.format(id=id_, wobble=wobble, cut=cut, seed=seed, seed2=seed + 4)


def svg(w, h, body, bg, d):
    rect = f'<rect width="{w}" height="{h}" fill="{bg}"/>' if bg else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}"><defs>{d}</defs>{rect}{body}</svg>\n'


W, H = 1500, 750


def ball(cx, cy, r, ink, bg):
    """A golf ball: solid circle with a few dimples cut in."""
    pts = [(-0.42, -0.28), (-0.12, -0.5), (0.2, -0.46), (0.48, -0.22), (-0.55, 0.05), (-0.25, -0.12), (0.06, -0.18), (0.34, 0.04),
           (-0.38, 0.32), (-0.08, 0.16), (0.2, 0.32), (0.5, 0.28), (-0.12, 0.5), (0.16, 0.58)]
    dots = ''.join(f'<circle cx="{cx + dx * r:.1f}" cy="{cy + dy * r:.1f}" r="{r * 0.075:.1f}" fill="{bg}" opacity="0.55"/>' for dx, dy in pts)
    return f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="{ink}"/>{dots}'


def clubhouse(bg=None, ink=IVORY, accent=GOLD):
    """Heavy lowercase serif, tight kerning, dotless i with a golf ball sitting over it."""
    size, base = 300, 450
    word = 'strıpey'
    kerns = {1: -0.035, 2: -0.02, 3: -0.01, 4: -0.02, 5: -0.03, 6: -0.045}
    d, x0, w, items = FRAUNCES.text(word, W / 2, base, size, tracking=-0.02, kerns=kerns)
    ci, xi = items[3]
    bx0, by0, bx1, _ = FRAUNCES.bounds(ci, size)
    cx, r = x0 + xi + (bx0 + bx1) / 2 + 4, 36
    hole = bg or BLACK
    soc, sx0, sw, _ = OSWALD.text('SOCIETY', W / 2, base + 150, 46, tracking=0.42)
    left, right, ry = W / 2 - w / 2 + 10, W / 2 + w / 2 - 10, base + 133
    body = (f'<g filter="url(#tex1)"><path d="{d}" fill="{ink}"/>{ball(cx, base + by0 - r - 20, r, ink, hole)}'
            f'<rect x="{left:.0f}" y="{ry:.0f}" width="{sx0 - 30 - left:.0f}" height="6" fill="{accent}"/>'
            f'<rect x="{sx0 + sw + 30:.0f}" y="{ry:.0f}" width="{right - sx0 - sw - 30:.0f}" height="6" fill="{accent}"/>'
            f'<path d="{soc}" fill="{accent}"/></g>')
    return svg(W, H, body, bg, defs('tex1', wobble=3.5, cut=7.3))


def signature(bg=None, ink=IVORY, accent=GOLD):
    """Script, as if signed, with an underline swash that becomes a ball flight and lands as a ball."""
    size, base = 330, 440
    d, x0, w, _ = SCRIPT.text('Stripey', W / 2 - 10, base, size)
    sx, sy = x0 + 40, base + 70
    ex, ey = x0 + w + 70, base - 150
    swash = (f'<path d="M{sx:.0f} {sy:.0f} C{sx + w * 0.4:.0f} {sy + 34:.0f} {ex - 260:.0f} {sy + 10:.0f} {ex:.0f} {ey:.0f}" '
             f'fill="none" stroke="{accent}" stroke-width="9" stroke-linecap="round"/>'
             f'<circle cx="{ex + 26:.0f}" cy="{ey - 34:.0f}" r="17" fill="{accent}"/>')
    soc, _, _, _ = OSWALD.text('SOCIETY', W / 2, base + 170, 44, tracking=0.55)
    body = f'<g filter="url(#tex2)"><path d="{d}" fill="{ink}"/>{swash}<path d="{soc}" fill="{ink}" opacity="0.85"/></g>'
    return svg(W, H, body, bg, defs('tex2', wobble=3, cut=7.4))


def patch(bg=None, ink=IVORY, accent=GOLD):
    """Condensed caps in a stitched rounded badge, with small side text."""
    cx, cy, pw, ph = W / 2, H / 2, 1060, 440
    d, x0, w, _ = ANTON.text('STRIPEY', cx, cy + 92, 250, tracking=0.03)
    soc, _, sw, _ = OSWALD.text('SOCIETY', cx, cy + 168, 40, tracking=0.6)
    top, _, _, _ = OSWALD.text('GOLF  ·  DRIVER  ·  CLUB', cx, cy - 152, 30, tracking=0.45)
    rx = 60
    body = (f'<g filter="url(#tex3)">'
            f'<rect x="{cx - pw / 2}" y="{cy - ph / 2}" width="{pw}" height="{ph}" rx="{rx}" fill="none" stroke="{accent}" stroke-width="10"/>'
            f'<rect x="{cx - pw / 2 + 22}" y="{cy - ph / 2 + 22}" width="{pw - 44}" height="{ph - 44}" rx="{rx - 18}" fill="none" stroke="{accent}" stroke-width="3.5" stroke-dasharray="16 11"/>'
            f'<path d="{top}" fill="{accent}"/><path d="{d}" fill="{ink}"/>'
            f'<line x1="{cx - sw / 2 - 150:.0f}" y1="{cy + 154}" x2="{cx - sw / 2 - 36:.0f}" y2="{cy + 154}" stroke="{accent}" stroke-width="4"/>'
            f'<line x1="{cx + sw / 2 + 36:.0f}" y1="{cy + 154}" x2="{cx + sw / 2 + 150:.0f}" y2="{cy + 154}" stroke="{accent}" stroke-width="4"/>'
            f'<path d="{soc}" fill="{accent}"/></g>')
    return svg(W, H, body, bg, defs('tex3', wobble=3, cut=7.2))


def icon():
    """App icon: the heavy serif s with the golf-ball dot, on warm black with a little texture."""
    size = 760
    d, x0, w, _ = FRAUNCES.text('s', 512 - 85, 720, size)
    body = (f'<rect width="1024" height="1024" fill="{BLACK}"/>'
            f'<g filter="url(#texi)"><path d="{d}" fill="{IVORY}"/>{ball(512 - 45 + w / 2 + 40, 350, 56, GOLD, BLACK)}</g>')
    return svg(1024, 1024, body, None, defs('texi', wobble=3, cut=7.4))


def android_foreground():
    size = 520
    d, x0, w, _ = FRAUNCES.text('s', 512 - 28, 640, size)
    return svg(1024, 1024, f'<g filter="url(#texa)"><path d="{d}" fill="{IVORY}"/>{ball(512 + w / 2 + 34, 400, 42, GOLD, BLACK)}</g>',
               None, defs('texa', wobble=4, cut=7.4))


def sharp(svg_text):
    """Crisp version: same artwork without the print texture (clean, sharp edges)."""
    import re
    svg_text = re.sub(r' filter="url\(#[^)]+\)"', '', svg_text)
    return re.sub(r'<filter id=.*?</filter>', '', svg_text, flags=re.S)


def main():
    os.makedirs(OUT, exist_ok=True)
    files = {}
    for key, fn in {'clubhouse': clubhouse, 'signature': signature, 'patch': patch}.items():
        files[f'crafted-{key}.svg'] = fn()
        files[f'crafted-{key}-on-black.svg'] = fn(BLACK)
        files[f'crafted-{key}-on-cream.svg'] = fn(CREAM, BLACK, '#8A6A34')
    files['crafted-app-icon.svg'] = icon()
    files['crafted-android-foreground.svg'] = android_foreground()
    for name, data in files.items():
        with open(os.path.join(OUT, name), 'w') as fh:
            fh.write(data)
        print('wrote', name)

    # Sharp (no texture) versions of the clubhouse logo and icon, used in the app and the social pack
    for name in ['crafted-clubhouse.svg', 'crafted-clubhouse-on-black.svg', 'crafted-clubhouse-on-cream.svg',
                 'crafted-app-icon.svg', 'crafted-android-foreground.svg']:
        out = name.replace('crafted-', 'sharp-')
        with open(os.path.join(OUT, out), 'w') as fh:
            fh.write(sharp(files[name]))
        print('wrote', out)


if __name__ == '__main__':
    main()
