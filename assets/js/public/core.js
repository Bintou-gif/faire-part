/* ==========================================================================
   FP.pub (cœur) — page publique : chargement de la config, thème, polices,
   helpers de rendu (textes stylés, images, fonds), orchestration, aperçu live.
   La page est une FONCTION PURE de la config JSON (data/site.json).
   ========================================================================== */
(function () {
  'use strict';
  var FP = window.FP, U = FP.util;
  var P = FP.pub = { state: { cfg: null, reduced: false, preview: /[?&]preview=1/.test(location.search), media: {}, introDone: false, rendered: false }, sections: {}, inits: {}, timers: [], mods: {} };

  /* ---------- icônes (SVG inline, trait fin) ---------- */
  var ic = function (d, vb) { return '<svg class="ic" viewBox="' + (vb || '0 0 24 24') + '" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  P.icon = {
    calendar: ic('<rect x="3.5" y="5" width="17" height="15.5" rx="2.2"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 17.2h.01M12 17.2h.01" stroke-width="2.2"/>'),
    clock: ic('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.2V12l3.2 2"/>'),
    pin: ic('<path d="M12 21s6.5-5.7 6.5-11A6.5 6.5 0 0 0 5.5 10c0 5.3 6.5 11 6.5 11z"/><circle cx="12" cy="10" r="2.4"/>'),
    route: ic('<circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8.2 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.8"/>'),
    hand: ic('<path d="M9 11.5V5.2a1.6 1.6 0 0 1 3.2 0V10m0-.6a1.5 1.5 0 0 1 3 0v1m0-.2a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1.2a5 5 0 0 1-4-2L5 15.5a1.6 1.6 0 0 1 2.5-2L9 15"/>'),
    chevron: ic('<path d="M6 9.5l6 6 6-6"/>'),
    left: ic('<path d="M14.5 6l-6 6 6 6"/>'), right: ic('<path d="M9.5 6l6 6-6 6"/>'),
    play: '<svg class="ic" viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>',
    pause: '<svg class="ic" viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1"/><rect x="13.5" y="5" width="4" height="14" rx="1"/></svg>',
    music: ic('<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5" fill="currentColor"/><circle cx="16.5" cy="16" r="2.5" fill="currentColor"/>'),
    vol: ic('<path d="M4 9.5v5h3.5l5 4v-13l-5 4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/>'),
    mute: ic('<path d="M4 9.5v5h3.5l5 4v-13l-5 4z"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5"/>'),
    eye: ic('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>'),
    heart: '<svg class="ic" viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M12 20.5S3.5 15 3.5 9.2A4.7 4.7 0 0 1 12 6.6a4.7 4.7 0 0 1 8.5 2.6C20.5 15 12 20.5 12 20.5z"/></svg>',
    close: ic('<path d="M6 6l12 12M18 6L6 18"/>'),
    wa: '<svg class="ic" viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M12 2.2a9.7 9.7 0 0 0-8.3 14.7L2.3 21.8l5-1.3A9.7 9.7 0 1 0 12 2.2zm0 17.7c-1.5 0-2.9-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9zm4.4-6c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1-1.3-.6-2.200-1.200-3-2.600-.1-.2 0-.3.1-.5l.4-.5.2-.4c.1-.2 0-.3 0-.5l-.7-1.700c-.2-.4-.4-.4-.6-.4h-.5c-.2 0-.5.100-.7.300-.8.800-1 1.700-.9 2.600.2 1 .8 2 1.600 2.800 1.200 1.300 2.700 2.200 4.400 2.600.9.200 1.600.2 2.200 0 .7-.2 1.700-1 1.900-1.700.1-.5.1-1 0-1.100l-.4-.2z"/></svg>',
    mosque: '<svg class="ic ic-mosque" viewBox="0 0 64 48" width="1em" height="1em" fill="currentColor" aria-hidden="true"><path d="M32 3c-1.500 3-1.500 5 0 7 1.500-2 1.500-4 0-7zM32 10c-7 3-12 8-12 14h24c0-6-5-11-12-14zM8 14l2.200 5H5.800L8 14zm0 5v29M56 14l2.200 5h-4.400L56 14zm0 5v29M17 24h30v6H17zM15 30h34v18H15zM29 48v-8a3 3 0 0 1 6 0v8z" fill-rule="evenodd"/></svg>',
    gmap: ic('<path d="M12 21s6.500-5.700 6.500-11A6.500 6.500 0 0 0 5.500 10c0 5.300 6.500 11 6.500 11z"/><circle cx="12" cy="10" r="2.400" fill="currentColor"/>'),
    compass: ic('<circle cx="12" cy="12" r="9"/><path d="M15.500 8.500l-2 5-5 2 2-5z"/>')
  };

  /* ---------- médias ---------- */
  P.media = function (ref) { if (!ref) return ''; return /^idb:/.test(ref) ? (P.state.media[ref] || '') : ref; };
  P.esc = U.esc;
  P.nl = function (s) { return U.esc(s).replace(/\n/g, '<br>'); };
  P.badge = function (cfg, o) { return cfg.meta.showDemoBadges && o && o.demo ? '<span class="demo-badge">Image de démonstration</span>' : ''; };

  /** <img> responsive, avec cadrage (x, y) et zoom */
  P.img = function (o, opt) {
    opt = opt || {}; var src = P.media(o && o.src); if (!src) return '';
    var x = o.x == null ? 50 : o.x, y = o.y == null ? 50 : o.y, st = 'object-position:' + x + '% ' + y + '%';
    if (o.zoom && o.zoom !== 100) st += ';transform:scale(' + (o.zoom / 100) + ');transform-origin:' + x + '% ' + y + '%';
    var sm = P.media(o.srcSm), set = sm && sm !== src ? ' srcset="' + U.esc(sm) + ' ' + (opt.smW || 480) + 'w, ' + U.esc(src) + ' ' + (opt.bigW || 1200) + 'w" sizes="' + (opt.sizes || '(max-width:720px) 90vw, 480px') + '"' : '';
    return '<img class="' + (opt.cls || '') + '" src="' + U.esc(sm && sm !== src && opt.useSm ? sm : src) + '"' + set + ' alt="' + U.esc(o.alt || '') + '" ' + (opt.eager ? 'fetchpriority="high"' : 'loading="lazy"') + ' decoding="async" style="' + st + '">';
  };
  document.addEventListener('error', function (e) { var t = e.target; if (t && t.tagName === 'IMG') t.classList.add('img-err'); }, true);

  /* ---------- textes stylés (chaque bloc = contenu + style modifiables) ---------- */
  var ROLES = { display: 1, heading: 1, body: 1, arabic: 1 };
  P.txStyle = function (d, b) {
    var s = [], f = (b && b.font) || (d && d.font);
    if (f) s.push('font-family:' + (ROLES[f] ? 'var(--f-' + f + ')' : FP.fontStack(f)));
    if (b) {
      if (b.size && b.size !== 100) s.push('--tx-scale:' + (b.size / 100));
      if (b.weight) s.push('font-weight:' + b.weight);
      if (b.italic === true) s.push('font-style:italic'); else if (b.italic === false) s.push('font-style:normal');
      if (b.color) s.push('color:' + b.color);
      if (b.align) s.push('text-align:' + b.align);
      if (b.ls != null && b.ls !== '') s.push('letter-spacing:' + b.ls + 'em');
      if (b.lh != null && b.lh !== '') s.push('line-height:' + b.lh);
      if (b.mt) s.push('margin-top:' + b.mt + 'px');
      if (b.mb) s.push('margin-bottom:' + b.mb + 'px');
    }
    return s.join(';');
  };
  /** P.tx(cfg,'hero.invitation','p','invitation') ; content (HTML déjà échappé) remplace le texte pour les blocs dynamiques */
  P.tx = function (cfg, id, tag, cls, content) {
    var d = FP.textBlockById(id) || {}, b = cfg.texts[id] || {};
    var force = id === 'verse.text' && cfg.sections.verse.alwaysVisible;
    if (b.hidden && !force) return '';
    var html = content != null ? content : P.nl(FP.text(cfg, id));
    if (!html) return '';
    return '<' + tag + ' class="tx ' + (cls || '') + ' rv" data-tx="' + id + '"' + (d.rtl ? ' dir="rtl" lang="ar"' : '') + ' style="' + P.txStyle(d, b) + '">' + html + '</' + tag + '>';
  };

  /* ---------- fonds de section ---------- */
  P.patternCss = function (cfg, opacityMul) {
    var t = FP.resolveTheme(cfg), k = t.pattern.kind; if (!k || k === 'none') return '';
    return 'background-image:' + FP.patterns.tile(k, t.colors.ornament, t.pattern.opacity * (opacityMul || 1)) + ';background-size:' + FP.patterns.tileSize[k] + 'px';
  };
  P.secBg = function (cfg, s) {
    var b = s.bg || {}, st = '', html = '';
    if (b.kind === 'color' && b.color) st = 'background:' + b.color;
    else if (b.kind === 'gradient' && b.color) st = 'background:linear-gradient(' + (b.angle || 160) + 'deg,' + b.color + ',' + (b.color2 || b.color) + ')';
    else if (b.kind === 'image' && b.image && P.media(b.image.src)) {
      var im = b.image, x = im.x == null ? 50 : im.x, y = im.y == null ? 50 : im.y;
      st = 'background:var(--bg) url(' + JSON.stringify(P.media(im.src)).replace(/"/g, "'") + ') ' + x + '% ' + y + '%/' + (im.zoom && im.zoom > 100 ? im.zoom + '%' : 'cover') + ' no-repeat';
    } else st = 'background:linear-gradient(' + (b.angle || 160) + 'deg,var(--bg),var(--bg2))';
    html += '<div class="sec-bg" style="' + st + '"></div>';
    if (b.kind === 'image') html += '<div class="sec-veil" style="background:var(--bg);opacity:' + (b.overlay == null ? 0.55 : b.overlay) + '"></div>';
    if (b.pattern !== false) html += '<div class="sec-pat" style="' + P.patternCss(cfg, s.tone === 'alt' ? 1.1 : 1) + '"></div>';
    return html;
  };
  P.sec = function (cfg, id, inner, cls) {
    var s = cfg.sections[id];
    return '<section id="sec-' + id + '" class="sec sec-' + id + ' tone-' + (s.tone || 'primary') + ' ' + (cls || '') + '" style="--pt:' + (s.padTop == null ? 72 : s.padTop) + 'px;--pb:' + (s.padBottom == null ? 72 : s.padBottom) + 'px" data-sec="' + id + '">' +
      P.secBg(cfg, s) + '<div class="sec-in">' + inner + '</div></section>';
  };
  P.decor = function (cfg, key, cls) {
    var d = cfg.decor && cfg.decor[key]; if (!d || !d.enabled || !P.media(d.src)) return '';
    return '<img class="decor decor-' + key + ' ' + (cls || '') + '" src="' + U.esc(P.media(d.src)) + '" alt="" aria-hidden="true" loading="lazy" decoding="async">';
  };
  P.divider = function (cfg) { var t = FP.resolveTheme(cfg); return '<div class="divider rv">' + FP.patterns.divider(t.ornament, 'currentColor') + '</div>'; };
  P.activeSections = function (cfg) {
    return cfg.order.filter(function (id) { var s = cfg.sections[id]; return s && P.sections[id] && (s.enabled || (id === 'verse' && s.alwaysVisible)); });
  };

  /* ---------- thème, polices, métadonnées ---------- */
  P.applyTheme = function (cfg) {
    var v = FP.cssVars(cfg), r = document.documentElement;
    Object.keys(v).forEach(function (k) { r.style.setProperty(k, v[k]); });
    r.setAttribute('data-theme', FP.resolveTheme(cfg).id || cfg.theme.id);
    var url = FP.googleFontsUrl(FP.usedFontIds(cfg)), link = document.getElementById('fp-fonts');
    if (url) {
      if (!link) { link = document.createElement('link'); link.id = 'fp-fonts'; link.rel = 'stylesheet'; document.head.appendChild(link); }
      if (link.getAttribute('href') !== url) link.setAttribute('href', url);
    }
  };
  P.applyMeta = function (cfg) {
    document.documentElement.lang = cfg.meta.lang || 'fr';
    var mt = FP.meta(cfg); document.title = mt.pageTitle;
    var m = function (sel, val) { var e = document.querySelector(sel); if (e && val) e.setAttribute('content', val); };
    m('meta[name="description"]', mt.shareDescription); m('meta[property="og:title"]', mt.shareTitle); m('meta[property="og:description"]', mt.shareDescription);
    m('meta[name="theme-color"]', FP.resolveTheme(cfg).colors.primary.bg);
  };
  P.detectReduced = function (cfg) {
    var mq = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, ls = null;
    try { ls = localStorage.getItem('fp_anim'); } catch (e) { }
    var low = cfg.anim.autoLowEnd && ((navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || (navigator.connection && navigator.connection.saveData));
    if (ls === 'off') return true; if (ls === 'on') return !!mq;
    return !!(mq || low);
  };

  /* ---------- rendu ---------- */
  P.footer = function (cfg) {
    return '<footer class="foot">' + (cfg.meta.adminLink && !P.state.preview ? '<a class="admin-dot" href="admin/" aria-label="Administration" rel="nofollow">◆</a>' : '') + '</footer>';
  };
  P.clearTimers = function () { P.timers.forEach(function (t) { clearInterval(t); clearTimeout(t); }); P.timers = []; };
  P.every = function (fn, ms) { var t = setInterval(fn, ms); P.timers.push(t); return t; };

  P.unavailable = function (cfg) {
    document.getElementById('app').innerHTML = '<main class="unavail"><div class="unavail-box"><div class="orn">' + FP.patterns.divider('islamic', 'currentColor') + '</div><h1>' + U.esc(cfg.meta.unpublishedTitle) + '</h1><p>' + P.nl(cfg.meta.unpublishedMessage) + '</p></div></main>';
  };

  P.render = function (cfgIn, opts) {
    opts = opts || {};
    var cfg = FP.normalize(cfgIn); P.state.cfg = cfg;
    P.state.reduced = P.detectReduced(cfg);
    document.documentElement.classList.toggle('reduced', P.state.reduced);
    P.applyTheme(cfg); P.applyMeta(cfg);
    var app = document.getElementById('app');
    if (cfg.meta.published === false && !P.state.preview) { P.unavailable(cfg); return; }
    var scroll = window.scrollY;
    P.clearTimers();
    var main = document.getElementById('main');
    if (!main) { app.innerHTML = '<div id="intro-host"></div><main id="main"></main><div id="ui-host"></div>'; main = document.getElementById('main'); }
    main.innerHTML = P.activeSections(cfg).map(function (id) { return P.sections[id](cfg, cfg.sections[id]); }).join('') + P.footer(cfg);
    P.activeSections(cfg).forEach(function (id) { if (P.inits[id]) P.inits[id](cfg, cfg.sections[id], document.getElementById('sec-' + id)); });
    P.observeReveal();
    if (P.mods.audio) P.mods.audio.setup(cfg);
    if (P.mods.petals) P.mods.petals.setup(cfg);
    // introduction : une seule fois par chargement (ou à la demande en aperçu)
    if (!P.state.rendered) {
      P.state.rendered = true;
      var showIntro = cfg.intro.enabled && P.mods.intro && (!P.state.preview || opts.intro);
      if (showIntro) P.mods.intro.show(cfg); else P.finishIntro(true);
    } else if (opts.intro && P.mods.intro) { P.state.introDone = false; P.mods.intro.show(cfg); }
    else window.scrollTo(0, scroll);
  };
  P.finishIntro = function (silent) {
    P.state.introDone = true; document.documentElement.classList.remove('intro-on'); document.body.classList.remove('no-scroll');
    var m = document.getElementById('main'); if (m) { m.removeAttribute('inert'); m.removeAttribute('aria-hidden'); }
    if (P.mods.petals) P.mods.petals.start(); if (P.mods.audio) P.mods.audio.showUi();
  };

  /* ---------- apparition au défilement ---------- */
  P.observeReveal = function () {
    var els = document.querySelectorAll('.rv:not(.in)');
    if (P.state.reduced || !('IntersectionObserver' in window) || !P.state.cfg.anim.reveal) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    document.documentElement.classList.add('js-anim');
    var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (e, i) { e.style.setProperty('--d', ((i % 6) * 70) + 'ms'); io.observe(e); });
  };

  /* ---------- défilement doux vers une section ---------- */
  P.scrollToSection = function (id, instant) {
    var el = document.getElementById('sec-' + id) || document.getElementById(id); if (!el) return;
    el.scrollIntoView({ behavior: instant || P.state.reduced ? 'auto' : 'smooth', block: 'start' });
  };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-scroll]'); if (!a) return;
    e.preventDefault(); P.scrollToSection(a.getAttribute('data-scroll'));
  });

  /* ---------- chargement ---------- */
  P.load = function () {
    // 1) data/site.json (toujours la dernière version publiée ; la minute est dans l'adresse pour contourner le cache des relais)
    // 2) à défaut (page ouverte depuis un dossier, hors connexion…) : data/site.js, lisible partout
    var via = function () { return U.loadSiteScript('data/site.js'); };
    if (U.isFile()) return via();
    return fetch('data/site.json?v=' + Math.floor(Date.now() / 60000), { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).catch(via);
  };
  P.boot = function () {
    if (P.state.preview) {
      // aperçu de l'admin : la config arrive par postMessage (brouillon en direct)
      var got = false;
      window.addEventListener('message', function (e) {
        if (!U.msgOk(e) || !e.data || typeof e.data !== 'object') return;
        var m = e.data;
        if (m.type === 'fp-config') { got = true; P.state.media = m.media || {}; P.render(m.config, { intro: !!m.intro }); }
        else if (m.type === 'fp-scroll') P.scrollToSection(m.section, true);
        else if (m.type === 'fp-intro' && P.state.cfg) P.render(P.state.cfg, { intro: true });
      });
      try { parent.postMessage({ type: 'fp-ready' }, U.postTarget()); } catch (e) { }
      setTimeout(function () { if (!got) P.load().catch(function () { return {}; }).then(function (c) { if (!got) P.render(c); }); }, 1500);
      return;
    }
    P.load().catch(function () { return {}; }).then(function (c) { P.render(c); });
  };
  window.addEventListener('DOMContentLoaded', function () { P.boot(); });
})();
