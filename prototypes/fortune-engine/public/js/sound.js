/* Tiny synthesized sound kit (WebAudio, no files). */
(function (root) {
  var ctx = null, master = null, muted = false;
  function ac() {
    if (!ctx) {
      var C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
      ctx = new C(); master = ctx.createGain(); master.gain.value = muted ? 0 : 0.5; master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(f, t0, dur, type, vol, slideTo) {
    var c = ac(); if (!c || muted) return;
    var o = c.createOscillator(), g = c.createGain(), t = c.currentTime + (t0 || 0);
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.2, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(t0, dur, vol, fFrom, fTo, q) {
    var c = ac(); if (!c || muted) return;
    var n = Math.floor(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    var s = c.createBufferSource(); s.buffer = b;
    var f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q || 2; var t = c.currentTime + (t0 || 0);
    f.frequency.setValueAtTime(fFrom, t); f.frequency.exponentialRampToValueAtTime(fTo || fFrom, t + dur);
    var g = c.createGain(); g.gain.setValueAtTime(vol || 0.2, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t);
  }
  var S = {
    unlock: function () { ac(); },
    setMuted: function (m) { muted = m; if (master) master.gain.value = m ? 0 : 0.5; },
    isMuted: function () { return muted; },
    lever: function () { noise(0, 0.35, 0.35, 300, 1200, 4); tone(90, 0, 0.25, 'triangle', 0.3, 50); noise(0.28, 0.12, 0.3, 2500, 800, 3); },
    tick: function () { tone(1800 + Math.random() * 300, 0, 0.03, 'square', 0.03); },
    stop: function (i) { tone(140 - i * 6, 0, 0.18, 'triangle', 0.35, 60); noise(0, 0.08, 0.25, 900, 300, 1.5); },
    tease: function () { for (var i = 0; i < 8; i++) tone(500 + i * 60, i * 0.09, 0.08, 'sine', 0.08); },
    click: function () { tone(900, 0, 0.05, 'triangle', 0.12); },
    win: function (big) {
      var notes = big ? [523, 659, 784, 1047, 1319, 1568] : [659, 784, 1047];
      notes.forEach(function (f, i) { tone(f, i * 0.08, 0.35, 'triangle', 0.18); tone(f * 2, i * 0.08, 0.2, 'sine', 0.05); });
    },
    coins: function (n) { n = n || 12; for (var i = 0; i < n; i++) { var f = 2200 + Math.random() * 1800; tone(f, i * 0.045 + Math.random() * 0.03, 0.12, 'sine', 0.07); tone(f * 1.5, i * 0.045 + 0.01, 0.08, 'sine', 0.03); } },
    lose: function () { tone(330, 0, 0.18, 'sawtooth', 0.06, 260); tone(250, 0.16, 0.3, 'sawtooth', 0.06, 180); },
    bonus: function () { [392, 494, 587, 784, 587, 784, 988].forEach(function (f, i) { tone(f, i * 0.1, 0.3, 'square', 0.06); }); },
    jackpot: function () {
      [523, 523, 523, 659, 784, 659, 784, 1047].forEach(function (f, i) { tone(f, i * 0.14, 0.4, 'square', 0.08); tone(f / 2, i * 0.14, 0.4, 'triangle', 0.12); });
      noise(0, 1.2, 0.15, 6000, 2000, 0.8); S.coins(30);
    }
  };
  root.Sfx = S;
})(this);
