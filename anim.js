/* Languway German – motion layer: staged entrances, count-up numbers, ripple, confetti on success. Respects reduced motion. */
(function () {
  'use strict';
  var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var doc = document;
  function confetti() {
    if (RM || doc.getElementById('cf')) return;
    var c = doc.createElement('canvas'); c.id = 'cf'; c.setAttribute('aria-hidden', 'true');
    c.width = innerWidth; c.height = innerHeight; doc.body.appendChild(c);
    var g = c.getContext('2d'), cols = ['#F6B21A', '#FFD35C', '#E09A00', '#FFFFFF', '#5B8CFF', '#2EE6A6'], P = [], i;
    for (i = 0; i < 130; i++) P.push({ x: c.width / 2 + (Math.random() - .5) * 120, y: c.height * .45, vx: (Math.random() - .5) * 13, vy: -Math.random() * 15 - 4, s: 5 + Math.random() * 6, r: Math.random() * 6, vr: (Math.random() - .5) * .4, c: cols[i % cols.length] });
    var t0 = performance.now();
    (function tick(now) {
      var dt = now - t0; g.clearRect(0, 0, c.width, c.height);
      P.forEach(function (p) { p.vy += .35; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.vx *= .99; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.globalAlpha = Math.max(0, 1 - dt / 2600); g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); g.restore(); });
      if (dt < 2600) requestAnimationFrame(tick); else c.remove();
    })(t0);
  }
  LG.confetti = confetti;
  function countUp(el) {
    var m = /^(\D*)(\d+)(\D*)$/.exec(el.textContent.trim()); if (!m || RM) return; var end = +m[2]; if (end < 2 || end > 99999) return;
    var t0 = performance.now(), d = 700;
    (function f(now) { var k = Math.min(1, (now - t0) / d), v = Math.round(end * (1 - Math.pow(1 - k, 3))); el.textContent = m[1] + v + m[3]; if (k < 1) requestAnimationFrame(f); })(t0);
  }
  var seen = new WeakSet();
  function scan(root) {
    if (!root.querySelectorAll) return;
    root.querySelectorAll('.stat b, .ring > div, .ring__n').forEach(function (e) { if (!seen.has(e)) { seen.add(e); countUp(e); } });
    if (root.matches && root.matches('.result') || root.querySelector('.result')) { var r = root.matches('.result') ? root : root.querySelector('.result'); if (r && !seen.has(r)) { seen.add(r); var h = r.querySelector('h2'); if (h && /bestanden!?$/i.test(h.textContent) && !/nicht/i.test(h.textContent)) confetti(); } }
  }
  new MutationObserver(function (ms) { ms.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) scan(n); }); }); }).observe(doc.body, { childList: true, subtree: true });
  doc.addEventListener('pointerdown', function (e) {
    if (RM) return; var b = e.target.closest && e.target.closest('.btn, .scard, .les, .bn a, .sb__it'); if (!b) return;
    var r = b.getBoundingClientRect(), s = doc.createElement('span'); s.className = 'rip'; var d = Math.max(r.width, r.height) * 1.6;
    s.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + (e.clientX - r.left - d / 2) + 'px;top:' + (e.clientY - r.top - d / 2) + 'px';
    if (getComputedStyle(b).position === 'static') b.style.position = 'relative'; b.classList.add('has-rip'); b.appendChild(s); window.setTimeout(function () { s.remove(); }, 650);
  }, { passive: true });
})();
