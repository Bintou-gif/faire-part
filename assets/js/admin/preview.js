/* ==========================================================================
   FP.preview — aperçu en direct. La vraie page publique (index.html?preview=1) est
   chargée dans une iframe ; la config du brouillon lui est envoyée par postMessage à
   chaque modification. Vue ordinateur (1280 px réduite à la zone) ou mobile (390 px).
   ========================================================================== */
(function () {
  'use strict';
  var FP = window.FP = window.FP || {}, U = FP.util, A = FP.A, M = FP.media, UI = FP.ui, h = UI.h;
  var instances = [], SIZES = { desktop: [1280, 800], tablet: [820, 1100], mobile: [390, 800] };

  function create(o) {
    o = o || {}; var mode = o.mode || 'desktop', ready = false, introUp = false, pendingIntro = !!o.intro, introOnReady = !!o.intro;
    var iframe = h('iframe', { class: 'pv-iframe', title: 'Aperçu du faire-part', src: '../index.html?preview=1', loading: 'eager', tabindex: o.fullscreen ? '0' : '-1' });
    var frame = h('div', { class: 'pv-frame' }, iframe), stage = h('div', { class: 'pv-stage' }, frame);
    var segBtns = {};
    var bar = h('div', { class: 'pv-bar' }, [
      h('div', { class: 'seg' }, [['desktop', 'desktop', 'Ordinateur'], ['mobile', 'phone', 'Mobile']].concat(o.fullscreen ? [['tablet', 'desktop', 'Tablette']] : []).map(function (m) {
        return segBtns[m[0]] = h('button', { type: 'button', 'aria-pressed': String(m[0] === mode), title: m[2], on: { click: function () { setMode(m[0]); } } }, [UI.icon(m[1]), h('span', { text: m[2] })]);
      })),
      h('div', { class: 'pv-actions' }, [
        UI.btn('Rejouer l’ouverture', function () { replay(); }, { icon: 'play', sm: true, kind: 'ghost', title: 'Rejouer l’animation d’enveloppe' }),
        o.fullscreen ? UI.btn('Fermer', function () { o.onClose && o.onClose(); }, { icon: 'close', sm: true, kind: 'primary' }) : UI.btn('', function () { FP.preview.fullscreen(); }, { icon: 'expand', sm: true, kind: 'ghost', title: 'Aperçu plein écran' })])
    ]);
    var el = h('div', { class: 'pv' + (o.fullscreen ? ' pv-full' : '') }, [bar, stage]);

    function layout() {
      var s = SIZES[mode], w = s[0], sw = stage.clientWidth - 8, sh = stage.clientHeight - 8; if (sw <= 0 || sh <= 0) return;
      var k, H;
      if (mode === 'mobile') { H = 844; k = Math.min(1, sw / (w + 24), sh / (H + 24)); }
      else { k = Math.min(1, sw / w); H = Math.round(sh / k); }
      frame.className = 'pv-frame ' + mode; frame.style.width = Math.round(w * k + (mode === 'mobile' ? 24 * k : 0)) + 'px'; frame.style.height = Math.round(H * k + (mode === 'mobile' ? 24 * k : 0)) + 'px';
      iframe.style.width = w + 'px'; iframe.style.height = H + 'px'; iframe.style.transform = 'scale(' + k + ')'; iframe.style.transformOrigin = '0 0';
      iframe.style.margin = mode === 'mobile' ? Math.round(12 * k) + 'px' : '0';
    }
    function setMode(m) { mode = m; Object.keys(segBtns).forEach(function (k) { segBtns[k].setAttribute('aria-pressed', String(k === m)); }); layout(); }
    var ro = window.ResizeObserver ? new ResizeObserver(function () { layout(); }) : null; if (ro) ro.observe(stage);

    function post(msg) { try { iframe.contentWindow.postMessage(msg, U.postTarget()); } catch (e) { } }
    var pushNow = function (withIntro) {
      if (!ready) return; var cfg = A.cfg; if (!cfg) return;
      introUp = !!withIntro; try { iframe.style.background = FP.resolveTheme(cfg).colors.primary.bg; } catch (e) { } M.urlMap(cfg).then(function (map) { post({ type: 'fp-config', config: cfg, media: map, intro: !!withIntro }); });
    };
    var push = U.debounce(function () { pushNow(introUp && !!(FP.preview && FP.preview.keepIntro)); }, 140);   // si l'enveloppe est affichée (section « Enveloppe »), elle reste affichée et suit les modifications
    function replay() { if (!ready) return; introUp = true; var cfg = A.cfg; M.urlMap(cfg).then(function (map) { post({ type: 'fp-config', config: cfg, media: map, intro: true }); }); }
    function onMsg(e) {
      if (!U.msgOk(e) || e.source !== iframe.contentWindow || !e.data) return;
      if (e.data.type === 'fp-ready') { ready = true; pushNow(introOnReady); introOnReady = false; }
    }
    window.addEventListener('message', onMsg);
    var off1 = A.on('change', push), off2 = A.on('jump', push);
    var inst = {
      el: el, iframe: iframe, push: push, pushNow: pushNow, replay: replay, setMode: setMode, layout: layout,
      scrollTo: function (id) { if (!ready) return; if (id === 'intro') return replay(); if (introUp) { pushNow(false); setTimeout(function () { post({ type: 'fp-scroll', section: id }); }, 450); return; } post({ type: 'fp-scroll', section: id }); },
      destroy: function () { window.removeEventListener('message', onMsg); off1(); off2(); if (ro) ro.disconnect(); instances = instances.filter(function (i) { return i !== inst; }); }
    };
    instances.push(inst); setTimeout(layout, 0); return inst;
  }

  FP.preview = {
    create: create, main: null,
    scrollTo: function (id) { instances.forEach(function (i) { if (!i.el.classList.contains('pv-full')) i.scrollTo(id); }); },
    fullscreen: function () {
      var back = h('div', { class: 'pv-overlay', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Aperçu plein écran' }), p;
      function close() { document.removeEventListener('keydown', key, true); p.destroy(); back.remove(); }
      function key(e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } }
      p = create({ fullscreen: true, intro: true, onClose: close }); back.appendChild(p.el); document.body.appendChild(back); document.addEventListener('keydown', key, true);
      setTimeout(function () { p.layout(); }, 30); return p;
    }
  };
})();
