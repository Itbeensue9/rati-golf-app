// Builds the Stripey Society social pack (PNG) from the sharp clubhouse logo.
// Run from the project root:  python3 branding/make_crafted_logos.py && node branding/make_social_pack.mjs
// Needs Playwright with a Chromium browser available to Node.
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = join(ROOT, 'social-pack');
mkdirSync(OUT, { recursive: true });

const C = { black: '#0A0A0A', ivory: '#F2EBDD', gold: '#C9A96E', cream: '#EFE7D6', goldDark: '#8A6A34', charcoal: '#161513' };
const b64 = (f) => readFileSync(join(ROOT, 'fonts', f)).toString('base64');
const fonts = `@font-face{font-family:Fraunces;font-weight:900;src:url(data:font/ttf;base64,${b64('Fraunces_900Black.ttf')})}
@font-face{font-family:Oswald;font-weight:600;src:url(data:font/ttf;base64,${b64('Oswald_600SemiBold.ttf')})}`;

const svgFile = (f) => readFileSync(join(ROOT, 'svg', f), 'utf8');
// The wordmark, cropped tight to its artwork, so layouts can size it by width.
const logo = (file) => svgFile(file).replace(/viewBox="[^"]+" width="\d+" height="\d+"/, 'viewBox="239 199 1032 412" width="100%" height="100%"');
const LOGO_IVORY = logo('sharp-clubhouse.svg');
const LOGO_BLACK = svgFile('sharp-clubhouse-on-cream.svg').replace(/<rect width="1500" height="750" fill="[^"]+"\/>/, '')
  .replace(/viewBox="[^"]+" width="\d+" height="\d+"/, 'viewBox="239 199 1032 412" width="100%" height="100%"');
// The "s + ball" mark on its own (no background square).
const MARK = svgFile('sharp-app-icon.svg').replace(/<rect width="1024" height="1024" fill="[^"]+"\/>/, '')
  .replace(/viewBox="[^"]+" width="\d+" height="\d+"/, 'viewBox="237 284 538 457" width="100%" height="100%"');

const ratio = 1032 / 412;
const markRatio = 538 / 457;
const box = (svg, w, r = ratio) => `<div style="width:${w}px;height:${w / r}px">${svg}</div>`;
const small = (t, size, color = C.gold, spacing = 0.42) =>
  `<div style="font:600 ${size}px Oswald;letter-spacing:${spacing}em;color:${color};text-transform:uppercase;margin-right:-${spacing}em">${t}</div>`;
const big = (t, size, color = C.ivory) => `<div style="font:900 ${size}px/0.95 Fraunces;color:${color};letter-spacing:-0.02em;text-align:center">${t}</div>`;
const rule = (w, color = C.gold) => `<div style="width:${w}px;height:4px;background:${color}"></div>`;
const page = (w, h, bg, inner, extra = '') => `<html><head><style>${fonts}
body{margin:0;width:${w}px;height:${h}px;background:${bg};display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden;position:relative}
${extra}</style></head><body>${inner}</body></html>`;
const glow = 'radial-gradient(ellipse at 50% 42%, #24211D 0%, #0A0A0A 68%)';
const corner = (t, color = C.gold) => `<div style="position:absolute;bottom:56px;left:0;right:0;display:flex;justify-content:center">${small(t, 26, color, 0.5)}</div>`;

