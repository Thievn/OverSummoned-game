// Landing page: reveal on scroll, the night scene, the card row and the looping clips.
(function () {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = id => document.getElementById(id);

  // reveal on scroll (an extra: sections are visible without this script)
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.1 });
  document.querySelectorAll('.rv').forEach(n => io.observe(n));
  setTimeout(() => document.querySelectorAll('.rv:not(.in)').forEach(n => n.classList.add('in')), 4000);

  // cards turn over on tap or click
  document.querySelectorAll('.pc').forEach(c => c.addEventListener('click', () => c.classList.toggle('flip')));
  // one card turns by itself now and then, so people see that they can
  if (!still) {
    const pcs = [...document.querySelectorAll('.pc')];
    let touched = false; $('cardrow').addEventListener('pointerdown', () => touched = true, { once: true });
    setInterval(() => {
      if (touched || document.hidden) return;
      const r = $('cardrow').getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      const seen = pcs.filter(c => { const b = c.getBoundingClientRect(); return b.left > 0 && b.right < innerWidth; });
      const c = seen[Math.floor(Math.random() * seen.length)]; if (!c) return;
      c.classList.add('flip'); setTimeout(() => { if (!touched) c.classList.remove('flip'); }, 2200);
    }, 4200);
  }

  // arrows scroll their row
  document.querySelectorAll('.arrow').forEach(a => a.addEventListener('click', () => {
    const row = $(a.dataset.row); row.scrollBy({ left: +a.dataset.dir * row.clientWidth * .8, behavior: still ? 'auto' : 'smooth' });
  }));

  // clips only load and play while they are on screen
  if (!still) {
    const vo = new IntersectionObserver(es => es.forEach(e => {
      const v = e.target;
      if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src; v.play().catch(() => { }); } else if (v.src) v.pause();
    }), { threshold: 0.25 });
    document.querySelectorAll('video[data-src]').forEach(v => vo.observe(v));
  }

  // the night scene drifts a little with the pointer and the scroll
  const scene = $('scene'), inner = $('scene-in');
  if (scene && !still) {
    let mx = 0, my = 0, cx = 0, cy = 0;
    addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
    // embers
    const cv = $('embers'), g = cv.getContext('2d'); let W = 0, H = 0, P = [];
    const size = () => { W = cv.width = scene.clientWidth; H = cv.height = scene.clientHeight; };
    size(); addEventListener('resize', size);
    const spawn = y => ({ x: Math.random() * W, y: y == null ? H + 8 : y, s: 2 + Math.floor(Math.random() * 3), v: 12 + Math.random() * 26, d: (Math.random() - .5) * 16, a: .25 + Math.random() * .6, w: Math.random() * 6, gold: Math.random() < .75 });
    for (let i = 0; i < 42; i++) P.push(spawn(Math.random() * 2000));
    let last = performance.now();
    (function tick(now) {
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      const sy = scrollY;
      if (sy < innerHeight * 1.2 && !document.hidden) {
        cx += (mx - cx) * .05; cy += (my - cy) * .05;
        inner.style.setProperty('--px', (-cx * 18).toFixed(1) + 'px'); inner.style.setProperty('--py', (-cy * 8 + sy * .12).toFixed(1) + 'px');
        g.clearRect(0, 0, W, H);
        for (const p of P) {
          p.y -= p.v * dt; p.w += dt; p.x += (p.d + Math.sin(p.w) * 10) * dt;
          if (p.y < -10) Object.assign(p, spawn());
          g.globalAlpha = p.a * Math.min(1, p.y / (H * .5)); g.fillStyle = p.gold ? '#ffc94a' : '#c06bff';
          g.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s);
        }
      }
      requestAnimationFrame(tick);
    })(last);
  }
})();
