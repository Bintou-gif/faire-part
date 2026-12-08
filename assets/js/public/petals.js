/* ==========================================================================
   Pétales de fleurs qui tombent en continu (canvas optimisé : sprites
   pré-rendus, pause si l'onglet est masqué, désactivé en « animations réduites »).
   ========================================================================== */
(function () {
  'use strict';
  var FP = window.FP, U = FP.util, P = FP.pub;
  var M = P.mods.petals = {}, cv, ctx, parts = [], sprites = [], raf = 0, running = false, last = 0, W = 0, H = 0, dpr = 1, cfg = null, T0 = 0;

  function mix(hex, to, k) { var a = U.hexToRgb(hex), b = to === 'w' ? [255, 255, 255] : [0, 0, 0]; return 'rgb(' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * k); }).join(',') + ')'; }
  function sprite(color) {
    var s = 64, c = document.createElement('canvas'); c.width = c.height = s; var g = c.getContext('2d'); g.translate(s / 2, s / 2);
    var grd = g.createLinearGradient(0, -s * 0.45, 0, s * 0.46); grd.addColorStop(0, mix(color, 'w', 0.45)); grd.addColorStop(0.55, color); grd.addColorStop(1, mix(color, 'b', 0.14));
    g.fillStyle = grd; g.shadowColor = 'rgba(0,0,0,.18)'; g.shadowBlur = 3; g.beginPath(); g.moveTo(0, -s * 0.44);
    g.bezierCurveTo(s * 0.44, -s * 0.34, s * 0.36, s * 0.26, 0, s * 0.45); g.bezierCurveTo(-s * 0.36, s * 0.26, -s * 0.44, -s * 0.34, 0, -s * 0.44); g.fill();
    g.shadowBlur = 0; g.strokeStyle = 'rgba(0,0,0,.09)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -s * 0.34); g.quadraticCurveTo(s * 0.03, 0, 0, s * 0.36); g.stroke();
    return c;
  }
  function count() { var n = cfg.anim.density || 28; return Math.round(n * (U.isMobile() ? 0.6 : 1)); }
  function spawn(p, initial) {
    var sp = cfg.anim.speed || 1, sz = cfg.anim.size || 1;
    p.x = Math.random() * W; p.y = initial ? -Math.random() * H : -30 - Math.random() * 60; p.vy = (26 + Math.random() * 38) * sp; p.sway = 16 + Math.random() * 38; p.f = 0.35 + Math.random() * 0.7;
    p.ph = Math.random() * 6.28; p.rot = Math.random() * 6.28; p.vr = (Math.random() - 0.5) * 1.5; p.s = (14 + Math.random() * 16) * sz; p.spr = Math.floor(Math.random() * sprites.length); p.fl = Math.random() * 6.28; p.ff = 1 + Math.random() * 2; p.a = 0.55 + Math.random() * 0.4;
  }
  function resize() {
    if (!cv) return; dpr = Math.min(window.devicePixelRatio || 1, U.isMobile() ? 1.5 : 2); W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px';
  }
  function frame(now) {
    if (!running) return; raf = requestAnimationFrame(frame);
    var dt = Math.min(0.05, (now - last) / 1000); last = now; var t = (now - T0) / 1000;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i]; p.y += p.vy * dt; p.rot += p.vr * dt; if (p.y > H + 40) spawn(p, false);
      var x = p.x + Math.sin(t * p.f + p.ph) * p.sway, sy = 0.25 + 0.75 * Math.abs(Math.cos(t * p.ff + p.fl));
      ctx.globalAlpha = p.a; ctx.save(); ctx.translate(x, p.y); ctx.rotate(p.rot); ctx.scale(1, sy); ctx.drawImage(sprites[p.spr], -p.s / 2, -p.s / 2, p.s, p.s); ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
  M.setup = function (c) {
    cfg = c; var was = running; M.stop();
    var on = c.anim.petals && !P.state.reduced;
    if (!on) { if (cv) { cv.remove(); cv = null; } return; }
    if (!cv) { cv = document.createElement('canvas'); cv.id = 'petals'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv); ctx = cv.getContext('2d'); window.addEventListener('resize', U.debounce(resize, 200)); }
    resize(); var cols = FP.resolveTheme(c).colors.petals || ['#fff']; sprites = cols.map(sprite);
    parts = []; for (var i = 0, n = count(); i < n; i++) { var p = {}; spawn(p, true); parts.push(p); }
    if (was || P.state.introDone || P.state.preview) M.start();
  };
  M.start = function () { if (!cv || running || !cfg || !cfg.anim.petals || P.state.reduced) return; running = true; last = performance.now(); T0 = last; raf = requestAnimationFrame(frame); };
  M.stop = function () { running = false; cancelAnimationFrame(raf); };
  document.addEventListener('visibilitychange', function () { if (document.hidden) { running && (running = false, cancelAnimationFrame(raf), M._was = true); } else if (M._was) { M._was = false; M.start(); } });
})();
