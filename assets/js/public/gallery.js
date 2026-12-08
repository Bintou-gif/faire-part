/* ==========================================================================
   Galerie « Nos souvenirs » : carrousel horizontal (tactile + boutons + glisser),
   dispositions carrousel / focus / mosaïque, lecture automatique réglable,
   aperçu agrandi (lightbox) accessible au clavier, vidéos à la demande.
   ========================================================================== */
(function () {
  'use strict';
  var FP = window.FP, U = FP.util, P = FP.pub, T = P.tx;

  function itemHtml(cfg, s, it, i) {
    var isV = it.type === 'video', thumb = isV ? { src: it.poster || it.thumb, alt: it.alt } : { src: it.src, srcSm: it.srcSm, alt: it.alt };
    var im = P.media(thumb.src) ? P.img(thumb, { cls: 'ci-img', sizes: '(max-width:720px) 72vw, 320px', smW: 480, bigW: 1200, useSm: true }) : '<span class="ci-ph"></span>';
    var cap = s.showCaptions !== false && it.caption ? '<span class="ci-cap">' + U.esc(it.caption) + '</span>' : '';
    return '<button type="button" class="car-item ' + (isV ? 'is-video' : 'is-image') + '" role="listitem" data-i="' + i + '" aria-label="' + U.esc((isV ? 'Lire la vidéo : ' : 'Agrandir : ') + (it.caption || it.alt || 'média ' + (i + 1))) + '">' +
      '<span class="ci-frame">' + im + (isV ? '<span class="ci-play">' + P.icon.play + '</span>' : '') + (cfg.meta.showDemoBadges && it.demo ? '<span class="demo-badge sm">Démo</span>' : '') + '</span>' + cap + '</button>';
  }

  P.sections.gallery = function (cfg, s) {
    var items = (s.items || []).filter(function (it) { return it && (P.media(it.src) || it.type === 'video'); });
    var lay = s.layout || 'carousel', head = T(cfg, 'gallery.title', 'h2', 'sec-title') + T(cfg, 'gallery.subtitle', 'p', 'sec-sub');
    if (!items.length) return P.sec(cfg, 'gallery', head + '<p class="empty">La galerie est vide pour le moment.</p>');
    // la photo de couverture passe en premier
    var ordered = items.slice(); if (s.cover) { var ci = ordered.findIndex(function (x) { return x.id === s.cover; }); if (ci > 0) ordered.unshift(ordered.splice(ci, 1)[0]); }
    var list = ordered.map(function (it, i) { return itemHtml(cfg, s, it, i); }).join('');
    var body = lay === 'mosaic' ? '<div class="mosaic rv" role="list">' + list + '</div>' :
      '<div class="car car-' + lay + ' rv" data-autoplay="' + (s.autoplay || 0) + '"><button type="button" class="car-btn prev" aria-label="Précédent">' + P.icon.left + '</button>' +
      '<div class="car-track" role="list" tabindex="0" aria-label="Galerie de photos et vidéos">' + list + '</div><button type="button" class="car-btn next" aria-label="Suivant">' + P.icon.right + '</button><div class="car-dots" aria-hidden="true"></div></div>';
    var el = P.sec(cfg, 'gallery', P.decor(cfg, 'lantern', 'gal-lantern') + head + body);
    P._galleryItems = ordered; return el;
  };

  P.inits.gallery = function (cfg, s, el) {
    var items = P._galleryItems || [], track = el.querySelector('.car-track'), car = el.querySelector('.car');
    el.addEventListener('click', function (e) {
      var b = e.target.closest('.car-item'); if (!b || el._drag) return; Lightbox.open(items, +b.getAttribute('data-i'), b);
    });
    if (!track) return;
    var prev = car.querySelector('.prev'), next = car.querySelector('.next'), dots = car.querySelector('.car-dots'), kids = track.children;
    function step() { var k = kids[0], g = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 16; return k ? k.getBoundingClientRect().width + g : track.clientWidth * 0.8; }
    function pages() { return Math.max(1, Math.round(track.scrollWidth / Math.max(1, track.clientWidth))); }
    function buildDots() {
      var n = Math.min(pages(), 12); dots.innerHTML = ''; if (n < 2) return;
      for (var i = 0; i < n; i++) { var d = document.createElement('i'); dots.appendChild(d); }
    }
    function sync() {
      var max = track.scrollWidth - track.clientWidth, x = track.scrollLeft;
      prev.disabled = x <= 2; next.disabled = x >= max - 2;
      var n = dots.children.length; if (n) { var a = max <= 0 ? 0 : Math.round(x / max * (n - 1)); for (var i = 0; i < n; i++) dots.children[i].classList.toggle('on', i === a); }
      if (car.classList.contains('car-focus')) {
        var c = track.getBoundingClientRect(), mid = c.left + c.width / 2, best = null, bd = 1e9;
        Array.prototype.forEach.call(kids, function (k) { var r = k.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - mid); if (d < bd) { bd = d; best = k; } k.classList.remove('is-active'); });
        if (best) best.classList.add('is-active');
      }
    }
    var raf; track.addEventListener('scroll', function () { cancelAnimationFrame(raf); raf = requestAnimationFrame(sync); }, { passive: true });
    window.addEventListener('resize', U.debounce(function () { buildDots(); sync(); }, 150));
    function go(dir) {
      var max = track.scrollWidth - track.clientWidth;
      if (dir > 0 && track.scrollLeft >= max - 4) track.scrollTo({ left: 0, behavior: P.state.reduced ? 'auto' : 'smooth' });
      else track.scrollBy({ left: dir * step(), behavior: P.state.reduced ? 'auto' : 'smooth' });
    }
    prev.addEventListener('click', function () { go(-1); }); next.addEventListener('click', function () { go(1); });
    track.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); } });
    /* glisser à la souris (le tactile utilise le défilement natif) */
    var down = null;
    track.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = { x: e.clientX, l: track.scrollLeft, moved: false }; });
    window.addEventListener('pointermove', function (e) {
      if (!down) return; var dx = e.clientX - down.x;
      if (Math.abs(dx) > 6) { down.moved = true; track.classList.add('dragging'); track.scrollLeft = down.l - dx; }
    });
    window.addEventListener('pointerup', function () {
      if (down && down.moved) { el._drag = true; setTimeout(function () { el._drag = false; }, 60); }
      down = null; track.classList.remove('dragging');
    });
    buildDots(); sync(); setTimeout(function () { buildDots(); sync(); }, 600);
    /* lecture automatique (désactivable : 0 = arrêt) */
    var secs = +car.getAttribute('data-autoplay') || 0, paused = false, visible = false, resume;
    if (secs > 0 && !P.state.reduced) {
      var hold = function () { paused = true; clearTimeout(resume); resume = setTimeout(function () { paused = false; }, 6000); };
      ['pointerenter', 'focusin', 'touchstart', 'wheel'].forEach(function (ev) { car.addEventListener(ev, hold, { passive: true }); });
      car.addEventListener('pointerleave', function () { clearTimeout(resume); resume = setTimeout(function () { paused = false; }, 2500); });
      if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(car); else visible = true;
      P.every(function () { if (!paused && visible && !document.hidden && !Lightbox.isOpen()) go(1); }, Math.max(2, secs) * 1000);
    }
  };

  /* ------------------------------------------------------------ lightbox */
  var Lightbox = P.lightbox = (function () {
    var root, items = [], idx = 0, opener = null, sx = null;
    function build() {
      root = document.createElement('div'); root.className = 'lb'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Aperçu agrandi'); root.hidden = true;
      root.innerHTML = '<button class="lb-close" type="button" aria-label="Fermer">' + P.icon.close + '</button><button class="lb-nav lb-prev" type="button" aria-label="Précédent">' + P.icon.left + '</button>' +
        '<figure class="lb-fig"><div class="lb-media"></div><figcaption class="lb-cap"></figcaption></figure><button class="lb-nav lb-next" type="button" aria-label="Suivant">' + P.icon.right + '</button><div class="lb-count" aria-live="polite"></div>';
      document.body.appendChild(root);
      root.addEventListener('click', function (e) { if (e.target === root || e.target.classList.contains('lb-fig')) close(); });
      root.querySelector('.lb-close').onclick = close; root.querySelector('.lb-prev').onclick = function () { show(idx - 1); }; root.querySelector('.lb-next').onclick = function () { show(idx + 1); };
      root.addEventListener('pointerdown', function (e) { sx = e.clientX; });
      root.addEventListener('pointerup', function (e) { if (sx == null) return; var dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 60 && !e.target.closest('video')) show(idx + (dx < 0 ? 1 : -1)); });
      document.addEventListener('keydown', function (e) {
        if (root.hidden) return;
        if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') show(idx + 1); else if (e.key === 'ArrowLeft') show(idx - 1);
        else if (e.key === 'Tab') { var f = root.querySelectorAll('button:not([disabled])'), a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
      });
    }
    function show(i) {
      if (!items.length) return; idx = (i + items.length) % items.length;
      var it = items[idx], m = root.querySelector('.lb-media'); m.innerHTML = '';
      if (it.type === 'video') {
        var v = document.createElement('video'); v.controls = true; v.playsInline = true; v.preload = 'none'; v.setAttribute('playsinline', ''); if (it.poster) v.poster = P.media(it.poster); v.src = P.media(it.src); v.setAttribute('aria-label', it.alt || it.caption || 'Vidéo'); m.appendChild(v);
      } else { var im = new Image(); im.src = P.media(it.src); im.alt = it.alt || ''; m.appendChild(im); }
      root.querySelector('.lb-cap').textContent = it.caption || ''; root.querySelector('.lb-count').textContent = (idx + 1) + ' / ' + items.length;
      var n = items[(idx + 1) % items.length]; if (n && n.type !== 'video') new Image().src = P.media(n.src);
    }
    function open(list, i, from) {
      if (!root) build(); items = list; opener = from || document.activeElement; root.hidden = false; document.body.classList.add('no-scroll'); show(i);
      requestAnimationFrame(function () { root.classList.add('on'); root.querySelector('.lb-close').focus(); });
    }
    function close() {
      var v = root.querySelector('video'); if (v) v.pause(); root.classList.remove('on'); root.hidden = true; root.querySelector('.lb-media').innerHTML = '';
      if (!document.getElementById('intro')) document.body.classList.remove('no-scroll'); if (opener && opener.focus) opener.focus();
    }
    return { open: open, close: close, isOpen: function () { return !!root && !root.hidden; } };
  })();
})();
