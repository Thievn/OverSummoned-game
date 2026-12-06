// Pixel place scenes for the Work view (6 Dec 2026, preview only).
// The pixel remakes in assets/v2/scenes2/<place>/: a still base picture plus animated layers (water, crowds,
// trees, fire), each a folder of full-size transparent frames laid on top of the base.
// Switched on with ?px=1 (remembered on this device; ?px=0 switches it back off). Without it the game uses the
// painted scenes exactly as before.
// The spots where Smudge and the crew stand come from each scene's spots.json, written into OS.Stage under the
// name "px_<place>", so the puppets, speech bubbles and fishing line all use the same code as the painted scenes.
(function () {
  const OS = window.OS = window.OS || {};
  const ROOT = '/assets/v2/scenes2/', V = '?v=px1', SIZE = [456, 256];
  // copied from each spots.json: Smudge's feet, the first three helper spots (feet), and his effect point
  const SPOTS = {
    archive: { s: [296, 222], c: [[42, 190, 'r'], [168, 166, 'r'], [250, 154, 'r']], fx: [350, 168], layers: [['circle', 24, 6]] },
    dock: { s: [395, 162], c: [[100, 168, 'r'], [215, 170, 'r'], [300, 186, 'r']], fx: [430, 175], bob: 1, layers: [['quay', 16, 8], ['sea', 40, 10], ['tree', 16, 4]] },
    bondi: { s: [182, 222], c: [[168, 168, 'r'], [306, 206, 'r'], [344, 238, 'r']], fx: [205, 210], layers: [['sea', 16, 8], ['far_swimmers', 8, 4], ['swimmers', 8, 4], ['swimmer', 8, 8], ['surfer', 16, 8], ['flag', 16, 8], ['crowd', 16, 8]] },
    fjord: { s: [392, 174], c: [[46, 197, 'r'], [58, 227, 'r'], [322, 192, 'r']], fx: [420, 168], bob: 1, layers: [['water', 16, 8], ['boat', 40, 10], ['aurora', 16, 4], ['fire', 8, 12]] },
    speakeasy: { s: [175, 174], c: [[32, 222, 'r'], [117, 221, 'l'], [248, 205, 'r']], fx: [172, 128], layers: [['bar_crowd', 16, 8], ['fox_lady', 16, 8]] },
    vault: { s: [350, 212], c: [[90, 212, 'l'], [160, 196, 'r'], [104, 184, 'l']], fx: [350, 182], layers: [['canal', 24, 6]] },
    outback: { s: [232, 200], c: [[150, 168, 'r'], [300, 158, 'r'], [412, 174, 'l']], fx: [262, 196], layers: [['gum', 16, 4]] },
    blackforest: { s: [268, 196], c: [[145, 152, 'r'], [300, 148, 'r'], [90, 162, 'l']], fx: [300, 188], layers: [['left', 40, 10], ['right', 40, 10]] }
  };
  // Painted heroes are 40% of the picture tall; in the pixel scenes a grown-up is about 58 of 256 pixels.
  const K = 0.56;

  let on = false;
  try {
    const q = new URLSearchParams(location.search).get('px');
    if (q === '1') localStorage.setItem('os_px', '1'); else if (q === '0') localStorage.removeItem('os_px');
    on = localStorage.getItem('os_px') === '1';
  } catch (e) { on = /[?&]px=1/.test(location.search); }

  function register() {
    if (!OS.Stage) return;
    const f = p => [p[0] / SIZE[0], p[1] / SIZE[1]];
    Object.keys(SPOTS).forEach(id => { const s = SPOTS[id];
      OS.Stage.STAND['px_' + id] = { w: SIZE[0] / SIZE[1], k: K, s: f(s.s), c: s.c.map(c => f(c).concat(c[2])) };
      if (OS.SceneFX && OS.SceneFX.CFG) { const b = f(s.fx);
        OS.SceneFX.CFG['px_' + id] = s.bob ? { bob: b, water: [b[0] - .08, b[1] - .05, Math.min(1, b[0] + .08), b[1] + .07], tint: [140, 230, 220] } : {}; } });
  }

  // The scene picture: base plus moving layers, in a box the same shape and place as the painted .sc picture.
  class PxScene {
    constructor(img, place) {
      const s = SPOTS[place], box = this.box = document.createElement('div');
      box.className = 'sc pxsc';
      const base = new Image(); base.src = ROOT + place + '/base.png' + V; base.alt = ''; box.appendChild(base);
      this.layers = s.layers.map(([name, n, fps]) => {
        const el = new Image(); el.alt = ''; box.appendChild(el);
        const frames = Array.from({ length: n }, (_, i) => ROOT + place + '/layers/' + name + '/' + String(i).padStart(2, '0') + '.png' + V);
        frames.forEach(u => { const p = new Image(); p.src = u; });   // warm the cache so the loop doesn't flicker
        el.src = frames[0]; return { el, frames, fps, i: 0, t: 0 };
      });
      img.replaceWith(box);
      let last = performance.now();
      const tick = now => { if (!box.isConnected) return; const dt = (now - last) / 1000; last = now;
        this.layers.forEach(L => { L.t += dt; const i = Math.floor(L.t * L.fps) % L.frames.length; if (i !== L.i) { L.i = i; L.el.src = L.frames[i]; } });
        this.raf = requestAnimationFrame(tick); };
      this.raf = requestAnimationFrame(tick);
    }
    destroy() { cancelAnimationFrame(this.raf); }
  }

  OS.Px = {
    get on() { return on; },
    has: place => !!SPOTS[place],
    // the name OS.Stage and SceneFX should use for this place
    key: place => (on && SPOTS[place] ? (register(), 'px_' + place) : place),
    // swap the painted <img class="sc"> for the pixel scene, if this place has one
    mount: (img, place) => (on && SPOTS[place] && img ? new PxScene(img, place) : null)
  };
})();
