const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const ROOT = '/home/user/OverSummoned-game', ORIGIN = 'http://localhost', OUT = process.argv[2], URL_ = process.argv[3], W=+process.argv[4], H=+process.argv[5];
const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.css': 'text/css', '.mp4': 'video/mp4', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
(async () => { const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: W, height: H }, recordVideo: { dir: OUT, size: { width: W, height: H } } });
  const p = await ctx.newPage(); const errs=[], miss=[];
  await p.route('**/*', r => { const u = new URL(r.request().url()); let f = path.join(ROOT, decodeURIComponent(u.pathname)); if (u.origin !== ORIGIN) return r.fulfill({ status: 404, body: '' });
    if (fs.existsSync(f + '.html')) f += '.html'; if (!fs.existsSync(f)) { miss.push(u.pathname); return r.fulfill({ status: 404, body: 'x' }); }
    r.fulfill({ status: 200, contentType: T[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }); });
  p.on('pageerror', e => errs.push(e.message));
  await p.goto(ORIGIN + URL_); await p.waitForTimeout(4000);
  for (let i=0;i<6;i++){ await p.keyboard.press('a'); await p.waitForTimeout(1300); }
  for (let i=0;i<30;i++){ await p.keyboard.press('a'); await p.waitForTimeout(260); }
  await p.waitForTimeout(5000);
  await p.screenshot({path: OUT+'/end.png'});
  console.log('errors:', errs.join('|')||'none', 'missing:', miss.join(' ')||'none', 'ink', await p.evaluate(()=>window.__m3 && window.__m3.fill()));
  await ctx.close(); await b.close(); })();
