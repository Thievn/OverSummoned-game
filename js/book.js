// The story as a book: splits the chapters into pages that fit, and turns them.
(function () {
  const src = document.getElementById('book-src'), stage = document.getElementById('bookstage'), book = document.getElementById('book');
  if (!src || !stage) return;
  const L = document.getElementById('pg-l'), R = document.getElementById('pg-r'), nEl = document.getElementById('bk-n');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const chapters = [...src.querySelectorAll('.ch')].map(c => ({ t: c.querySelector('h2').textContent, ps: [...c.querySelectorAll('p')].map(p => p.innerHTML) }));
  let pages = [], chStart = [], at = 0, one = false, busy = false;
  stage.hidden = false; document.body.classList.add('has-book');

  function paginate() {
    one = innerWidth < 760; document.body.classList.toggle('one', one);
    book.style.setProperty('--fs', one ? '1rem' : Math.max(.84, Math.min(1.06, book.clientHeight / 640)).toFixed(3) + 'rem');
    // a hidden page of the real size to measure against
    const m = document.createElement('div'); m.className = 'pg right'; m.style.cssText = 'position:absolute;visibility:hidden;left:0;top:0;height:100%;width:' + (one ? '100%' : '50%');
    const box = document.createElement('div'); box.className = 'pg-in'; m.appendChild(box); book.appendChild(m);
    const fits = () => box.scrollHeight <= box.clientHeight + 1;
    const body = []; chStart = [];
    const close = () => { if (box.innerHTML) body.push(box.innerHTML); box.innerHTML = ''; };
    chapters.forEach((c, ci) => {
      close(); chStart[ci] = body.length;
      box.innerHTML = '<h2><small>Chapter ' + (ci + 1) + '</small>' + c.t + '</h2>';
      c.ps.forEach((html, pi) => {
        let cls = pi === 0 ? 'first' : '', rest = html;
        while (rest) {
          const p = document.createElement('p'); if (cls) p.className = cls; p.innerHTML = rest; box.appendChild(p);
          if (fits()) { rest = ''; break; }
          // does part of it fit? try whole words (tags stay whole)
          const words = rest.split(/(?<=\s)(?![^<]*>)/); let lo = 0, hi = words.length - 1;
          while (lo < hi) { const mid = (lo + hi + 1) >> 1; p.innerHTML = words.slice(0, mid).join(''); if (fits()) lo = mid; else hi = mid - 1; }
          if (lo < 12 || /<(strong|em)>[^<]*$/.test(words.slice(0, lo).join(''))) { p.remove(); if (!box.children.length) { p.innerHTML = rest; box.appendChild(p); rest = ''; } close(); continue; }
          p.innerHTML = words.slice(0, lo).join(''); rest = words.slice(lo).join(''); close(); cls = 'cont';
        }
      });
    });
    close(); m.remove();
    const title = '<div class="pg-title"><img src="/assets/v2/pixel/scenes/archive/archive_static.png" alt="The Archive, with the summoning circle glowing on the floor"><b>The Story</b><i>How one otter landed all of history in the same town.</i></div>';
    const toc = '<div class="pg-in"><h2>Chapters</h2><ol class="toc">' + chapters.map((c, i) => '<li><button type="button" data-go="' + (chStart[i] + 2) + '">' + (i + 1) + '. ' + c.t + '<span>' + (chStart[i] + 3) + '</span></button></li>').join('') + '</ol><p class="hintline">Turn the corner of the page, swipe, or use the arrow keys.</p></div>';
    const end = '<div class="pg-title"><b>To be continued</b><i>The tear is still open, and Smudge still has ink.</i></div>';
    pages = [title, toc].concat(body.map((h, i) => '<div class="pg-in">' + h + '</div><div class="pg-no">' + (i + 3) + '</div>'), [end]);
    if (!one && pages.length % 2) pages.push('');
  }
  const step = () => one ? 1 : 2;
  const snap = i => Math.max(0, Math.min(pages.length - step(), one ? i : i - (i % 2)));
  function show() {
    if (one) R.innerHTML = pages[at]; else { L.innerHTML = pages[at] || ''; R.innerHTML = pages[at + 1] || ''; }
    const last = at >= pages.length - step();
    book.classList.toggle('first', at === 0); book.classList.toggle('last', last);
    document.getElementById('bk-prev').disabled = at === 0; document.getElementById('bk-next').disabled = last;
    nEl.textContent = one ? 'Page ' + (at + 1) + ' of ' + pages.length : 'Pages ' + (at + 1) + ' and ' + (at + 2) + ' of ' + pages.length;
  }
  function turn(dir, to) {
    if (busy) return; const next = snap(to != null ? to : at + dir * step()); if (next === at) return;
    dir = next > at ? 1 : -1;
    if (still) { at = next; show(); return; }
    busy = true;
    const leaf = document.createElement('div'); leaf.className = 'leaf ' + (dir > 0 ? 'fwd' : 'rev');
    const f = document.createElement('div'), b = document.createElement('div'); f.className = 'leaf-f'; b.className = 'leaf-b'; leaf.append(f, b);
    if (one) {
      // forwards: the page you were reading lifts away. backwards: the earlier page comes back down.
      if (dir > 0) { f.innerHTML = pages[at]; at = next; show(); } else { f.innerHTML = pages[next]; }
    } else if (dir > 0) { f.innerHTML = pages[at + 1] || ''; b.innerHTML = pages[next] || ''; R.innerHTML = pages[next + 1] || ''; }
    else { f.innerHTML = pages[at] || ''; b.innerHTML = pages[next + 1] || ''; L.innerHTML = pages[next] || ''; }
    book.appendChild(leaf); leaf.getBoundingClientRect(); leaf.classList.add('go');
    setTimeout(() => { at = next; show(); leaf.remove(); busy = false; }, 880);
  }
  document.getElementById('curl').onclick = () => turn(1);
  document.getElementById('back').onclick = () => turn(-1);
  document.getElementById('bk-next').onclick = () => turn(1);
  document.getElementById('bk-prev').onclick = () => turn(-1);
  book.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g) turn(1, +g.dataset.go); });
  addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'PageDown') turn(1); else if (e.key === 'ArrowLeft' || e.key === 'PageUp') turn(-1); });
  let sx = null, sy = 0;
  book.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  book.addEventListener('touchend', e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) turn(dx < 0 ? 1 : -1); }, { passive: true });
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { const frac = at / Math.max(1, pages.length); paginate(); at = snap(Math.round(frac * pages.length)); show(); }, 200); });
  const start = () => { paginate(); at = 0; show(); };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(start);
})();
