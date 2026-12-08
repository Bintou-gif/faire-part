/* ==========================================================================
   FP.util — utilitaires communs (page publique + admin). Aucune dépendance.
   Fonctionne dans le navigateur (window.FP) et dans Node (module.exports).
   ========================================================================== */
(function (root) {
  'use strict';
  var FP = root.FP = root.FP || {};
  var U = FP.util = {};

  /* ---------- objets / chemins ---------- */
  U.clone = function (o) { return o === undefined ? undefined : JSON.parse(JSON.stringify(o)); };
  U.isObj = function (o) { return o && typeof o === 'object' && !Array.isArray(o); };

  /** get(obj,'a.b.0.c', défaut) */
  U.get = function (obj, path, def) {
    var parts = String(path).split('.'), cur = obj;
    for (var i = 0; i < parts.length; i++) {
      if (cur == null) return def;
      cur = cur[parts[i]];
    }
    return cur === undefined ? def : cur;
  };
  /** set(obj,'a.b.0.c', valeur) — crée les objets/tableaux manquants */
  U.set = function (obj, path, val) {
    var parts = String(path).split('.'), cur = obj;
    for (var i = 0; i < parts.length - 1; i++) {
      var k = parts[i], nk = parts[i + 1];
      if (cur[k] == null || typeof cur[k] !== 'object') cur[k] = /^\d+$/.test(nk) ? [] : {};
      cur = cur[k];
    }
    cur[parts[parts.length - 1]] = val;
    return obj;
  };
  /** Fusion profonde : base ← over (les tableaux de `over` remplacent ceux de `base`). Retourne un nouvel objet. */
  U.merge = function (base, over) {
    if (!U.isObj(base) || !U.isObj(over)) return over === undefined ? U.clone(base) : U.clone(over);
    var out = U.clone(base);
    Object.keys(over).forEach(function (k) {
      var v = over[k];
      if (U.isObj(v) && U.isObj(out[k])) out[k] = U.merge(out[k], v);
      else out[k] = U.clone(v);
    });
    return out;
  };
  U.same = function (a, b) { return JSON.stringify(a) === JSON.stringify(b); };

  /* ---------- chaînes ---------- */
  var uidN = 0;
  U.uid = function (p) { uidN++; return (p || 'id') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6) + uidN; };
  U.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  U.slugify = function (s) {
    return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
      .replace(/&/g, ' et ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
  };
  U.cap = function (s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; };
  U.clamp = function (n, a, b) { return Math.min(b, Math.max(a, n)); };
  U.debounce = function (fn, ms) {
    var t; return function () { var a = arguments, c = this; clearTimeout(t); t = setTimeout(function () { fn.apply(c, a); }, ms); };
  };
  U.bytes = function (n) { return n < 1024 ? n + ' o' : n < 1048576 ? (n / 1024).toFixed(0) + ' Ko' : (n / 1048576).toFixed(1) + ' Mo'; };

  /* ---------- dates / fuseaux ---------- */
  function tzOffsetMs(utcMs, tz) {
    // décalage (ms) du fuseau `tz` à l'instant utcMs
    var f = new Intl.DateTimeFormat('en-US', {
      timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    });
    var p = {}; f.formatToParts(new Date(utcMs)).forEach(function (x) { p[x.type] = x.value; });
    var asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second);
    return asUtc - Math.floor(utcMs / 1000) * 1000;
  }
  /** Instant UTC (ms) correspondant à « date locale + heure locale » dans le fuseau tz. */
  U.zonedToUtcMs = function (dateStr, timeStr, tz) {
    var d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr || '');
    var t = /^(\d{1,2}):(\d{2})/.exec(timeStr || '00:00') || [0, 0, 0];
    if (!d) return NaN;
    var guess = Date.UTC(+d[1], +d[2] - 1, +d[3], +t[1], +t[2], 0);
    try {
      var off = tzOffsetMs(guess, tz || 'UTC');
      var res = guess - off;
      var off2 = tzOffsetMs(res, tz || 'UTC');
      return off2 === off ? res : guess - off2;
    } catch (e) { return guess; }
  };
  U.countdown = function (targetMs, nowMs) {
    var diff = targetMs - (nowMs == null ? Date.now() : nowMs);
    if (isNaN(diff)) return { done: false, invalid: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
    if (diff <= 0) return { done: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
    var s = Math.floor(diff / 1000);
    return { done: false, days: Math.floor(s / 86400), hours: Math.floor(s % 86400 / 3600), minutes: Math.floor(s % 3600 / 60), seconds: s % 60 };
  };
  U.pad2 = function (n) { return (n < 10 ? '0' : '') + n; };
  /** « Jeudi 31 Décembre 2026 » (style de la maquette) */
  U.dateFr = function (dateStr, long) {
    var d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr || ''); if (!d) return '';
    var dt = new Date(Date.UTC(+d[1], +d[2] - 1, +d[3], 12));
    var parts = {}; new Intl.DateTimeFormat('fr-FR', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
      .formatToParts(dt).forEach(function (p) { parts[p.type] = p.value; });
    var day = parts.day === '1' ? '1er' : parts.day;
    if (long === 'plain') return parts.weekday + ' ' + day + ' ' + parts.month + ' ' + parts.year;
    return U.cap(parts.weekday) + ' ' + day + ' ' + U.cap(parts.month) + ' ' + parts.year;
  };
  /** « 16h00 » ou « 16 h 00 » */
  U.timeFr = function (timeStr, fmt) {
    var t = /^(\d{1,2}):(\d{2})/.exec(timeStr || ''); if (!t) return '';
    return fmt === 'spaced' ? (+t[1]) + ' h ' + t[2] : (+t[1]) + 'h' + t[2];
  };

  /* ---------- couleurs ---------- */
  U.hexToRgb = function (h) {
    h = String(h || '').replace('#', ''); if (h.length === 3) h = h.replace(/(.)/g, '$1$1');
    var n = parseInt(h, 16); return isNaN(n) ? [0, 0, 0] : [n >> 16 & 255, n >> 8 & 255, n & 255];
  };
  U.rgba = function (hex, a) { var c = U.hexToRgb(hex); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; };
  U.lum = function (hex) {
    var c = U.hexToRgb(hex).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  /** rapport de contraste WCAG entre deux couleurs hex */
  U.contrast = function (a, b) { var l1 = U.lum(a), l2 = U.lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };

  /* ---------- divers ---------- */
  U.isMobile = function () { return typeof matchMedia !== 'undefined' && matchMedia('(max-width: 720px)').matches; };
  U.waLink = function (number, text) {
    var n = String(number || '').replace(/[^\d]/g, '');
    return 'https://wa.me/' + n + '?text=' + encodeURIComponent(text || '');
  };

  /* ---------- ouverture depuis un dossier (file://) ----------
     Un navigateur interdit alors fetch() sur les fichiers locaux et donne l'origine « null » aux messages
     entre l'admin et son aperçu : on utilise donc un <script> (data/site.js) et on adapte le contrôle d'origine. */
  U.isFile = function () { return typeof location !== 'undefined' && location.protocol === 'file:'; };
  /** origine cible de window.postMessage */
  U.postTarget = function () { return U.isFile() ? '*' : location.origin; };
  /** le message reçu vient-il bien de ce site (ou, en local, d'une page de ce dossier) ? */
  U.msgOk = function (e) { return U.isFile() ? (e.origin === 'null' || e.origin === 'file://' || e.origin === location.origin) : e.origin === location.origin; };
  /** Charge un petit fichier JS « window.FP_SITE = {…} » (fonctionne partout, y compris en local). */
  U.loadSiteScript = function (url) {
    return new Promise(function (res, rej) {
      var old = window.FP_SITE; try { delete window.FP_SITE; } catch (e) { window.FP_SITE = undefined; }
      var s = document.createElement('script'); s.async = true; s.src = url + (/\?/.test(url) ? '&' : '?') + 't=' + Date.now();
      s.onload = function () { var v = window.FP_SITE; s.remove(); if (v && typeof v === 'object') res(v); else { window.FP_SITE = old; rej(new Error('site.js vide')); } };
      s.onerror = function () { s.remove(); window.FP_SITE = old; rej(new Error('site.js introuvable')); };
      document.head.appendChild(s);
    });
  };
  /** Contenu du fichier data/site.js généré à la publication (copie de data/site.json lisible partout). */
  U.siteJs = function (cfg) { return '/* Fichier généré automatiquement — copie de data/site.json (lecture possible sans serveur). Ne pas modifier à la main. */\nwindow.FP_SITE = ' + JSON.stringify(cfg) + ';\n'; };

  if (typeof module !== 'undefined' && module.exports) module.exports = FP;
})(typeof window !== 'undefined' ? window : globalThis);
