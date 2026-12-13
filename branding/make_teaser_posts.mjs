// "Coming soon" Instagram carousel and story, built from real app screenshots in branding/app-screens/.
// Run from the project root:  node branding/make_teaser_posts.mjs   (needs Playwright with Chromium)
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = join(ROOT, 'teaser-posts');
mkdirSync(OUT, { recursive: true });

const C = { black: '#0A0A0A', ivory: '#F2EBDD', gold: '#C9A96E', cream: '#EFE7D6', goldDark: '#8A6A34' };
const b64 = (p) => readFileSync(p).toString('base64');
const font = (f) => `data:font/ttf;base64,${b64(join(ROOT, 'fonts', f))}`;
const img = (f) => `data:image/png;base64,${b64(join(ROOT, 'app-screens', f))}`;
const svg = (f) => readFileSync(join(ROOT, 'svg', f), 'utf8').replace(/viewBox="[^"]+" width="\d+" height="\d+"/, 'viewBox="239 199 1032 412" width="100%" height="100%"');
const LOGO = svg('sharp-clubhouse.svg');
const LOGO_DARK = svg('sharp-clubhouse-on-cream.svg').replace(/<rect width="1500" height="750" fill="[^"]+"\/>/, '');

const css = `@font-face{font-family:Fraunces;font-weight:900;src:url(${font('Fraunces_900Black.ttf')})}
@font-face{font-family:Oswald;font-weight:600;src:url(${font('Oswald_600SemiBold.ttf')})}
*{box-sizing:border-box}body{margin:0;overflow:hidden;position:relative;font-family:Oswald}
.label{font:600 26px Oswald;letter-spacing:.42em;text-transform:uppercase}
.h{font:900 92px/1 Fraunces;letter-spacing:-.025em;margin:0}
.phone{position:absolute;border-radius:64px;padding:14px;background:#1b1a18;box-shadow:0 40px 90px rgba(0,0,0,.55),0 0 0 2px #2c2a26}
.phone img{display:block;width:100%;border-radius:52px}
.laptop{position:absolute}.laptop .screen{background:#1b1a18;border-radius:22px 22px 0 0;padding:14px;box-shadow:0 30px 80px rgba(0,0,0,.35)}
.laptop img{display:block;width:100%;border-radius:8px}.laptop .base{height:26px;background:linear-gradient(#cfc8ba,#a39c8f);border-radius:0 0 26px 26px;margin:0 -50px}
.glow{background:radial-gradient(ellipse at 50% 30%, #25221E 0%, #0A0A0A 70%)}`;
const page = (w, h, cls, inner) => `<html><head><style>${css}</style></head><body class="${cls}" style="width:${w}px;height:${h}px">${inner}</body></html>`;
const logo = (w, dark = false) => `<div style="width:${w}px;height:${w / 2.505}px">${dark ? LOGO_DARK : LOGO}</div>`;
const phone = (file, w, x, y, rot = 0) => `<div class="phone" style="width:${w}px;left:${x}px;top:${y}px;transform:rotate(${rot}deg)"><img src="${img(file)}"></div>`;
const footer = (n, dark) => `<div class="label" style="position:absolute;bottom:52px;left:80px;right:80px;display:flex;justify-content:space-between;font-size:20px;color:${dark ? C.goldDark : C.gold}"><span>Stripey Society</span><span>${n} / 5</span></div>`;

const slides = {
  '1-hook': page(1080, 1350, 'glow', `
    <div style="position:absolute;top:150px;left:90px;right:90px">
      <div class="label" style="color:${C.gold}">Coach Rati</div>
      <p class="h" style="color:${C.ivory};margin-top:40px;font-size:104px">I'm building something for golfers who want to hit it further.</p>
    </div>
    <div style="position:absolute;bottom:200px;left:90px;display:flex;align-items:flex-end;justify-content:space-between;right:90px">
      ${logo(420)}
      <div class="label" style="color:${C.black};background:${C.gold};padding:18px 30px;border-radius:999px;margin-right:-.42em;font-size:24px">Coming soon</div>
    </div>${footer(1)}`),
  '2-courses': page(1080, 1350, '', `<div style="position:absolute;inset:0;background:${C.cream}"></div>
    <div style="position:absolute;top:110px;left:90px;right:90px">
      <div class="label" style="color:${C.goldDark}">01 · Courses</div>
      <p class="h" style="color:${C.black};margin-top:28px;font-size:84px">Step-by-step courses.<br>Starting with driver.</p>
    </div>
    ${phone('m-course.png', 470, 305, 560)}${footer(2, true)}`),
  '3-ask': page(1080, 1350, 'glow', `
    <div style="position:absolute;top:110px;left:90px;right:90px">
      <div class="label" style="color:${C.gold}">02 · Ask Coach Rati</div>
      <p class="h" style="color:${C.ivory};margin-top:28px">Post your swing.<br>I answer it myself.</p>
    </div>
    ${phone('m-post.png', 470, 305, 560)}${footer(3)}`),
  '4-anywhere': page(1080, 1350, '', `<div style="position:absolute;inset:0;background:${C.cream}"></div>
    <div style="position:absolute;top:110px;left:90px;right:90px">
      <div class="label" style="color:${C.goldDark}">03 · Anywhere</div>
      <p class="h" style="color:${C.black};margin-top:28px">On your phone.<br>On your computer.</p>
    </div>
    <div class="laptop" style="left:60px;top:590px;width:860px"><div class="screen"><img src="${img('d-lesson-2x.png')}"></div><div class="base"></div></div>
    ${phone('m-lesson.png', 270, 760, 700)}${footer(4, true)}`),
  '5-cta': page(1080, 1350, 'glow', `
    <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 90px">
      ${logo(560)}
      <p class="h" style="color:${C.ivory};margin-top:110px;font-size:120px">Coming soon.</p>
      <div style="width:120px;height:4px;background:${C.gold};margin:70px 0"></div>
      <div class="label" style="color:${C.gold};font-size:30px;letter-spacing:.3em;margin-right:-.3em">Comment “Driver”<br><span style="color:${C.ivory}">for early access</span></div>
    </div>${footer(5)}`),
};
const stories = {
  'story-coming-soon': page(1080, 1920, 'glow', `
    <div style="position:absolute;top:170px;left:0;right:0;display:flex;flex-direction:column;align-items:center">
      ${logo(560)}<p class="h" style="color:${C.ivory};margin-top:70px;font-size:120px">Coming soon.</p>
    </div>
    ${phone('m-home.png', 430, 150, 760, -6)}${phone('m-post.png', 430, 500, 820, 6)}
    <div style="position:absolute;bottom:120px;left:0;right:0;text-align:center" class="label"><span style="color:${C.gold};font-size:28px">Comment “Driver” on my latest post</span></div>`),
};

const browser = await chromium.launch();
for (const [name, html] of Object.entries({ ...Object.fromEntries(Object.entries(slides).map(([k, v]) => [`carousel-${k}`, v])), ...stories })) {
  const story = name.startsWith('story');
  const p = await browser.newPage({ viewport: { width: 1080, height: story ? 1920 : 1350 } });
  await p.setContent(html);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(150);
  await p.screenshot({ path: join(OUT, `stripey-${name}.png`) });
  await p.close();
  console.log('wrote', name);
}
await browser.close();
