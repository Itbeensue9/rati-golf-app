const { chromium } = require('playwright');
const [,, kind] = process.argv;
const vp = kind === 'ipad' ? { width: 1032, height: 1376, dpr: 2 } : { width: 402, height: 874, dpr: 3 };
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: vp.dpr, hasTouch: kind !== 'ipad', isMobile: false });
  const click = async (t, exact = true) => { console.log('click', t); await p.getByText(t, { exact }).locator('visible=true').last().click(); await p.waitForTimeout(700); };
  const shot = async (n) => { await p.waitForTimeout(800); await p.screenshot({ path: `/tmp/shots/${kind}-${n}.png` }); console.log('shot', n); };
  await p.goto('http://localhost:8099/'); await p.waitForTimeout(2500); if (await p.getByPlaceholder('you@example.com').count()) { await p.getByPlaceholder('you@example.com').fill('alex@example.com'); await click('Continue'); await p.waitForTimeout(1500); }
  await click('3 to 10 years'); await click('Next');
  await click('90 to 99'); await p.getByPlaceholder('e.g. 14').fill('16'); await click('Next');
  await click('Slice'); await click('Next');
  await click('220 to 250'); await click('Next');
  await click('Hit it farther'); await click('Next');
  await click('2 to 3 times a week'); await click('Range'); await click('Next');
  await p.getByPlaceholder(/Sore lower back/).fill('Lost 15 yards off the tee this year. Want my speed back.'); await click('See my plan');
  await shot('02-plan');
  await click('Go to the app'); await p.waitForTimeout(8000);
  await shot('01-home');
  await click('Bomb Your Driver'); await shot('03-course');
  await p.goBack(); await p.waitForTimeout(800);
  await click('Community'); await shot('04-community');
  await click('Driver goes high and right, irons are fine. Why?'); await shot('05-post');
  await p.goBack(); await p.waitForTimeout(800);
  await click('Train'); await click('Practice'); await shot('06-practice');
  await click('My Game'); await shot('07-mygame');
  await b.close();
})().catch(async e => { console.error(e.message.split('\n')[0]); process.exit(1); });
