"""Minimal, high-end Stripey Society logos (serif wordmark, monogram, clean sans).

Ivory and champagne gold on black, lots of space, one thin ball-flight arc as the only mark.
Text is converted to outlines so the SVGs look the same everywhere.

Fonts: Playfair Display and Inter (SIL Open Font License), from node_modules/@expo-google-fonts.
Run from the project root:  python3 branding/make_minimal_logos.py   (needs: pip install fonttools)
"""
import os

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

ROOT = os.path.dirname(os.path.abspath(__file__))
NM = os.path.join(ROOT, '..', 'node_modules', '@expo-google-fonts')
OUT = os.path.join(ROOT, 'svg')

GOLD, GOLD_LIGHT, GOLD_DARK = '#C9A96E', '#E4CB97', '#9C7F4A'
IVORY, BLACK = '#F4EFE6', '#0A0A0A'


class Font:
    def __init__(self, *parts):
        f = TTFont(os.path.join(NM, *parts))
        self.glyphs, self.cmap, self.upm = f.getGlyphSet(), f.getBestCmap(), f['head'].unitsPerEm

    def advance(self, ch, size, tracking=0.0):
        return self.glyphs[self.cmap[ord(ch)]].width * size / self.upm + tracking * size

    def width(self, text, size, tracking=0.0):
        return sum(self.advance(c, size, tracking) for c in text) - tracking * size

    def text(self, text, x, y, size, tracking=0.0, anchor='middle'):
        if anchor == 'middle':
            x -= self.width(text, size, tracking) / 2
        s, parts = size / self.upm, []
        for c in text:
            if c != ' ':
                pen = SVGPathPen(self.glyphs)
                self.glyphs[self.cmap[ord(c)]].draw(TransformPen(pen, (s, 0, 0, -s, x, y)))
                parts.append(pen.getCommands())
            x += self.advance(c, size, tracking)
        return ' '.join(parts)


SERIF = Font('playfair-display', '500Medium', 'PlayfairDisplay_500Medium.ttf')
SERIF_IT = Font('playfair-display', '400Regular_Italic', 'PlayfairDisplay_400Regular_Italic.ttf')
SANS = Font('inter', '500Medium', 'Inter_500Medium.ttf')
SANS_LIGHT = Font('inter', '300Light', 'Inter_300Light.ttf')

GRAD = (f'<linearGradient id="{{id}}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{GOLD_LIGHT}"/>'
        f'<stop offset="1" stop-color="{GOLD_DARK}"/></linearGradient>')


def arc(x0, y0, x1, y1, lift, width, color, dot=True):
    """One thin ball-flight line: rises from (x0, y0) and lands softly at (x1, y1), with a small ball."""
    cx = x0 + (x1 - x0) * 0.62
    d = f'<path d="M{x0:.0f} {y0:.0f} Q{cx:.0f} {min(y0, y1) - lift:.0f} {x1:.0f} {y1:.0f}" fill="none" stroke="{color}" stroke-width="{width}" stroke-linecap="round"/>'
    if dot:
        d += f'<circle cx="{x1:.0f}" cy="{y1:.0f}" r="{width * 2.3:.1f}" fill="{color}"/>'
    return d


def svg(w, h, body, bg=None, defs=''):
    rect = f'<rect width="{w}" height="{h}" fill="{bg}"/>' if bg else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}"><defs>{defs}</defs>{rect}{body}</svg>\n'


W, H = 1500, 750


def serif_wordmark(bg=None, ink=IVORY):
    """Option 1: spaced serif STRIPEY, hairline rule, small spaced SOCIETY, a ball-flight arc above."""
    cx, base = W / 2, 430
    word = SERIF.text('STRIPEY', cx, base, 190, tracking=0.16)
    half = SERIF.width('STRIPEY', 190, 0.16) / 2
    soc = SANS.text('SOCIETY', cx, base + 120, 44, tracking=0.62)
    sw = SANS.width('SOCIETY', 44, 0.62) / 2
    rule_y = base + 104
    body = (f'<path d="{word}" fill="{ink}"/>'
            f'<line x1="{cx - half:.0f}" y1="{rule_y:.0f}" x2="{cx - sw - 40:.0f}" y2="{rule_y:.0f}" stroke="{GOLD_DARK}" stroke-width="2.5"/>'
            f'<line x1="{cx + sw + 40:.0f}" y1="{rule_y:.0f}" x2="{cx + half:.0f}" y2="{rule_y:.0f}" stroke="{GOLD_DARK}" stroke-width="2.5"/>'
            f'<path d="{soc}" fill="{GOLD}"/>'
            + arc(cx - half + 30, base - 190, cx + half - 60, base - 215, 85, 3, GOLD))
    return svg(W, H, body, bg, GRAD.format(id='g1').replace('x2="0" y2="1"', 'x2="1" y2="0"'))


