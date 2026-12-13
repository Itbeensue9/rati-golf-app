"""Generates the placeholder Stripey Society logos as SVG files.

Text is converted to outlines (paths), so the SVGs look the same everywhere
without needing the font installed.

Run from the project root:  python3 branding/make_logos.py
Needs: pip install fonttools
"""
import math
import os

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

ROOT = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.join(ROOT, '..', 'node_modules', '@expo-google-fonts', 'playfair-display')
OUT = os.path.join(ROOT, 'svg')

GOLD = '#C9A96E'
GOLD_LIGHT = '#E4CB97'
GOLD_DARK = '#9C7F4A'
IVORY = '#F4EFE6'
BLACK = '#0A0A0A'


class Font:
    def __init__(self, path):
        self.f = TTFont(path)
        self.glyphs = self.f.getGlyphSet()
        self.cmap = self.f.getBestCmap()
        self.upm = self.f['head'].unitsPerEm

    def advance(self, ch, size, tracking=0.0):
        g = self.cmap[ord(ch)]
        return self.glyphs[g].width * size / self.upm + tracking * size

    def width(self, text, size, tracking=0.0):
        return sum(self.advance(c, size, tracking) for c in text) - tracking * size

    def glyph_path(self, ch, transform):
        """SVG path data for one character. transform maps font units to SVG."""
        pen = SVGPathPen(self.glyphs)
        self.glyphs[self.cmap[ord(ch)]].draw(TransformPen(pen, transform))
        return pen.getCommands()

    def text_path(self, text, x, y, size, tracking=0.0, anchor='start'):
        """Straight text with its baseline at y."""
        if anchor == 'middle':
            x -= self.width(text, size, tracking) / 2
        s = size / self.upm
        parts = []
        for c in text:
            if c != ' ':
                parts.append(self.glyph_path(c, (s, 0, 0, -s, x, y)))
            x += self.advance(c, size, tracking)
        return ' '.join(parts)

    def arc_text(self, text, cx, cy, r, size, center_deg, tracking=0.0, bottom=False):
        """Text set along a circle. center_deg: 0 = top, 180 = bottom (clockwise)."""
        s = size / self.upm
        total = self.width(text, size, tracking)
        # Top text reads clockwise on the outside; bottom text reads counter-clockwise, upright.
        direction = -1 if bottom else 1
        start = math.radians(center_deg) - direction * (total / 2) / r
        pos, parts = 0.0, []
        for c in text:
            adv = self.advance(c, size)  # glyph width without tracking
            a = start + direction * (pos + adv / 2) / r  # angle at the glyph's middle
            px, py = cx + r * math.sin(a), cy - r * math.cos(a)
            rot = a if not bottom else a + math.pi
            cos, sin = math.cos(rot), math.sin(rot)
            # Place glyph centered on (px, py): shift left by half its advance and down so the
            # cap height sits on the circle line.
            ox, oy = -adv / 2, (size * 0.36 if not bottom else size * 0.36)
            if c != ' ':
                # font units -> local (scale, flip y) -> rotate -> translate
                t = (s * cos, s * sin, s * sin, -s * cos,
                     px + ox * cos - oy * sin, py + ox * sin + oy * cos)
                parts.append(self.glyph_path(c, t))
            pos += adv + tracking * size
        return ' '.join(parts)


serif_bold = Font(os.path.join(FONTS, '700Bold', 'PlayfairDisplay_700Bold.ttf'))
serif = Font(os.path.join(FONTS, '600SemiBold', 'PlayfairDisplay_600SemiBold.ttf'))

GOLD_GRADIENT = f'''<linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="{GOLD_LIGHT}"/><stop offset="0.55" stop-color="{GOLD}"/><stop offset="1" stop-color="{GOLD_DARK}"/>
    </linearGradient>'''


def svg(w, h, body, bg=None):
    rect = f'<rect width="{w}" height="{h}" fill="{bg}"/>' if bg else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}"><defs>{GOLD_GRADIENT}</defs>{rect}{body}</svg>\n'


def monogram(cx, cy, size):
    """Interlocking SS: two serif S's overlapping, the front one outlined in black to read as woven."""
    dx = size * 0.17
    back = serif_bold.text_path('S', cx - dx, cy + size * 0.36, size, anchor='middle')
    front = serif_bold.text_path('S', cx + dx, cy + size * 0.36, size, anchor='middle')
    return (f'<path d="{back}" fill="{GOLD_DARK}"/>'
            f'<path d="{front}" fill="url(#gold)" stroke="{BLACK}" stroke-width="{size * 0.022:.1f}" paint-order="stroke"/>')


