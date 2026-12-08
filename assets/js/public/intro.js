/* ==========================================================================
   Introduction animée (3 styles) : « envelope » (enveloppe à rabat + cachet),
   « gatefold » (portes à ruban), « fade » (carte simple).
   L'ouverture ne se produit QU'APRÈS un clic / Entrée / Espace de l'invité.
   Séquence : rabat → carte qui sort → carte au centre (photo, prénoms, date)
   → pétales → fondu vers la page principale.
   ========================================================================== */
(function () {
  'use strict';
  var FP = window.FP, U = FP.util, P = FP.pub, I = P.mods.intro = {};
  var el, cfg, timers = [], started = false, ended = false, card, cs = { x: 0, y: 0, s: 1 };
  var CW = 300, CH = 400;                                   // taille « de conception » de la carte

  function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
  function cancelAll() { timers.forEach(clearTimeout); timers = []; }
  function tr(o) { return 'translate(' + o.x + 'px,' + o.y + 'px) scale(' + o.s + ')'; }
  function tween(to, ms, easing) {
    var from = { x: cs.x, y: cs.y, s: cs.s }; cs = { x: to.x, y: to.y, s: to.s };
    if (!card.animate) { card.style.transform = tr(cs); return; }
    var a = card.animate([{ transform: tr(from) }, { transform: tr(to) }], { duration: ms, easing: easing || 'cubic-bezier(.45,.05,.2,1)', fill: 'forwards' });
    a.onfinish = function () { card.style.transform = tr(to); try { a.cancel(); } catch (e) { } };
  }

  /* --- pièces graphiques --- */
  function blob(cx, cy, r) {            // contour irrégulier de cire (déterministe)
    var pts = [], n = 18; for (var i = 0; i < n; i++) { var a = i / n * Math.PI * 2, k = 1 + 0.055 * Math.sin(a * 3 + 1) + 0.04 * Math.sin(a * 5 + 2) + 0.025 * Math.sin(a * 9); pts.push([cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k]); }
    var d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
    for (var j = 0; j < n; j++) { var p0 = pts[(j - 1 + n) % n], p1 = pts[j], p2 = pts[(j + 1) % n], p3 = pts[(j + 2) % n]; d += 'C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ' ' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + ',' + (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ' ' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + ',' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1); }
    return d + 'Z';
  }
  function sealSvg(s) {
    var c = s.color || '#0f4a38', lt = (function () { var a = U.hexToRgb(c); return 'rgb(' + a.map(function (v) { return Math.min(255, v + 60); }).join(',') + ')'; })();
    return '<svg class="seal-svg" viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="wax" cx="34%" cy="28%" r="80%"><stop offset="0" stop-color="' + lt + '"/><stop offset=".55" stop-color="' + c + '"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>' +
      '<filter id="waxs" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-opacity=".45"/></filter></defs>' +
      '<path d="' + blob(50, 50, 43) + '" fill="url(#wax)" filter="url(#waxs)"/><circle cx="50" cy="50" r="34" fill="none" stroke="' + (s.ring || '#d4af5a') + '" stroke-width="1.6"/><circle cx="50" cy="50" r="30.5" fill="none" stroke="' + (s.ring || '#d4af5a') + '" stroke-width=".7" opacity=".7"/>' +
      '<text x="50" y="62" text-anchor="middle" font-size="34" fill="' + (s.textColor || '#f0d58a') + '" style="font-family:var(--f-arabic)" direction="rtl">' + U.esc(s.text || '') + '</text></svg>';
  }
  function bowSvg(col) {
    var c = col || '#c9a24a', l = function (a) { var x = U.hexToRgb(c); return 'rgb(' + x.map(function (v) { return Math.min(255, Math.round(v + (255 - v) * a)); }).join(',') + ')'; };
    return '<svg viewBox="0 0 240 150" aria-hidden="true"><defs><linearGradient id="sat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + l(0.55) + '"/><stop offset=".35" stop-color="' + c + '"/><stop offset=".6" stop-color="' + l(0.35) + '"/><stop offset="1" stop-color="' + c + '"/></linearGradient>' +
      '<filter id="bs" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="4" stdDeviation="3" flood-opacity=".35"/></filter></defs><g filter="url(#bs)">' +
      '<path d="M104 128 L58 146 L72 120 L52 108 L106 84Z" fill="url(#sat)"/><path d="M136 128 L182 146 L168 120 L188 108 L134 84Z" fill="url(#sat)"/>' +
      '<path d="M118 68 C80 14 14 22 12 64 C10 104 80 98 118 76Z" fill="url(#sat)"/><path d="M122 68 C160 14 226 22 228 64 C230 104 160 98 122 76Z" fill="url(#sat)"/>' +
      '<path d="M34 60 C60 40 90 56 112 72" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="2"/><path d="M206 60 C180 40 150 56 128 72" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="2"/>' +
      '<rect x="102" y="54" width="36" height="34" rx="9" fill="url(#sat)"/><path d="M108 60 q12 6 24 0" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2"/></g></svg>';
  }
  function letters(str, off) { return Array.from(str).map(function (ch, i) { return '<span class="ch" style="--i:' + (i + off) + '">' + (ch === ' ' ? '&nbsp;' : U.esc(ch)) + '</span>'; }).join(''); }
  function cardHtml(c) {
    var cp = c.couple, L = FP.couples(c), multi = L.length > 1, off = 0;
    var rows = L.map(function (k) {
      var n = [k.ppl[0].f, k.ppl[1].f], o = off; off += n[0].length + n[1].length + 4;
      return '<div class="c-names-row"><span class="c-n">' + letters(n[0], o) + '</span><span class="c-amp ch" style="--i:' + (o + n[0].length + 1) + '">' + U.esc(cp.separator) + '</span><span class="c-n">' + letters(n[1], o + n[0].length + 3) + '</span></div>';
    }).join('');
    var ph = c.intro.card.photo ? { src: c.intro.card.photo, alt: 'Les mariés' } : (c.sections.hero.photo || {});
    var photo = c.intro.card.showPhoto && P.media(ph.src) ? '<div class="c-photo">' + P.img(ph, { cls: 'c-img', eager: true, sizes: '200px', smW: 600 }) + '</div>' : '';
    var orn = FP.patterns.corner(FP.resolveTheme(c).colors.ornament);
    return '<div class="card-paper' + (multi ? ' multi n' + L.length : '') + '" style="--card:' + U.esc(c.intro.card.color || '#fbf5e6') + '"><span class="cc cc-tl">' + orn + '</span><span class="cc cc-br">' + orn + '</span>' +
      '<div class="c-top">' + P.txInline(c, 'intro.cardTop') + '</div>' + photo +
      '<div class="c-names">' + rows + '</div>' +
      '<div class="c-date">' + U.esc(U.dateFr(c.event.date)) + '</div></div>';
  }

  /* --- gabarits des 3 styles --- */
  function tplEnvelope(c) {
    var e = c.intro.envelope, tile = FP.patterns.arabesque(e.border, 0.45);
    return '<div class="env-stage"><div class="env" tabindex="0" role="button" aria-label="Ouvrir l’invitation" style="--env:' + e.color + ';--env2:' + e.color2 + ';--env-in:' + e.inner + ';--env-bd:' + e.border + '">' +
      '<div class="env-back" style="background-image:' + tile + '"></div>' +
      '<div class="env-cardwrap"><div class="env-card">' + cardHtml(c) + '</div></div>' +
      '<div class="env-pocket"><i class="pk pk-l"></i><i class="pk pk-r"></i><i class="pk pk-b"></i></div>' +
      '<div class="env-flap"><span class="fl fl-out"></span><span class="fl fl-in" style="background-image:' + tile + '"></span><div class="env-seal">' + sealSvg(c.intro.seal) + '</div></div></div></div>';
  }
  function tplGatefold(c) {
    var g = c.intro.gatefold, names = FP.coupleLines(c).map(U.esc).join('<br>'), multi = FP.isMulti(c);
    var tile = FP.patterns.tile('floral', '#a98a4c', 0.09), crease = function (m) { return '<svg class="gf-crease" viewBox="0 0 100 200" preserveAspectRatio="none" aria-hidden="true"><path d="' + (m ? 'M100 0 L0 100 L100 200' : 'M0 0 L100 100 L0 200') + '" fill="none" stroke="rgba(110,80,30,.22)" stroke-width="1.2"/><path d="' + (m ? 'M100 3 L2 100 L100 197' : 'M0 3 L98 100 L0 197') + '" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="1"/></svg>'; };
    var face = function (side) { return '<div class="gf-face" style="background-image:' + tile + '">' + crease(side) + '<div class="gf-names tx' + (multi ? ' multi' : '') + '" style="' + P.txStyle(FP.textBlockById('intro.title'), { font: 'display' }) + '">' + names + '</div><span class="gf-rib"></span></div>'; };
    return '<div class="env-stage"><div class="gf" tabindex="0" role="button" aria-label="Ouvrir l’invitation" style="--gf:' + g.color + ';--rib:' + g.ribbon + '">' +
      '<div class="gf-inner"><div class="env-cardwrap"><div class="env-card">' + cardHtml(c) + '</div></div></div>' +
      '<div class="gf-door gf-l">' + face(0) + '</div><div class="gf-door gf-r">' + face(1) + '</div><div class="gf-bow">' + bowSvg(g.ribbon) + '</div><div class="gf-tap">' + P.txInline(c, 'intro.cta') + '</div></div></div>';
  }
  function tplFade(c) { return '<div class="env-stage fade-stage"><div class="env fade-card" tabindex="0" role="button" aria-label="Ouvrir l’invitation"><div class="env-cardwrap"><div class="env-card reveal">' + cardHtml(c) + '</div></div></div></div>'; }

  /* --- affichage --- */
  I.show = function (c) {
    cfg = c; cancelAll(); started = ended = false;
    var host = document.getElementById('intro-host'); if (!host) return;
    var wide = matchMedia('(min-width: 900px) and (orientation: landscape)').matches, bgSrc = P.media(wide && c.intro.bg.imageWide ? c.intro.bg.imageWide : c.intro.bg.image) || P.media(c.intro.bg.image);
    var style = c.intro.style, body = style === 'gatefold' ? tplGatefold(c) : style === 'fade' ? tplFade(c) : tplEnvelope(c);
    var d = function (k, cls) { return P.decor(c, k, 'idec ' + cls); };
    var cta = style === 'gatefold' ? '' : '<button type="button" class="pill pill-gold intro-cta" data-open>' + P.icon.hand + P.txInline(c, 'intro.cta') + '</button>';
    var low = P.state.reduced;
    host.innerHTML = '<div id="intro" class="intro intro-' + style + (low ? ' simple' : '') + '" role="dialog" aria-modal="true" aria-label="Invitation de mariage" style="--ovl:' + (c.intro.bg.overlay == null ? 0.35 : c.intro.bg.overlay) + (c.intro.bg.color ? ';--ibg:' + c.intro.bg.color : '') + '">' +
      '<div class="intro-bg"' + (bgSrc ? ' style="background-image:url(' + JSON.stringify(bgSrc).replace(/"/g, "'") + ')"' : '') + '></div><div class="intro-veil"></div>' +
      (c.intro.decor ? '<div class="intro-decor" aria-hidden="true">' + d('lantern', 'id-lan-l') + d('lantern', 'id-lan-r') + d('quran', 'id-quran') + d('rosesA', 'id-rosa') + d('rosesB', 'id-rosb') + d('rings', 'id-rings') + '</div>' : '') +
      '<header class="intro-head">' + P.tx(c, 'intro.title', 'h1', 'intro-title') + P.tx(c, 'intro.subtitle', 'p', 'intro-sub') + '</header>' + body + cta +
      '<div class="intro-tools">' + (c.intro.skipButton ? '<button type="button" class="intro-skip" data-skip>' + P.txInline(c, 'intro.skip') + '</button>' : '') +
      (c.intro.simpleOption ? '<label class="intro-simple"><input type="checkbox" data-simple' + (low ? ' checked' : '') + '><span>Animations réduites</span></label>' : '') + '</div></div>';
    el = document.getElementById('intro'); card = el.querySelector('.env-card');
    el.querySelectorAll('.rv').forEach(function (n) { n.classList.add('in'); });                       // pas d'apparition au défilement dans l'intro
    var main = document.getElementById('main'); if (main) { main.setAttribute('inert', ''); main.setAttribute('aria-hidden', 'true'); }
    document.documentElement.classList.add('intro-on'); document.body.classList.add('no-scroll');
    layout(); window.addEventListener('resize', layout);
    // entrée
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('ready'); }); });
    var open = function (e) { if (e && e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return; if (e) e.preventDefault(); start(); };
    el.querySelectorAll('.env,.gf,[data-open]').forEach(function (n) { n.addEventListener('click', open); n.addEventListener('keydown', open); });
    var sk = el.querySelector('[data-skip]'); if (sk) sk.addEventListener('click', function () { skip(); });                        // « passer » ne lance PAS la musique
    var sm = el.querySelector('[data-simple]'); if (sm) sm.addEventListener('change', function () { try { localStorage.setItem('fp_anim', sm.checked ? 'off' : 'on'); } catch (e) { } P.state.reduced = sm.checked; document.documentElement.classList.toggle('reduced', sm.checked); el.classList.toggle('simple', sm.checked); if (P.mods.petals) P.mods.petals.setup(cfg); });
    document.addEventListener('keydown', escKey);
  };
  function escKey(e) { if (e.key === 'Escape' && el && !ended) skip(); }

  function layout() {
    if (!el || !card || started) return;
    var box = el.querySelector('.env,.gf,.fade-card'); if (!box) return; var ew = box.offsetWidth, eh = box.offsetHeight;
    var s0 = Math.min(eh * 0.8 / CH, ew * 0.62 / CW), x0 = (ew - CW * s0) / 2, y0 = eh * 0.12;
    if (el.classList.contains('intro-fade')) { s0 = Math.min(ew / CW, eh / CH); x0 = (ew - CW * s0) / 2; y0 = 0; }
    if (el.classList.contains('intro-gatefold')) { s0 = Math.min(ew * 0.9 / CW, eh * 0.9 / CH); x0 = (ew - CW * s0) / 2; y0 = (eh - CH * s0) / 2; }
    cs = { x: x0, y: y0, s: s0 }; card.style.transform = tr(cs); card._s0 = s0;
  }
  function target() {
    var box = el.querySelector('.env,.gf,.fade-card'), r = box.getBoundingClientRect(), vw = innerWidth, vh = innerHeight;
    var s1 = Math.min(vw * 0.88 / CW, vh * 0.74 / CH, 1.35);
    return { x: vw / 2 - CW * s1 / 2 - r.left, y: vh * 0.5 - CH * s1 / 2 - r.top - vh * 0.01, s: s1 };
  }

  function start() {
    if (started || ended) return; started = true;
    var A = P.mods.audio; if (A) { A.startFromGesture(); A.chime(); }
    el.classList.add('opening');
    if (el.classList.contains('simple') || P.state.reduced) { later(function () { el.classList.add('revealing'); card && card.classList.add('reveal'); }, 50); later(end, 900); return; }
    var style = cfg.intro.style, t = 0;
    if (style === 'fade') { el.classList.add('card-front'); later(end, 2600); return; }
    if (style === 'envelope') {
      later(function () { el.classList.add('flap-back'); }, 430);                                     // le rabat passe derrière la carte
      t = 850; later(function () { tween({ x: cs.x, y: cs.y - CH * cs.s * 0.62, s: cs.s * 1.04 }, 1150, 'cubic-bezier(.3,.1,.2,1)'); }, t);
      t += 1250;
    } else { later(function () { card.classList.add('reveal'); }, 650); t = 2300; }                 // portes : ouverture puis carte révélée sur place
    later(function () {                                                                              // la carte vient au centre
      el.classList.add('card-front', 'away'); var g = target(); tween(g, 1100, 'cubic-bezier(.35,.02,.15,1)');
      later(function () { card.classList.add('reveal'); }, 250);                                    // (sans effet si déjà révélée)
    }, t);
    later(function () { if (P.mods.petals) P.mods.petals.start(); }, t + 1900);
    later(function () { card.classList.add('lift'); var A2 = P.mods.audio; if (A2) A2.toMain(); }, t + 3700);
    later(end, t + 4900);
    card.addEventListener('click', skip, { once: true });
  }
  function skip() { if (ended) return; cancelAll(); el.classList.add('opening', 'card-front', 'away'); card.classList.add('reveal'); later(end, 250); }
  function end() {
    if (ended) return; ended = true; cancelAll(); window.removeEventListener('resize', layout); document.removeEventListener('keydown', escKey);
    var a = P.mods.audio; if (a && !started) { /* « passer » : la musique reste à la main de l'invité */ }
    if (a && started) a.toMain();
    el.classList.add('leaving'); P.finishIntro();
    if (P.mods.petals) P.mods.petals.start();
    window.scrollTo(0, 0);
    setTimeout(function () { var h = document.getElementById('intro-host'); if (h) h.innerHTML = ''; }, 1100);
  }
})();
