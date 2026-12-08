// The login page's Smudge, also the game's loading screen (9 Dec 2026): the pixel Smudge from the landing page (5 Dec 2026), replacing the DragonBones one.
// Stamps, waits, now and then polishes the stamp or reads. Same sheet as js/pxstage.js (192px frames, 10 a row).
(function () {
  const box = document.getElementById('authpup') || document.getElementById('bootpx'); if (!box) return;
  const cv = document.createElement('canvas'); cv.width = 192; cv.height = 192;
  cv.style.cssText = 'width:100%;height:100%;image-rendering:pixelated;display:block';
  box.innerHTML = ''; box.appendChild(cv);
  box.addEventListener('mousedown', e => { if (e.detail > 1) e.preventDefault(); });
  const x = cv.getContext('2d'), sheet = new Image(); sheet.src = '/assets/v2/mock3/smudge_px.webp?v=m6g';
  const CLIPS = [[0, 24], [0, 24], [25, 48], [0, 24], [49, 72]];
  let k = 0, f = 0, wait = 0;
  const tick = setInterval(() => {
    if (!box.isConnected) { clearInterval(tick); return; }
    if (!sheet.complete || !sheet.naturalWidth) return;
    const [a, b] = CLIPS[k % CLIPS.length];
    let g = 0;
    if (wait > 0) wait--; else { g = a + f; f++; if (a + f > b) { f = 0; k++; wait = 14 + Math.floor(Math.random() * 20); } }
    x.clearRect(0, 0, 192, 192); x.imageSmoothingEnabled = false;
    x.drawImage(sheet, (g % 10) * 192, Math.floor(g / 10) * 192, 192, 192, 0, 0, 192, 192);
  }, 1000 / 20);
})();