def crest(bg):
    W = 1024
    c = W / 2
    body = [
        f'<circle cx="{c}" cy="{c}" r="490" fill="{BLACK}"/>' if bg is None else '',
        f'<circle cx="{c}" cy="{c}" r="480" fill="none" stroke="url(#gold)" stroke-width="12"/>',
        f'<circle cx="{c}" cy="{c}" r="452" fill="none" stroke="{GOLD}" stroke-width="2.5"/>',
        f'<circle cx="{c}" cy="{c}" r="318" fill="none" stroke="{GOLD}" stroke-width="2.5"/>',
        f'<circle cx="{c}" cy="{c}" r="300" fill="none" stroke="url(#gold)" stroke-width="7"/>',
        f'<path d="{serif.arc_text("STRIPEY SOCIETY", c, c, 385, 60, 0, tracking=0.12)}" fill="url(#gold)"/>',
        f'<path d="{serif.arc_text("EST. 2026", c, c, 385, 50, 180, tracking=0.3, bottom=True)}" fill="url(#gold)"/>',
    ]
    # Small diamonds on the ring at 9 and 3 o'clock.
    for x in (c - 385, c + 385):
        body.append(f'<path d="M{x} {c - 14} L{x + 14} {c} L{x} {c + 14} L{x - 14} {c} Z" fill="{GOLD}"/>')
    body.append(monogram(c, c, 400))
    return svg(W, W, ''.join(body), bg)


def ball_and_flight(scale=1.0, ox=0.0, oy=0.0):
    """Golf ball bottom-left with ONE gold arc flying out to the top right."""
    def p(x, y):
        return f'{ox + x * scale:.1f} {oy + y * scale:.1f}'
    bx, by, br = 330, 700, 118
    dimples = ''.join(
        f'<circle cx="{ox + (bx + dx) * scale:.1f}" cy="{oy + (by + dy) * scale:.1f}" r="{9 * scale:.1f}" fill="#D9D2C5"/>'
        for dx, dy in [(-50, -40), (-10, -58), (32, -44), (-62, 2), (-22, -14), (20, -6), (58, -2), (-44, 42), (-2, 30), (40, 40)]
    )
    arc = (f'<path d="M{p(410, 610)} Q{p(560, 300)} {p(800, 230)}" fill="none" stroke="url(#flight)" '
           f'stroke-width="{30 * scale:.1f}" stroke-linecap="round"/>')
    flight = f'''<linearGradient id="flight" gradientUnits="userSpaceOnUse" x1="{ox + 410 * scale}" y1="{oy + 610 * scale}" x2="{ox + 800 * scale}" y2="{oy + 230 * scale}">
      <stop offset="0" stop-color="{GOLD_DARK}" stop-opacity="0.35"/><stop offset="0.6" stop-color="{GOLD}"/><stop offset="1" stop-color="{GOLD_LIGHT}"/>
    </linearGradient>'''
    ball = (f'<circle cx="{ox + bx * scale:.1f}" cy="{oy + by * scale:.1f}" r="{br * scale:.1f}" fill="{IVORY}"/>'
            f'{dimples}')
    return f'<defs>{flight}</defs>{arc}{ball}'


def app_icon():
    W = 1024
    bg = f'''<defs><radialGradient id="glow" cx="0.7" cy="0.25" r="0.9">
      <stop offset="0" stop-color="#2B2824"/><stop offset="1" stop-color="{BLACK}"/></radialGradient></defs>
      <rect width="{W}" height="{W}" fill="url(#glow)"/>'''
    return svg(W, W, bg + ball_and_flight())


def android_foreground():
    # Android crops icons to a circle; keep the art in the middle 66%.
    return svg(1024, 1024, ball_and_flight(scale=0.66, ox=174, oy=174))


def wordmark(color):
    W, H = 1600, 360
    body = [
        f'<path d="{serif.text_path("Stripey Society", W / 2, 210, 150, anchor="middle")}" fill="{color}"/>',
        f'<rect x="{W / 2 - 300}" y="262" width="600" height="2" fill="{GOLD}"/>',
        f'<path d="{serif.text_path("EST. 2026", W / 2, 320, 36, tracking=0.35, anchor="middle")}" fill="{GOLD}"/>',
    ]
    return svg(W, H, ''.join(body))


os.makedirs(OUT, exist_ok=True)
files = {
    'crest.svg': crest(None),
    'crest-on-black.svg': crest(BLACK),
    'app-icon.svg': app_icon(),
    'android-foreground.svg': android_foreground(),
    'wordmark-ivory.svg': wordmark(IVORY),
    'wordmark-black.svg': wordmark(BLACK),
}
for name, data in files.items():
    with open(os.path.join(OUT, name), 'w') as fh:
        fh.write(data)
    print('wrote', name)
