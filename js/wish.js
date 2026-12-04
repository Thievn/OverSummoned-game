// The closed beta list: any <form class="wish"> on any page posts an email, and Smudge saves a spot. No account is made here.
(function () {
  const URL = 'https://eresamyqxarlrdgudgrw.supabase.co/functions/v1/waitlist';
  const NEW = ['Smudge wrote your name down in his best handwriting. When the doors open, your way in comes straight to your inbox.',
    'Your spot is saved. Smudge stamped it twice, just to be safe.',
    'Smudge put you on the list, in ink, so it is staying. He will write the moment the doors open.'];
  // the form turns into a stamped ticket, so nobody wonders whether it went through
  function done(f, email, dupe) {
    const d = document.createElement('div'); d.className = 'wish-done'; d.setAttribute('role', 'status');
    const b = document.createElement('b'); b.className = 'wish-stamp'; b.textContent = dupe ? 'Already in' : 'On the list';
    const h = document.createElement('strong'); h.textContent = dupe ? 'You are already on Smudge\'s list.' : 'You are on Smudge\'s list.';
    const p = document.createElement('p'); p.textContent = dupe ? 'No need to sign up twice. Smudge remembers you, and your spot is safe.' : NEW[Math.floor(Math.random() * NEW.length)];
    const q = document.createElement('p'); q.className = 'wish-sub';
    q.textContent = 'When the closed beta opens, Smudge will write to ' + email + ' with your way in.';
    d.append(b, h, p, q); f.replaceWith(d);
    try { if (window.OSSound) { OSSound.unlock(); OSSound.play('stamp'); } } catch (e) {}
  }
  document.querySelectorAll('form.wish').forEach(f => {
    const msg = f.querySelector('.wish-msg'), btn = f.querySelector('button'), where = f.dataset.where || location.pathname;
    const track = (name, extra) => { try { if (window.gtag) gtag('event', name, Object.assign({ method: 'beta_form', where }, extra || {})); } catch (e) {} };
    btn.addEventListener('click', () => track('invite_click'));
    f.addEventListener('submit', async e => {
      e.preventDefault();
      const email = (f.elements.email.value || '').trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { msg.textContent = 'That does not look like an email address.'; msg.className = 'wish-msg bad'; return; }
      btn.disabled = true; msg.textContent = 'Smudge is writing your name down…'; msg.className = 'wish-msg';
      try {
        const r = await fetch(URL, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, company: f.elements.company.value }) });
        const j = await r.json().catch(() => ({}));
        if (j.ok) {
          done(f, email, !!j.dupe);
          track('sign_up', { dupe: !!j.dupe });
          try { if (window.gtag) gtag('event', 'beta_signup'); } catch (e) {}
          return;
        } else { msg.textContent = j.msg || 'That did not go through. Try again in a minute.'; msg.className = 'wish-msg bad'; }
      } catch (err) { msg.textContent = 'That did not go through. Try again in a minute.'; msg.className = 'wish-msg bad'; }
      btn.disabled = false;
    });
  });
})();
