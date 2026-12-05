/* Crit chance for display. This is the live raid formula, not a stored stat:
   js/game.js exchange() and js/raidsim.js both roll
   Math.min(0.5, luck / 300), and a crit deals twice the damage.
   Cards and hero pages both call OSCrit so the percentage cannot drift. */
(function (root) {
  function chance(luck) {
    var n = Number(luck);
    if (!isFinite(n) || n < 0) n = 0;
    return Math.min(0.5, n / 300);
  }
  function label(luck) {
    return (chance(luck) * 100).toFixed(1) + '%';
  }
  /* 100 means the 50% cap. Used for the hero-page bar. */
  function meter(luck) {
    return Math.round(chance(luck) / 0.5 * 100);
  }
  root.OSCrit = { chance: chance, label: label, meter: meter, note: 'Crit hits for 2x' };

  function paint() {
    var nodes = document.querySelectorAll('[data-crit-luck]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var luck = el.getAttribute('data-crit-luck');
      el.textContent = label(luck);
      var row = el.parentElement;
      var bar = row && row.querySelector('[data-crit-bar]');
      if (bar) bar.style.width = meter(luck) + '%';
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paint);
  else paint();
})(window);
