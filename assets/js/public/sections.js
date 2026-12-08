/* ==========================================================================
   FP.pub.sections — hero, verset, compte à rebours, lieu, message final.
   (galerie → gallery.js ; confirmation de présence → rsvp.js)
   ========================================================================== */
(function () {
  'use strict';
  var FP = window.FP, U = FP.util, P = FP.pub, S = P.sections, T = P.tx;

  /** Texte stylé en ligne (boutons, libellés) */
  P.txInline = function (cfg, id) {
    var d = FP.textBlockById(id) || {}, b = cfg.texts[id] || {};
    return '<span class="tx" data-tx="' + id + '" style="' + P.txStyle(d, b) + '">' + P.nl(FP.text(cfg, id)) + '</span>';
  };
  var chevron = function (cfg, id) {
    var act = P.activeSections(cfg), next = act[act.indexOf(id) + 1]; if (!next) return '';
    var lbl = FP.text(cfg, 'hero.cta');
    return '<div class="chev-wrap">' + (lbl && !(cfg.texts['hero.cta'] || {}).hidden ? '<span class="tx chev-lbl" data-tx="hero.cta" style="' + P.txStyle(FP.textBlockById('hero.cta'), cfg.texts['hero.cta']) + '">' + U.esc(lbl) + '</span>' : '') +
      '<a class="chev" href="#sec-' + next + '" data-scroll="' + next + '" aria-label="' + U.esc(lbl || 'Faire défiler') + '">' + P.icon.chevron + '</a></div>';
  };
  var cornerOrn = function (cfg) { var c = FP.resolveTheme(cfg).colors.ornament, svg = FP.patterns.corner(c); return '<span class="corner c-tr" aria-hidden="true">' + svg + '</span><span class="corner c-br" aria-hidden="true">' + svg + '</span>'; };

  /* ============================== PRÉSENTATION ============================== */
  S.hero = function (cfg, s) {
    var c = cfg.couple, couples = FP.couples(cfg), multi = couples.length > 1;
    var ph = s.photo || {}, hasPhoto = !!P.media(ph.src), bgMode = s.layout === 'photo-bg';
    var frame = hasPhoto && !bgMode ? '<figure class="frame shape-' + (ph.shape || 'arch') + ' hero-frame rv">' + P.img(ph, { cls: 'frame-img', eager: true, sizes: '(max-width:720px) 80vw, 460px', smW: 600, bigW: 1200 }) + P.badge(cfg, ph) + '<span class="frame-glow"></span></figure>' : '';
    var bgImg = hasPhoto && bgMode ? '<div class="hero-bgphoto">' + P.img(ph, { cls: 'bgphoto-img', eager: true, sizes: '100vw' }) + '</div><div class="hero-bgveil"></div>' : '';
    var nm = function (x) { return '<div class="nm">' + T(cfg, 'hero.first', 'div', 'first', U.esc(x.f)) + T(cfg, 'hero.last', 'div', 'last', U.esc(x.l)) + '</div>'; };
    var row = function (k) { return '<div class="names names-' + (c.layout || 'inline') + '">' + nm(k.ppl[0]) + '<div class="amp rv" aria-hidden="true">' + U.esc(c.separator) + '</div>' + nm(k.ppl[1]) + '</div>'; };
    var names = multi ? '<div class="names-multi" data-couples="' + couples.length + '">' + couples.map(row).join('<div class="multi-sep rv" aria-hidden="true"><i></i></div>') + '</div>' : row(couples[0]);
    var when = '';
    if (s.showDate) when += '<span class="when-i">' + P.icon.calendar + '</span><span>' + U.esc(U.dateFr(cfg.event.date)) + '</span>';
    if (s.showDate && s.showTime) when += '<span class="when-sep" aria-hidden="true"></span>';
    if (s.showTime) when += '<span class="when-i">' + P.icon.clock + '</span><span>à ' + U.esc(U.timeFr(cfg.event.time, cfg.event.timeFormat === 'spaced' ? 'spaced' : '')) + '</span>';
    var inner = '<div class="hero-grid hero-lay-' + (s.layout || 'photo-left') + '">' + frame +
      '<div class="hero-text">' + names + T(cfg, 'hero.invitation', 'p', 'invitation') + (s.showOrnament ? P.divider(cfg) : '') + (when ? T(cfg, 'hero.date', 'div', 'when', when) : '') + '</div></div>' +
      (s.showOrnament ? cornerOrn(cfg) : '') + P.decor(cfg, 'rosesA', 'hero-roses') + chevron(cfg, 'hero');
    return P.sec(cfg, 'hero', bgImg + inner, 'hero-' + (s.layout || 'photo-left'));
  };

  /* ================================ VERSET ================================== */
  S.verse = function (cfg, s) {
    var ar = (FP.text(cfg, 'verse.arabic') || '').trim(), lay = s.layout || 'image-left';
    var img = s.showImage && s.image && P.media(s.image.src) ? '<figure class="frame shape-' + (s.image.shape || 'arch') + ' verse-frame rv">' + P.img(s.image, { cls: 'frame-img', sizes: '(max-width:720px) 70vw, 300px', smW: 600, bigW: 900 }) + P.badge(cfg, s.image) + '</figure>' : '';
    var btn = ar ? '<button class="pill pill-dark rv" type="button" data-arabic-toggle aria-expanded="false" aria-controls="verse-ar">' + P.icon.eye + P.txInline(cfg, 'verse.arabicBtn') + '</button>' : '';
    var bas = s.showBasmala ? T(cfg, 'verse.basmala', 'div', 'basmala') : '';
    var side = (bas || btn) ? '<div class="verse-side">' + bas + btn + '</div>' : '';
    var text = '<div class="verse-main">' + T(cfg, 'verse.title', 'h2', 'sec-title') + P.divider(cfg) + T(cfg, 'verse.text', 'blockquote', 'verse-text') + (s.showReference ? T(cfg, 'verse.reference', 'p', 'verse-ref') : '') +
      (ar ? '<div id="verse-ar" class="verse-ar" hidden>' + T(cfg, 'verse.arabic', 'p', 'arabic-text') + '</div>' : '') + '</div>';
    var inner = '<div class="verse-card verse-lay-' + (img ? lay : 'no-image') + '">' + img + text + side + '</div>' + P.decor(cfg, 'quran', 'verse-quran');
    return P.sec(cfg, 'verse', inner);
  };
  P.inits.verse = function (cfg, s, el) {
    var b = el.querySelector('[data-arabic-toggle]'), box = el.querySelector('#verse-ar'); if (!b || !box) return;
    b.addEventListener('click', function () { var open = box.hasAttribute('hidden'); box.toggleAttribute('hidden', !open); b.setAttribute('aria-expanded', String(open)); });
  };

  /* ============================ COMPTE À REBOURS ============================= */
  S.countdown = function (cfg, s) {
    var keys = ['days', 'hours', 'minutes', 'seconds'];
    var units = keys.map(function (k) { return '<div class="cd-unit"><div class="cd-box"><span class="cd-num" data-n="' + k + '">00</span></div>' + T(cfg, 'countdown.' + k, 'div', 'cd-lbl') + '</div>'; }).join('');
    var inner = P.decor(cfg, 'rings', 'cd-rings') + P.decor(cfg, 'lantern', 'cd-lantern') +
      (s.showTitle !== false ? T(cfg, 'countdown.title', 'h2', 'sec-title') : '') +
      '<div class="cd cd-' + (s.style || 'ornate') + ' rv" role="timer" aria-live="off" aria-label="Compte à rebours jusqu’au mariage">' + units + '</div>' +
      T(cfg, 'countdown.done', 'p', 'cd-done');
    return P.sec(cfg, 'countdown', inner);
  };
  P.inits.countdown = function (cfg, s, el) {
    var target = FP.eventMs(cfg), nums = {}, last = {}, wrap = el.querySelector('.cd'), done = el.querySelector('.cd-done');
    ['days', 'hours', 'minutes', 'seconds'].forEach(function (k) { nums[k] = el.querySelector('[data-n="' + k + '"]'); });
    if (done) done.hidden = true;
    function tick() {
      var c = U.countdown(target);
      if (c.done) { wrap.hidden = true; if (done) { done.hidden = false; done.classList.add('in'); } else { /* pas de message : on affiche des zéros */ wrap.hidden = false; } return; }
      wrap.hidden = false; if (done) done.hidden = true;
      ['days', 'hours', 'minutes', 'seconds'].forEach(function (k) {
        var v = c[k], t = k === 'days' ? (v < 10 ? '0' + v : '' + v) : U.pad2(v);
        if (last[k] !== t) { last[k] = t; nums[k].textContent = t; if (k === 'seconds' && !P.state.reduced) { nums[k].classList.remove('tick'); void nums[k].offsetWidth; nums[k].classList.add('tick'); } }
      });
    }
    tick(); P.every(tick, 1000);
  };

  /* ============================ LIEU & CARTE ================================= */
  P.mapLinks = function (s) {
    var lat = parseFloat(s.lat), lng = parseFloat(s.lng), hasC = isFinite(lat) && isFinite(lng) && s.lat !== '' && s.lng !== '';
    var nm = (s.name || '').trim(), ad = (s.address || '').trim(), addr = (nm && ad && ad.toLowerCase().indexOf(nm.toLowerCase()) < 0) ? nm + ', ' + ad : (ad || nm), q = hasC ? lat + ',' + lng : addr, e = encodeURIComponent;
    var L = {
      hasC: hasC, q: q,
      route: 'https://www.google.com/maps/dir/?api=1&destination=' + e(q),
      google: s.mapLink && /^https?:\/\//.test(s.mapLink) ? s.mapLink : 'https://www.google.com/maps/search/?api=1&query=' + e(q),
      osm: hasC ? 'https://www.openstreetmap.org/?mlat=' + lat + '&mlon=' + lng + '#map=17/' + lat + '/' + lng : 'https://www.openstreetmap.org/search?query=' + e(addr),
      waze: hasC ? 'https://waze.com/ul?ll=' + e(q) + '&navigate=yes' : 'https://waze.com/ul?q=' + e(addr) + '&navigate=yes',
      apple: 'https://maps.apple.com/?' + (hasC ? 'll=' + e(q) + '&q=' + e(s.name || 'Lieu') : 'q=' + e(addr)),
      embed: ''
    };
    if (hasC) L.embed = 'https://www.openstreetmap.org/export/embed.html?bbox=' + e((lng - 0.008) + ',' + (lat - 0.005) + ',' + (lng + 0.008) + ',' + (lat + 0.005)) + '&layer=mapnik&marker=' + e(lat + ',' + lng);
    else if (addr) L.embed = 'https://maps.google.com/maps?q=' + e(addr) + '&z=15&output=embed';
    return L;
  };
  var fallbackMap = function (name) {
    return '<svg class="map-fb-svg" viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<rect width="400" height="250" fill="#e8ece6"/><path d="M-10 60 C80 40 140 90 230 70 S360 20 420 50 L420 0 L-10 0Z" fill="#d6e4d0"/><rect x="30" y="140" width="110" height="80" rx="10" fill="#d9e6d3"/>' +
      '<g fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"><path d="M-10 190 C90 150 160 200 250 150 S370 120 420 140"/><path d="M110 -10 C130 60 90 120 120 260"/><path d="M290 -10 C270 60 310 140 280 260"/></g>' +
      '<g fill="none" stroke="#f6d78a" stroke-width="5" stroke-linecap="round"><path d="M-10 110 L420 190"/></g><g fill="none" stroke="#fff" stroke-width="3" opacity=".9"><path d="M-10 230 L420 90"/><path d="M200 -10 L205 260"/></g>' +
      '<g transform="translate(200 112)"><ellipse cx="0" cy="26" rx="13" ry="4" fill="#000" opacity=".18"/><path d="M0 24C-4 14-16 4-16-8a16 16 0 0 1 32 0C16 4 4 14 0 24z" fill="#d9372f"/><circle cx="0" cy="-8" r="6" fill="#fff"/></g></svg>' +
      '<span class="map-fb-name">' + U.esc(name || '') + '</span>';
  };
  S.place = function (cfg, s) {
    var L = P.mapLinks(s), t = function (id) { return P.txInline(cfg, id); };
    var rows = '<div class="info-row rv"><span class="info-i">' + P.icon.calendar + '</span><div><div class="info-k">' + t('place.lblDate') + '</div><div class="info-v">' + U.esc(U.dateFr(cfg.event.date)) + '</div></div></div>' +
      '<div class="info-row rv"><span class="info-i">' + P.icon.clock + '</span><div><div class="info-k">' + t('place.lblTime') + '</div><div class="info-v">' + U.esc(U.timeFr(cfg.event.time, cfg.event.timeFormat === 'spaced' ? 'spaced' : '')) + '</div></div></div>' +
      '<div class="info-row rv"><span class="info-i">' + P.icon.pin + '</span><div><div class="info-k">' + t('place.lblPlace') + '</div><div class="info-v">' + U.esc(s.address || s.name) + '</div></div></div>';
    var other = '';
    if (s.btnOther && s.btnOther !== 'none') {
      var lst = [['osm', 'OpenStreetMap'], ['waze', 'Waze'], ['apple', 'Plans (Apple)']];
      if (s.btnOther !== 'all') lst = lst.filter(function (x) { return x[0] === s.btnOther; });
      other = lst.length === 1 ? '<a class="pill pill-light" href="' + U.esc(L[lst[0][0]]) + '" target="_blank" rel="noopener">' + P.icon.compass + t('place.btnOther') + ' — ' + lst[0][1] + '</a>'
        : '<details class="menu"><summary class="pill pill-light">' + P.icon.compass + t('place.btnOther') + '</summary><div class="menu-list">' + lst.map(function (x) { return '<a href="' + U.esc(L[x[0]]) + '" target="_blank" rel="noopener">' + x[1] + '</a>'; }).join('') + '</div></details>';
    }
    var actions = '<div class="map-actions">' + (s.btnRoute !== false ? '<a class="pill pill-dark" href="' + U.esc(L.route) + '" target="_blank" rel="noopener">' + P.icon.route + t('place.btnRoute') + '</a>' : '') +
      (s.btnGoogle !== false ? '<a class="pill pill-light" href="' + U.esc(L.google) + '" target="_blank" rel="noopener">' + P.icon.gmap + t('place.btnGoogle') + '</a>' : '') + other + '</div>';
    var map = '<div class="map-col rv"><div class="map-card" data-embed="' + U.esc(s.mapMode === 'none' ? '' : L.embed) + '" data-mode="' + U.esc(s.mapMode || 'auto') + '"><div class="map-fb">' + fallbackMap(s.name) + '</div></div>' + actions + '</div>';
    var welcome = s.showWelcome !== false ? '<div class="welcome rv"><div class="welcome-ic">' + P.icon.mosque + '</div>' + T(cfg, 'place.welcome', 'p', 'welcome-t') + '</div>' : '';
    var inner = T(cfg, 'place.title', 'h2', 'sec-title') + '<div class="place-grid"><div class="info-col">' + rows + (s.showNotes !== false ? T(cfg, 'place.notes', 'p', 'notes') : '') + '</div>' + map + welcome + '</div>';
    return P.sec(cfg, 'place', inner);
  };
  P.inits.place = function (cfg, s, el) {
    var card = el.querySelector('.map-card'); if (!card) return;
    var url = card.getAttribute('data-embed'), mode = card.getAttribute('data-mode'); if (!url) return;
    function load() {
      if (card.querySelector('iframe')) return;
      var f = document.createElement('iframe'); f.title = 'Carte du lieu : ' + (s.name || ''); f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade'; f.src = url;
      f.addEventListener('load', function () { card.classList.add('map-on'); }); card.appendChild(f);
    }
    if (mode === 'click') {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'pill pill-dark map-load'; b.innerHTML = P.icon.pin + '<span>Afficher la carte interactive</span>'; b.onclick = function () { b.remove(); load(); }; card.appendChild(b);
    } else if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); if (navigator.onLine !== false) load(); } }, { rootMargin: '200px' }); io.observe(card);
    } else load();
  };

  /* ============================== MESSAGE FINAL ============================== */
  S.thanks = function (cfg, s) {
    var nm = FP.coupleLines(cfg).map(U.esc).join('<br>'), multi = FP.isMulti(cfg);
    var inner = P.decor(cfg, 'rosesB', 'thanks-roses-r') + P.decor(cfg, 'rosesA', 'thanks-roses-l') +
      T(cfg, 'thanks.title', 'h2', 'sec-title big') + T(cfg, 'thanks.text', 'p', 'thanks-t') + (s.showHeart !== false ? '<div class="heart rv">' + P.icon.heart + '</div>' : '') +
      (s.showInvocation !== false ? T(cfg, 'thanks.invocation', 'p', 'thanks-inv') : '') + P.divider(cfg) +
      T(cfg, 'thanks.names', 'div', 'thanks-names' + (multi ? ' multi' : ''), nm) + (s.showDate !== false ? T(cfg, 'thanks.date', 'div', 'thanks-date', U.esc(U.dateFr(cfg.event.date)) + ' · ' + U.esc(U.timeFr(cfg.event.time, cfg.event.timeFormat === 'spaced' ? 'spaced' : ''))) : '');
    return P.sec(cfg, 'thanks', inner);
  };
})();
