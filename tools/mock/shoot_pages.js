const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const ROOT = '/home/user/OverSummoned-game', ORIGIN = 'http://localhost', OUT = process.argv[2];
const pages = JSON.parse(process.argv[3]);
const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.css': 'text/css', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.ttf': 'font/ttf' };
(async () => { const b = await chromium.launch();
  for (const [name, url, w, h, steps] of pages) {
    const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage(); const errs = [], miss = [];
    await p.route('**/*', r => { const u = new URL(r.request().url()); let f = path.join(ROOT, decodeURIComponent(u.pathname)); if (u.origin !== ORIGIN) return r.fulfill({ status: 404, body: '' });
      if (fs.existsSync(f + '.html')) f += '.html'; if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html'); if (!fs.existsSync(f)) { miss.push(u.pathname); return r.fulfill({ status: 404, body: 'x' }); }
      r.fulfill({ status: 200, contentType: T[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) }); });
    p.on('pageerror', e => errs.push(e.message)); await p.goto(ORIGIN + url); await p.waitForTimeout(2500);
    await p.evaluate(()=>{document.querySelectorAll('.rv').forEach(n=>n.classList.add('in'))}); await p.screenshot({ path: OUT + '/' + name + '-0.png' }); await p.screenshot({ path: OUT + '/' + name + '-full.png', fullPage: true });
    let i = 1; for (const s of (steps || [])) { await p.evaluate(s); await p.waitForTimeout(1500); await p.screenshot({ path: OUT + '/' + name + '-' + (i++) + '.png' }); }
    console.log(name, 'errors:', errs.length ? errs.join('|') : 'none', 'missing:', miss.slice(0, 5).join(' ') || 'none', 'overflow:', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)); }
  await b.close(); })();
