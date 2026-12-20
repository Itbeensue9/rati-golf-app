const { chromium } = require('playwright');
const caps = [
  ['01-home', 'Video lessons from Coach Rati', 'Courses, drills and answers in one place'],
  ['02-plan', 'A plan built for your swing', 'Answer 7 quick questions. Get your starting plan.'],
  ['03-course', 'Add 20 yards off the tee', 'Start with the flagship Bomb Your Driver course'],
  ['05-post', 'Ask. Coach Rati answers.', 'Post your swing and get real feedback'],
  ['06-practice', 'Know what to practise', 'Drills for the range or at home, picked for your miss'],
  ['07-mygame', 'Build the habit', 'Track your streak, drills and lessons'],
];
const kinds = {
  iphone: { src: 'phone', w: 402, h: 874, dpr: 3, shotW: 318, title: 30, sub: 15, top: 64 },
  ipad: { src: 'ipad', w: 1032, h: 1376, dpr: 2, shotW: 820, title: 46, sub: 22, top: 84 },
};
(async () => {
  const b = await chromium.launch();
  for (const [kind, k] of Object.entries(kinds)) {
    const p = await b.newPage({ viewport: { width: k.w, height: k.h }, deviceScaleFactor: k.dpr });
    for (const [i, [n, t, s]] of caps.entries()) {
      const html = `<html><head><style>
      @font-face{font-family:I;src:url(file:///tmp/shots/Inter_400Regular.ttf)}
      @font-face{font-family:I;font-weight:600;src:url(file:///tmp/shots/Inter_600SemiBold.ttf)}
      body{margin:0;width:${k.w}px;height:${k.h}px;overflow:hidden;background:radial-gradient(120% 70% at 50% 0%,#2a2418 0%,#0A0A0A 60%);font-family:I;text-align:center}
      .k{color:#C9A96E;font-size:${k.sub * 0.72}px;letter-spacing:.3em;text-transform:uppercase;margin-top:${k.top}px;font-weight:600}
      h1{color:#F4EFE6;font-weight:600;font-size:${k.title}px;letter-spacing:-.02em;line-height:1.1;margin:${k.top * 0.2}px 28px 0}
      p{color:#B5AEA2;font-size:${k.sub}px;margin:${k.top * 0.18}px 32px 0;line-height:1.4}
      img{display:block;width:${k.shotW}px;margin:${k.top * 0.55}px auto 0;border-radius:${k.shotW * 0.09}px;border:${k.dpr === 3 ? 2 : 3}px solid #3a3226;box-shadow:0 30px 80px rgba(0,0,0,.6)}
      </style></head><body><div class="k">Stripey Society</div><h1>${t}</h1><p>${s}</p><img src="file:///tmp/shots/${k.src}-${n}.png"></body></html>`;
      require('fs').writeFileSync('/tmp/shots/f.html', html); await p.goto('file:///tmp/shots/f.html'); await p.waitForTimeout(300);
      const out = `${process.env.OUT || '/tmp/shots/framed'}/${kind}/${kind}-${i + 1}-${n.slice(3)}.png`; require('fs').mkdirSync(require('path').dirname(out), { recursive: true });
      await p.screenshot({ path: out });
      console.log(out);
    }
  }
  await b.close();
})();
