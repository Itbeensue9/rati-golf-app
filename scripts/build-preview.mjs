// Packs the web export (dist/) into ONE self-contained HTML file so the
// prototype can be shared as a link. Run: npx expo export --platform web && node scripts/build-preview.mjs
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const dist = 'dist';
let html = readFileSync(join(dist, 'index.html'), 'utf8');

// Inline every script tag, swapping asset URLs for embedded data.
const dataUri = (url) => {
  const b64 = readFileSync(join(dist, url)).toString('base64');
  return `data:${url.endsWith('.png') ? 'image/png' : 'font/ttf'};base64,${b64}`;
};
html = html.replace(/<script src="([^"]+)" defer><\/script>/g, (_, src) => {
  let js = readFileSync(join(dist, src), 'utf8');
  // Only the fonts the app uses (Ionicons + Google fonts) and the small navigation PNGs are embedded.
  js = js.replace(/"(\/assets\/[^"]+\.(?:ttf|png))"/g, (m, url) => (url.endsWith('.png') || url.includes('Ionicons') || url.includes('expo-google-fonts') ? `"${dataUri(url)}"` : m));
  js = js.replace(/<\/script/gi, '<\\/script');
  return `<script>${js}</script>`;
});

// Inline scripts run immediately, so move them after #root and start the app at "/".
const scripts = html.match(/<script>[\s\S]*<\/script>/)[0];
html = html.replace(scripts, () => '');
const boot = `<script>try{history.replaceState(null,'','/')}catch(e){}</script>`;
// Function replacers so `$` characters in the bundle are left alone.
html = html.replace('</body>', () => `${boot}${scripts}</body>`);
html = html.replace('<link rel="icon" href="/favicon.ico"/>', () => '<meta name="claude:search" content="Clickable phone app prototype for a golf coaching app called Stripey Society: a video course library led by a driver course, plus a question and answer community with coach answers, upvotes and a membership screen. Black and champagne gold mobile app look with bottom tabs.">');

const out = process.argv[2] ?? 'preview.html';
writeFileSync(out, html);
console.log(`Wrote ${out} (${(html.length / 1e6).toFixed(2)} MB)`);
