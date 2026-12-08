// Hero pages: the pixel form panel (tools/build_pages.py, pixel_panel()). The hero stands front-facing on their
// era backdrop and plays their effect every few seconds, with the move's name above. Tap the scene or the
// button to play it again. People who turn motion off see the still and the effect only when they ask.
(function () {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.hpx').forEach(fig => {
    let d; try { d = JSON.parse(fig.dataset.px); } catch (e) { return; }
    const z = d.zoom || 3, scene = fig.querySelector('.hpx-scene'), fx = fig.querySelector('.hpx-fx'), say = fig.querySelector('.hpx-say');
    const ground = 24;
    // stand the hero with their feet on the ground line and their body in the middle of the panel
    fig.querySelectorAll('.hpx-hero').forEach(img => {
      const s = img.getAttribute('width') || (img.style.width && parseInt(img.style.width));
      if (s) { img.style.width = s + 'px'; img.style.height = s + 'px'; }
      img.style.bottom = (ground - d.feet * z) + 'px';
      img.style.left = 'calc(50% - ' + (d.cx * z) + 'px)';
    });
    // the hero doing the move (new front sets only): a strip of frames that ends on the still
    const act = d.act && fig.querySelector('.hpx-act');
    if (act) {
      act.style.backgroundImage = 'url(' + d.act.src + ')';
      act.style.backgroundSize = (d.act.n * d.act.w * z) + 'px ' + (d.act.h * z) + 'px';
    }
    if (!d.fx && !act) { fig.querySelector('.hpx-play') && fig.querySelector('.hpx-play').remove(); return; }
    let W = 0, H = 0;
    if (d.fx) {
      W = d.w * z; H = d.h * z; const rows = Math.ceil(d.n / d.cols);
      fx.style.width = W + 'px'; fx.style.height = H + 'px';
      fx.style.backgroundImage = 'url(' + d.fx + ')';
      fx.style.backgroundSize = (d.cols * W) + 'px ' + (rows * H) + 'px';
      // every effect is centred on the hero; rings, auras and sparkles go in front of them, pillars and lines behind
      fx.style.left = 'calc(50% - ' + (W / 2) + 'px)';
      // when the hero acts out the move themselves, the effect sits behind them so it never hides the move
      fx.style.zIndex = (d.centre && !act) ? 3 : 1;
      fx.style.bottom = d.centre ? (ground + d.body * z / 2 - H / 2) + 'px' : (ground - 2 * z) + 'px';
    }
    let busy = false;
    function play() {
      if (busy) return; busy = true;
      let left = 0;
      const done = () => { if (--left > 0) return; setTimeout(() => { say && say.classList.remove('on'); busy = false; }, 500); };
      if (say && say.textContent) say.classList.add('on');
      if (act) {
        left++;
        let a = 0; const show = () => { act.style.backgroundPosition = (-a * d.act.w * z) + 'px 0'; };
        show(); fig.classList.add('acting');
        const ta = setInterval(() => {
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
        // with a move to play, the effect lands a beat into it
        const go = () => {
          step(); fx.classList.add('on');
          const t = setInterval(() => {
            f++;
            if (f >= d.n) { clearInterval(t); fx.classList.remove('on'); done(); return; }
            step();
          }, 1000 / d.fps);
        };
        if (act) setTimeout(go, 3 * 1000 / d.act.fps); else go();
      }
    }
    scene.addEventListener('click', play);
    const b = fig.querySelector('.hpx-play'); if (b) b.addEventListener('click', play);
    if (calm) return;
    let seen = false;
    new IntersectionObserver(es => { seen = es[0].isIntersecting; }).observe(fig);
    setTimeout(() => { if (seen) play(); }, 1200);
    setInterval(() => { if (seen && !document.hidden) play(); }, 4500);
  });
})();