def monogram(bg=None, ink=IVORY):
    """Option 2: thin gold ring with an italic serif S and a ball flight crossing it; name spaced below."""
    cx, cy, r = W / 2, 290, 190
    s = SERIF_IT.text('S', cx + 6, cy + 92, 290)
    name = SANS.text('STRIPEY SOCIETY', cx, cy + r + 140, 46, tracking=0.55)
    body = (f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="url(#g2)" stroke-width="3"/>'
            f'<path d="{s}" fill="{ink}"/>'
            + arc(cx - r * 0.82, cy + r * 0.5, cx + r * 0.62, cy - r * 0.62, 90, 3, GOLD)
            + f'<path d="{name}" fill="{GOLD}"/>')
    return svg(W, H, body, bg, GRAD.format(id='g2'))


def sans_wordmark(bg=None, ink=IVORY):
    """Option 3: light, widely spaced sans STRIPEY with a small italic serif 'Society' and a short arc."""
    cx, base = W / 2, 420
    word = SANS_LIGHT.text('STRIPEY', cx, base, 150, tracking=0.42)
    half = SANS_LIGHT.width('STRIPEY', 150, 0.42) / 2
    soc = SERIF_IT.text('Society', cx, base + 120, 78)
    body = (f'<path d="{word}" fill="{ink}"/><path d="{soc}" fill="{GOLD}"/>'
            + arc(cx - half - 130, base - 10, cx - half + 50, base - 185, 40, 3, GOLD))
    return svg(W, H, body, bg)


def icon(variant):
    """App icon: the monogram ring and S, centred, on a soft charcoal glow."""
    c, r = 512, 300
    s = SERIF_IT.text('S', c + 10, c + 150, 470)
    ring = f'<circle cx="{c}" cy="{c}" r="{r}" fill="none" stroke="url(#gi)" stroke-width="7"/>' if variant == 'ring' else ''
    body = (f'<rect width="1024" height="1024" fill="url(#glow)"/>{ring}<path d="{s}" fill="{IVORY}"/>'
            + arc(c - r * 0.82, c + r * 0.5, c + r * 0.62, c - r * 0.62, 140, 7, GOLD))
    defs = (GRAD.format(id='gi') + f'<radialGradient id="glow" cx="0.5" cy="0.42" r="0.75"><stop offset="0" stop-color="#2B2824"/>'
            f'<stop offset="1" stop-color="{BLACK}"/></radialGradient>')
    return svg(1024, 1024, body, None, defs)


def android_foreground():
    """Android adaptive icon foreground: S and arc only, inside the safe zone, transparent."""
    c, r = 512, 210
    s = SERIF_IT.text('S', c + 7, c + 105, 330)
    return svg(1024, 1024, f'<path d="{s}" fill="{IVORY}"/>' + arc(c - r * 0.82, c + r * 0.5, c + r * 0.62, c - r * 0.62, 100, 5, GOLD))


os.makedirs(OUT, exist_ok=True)
files = {}
for key, fn in {'serif': serif_wordmark, 'monogram': monogram, 'sans': sans_wordmark}.items():
    files[f'minimal-{key}.svg'] = fn()
    files[f'minimal-{key}-on-black.svg'] = fn(BLACK)
    files[f'minimal-{key}-black-ink.svg'] = fn(None, BLACK)  # for white backgrounds
files['minimal-app-icon.svg'] = icon('ring')
files['minimal-android-foreground.svg'] = android_foreground()
for name, data in files.items():
    with open(os.path.join(OUT, name), 'w') as fh:
        fh.write(data)
    print('wrote', name)
