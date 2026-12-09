// Hero pages: the pixel form panel (tools/build_pages.py, pixel_panel()). The hero stands front-facing on their
// era backdrop. Two buttons pick what plays every few seconds: their personality (the default) or their fighting
// move, the one they use in raids and duels. Tap the scene to play it again. People who turn motion off see the
// still, and a move plays only when they ask.
(function () {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.hpx').forEach(fig => {
    let d; try { d = JSON.parse(fig.dataset.px); } catch (e) { return; }
    const scene = fig.querySelector('.hpx-scene'), fx = fig.querySelector('.hpx-fx'), say = fig.querySelector('.hpx-say');
    const act = d.act && fig.querySelector('.hpx-act');
    if (act) d.fx = null;
    const fd = d.fight, fbox = fd && fig.querySelector('.hpx-fight');
    const heroes = fig.querySelectorAll('.hpx-hero');
    const ground = 24;
    const moveName = (fig.querySelector('.hpx-move') || {}).firstChild;
    let z = d.zoom || 3, heroLeft = 0, heroBottom = 0, W = 0, H = 0;
    const canvas = d.act ? d.act.w : 64;

    // place everything. With a fighting move, the zoom is the largest that fits the move's whole frame in the panel,
    // and the hero stands where the move's frame puts them, so both modes line up exactly.
    function layout() {
      const sw = scene.clientWidth, sh = scene.clientHeight;
      if (fd) {
        z = Math.min(d.zoom || 2, (sw - 12) / fd.w, (sh - ground - 8) / fd.h);
        const fl = (sw - fd.w * z) / 2;
        heroLeft = fl + fd.bx * z;
        heroBottom = ground - d.feet * z;
        const fb = heroBottom - (fd.h - fd.by - canvas) * z;
        Object.assign(fbox.style, { width: fd.w * z + 'px', height: fd.h * z + 'px', left: fl + 'px', bottom: fb + 'px',
          backgroundImage: 'url(' + fd.src + ')',
          backgroundSize: (fd.cols * fd.w * z) + 'px ' + (Math.ceil(fd.n / fd.cols) * fd.h * z) + 'px' });
      } else {
        heroLeft = sw / 2 - d.cx * z;
        heroBottom = ground - d.feet * z;
      }
      heroes.forEach(img => {
        const s = d.act ? canvas * z : (parseInt(img.getAttribute('width'), 10) || 192) / (d.zoom || 3) * z;
        img.style.width = s + 'px'; img.style.height = s + 'px';
        img.style.left = heroLeft + 'px'; img.style.bottom = heroBottom + 'px';
      });
      if (act) act.style.backgroundImage = 'url(' + d.act.src + ')';
      if (act) act.style.backgroundSize = (d.act.n * d.act.w * z) + 'px ' + (d.act.h * z) + 'px';
      if (d.fx) {
        W = d.w * z; H = d.h * z; const rows = Math.ceil(d.n / d.cols);
        fx.style.width = W + 'px'; fx.style.height = H + 'px';
        fx.style.backgroundImage = 'url(' + d.fx + ')';
        fx.style.backgroundSize = (d.cols * W) + 'px ' + (rows * H) + 'px';
        fx.style.left = (heroLeft + d.cx * z - W / 2) + 'px';
        fx.style.zIndex = (d.centre && !act) ? 3 : 1;
        fx.style.bottom = d.centre ? (ground + d.body * z / 2 - H / 2) + 'px' : (ground - 2 * z) + 'px';
      }
    }
    layout();
    addEventListener('resize', layout);

    let mode = fig.querySelector('.hpx-tab.on') ? fig.querySelector('.hpx-tab.on').dataset.mode : (fd ? 'f' : 'p');
    let busy = false, timers = [];
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    const every = (fn, ms) => { const t = setInterval(fn, ms); timers.push(t); return t; };
    function stop() {
      timers.forEach(t => { clearTimeout(t); clearInterval(t); }); timers = [];
      fig.classList.remove('acting', 'fighting'); fx && fx.classList.remove('on'); say && say.classList.remove('on');
      busy = false;
    }

    function playPersonality() {
      if (!act && !d.fx) return;
      busy = true;
      let left = 0;
      const done = () => { if (--left > 0) return; later(() => { busy = false; }, 400); };
      if (act) {
        left++;
        let a = 0; const show = () => { act.style.backgroundPosition = (-a * d.act.w * z) + 'px 0'; };
        show(); fig.classList.add('acting');
        const ta = every(() => {
          a++;
          if (a >= d.act.n) { clearInterval(ta); fig.classList.remove('acting'); done(); return; }
          show();
        }, 1000 / d.act.fps);
      }
      if (d.fx) {
        left++;
        let f = 0; const step = () => {
          fx.style.backgroundPosition = (-(f % d.cols) * W) + 'px ' + (-Math.floor(f / d.cols) * H) + 'px';
        };
        const go = () => {
          step(); fx.classList.add('on');
          const t = every(() => {
            f++;
            if (f >= d.n) { clearInterval(t); fx.classList.remove('on'); done(); return; }
            step();
          }, 1000 / d.fps);
        };
        if (act) later(go, 3 * 1000 / d.act.fps); else go();
      }
    }

    function playFight() {
      if (!fd) return;
      busy = true;
      let f = 0; const step = () => {
        fbox.style.backgroundPosition = (-(f % fd.cols) * fd.w * z) + 'px ' + (-Math.floor(f / fd.cols) * fd.h * z) + 'px';
      };
      step(); fig.classList.add('fighting');
      if (say && moveName) { say.textContent = moveName.textContent.trim(); say.classList.add('on'); }
      const t = every(() => {
        f++;
        if (f >= fd.n) {
          clearInterval(t); fig.classList.remove('fighting');
          later(() => { say && say.classList.remove('on'); busy = false; }, 400);
          return;
        }
        step();
      }, 1000 / fd.fps);
    }

    const play = () => { if (busy) return; (mode === 'f' ? playFight : playPersonality)(); };
    scene.addEventListener('click', play);
    fig.querySelectorAll('.hpx-tab').forEach(b => b.addEventListener('click', () => {
      mode = b.dataset.mode;
      fig.querySelectorAll('.hpx-tab').forEach(x => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
      stop(); play();
    }));
    if (calm) return;
    let seen = false;
    new IntersectionObserver(es => { seen = es[0].isIntersecting; }).observe(fig);
    setTimeout(() => { if (seen) play(); }, 1200);
    setInterval(() => { if (seen && !document.hidden) play(); }, 5000);
  });
})();