const pages = {
  // Profile picture: the mark, centred and inside the circle crop.
  'profile-picture': [1080, 1080, page(1080, 1080, C.black, box(MARK, 470, markRatio))],
  'profile-picture-gold': [1080, 1080, page(1080, 1080, C.gold,
    box(MARK.replaceAll('#F2EBDD', C.black).replaceAll('#C9A96E', C.ivory), 470, markRatio))],
  // Logo posts.
  'post-logo-black': [1080, 1080, page(1080, 1080, glow, box(LOGO_IVORY, 760))],
  'post-logo-cream': [1080, 1080, page(1080, 1080, C.cream, box(LOGO_BLACK, 760))],
  // Launch post (4:5).
  'post-coming-soon': [1080, 1350, page(1080, 1350, glow,
    `${box(LOGO_IVORY, 640)}<div style="height:120px"></div>${big('Coming soon.', 120)}<div style="height:46px"></div>
     ${small('Courses · Community · Coach Q&amp;A', 30, C.gold, 0.3)}`
    + corner('Coach Rati'))],
  'post-the-app': [1080, 1350, page(1080, 1350, C.cream,
    `${small('The app', 30, C.goldDark)}<div style="height:40px"></div>${big('Learn it.<br>Ask it.<br>Hit it.', 150, C.black)}
     <div style="height:90px"></div>${rule(120, C.goldDark)}<div style="height:90px"></div>${box(LOGO_BLACK, 420)}`)],
  // Story (9:16).
  'story-coming-soon': [1080, 1920, page(1080, 1920, glow,
    `${box(LOGO_IVORY, 760)}<div style="height:150px"></div>${big('Coming<br>soon.', 150)}<div style="height:70px"></div>
     ${small('Courses · Community · Coach Q&amp;A', 30, C.gold, 0.3)}`
    + `<div style="position:absolute;bottom:150px;left:0;right:0;display:flex;justify-content:center">${small('Coach Rati', 28, C.gold, 0.5)}</div>`)],
  'story-blank': [1080, 1920, page(1080, 1920, C.black,
    `<div style="position:absolute;top:150px;left:0;right:0;display:flex;justify-content:center">${box(LOGO_IVORY, 360)}</div>
     <div style="position:absolute;bottom:150px;left:0;right:0;display:flex;justify-content:center">${box(MARK, 90, markRatio)}</div>`)],
};
// Story highlight covers: mark-style icons with one word, kept inside the centre circle.
for (const [name, label] of [['courses', 'Courses'], ['drills', 'Drills'], ['q-and-a', 'Q&amp;A'], ['members', 'Members']]) {
  pages[`highlight-${name}`] = [1080, 1920, page(1080, 1920, C.black,
    `<div style="width:620px;height:620px;border-radius:50%;background:${C.charcoal};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:40px">
       ${box(MARK, 210, markRatio)}${small(label, 54, C.gold, 0.28)}</div>`)];
}
// Banners. YouTube keeps everything inside its 1546x423 safe area.
pages['x-header'] = [1500, 500, page(1500, 500, glow, `<div style="display:flex;align-items:center;gap:70px;margin-left:220px">
  ${box(LOGO_IVORY, 560)}<div style="width:3px;height:150px;background:${C.gold};opacity:.6"></div>${small('Courses<br>Community<br>Coach Q&amp;A', 28, C.gold, 0.3)}</div>`)];
pages['youtube-banner'] = [2560, 1440, page(2560, 1440, glow, `<div style="display:flex;align-items:center;gap:90px">
  ${box(LOGO_IVORY, 800)}<div style="width:4px;height:200px;background:${C.gold};opacity:.6"></div>${small('Courses<br>Community<br>Coach Q&amp;A', 40, C.gold, 0.3)}</div>`)];
pages['facebook-cover'] = [1640, 624, page(1640, 624, glow, box(LOGO_IVORY, 640))];
// Brand board: logo, mark, colours and type.
const sw = (hex, name) => `<div style="display:flex;flex-direction:column;gap:14px"><div style="width:220px;height:140px;background:${hex};border:1px solid #2a2824"></div>
  ${small(name, 20, C.ivory, 0.2)}<div style="font:600 20px Oswald;color:#8E887E;letter-spacing:.1em">${hex}</div></div>`;
pages['brand-board'] = [1920, 1080, page(1920, 1080, C.black, `
  <div style="display:grid;grid-template-columns:1.25fr 1fr;gap:80px;width:1680px;align-items:center">
    <div style="display:flex;flex-direction:column;gap:70px">${small('Stripey Society · Brand', 24, C.gold, 0.4)}${box(LOGO_IVORY, 820)}
      <div style="display:flex;gap:30px">${sw(C.black, 'Black')}${sw(C.ivory, 'Ivory')}${sw(C.gold, 'Gold')}${sw(C.cream, 'Cream')}</div></div>
    <div style="display:flex;flex-direction:column;gap:60px;align-items:flex-start">
      <div style="width:300px;height:300px;background:${C.charcoal};border-radius:68px;display:flex;align-items:center;justify-content:center">${box(MARK, 170, markRatio)}</div>
      <div>${big('Fraunces Black', 64)}<div style="font:600 22px Oswald;color:#8E887E;letter-spacing:.2em;margin-top:12px">HEADLINES AND THE WORDMARK</div></div>
      <div><div style="font:600 46px Oswald;color:${C.ivory};letter-spacing:.3em">OSWALD SEMIBOLD</div><div style="font:600 22px Oswald;color:#8E887E;letter-spacing:.2em;margin-top:12px">LABELS, SMALL CAPS, SOCIETY</div></div>
    </div></div>`)];

const browser = await chromium.launch();
for (const [name, [w, h, html]] of Object.entries(pages)) {
  const p = await browser.newPage({ viewport: { width: w, height: h } });
  await p.setContent(html);
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: join(OUT, `stripey-${name}.png`) });
  await p.close();
  console.log('wrote', `stripey-${name}.png`);
}
await browser.close();
